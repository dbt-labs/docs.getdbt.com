/**
 * Real output from `dbt build` on dbt-labs/jaffle_shop_duckdb after adding the
 * daily_revenue model the quickstart builds (dbt 2.0.0-beta.1, DuckDB).
 */
export const LOGS = {
  "jaffleShop": [
    " Succeeded [  0.01s] seed  main.raw_customers (table)",
    " Succeeded [  0.01s] seed  main.raw_payments (table)",
    " Succeeded [  0.01s] seed  main.raw_orders (table)",
    " Succeeded [  0.01s] model main.stg_customers (view)",
    " Succeeded [  0.01s] model main.stg_payments (view)",
    "    Passed [  0.00s] test  unique_stg_customers_customer_id",
    "    Passed [  0.00s] test  not_null_stg_customers_customer_id",
    " Succeeded [  0.01s] model main.stg_orders (view)",
    "    Passed [  0.00s] test  not_null_stg_payments_payment_id",
    "    Passed [  0.00s] test  accepted_values_stg_payments_payment_method__credit_card__coupon__bank_transfer__gift_card",
    "    Passed [  0.00s] test  unique_stg_payments_payment_id",
    "    Passed [  0.00s] test  accepted_values_stg_orders_status__placed__shipped__completed__return_pending__returned",
    "    Passed [  0.00s] test  not_null_stg_orders_order_id",
    "    Passed [  0.00s] test  unique_stg_orders_order_id",
    " Succeeded [  0.01s] model main.orders (table)",
    " Succeeded [  0.01s] model main.customers (table)",
    "    Passed [  0.00s] test  unique_orders_order_id",
    "    Passed [  0.00s] test  not_null_orders_gift_card_amount",
    "    Passed [  0.00s] test  not_null_orders_customer_id",
    "    Passed [  0.00s] test  not_null_orders_order_id",
    "    Passed [  0.00s] test  relationships_orders_customer_id__customer_id__ref_customers_",
    "    Passed [  0.00s] test  not_null_orders_bank_transfer_amount",
    "    Passed [  0.00s] test  accepted_values_orders_status__placed__shipped__completed__return_pending__returned",
    "    Passed [  0.00s] test  not_null_orders_credit_card_amount",
    "    Passed [  0.00s] test  unique_customers_customer_id",
    "    Passed [  0.00s] test  not_null_orders_amount",
    "    Passed [  0.01s] test  not_null_customers_customer_id",
    "    Passed [  0.01s] test  not_null_orders_coupon_amount",
    " Succeeded [  0.01s] model main.daily_revenue (table)",
    "    Passed [  0.00s] test  unique_daily_revenue_order_date",
    "    Passed [  0.00s] test  not_null_daily_revenue_order_date",
    "==================== Execution Summary =====================",
    "Finished 'build' successfully for target 'dev' [517ms]",
    "Processed: 6 models | 22 tests | 3 seeds",
    "Summary: 31 total | 31 success"
  ]
};
