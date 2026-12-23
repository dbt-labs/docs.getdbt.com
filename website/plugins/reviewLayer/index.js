// Docusaurus plugin for the preview review layer. Only added to the site on
// preview builds (see setup.js), so production builds never load it.
//
// It does three things:
//   - loads the overlay client module
//   - publishes the list of pages this pull request changed as global data
//   - runs the line-stamping remark plugin over website/snippets, which the
//     docs plugin doesn't compile itself
const fs = require("fs");
const path = require("path");
const { createMDXLoaderItem } = require("@docusaurus/mdx-loader");

const IMPORT_RE = /from\s+['"]([^'"]*\/snippets\/[^'"]+\.mdx?)['"]/g;

function countLines(ranges) {
  return (ranges || []).reduce((n, [s, e]) => n + (e - s + 1), 0);
}

function walkFiles(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, acc);
    else if (/\.mdx?$/.test(entry.name)) acc.push(full);
  }
  return acc;
}

/** snippet repo path -> set of repo paths (docs or snippets) that import it */
function snippetImporters(siteDir) {
  const importers = new Map();
  for (const dir of ["docs", "snippets"]) {
    const root = path.join(siteDir, dir);
    if (!fs.existsSync(root)) continue;
    for (const file of walkFiles(root)) {
      const text = fs.readFileSync(file, "utf8");
      if (!text.includes("snippets/")) continue;
      const from = `website/${path.relative(siteDir, file).split(path.sep).join("/")}`;
      for (const match of text.matchAll(IMPORT_RE)) {
        const target = `website/snippets/${match[1].split("/snippets/").pop()}`;
        if (!importers.has(target)) importers.set(target, new Set());
        importers.get(target).add(from);
      }
    }
  }
  return importers;
}

module.exports = async function reviewLayerPlugin(context, options) {
  const { siteDir, siteConfig } = context;
  const { changes, remarkPlugins, isLocal } = options;
  const snippetsDir = path.join(siteDir, "snippets");

  const snippetLoader = await createMDXLoaderItem({
    useCrossCompilerCache: siteConfig.future.experimental_faster.mdxCrossCompilerCache,
    admonitions: true,
    staticDirs: siteConfig.staticDirectories.map((dir) => path.resolve(siteDir, dir)),
    siteDir,
    isMDXPartial: () => true,
    isMDXPartialFrontMatterWarningDisabled: true,
    markdownConfig: siteConfig.markdown,
    remarkPlugins,
  });

  return {
    name: "docusaurus-plugin-review-layer",

    getClientModules() {
      return [path.join(siteDir, "src", "reviewLayer", "client.js")];
    },

    async allContentLoaded({ allContent, actions }) {
      const docsContent = allContent["docusaurus-plugin-content-docs"] || {};
      const bySource = new Map();
      for (const instance of Object.values(docsContent)) {
        for (const version of (instance && instance.loadedVersions) || []) {
          for (const doc of version.docs) {
            bySource.set(doc.source.replace(/^@site\//, "website/"), doc);
          }
        }
      }

      const files = changes.files || {};
      const pages = new Map();
      const other = [];
      const addPage = (file, entry) => {
        const doc = bySource.get(file);
        if (!doc) return false;
        const page = pages.get(doc.permalink) || {
          permalink: doc.permalink,
          title: doc.title,
          file,
          status: "modified",
          newLines: 0,
          editedLines: 0,
          removals: 0,
          via: [],
        };
        Object.assign(page, entry(page));
        pages.set(doc.permalink, page);
        return true;
      };

      const changedSnippets = Object.keys(files).filter((f) => f.startsWith("website/snippets/"));
      const importers = changedSnippets.length ? snippetImporters(siteDir) : new Map();
      // Pages that use a snippet, following snippets that import snippets.
      const pagesUsing = (snippet, seen = new Set()) => {
        if (seen.has(snippet)) return [];
        seen.add(snippet);
        const out = [];
        for (const importer of importers.get(snippet) || []) {
          if (importer.startsWith("website/snippets/")) out.push(...pagesUsing(importer, seen));
          else out.push(importer);
        }
        return out;
      };

      for (const [file, change] of Object.entries(files)) {
        const counts = {
          newLines: countLines(change.newRanges),
          editedLines: countLines(change.editedRanges),
          removals: change.removedAt ? change.removedAt.length : 0,
        };
        if (change.status === "removed") {
          other.push({ file, status: "removed" });
        } else if (file.startsWith("website/snippets/")) {
          const users = [...new Set(pagesUsing(file))];
          let linked = 0;
          for (const user of users) {
            if (
              addPage(user, (page) => ({
                newLines: page.newLines + counts.newLines,
                editedLines: page.editedLines + counts.editedLines,
                removals: page.removals + counts.removals,
                via: [...page.via, file],
              }))
            ) {
              linked += 1;
            }
          }
          if (!linked) other.push({ file, status: change.status, note: "snippet not used by any page" });
        } else if (
          !addPage(file, (page) => ({
            status: change.status === "added" ? "added" : page.status,
            newLines: page.newLines + counts.newLines,
            editedLines: page.editedLines + counts.editedLines,
            removals: page.removals + counts.removals,
          }))
        ) {
          other.push({ file, status: change.status });
        }
      }

      actions.setGlobalData({
        source: changes.source,
        reason: changes.reason || "",
        repo: process.env.REVIEW_REPO || "dbt-labs/docs.getdbt.com",
        pr: changes.pr || null,
        prUrl: changes.prUrl || null,
        fork: Boolean(changes.fork),
        pages: [...pages.values()].sort((a, b) => a.permalink.localeCompare(b.permalink)),
        other,
      });
    },

    configureWebpack(config, isServer) {
      return {
        module: {
          rules: [
            {
              // Registered before Docusaurus's fallback MDX rule, which
              // skips any folder another MDX rule already includes.
              test: /\.mdx?$/i,
              include: [snippetsDir],
              use: [snippetLoader],
            },
          ],
        },
        ...(isLocal && !isServer
          ? {
              devServer: {
                proxy: [
                  {
                    context: ["/api/review"],
                    target: `http://localhost:${process.env.REVIEW_LAYER_API_PORT || 3999}`,
                  },
                ],
              },
            }
          : {}),
      };
    },
  };
};
