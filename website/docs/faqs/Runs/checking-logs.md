---
title: How can I see the SQL that dbt is running?
description: "Review logs to check the SQL dbt is running"
sidebar_label: 'Reviewing SQL that dbt runs'
id: checking-logs

---

To review the SQL that dbt runs, find the compiled SQL for the model, test, or other resource you want to inspect.

<Tabs
  defaultValue="dbt-v1"
  values={[
    { label: 'dbt v1', value: 'dbt-v1' },
    { label: 'Local dbt v2', value: 'local-v2' },
    { label: 'Job runs (dbt v2)', value: 'jobs-dbt-v2' },
    { label: 'Studio IDE', value: 'platform-ide' },
  ]}
>

<TabItem value="dbt-v1">

If you ran a dbt command locally with <Constant name="dbtv1" />:

1. Check the terminal output. When a resource fails, dbt prints a `compiled code at` line with the file path to the compiled SQL.
2. Open the file at that path from your project directory, or print its contents with `cat` and the file path.
3. If you need to browse manually, look in these directories:
    * `target/compiled/` for compiled `select` statements (for example, models and data tests). Generic tests defined in YAML often land under `target/compiled/PROJECT_NAME/models/YAML_FILE/`. Singular tests often land under `target/compiled/PROJECT_NAME/tests/`.
    * `target/run/` for compiled `create` statements (for example, the SQL dbt executed to build a model)
4. For verbose logging of all queries dbt runs, open `logs/dbt.log`.

   The `compiled code at` line looks like this:

   ```text
   compiled code at target/compiled/PROJECT_NAME/models/MODEL_NAME.sql
   ```

</TabItem>

<TabItem value="local-v2">

If you ran a dbt command locally with <Constant name="dbtv2" />:

1. Look under `target/compiled/` in your project folder for compiled `select` statements (models, tests, and more). Generic tests often land under a path such as `target/compiled/PROJECT_NAME/target/generic_tests/`.
2. Look under `target/run/` for the SQL dbt executed to build models and similar resources.
3. When a data test fails and you want to preview the failing rows in the terminal, run `dbt show -s` with the test name (for example, `dbt show -s unique_my_model_id`).
4. If a data test failed and you want the full debug steps, refer to [Debug failed tests](/faqs/Runs/failed-tests).

</TabItem>

<TabItem value="jobs-dbt-v2">

If the command ran during a scheduled or deployed job on the <Constant name="fusion_engine" />:

1. From the main menu, go to **Orchestration** → **Runs**.
2. Select the run from the list. The **Run summary** tab opens.
3. In the run steps list, select the **Invoke dbt** step for the command you want to inspect (for example, `dbt run` or `dbt test`).
4. Click the resource name (for example, a model or test) to expand its log output. Use the status filters (for example, **Success** or **Failure**) to narrow the list if needed.
5. Turn on **Debug logs**.
6. If the log output is truncated, click **Download**, then **Download all debug logs**, then search the file for the resource name or `select`.
7. Find the compiled SQL in the log output. For data tests, dbt often wraps the test SQL in an outer `select` that returns a failure count. To inspect the failing rows, copy the inner query (the SQL inside the wrapper).

For more on job run logs, refer to [Run visibility](/docs/deploy/run-visibility).

:::note Jobs on <Constant name="dbtv1" />
If the job ran on <Constant name="dbtv1" />, open the **Invoke dbt** step, expand **System logs**, turn on **Debug logs**, and search the log text for the resource name or `select`. Those runs do not use the **Success** / **Failure** resource filters described in this tab. If the log shows a count wrapper around test SQL, copy the inner query when you want to inspect the failing rows.
:::

If a data test failed and you want to inspect the failing records, refer to [Debug failed tests](/faqs/Runs/failed-tests).

</TabItem>

<TabItem value="platform-ide">

If you ran a dbt command in the <Constant name="studio_ide" />:

1. Click the `^` icon next to the command bar to open the **Invocation history** drawer.
2. In the invocation list, select the dbt command you want to inspect (for example, `dbt run` or `dbt test`).
3. Click the resource name (for example, a model or test) to expand its log output. Use the status tabs (for example, **Pass** or **Error**) to filter the list if needed.
4. Turn on **Debug logs**.
5. Find the compiled SQL in the log output. For data tests, dbt often wraps the test SQL in an outer `select` that returns a failure count. To inspect the failing rows, copy the inner query (the SQL inside the wrapper).

If a data test failed and you want to inspect the failing records, refer to [Debug failed tests](/faqs/Runs/failed-tests).

</TabItem>

</Tabs>
