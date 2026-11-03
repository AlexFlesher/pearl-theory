# Sprint 1 — Section 3 test cases

Write and review these test cases before considering the corresponding feature complete.

| ID | Test | Expected result |
|---|---|---|
| 1 | Open `/` | Portal Hub loads with four required interface buttons. |
| 2 | Open `/customer` while database is online | Customer Kiosk loads menu items from PostgreSQL. |
| 3 | Compare `/customer` with currently available `MenuItem` rows | Only rows with `availabilityStatus = TRUE` appear. |
| 4 | Click a category filter | Only drinks in the selected category appear. |
| 5 | Search for part of a drink name | Matching drinks remain visible; clear the search to show the category again. |
| 6 | Search for a name that does not exist | An empty-results message appears. |
| 7 | Allow location access and weather API succeeds | Weather recommendation shows the temperature and appropriate drink category. |
| 8 | Deny location permission | A readable error appears; browsing drinks still works. |
| 9 | Weather API fails | A readable error appears; browsing drinks still works. |
| 10 | Open `/menu` | Menu page shows drink name, category, and price, not raw database object values. |
| 11 | Open `/manager`, `/cashier`, `/kitchen` | Each previously created placeholder still loads. |
| 12 | Inspect navigation on `/customer` | Customer page contains no direct links to Manager, Cashier, or Kitchen. |
| 13 | Stop database connection and open `/customer` | Server responds with an error; it does not falsely display sample data. |

**Current scope:** This section implements browsing/filtering menu items and the weather-based recommendation. It does **not** yet implement cart checkout, payment, order creation, inventory deductions, or kitchen synchronization. Those require an integrated database-backed ordering workflow and must be completed in a later sprint unless listed in the team's Sprint 1 backlog.
