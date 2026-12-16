// Config for the /guides-b layout experiment (variant B of the guides index page).
// Holds the page-level lists: topic groups, filter options, and quickstart tiles.
//
// Each guide sets its own place on the page in its frontmatter:
//   guide_group: one `key` from GROUPS below. Sets the topic row and the Topic
//     filter. Missing or unknown means "More guides".
//   guide_platforms: data platforms the guide is about, as in PLATFORMS below.
//     Optional. Drives the Data platform filter.
//   guide_dbt_versions: 'dbt v1' or 'dbt v2', only when the guide is written
//     for one of them. Optional. Drives the dbt version filter.
//   guide_order: position within the group, lowest first. Optional, defaults to last.

export const GROUPS = [
  { key: 'start', title: 'Get started', blurb: 'Quickstarts that take you from zero to a working dbt project.' },
  { key: 'ai', title: 'Build with AI', blurb: 'Use dbt Wizard and the dbt MCP server in your workflow.' },
  { key: 'migrate', title: 'Migrate and upgrade', blurb: 'Bring existing SQL or an older setup onto current dbt.' },
  { key: 'deploy', title: 'Deploy and automate', blurb: 'Schedule runs, test changes before merge, and send alerts.' },
  { key: 'platform', title: 'Go deeper on your data platform', blurb: 'Platform-specific setup, tuning, and features beyond the quickstart.' },
  { key: 'semantic', title: 'Semantic Layer and dbt Mesh', blurb: 'Define metrics once and share models across projects.' },
  { key: 'skills', title: 'Sharpen your dbt skills', blurb: 'Troubleshooting, advanced modeling, and building adapters.' },
  { key: 'other', title: 'More guides', blurb: '' },
];

export const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

// Order of the Data platform filter. A platform used in a guide but missing
// here still shows, after these.
export const PLATFORMS = ['Snowflake', 'Databricks', 'BigQuery', 'Redshift', 'Microsoft Fabric', 'Azure Synapse', 'Amazon Athena', 'Starburst Galaxy', 'Teradata', 'DuckDB', 'Dremio'];

export const VERSIONS = ['dbt v1', 'dbt v2'];

// The quickstarts shown as tiles above the topic rows. New readers start on
// dbt v2 or on dbt platform, so those come first. A guide listed here is left
// out of its topic row so it doesn't show twice. It still shows in "View all"
// and in search and filter results.
export const START_TILES = [
  { id: 'dbt', name: 'dbt v2', note: 'Local, with VS Code' },
  { id: 'snowflake', name: 'Snowflake', note: 'On dbt platform' },
  { id: 'bigquery', name: 'BigQuery', note: 'On dbt platform' },
  { id: 'databricks', name: 'Databricks', note: 'On dbt platform' },
  { id: 'dbt-charts', name: 'dbt Charts', note: 'Quickstart' },
  { id: 'duckdb', name: 'DuckDB', note: 'Get up and running quickly locally' },
];
