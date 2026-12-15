---
title: "Managing KMS encryption"
id: "bigquery-kms-encryption"
description: "Set a customer-managed encryption key on BigQuery tables."
sidebar_label: "KMS encryption"
tags: ['BigQuery', 'dbt v2', 'dbt v1']
---

<span id="managing-kms-encryption"></span>

Use a [customer-managed encryption key](https://cloud.google.com/bigquery/docs/customer-managed-encryption) when a BigQuery table should be encrypted with a key you manage. Set `kms_key_name` on the model, or on a group of models in `dbt_project.yml`.

### Using KMS encryption

The following example sets the `kms_key_name` for all of the models in the `encrypted/` directory of your dbt project.

<File name='dbt_project.yml'>

```yaml

name: my_project
version: 1.0.0

...

models:
  my_project:
    encrypted:
      +kms_key_name: 'projects/PROJECT_ID/locations/global/keyRings/test/cryptoKeys/quickstart'
```

</File>
