---
title: "Integrate with other orchestration tools"
id: "deployment-tools"
sidebar_label: "Integrate with other tools"
pagination_next: null
---

Alongside [<Constant name="dbt" />](/docs/deploy/jobs), discover other ways to schedule and run your dbt jobs with the help of tools such as the ones described on this page.

Build and install these tools to automate your data workflows, trigger dbt jobs (including those hosted on <Constant name="dbt" />), and enjoy a hassle-free experience, saving time and increasing efficiency.

## Airflow

If your organization uses [Airflow](https://airflow.apache.org/), there are a number of ways you can run your dbt jobs, including:

<Tabs>

<TabItem value="airflowcloud" label="dbt platform">

Installing the [<Constant name="dbt" /> Provider](https://airflow.apache.org/docs/apache-airflow-providers-dbt-cloud/stable/index.html) to orchestrate <Constant name="dbt" /> jobs. This package contains multiple Hooks, Operators, and Sensors to complete various actions within <Constant name="dbt" />.

<DocCarousel slidesPerView={1}>

<Lightbox src="/img/docs/running-a-dbt-project/airflow_dbt_connector.png" title="Airflow DAG using DbtCloudRunJobOperator"/>

<Lightbox src="/img/docs/running-a-dbt-project/dbt_cloud_airflow_trigger.png" title="dbt job triggered by Airflow"/>

</DocCarousel>

</TabItem>

<TabItem value="airflowcore" label="dbt v1">

Invoking <Constant name="dbtv1" /> jobs through the [BashOperator](https://registry.astronomer.io/providers/apache-airflow/modules/bashoperator). In this case, be sure to install dbt into a virtual environment to avoid issues with conflicting dependencies between Airflow and dbt.

</TabItem>
</Tabs>

For more details on both of these methods, including example implementations, check out [this guide](https://docs.astronomer.io/learn/airflow-dbt-cloud).

## Automation servers

Automation servers (such as CodeDeploy, GitLab CI/CD ([video](https://youtu.be/-XBIIY2pFpc?t=1301)), Bamboo and Jenkins) can be used to schedule bash commands for dbt. They also provide a UI to view logging to the command line, and integrate with your git repository.

## Azure Data Factory

Integrate <Constant name="dbt" /> and [Azure Data Factory](https://learn.microsoft.com/en-us/azure/data-factory/) (ADF) for a smooth data process from data ingestion to data transformation. You can seamlessly trigger <Constant name="dbt" /> jobs upon completion of ingestion jobs by using the [dbt API](/docs/dbt-apis/overview) in ADF.

The following steps provides you with a detailed overview of how to trigger a <Constant name="dbt" /> job using the API in Azure Data Factory. To use the dbt API to trigger a job in <Constant name="dbt" /> through ADF:

1. In <Constant name="dbt" />, go to the job settings of the daily production job and turn off the scheduled run in the **Trigger** section.
2. You'll want to create a pipeline in ADF to trigger a <Constant name="dbt" /> job.
3. Securely fetch the <Constant name="dbt" /> service token from a key vault in ADF, using a web call as the first step in the pipeline.
4. Set the parameters in the pipeline, including the <Constant name="dbt" /> account ID and  job ID, as well as the name of the key vault and secret that contains the service token. 
    * You can find the <Constant name="dbt" /> job and account id in the URL, for example, if your URL is `https://YOUR_ACCESS_URL/deploy/88888/projects/678910/jobs/123456`, the account ID is 88888 and the job ID is 123456
5. Trigger the pipeline in ADF to start the <Constant name="dbt" /> job and monitor the status of the <Constant name="dbt" /> job in ADF.
6. In <Constant name="dbt" />, you can check the status of the job and how it was triggered in <Constant name="dbt" />.

## Cron

Cron is a decent way to schedule bash commands. However, while it may seem like an easy route to schedule a job, writing code to take care of all of the additional features associated with a production deployment often makes this route more complex compared to other options listed here.

## Dagster

If your organization uses [Dagster](https://dagster.io/), you can use the [dagster_dbt](https://docs.dagster.io/_apidocs/libraries/dagster-dbt) library to integrate dbt commands into your pipelines. This library supports the execution of dbt through <Constant name="dbt" /> or <Constant name="dbtv1" />. Running dbt from Dagster automatically aggregates metadata about your dbt runs. Refer to the [example pipeline](https://dagster.io/blog/dagster-dbt) for details.

## Databricks workflows 

Use Databricks workflows to call the <Constant name="dbt" /> job API, which has several benefits such as integration with other ETL processes, utilizing <Constant name="dbt" /> job features, separation of concerns, and custom job triggering based on custom conditions or logic. These advantages lead to more modularity, efficient debugging, and flexibility in scheduling <Constant name="dbt" /> jobs.

For more info, refer to the guide on [Databricks workflows and <Constant name="dbt" /> jobs](/guides/databricks-workflows).

## Kestra

If your organization uses [Kestra](http://kestra.io/), you can leverage the [dbt plugin](https://kestra.io/plugins/plugin-dbt) to orchestrate <Constant name="dbt" /> and <Constant name="dbtv1" /> jobs. Kestra's user interface (UI) has built-in [Blueprints](https://kestra.io/docs/user-interface-guide/blueprints), providing ready-to-use workflows. Navigate to the Blueprints page in the left navigation menu and [select the dbt tag](https://demo.kestra.io/ui/blueprints/community?selectedTag=36) to find several examples of scheduling <Constant name="dbtv1" /> commands and <Constant name="dbt" /> jobs as part of your data pipelines. After each scheduled or ad-hoc workflow execution, the Outputs tab in the Kestra UI allows you to download and preview all dbt build artifacts. The Gantt and Topology view additionally render the metadata to visualize dependencies and runtimes of your dbt models and tests. The <Constant name="dbt" /> task provides convenient links to easily navigate between Kestra and <Constant name="dbt" /> UI.

## Orchestra

If your organization uses [Orchestra](https://getorchestra.io), you can trigger dbt jobs using the <Constant name="dbt" /> API. Create an API token from your <Constant name="dbt" /> account and use this to authenticate Orchestra in the [Orchestra Portal](https://app.getorchestra.io). For details, refer to the [Orchestra docs on <Constant name="dbt" />](https://orchestra-1.gitbook.io/orchestra-portal/integrations/transformation/dbt-cloud).

Orchestra automatically collects metadata from your runs so you can view your dbt jobs in the context of the rest of your data stack.

The following is an example of the run details in <Constant name="dbt" /> for a job triggered by Orchestra:

<Lightbox src="/img/docs/running-a-dbt-project/dbt_cloud_orchestra_trigger.png" title="Example of Orchestra triggering a dbt job"/>

The following is an example of viewing lineage in Orchestra for dbt jobs:

<Lightbox src="/img/docs/running-a-dbt-project/orchestra_lineage_dbt_cloud.png" title="Example of a lineage view for dbt jobs in Orchestra"/>


## Prefect

If your organization uses [Prefect](https://www.prefect.io/), the way you will run your jobs depends on the dbt version you're on, and whether you're orchestrating <Constant name="dbt" /> or <Constant name="dbtv1" /> jobs. Refer to the following variety of options:

<Lightbox src="/img/docs/running-a-dbt-project/prefect_dag_dbt_cloud.jpg" width="75%" title="Prefect DAG using a dbt job run flow"/> 


### Prefect 2

<Tabs>

<TabItem value="prefect2cloud" label="dbt platform">

- Use the [trigger_dbt_cloud_job_run_and_wait_for_completion](https://prefecthq.github.io/prefect-dbt/cloud/jobs/#prefect_dbt.cloud.jobs.trigger_dbt_cloud_job_run_and_wait_for_completion) flow. 
- As jobs are executing, you can poll dbt to see whether or not the job completes without failures, through the [Prefect user interface (UI)](https://docs.prefect.io/ui/overview/).


</TabItem>

<TabItem value="prefect2core" label="dbt v1">

- Use the [trigger_dbt_cli_command](https://prefecthq.github.io/prefect-dbt/cli/commands/#prefect_dbt.cli.commands.trigger_dbt_cli_command) task. 
- For details on both of these methods, see [prefect-dbt docs](https://prefecthq.github.io/prefect-dbt/).

</TabItem>
</Tabs>


### Prefect 1

<Tabs>

<TabItem value="prefect1cloud" label="dbt platform">

- Trigger <Constant name="dbt" /> jobs with the [DbtCloudRunJob](https://docs.prefect.io/api/latest/tasks/dbt.html#dbtcloudrunjob) task. 
- Running this task will generate a markdown artifact viewable in the Prefect UI. 
- The artifact will contain links to the dbt artifacts generated as a result of the job run.

</TabItem>

<TabItem value="prefect1core" label="dbt v1">

- Use the [DbtShellTask](https://docs.prefect.io/api/latest/tasks/dbt.html#dbtshelltask) to schedule, execute, and monitor your dbt runs. 
- Use the supported [ShellTask](https://docs.prefect.io/api/latest/tasks/shell.html#shelltask) to execute dbt commands through the shell.


</TabItem>
</Tabs>


## Windmill

If your organization uses [Windmill](https://www.windmill.dev/), you can run a <Constant name="core" /> or <Constant name="core_v2" /> project as a Windmill script. The project is copied in unmodified and runs on your own workers as a single `dbt build`, started from a schedule, a webhook, or a step in a Windmill flow. The warehouse connection is a Windmill resource configured once per workspace, so the project needs no `profiles.yml` of its own. To import an existing project with the Windmill CLI:

```shell
mkdir -p f/analytics/analytics__dbt
cp -r my-dbt-project/. f/analytics/analytics__dbt/
wmill sync push
```

The run page shows each model's status on the project graph, with its timing and row count when the run ends. Windmill stores the last run's `run_results.json` in its database, so on a failed run **Resume this run** starts a `dbt retry` that rebuilds only the failed and skipped nodes, and the retry can run on a different worker.

Models, seeds, snapshots, and sources appear on Windmill's asset graph, keyed by warehouse, schema, and relation name, so a table that one project builds and another reads as a source is a single node. Python, TypeScript, and DuckDB scripts that read a model, or that declare they write a source table, appear on the same graph.

<DocCarousel slidesPerView={1}>

<Lightbox src="/img/docs/running-a-dbt-project/windmill_dbt_run_failed.png" alt="Windmill run page for a failed dbt build. A banner reads 1 failed, 3 skipped, with a Resume this run button. On the project graph, raw_orders and stg_orders succeeded and stg_payments failed. The result table shows the database error for stg_payments, and orders and its two tests as skipped." title="Failed dbt build: stg_payments failed, orders and its tests skipped"/>

<Lightbox src="/img/docs/running-a-dbt-project/windmill_dbt_run_retry.png" alt="Windmill run page for the dbt retry started by Resume this run. The graph shows payments, stg_payments, and orders. The result table reads 4 passed of 4 nodes, retry, dbt-core-1x 1.12.6: stg_payments, orders, and the two tests on orders." title="The dbt retry started by Resume this run: 4 of 4 nodes rebuilt"/>

<Lightbox src="/img/docs/running-a-dbt-project/windmill_dbt_asset_graph.png" alt="Windmill asset graph of a folder with two dbt projects. The payments source node is labeled with the Python script f/analytics/ingest_payments that declares it writes the table, on an hourly schedule. raw_orders and payments feed stg_orders and stg_payments, which feed orders. orders feeds monthly_revenue, built by a second project, and is read by the TypeScript script f/analytics/revenue_alerts." title="Asset graph: a Python script writes the payments source; a second dbt project and a TypeScript script read orders"/>

</DocCarousel>

<Tabs>

<TabItem value="windmillv1" label="dbt v1">

- Runs on the default `dbt-core-1x` engine, which installs the adapter from PyPI.
- The project graph updates live as each model finishes.

</TabItem>

<TabItem value="windmillv2" label="dbt v2">

- Runs on the `dbt-core-2x` or `fusion` engine, which carry their adapters in the binary.
- Model statuses are set from `run_results.json` when the run ends.
- With `fusion`, a project can opt in to column-level lineage.

</TabItem>
</Tabs>

For setup steps, refer to the [Windmill dbt quickstart](https://www.windmill.dev/docs/getting_started/scripts_quickstart/dbt).

## Related docs

- [<Constant name="dbt" /> plans and pricing](https://www.getdbt.com/pricing/)
- [Quickstart guides](/guides)
- [Webhooks for your jobs](/docs/deploy/webhooks)
- [Orchestration guides](/guides)
- [Commands for your production deployment](https://discourse.getdbt.com/t/what-are-the-dbt-commands-you-run-in-your-production-deployment-of-dbt/366)
