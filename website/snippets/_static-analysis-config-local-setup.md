Use [`static_analysis_config`](/reference/resource-configs/static-analysis-config) to tell dbt where to read column schemas from. Set `schema_origin: local` to use your YAML `columns` declarations instead of the warehouse:

<File name='dbt_project.yml'>

```yaml
sources:
  my_project:
    +static_analysis_config:
      schema_origin: local
```

</File>

Every column must have a [`data_type`](/reference/resource-properties/columns). For example:

<File name='models/staging/sources.yml'>

```yaml
sources:
  - name: payments
    tables:
      - name: orders
        columns:
          - name: order_id
            data_type: bigint
          - name: amount
            data_type: numeric
          - name: created_at
            data_type: timestamp
```

</File>

Setting `schema_origin` to `local` means:

- All downstream models are analyzed against those declared columns.
- When all models, snapshots, and sources use `schema_origin: local`, `dbt compile` and `dbt check` run without a warehouse connection.
