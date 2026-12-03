Use [Extended Attributes](/docs/dbt-platform-environments#extended-attributes) and [Environment Variables](/docs/environment-variables) when connecting to the Semantic Layer. If you set a value directly in the Semantic Layer Credentials, it will have a higher priority than Extended Attributes. When using environment variables, the default value for the environment will be used. <Constant name="dbt" /> substitutes these values with a pattern match, not Jinja, so job and personal overrides don't apply, built-in variables aren't available, and default values can contain only letters, numbers, and underscores.

For example, set the warehouse by using `{{env_var('DBT_WAREHOUSE')}}` in your Semantic Layer credentials.

Similarly, if you set the account value using `{{env_var('DBT_ACCOUNT')}}` in Extended Attributes, dbt will check both the Extended Attributes and the environment variable.
