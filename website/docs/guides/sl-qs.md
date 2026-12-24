---
title: "Quickstart for the dbt Semantic Layer"
id: sl-qs
guide_group: 'semantic'
guide_topics: ['Semantic Layer', 'Quickstart']
guide_order: 1
description: "Use this guide to build and define metrics, set up the dbt Semantic Layer, and query them using Google Sheets."
sidebar_label: "Quickstart for the dbt Semantic Layer"
meta:
  api_name: dbt Semantic Layer APIs
icon: 'guides'
hide_table_of_contents: true
tags: ['Semantic Layer', 'dbt platform', 'Quickstart']
keywords: ['dbt Semantic Layer','Metrics','dbt platform', 'Google Sheets']
level: 'Intermediate'
availability:
  surface: platform
  access: paid_plan
  minPlan: starter
---

<!-- The below snippets (or reusables) can be found in the following file locations in the docs code repository) -->
import TestQuery from '/snippets/_sl-test-and-query-metrics.md';
import ConnectQueryAPI from '/snippets/_sl-connect-and-query-api.md';
import RunProdJob from '/snippets/_sl-run-prod-job.md';
import SlSetUp from '/snippets/_new-sl-setup.md';
import CreateSnowflakeSqlFile from '/snippets/_create-snowflake-sql-file.md';
import LoadData from '/snippets/_load-data.md';

## Introduction

The [<Constant name="semantic_layer" />](/docs/use-dbt-semantic-layer/dbt-sl), powered by [MetricFlow](/docs/build/about-metricflow), simplifies the setup of key business metrics. It centralizes definitions, avoids duplicate code, and ensures easy access to metrics in downstream tools. MetricFlow helps manage company metrics easier, allowing you to define metrics in your dbt project and query them in <Constant name="dbt" /> with [MetricFlow commands](/docs/build/metricflow-commands).

import SLCourses from '/snippets/_sl-course.md';

<SLCourses/>

import SlConnectYourAi from '/snippets/_sl-connect-your-ai.md';

<SlConnectYourAi/>

This quickstart is for <Constant name="dbt" /> users on the <Constant name="dbt_platform" />. You will build and define metrics, set up the <Constant name="semantic_layer" /> in a dbt project, and query those metrics in Google Sheets.

The guide works on any supported data platform. Use the tabs in [Set up your warehouse](#set-up-your-warehouse) to create an account, load the sample data, and connect dbt. Later steps include a tab when the SQL or YAML is different for your platform.

### Prerequisites

- You need a [<Constant name="dbt" />](https://www.getdbt.com/signup/) Trial, Starter, or Enterprise-tier account for all deployments.
- Have the correct [<Constant name="dbt" /> license](/docs/platform/manage-access/seats-and-users) and [permissions](/docs/platform/manage-access/enterprise-permissions) based on your plan:
  <DetailsToggle alt_header="More info on license and permissions">

  - Enterprise-tier: Developer license with Account Admin permissions. Or "Owner" with a Developer license, assigned Project Creator, Database Admin, or Admin permissions.
  - Starter: "Owner" access with a Developer license.
  - Trial: Automatic "Owner" access under a Starter plan trial.

  </DetailsToggle>

- A warehouse account and the Jaffle Shop sample data. Follow the tab for your platform in [Set up your warehouse](#set-up-your-warehouse).
- Basic understanding of SQL and dbt. For example, you've used dbt before or have completed the [dbt Fundamentals](https://learn.getdbt.com/courses/dbt-fundamentals) course.

## Set up your warehouse

Use the tab for your data platform to create an account, load the sample data, and connect dbt. Complete only the steps listed in the tab, then return here. Do not keep going into project setup or models on that other guide. This guide covers that next.

The <Constant name="semantic_layer" /> currently supports Snowflake, BigQuery, Databricks, Redshift, Postgres, and Trino (including Starburst Galaxy). It does not support Microsoft Fabric. For the full list, refer to [What data platforms are supported](/docs/use-dbt-semantic-layer/sl-faqs#what-data-platforms-are-supported-by-the-dbt-semantic-layer).

<Tabs groupId="warehouse">

<TabItem value="snowflake" label="Snowflake" default>

Create a [trial Snowflake account](https://signup.snowflake.com/):

- Select the Enterprise Snowflake edition with ACCOUNTADMIN access. Consider organizational questions when choosing a cloud provider, and refer to Snowflake's [Introduction to Cloud Platforms](https://docs.snowflake.com/en/user-guide/intro-cloud-platforms).
- Select a cloud provider and region. All cloud providers and regions will work so choose whichever you prefer.

You can also complete the [Quickstart for <Constant name="dbt" /> and Snowflake](/guides/snowflake) first if you prefer a longer Snowflake-only walkthrough.

### Create a Snowflake SQL file

<CreateSnowflakeSqlFile />

### Set up and load data into Snowflake

<LoadData/>

  <Lightbox src="/img/docs/dbt-platform/semantic-layer/sl-snowflake-confirm.jpg" width="90%" title="The image displays Snowflake's confirmation output when data loaded correctly in the Editor." />

### Connect dbt to Snowflake

There are two ways to connect <Constant name="dbt" /> to Snowflake. The first option is Partner Connect, which provides a streamlined setup to create your <Constant name="dbt" /> account from within your new Snowflake trial account. The second option is to create your <Constant name="dbt" /> account separately and build the Snowflake connection yourself (connect manually). If you want to get started quickly, dbt recommends using Partner Connect. If you want to customize your setup from the very beginning and gain familiarity with the <Constant name="dbt" /> setup flow, dbt recommends connecting manually.

<Tabs>
<TabItem value="partner-connect" label="Use Partner Connect" default>

Using Partner Connect allows you to create a complete dbt account with your [Snowflake connection](/docs/platform/connect-data-platform/connect-snowflake), [a managed repository](/docs/platform/git/managed-repository), [environments](/docs/build/custom-schemas#managing-environments), and credentials.

1. On the left sidebar of the Snowflake UI, go to **Admin > Partner Connect**. Find the dbt tile under the **Data Integration** section or search for dbt in the search bar. Click the tile to connect to dbt.

    <Lightbox src="/img/snowflake_tutorial/snowflake_partner_connect_box.png" width="60%" title="Snowflake Partner Connect Box" />

    If you’re using the classic version of the Snowflake UI, you can click the **Partner Connect** button in the top bar of your account. From there, click on the dbt tile to open up the connect box. 

    <Lightbox src="/img/snowflake_tutorial/snowflake_classic_ui_partner_connect.png" title="Snowflake Classic UI - Partner Connect" />

2. In the **Connect to dbt** popup, find the **Optional Grant** option and select the **RAW** and **ANALYTICS** databases. This will grant access for your new dbt user role to each selected database. Then, click **Connect**.

    <DocCarousel slidesPerView={1}>

    <Lightbox src="/img/snowflake_tutorial/snowflake_classic_ui_connection_box.png" title="Snowflake Classic UI - Connection Box" />

    <Lightbox src="/img/snowflake_tutorial/snowflake_new_ui_connection_box.png" title="Snowflake New UI - Connection Box" />

    </DocCarousel>

3. Click **Activate** when a popup appears: 

<DocCarousel slidesPerView={1}>

<Lightbox src="/img/snowflake_tutorial/snowflake_classic_ui_activation_window.png" title="Snowflake Classic UI - Actviation Window" />

<Lightbox src="/img/snowflake_tutorial/snowflake_new_ui_activation_window.png" title="Snowflake New UI - Activation Window" />

</DocCarousel>

4. After the new tab loads, you will see a form. If you already created a <Constant name="dbt" /> account, you will be asked to provide an account name. If you haven't created an account, you will be asked to provide an account name and password.

5. After you have filled out the form and clicked **Complete Registration**, you will be logged into <Constant name="dbt" /> automatically.

6. Click your account name in the left side menu and select **Account settings**, choose the "Partner Connect Trial" project, and select **snowflake** in the overview table. Select **Edit** and update the **Database** field to `analytics` and the **Warehouse** field to `transforming`.

<DocCarousel slidesPerView={1}>

<Lightbox src="/img/snowflake_tutorial/dbt_cloud_snowflake_project_overview.png" title="dbt - Snowflake Project Overview" />

<Lightbox src="/img/snowflake_tutorial/dbt_cloud_update_database_and_warehouse.png" title="dbt - Update Database and Warehouse" />

</DocCarousel>

</TabItem>
<TabItem value="manual-connect" label="Connect manually">


1. Create a new project in <Constant name="dbt" />. Navigate to **Account settings** (by clicking on your account name in the left side menu), and click **+ New Project**.
2. Enter a project name and click **Continue**.
3. In the **Configure your development environment** section, click the **Connection** dropdown menu and select **Add new connection**. This directs you to the connection configuration settings. 
4. In the **Type** section, select **Snowflake**.

    <Lightbox src="/img/snowflake_tutorial/dbt_cloud_setup_snowflake_connection_start.png" title="dbt - Choose Snowflake Connection" />

5. Enter your **Settings** for Snowflake with: 
    * **Account:** Find your account by using the Snowflake trial account URL and removing `snowflakecomputing.com`. The order of your account information will vary by Snowflake version. For example, Snowflake's Classic console URL might look like: `oq65696.west-us-2.azure.snowflakecomputing.com`. The AppUI or Snowsight URL might look more like: `snowflakecomputing.com/west-us-2.azure/oq65696`. In both examples, your account will be: `oq65696.west-us-2.azure`. For more information, refer to [Account Identifiers](https://docs.snowflake.com/en/user-guide/admin-account-identifier.html) in the Snowflake docs.  

        <Snippet path="snowflake-acct-name" />
    
    * **Role:** Leave blank for now. You can update this to a default Snowflake role later.
    * **Database:** `analytics`. This tells dbt to create new models in the analytics database.
    * **Warehouse:** `transforming`. This tells dbt to use the transforming warehouse that was created earlier.

    <Lightbox src="/img/snowflake_tutorial/dbt_cloud_snowflake_account_settings.png" title="dbt - Snowflake Account Settings" />

6. Click **Save**.
7. Set up your personal user credentials by going to **Your profile** > **Credentials**.
8. Select your project that uses the Snowflake connection. 
9. Click the **configure your development environment and add a connection** link. This directs you to a page where you can enter your personal user credentials.
10. Enter your **User credentials** for Snowflake with: 
    * **Username:** The username you created for Snowflake. The username is not your email address and is usually your first and last name together in one word.
    * **Password:** The password you set when creating your Snowflake account.
    * **Schema:** You’ll notice that the schema name has been auto-created for you. By convention, this is `dbt_<first-initial><last-name>`. This is the schema connected directly to your development environment, and it's where your models will be built when running dbt within the <Constant name="studio_ide" />.
    * **Target name:** Leave as the default.
    * **Threads:** Leave as 4. This is the number of simultaneous connects that <Constant name="dbt" /> will make to build models concurrently.

    <Lightbox src="/img/snowflake_tutorial/dbt_cloud_snowflake_development_credentials.png" title="dbt - Snowflake User credentials" />

11. Click **Test connection**. This verifies that <Constant name="dbt" /> can access your Snowflake account.
12. If the test succeeded, click **Save** to complete the configuration. If it failed, you may need to check your Snowflake settings and credentials.

</TabItem>
</Tabs>

</TabItem>

<TabItem value="bq" label="BigQuery">

Open a new tab and follow these steps for account setup, sample data, and your dbt connection:

- [Step 2: Create a new GCP project](/guides/bigquery?step=2)
- [Step 3: Create BigQuery datasets](/guides/bigquery?step=3)
- [Step 4: Generate BigQuery credentials](/guides/bigquery?step=4)
- [Step 5: Connect <Constant name="dbt" /> to BigQuery](/guides/bigquery?step=5)

In step 3, create both the `jaffle_shop` and `stripe` datasets in your project. The sample tables you query live in the public `dbt-tutorial` project.

</TabItem>

<TabItem value="databricks" label="Databricks">

Open a new tab and follow these steps for account setup, sample data, and your dbt connection:

- [Step 2: Create a Databricks workspace](/guides/databricks?step=2)
- [Step 3: Load data](/guides/databricks?step=3)
- [Step 4: Connect <Constant name="dbt" /> to Databricks](/guides/databricks?step=4)
- [Step 5: Set up the integration from Partner Connect](/guides/databricks?step=5)

Step 4 explains Partner Connect vs connecting manually. Step 5 is Partner Connect. If you connect manually, use the Databricks docs linked from that step.

</TabItem>

<TabItem value="redshift" label="Redshift">

Open a new tab and follow these steps for account setup, sample data, and your dbt connection:

- [Step 2: Create a Redshift cluster](/guides/redshift?step=2)
- [Step 3: Load data](/guides/redshift?step=3)
- [Step 4: Connect <Constant name="dbt" /> to Redshift](/guides/redshift?step=4)

</TabItem>

<TabItem value="starburst" label="Starburst Galaxy">

Open a new tab and follow these steps for account setup, sample data, and your dbt connection:

- [Step 2: Load data to an Amazon S3 bucket](/guides/starburst-galaxy?step=2)
- [Step 3: Connect Starburst Galaxy to the Amazon S3 bucket](/guides/starburst-galaxy?step=3)
- [Step 4: Create tables with Starburst Galaxy](/guides/starburst-galaxy?step=4)
- [Step 5: Connect <Constant name="dbt" /> to Starburst Galaxy](/guides/starburst-galaxy?step=5)

</TabItem>

</Tabs>

## Set up dbt project

In this section, you will set up a <Constant name="dbt" /> managed repository and initialize your dbt project to start developing.

### Set up a dbt managed repository 
If you used Snowflake or Databricks Partner Connect, you can skip to [initializing your dbt project](#initialize-your-dbt-project-and-start-developing). Partner Connect provides a [managed repository](/docs/platform/git/managed-repository). Otherwise, you will need to create your repository connection. 

<Snippet path="tutorial-managed-repo" />

### Initialize your dbt project
This guide assumes you use the [<Constant name="studio_ide" />](/docs/platform/studio-ide/develop-in-studio) to develop your dbt project, define metrics, and query and preview metrics using [MetricFlow commands](/docs/build/metricflow-commands).

Now that you have a repository configured, you can initialize your project and start development in <Constant name="dbt" /> using the <Constant name="studio_ide" />:

1. Click **Start developing in the <Constant name="studio_ide" />**. It might take a few minutes for your project to spin up for the first time as it establishes your git connection, clones your repo, and tests the connection to the warehouse.
2. Above the file tree to the left, click **Initialize your project**. This builds out your folder structure with example models.
3. Make your initial commit by clicking **Commit and sync**. Use the commit message `initial commit`. This creates the first commit to your managed repo and allows you to open a branch where you can add a new dbt code.
4. You can now directly query data from your warehouse and execute `dbt run`. You can try this out now:
    - Delete the models/examples folder in the **File <Constant name="catalog" />**.
    - Click **+ Create new file**, add the query for your warehouse to the new file, and click **Save as** to save the new file:

<Tabs groupId="warehouse">

<TabItem value="snowflake" label="Snowflake" default>

```sql
select * from raw.jaffle_shop.customers
```

</TabItem>

<TabItem value="bq" label="BigQuery">

```sql
select * from `dbt-tutorial.jaffle_shop.customers`
```

</TabItem>

<TabItem value="databricks" label="Databricks">

```sql
select * from default.jaffle_shop_customers
```

</TabItem>

<TabItem value="redshift" label="Redshift">

```sql
select * from jaffle_shop.customers
```

</TabItem>

<TabItem value="starburst" label="Starburst Galaxy">

```sql
select * from dbt_quickstart.jaffle_shop.jaffle_shop_customers
```

</TabItem>

</Tabs>
    - In the command line bar at the bottom, enter dbt run and click Enter. You should see a dbt run succeeded message.

## Build your dbt project
The next step is to build your project. This involves adding sources, staging models, business-defined entities, and packages to your project.

### Add sources

[Sources](/docs/build/sources) in dbt are the raw data tables you'll transform. By organizing your source definitions, you document the origin of your data. It also makes your project and transformation more reliable, structured, and understandable.

You have two options for working with files in the <Constant name="studio_ide" />:

- **Create a new branch (recommended):** Create a new branch to edit and commit your changes. Navigate to **Version Control** on the left sidebar and click **Create branch**.
- **Edit in the protected primary branch:** If you prefer to edit, format, or lint files and execute dbt commands directly in your primary git branch, use this option. The <Constant name="studio_ide" /> prevents commits to the protected branch so you'll be prompted to commit your changes to a new branch.

Name the new branch `build-project`.

1. Hover over the `models` directory and click the three-dot menu (**...**), then select **Create file**.
2. Name the file `staging/jaffle_shop/src_jaffle_shop.yml` , then click **Create**.
3. Copy the following text into the file and click **Save**.

<Tabs groupId="warehouse">

<TabItem value="snowflake" label="Snowflake" default>

<File name='models/staging/jaffle_shop/src_jaffle_shop.yml'>

```yaml
sources:
  - name: jaffle_shop
    database: raw
    schema: jaffle_shop
    tables:
      - name: customers
      - name: orders
```

</File>

</TabItem>

<TabItem value="bq" label="BigQuery">

<File name='models/staging/jaffle_shop/src_jaffle_shop.yml'>

```yaml
sources:
  - name: jaffle_shop
    database: dbt-tutorial
    schema: jaffle_shop
    tables:
      - name: customers
      - name: orders
```

</File>

</TabItem>

<TabItem value="redshift" label="Redshift">

<File name='models/staging/jaffle_shop/src_jaffle_shop.yml'>

```yaml
sources:
  - name: jaffle_shop
    schema: jaffle_shop
    tables:
      - name: customers
      - name: orders
```

</File>

</TabItem>

<TabItem value="databricks" label="Databricks">

<File name='models/staging/jaffle_shop/src_jaffle_shop.yml'>

```yaml
sources:
  - name: jaffle_shop
    schema: default
    tables:
      - name: customers
        identifier: jaffle_shop_customers
      - name: orders
        identifier: jaffle_shop_orders
```

</File>

</TabItem>

<TabItem value="starburst" label="Starburst Galaxy">

<File name='models/staging/jaffle_shop/src_jaffle_shop.yml'>

```yaml
sources:
  - name: jaffle_shop
    database: dbt_quickstart
    schema: jaffle_shop
    tables:
      - name: customers
        identifier: jaffle_shop_customers
      - name: orders
        identifier: jaffle_shop_orders
```

</File>

</TabItem>

</Tabs>

:::tip
In your source file, you can also use the **Generate model** button to create a new model file for each source. This creates a new file in the `models` directory with the given source name and fill in the SQL code of the source definition.
:::

4. Hover over the `models` directory and click the three dot menu (**...**), then select **Create file**.
5. Name the file `staging/stripe/src_stripe.yml` , then click **Create**.
6. Copy the following text into the file and click **Save**.

<Tabs groupId="warehouse">

<TabItem value="snowflake" label="Snowflake" default>

<File name='models/staging/stripe/src_stripe.yml'>

```yaml
sources:
  - name: stripe
    database: raw
    schema: stripe
    tables:
      - name: payment
```

</File>

</TabItem>

<TabItem value="bq" label="BigQuery">

<File name='models/staging/stripe/src_stripe.yml'>

```yaml
sources:
  - name: stripe
    database: dbt-tutorial
    schema: stripe
    tables:
      - name: payment
```

</File>

</TabItem>

<TabItem value="redshift" label="Redshift">

<File name='models/staging/stripe/src_stripe.yml'>

```yaml
sources:
  - name: stripe
    schema: stripe
    tables:
      - name: payment
```

</File>

</TabItem>

<TabItem value="databricks" label="Databricks">

<File name='models/staging/stripe/src_stripe.yml'>

```yaml
sources:
  - name: stripe
    schema: default
    tables:
      - name: payment
        identifier: stripe_payments
```

</File>

</TabItem>

<TabItem value="starburst" label="Starburst Galaxy">

<File name='models/staging/stripe/src_stripe.yml'>

```yaml
sources:
  - name: stripe
    database: dbt_quickstart
    schema: jaffle_shop
    tables:
      - name: payment
        identifier: stripe_payments
```

</File>

</TabItem>

</Tabs>

### Add staging models
[Staging models](/best-practices/how-we-structure/2-staging) are the first transformation step in dbt. They clean and prepare your raw data, making it ready for more complex transformations and analyses.

The staging SQL uses `source()`, so it uses the names from the YAML you just added. For example, on BigQuery this points to `dbt-tutorial.jaffle_shop.customers`. On Snowflake it points to `raw.jaffle_shop.customers`. If your platform uses a different table name, that name is already in the YAML.

Follow these steps to add your staging models to your project.

1. In the `jaffle_shop` sub-directory, create the file `stg_customers.sql`. Or, you can use the **Generate model** button to create a new model file for each source. 
2. Copy the following query into the file and click **Save**.

<File name='models/staging/jaffle_shop/stg_customers.sql'>

```sql
  select
   id as customer_id,
   first_name,
   last_name
  from {{ source('jaffle_shop', 'customers') }}
```

</File>

3. In the same `jaffle_shop` sub-directory, create the file `stg_orders.sql`
4. Copy the following query into the file and click **Save**.

<File name='models/staging/jaffle_shop/stg_orders.sql'>

```sql
  select
    id as order_id,
    user_id as customer_id,
    order_date,
    status
  from {{ source('jaffle_shop', 'orders') }}
```

</File>

5. In the `stripe` sub-directory, create the file `stg_payments.sql`.
6. Copy the following query into the file and click **Save**.

<Tabs groupId="warehouse">

<TabItem value="snowflake" label="Snowflake" default>

<File name='models/staging/stripe/stg_payments.sql'>

```sql
select
   id as payment_id,
   orderid as order_id,
   paymentmethod as payment_method,
   status,
   -- amount is stored in cents, convert it to dollars
   amount / 100 as amount,
   created as created_at
from {{ source('stripe', 'payment') }}
```

</File>

</TabItem>

<TabItem value="bq" label="BigQuery">

<File name='models/staging/stripe/stg_payments.sql'>

```sql
select
   id as payment_id,
   orderid as order_id,
   paymentmethod as payment_method,
   status,
   -- amount is stored in cents, convert it to dollars
   amount / 100 as amount,
   created as created_at
from {{ source('stripe', 'payment') }}
```

</File>

</TabItem>

<TabItem value="redshift" label="Redshift">

<File name='models/staging/stripe/stg_payments.sql'>

```sql
select
   id as payment_id,
   orderid as order_id,
   paymentmethod as payment_method,
   status,
   -- amount is stored in cents, convert it to dollars
   amount / 100 as amount,
   created as created_at
from {{ source('stripe', 'payment') }}
```

</File>

</TabItem>

<TabItem value="databricks" label="Databricks">

<File name='models/staging/stripe/stg_payments.sql'>

```sql
select
   id as payment_id,
   orderid as order_id,
   paymentmethod as payment_method,
   status,
   -- amount is stored in cents, convert it to dollars
   amount / 100 as amount,
   created as created_at
from {{ source('stripe', 'payment') }}
```

</File>

</TabItem>

<TabItem value="starburst" label="Starburst Galaxy">

<File name='models/staging/stripe/stg_payments.sql'>

```sql
select
   id as payment_id,
   order_id,
   paymentmethod as payment_method,
   status,
   -- amount is stored in cents, convert it to dollars
   amount / 100 as amount,
   created as created_at
from {{ source('stripe', 'payment') }}
```

</File>

</TabItem>

</Tabs>

7. Enter `dbt run` in the command prompt at the bottom of the screen. You should get a successful run and see the three models.

### Add business-defined entities

This phase involves creating [models that serve as the entity layer or concept layer of your dbt project](/best-practices/how-we-structure/4-marts), making the data ready for reporting and analysis.  It also includes adding [packages](/docs/build/packages) and the [MetricFlow time spine](/docs/build/metricflow-time-spine) that extend dbt's functionality.

This phase is the [marts layer](/best-practices/how-we-structure/1-guide-overview#guide-structure-overview), which brings together modular pieces into a wide, rich vision of the entities an organization cares about.

1. Create the file `models/marts/fct_orders.sql`.
2. Copy the following query into the file and click **Save**.

<File name='models/marts/fct_orders.sql'>

```sql
with orders as  (
   select * from {{ ref('stg_orders' )}}
),


payments as (
   select * from {{ ref('stg_payments') }}
),


order_payments as (
   select
       order_id,
       sum(case when status = 'success' then amount end) as amount


   from payments
   group by 1
),


final as (


   select
       orders.order_id,
       orders.customer_id,
       orders.order_date,
       coalesce(order_payments.amount, 0) as amount


   from orders
   left join order_payments using (order_id)
)


select * from final

```

</File>

3. In the `models/marts` directory, create the file `dim_customers.sql`.
4. Copy the following query into the file and click **Save**.

<File name='models/marts/dim_customers.sql'>

```sql
with customers as (
   select * from {{ ref('stg_customers')}}
),
orders as (
   select * from {{ ref('fct_orders')}}
),
customer_orders as (
   select
       customer_id,
       min(order_date) as first_order_date,
       max(order_date) as most_recent_order_date,
       count(order_id) as number_of_orders,
       sum(amount) as lifetime_value
   from orders
   group by 1
),
final as (
   select
       customers.customer_id,
       customers.first_name,
       customers.last_name,
       customer_orders.first_order_date,
       customer_orders.most_recent_order_date,
       coalesce(customer_orders.number_of_orders, 0) as number_of_orders,
       customer_orders.lifetime_value
   from customers
   left join customer_orders using (customer_id)
)
select * from final
```

</File>

5. Create a MetricFlow time spine model by following the [MetricFlow time spine guide](/guides/mf-time-spine?step=1). This guide walks you through creating both the SQL model and YAML configuration required for time-based metric calculations.

6. Enter `dbt run` in the command prompt at the bottom of the screen. You should get a successful run message and also see in the run details that dbt has successfully built your models.

## Create semantic models

In this section, you'll learn about [semantic model](/guides/sl-qs?step=5#about-semantic-models), [their components](/guides/sl-qs?step=5#semantic-model-components), and [how to configure a time spine](/guides/sl-qs?step=5#configure-a-time-spine).

### About semantic models

<VersionBlock lastVersion="1.11">

[Semantic models](/docs/build/semantic-models) contain many object types (such as entities, measures, and dimensions) that allow MetricFlow to construct the queries for metric definitions.

- Each semantic model will be 1:1 with a dbt SQL/Python model.
- Each semantic model will contain (at most) 1 primary or natural entity.
- Each semantic model will contain zero, one, or many foreign or unique entities used to connect to other entities.
- Each semantic model may also contain dimensions, measures, and metrics. This is what actually gets fed into and queried by your downstream BI tool.

In the following steps, semantic models enable you to define how to interpret the data related to orders. It includes entities (like ID columns serving as keys for joining data), dimensions (for grouping or filtering data), and measures (for data aggregations).

1. In the `metrics` sub-directory, create a new file `fct_orders.yml`.

:::tip 
Make sure to save all semantic models and metrics under the directory defined in the [`model-paths`](/reference/project-configs/model-paths) (or a subdirectory of it, like `models/semantic_models/`). If you save them outside of this path, it will result in an empty `semantic_manifest.json` file, and your semantic models or metrics won't be recognized.
:::

2. Add the following code to that newly created file:

<File name='models/metrics/fct_orders.yml'>

```yaml
semantic_models:
  - name: orders
    defaults:
      agg_time_dimension: order_date
    description: |
      Order fact table. This table’s grain is one row per order.
    model: ref('fct_orders')
```

</File>

</VersionBlock>

<VersionBlock firstVersion="1.12">

[Semantic models](/docs/build/semantic-models) contain many object types (such as entities, simple metrics, and dimensions) that allow MetricFlow to construct the queries for metric definitions.

- Each semantic model will be 1:1 with a dbt SQL model.
- Each semantic model will contain (at most) 1 primary or natural entity.
- Each semantic model will contain zero, one, or many foreign or unique entities used to connect to other entities.
- Each semantic model may also contain dimensions, simple metrics, and metrics. This is what actually gets fed into and queried by your downstream BI tool.

In the following steps, semantic models enable you to define how to interpret the data related to orders. It includes entities (like ID columns serving as keys for joining data), dimensions (for grouping or filtering data), and simple metrics (for data aggregations).

1. In the `models` directory, create a new file `fct_orders.yml`.

:::tip 
Make sure to save all semantic models and metrics under the directory defined in the [`model-paths`](/reference/project-configs/model-paths) (or a subdirectory of it, like `models/semantic_models/`). If you save them outside of this path, it will result in an empty `semantic_manifest.json` file, and your semantic models or metrics won't be recognized.
:::

2. Add the following code to that newly created file:

<File name='models/fct_orders.yml'>

```yaml
models:
  - name: fct_orders
    description: |
      Order fact table. This table's grain is one row per order.
    semantic_model:
      enabled: true
      name: orders
      
    agg_time_dimension: order_date
```

</File>

</VersionBlock>

### Semantic model components

<VersionBlock lastVersion="1.11">

The following sections explain [dimensions](/docs/build/dimensions), [entities](/docs/build/entities), and [measures](/docs/build/measures) in more detail, showing how they each play a role in semantic models.

- [Entities](#entities) act as unique identifiers (like ID columns) that link data together from different tables.
- [Dimensions](#dimensions) categorize and filter data, making it easier to organize.
- [Measures](#measures) calculates data, providing valuable insights through aggregation.

</VersionBlock>

<VersionBlock firstVersion="1.12">

The following sections explain [dimensions](/docs/build/dimensions), [entities](/docs/build/entities), and [simple metrics](/docs/build/metrics-overview#simple-metrics) in more detail, showing how they each play a role in semantic models.

- [Entities](#entities) act as unique identifiers (like ID columns) that link data together from different tables.
- [Dimensions](#dimensions) categorize and filter data, making it easier to organize.
- [Simple metrics](#simple-metrics) calculates data using an aggregation function, providing valuable insights through aggregation.

</VersionBlock>

### Entities

[Entities](/docs/build/semantic-models#entities) are a real-world concept in a business, serving as the backbone of your semantic model. These are going to be ID columns (like `order_id`) in our semantic models. These will serve as join keys to other semantic models.

Add entities to your `fct_orders.yml` semantic model file:

<VersionBlock lastVersion="1.11">

<File name='models/metrics/fct_orders.yml'>

```yaml
semantic_models:
  - name: orders
    defaults:
      agg_time_dimension: order_date
    description: |
      Order fact table. This table’s grain is one row per order.
    model: ref('fct_orders')
    # Newly added
    entities: 
      - name: order_id
        type: primary
      - name: customer
        expr: customer_id
        type: foreign
```

</File>

</VersionBlock>

<VersionBlock firstVersion="1.12">

<File name='models/fct_orders.yml'>

```yaml
models:
  - name: fct_orders
    semantic_model:
      enabled: true
      name: orders
      
    agg_time_dimension: order_date
    
    columns:
      # Entities
      - name: order_id
        entity:
          type: primary
          name: order_id
      - name: customer_id
        entity:
          name: customer
          type: foreign
```

</File>

</VersionBlock>

### Dimensions

[Dimensions](/docs/build/semantic-models#dimensions) are a way to group or filter information based on categories or time. 

Add dimensions to your `fct_orders.yml` semantic model file:

<VersionBlock lastVersion="1.11">
<File name='models/metrics/fct_orders.yml'>

```yaml
semantic_models:
  - name: orders
    defaults:
      agg_time_dimension: order_date
    description: |
      Order fact table. This table’s grain is one row per order.
    model: ref('fct_orders')
    entities:
      - name: order_id
        type: primary
      - name: customer
        expr: customer_id
        type: foreign
    # Newly added
    dimensions:   
      - name: order_date
        type: time
        type_params:
          time_granularity: day
```

</File>

</VersionBlock>

<VersionBlock firstVersion="1.12">

<File name='models/fct_orders.yml'>

```yaml
models:
  - name: fct_orders
    semantic_model:
      enabled: true
      name: orders
      
    agg_time_dimension: order_date
    
    columns:
      # Entities
      - name: order_id
        entity:
          type: primary
          name: order_id
      - name: customer_id
        entity:
          name: customer
          type: foreign
      # Newly added - Dimensions      
      - name: order_date
        granularity: day
        dimension:
          type: time
```

</File>

</VersionBlock>

<VersionBlock lastVersion="1.11">

### Measures

[Measures](/docs/build/semantic-models#measures) are aggregations performed on columns in your model. Often, you’ll find yourself using them as final metrics themselves. Measures can also serve as building blocks for more complicated metrics.

Add measures to your `fct_orders.yml` semantic model file:

<File name='models/metrics/fct_orders.yml'>

```yaml
semantic_models:
  - name: orders
    defaults:
      agg_time_dimension: order_date
    description: |
      Order fact table. This table’s grain is one row per order.
    model: ref('fct_orders')
    entities:
      - name: order_id
        type: primary
      - name: customer
        expr: customer_id
        type: foreign
    dimensions:
      - name: order_date
        type: time
        type_params:
          time_granularity: day
    # Newly added      
    measures:   
      - name: order_total
        description: The total amount for each order including taxes.
        agg: sum
        expr: amount
      - name: order_count
        expr: 1
        agg: sum
      - name: customers_with_orders
        description: Distinct count of customers placing orders
        agg: count_distinct
        expr: customer_id
      - name: order_value_p99 ## The 99th percentile order value
        expr: amount
        agg: percentile
        agg_params:
          percentile: 0.99
          use_discrete_percentile: True
          use_approximate_percentile: False
```

</File>

</VersionBlock>

<VersionBlock firstVersion="1.12">

### Simple metrics

[Simple metrics](/docs/build/simple) perform an aggregation (like `sum`, `count`, or `average`, and so on) on a single field in your model. They replace the concept of "measures" in previous versions. To define more advanced metrics, refer to [Define metrics and add a second semantic model](/guides/sl-qs?step=6).

Add simple metrics to your `fct_orders.yml` model file:

<File name='models/fct_orders.yml'>

```yaml
models:
  - name: fct_orders
    semantic_model:
      enabled: true
      name: orders
      
    agg_time_dimension: order_date
    
    columns:
      # Entities
      - name: order_id
        entity:
          type: primary
          name: order_id
      - name: customer_id
        entity:
          name: customer
          type: foreign
      # Dimensions      
      - name: order_date
        granularity: day
        dimension:
          type: time
      - name: amount
        dimension:
          type: categorical
          
    # Newly added - Simple metrics
    metrics:
      - name: order_total
        description: The total amount for each order including taxes
        type: simple
        label: Order total
        agg: sum
        expr: amount
      - name: order_count
        type: simple
        label: Order count
        agg: sum
        expr: 1
      - name: customers_with_orders
        description: Distinct count of customers placing orders
        type: simple
        label: Customers with orders
        agg: count_distinct
        expr: customer_id
      - name: order_value_p99
        type: simple
        label: Order value P99
        agg: percentile
        expr: amount
        percentile: 99.0
        percentile_type: discrete
```

</File>

</VersionBlock>

### Configure a time spine

To ensure accurate time-based aggregations, you must configure a [time spine](/docs/build/metricflow-time-spine). The time spine allows you to have accurate metric calculations over different time granularities.

Follow the [MetricFlow time spine guide](/guides/mf-time-spine?step=1) for complete step-by-step instructions on creating and configuring your time spine model. This guide provides the current best practices and avoids deprecated configurations.

## Define metrics and add a second semantic model

In this section, you will [define metrics](#define-metrics) and [add a second semantic model](#add-second-semantic-model-to-your-project) to your project.

### Define metrics

[Metrics](/docs/build/metrics-overview) are the language your business users speak and measure business performance. They are an aggregation over a column in your warehouse that you enrich with dimensional cuts.

There are different types of metrics you can configure:

- [Conversion metrics](/docs/build/conversion) &mdash; Track when a base event and a subsequent conversion event occur for an entity within a set time period.
- [Cumulative metrics](/docs/build/cumulative) &mdash; Aggregate a measure over a given window. If no window is specified, the window will accumulate the measure over all of the recorded time period. Note that you must create the time spine model before you add cumulative metrics.
- [Derived metrics](/docs/build/metrics-overview#derived-metrics) &mdash; Allows you to do calculations on top of metrics.
- [Simple metrics](/docs/build/metrics-overview#simple-metrics) &mdash; Directly reference a single column expression within a semantic model, without any additional columns involved. They are aggregations over a column in your data platform and can be filtered by one or multiple dimensions.
- [Ratio metrics](/docs/build/metrics-overview#ratio-metrics) &mdash; Involve a numerator metric and a denominator metric. A constraint string can be applied to both the numerator and denominator or separately to the numerator or denominator.

Once you've created your semantic models, it's time to start referencing those <VersionBlock lastVersion="1.11">measures</VersionBlock><VersionBlock firstVersion="1.12">simple metrics</VersionBlock> you made to create some metrics:

1. Add metrics to your `fct_orders.yml` file:

:::tip 
Make sure to save all semantic models and metrics under the directory defined in the [`model-paths`](/reference/project-configs/model-paths) (or a subdirectory of it, like `models/semantic_models/`). If you save them outside of this path, it will result in an empty `semantic_manifest.json` file, and your semantic models or metrics won't be recognized.
:::

<VersionBlock lastVersion="1.11">

<File name='models/metrics/fct_orders.yml'>

```yaml
semantic_models:
  - name: orders
    defaults:
      agg_time_dimension: order_date
    description: |
      Order fact table. This table’s grain is one row per order
    model: ref('fct_orders')
    entities:
      - name: order_id
        type: primary
      - name: customer
        expr: customer_id
        type: foreign
    dimensions:
      - name: order_date
        type: time
        type_params:
          time_granularity: day
    measures:
      - name: order_total
        description: The total amount for each order including taxes.
        agg: sum
        expr: amount
      - name: order_count
        expr: 1
        agg: sum
      - name: customers_with_orders
        description: Distinct count of customers placing orders
        agg: count_distinct
        expr: customer_id
      - name: order_value_p99
        expr: amount
        agg: percentile
        agg_params:
          percentile: 0.99
          use_discrete_percentile: True
          use_approximate_percentile: False
# Newly added          
metrics: 
  # Simple type metrics
  - name: "order_total"
    description: "Sum of orders value"
    type: simple
    label: "order_total"
    type_params:
      measure:
        name: order_total
  - name: "order_count"
    description: "number of orders"
    type: simple
    label: "order_count"
    type_params:
      measure:
        name: order_count
  - name: large_orders
    description: "Count of orders with order total over 20."
    type: simple
    label: "Large Orders"
    type_params:
      measure:
        name: order_count
    filter: |
      {{ Metric('order_total', group_by=['order_id']) }} >=  20
  # Ratio type metric
  - name: "avg_order_value"
    label: "avg_order_value"
    description: "average value of each order"
    type: ratio
    type_params:
      numerator: 
        name: order_total
      denominator: 
        name: order_count
  # Cumulative type metrics
  - name: "cumulative_order_amount_mtd"
    label: "cumulative_order_amount_mtd"
    description: "The month to date value of all orders"
    type: cumulative
    type_params:
      measure:
        name: order_total
      cumulative_type_params:
        grain_to_date: month
  # Derived metric
  - name: "pct_of_orders_that_are_large"
    label: "pct_of_orders_that_are_large"
    description: "percent of orders that are large"
    type: derived
    type_params:
      expr: large_orders/order_count
      metrics:
        - name: large_orders
        - name: order_count
```

</File>

</VersionBlock>

<VersionBlock firstVersion="1.12">

<File name='models/fct_orders.yml'>

```yaml
models:
  - name: fct_orders
    semantic_model:
      enabled: true
      name: orders
      
    agg_time_dimension: order_date
    
    columns:
      - name: order_id
        entity:
          type: primary
          name: order_id
      - name: customer_id
        entity:
          name: customer
          type: foreign
      - name: order_date
        granularity: day
        dimension:
          type: time
      - name: amount
        dimension:
          type: categorical
          
    metrics:
      # Simple type metrics
      - name: order_total
        description: Sum of orders value
        type: simple
        label: Order total
        agg: sum
        expr: amount
      - name: order_count
        description: Number of orders
        type: simple
        label: Order count
        agg: sum
        expr: 1
      - name: customers_with_orders
        description: Distinct count of customers placing orders
        type: simple
        label: Customers with orders
        agg: count_distinct
        expr: customer_id
      - name: large_orders
        description: Count of orders with order total over 20
        type: simple
        label: Large orders
        agg: sum
        expr: 1
        filter: |
          {{ Dimension('order_id__amount') }} >= 20
      # Ratio type metric
      - name: avg_order_value
        label: Average order value
        description: Average value of each order
        type: ratio
        numerator: order_total
        denominator: order_count
      # Cumulative type metrics
      - name: cumulative_order_amount_mtd
        label: Cumulative order amount MTD
        description: The month to date value of all orders
        type: cumulative
        grain_to_date: month
        input_metric: order_total
      # Derived metric
      - name: pct_of_orders_that_are_large
        label: Percent of orders that are large
        description: Percent of orders that are large
        type: derived
        expr: large_orders / order_count
        input_metrics:
          - name: large_orders
          - name: order_count
```

</File>

</VersionBlock>

### Add second semantic model to your project

<VersionBlock lastVersion="1.11">
Great job, you've successfully built your first semantic model! It has all the required elements: entities, dimensions, measures, and metrics.

</VersionBlock>

<VersionBlock firstVersion="1.12">
Great job, you've successfully built your first semantic model! It has all the required elements: entities, dimensions, and metrics.
</VersionBlock>

Let’s expand your project's analytical capabilities by adding another semantic model in your other marts model, such as: `dim_customers.yml`.

After setting up your orders model:

1. Create the file `dim_customers.yml`.
2. Copy the following code into the file and click **Save**.

<VersionBlock lastVersion="1.11">

<File name='models/metrics/dim_customers.yml'>

```yaml
semantic_models:
  - name: customers
    defaults:
      agg_time_dimension: most_recent_order_date
    description: |
      semantic model for dim_customers
    model: ref('dim_customers')
    entities:
      - name: customer
        expr: customer_id
        type: primary
    dimensions:
      - name: customer_name
        type: categorical
        expr: first_name
      - name: first_order_date
        type: time
        type_params:
          time_granularity: day
      - name: most_recent_order_date
        type: time
        type_params:
          time_granularity: day
    measures:
      - name: count_lifetime_orders
        description: Total count of orders per customer.
        agg: sum
        expr: number_of_orders
      - name: lifetime_spend
        agg: sum
        expr: lifetime_value
        description: Gross customer lifetime spend inclusive of taxes.
      - name: customers
        expr: customer_id
        agg: count_distinct

metrics:
  - name: "customers_with_orders"
    label: "customers_with_orders"
    description: "Unique count of customers placing orders"
    type: simple
    type_params:
      measure:
        name: customers
```

</File>

</VersionBlock>

<VersionBlock firstVersion="1.12">

<File name='models/dim_customers.yml'>

```yaml
models:
  - name: dim_customers
    semantic_model:
      enabled: true
      name: customers
      
    agg_time_dimension: most_recent_order_date
    
    columns:
      # Entities
      - name: customer_id
        entity:
          name: customer
          type: primary
      # Dimensions
      - name: first_name
        dimension:
          name: customer_name
          type: categorical
      - name: first_order_date
        granularity: day
        dimension:
          type: time
      - name: most_recent_order_date
        granularity: day
        dimension:
          type: time
      - name: number_of_orders
        dimension:
          type: categorical
      - name: lifetime_value
        dimension:
          type: categorical
          
    # Metrics
    metrics:
      - name: customers_with_orders
        label: Customers with orders
        description: Unique count of customers placing orders
        type: simple
        agg: count_distinct
        expr: customer_id
      - name: count_lifetime_orders
        description: Total count of orders per customer
        type: simple
        label: Lifetime orders
        agg: sum
        expr: number_of_orders
      - name: lifetime_spend
        description: Gross customer lifetime spend inclusive of taxes
        type: simple
        label: Lifetime spend
        agg: sum
        expr: lifetime_value
```

</File>

</VersionBlock>

This semantic model uses simple metrics to focus on customer metrics and emphasizes customer dimensions like name, type, and order dates. It uniquely analyzes customer behavior, lifetime value, and order patterns.

## Test and query metrics

<!-- The below snippets (or reusables) can be found in the following file locations in the docs code repository) 

https://github.com/dbt-labs/docs.getdbt.com/blob/current/website/snippets/_sl-test-and-query-metrics.md
-->

<TestQuery />

## Run a production job

<!-- The below snippets (or reusables) can be found in the following file locations in the docs code repository) 

https://github.com/dbt-labs/docs.getdbt.com/blob/current/website/snippets/_sl-run-prod-job.md
-->

<RunProdJob/>


## Administer the Semantic Layer

In this section, you will learn how to add credentials and create service tokens to start querying the dbt <Constant name="semantic_layer" />. This section goes over the following topics:

- [Select environment](#1-select-environment)
- [Configure credentials and create tokens](#2-configure-credentials-and-create-tokens)
- [View connection detail](#3-view-connection-detail)
- [Add more credentials](#4-add-more-credentials)
- [Delete configuration](#delete-configuration)

<!-- The below snippets (or reusables) can be found in the following file locations in the docs code repository) 

https://github.com/dbt-labs/docs.getdbt.com/blob/current/website/snippets/_new-sl-setup.md
-->

<SlSetUp/>

## Query the Semantic Layer

This page will guide you on how to connect and use the following integrations to query your metrics:

- [Connect and query with Google Sheets](#connect-and-query-with-google-sheets)
- [Connect and query with Hex](#connect-and-query-with-hex)
- [Connect and query with Sigma](#connect-and-query-with-sigma)
  
The <Constant name="semantic_layer" /> enables you to connect and query your metric with various available tools like [PowerBI](/docs/platform-integrations/semantic-layer/power-bi), [Google Sheets](/docs/platform-integrations/semantic-layer/gsheets), [Hex](https://learn.hex.tech/docs/connect-to-data/data-connections/dbt-integration#dbt-semantic-layer-integration), [Microsoft Excel](/docs/platform-integrations/semantic-layer/excel), [Tableau](/docs/platform-integrations/semantic-layer/tableau), and more. 

Query metrics using other tools such as [first-class integrations](/docs/platform-integrations/avail-sl-integrations), [<Constant name="semantic_layer" />  APIs](/docs/dbt-apis/sl-api-overview), and [exports](/docs/use-dbt-semantic-layer/exports) to expose tables of metrics and dimensions in your data platform and create a custom integrations.

 ### Connect and query with Google Sheets

<!-- The below snippet for gsheets (or reusables) can be found in the following file locations in the docs code repository) 

https://github.com/dbt-labs/docs.getdbt.com/blob/current/website/snippets/_sl-connect-and-query-api.md
-->

<ConnectQueryAPI/>

### Connect and query with Hex
This section will guide you on how to use the Hex integration to query your metrics using Hex. Select the appropriate tab based on your connection method:

<Tabs>
<TabItem value="partner-connect" label="Query Semantic Layer with Hex" default>

1. Navigate to the [Hex login page](https://app.hex.tech/login). 
2. Sign in or make an account (if you don’t already have one). 
  - You can make Hex free trial accounts with your work email or a .edu email.
3. In the top left corner of your page, click on the **HEX** icon to go to the home page.
4. Then, click the **+ New project** button on the top right.
<Lightbox src="/img/docs/dbt-platform/semantic-layer/hex_new.png" width="50%" title="Click the '+ New project' button on the top right"/>
5. Go to the menu on the left side and select **Data browser**. Then select **Add a data connection**. 
6. Select the data platform that matches your dbt project (Snowflake, BigQuery, Redshift, or Databricks). Give the connection a name and description. You still turn on the dbt Semantic Layer for that connection. You query metrics through dbt, not with a database username and password. Hex currently supports the Semantic Layer on those four connection types. Refer to [Hex's dbt integration](https://learn.hex.tech/docs/connect-to-data/data-connections/dbt-integration).
<Lightbox src="/img/docs/dbt-platform/semantic-layer/hex_new_data_connection.png" width="50%" title="Select 'Data browser' and then 'Add a data connection'. Choose the warehouse type that matches your dbt project."/>
7. Under **Integrations**, toggle the dbt switch to the right to enable the dbt integration.
<Lightbox src="/img/docs/dbt-platform/semantic-layer/hex_dbt_toggle.png" width="50%" title="Click on the dbt toggle to enable the integration. "/>

8. Enter the following information:
   * Select your version of dbt as 1.6 or higher
   * Enter your Environment ID 
   * Enter your service or personal token 
   * Make sure to click on the **Use <Constant name="semantic_layer" />** toggle. This way, all queries are routed through dbt.
   * Click **Create connection** in the bottom right corner.
9. Hover over **More** on the menu shown in the following image and select **<Constant name="semantic_layer" />**.
<Lightbox src="/img/docs/dbt-platform/semantic-layer/hex_make_sl_cell.png" width="90%" title="Hover over 'More' on the menu and select 'dbt Semantic Layer'."/>

10. Now, you should be able to query metrics using Hex! Try it yourself: 
    - Create a new cell and pick a metric. 
    - Filter it by one or more dimensions.
    - Create a visualization.

</TabItem>
<TabItem value="manual-connect" label="Getting started with the Semantic Layer workshop">

1. Click on the link provided to you in the workshop’s chat. 
   - Look at the **Pinned message** section of the chat if you don’t see it right away.
2. Enter your email address in the textbox provided. Then, select **SQL and Python** to be taken to Hex’s home screen.
<Lightbox src="/img/docs/dbt-platform/semantic-layer/welcome_to_hex.png" width="70%" title="The 'Welcome to Hex' homepage."/>

3. Then click the purple Hex button in the top left corner.
4. Click the **Collections** button on the menu on the left.
5. Select the **<Constant name="semantic_layer" /> Workshop** collection. 
6. Click the **Getting started with the <Constant name="semantic_layer" />** project collection.

<Lightbox src="/img/docs/dbt-platform/semantic-layer/hex_collections.png" width="80%" title="Click 'Collections' to select the 'Semantic Layer Workshop' collection."/>

7. To edit this Hex notebook, click the **Duplicate** button from the project dropdown menu (as displayed in the following image). This creates a new copy of the Hex notebook that you own.

<Lightbox src="/img/docs/dbt-platform/semantic-layer/hex_duplicate.png" width="80%" title="Click the 'Duplicate' button from the project dropdown menu to create a Hex notebook copy."/>

8. To make it easier to find, rename your copy of the Hex project to include your name.
<Lightbox src="/img/docs/dbt-platform/semantic-layer/hex_rename.png" width="60%" title="Rename your Hex project to include your name."/>

9. Now, you should be able to query metrics using Hex! Try it yourself with the following example queries:

   - In the first cell, you can see a table of the `order_total` metric over time. Add the `order_count` metric to this table.
   - The second cell shows a line graph of the `order_total` metric over time. Play around with the graph! Try changing the time grain using the **Time unit** drop-down menu.
   - The next table in the notebook, labeled “Example_query_2”, shows the number of customers who have made their first order on a given day. Create a new chart cell. Make a line graph of `first_ordered_at` vs `customers` to see how the number of new customers each day changes over time.
   - Create a new semantic layer cell and pick one or more metrics. Filter your metric(s) by one or more dimensions.

<Lightbox src="/img/docs/dbt-platform/semantic-layer/hex_make_sl_cell.png" width="90%" title="Query metrics using Hex "/>

</TabItem>
</Tabs>

### Connect and query with Sigma
This section will guide you on how to use the Sigma integration to query your metrics using Sigma. If you already have a Sigma account, log in and skip to step 6. Steps 1 through 5 create a Sigma account from Snowflake Partner Connect.

Use steps 1 through 5 only if you are on Snowflake. Databricks has a separate [Sigma Partner Connect](https://docs.databricks.com/aws/en/partners/bi/sigma) flow. If you are on another data platform, log in to an existing Sigma account and continue from step 6, or refer to Sigma's [Query a dbt Semantic Layer integration](https://help.sigmacomputing.com/docs/query-a-dbt-semantic-layer-integration) guide. 

1. Go back to your Snowflake account. In the Snowflake UI, click on the home icon in the upper left corner. In the left sidebar, select **Data Products**. Then, select **Partner Connect**. Find the Sigma tile by scrolling or by searching for Sigma in the search bar. Click the tile to connect to Sigma.
<Lightbox src="/img/docs/dbt-platform/semantic-layer/sl-sigma-partner-connect.png" width="25%" title="Click the '+ New project' button on the top right"/>

2. Select the Sigma tile from the list. Click the **Optional Grant** dropdown menu. Write **RAW** and **ANALYTICS** in the text box and then click **Connect**. 
<Lightbox src="/img/docs/dbt-platform/semantic-layer/sl-sigma-optional-grant.png" width="60%" title="Click the '+ New project' button on the top right"/>

3. Make up a company name and URL to use. It doesn’t matter what URL you use, as long as it’s unique.
<Lightbox src="/img/docs/dbt-platform/semantic-layer/sl-sigma-company-name.png" width="50%" title="Click the '+ New project' button on the top right"/>

4. Enter your name and email address. Choose a password for your account.
<Lightbox src="/img/docs/dbt-platform/semantic-layer/sl-sigma-create-profile.png" width="50%" title="Click the '+ New project' button on the top right"/>

5. Great! You now have a Sigma account. Before we get started, go back to Snowflake and open a blank file. Run these lines.
- `grant all privileges on all views in schema analytics.SCHEMA to role pc_sigma_role;`
- `grant all privileges on all tables in schema analytics.SCHEMA to role pc_sigma_role;`

6. Click on your bubble in the top right corner. Click the **Administration** button from the dropdown menu.
<Lightbox src="/img/docs/dbt-platform/semantic-layer/sl-sigma-admin.png" width="40%" title="Click the '+ New project' button on the top right"/>

7. Scroll down to the integrations section, then select **Add** next to the dbt integration.
<Lightbox src="/img/docs/dbt-platform/semantic-layer/sl-sigma-add-integration.png" width="70%" title="Click the '+ New project' button on the top right"/>

8. In the **dbt Integration** section, fill out the required fields, and then hit save:
- Your dbt [service account token](/docs/dbt-apis/service-tokens) or [personal access tokens](/docs/dbt-apis/user-tokens).
- Your access URL of your existing Sigma dbt integration. Use `cloud.getdbt.com` as your access URL.
- Your dbt Environment ID.
<Lightbox src="/img/docs/dbt-platform/semantic-layer/sl-sigma-add-info.png" width="50%" title="Click the '+ New project' button on the top right"/>

9. Return to the Sigma home page. Create a new workbook.
<Lightbox src="/img/docs/dbt-platform/semantic-layer/sl-sigma-make-workbook.png" width="50%" title="Click the '+ New project' button on the top right"/>

10. Click on **Table**, then click on **SQL**. Select the data connection that matches your dbt project (Snowflake, BigQuery, Redshift, or Databricks). If you created this Sigma account with Snowflake Partner Connect, that connection is named `PC_SIGMA_WH`.
<Lightbox src="/img/docs/dbt-platform/semantic-layer/sl-sigma-make-table.png" width="50%" title="Click the '+ New project' button on the top right"/>

11. Go ahead and query a working metric in your project! For example, let's say you had a metric that measures various order-related values. Here’s how you would query it:

```sql
select * from
  {{ semantic_layer.query (
    metrics = ['order_total', 'order_count', 'large_orders', 'customers_with_orders', 'avg_order_value', 'pct_of_orders_that_are_large'],
    group_by = 
    [Dimension('metric_time').grain('day') ]
) }}
```

## What's next

<ConfettiTrigger>

Great job on completing the comprehensive <Constant name="semantic_layer" /> guide 🎉! You should hopefully have gained a clear understanding of what the <Constant name="semantic_layer" /> is, its purpose, and when to use it in your projects.

You've learned how to:

- Set up your warehouse and <Constant name="dbt" />, including loading sample data and connecting your project.
- Build, test, and manage dbt projects, focusing on metrics and semantic models.
- Run production jobs and query metrics with Google Sheets and other available integrations.

For next steps, you can start defining your own metrics and learn additional configuration options such as [exports](/docs/use-dbt-semantic-layer/exports), [fill null values](/docs/build/advanced-topics), [implementing <Constant name="mesh" /> with the <Constant name="semantic_layer" />](/docs/use-dbt-semantic-layer/sl-faqs#how-can-i-implement-dbt-mesh-with-the-dbt-semantic-layer), and more.

Here are some additional resources to help you continue your journey:

- [<Constant name="semantic_layer" /> FAQs](/docs/use-dbt-semantic-layer/sl-faqs)
- [Available integrations](/docs/platform-integrations/avail-sl-integrations)
- Demo on [how to define and query metrics with MetricFlow](https://www.loom.com/share/60a76f6034b0441788d73638808e92ac?sid=861a94ac-25eb-4fd8-a310-58e159950f5a)
- [Join our live demos](https://www.getdbt.com/resources/webinars/dbt-cloud-demos-with-experts)

</ConfettiTrigger>

## Learn more {#learn-more-courses}

<GuideCourse
  type="Course"
  title="Semantic Layer"
  path="courses/semantic-layer"
  body="Learn how to define and query metrics with the dbt Semantic Layer."
/>
