/**
 * Vercel Routing Middleware. Runs before the filesystem and the CDN cache,
 * and only for the two paths in the matcher below.
 *
 * 1. Homepage markdown content negotiation
 *
 * Agents that send `Accept: text/markdown` to https://docs.getdbt.com/ get the
 * generated homepage markdown (/index.md) at the same URL, instead of the HTML
 * page. Everyone else (browsers send text/html or wildcards, never
 * text/markdown) falls through untouched to the static index.html.
 *
 * Why middleware and not a vercel.json rewrite: Vercel checks the filesystem
 * before applying `rewrites`, so a rewrite on `/` never fires while
 * index.html exists.
 *
 * Every other docs page already has a markdown twin at <path>.md, and missing
 * paths get a markdown 404 through the `has: accept` rewrite in vercel.json.
 * The `Vary: Accept` response header comes from the global rule in vercel.json.
 *
 * 2. Guides page layout experiment
 *
 * A share of visitors to /guides is redirected to /guides-b, a second layout
 * of the same page. The two URLs keep the groups apart in page analytics.
 *
 * - The share is the GUIDES_AB_PERCENT environment variable, 0 to 100.
 *   Unset or 0 turns the experiment off. Changing it needs a redeploy.
 * - A visitor's group comes from a hash of their IP address and browser
 *   string, so the same visitor keeps the same layout. Nothing is stored and
 *   no cookie is set.
 * - Crawlers and markdown requests always get /guides.
 * - Any error falls through to /guides.
 */

export const config = {
  matcher: ['/', '/guides'],
};

const MARKDOWN = 'text/markdown';
const HTML = 'text/html';

/**
 * Parse an Accept header into media ranges, keeping each range's quality
 * (q) and its position for tie-breaking.
 */
export function parseAccept(header) {
  if (!header) return [];
  return header
    .split(',')
    .map((part, index) => {
      const [rawType, ...params] = part.trim().split(';');
      const type = rawType.trim().toLowerCase();
      let q = 1;
      for (const param of params) {
        const [key, value] = param.trim().split('=');
        if (key && key.trim().toLowerCase() === 'q') {
          const parsed = Number.parseFloat(value);
          q = Number.isNaN(parsed) ? 0 : Math.min(Math.max(parsed, 0), 1);
        }
      }
      return {type, q, index};
    })
    .filter((range) => range.type);
}

/**
 * Find the most specific range that matches a media type:
 * exact type, then `type/*`, then `*\/*`.
 */
function matchRange(ranges, mediaType) {
  const [major] = mediaType.split('/');
  return (
    ranges.find((r) => r.type === mediaType) ||
    ranges.find((r) => r.type === `${major}/*`) ||
    ranges.find((r) => r.type === '*/*') ||
    null
  );
}

/**
 * True when the client explicitly asks for text/markdown and ranks it at
 * least as high as text/html. Wildcards alone (`*\/*`, `text/*`) never
 * select markdown, so existing HTML clients keep getting HTML.
 */
export function prefersMarkdown(acceptHeader) {
  const ranges = parseAccept(acceptHeader);
  const markdown = ranges.find((r) => r.type === MARKDOWN);
  if (!markdown || markdown.q === 0) return false;

  const html = matchRange(ranges, HTML);
  if (!html || html.q === 0) return true;
  if (markdown.q !== html.q) return markdown.q > html.q;

  // Equal quality: an explicit text/html listed first wins, otherwise the
  // explicit markdown request beats a wildcard.
  return !(html.type === HTML && html.index < markdown.index);
}

const GUIDES_PATH = '/guides';
const GUIDES_VARIANT_PATH = '/guides-b';
const CRAWLER =
  /bot|crawl|spider|slurp|preview|scanner|monitor|lighthouse|headless|curl|wget|python|fetch|http/i;

/** Share of /guides visitors sent to the variant, as a whole number 0 to 100. */
export function guidesVariantPercent(raw) {
  const parsed = Number.parseInt(raw, 10);
  if (Number.isNaN(parsed)) return 0;
  return Math.min(Math.max(parsed, 0), 100);
}

/** FNV-1a hash of a string, reduced to a bucket from 0 to 99. */
export function bucketOf(value) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0) % 100;
}

/** True when this request should be redirected to the variant layout. */
export function inGuidesVariant({percent, ip, userAgent, accept}) {
  if (percent <= 0) return false;
  if (!ip || !userAgent || CRAWLER.test(userAgent)) return false;
  if (prefersMarkdown(accept)) return false;
  return bucketOf(`${ip}|${userAgent}`) < percent;
}

function guidesExperiment(request, url) {
  try {
    if (request.method !== 'GET') return undefined;
    const forwarded = request.headers.get('x-forwarded-for') || '';
    const ip = request.headers.get('x-real-ip') || forwarded.split(',')[0].trim();
    const assigned = inGuidesVariant({
      percent: guidesVariantPercent(process.env.GUIDES_AB_PERCENT),
      ip,
      userAgent: request.headers.get('user-agent'),
      accept: request.headers.get('accept'),
    });
    if (!assigned) return undefined;

    const target = new URL(GUIDES_VARIANT_PATH, url);
    target.search = url.search;
    return new Response(null, {
      status: 302,
      headers: {
        Location: target.toString(),
        // The redirect differs per visitor, so it must never be cached.
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    // Never let the experiment break the guides page.
    return undefined;
  }
}

export default function middleware(request) {
  const url = new URL(request.url);
  if (url.pathname === GUIDES_PATH) return guidesExperiment(request, url);

  // Guard on top of the matcher: never touch any path but the homepage.
  if (url.pathname !== '/' || !prefersMarkdown(request.headers.get('accept'))) {
    // Returning nothing continues to the static file as usual.
    return undefined;
  }

  // Same header that `rewrite()` from @vercel/functions sets; written
  // directly to avoid pulling that package's dependency tree into the build.
  return new Response(null, {
    headers: {
      'x-middleware-rewrite': new URL('/index.md', url).toString(),
    },
  });
}
