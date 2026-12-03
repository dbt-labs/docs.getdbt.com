---
title: "Azure Private Link for single-tenant ingress (private-only)"
id: azure-ingress-private-only
description: "Configure inbound Azure Private Link for a private-only single-tenant dbt platform instance, which has no public endpoint."
sidebar_label: "Ingress (private-only)"
availability:
  surface: platform
  access: paid_plan
  minPlan: enterprise_plus
---

import SetUpPages from '/snippets/_available-tiers-enterprise-plus.md';
import EndpointSteps from '/snippets/_azure-ingress-endpoint-steps.md';

# Configuring Azure Private Link for private-only single-tenant ingress <Lifecycle status="beta"/>

<SetUpPages features={'/snippets/_available-tiers-enterprise-plus.md'}/>

A private-only single-tenant <Constant name="dbt_platform" /> instance has no public endpoint. Your services reach it only over Azure Private Link, using an access URL that doesn't resolve on the public internet. Because nothing resolves publicly, every user, browser and integration that needs <Constant name="dbt" /> must run in, or have DNS and network access to, a virtual network linked to your private DNS zone. You create a private endpoint in your Azure subscription that connects to the Private Link service <Constant name="dbt" /> publishes in front of your instance, then point your access URL at that endpoint with a private DNS zone.

:::info Before you start
This guide is for **private-only** instances. Your access URL contains `.private.` (for example, `<account_prefix>.<routing_label>.private.dbt.com`). If your access URL is `<account_prefix>.<instance_label>.dbt.com`, your instance is dual-ingress: use [Azure Private Link for single-tenant ingress](/docs/platform/secure/private-connectivity/azure/azure-ingress) instead.

Ingress Private Link is available only for single-tenant deployments, and dbt Labs provisions it for your instance. Multi-tenant ingress isn't currently supported (refer to the [Azure private connectivity matrix](/docs/platform/secure/private-connectivity/azure/azure-overview)). To scope it and receive your Private Link service details, contact your **dbt Labs account team or Solutions Architect**. If you don't have a single-tenant deployment yet, [contact our sales team](mailto:sales@getdbt.com).
:::

## Roles

This guide uses two roles, matching the Azure Private Link model:

- **Provider** (dbt Labs): Hosts the Private Link service in front of your single-tenant instance and approves your connection request.
- **Customer** (you): Creates the private endpoint and the private DNS zone in your own Azure subscription.

## Access URL naming convention

Private-only access URLs have the form `<account_prefix>.<routing_label>.private.dbt.com`, where `<account_prefix>` identifies your account and `<routing_label>` identifies your single-tenant instance. <Constant name="dbt" /> gives you both values. The name doesn't resolve outside the virtual networks that have your private DNS zone: public DNS returns no answer for it.

Product subdomains sit to the left of the routing label, so each account has three hostnames:

<SimpleTable>

| Hostname | Used for |
|----------|----------|
| `<account_prefix>.<routing_label>.private.dbt.com` | The <Constant name="dbt_platform" /> application and APIs |
| `<account_prefix>.metadata.<routing_label>.private.dbt.com` | The Discovery (metadata) API |
| `<account_prefix>.semantic-layer.<routing_label>.private.dbt.com` | The <Constant name="semantic_layer" /> |

</SimpleTable>

The same names without the `private` label (for example, `<account_prefix>.<routing_label>.dbt.com`) aren't served on a private-only instance.

Unlike some Private Link services, Azure doesn't create DNS records for a custom domain automatically. You create a private DNS zone named `<routing_label>.private.dbt.com` and add a wildcard record that covers every hostname (see [Step 4](#step-4-create-the-private-dns-zone) and [Step 5](#step-5-add-a-wildcard-record)).

## Prerequisites

- A single-tenant <Constant name="dbt_platform" /> instance with ingress Private Link enabled by dbt Labs.
- The **Private Link service resource ID or alias** for your instance, from dbt Labs (for example, `<service_name>.<guid>.<region>.azure.privatelinkservice`).
- Your **access URL** (`<account_prefix>.<routing_label>.private.dbt.com`).
- The **Azure subscription ID** where you create the private endpoint. Share it with your dbt Labs account team before you start.
- An Azure virtual network and subnet where workloads that call <Constant name="dbt" /> run (or that your on-premises network can reach).
- Permissions in your subscription to create private endpoints, private DNS zones, virtual network links, and DNS records.

dbt Labs must allow your subscription before you can create the endpoint. If it isn't allowed yet, Azure rejects the request and says the Private Link service doesn't exist or isn't visible. Once it's allowed, connection requests from your subscription are approved automatically.

<EndpointSteps />

## Configure private DNS

### Step 4: Create the private DNS zone

1. In the Azure portal, go to **Private DNS zones** and select **Create**.
2. Enter `<routing_label>.private.dbt.com` as the zone **Name**, using the routing label <Constant name="dbt" /> gave you. Keep the `private` label and don't include the account prefix.
3. After the zone is created, open it and go to **DNS Management → Virtual Network Links**.
4. Select **Add**, choose the virtual network that contains your endpoint and workloads, and leave **Enable auto registration** cleared.

<Lightbox src="/img/docs/dbt-platform/azure-ingress-privatelink/zone-private-vnet-link.png" title="Virtual Network Links page showing a completed link to the virtual network"/>

Link every virtual network whose workloads need to reach <Constant name="dbt" /> privately.

### Step 5: Add a wildcard record

In the zone, go to **DNS Management → Recordsets** and add one **A** record that points to the private IP address from [Step 3](#step-3-find-the-endpoints-private-ip-address):

<SimpleTable>

| Name | Type | Value |
|------|------|-------|
| `*` | A | Endpoint private IP |

</SimpleTable>

<Lightbox src="/img/docs/dbt-platform/azure-ingress-privatelink/zone-private-recordsets-wildcard.png" title="Recordsets page of the private DNS zone with a single wildcard A record pointing to the endpoint's private IP address"/>

The wildcard covers every hostname under `<routing_label>.private.dbt.com`, so it resolves the application, the Discovery (metadata) API and the <Constant name="semantic_layer"/> for every account prefix.

:::info Each routing label is unique
This approach relies on `<routing_label>` being unique to each single-tenant instance. If you have more than one instance, create a separate private zone for each routing label.
:::

:::warning Avoid mixing explicit records with the wildcard
A private DNS zone takes over resolution for its whole name inside the linked virtual network, so every name in the zone must resolve from the zone itself. An explicit record can stop the wildcard from matching names beneath it (for example, a record named `<account_prefix>.metadata` stops `*` from matching other `*.metadata` hostnames). Use the single wildcard record unless dbt Labs advises otherwise.
:::

### Step 6: (Optional) Configure DNS for on-premises access

Workloads inside a linked virtual network resolve the access URL automatically. Clients connecting from **on-premises** networks over **VPN** or **ExpressRoute** need additional DNS configuration so they resolve the access URL to the endpoint's private IP address.

To forward DNS queries from your on-premises network into Azure, refer to the Azure documentation on [Azure DNS Private Resolver](https://learn.microsoft.com/azure/dns/dns-private-resolver-overview). Link the private DNS zone to the virtual network that hosts the resolver's inbound endpoint.

If all your users access the instance from inside linked virtual networks, you can skip this step.

## Validate connectivity

Run these checks from a machine inside a linked virtual network. The access URL doesn't resolve anywhere else, so the checks fail from outside. Confirm that:

1. Your access URL resolves to the endpoint's _private_ IP address, not a public address.

   ```shell
   nslookup <account_prefix>.<routing_label>.private.dbt.com
   ```

2. The TLS handshake succeeds and the certificate verifies for your access URL.

   ```shell
   openssl s_client -connect <account_prefix>.<routing_label>.private.dbt.com:443 \
     -servername <account_prefix>.<routing_label>.private.dbt.com \
     -verify_hostname <account_prefix>.<routing_label>.private.dbt.com </dev/null | grep "Verify return code"
   ```

   A healthy handshake prints `Verify return code: 0 (ok)`.

3. The metadata and <Constant name="semantic_layer" /> hostnames resolve to the same private IP address.

   ```shell
   nslookup <account_prefix>.metadata.<routing_label>.private.dbt.com
   nslookup <account_prefix>.semantic-layer.<routing_label>.private.dbt.com
   ```

:::warning Clients must send the correct TLS SNI
The endpoint selects its certificate by TLS **Server Name Indication (SNI)**. Clients must send your access URL as the SNI. Some Private Link clients and libraries don't set SNI by default; without it, the endpoint returns a default certificate that doesn't match your access URL and the handshake fails.
:::
