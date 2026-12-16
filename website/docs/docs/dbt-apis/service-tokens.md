---
title: "Service tokens"
id: "service-tokens"
sidebar_label: "Service tokens"
description: "Service tokens are how a service principal logs in to dbt. Create, expire, and revoke them."
availability:
  surface: platform
  access: paid_plan
  minPlan: starter
---

import TokenExpiration from '/snippets/_token-expiration.md';

# Service tokens

A service token is how a [service principal](/docs/dbt-apis/service-principals) proves who it is when your tool calls the <Constant name="dbt" /> API. The service principal holds the permissions, and the token is the credential your tool sends. While similar to [personal access tokens](user-tokens), service tokens belong to an account rather than a user.

You can use service tokens for system-level integrations that do not run on behalf of any one user. The permission sets available can vary slightly depending on your plan:

* Enterprise and Enterprise+ plans can apply any permission sets available to service tokens.
* Developer and Starter plans can apply  <Constant name="semantic_layer" /> permissions set to service tokens.
* Legacy Team plans can apply Account Admin, Member, Job Admin, Read-Only, Metadata, and <Constant name="semantic_layer" /> permissions set to service tokens.

You can assign as many permission sets as needed to one token. For more on permissions sets, see "[Enterprise Permissions](/docs/platform/manage-access/enterprise-permissions)."

## Generate service tokens {#generate-service-account-tokens}

You can generate service tokens if you have a Developer [license](/docs/platform/manage-access/seats-and-users) and account admin [permissions](/docs/platform/manage-access/about-user-access#permission-sets). To create a service token in <Constant name="dbt" />, follow these steps:

1. From <Constant name="dbt" />, click on your account name in the left side menu and select **Account settings**.
2. On the left sidebar, click **Service Tokens**.
3. Click the **+ Create service token** button to generate a new token.
    1. Enter a name for your token. 
    2. Choose an **Expiry**. The default is **No expiry**. Refer to [Set a token expiration](#set-a-token-expiration).
    3. Add the necessary [permissions](/docs/dbt-apis/service-tokens#permissions-for-service-account-tokens).
4. Click **Save**.
5. Once the token is generated, you won't be able to view this token again so make sure to save it somewhere safe.

## Set a token expiration

<TokenExpiration
  pageName="Service tokens"
  newToken="a new token with the same permissions"
/>

## Permissions for service tokens {#permissions-for-service-account-tokens}

You can assign any permission set available in <Constant name="dbt" />. When you assign a permission set to a token, you will also be able to choose whether to grant those permissions to all projects in the account or to specific projects.

### Team plans using service tokens {#team-plans-using-service-account-tokens}

The following permissions can be assigned to a service token on a Team plan. Refer to [Enterprise permissions](/docs/platform/manage-access/enterprise-permissions) for more information about these roles. 

- Account Admin &mdash; Account Admin service tokens have full `read + write` access to an account, so please use them with caution.  A Team plan refers to this permission set as an "Owner role."
- Billing Admin
- Job Admin 
- Metadata Only
- Member
- Read-only 
- <Constant name="semantic_layer" /> Only 

### Enterprise plans using service tokens {#enterprise-plans-using-service-account-tokens}

Refer to [Enterprise permissions](/docs/platform/manage-access/enterprise-permissions) for more information about these roles. 

- Account Admin &mdash; Account Admin service tokens have full `read + write` access to an account, so please use them with caution. 
- Account Viewer
- Admin
- Analyst
- Billing Admin
- Database Admin
- Developer
- <Constant name="git" /> Admin
- Job Admin
- Job Runner
- Job Viewer
- Manage marketplace apps
- Metadata Only
- Read-only
- <Constant name="semantic_layer" /> Only 
- Security Admin
- Stakeholder
- Team Admin

## Service token update

On July 18, 2023, dbt Labs changed how tokens are generated and validated to increase performance. These improvements only apply to tokens created after July 18, 2023.

Old tokens remain valid, but if they are used in high-frequency API invocations, we recommend you rotate them for reduced latency.

To rotate your token:

1. Navigate to **Account settings** and click **Service tokens** on the left side pane.
2. Verify the **Created** date for the token is _on or before_ July 18, 2023.
3. Click **+ New Token** on the top right side of the screen. Ensure the new token has the same permissions as the old one.
4. Copy the new token and replace the old one in your systems. Store it in a safe place, as it will not be available again once the creation screen is closed.
5. Delete the old token in <Constant name="dbt" /> by clicking the **trash can icon**. _Only take this action after the new token is in place to avoid service disruptions_.

## FAQs
<FAQ path="Troubleshooting/ip-restrictions" />
