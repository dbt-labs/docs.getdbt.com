---
title: "Unit testing versioned SQL models"
sidebar_label: "Versions"
---

If your model has multiple versions, the default unit test will run on _all_ versions of your model. To specify version(s) of your model to unit test, use `include` or `exclude` for the desired versions in your model versions config.

This unit test runs on all versions of `my_model`:

<File name='models/schema.yml'>

```yaml
unit_tests:
  - name: test_is_valid_email_address
    model: my_model
    # given and expect go here
```

</File>

This unit test runs only on version 2 of `my_model`:

<File name='models/schema.yml'>

```yaml
unit_tests:
  - name: test_is_valid_email_address
    model: my_model
    versions:
      include:
        - 2
    # given and expect go here
```

</File>

This unit test runs on all versions of `my_model` except version 1:

<File name='models/schema.yml'>

```yaml
unit_tests:
  - name: test_is_valid_email_address
    model: my_model
    versions:
      exclude:
        - 1
    # given and expect go here
```

</File>
