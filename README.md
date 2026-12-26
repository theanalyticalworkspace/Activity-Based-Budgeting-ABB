# Activity-Based-Budgeting-ABB
Automated Activity-Based Budgeting (ABB) web platform for linking operational cost drivers and activities to financial planning, unit economics, what-if scenario modeling, real-time audit reconciliation, and executive reporting.
# Activity-Based Budgeting (ABB) Platform

An automated, interactive **Activity-Based Budgeting (ABB)** web application designed for mid-to-large enterprises and financial planners. Unlike traditional incremental budgeting, this platform connects operational activities and cost drivers directly to financial planning, product unit economics, and executive decision-making.

---

## Key Features

### 1. Driver-Based Financial Modeling
* **Operational Cost Drivers:** Define custom drivers (e.g., orders, support tickets, compute hours) and map them to business units and cost centers.
* **Activity Cost Pools & Rates:** Automatically calculate historical and forecasted cost driver rates (`Cost Pool ÷ Driver Volume`) while isolating **Volume Effects** from **Rate/Inflation Effects**.
* **Direct & Non-Activity Costs:** Manage product-level selling prices, direct costs (with per-product overrides), and fixed/facility-sustaining overheads.

### 2. True Product Unit Economics
* **Driver Consumption Matrix:** Allocate forecasted activity volumes across products or cost objects with real-time zero-difference reconciliation checks (`Sum - Forecast = 0`).
* **ABB vs. Uniform Overhead Comparison:** Automatically expose hidden cross-subsidization and underpricing risks by comparing true activity-based unit costs against traditional uniform overhead allocation.

### 3. Isolated What-If Scenario Modeling
* Create unlimited, isolated copies of your budget to simulate changes in activity volumes, rate inflation, product demand, selling prices, or fixed costs.
* View side-by-side financial comparisons and unit-cost impacts before deciding whether to apply a scenario to the master budget.

### 4. Built-in Audit & Reconciliation Engine
* **Zero-Silent-Fallback Governance:** Missing inputs are explicitly flagged rather than silently replaced with zeros.
* **Automated Reconciliation Checks:** Continuously verifies that `Gross Profit - OpEx = Operating Profit`, allocated activity costs match total activity cost pools, and `Volume Effect + Rate Effect = Total Variance`.

### 5. Executive Dashboard & Exports
* Interactive KPI cards, variance bridges, driver breakdowns, and automated **Management Insights** highlighting cost concentrations and margin risks.
* Export audit-ready reports to **Excel**, **PDF**, **CSV**, or save/restore full project states via **JSON**.

---

## Workflow Architecture

1. **A. Business Background:** Document company context, scale, and budgeting objectives.
2. **Currency & Periods:** Configure base currency, display units, and historical-to-budget comparison periods (e.g., `FY2025 → FY2026`).
3. **Drivers & Structure:** Define operational cost drivers, departments, activity categories, and custom analytical dimensions.
4. **B. Initial Financial Information:** Set up sales plans (`B1`), fixed overheads (`B1b`), activity cost pools (`B2`), and product driver consumption (`B3`).
5. **C. Step-by-Step Preparation:** Inspect transparent formulas for rate calculations, volume/rate variance splits, and product costing.
6. **D. Final Budget:** Review the consolidated budgeted income statement with per-unit metrics.
7. **Executive Dashboard & Scenarios:** Analyze visual breakdowns, test what-if assumptions, verify audit checks, and export reports.

---
## Getting Started

1. Clone the repository:
   ```bash
   git clone https://github.com
   cd Activity-Based-Budgeting-ABB

   npm install

   npm run dev


