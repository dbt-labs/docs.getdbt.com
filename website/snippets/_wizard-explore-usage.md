To ask a question of your production data:

1. Open <Constant name="wizard" /> and set the **Agent mode** button (bottom-left) to **Explore only** if needed.
2. Type your question and press **Enter**. Make sure you're specific and include the time period, grouping, and filter you care about:
    - `what was total revenue in Q2 2026, by month?`
    - `how many new customers signed up in July?`
    - `which regions grew fastest this year?`
3. <Constant name="wizard" /> summarizes what it did, then shows the result. Switch between **Chart**, **Table**, and **SQL** to see the data your way. The **SQL** view shows the query or governed metric behind the answer, which you can copy but not edit.
4. Keep going by asking a follow-up in the same conversation. For example, `now break that out by region` works after your first question.

Explore mode uses dbt-<Term id="managed" /> <Term id="inference"/>, so questions draw from your account's <Constant name="wizard" /> [consumption pool](/docs/dbt-ai/wizard-billing-faqs) like any other <Constant name="wizard" /> usage. 
