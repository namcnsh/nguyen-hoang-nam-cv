# Metric definitions

All figures are calculated from `bank-additional-full.csv`. Filters apply to the row-level source in Python before aggregation. Browser downloads use precomputed aggregate JSON scopes.

| Metric | Definition | Unit / limitation |
|---|---|---|
| Contact records | Number of rows in the selected month/contact scope | One row is a contact record, not a proven unique person |
| Subscriptions | Count of rows where `y = yes` | Term-deposit subscription outcome |
| Subscription rate | Subscriptions ÷ contact records | Null when the selected scope contains no rows |
| Average campaign contacts | Mean of `campaign` within the selected scope | The UCI field records contact attempts during the current campaign |
| Monthly rate | Subscriptions for a month ÷ records for that month | `month` is categorical; no per-row full date/year is present |
| Campaign contact frequency | Rows grouped as 1, 2, 3, 4, 5, or 6+ contacts | The source maximum is 56; 6+ combines 6 through 56 |
| Previous campaign outcome | Rows grouped by `poutcome` | `nonexistent` is the source's category for no prior campaign contact |

The dashboard does not calculate ad cost, impressions, clicks, leads, revenue, CPC, CPM, CTR, or ROAS because those fields are absent. Unknown categorical values are not imputed. The source's 12 identical full-field rows remain in all totals and are disclosed in the quality panel.
