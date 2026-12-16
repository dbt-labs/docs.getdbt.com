// Config for the /guides-b layout experiment (variant B of the guides index page).
// Maps each guide `id` to a goal group and a short list of filter topics.
// Guides missing from GUIDE_META still render, under "More guides".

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

export const GUIDE_META = {
  "adapter-creation-v2": {
    "group": "skills",
    "topics": [
      "Adapters"
    ],
    "order": 57
  },
  "adapter-creation": {
    "group": "skills",
    "topics": [
      "Adapters"
    ],
    "order": 56
  },
  "airflow-and-dbt-cloud": {
    "group": "deploy",
    "topics": [
      "Orchestration and CI"
    ],
    "order": 31
  },
  "athena": {
    "group": "start",
    "topics": [
      "Quickstart",
      "Other data platforms"
    ],
    "order": 6
  },
  "azure-synapse-analytics": {
    "group": "start",
    "topics": [
      "Quickstart",
      "Other data platforms"
    ],
    "order": 5
  },
  "bigquery": {
    "group": "start",
    "topics": [
      "Quickstart",
      "BigQuery"
    ],
    "order": 1
  },
  "building-packages": {
    "group": "skills",
    "topics": [
      "Advanced modeling"
    ],
    "order": 55
  },
  "clone-jaffle-shop": {
    "group": "start",
    "topics": [
      "Quickstart"
    ],
    "order": 13
  },
  "create-new-materializations": {
    "group": "skills",
    "topics": [
      "Advanced modeling"
    ],
    "order": 53
  },
  "custom-cicd-pipelines": {
    "group": "deploy",
    "topics": [
      "Orchestration and CI"
    ],
    "order": 30
  },
  "customize-schema-alias": {
    "group": "skills",
    "topics": [
      "Advanced modeling"
    ],
    "order": 54
  },
  "databricks": {
    "group": "start",
    "topics": [
      "Quickstart",
      "Databricks"
    ],
    "order": 2
  },
  "databricks-workflows": {
    "group": "deploy",
    "topics": [
      "Orchestration and CI",
      "Databricks"
    ],
    "order": 32
  },
  "dbt-charts": {
    "group": "start",
    "topics": [
      "Quickstart"
    ],
    "order": 12
  },
  "dbt-migration-1": {
    "group": "migrate",
    "topics": [
      "Migration"
    ],
    "order": 18
  },
  "dbt-migration-2": {
    "group": "migrate",
    "topics": [
      "Migration"
    ],
    "order": 19
  },
  "dbt-migration-3": {
    "group": "migrate",
    "topics": [
      "Migration"
    ],
    "order": 20
  },
  "optimize-dbt-models-on-databricks": {
    "group": "platform",
    "topics": [
      "Databricks"
    ],
    "order": 40
  },
  "dbt-package-compat": {
    "group": "migrate",
    "topics": [
      "dbt v2 upgrade"
    ],
    "order": 23
  },
  "dbt-platform-local-workflow": {
    "group": "migrate",
    "topics": [
      "dbt v2 upgrade"
    ],
    "order": 24
  },
  "dbt-python-bigframes": {
    "group": "platform",
    "topics": [
      "BigQuery"
    ],
    "order": 44
  },
  "dbt-python-snowpark": {
    "group": "platform",
    "topics": [
      "Snowflake"
    ],
    "order": 42
  },
  "dbt": {
    "group": "start",
    "topics": [
      "Quickstart"
    ],
    "order": 9
  },
  "prepare-v2-upgrade": {
    "group": "migrate",
    "topics": [
      "dbt v2 upgrade"
    ],
    "order": 21
  },
  "upgrade-to-v2": {
    "group": "migrate",
    "topics": [
      "dbt v2 upgrade"
    ],
    "order": 22
  },
  "debug-errors": {
    "group": "skills",
    "topics": [
      "Troubleshooting"
    ],
    "order": 50
  },
  "debug-schema-names": {
    "group": "skills",
    "topics": [
      "Troubleshooting"
    ],
    "order": 51
  },
  "build-dremio-lakehouse": {
    "group": "platform",
    "topics": [
      "Other data platforms"
    ],
    "order": 45
  },
  "duckdb": {
    "group": "start",
    "topics": [
      "Quickstart",
      "Other data platforms"
    ],
    "order": 10
  },
  "iceberg": {
    "group": "platform",
    "topics": [
      "Snowflake"
    ],
    "order": 43
  },
  "manual-install": {
    "group": "start",
    "topics": [
      "Quickstart"
    ],
    "order": 11
  },
  "mesh-qs": {
    "group": "semantic",
    "topics": [
      "Quickstart"
    ],
    "order": 49
  },
  "mf-time-spine": {
    "group": "semantic",
    "topics": [
      "Semantic Layer",
      "Quickstart"
    ],
    "order": 47
  },
  "microsoft-fabric": {
    "group": "start",
    "topics": [
      "Quickstart",
      "Other data platforms"
    ],
    "order": 4
  },
  "migrate-from-spark-to-databricks": {
    "group": "migrate",
    "topics": [
      "Migration",
      "Databricks"
    ],
    "order": 26
  },
  "migrate-from-stored-procedures": {
    "group": "migrate",
    "topics": [
      "Migration"
    ],
    "order": 27
  },
  "migrate-off-legacy-dbt-versions": {
    "group": "migrate",
    "topics": [
      "Migration"
    ],
    "order": 25
  },
  "productionize-your-dbt-databricks-project": {
    "group": "platform",
    "topics": [
      "Databricks"
    ],
    "order": 41
  },
  "prompt-cookbook": {
    "group": "ai",
    "topics": [
      "AI"
    ],
    "order": 15
  },
  "qs-mcp-local": {
    "group": "ai",
    "topics": [
      "AI",
      "Quickstart"
    ],
    "order": 16
  },
  "qs-mcp-oauth": {
    "group": "ai",
    "topics": [
      "AI",
      "Quickstart"
    ],
    "order": 17
  },
  "redshift": {
    "group": "start",
    "topics": [
      "Quickstart",
      "Other data platforms"
    ],
    "order": 3
  },
  "refactoring-legacy-sql": {
    "group": "migrate",
    "topics": [
      "Migration"
    ],
    "order": 28
  },
  "serverless-datadog": {
    "group": "deploy",
    "topics": [
      "Webhooks"
    ],
    "order": 36
  },
  "serverless-pagerduty": {
    "group": "deploy",
    "topics": [
      "Webhooks"
    ],
    "order": 35
  },
  "set-up-ci": {
    "group": "deploy",
    "topics": [
      "Orchestration and CI"
    ],
    "order": 29
  },
  "set-up-your-databricks-dbt-project": {
    "group": "platform",
    "topics": [
      "Databricks"
    ],
    "order": 39
  },
  "sl-partner-integration-guide": {
    "group": "semantic",
    "topics": [
      "Semantic Layer"
    ],
    "order": 48
  },
  "sl-qs": {
    "group": "semantic",
    "topics": [
      "Semantic Layer",
      "Quickstart"
    ],
    "order": 46
  },
  "snowflake": {
    "group": "start",
    "topics": [
      "Quickstart",
      "Snowflake"
    ],
    "order": 0
  },
  "starburst-galaxy": {
    "group": "start",
    "topics": [
      "Quickstart",
      "Other data platforms"
    ],
    "order": 7
  },
  "teradata": {
    "group": "start",
    "topics": [
      "Quickstart",
      "Other data platforms"
    ],
    "order": 8
  },
  "terminal-guide": {
    "group": "start",
    "topics": [
      "Quickstart"
    ],
    "order": 14
  },
  "using-jinja": {
    "group": "skills",
    "topics": [
      "Advanced modeling"
    ],
    "order": 52
  },
  "zapier-ms-teams": {
    "group": "deploy",
    "topics": [
      "Webhooks"
    ],
    "order": 34
  },
  "zapier-refresh-mode-report": {
    "group": "deploy",
    "topics": [
      "Webhooks"
    ],
    "order": 37
  },
  "zapier-refresh-tableau-workbook": {
    "group": "deploy",
    "topics": [
      "Webhooks"
    ],
    "order": 38
  },
  "zapier-slack": {
    "group": "deploy",
    "topics": [
      "Webhooks"
    ],
    "order": 33
  }
};
