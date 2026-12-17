---
title: "Why does a bare datetime2 fail on Microsoft Fabric Data Warehouse?"
description: "A bare datetime2 fails on Fabric Data Warehouse when you store it, because SQL Server treats it as precision 7, and Fabric only allows 0 to 6."
sidebar_label: "Why a bare datetime2 fails on Fabric"
id: fabric-datetime2-precision
---

A bare `datetime2` fails on Microsoft Fabric Data Warehouse when you store it because SQL Server uses a precision value of 7 when a value isn't defined. Precision is the number of digits after the decimal point in the seconds. Precision 7 is a time like `12:30:45.1234567` (100 nanoseconds). Precision 6 is `12:30:45.123456` (microseconds). Fabric has no default, so you must define the precision. You'll typically see an error like this:

```text
An integer precision value between 0 and 6 must be specified.
```

In dbt-fabric versions before v1.9.6, an incremental model or snapshot that adds a new datetime2 column can fail with this error, even when the model uses datetime2(6). Upgrade to v1.9.6 or later. Storing a column as `datetime2(7)` returns the same message. A query that only casts a value, and doesn't store a column, may not fail.

`sysdatetime()` returns `datetime2(7)`, so a stored result from that function has the same problem.

Write `datetime2(6)` on any `datetime2` you store. That is the finest precision Fabric Data Warehouse allows:

```sql
cast(created_at as datetime2(6)) as created_at

cast(sysdatetime() as datetime2(6)) as created_at
```

Do this for any `datetime2` you store: a `cast` whose result is stored, a declared column, or a stored `sysdatetime()` result.

The `dbt-fabric` adapter already uses `datetime2(6)` for timestamp types it generates.

Microsoft's documentation explains:

- [what `datetime2` means](https://learn.microsoft.com/en-us/sql/t-sql/data-types/datetime2-transact-sql?view=fabric)
- [which precisions Fabric Data Warehouse allows](https://learn.microsoft.com/en-us/fabric/data-warehouse/data-types)
- [what `sysdatetime()` returns](https://learn.microsoft.com/en-us/sql/t-sql/functions/sysdatetime-transact-sql?view=fabric)
