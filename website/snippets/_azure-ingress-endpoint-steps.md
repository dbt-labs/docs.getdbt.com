## Create the private endpoint

### Step 1: Create the endpoint

1. In the Azure portal, go to **Private endpoints** and select **Create**.
2. On the **Basics** tab, choose your **Subscription** and **Resource group**, enter a **Name** and **Network Interface Name**, and select a **Region**. The endpoint must be in the same region as your virtual network.

<Lightbox src="/img/docs/dbt-platform/azure-ingress-privatelink/create-endpoint-basics.png" title="Create a private endpoint, Basics tab with name, network interface name and region"/>

3. On the **Resource** tab, set **Connection method** to **Connect to an Azure resource by resource ID or alias**.
4. In **Resource ID or alias**, paste the value <Constant name="dbt" /> provided.
5. In **Request message**, enter a short message that helps <Constant name="dbt" /> identify your request, such as your company name.

<Lightbox src="/img/docs/dbt-platform/azure-ingress-privatelink/create-endpoint-resource.png" title="Resource tab with connection method set to resource ID or alias and the service alias entered"/>

6. On the **Virtual Network** tab, select the **Virtual network** and **Subnet** for the endpoint. Dynamic IP allocation is fine.

<Lightbox src="/img/docs/dbt-platform/azure-ingress-privatelink/create-endpoint-vnet.png" title="Virtual Network tab with the virtual network and subnet selected"/>

7. On the **DNS** tab, leave **Integrate with private DNS zone** set to **No**. The portal doesn't offer integration when you connect by resource ID or alias, so you create your own zone in [Step 4](#step-4-create-the-private-dns-zone).
8. Select **Review + create**, then **Create**.

### Step 2: Confirm the connection is approved

Because <Constant name="dbt" /> allows your subscription in advance, the connection is approved automatically and the endpoint's **Connection status** shows **Approved**. If it stays **Pending**, tell your account team.

<Lightbox src="/img/docs/dbt-platform/azure-ingress-privatelink/endpoint-approved.png" title="Private endpoint overview with connection status Approved"/>

### Step 3: Find the endpoint's private IP address

1. Open the endpoint and select the **Network interface** link.
2. Note the **Private IPv4 address**. The record you add in [Step 5](#step-5-add-a-wildcard-record) points to this address.

<Lightbox src="/img/docs/dbt-platform/azure-ingress-privatelink/endpoint-private-ip.png" title="Network interface overview showing the private IPv4 address of the endpoint"/>
