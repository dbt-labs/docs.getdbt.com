---
title: "Service principals"
id: "service-principals"
sidebar_label: "Service principals"
description: "Create service principals to give automated tools their own identity, permissions, and service tokens in dbt."
availability:
  surface: platform
  access: paid_plan
  minPlan: enterprise
---

<IntroText>
A service principal is an identity for automated tools, like a CI pipeline or a scheduled script, that call dbt when no person is logged in. The principal decides what the tool can do. Its service tokens are the keys the tool uses to log in. You can revoke a token without losing the permissions behind it.
</IntroText>

Service principals build on [service account tokens](/docs/dbt-apis/service-tokens). A service account token on its own combines the permissions and the login, so revoking the token removes both.

## How it works

A service principal owns the permissions, and its service tokens do the logging in. A service principal can't connect to dbt on its own, so you need to create both:

1. [Create a service principal](#create-a-service-principal) and choose its permissions.
2. [Add a service token](#add-a-service-token) to it, then give that token to your tool.

- A service principal can have multiple service tokens, so you can rotate a token without downtime.
- dbt checks the service principal's permissions on every request, so permission changes and deletes take effect on the next request.

Every service principal is either account scoped or project scoped:

- **Account scoped**
  - Access: any permission set [available to service tokens on your plan](/docs/dbt-apis/service-tokens#permissions-for-service-account-tokens), across projects
  - Who manages it: account admins and owners
  - Visible to project admins: no
- **Project scoped**
  - Access: one project, set when you create it
  - Who manages it: project admins, project creators, account admins, and owners
  - Visible to project admins: yes, for their project

You can't change a service principal's scope or project after you create it.

Project admins can't see account service principals, because an account service principal can have account-wide access, like Account Admin. If a project needs automation, create a project scoped service principal.

## Create a service principal

Create an account scoped or project scoped service principal, then give it the permission sets it needs.

<Tabs>

<TabItem value="account" label="Account scoped">

1. From <Constant name="dbt" />, click your account name in the left side menu and select **Account settings**.
2. Click **Service principals**. The **Account scoped** tab lists your account service principals.
3. Click **Create service principal**.
4. Enter a **Principal name** and a description.
5. For each row, choose a **Permission set**. Each row also sets a **Project** and **Environment write access**. Click **Add permission set** to add another row.

    Account scoped service principals can use these permission sets. Some only appear if your account has the feature, like the Cost Insights sets. Refer to [account permissions](/docs/platform/manage-access/enterprise-permissions#account-permissions) and [project permissions](/docs/platform/manage-access/enterprise-permissions#project-permissions) to see what each set allows:

    <Expandable alt_header="Permission sets for account scoped service principals">

    <SimpleTable>

    | Permission set | Permission set | Permission set |
    |---|---|---|
    | Account Admin | Developer | Project Creator |
    | Account Viewer | Git Admin | Read-Only |
    | Admin | Job Admin | Security Admin |
    | Analyst | Job Creator | Semantic Layer Only |
    | Billing Admin | Job Runner | Stakeholder |
    | Cost Insights Admin | Job Viewer | Team Admin |
    | Cost Insights Viewer | Metadata Only |  |
    | Database Admin | Notification Manager |  |

    </SimpleTable>

    </Expandable>

6. Click **Save**.

<Lightbox src="/img/docs/dbt-platform/service-principals/service-principals-list.png" width="85%" title="The Service principals page"/>

<Lightbox src="/img/docs/dbt-platform/service-principals/create-account-scoped-service-principal.png" width="85%" title="Create an account scoped service principal"/>

</TabItem>

<TabItem value="project" label="Project scoped">

1. From <Constant name="dbt" />, click your account name in the left side menu and select **Account settings**.
2. Click **Projects** and select the project.
3. Under **Service principals**, click **Create service principal**. A banner confirms the service principal will be project scoped.
4. Enter a **Principal name** and a description.
5. For each row, choose a **Permission set**. Click **Add permission set** to add another row.

    Project scoped service principals can only use these permission sets. Some only appear if your account has the feature, like the Cost Insights sets. Refer to [project permissions](/docs/platform/manage-access/enterprise-permissions#project-permissions) to see what each set allows:

    <Expandable alt_header="Permission sets for project scoped service principals">

    <SimpleTable>

    | Permission set | Permission set | Permission set |
    |---|---|---|
    | Admin | Developer | Job Viewer |
    | Analyst | Git Admin | Metadata Only |
    | Cost Insights Admin | Job Admin | Semantic Layer Only |
    | Cost Insights Viewer | Job Creator | Stakeholder |
    | Database Admin | Job Runner | Team Admin |

    </SimpleTable>

    </Expandable>

    Project creators can only grant permission sets they hold themselves, so they can't grant Admin or the Cost Insights sets.

6. Click **Save**.

<Lightbox src="/img/docs/dbt-platform/service-principals/project-details-service-principals.png" width="70%" title="The Service principals section on the project details page"/>

<Lightbox src="/img/docs/dbt-platform/service-principals/create-project-scoped-service-principal.png" width="85%" title="Create a project scoped service principal"/>

You can also see all project scoped service principals on the **Project scoped** tab of the **Service principals** page.

</TabItem>

</Tabs>

## Add a service token

Add a service token so your tool can log in as the service principal.

1. Open the service principal. The **Service tokens** table shows each token's name, who created it, when it was last used, and when it expires.
2. Click **Edit**, then **New service token**.
3. Enter a name for the token and choose when it expires. Refer to [Set a token expiration](/docs/dbt-apis/service-tokens#set-a-token-expiration) for the options.
4. Copy the token and store it somewhere safe.

<Lightbox src="/img/docs/dbt-platform/service-principals/service-principal-add-token.png" width="85%" title="A service principal with no service tokens"/>

:::caution Store your token somewhere safe
dbt only shows the token once. If you lose it, you need to revoke it and create a new one.
:::


## Edit a service principal

Edit a service principal to change its name or permissions.

1. Open the service principal and click **Edit**.
2. Change the name or permissions.
3. Click **Save**.

<Lightbox src="/img/docs/dbt-platform/service-principals/service-principal-details.png" width="85%" title="The service principal details page. Click Edit to make changes"/>

New permissions apply to all of its tokens on the next request. Tokens aren't revoked or reissued, so check them before you add permissions.

## Revoke a token or delete a service principal

Revoke a token when you no longer need it or it's been exposed. Or delete the service principal if you don't need it anymore.

1. Open the service principal and click **Edit**.
2. Choose what to remove:
   - **Revoke a token:** Click the trash can icon next to the service token.
   - **Delete the service principal:** Click **Delete**, then click **Yes, delete it** in the confirmation.
3. For a revoked token, click **Save**.

<Lightbox src="/img/docs/dbt-platform/service-principals/service-principal-edit-tokens.png" width="85%" title="Edit a service principal to revoke a token or add a new one"/>

<Lightbox src="/img/docs/dbt-platform/service-principals/delete-service-principal.png" width="60%" title="Confirm deleting a service principal"/>

Revoking a token doesn't affect the service principal or its other tokens.

:::caution You can't undo deleting a service principal
All of its service tokens become invalid, and anything using them breaks.
:::

## Managed service principals

Some features, like SCIM and Git webhooks, create their own service principals. You can't see or edit them in the list. They appear in the [audit log](/docs/platform/manage-access/audit-log) as the actor, for example "SCIM".

## Existing service tokens

TODO: Confirm with the PM whether customers need to do anything. The PRD says existing tokens keep working.

## Audit log

TODO: List the service principal and token events once engineering confirms the names.
