---
title: "Unit testing versioned SQL models"
sidebar_label: "Versions"
---

If your model has multiple versions, a unit test runs on _all_ versions by default. Set `versions.include` or `versions.exclude` on the unit test to choose which versions it runs on. The following examples are alternatives; use only one for a given test and add its `given` and `expect` blocks.

### Run on all versions

<File name='models/schema.yml'>

```yaml
unit_tests:
  - name: test_is_valid_email_address
    model: my_model
```

</File>

### Run only on version 2

<File name='models/schema.yml'>

```yaml
unit_tests:
  - name: test_is_valid_email_address
    model: my_model
    versions:
      include:
        - 2
```

</File>

### Run on every version except version 1

<File name='models/schema.yml'>

```yaml
unit_tests:
  - name: test_is_valid_email_address
    model: my_model
    versions:
      exclude:
        - 1
```

</File>
