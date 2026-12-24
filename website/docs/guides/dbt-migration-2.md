---
title: 'Move to the dbt platform: What you need to know'
id: dbt-migration-2
guide_group: 'migrate'
guide_topics: ['Migration']
guide_order: 2
description: "Use this guide to understand the considerations and methods you need to move to the dbt platform."
hoverSnippet: "Use this guide to understand the considerations and methods you need to move to the dbt platform."
icon: 'guides'
hide_table_of_contents: true
tags: ['Migration', 'dbt platform']
keywords: ['dbt v1','dbt platform','Migration', 'Move dbt', 'Migrate dbt']
level: 'Intermediate'
---

## Introduction

Moving from self-hosted dbt to the <Constant name="dbt_platform" /> streamlines analytics engineering workflows by allowing teams to develop, test, deploy, and explore data products using a single, fully managed software service. It's not just better tooling &mdash; it's about lowering total cost of ownership, powering AI with trusted data, and scaling with governed self-service.

Explore our 3-part-guide series on moving from self-hosted dbt to the <Constant name="dbt_platform" />. The series is ideal for users aiming for streamlined workflows and enhanced analytics:

import CoreMigrationTable from '/snippets/_core-migration-table.md';

<CoreMigrationTable/>

<Expandable alt_header="What are dbt and dbt v1?">

   - The <Constant name="dbt_platform" /> is the fastest and most reliable way to deploy dbt. It enables you to develop, test, deploy, and explore data products using a single, fully managed service. It also supports:
     - Development experiences tailored to multiple personas ([<Constant name="studio_ide" />](/docs/platform/studio-ide/develop-in-studio) or [<Constant name="platform_cli" />](/docs/platform/dbt-cli-installation))
     - Out-of-the-box [CI/CD workflows](/docs/deploy/ci-jobs)
     - The [<Constant name="semantic_layer" />](/docs/use-dbt-semantic-layer/dbt-sl) for consistent metrics
     - Domain ownership of data with multi-project [<Constant name="mesh" />](/best-practices/how-we-mesh/mesh-1-intro) setups
     - [<Constant name="catalog" />](/docs/explore/explore-projects) for easier data discovery and understanding

   Learn more about [<Constant name="dbt_platform" /> features](/docs/platform/about-platform/dbt-platform-features).
- <Constant name="dbt" /> is an open-source tool that enables data teams to define and execute data transformations in a cloud data warehouse following analytics engineering best practices. While this can work well for 'single players' and small technical teams, all development happens on a command-line interface, and production deployments must be self-hosted and maintained. This requires significant, costly work that adds up over time to maintain and scale.

</Expandable>

## What you'll learn
Today thousands of companies, with data teams ranging in size from 2 to 2,000, rely on the <Constant name="dbt_platform" /> to accelerate data work, increase collaboration, and win the trust of the business. Understanding what you'll need to do in order to move between the <Constant name="dbt_platform" /> and your current self-hosted dbt deployment will help you strategize and plan for your move.

The guide outlines the following steps:

- [Considerations](/guides/dbt-migration-2?step=3): Learn about the most important things you need to think about when moving from self-hosted dbt to the <Constant name="dbt_platform" />.
- [Plan your move](/guides/dbt-migration-2?step=4): Considerations you need to make, such as user roles and permissions, onboarding order, current workflows, and more.
- [Move to the <Constant name="dbt_platform" />](/guides/dbt-migration-2?step=5): Review the steps to move your <Constant name="dbt" /> project to the <Constant name="dbt_platform" />, including setting up your account, data platform, and <Constant name="git" /> repository.
- [Test and validate](/guides/dbt-migration-2?step=6): Discover how to ensure model accuracy and performance post-move.
- [Transition and training](/guides/dbt-migration-2?step=7): Learn how to fully transition to the <Constant name="dbt_platform" /> and what training and support you may need. 
- [Summary](/guides/dbt-migration-2?step=8): Summarizes key takeaways and what you've learned in this guide.
- [What's next?](/guides/dbt-migration-2?step=9): Introduces what to expect in the following guides.

## Considerations

If your team is using self-hosted dbt today, you could be reading this guide because:
- You've realized the burden of maintaining that deployment.
- The person who set it up has since left.
- You're interested in what the <Constant name="dbt_platform" /> could do to better manage the complexity of your dbt deployment, democratize access to more contributors, or improve security and governance practices.

This guide shares the technical adjustments and team collaboration strategies you'll need to know to move your project from self-hosted dbt to the <Constant name="dbt_platform" />.  Each "build your own" deployment of <Constant name="dbt" /> will look a little different, but after seeing hundreds of teams make the migration, there are many things in common.

The most important things you need to think about when moving from self-hosted dbt to the <Constant name="dbt_platform" />:

- How is your team structured? Are there natural divisions of domain?
- Should you have one project or multiple? Which dbt resources do you want to standardize & keep central?
- Who should have permission to view, develop, and administer?
- How are you scheduling your dbt models to run in production?
- How are you currently managing Continuous integration/Continuous deployment (CI/CD) of logical changes (if at all)?
- How do your data developers prefer to work?
- How do you manage different data environments and the different behaviors in those environments?

The <Constant name="dbt_platform" /> provides standard mechanisms for tackling these considerations, all of which deliver long-term benefits to your organization:
- Cross-team collaboration
- Access control
- Orchestration
- Isolated data environments

If you have rolled out your own self-hosted dbt deployment, you have probably come up with different answers.

## Plan your move

As you plan your move, consider your workflow and team layout to ensure a smooth transition. Here are some key considerations to keep in mind:

<Expandable alt_header="Start small to minimize risk and maximize learning">

You don't need to move every team and every developer's workflow all at once. Many customers with large dbt deployments start by moving one team and one project.

Once the benefits of a consolidated platform are clear, move the rest of your teams and workflows. While long-term 'hybrid' deployments can be challenging, it may make sense as a temporary on-ramp.
</Expandable>

<Expandable alt_header="User roles and responsibilities"> 

Assess the users or personas involved in the pre-move, during the move, and post-move.
- **Administrators**: Plan for new [access controls](/docs/platform/manage-access/about-user-access) in the <Constant name="dbt_platform" />, such as deciding what teams can manage themselves and what should be standardized. Determine who will be responsible for setting up and maintaining projects, data platform connections, and environments.
- **Data developers** (data analysts, data engineers, analytics engineers, business analysts): Determine onboarding order, workflow adaptation in the <Constant name="dbt_platform" />, training on [<Constant name="platform_cli" />](/docs/platform/dbt-cli-installation) or [<Constant name="studio_ide" />](/docs/platform/studio-ide/develop-in-studio) usage, and role changes.
- **Data consumers:** Discover data insights by using [<Constant name="catalog" />](/docs/explore/explore-projects) to view your project's resources (such as models, tests, and metrics) and their lineage to gain a better understanding of its latest production state. <Lifecycle status="self_service,managed" />

</Expandable>

<Expandable alt_header="Onboarding order"> 

If you have multiple teams of dbt developers, think about how to start your onboarding sequence for the <Constant name="dbt_platform" />:
- Start with downstream (like business-embedded teams) who may benefit from the <Constant name="studio_ide" /> as dev experience (less technical users) and sharing features (like auto-deferral and <Constant name="catalog" />) to share with their stakeholders, moving to more technical teams later.
- Consider setting up a [CI job](/docs/deploy/ci-jobs) in the <Constant name="dbt_platform" /> (even before development or production jobs) to streamline development workflows. This is especially beneficial if there's no existing CI process.

</Expandable>

<Expandable alt_header="Analyze current workflows, review processes, and team structures">

Discover how the <Constant name="dbt_platform" /> can help simplify development, orchestration, and testing:
- **Development**: Develop dbt models, allowing you to build, test, run, and version control your dbt projects using the <Constant name="platform_cli" /> (command line interface or code editor) or <Constant name="studio_ide" /> (browser-based).
- **Orchestration**: Create custom schedules to run your production jobs. Schedule jobs by day of the week, time of day, or a recurring interval.
  - Set up [a CI job](/docs/deploy/ci-jobs) to ensure developer effectiveness, and CD jobs to deploy changes as soon as they're merged.
  - Link deploy jobs together by [triggering a job](/docs/deploy/deploy-jobs#trigger-on-job-completion--) when another one is completed. 
  - For the most flexibility, use the [<Constant name="dbt_platform" /> API](/dbt-cloud/api-v2#/) to trigger jobs. This makes sense when you want to integrate dbt execution with other data workflows.
- **Continuous integration (CI)**: Use [CI jobs](/docs/deploy/ci-jobs) to run your dbt projects in a temporary schema when new commits are pushed to open pull requests. This build-on-PR functionality is a great way to catch bugs before deploying to production.
  - For many teams, <Constant name="dbt_platform" /> CI represents a major improvement compared to their previous development workflows.
- **How are you defining tests today?**: While testing production data is important, it's not the most efficient way to catch logical errors introduced by developers You can use [unit testing](/docs/build/unit-tests) to allow you to validate your SQL modeling logic on a small set of static inputs *before* you materialize your full model in production.

</Expandable>

<Expandable alt_header="Understand access control">

Transition to the <Constant name="dbt_platform" />'s [access control](/docs/platform/manage-access/about-user-access) mechanisms to ensure security and proper access management. <Constant name="dbt_platform" /> administrators can use the <Constant name="dbt_platform" />'s permission model to control user-level access in a <Constant name="dbt_platform" /> account:
- **License-based access controls:** Users are configured with account-wide license types. These licenses control the things a user can do within the application: view project metadata, develop changes within those projects, or administer access to those projects.
- **Role-based Access Control (RBAC):** Users are assigned to *groups* with specific permissions on specific projects or all projects in the account. A user may be a member of multiple groups, and those groups may have permissions on multiple projects. <Lifecycle status="managed,managed_plus" />

</Expandable>

<Expandable alt_header="Manage environments"> 

If you require isolation between production and pre-production data environments due to sensitive data, the <Constant name="dbt_platform" /> can support Development, Staging, and Production data [environments](/docs/dbt-platform-environments).

This provides developers with the benefits of an enhanced workflow while ensuring isolation between Staging and Production data, and locking down permissions on Prod.

</Expandable>

## Move to dbt

This guide is your roadmap to help you think about migration strategies and what moving from self-hosted dbt to the <Constant name="dbt_platform" /> could look like.

After reviewing the considerations and planning your move, you may want to start moving your <Constant name="dbt" /> project to the <Constant name="dbt_platform" />:
- Check out the detailed [Move to the <Constant name="dbt_platform" />: Get started](/guides/dbt-migration-1?step=1) guide for useful tasks and insights for a smooth transition from self-hosted dbt to the <Constant name="dbt_platform" />.

For a more detailed comparison of self-hosted dbt and the <Constant name="dbt_platform" />, check out [How the <Constant name="dbt_platform" /> compares with self-hosted dbt](https://www.getdbt.com/product/dbt-core-vs-dbt-cloud).

## Test and validate

After [setting the foundations of the <Constant name="dbt_platform" />](/guides/dbt-migration-1?step=1), it's important to validate your migration to ensure seamless functionality and data integrity:

- **Review your dbt project:** Ensure your project compiles correctly and that you can run commands. Make sure your models are accurate and monitor performance post-move.
- **Start cutover:** You can start the cutover to the <Constant name="dbt_platform" /> by creating a <Constant name="dbt_platform" /> job with commands that only run a small subset of the DAG. Validate the tables are being populated in the proper database/schemas as expected. Then continue to expand the scope of the job to include more sections of the DAG as you gain confidence in the results.
- **Precision testing:** Use [unit testing](/docs/build/unit-tests) to allow you to validate your SQL modeling logic on a small set of static inputs *before* you materialize your full model in production.
- **Access and permissions**: Review and adjust [access controls and permissions](/docs/platform/manage-access/about-user-access) within the <Constant name="dbt_platform" /> to maintain security protocols and safeguard your data.

## Transition and training

Once you've confirmed that <Constant name="dbt_platform" /> orchestration and CI/CD are working as expected, you should pause your current orchestration tool and stop or update your current CI/CD process. This is not relevant if you're still using an external orchestrator (such as Airflow), and you've swapped out local dbt execution for <Constant name="dbt_platform" /> execution (through the [API](/docs/dbt-apis/overview)).

Familiarize your team with the <Constant name="dbt_platform" />'s [features](/docs/platform/about-platform/dbt-platform-features) and optimize development and deployment processes. Some key features to consider include:
- **Release tracks:** Choose a [release track](/docs/dbt-versions/dbt-release-tracks) for automatic dbt version upgrades, at the cadence appropriate for your team — removing the hassle of manual updates and the risk of version discrepancies. You can also get early access to new functionality, ahead of self-hosted dbt.
- **Development tools**: Use the [<Constant name="dbt_platform" /> CLI](/docs/platform/dbt-cli-installation) or [<Constant name="studio_ide" />](/docs/platform/studio-ide/develop-in-studio) to build, test, run, and version control your dbt projects.
- **Documentation and Source freshness:**  Automate storage of [documentation](/docs/build/documentation) and track [source freshness](/docs/deploy/source-freshness) in the <Constant name="dbt_platform" />, which streamlines project maintenance.
- **Notifications and logs:** Receive immediate [notifications](/docs/deploy/monitor-jobs) for job failures, with direct links to the job details. Access comprehensive logs for all job runs to help with troubleshooting.
- **CI/CD:** Use the <Constant name="dbt_platform" />'s [CI/CD](/docs/deploy/ci-jobs) feature to run your dbt projects in a temporary schema whenever new commits are pushed to open pull requests. This helps with catching bugs before deploying to production.

### Beyond your move

Now that you've chosen the <Constant name="dbt_platform" /> as your platform, you've unlocked the power of streamlining collaboration, enhancing workflow efficiency, and leveraging powerful [features](/docs/platform/about-platform/dbt-platform-features) for analytics engineering teams. Here are some additional features you can use to unlock the full potential of the <Constant name="dbt_platform" />:

- **Audit logs:** Use [audit logs](/docs/platform/manage-access/audit-log) to review actions performed by people in your organization. Audit logs contain audited user and system events in real time. You can even [export](/docs/platform/manage-access/audit-log#exporting-logs) *all* the activity (beyond the 90 days you can view in the <Constant name="dbt_platform" />). <Lifecycle status="managed,managed_plus" />
- **<Constant name="dbt_platform" /> APIs:** Use the <Constant name="dbt_platform" />'s robust [APIs](/docs/dbt-apis/overview) to create, read, update, and delete (CRUD) projects/jobs/environments project. The [<Constant name="dbt_platform" /> Administrative API](/docs/dbt-apis/admin-api) and [Terraform provider](https://registry.terraform.io/providers/dbt-labs/dbtcloud/latest/docs/resources/job) facilitate programmatic access and configuration storage. While the [Discovery API](/docs/dbt-apis/discovery-api) offers extensive metadata querying capabilities, such as job data, model configurations, usage, and overall project health. <Lifecycle status="self_service,managed" />
- **<Constant name="catalog" />**: Use [<Constant name="catalog" />](/docs/explore/explore-projects) to view your project's [resources](/docs/build/projects) (such as models, tests, and metrics) and their [lineage](https://docs.getdbt.com/terms/data-lineage) to gain a better understanding of its latest production state. (Once you have a successful job in a Production environment). <Lifecycle status="self_service,managed" />
- **dbt Semantic Layer:** The [dbt Semantic Layer](/docs/use-dbt-semantic-layer/dbt-sl) allows you to define universal metrics on top of your models that can then be queried in your [business intelligence (BI) tool](/docs/platform-integrations/avail-sl-integrations). This means no more inconsistent metrics — there's now a centralized way to define these metrics and create visibility in every component of the data flow. <Lifecycle status="self_service,managed" />
- **dbt Mesh:** Use [dbt Mesh](/best-practices/how-we-mesh/mesh-1-intro) to share data models across organizations, enabling data teams to collaborate on shared data models and leverage the work of other teams. <Lifecycle status="managed,managed_plus" />

### Additional help

- **dbt Learn courses**: Access our free [Learn <Constant name="dbt" />](https://learn.getdbt.com) video courses for on-demand training.
- **dbt Community:** Join the [dbt Community](https://community.getdbt.com/) to connect with other dbt users, ask questions, and share best practices.
- **dbt Support team:** Our [dbt Support team](/docs/dbt-support) is always available to help you troubleshoot your <Constant name="dbt" /> issues. Create a support ticket in the <Constant name="dbt_platform" /> and we'll be happy to help!
- **Account management** Enterprise accounts have an account management team available to help troubleshoot solutions and account management assistance. [Book a demo](https://www.getdbt.com/contact) to learn more. <Lifecycle status="managed,managed_plus" />

## Summary

This guide should now have given you some insight and equipped you with a framework for moving from self-hosted dbt to the <Constant name="dbt_platform" />. This guide has covered the following key areas:

- **Considerations:** Understanding the foundational steps required for a successful migration, including evaluating your current setup and identifying key considerations unique to your team's structure and workflow needs.

- **Plan you move**: Highlighting the importance of workflow redesign, role-specific responsibilities, and the adoption of new processes to harness the <Constant name="dbt_platform" />'s collaborative and efficient environment.

- **Move to the <Constant name="dbt_platform" />**: Linking to [the guide](/guides/dbt-migration-1?step=1) that outlines technical steps required to transition your <Constant name="dbt" /> project to the <Constant name="dbt_platform" />, including setting up your account, data platform, and <Constant name="git" /> repository.

- **Test and validate**: Emphasizing technical transitions, including testing and validating your dbt projects within the <Constant name="dbt_platform" /> ecosystem to ensure data integrity and performance.

- **Transition and training**: Share useful transition, training, and onboarding information for your team. Fully leverage the <Constant name="dbt_platform" />'s capabilities, from development tools (<Constant name="dbt_platform" /> CLI and <Constant name="studio_ide" />) to advanced features such as <Constant name="catalog" />, the <Constant name="semantic_layer" />, and <Constant name="mesh" />.

## What's next?

<ConfettiTrigger>


Congratulations on finishing this guide, we hope it's given you insight into the considerations you need to take to best plan your move to the <Constant name="dbt_platform" />.

For the next steps, you can continue exploring our 3-part-guide series on moving from self-hosted dbt to the <Constant name="dbt_platform" />:

<CoreMigrationTable/>

### Related content
- [Learn <Constant name="dbt" />](https://learn.getdbt.com) courses
- Book [expert-led demos](https://www.getdbt.com/resources/dbt-cloud-demos-with-experts) and insights
- Work with the [dbt Labs' Professional Services](https://www.getdbt.com/dbt-labs/services) team to support your data organization and migration.
- [How the <Constant name="dbt_platform" /> compares with self-hosted dbt](https://www.getdbt.com/product/dbt-core-vs-dbt-cloud) for a detailed comparison of self-hosted dbt and the <Constant name="dbt_platform" />.
- Subscribe to the [<Constant name="dbt_platform" /> RSS alerts](https://status.getdbt.com/)

</ConfettiTrigger>
