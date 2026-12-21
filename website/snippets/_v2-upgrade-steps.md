#### Upgrade considerations

Keep in mind the following considerations during the upgrade process:

- **Manifest compatibility** &mdash; <Constant name="dbtv2" /> produces a `v12` [manifest](/reference/artifacts/manifest-json) that's compatible with <Constant name="dbtv1" />. The only differences are optional <Constant name="dbtv2" />-specific fields that only <Constant name="dbtv2" /> writes, which <Constant name="dbtv1" /> safely ignores.

  As a result, you can run <Constant name="dbtv2" /> and <Constant name="dbtv1" /> side by side. State-dependent features such as `state:modified`, `--defer`, and cross-environment `dbt docs generate` work across mixed <Constant name="dbtv2" /> and <Constant name="dbtv1" /> environments, so you can migrate to <Constant name="dbtv2" /> incrementally without breaking existing <Constant name="dbtv1" /> jobs.

<!--
- **dbtState-aware orchestration** &mdash; If using [state-aware orchestration](/docs/deploy/state-aware-about), dbt doesn't detect a change if a table or view is dropped outside of dbt, as the cache is unique to each <Constant name="dbt_platform" /> environment. This means state-aware orchestration will not rebuild that model until either there is new data or a change in the code that the model uses.
  - **Workarounds:**
    - Use the **Clear cache** button on the target Environment page to force a full rebuild (acts like a reset), or
    - Temporarily disable state-aware orchestration for the job and rerun it.
-->
  :::caution State-aware orchestration is now dbt State
  [dbt State](/docs/deploy/dbt-state-about) works with all engines and environments: <Constant name="dbtv1" />, the <Constant name="dbt_platform" />, and <Constant name="dbtv2" />.

  If you were using state-aware orchestration prior to June 1, 2026, you can continue using it. Once you start your free dbt State trial, it will be extended beyond the standard 30-day period. If the extension isn't applied to your account, contact your account team. To get started, refer to [Migrate from state-aware orchestration](/docs/deploy/dbt-state-migration).
  :::

