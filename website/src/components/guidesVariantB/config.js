// Config for the /guides-b layout experiment (variant B of the guides index page).
// Holds the page-level lists: topic groups, filter options, and quickstart tiles.
//
// Each guide sets its own place on the page in its frontmatter:
//   guide_group: one `key` from GROUPS below. Missing or unknown means "More guides".
//   guide_topics: values from TOPICS below. These drive the Topic filter.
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

export const TOPICS = ['Quickstart', 'AI', 'Migration', 'dbt v2 upgrade', 'Orchestration and CI', 'Webhooks', 'Semantic Layer', 'Snowflake', 'Databricks', 'BigQuery', 'Other data platforms', 'Troubleshooting', 'Advanced modeling', 'Adapters'];


// The six most-visited quickstarts. Every other quickstart shows in the
// "Get started" list, so this list only changes if the top six change.
export const START_TILES = [
  { id: 'dbt', name: 'dbt v2', note: 'Quickstart' },
  { id: 'snowflake', name: 'Snowflake', note: 'Quickstart' },
  { id: 'bigquery', name: 'BigQuery', note: 'Quickstart' },
  { id: 'databricks', name: 'Databricks', note: 'Quickstart' },
  { id: 'microsoft-fabric', name: 'Microsoft Fabric', note: 'Quickstart' },
  { id: 'duckdb', name: 'DuckDB', note: 'No warehouse needed' },
];
