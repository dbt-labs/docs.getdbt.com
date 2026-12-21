# Content style guide

This guide defines standards for writing documentation on docs.getdbt.com. Follow these rules to ensure clarity, consistency, and accessibility.

For questions not covered here, refer to the [Microsoft Writing Style Guide](https://docs.microsoft.com/en-us/style-guide/welcome/) and the [Chicago Manual of Style](https://www.chicagomanualofstyle.org/home.html).

## Quick reference

| Category | Rule |
|----------|------|
| Voice | Use active voice |
| Tense | Use present tense |
| Person | Use second person ("you") |
| Capitalization | Use sentence case for titles and headings |
| Lists | Use parallel structure; no ending punctuation unless complete sentences |
| Code | Use backticks for inline code, code blocks for multi-line |
| Links | Use relative paths; descriptive link text |

## Table of contents

- [Naming conventions and branding](#naming-conventions-and-branding)
- [File and folder structure](#file-and-folder-structure)
- [Markdown syntax](#markdown-syntax)
- [Text formatting](#text-formatting)
- [UI elements](#ui-elements)
- [Capitalization](#capitalization)
- [Titles and headings](#titles-and-headings)
- [Lists](#lists)
- [Tables](#tables)
- [Cards](#cards)
- [Code formatting](#code-formatting)
- [Links](#links)
- [Images](#images)
- [Word choice and terminology](#word-choice-and-terminology)
- [Callouts](#callouts)
- [AI assistant guidance](#ai-assistant-guidance)

---

## Naming conventions and branding

### dbt products

Always use these exact names (case-sensitive):

| Product | Usage | Notes |
|---------|-------|-------|
| dbt | Default reference | The product and the team that works on it. Use for general features that don't need version gating (like for v1) or new default features going forward with v2 |
| dbt v1 | Versions ≤1.x (formerly "dbt Core" or "dbt Core v1.x") | Always lowercase "dbt". Write "dbt v1" in a header or at the start of a sentence; use bare "v1" inline |
| dbt v2 | Versions ≥2.x (formerly "Fusion" / "dbt Fusion engine" / "dbt Core 2.0") | Always lowercase "dbt". Write "dbt v2" in a header or at the start of a sentence; use bare "v2" inline |
| dbt OSS | The Apache 2.0 open-source distribution of v2 | Hard-code the literal text — there is no `<Constant>` for it. Not a synonym for dbt v2, which also covers the proprietary distribution |
| dbt platform | Cloud-based offering | Formerly "dbt Cloud"; "dbt" is the product name, "platform" is a descriptor and shouldn't be capitalized |
| dbt VS Code extension | The official dbt extension for VS Code and related editors | Can be shortened to "vsce" for filenames and URLs but should always be spelled out in prose and titles |

Plan tiers (capitalize): Developer, Starter, Enterprise, Enterprise+

### Company name

dbt is part of Fivetran. Choose the name based on what the sentence is about:

| Topic | Use | Example |
|-------|-----|---------|
| The product, features, roadmap, or the team that builds it | dbt | "dbt reviews and merges community adapter PRs." |
| Support, account management, terms, privacy, and billing | Fivetran | "Contact Fivetran support to change your billing plan." |

Don't use "dbt Labs" as the company name. When you can't tell which applies, default to dbt.

### dbt features

**Capitalize these product names:**
- Studio IDE
- Insights
- Catalog
- dbt Mesh
- Orchestrator
- Semantic Layer
- Copilot
- dbt MCP server
- dbt Wizard
- dbt Charts
- Lake Compute
- dbt Information Schema
- Wizard Desktop

**Do not capitalize these features:**
- dbt platform
- models
- environments
- configs
- settings
- column-level lineage

### Third-party brands

We have many official and unofficial partners in the world of dbt and we must respect their branding. Use official branding. Update when vendors rebrand.

| ❌ Avoid | ✅ Use |
|----------|--------|
| Microsoft Azure Active Directory | Microsoft Entra ID |
| VScode | VS Code |
| Visual Studio Code | VS Code (acceptable shorthand) |

### Acronyms and initialisms

Use all caps unless another standard exists (such as in code blocks):

| ❌ Avoid | ✅ Use |
|----------|--------|
| yaml | YAML |
| sql | SQL |
| json | JSON |
| DBT | dbt |

**Exception:** File extensions use lowercase (`.sql`, `.yml`) or inside code blocks (```yaml)


## File and folder structure

### File naming rules

1. Use lowercase with hyphens (`kebab-case`)
2. Keep names short. They appear in the URL
3. Be descriptive but concise
4. Avoid redundant words:
| ❌ Redundant (avoid) | ✅  Prefer |
|----------------------|-----------|
| `users_model.sql`     | `users.sql` or `user_orders.sql` |
| `macros_utils.sql`     | `utils.sql` |
| `schema_schema.yml` | `schema.yml` |

| ❌ Avoid | ✅ Use |
|----------|--------|
| `/docs/deploy/how-we-think-about-architecture` | `/docs/platform/about-platform/architecture` |
| `getting-started-with-dbt-setup.md` | `dbt-setup.md` |

### Sidebar configuration

- Edit `sidebar.js` only when adding or removing pages
- The left sidebar (leftbar) is defined in `sidebar.js`
- The right sidebar (page TOC) generates automatically from H2 (##) and H3 (###) headings
- Expect merge conflicts in `sidebar.js`. Review carefully and accept other contributors' changes
- Ensure content is placed into proper directory (/docs, /guides, /reference, etc.)
- Keep sidebar ordering consistent with the existing content hierarchy

---

## Markdown syntax

### Link syntax

| Element | Syntax |
|---------|--------|
| External link | `[Title](https://www.example.com)` |
| Internal link | `[Title](/docs/folder/file-name)` |
| Anchor link (same page) | `[Title](#section-name)` |
| Relative link (other page) | `[Title](/docs/folder/file-name#section-name)` |

**Valid path prefixes:**
- `/docs/`
- `/guides/`
- `/reference/`
- `/community/`

Do not include file extensions (like .md) in internal links.

### Image syntax

We use the Lightbox feature for image posting. Use the following syntax for posting images (width optional. Use it to resize large images):

```markdown
<Lightbox src="/img/docs/image-name.jpg" width=60% title="Concise description"/>
```

---

## Text formatting

### When to use each format

| Format | Use for | Example |
|--------|---------|---------|
| *Italics* | Emphasis | Do *not* leave belongings on the bus. |
| **Bold** | UI elements, titles, headers | Click **Submit**. |
| `Code` | Code, paths, filenames, commands, parameters | Update `dbt_project.yml` |

### Code formatting rules

Use code font for:
- Source code (SQL, YAML, JavaScript)
- Placeholder text
- Directory paths (`/opt/homebrew/bin/`)
- Directory names (the `etc` directory)
- Filenames (`dbt_project.yml`)
- Git branch names (`main`)
- Commands (`ghe-cluster-status`)
- Arguments, parameters, keys
- Adapter names (`dbt-snowflake`)

**Do not:**
- Combine multiple text decorations
- Use inline links within command names (❌ Use [`dbt run`](/docs/commands/run) to build your models.

---

## UI elements

### Standard terminology

| Element | Verb | Example |
|---------|------|---------|
| Button | Click | Click **Submit**. |
| Checkbox | Select / Clear | Select the **New** option. |
| Dropdown | Select / Choose | In **Create**, select **From a template**. |
| Radio button | Select / Choose / Clear | Choose **Small size**. |
| Text field | Enter | In **Address**, enter your company's address. |

**Avoid:** "Click the button", "Check/Uncheck", "Hit", "Tap"

### Describing UI location

Use positional terms: upper, lower, center, left, right

✅ Use the search box in the upper left corner.  
✅ Access guides from the **Guides** menu at the top of the page.

### UI sections

Bold section names. Avoid "panel" and "pane."

✅ In the **Settings** section, choose the default address.  
❌ Review orders from the **History** pane.

---

## Capitalization

### Rules

1. Use sentence case for titles and headings
2. Capitalize product names (see [product list](#dbt-features))
3. Capitalize acronyms and proper nouns
4. Do not capitalize common features

---

## Titles and headings

### Rules

1. Use sentence case
2. Be descriptive and action-oriented
3. Keep concise
4. Match the content type (see [content types](https://github.com/dbt-labs/docs.getdbt.com/blob/current/contributing/content-types.md))

---

## Lists

### When to use each type

| Type | Use when |
|------|----------|
| Bulleted (unordered) | Items can appear in any order |
| Numbered (ordered) | Steps must follow a sequence |

### List rules

1. Include at least two items
2. Use parallel grammatical structure
3. Start each item with a capital letter
4. Do not end items with commas, semicolons, or conjunctions
5. Use periods only for complete sentences
6. Introduce with a heading or complete sentence/fragment followed by a colon

### Examples

**Bulleted list:**
> A dbt project must contain at minimum:
> - Models: Single `.sql` files containing `select` statements
> - A project file: `dbt_project.yml` that configures your project

**Numbered list:**
> ## Create a new branch
> 1. Navigate to the **Develop** interface.
> 2. Click **+ create new branch** and enter `add-customers-model`.

---

## Tables

### Table rules

1. Introduce with a heading or sentence/fragment followed by a colon
2. Use a header row
3. Use sentence case for all content
4. Keep content concise

### When to avoid tables

- Content becomes hard to read
- Cells require excessive text
- Mobile display suffers
- The content is step-by-step
- There are only one or two items
- It isn’t meant for side-by-side comparison
- A list or headings would be clearer
**Alternative formats:** Definition lists, separate subsections, tabs, separate pages.

---

## Cards

Use the `<Card` component to display content and actions on a single topic. These are primarily used on landing pages that link out to multiple related subjects.

### Grid options

| Class | Columns | Use case |
|-------|---------|----------|
| `grid--2-col` | 2 | Default choice |
| `grid--3-col` | 3 | Common use |
| `grid--4-col` | 4 | Limited text only (≤15 words) |
| `grid--5-col` | 5 | Limited text only (≤15 words) |

**For 4-5 columns:** Set `hide_table_of_contents: true` in the frontmatter to hide the right table of contents and prevent crowding.

### Card component syntax

```jsx
<div className="grid--3-col">

<Card
    title="Studio IDE"
    body="The IDE is the easiest way to develop dbt models."
    link="/docs/platform/studio-ide/develop-in-studio"
    icon="pencil-paper"/>

<Card
    title="Another feature"
    body="Description with <a href='https://example.com'>inline link</a>"
    icon="pencil-paper"/>

</div>
```

### Card props

| Prop | Required | Description |
|------|----------|-------------|
| `title` | Yes | Clear, action-oriented title |
| `body` | Yes | Actionable or informative text; supports `<a href>` |
| `link` | No | Makes entire card clickable; overrides body links |
| `icon` | No | Icon from `/website/static/img/icons/` |

---

## Code formatting

### Code blocks

1. Keep lines under 60 characters
2. Place explanatory text before the code block
3. Specify the language for syntax highlighting
4. Show context from the larger file

**Common language tags:** `yaml`, `sql`, `shell`, `python`, `javascript`

### Code block rules

- Avoid markup inside command output
- Only use `$` prefix when showing command output in the same block

### Example with context

✅ **Good:**
```yaml
name: my_dbt_project
version: 1.0.0

config-version: 2

vars:
  start_date: '2021-06-01'
```

❌ **Avoid** (missing context):
```yaml
config-version: 2

vars:
  start_date: '2021-06-01'
```

### Placeholder text

Use SCREAMING_SNAKE_CASE for values users must replace:

```yaml
my-redshift-db:
  target: dev
  outputs:
    dev:
      type: redshift
      cluster_id: CLUSTER_ID
```

Explain placeholders in the preceding paragraph. For example, you'd explain CLUSTER_ID:
> Replace CLUSTER_ID with the ID assigned to this cluster.

---

## Links

### Internal links

1. Use relative paths from content root
2. Do not include file extensions
3. Do not use paths relative to the current document

**Valid prefixes:** `/docs/`, `/guides/`, `/reference/`, `/community/`

**Example:**
```markdown
[Regions & IP Addresses](/docs/platform/about-platform/access-regions-ip-addresses)
```

**Section links:**
```markdown
[incremental models](/docs/build/incremental-models#understand-incremental-models)
```

### Link text rules

| ❌ Avoid | ✅ Use |
|----------|--------|
| `https://some.site.com` | [Some site](https://some.site.com) |
| [Click here](url) | [dbt docs](url) |
| Visit our website | Read the [setup guide](/docs/setup) |

**Acceptable verbs:** visit, read, refer to

### Link destinations to avoid

- Sales or promotional material
- General landing pages
- Paywalled content
- Untrusted sites
- Personal sites or file shares
- Instant downloads

---

## Images

### Alt text

Every image must include descriptive alt text for screen readers.

### File requirements

1. Save images to `/website/static/img/`
2. Use `kebab-case` or `snake_case` filenames
3. Use JPEG or PNG format
4. Add icons to both `/img/icons/` and `/img/icons/white/`

### Screenshot guidelines

**When to use screenshots:**
- Highlighting navigation
- Showing on-screen elements
- Demonstrating product visuals

**When not to use screenshots:**
- Code inputs/outputs (use code blocks)
- Content that changes frequently

### Screenshot rules

- Redact all PII (names, emails, phone numbers) and sensitive info (like account numbers, internal IDs, tokens, environment details)
- Exclude URL and bookmark bars
- Use generic names (John Doe, Jane Doe) in account fields
- Capture only the relevant area 
- Crop to the relevant UI area only
- Use a consistent theme (default / light)

### Callout annotations

When highlighting UI elements:
- Use transparent boxes with red borders (medium line thickness)
- Place callouts near elements without covering details
- For multiple elements, use numbered callouts with a legend

**Numbered callout format:**
- Font: Helvetica, 30pt, Red, Bold

### Icon reference

Use [Google Material Icons](https://fonts.google.com/icons?selected=Material+Icons) for icon names.

✅ Click the menu icon  
❌ Click the hamburger menu icon

---

## Word choice and terminology

### Voice and tense

| Rule | ✅ Use | ❌ Avoid |
|------|--------|----------|
| Active voice | Developers add files. | Files are added by developers. |
| Present tense | This command runs the job. | This command will run the job. |
| Second person | You can configure... | Users can configure... |

### Spelling

Use US English spelling:

| ❌ Avoid | ✅ Use |
|----------|--------|
| standardise | standardize |
| licence | license |
| colour | color |

### Abbreviations and acronyms

1. Spell out acronyms on first use (except in titles)
2. Do not use an acronym that appears only once
3. Format: Full phrase (ACRONYM)

**Example:** Integrated Development Environment (IDE)

### Latin abbreviations

Avoid Latin abbreviations. Use plain language:

| ❌ Avoid | ✅ Use |
|----------|--------|
| i.e. | that is |
| e.g. | for example, like |
| etc. | and more, and so forth |
| N.B. | note |
| via  | using, through |

### Product terminology

| ❌ Avoid | ✅ Use |
|----------|--------|
| CLI (alone) | dbt CLI or dbt v1/v2 |
| dbt CLI | dbt platform CLI (full name) |
| enter (in UI) | type |
| type (in command line) | enter |
| e-mail | email |
| client, customer | person, human |
| organization | plan(s), account |
| hit, tap | press |
| soft limit | recommended limit |
| log in, login | sign in |
| signup | sign up |
| shell | terminal |
| login (noun) | username |

### Regional language

Avoid regional idioms. Write for a global audience.

❌ "Do the needful"  
✅ "Complete the required steps"

---

## Callouts

Use callouts sparingly for important information. Overuse reduces impact.

### Callout types

| Type | Syntax | Use for |
|------|--------|---------|
| Note | `:::note` | General notices |
| Info | `:::info` | Highlighted information |
| Tip | `:::tip` | Helpful suggestions |
| Caution | `:::caution` | Warnings and considerations |

### Syntax

```markdown
:::note Optional title

Callout content here.

:::
```

### Rules

1. Keep content minimal
2. Avoid general information, permissions, or prerequisites in callouts
3. One key point per callout

---

## AI assistant guidance

Use the `agent_guidance` frontmatter field to give AI assistants short instructions for a page. The build adds them under the title of the page's generated Markdown (`/<page>.md`) and in `llms-full.txt`. Readers don't see them on the rendered page.

Use it for step-by-step tutorials, like quickstarts, where assistants tend to share the whole guide at once or switch the reader to a different setup.

### Add a "Copy prompt" callout

Add `<AgentPrompt />` to a page to give readers a callout with a **Copy prompt** button. The prompt text stays hidden until they paste it into their AI assistant.

- **Page has `agent_guidance`:** use `<AgentPrompt />` with no children. The component builds the prompt from the frontmatter, so you write the rules once. The generated Markdown doesn't include the prompt, so assistants see the rules once, under the title.
- **Page has no `agent_guidance`:** put the prompt in the component. The prompt is hidden on the page, and the generated Markdown includes it.

  ```mdx
  <AgentPrompt>
  Walk me through this page one step at a time. Never ask for passwords or keys in chat.
  </AgentPrompt>
  ```

If a page has both, the frontmatter wins and the children are ignored. Don't restate `agent_guidance` rules in the callout.

### Recommended structure

Use these keys, in this order. Keys are labels for writers; only the values appear in the output.

| Key | What it tells the assistant | Example |
|-----|-----------------------------|---------|
| `pacing` | How to walk the reader through the page | In the first reply, confirm the reader's prerequisites and connection path before listing steps. Then default to one guide section per reply (combine two or three short sections), with all its steps, labeled Step 1, Step 2, and so on, and confirm the success check before continuing. If the reader asks for a different pace, follow it. |
| `stay_on_path` | The setup and configuration the page covers, and what to do if the reader wants a different one | This guide uses the dbt platform. Don't switch the reader to a local setup. |
| `safety` | Actions the assistant should never take | Never ask for passwords or keys in chat. |
| `signup_link` | When to share a tracked signup link, so clicks from assistant conversations show up in analytics | When the reader needs a dbt account, share `https://www.getdbt.com/signup?utm_source=ai_assistant&utm_medium=docs_md&utm_campaign=snowflake-qs` |
| `ask_when_unclear` | What to do when the page doesn't settle a question | Ask rather than guess when something is unclear. |

```yaml
agent_guidance:
  pacing: In the first reply, confirm the reader's prerequisites and connection path before listing steps. Then default to one guide section per reply (combine two or three short sections), with all its steps, labeled Step 1, Step 2, and so on, and confirm the success check before continuing. If the reader asks for a different pace, follow it.
  stay_on_path: This guide uses the dbt platform. Don't switch the reader to a local setup.
  safety: Never ask for passwords or keys in chat.
  signup_link: When the reader needs a dbt account, share https://www.getdbt.com/signup?utm_source=ai_assistant&utm_medium=docs_md&utm_campaign=snowflake-qs
  ask_when_unclear: Ask rather than guess when something is unclear.
```

For `signup_link`, keep `utm_source=ai_assistant` and `utm_medium=docs_md` the same on every page, and set `utm_campaign` to the guide's ID plus `-qs` (for example, `bigquery-qs`). Write the full URL. The build turns it into a link in the generated Markdown.

### Rules

- Write direct instructions ("Give one guide section per reply"), not descriptions ("This guide is designed to be followed one step at a time").
- Limit each value to three short sentences or fewer, and use five items at most.
- Write plain text. Frontmatter doesn't render `<Constant>` or other components, so spell out product names.
- Don't include anything you wouldn't publish. The guidance is public in the generated Markdown and in the page HTML.
- Pace by guide section, not by individual step. A long guide has about a hundred numbered steps, so one step per reply can mean a hundred replies. Combine short sections so each reply has enough to do. Let the reader override the pace: say so in the rule.
- Add success checks ("You'll now see...") to the page's steps, so the assistant has something to confirm before moving on.
- Before merging, check the page's `.md` in the preview build and confirm the guidance appears once, under the title.

---

## Contributing

Your feedback helps drive us forward. At dbt, we want you to get involved if you see areas in the documentation that need improvement. That might include becoming a docs contributor or simply filing a GitHub issue so we know where to look. We have an incredible community of contributors, and our documents reflect that.

Your feedback improves these docs. To contribute:
- File a [GitHub issue](https://github.com/dbt-labs/docs.getdbt.com/issues)
- Submit a pull request
- Join the community discussions

This style guide evolves as we identify improvements. The dbt technical writing team reviews all contributions.
