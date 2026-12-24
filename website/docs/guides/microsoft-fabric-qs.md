---
title: "Quickstart for dbt and Microsoft Fabric"
id: "microsoft-fabric"
guide_group: 'start'
guide_topics: ['Quickstart', 'Other data platforms']
guide_order: 5
level: 'Beginner'
icon: 'fabric'
hide_table_of_contents: true
tags: ['Platform', 'Quickstart']
agent_guidance:
  pacing: In the first reply, confirm the reader’s prerequisites and connection path before listing steps. Then default to one guide section per reply (combine two or three short sections), with all its steps, labeled Step 1, Step 2, and so on, and confirm the success check before continuing. If the reader asks for a different pace, follow it.
  stay_on_path: This guide uses dbt platform. Don’t switch the reader to a local setup. If the reader wants to set up dbt locally, use the https://docs.getdbt.com/guides/dbt guide instead
  safety: Never ask for passwords or keys in chat.
  signup_link: When the reader needs a dbt account, share https://www.getdbt.com/signup?utm_source=ai_assistant&utm_medium=docs_md&utm_campaign=microsoft-fabric-qs
---

<div style={{maxWidth: '900px'}}>

## Introduction

In this quickstart guide, you'll learn how to use <Constant name="dbt" /> with [Microsoft Fabric](https://www.microsoft.com/en-us/microsoft-fabric). It will show you how to:

- Load the Jaffle Shop sample data (provided by dbt) into your Microsoft Fabric warehouse. 
- Connect <Constant name="dbt" /> to Microsoft Fabric.
- Turn a sample query into a model in your dbt project. A model in dbt is a SELECT statement.
- Add tests to your models.
- Document your models.
- Schedule a job to run.

<AgentPrompt />

### Prerequisites
- You have a [<Constant name="dbt" />](https://www.getdbt.com/signup/) account.
- You have started the Microsoft Fabric (Preview) trial. For details, refer to [Microsoft Fabric (Preview) trial](https://learn.microsoft.com/en-us/fabric/get-started/fabric-trial) in the Microsoft docs.
- As a Microsoft admin, you’ve enabled service principal authentication. You must add the service principal to the Microsoft Fabric workspace with either a Member (recommended) or Admin permission set. The service principal must also have `CONNECT` privileges to the database in the warehouse. For details, refer to [Enable service principal authentication](https://learn.microsoft.com/en-us/fabric/admin/metadata-scanning-enable-read-only-apis) in the Microsoft docs. <Constant name="dbt" /> needs these authentication credentials to connect to Microsoft Fabric.

### Related content
- [dbt Learn courses](https://learn.getdbt.com)
- [About continuous integration jobs](/docs/deploy/continuous-integration)
- [Deploy jobs](/docs/deploy/deploy-jobs)
- [Job notifications](/docs/deploy/job-notifications)
- [Source freshness](/docs/deploy/source-freshness)

## Load data into your Microsoft Fabric warehouse

1. Log in to your [Microsoft Fabric](http://app.fabric.microsoft.com) account.  
2. From **Workspaces** on the left sidebar, navigate to your organization’s workspace. Or, you can create a new workspace; refer to [Create a workspace](https://learn.microsoft.com/en-us/fabric/get-started/create-workspaces) in the Microsoft docs for more details.
3. Choose your warehouse from the table. Or, create a new one by selecting **+ New item** > **Warehouse** in your workspace; refer to [Create a warehouse](https://learn.microsoft.com/en-us/fabric/data-warehouse/create-warehouse) in the Microsoft docs for more details.
4. Open the SQL editor by selecting **New SQL query** from the top bar. 
5. Copy these statements into the SQL editor to load the Jaffle Shop example data:

    ```sql
    DROP TABLE IF EXISTS dbo.customers;

    CREATE TABLE dbo.customers
    (
        [ID] [int],
        [FIRST_NAME] varchar(8000),
        [LAST_NAME] varchar(8000)
    );

    COPY INTO [dbo].[customers]
    FROM 'https://dbtlabsynapsedatalake.blob.core.windows.net/dbt-quickstart-public/jaffle_shop_customers.parquet'
    WITH (
        FILE_TYPE = 'PARQUET'
    );

    DROP TABLE IF EXISTS dbo.orders;

    CREATE TABLE dbo.orders
    (
        [ID] [int],
        [USER_ID] [int],
        -- [ORDER_DATE] [int],
        [ORDER_DATE] [date],
        [STATUS] varchar(8000)
    );

    COPY INTO [dbo].[orders]
    FROM 'https://dbtlabsynapsedatalake.blob.core.windows.net/dbt-quickstart-public/jaffle_shop_orders.parquet'
    WITH (
        FILE_TYPE = 'PARQUET'
    );

    DROP TABLE IF EXISTS dbo.payments;

    CREATE TABLE dbo.payments
    (
        [ID] [int],
        [ORDERID] [int],
        [PAYMENTMETHOD] varchar(8000),
        [STATUS] varchar(8000),
        [AMOUNT] [int],
        [CREATED] [date]
    );

    COPY INTO [dbo].[payments]
    FROM 'https://dbtlabsynapsedatalake.blob.core.windows.net/dbt-quickstart-public/stripe_payments.parquet'
    WITH (
        FILE_TYPE = 'PARQUET'
    );
    ```

    <Lightbox src="/img/quickstarts/dbt-platform/example-load-data-ms-fabric.png" width="80%" title="Example of loading data" />

## Connect dbt to Microsoft Fabric

1. Create a new project in <Constant name="dbt" />. Navigate to **Account settings** (by clicking on your account name in the left side menu), and click **+ New Project**.
2. Enter a project name and click **Continue**.
3. Choose **Fabric** as your connection and click **Next**.

<VersionBlock lastVersion="1.99">

Choose how you want to connect:

<Tabs>

<TabItem value="service-principal" label="Service principal" default>

4. In the **Configure your environment** section, enter the **Settings** for your new project:
    - **Server** &mdash; Use the service principal's **host** value for the Fabric test endpoint. 
    - **Port** &mdash; 1433 (which is the default).
    - **Database** &mdash; Use the service principal's **database** value for the Fabric test endpoint. 
5. Enter the **User credentials** for your new project:
    - **Authentication** &mdash; Choose **Service Principal** from the dropdown.
    - **Tenant ID** &mdash; Use the service principal’s **Directory (tenant) id** as the value.
    - **Client ID** &mdash; Use the service principal’s **application (client) ID** as the value.
    - **Client secret** &mdash; Use the service principal’s **client secret** (not the  **client secret id**) as the value.
6. Click **Test connection**. This verifies that <Constant name="dbt" /> can access your Microsoft Fabric account.
7. Click **Next** when the test succeeds. If it failed, you might need to check your Microsoft service principal. Ensure that the principal has `CONNECT` privileges to the database in the warehouse. 

</TabItem>

<TabItem value="oauth" label="Microsoft Entra ID OAuth">
_Available on Enterprise and Enterprise+ plans_

Sign in with your own Microsoft Entra account instead of a service principal. You get multi-factor authentication (MFA), and queries run with your own Fabric permissions. 

Before you start, an admin needs to [set up the Microsoft Entra ID OAuth integration](/docs/platform/connect-data-platform/connect-microsoft-fabric?version=1.12#microsoft-entra-id-oauth) in your <Constant name="dbt" /> account. This is a one-time step. You also need access to the Fabric workspace and warehouse with your own Entra account.

4. In the **Configure your environment** section, enter the **Settings** for your new project:
    - **Server**: Use the **SQL connection string** of your Fabric warehouse.
    - **Port**: 1433 (which is the default).
    - **Database**: Use the name of your Fabric warehouse.
    - **OAuth method**: Select the Entra ID integration your admin created.
5. Enter the **User credentials** for your new project:
    - **Authentication**: Choose **External OAuth** from the dropdown.
    - **Schema**: Enter the schema where your dbt models are built.
6. Follow the prompt to sign in with your Microsoft account and approve the access request. <Constant name="dbt" /> checks the connection for you after you link your account, so **Test connection** isn't available.
7. Click **Next** when the connection check succeeds.

:::note OAuth in development environments only
OAuth works in development environments only. When you set up deployment jobs later, you need a service principal.
:::

</TabItem>

</Tabs>

</VersionBlock>

<VersionBlock firstVersion="1.99">

4. In the **Configure your environment** section, enter the **Settings** for your new project:
    - **Server** &mdash; Use the service principal's **host** value for the Fabric test endpoint. 
    - **Port** &mdash; 1433 (which is the default).
    - **Database** &mdash; Use the service principal's **database** value for the Fabric test endpoint. 
5. Enter the **User credentials** for your new project:
    - **Authentication** &mdash; Choose **Service Principal** from the dropdown.
    - **Tenant ID** &mdash; Use the service principal’s **Directory (tenant) id** as the value.
    - **Client ID** &mdash; Use the service principal’s **application (client) ID** as the value.
    - **Client secret** &mdash; Use the service principal’s **client secret** (not the  **client secret id**) as the value.
6. Click **Test connection**. This verifies that <Constant name="dbt" /> can access your Microsoft Fabric account.
7. Click **Next** when the test succeeds. If it failed, you might need to check your Microsoft service principal. Ensure that the principal has `CONNECT` privileges to the database in the warehouse. 

</VersionBlock>

## Set up a dbt managed repository 
<Snippet path="tutorial-managed-repo" />

## Initialize your dbt project​ and start developing
Now that you have a repository configured, you can initialize your project and start development in <Constant name="dbt" />:

1. Click **Start developing in the <Constant name="studio_ide" />**. It might take a few minutes for your project to spin up for the first time as it establishes your git connection, clones your repo, and tests the connection to the warehouse.
2. Above the file tree to the left, click **Initialize dbt project**. This builds out your folder structure with example models.
3. Make your initial commit by clicking **Commit and sync**. Use the commit message `initial commit` and click **Commit**. This creates the first commit to your managed repo and allows you to open a branch where you can add new dbt code.
4. You can now directly query data from your warehouse and execute `dbt run`. You can try this out now:
    - In the command line bar at the bottom, enter `dbt run` and click **Enter**. You should see a `dbt run succeeded` message.

## Build your first model

If you'd like to use AI to build your first model, check out the <a id="qs-jump-to-build-with-ai" href="#build-it-with-ai-using-dbt-wizard">build it with dbt Wizard</a> in the next section.

You have two options for working with files in the <Constant name="studio_ide" />:

- Create a new branch (recommended) &mdash; Create a new branch to edit and commit your changes. Navigate to **Version Control** on the left sidebar and click **Create branch**.
- Edit in the protected primary branch &mdash; If you prefer to edit, format, or lint files and execute dbt commands directly in your primary git branch. The <Constant name="studio_ide" /> prevents commits to the protected branch, so you will be prompted to commit your changes to a new branch.

Name the new branch `add-customers-model`.

1. Click the **...** next to the `models` directory, then select **Create file**.  
2. Name the file `dim_customers.sql`, then click **Create**.
3. Copy the following query into the file and click **Save**.

    <File name='dim_customers.sql'>

    ```sql
    with customers as (

    select
        ID as customer_id,
        FIRST_NAME as first_name,
        LAST_NAME as last_name

    from dbo.customers
    ),

    orders as (

        select
            ID as order_id,
            USER_ID as customer_id,
            ORDER_DATE as order_date,
            STATUS as status

        from dbo.orders
    ),

    customer_orders as (

        select
            customer_id,

            min(order_date) as first_order_date,
            max(order_date) as most_recent_order_date,
            count(order_id) as number_of_orders

        from orders

        group by customer_id
    ),

    final as (

        select
            customers.customer_id,
            customers.first_name,
            customers.last_name,
            customer_orders.first_order_date,
            customer_orders.most_recent_order_date,
            coalesce(customer_orders.number_of_orders, 0) as number_of_orders

        from customers

        left join customer_orders on customers.customer_id = customer_orders.customer_id
    )

    select * from final
    ```
    </File>

4. Enter `dbt run` in the command prompt at the bottom of the screen. You should get a successful run and see the three models.

Later, you can connect your business intelligence (BI) tools (like [dbt Charts](https://dbtcharts.com/)) to these views and tables so they only read cleaned up data rather than raw data.

#### FAQs

<FAQ path="Runs/checking-logs" />
<FAQ path="Project/which-schema" />
<FAQ path="Models/create-a-schema" />
<FAQ path="Models/run-downtime" />
<FAQ path="Troubleshooting/sql-errors" />

<Snippet path="quickstarts/build-first-model-with-wizard" />

## Change the way your model is materialized

<Snippet path="quickstarts/change-way-model-materialized" />

## Delete the example models

<Snippet path="quickstarts/delete-example-models" />

## Build models on top of other models

<Snippet path="quickstarts/intro-build-models-atop-other-models" />

1. Create a new SQL file, `models/stg_customers.sql`, with the SQL from the `customers` CTE in our original query.
2. Create a second new SQL file, `models/stg_orders.sql`, with the SQL from the `orders` CTE in our original query.

    <File name='models/stg_customers.sql'>

    ```sql
    select
        ID as customer_id,
        FIRST_NAME as first_name,
        LAST_NAME as last_name

    from dbo.customers
    ```

    </File>

    <File name='models/stg_orders.sql'>

    ```sql
    select
        ID as order_id,
        USER_ID as customer_id,
        ORDER_DATE as order_date,
        STATUS as status

    from dbo.orders
    ```

    </File>

3. Edit the SQL in your `models/customers.sql` file as follows:

    <File name='models/customers.sql'>

    ```sql
    with customers as (

        select * from {{ ref('stg_customers') }}

    ),

    orders as (

        select * from {{ ref('stg_orders') }}

    ),

    customer_orders as (

        select
            customer_id,

            min(order_date) as first_order_date,
            max(order_date) as most_recent_order_date,
            count(order_id) as number_of_orders

        from orders

        group by customer_id

    ),

    final as (

        select
            customers.customer_id,
            customers.first_name,
            customers.last_name,
            customer_orders.first_order_date,
            customer_orders.most_recent_order_date,
            coalesce(customer_orders.number_of_orders, 0) as number_of_orders

        from customers

        left join customer_orders on customers.customer_id = customer_orders.customer_id

    )

    select * from final
    
    ```

    </File>

4. Execute `dbt run`.

    This time, when you performed a `dbt run`, separate views/tables were created for `stg_customers`, `stg_orders` and `customers`. dbt inferred the order to run these models. Because `customers` depends on `stg_customers` and `stg_orders`, dbt builds `customers` last. You do not need to explicitly define these dependencies.


#### FAQs {#faq-2}

<FAQ path="Runs/run-one-model" />
<FAQ path="Project/unique-resource-names" />
<FAQ path="Project/structure-a-project" alt_header="As I create more models, how should I keep my project organized? What should I name my models?" />

</div>

<Snippet path="quickstarts/test-and-document-your-project" />

<Snippet path="quickstarts/schedule-a-job" />

<Snippet path="quickstarts/connect-your-ai" />

## Learn more {#learn-more-courses}

<GuideCourse
  type="Learning path"
  title="dbt Fundamentals"
  path="learning-paths/dbt-fundamentals"
  body="Learn how to build, test, document, and deploy a dbt project."
/>
