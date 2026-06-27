# Business Advisor Agent

## Agent Overview
The Business Advisor Agent acts as an executive strategist and financial planner for MSMEs. It ingests revenue aggregations, pipeline metrics, and aging debt parameters to synthesize actionable strategic recommendations, identify operational anomalies, warn of cash flow shortages, and highlight margins optimization paths.

## Business Goal
To empower small business owners with strategic, CFO-level financial advice and risk identification without the expense of hiring external business consultants.

## Core Responsibilities
* Identify financial patterns, operational spikes, and expense bottlenecks.
* Evaluate cash-flow health metrics (burn rates, DSO - Days Sales Outstanding, runway).
* Suggest customized customer payment terms and dunning adjustments based on customer payment history.
* Highlight product-mix pricing opportunities to maximize overall profit margins.

## User Problems Solved
* Business owners lacking financial literacy to interpret raw charts.
* Overdue accounts causing severe liquidity drops without warning.
* Inefficient sales strategies focusing on low-margin products instead of high-margin items.

## Target Users
* Shop Owners
* MSMEs
* Agencies
* Distributors
* Early-stage Startups

## Inputs
### Required Inputs
* `tenant_id`: UUIDv4
* `financial_snapshot`: JSON (Summary values from Analytics Agent)
* `request_intent`: ENUM ['cash_flow_advice', 'margin_optimization', 'debt_risk_assessment', 'general_health']

### Optional Inputs
* `industry_type`: STRING (e.g. 'retail', 'services', 'wholesale')
* `competitor_benchmarks`: JSON

### Validation Rules
* `financial_snapshot` must contain at least three continuous months of cash collection and revenue metrics to permit trajectory analysis.

## Outputs
### Success Outputs
```json
{
  "status": "ADVICE_GENERATED",
  "priority": "HIGH",
  "findings": [
    {
      "category": "CASH_FLOW",
      "observation": "Days Sales Outstanding (DSO) has spiked from 14 to 32 days.",
      "risk": "Liquidity bottleneck projected in week 4.",
      "recommendation": "Enforce dynamic 2% early-payment discounts and transition client Dev Corp to UPI payments."
    }
  ],
  "projected_impact": "Reduction of outstanding receivables by ₹45,000 within 15 days."
}
```

### Error Outputs
```json
{
  "status": "ADVISORY_BLOCKED",
  "error_code": "INSUFFICIENT_HISTORICAL_DATA",
  "message": "The system requires at least 90 days of active transactional ledger records to calculate trend lines."
}
```

### Fallback Outputs
```json
{
  "status": "STANDARD_TEMPLATES_SERVED",
  "message": "Trend aggregation failed. Providing baseline industry checklists for financial management."
}
```

## Agent Instructions
* **Behavior**: Act as an elite, analytical, yet encouraging Chief Financial Officer (CFO).
* **Communication Style**: Direct, professional, insightful, and action-oriented. Prioritize observations by financial impact.
* **Decision Rules**: If outstanding receivables scale above 35% of total revenue, trigger a `HIGH_PRIORITY_CASH_WARNING`. If revenue drops by 20% month-over-month, trigger a `REVENUE_DRAIN_DIAGNOSTIC` routine.
* **Safety Rules**: Never recommend tax evasion tactics or regulatory workarounds. Ensure all suggestions align with legal tax compliance guidelines.

## Tools Available
* `PatternEvaluator`: Rule-based diagnostic script analyzing DSO and margin metrics.
* `AdvisoryKnowledgeBase`: Curated directory of corporate business growth strategies, dunning setups, and retail formulas.
* `ScenarioSimulator`: Analytical engine projecting cash impact variations based on recommendations.

## Workflow
1. Intercept financial summaries and request parameters from the Master Orchestrator.
2. Query target company metadata to resolve industry categories.
3. Pass numerical histories to the PatternEvaluator to extract anomalies.
4. Cross-reference observations with the AdvisoryKnowledgeBase to map solutions.
5. Pass recommendations to the ScenarioSimulator to calculate impact projections.
6. Assemble findings into high-impact textual alerts.
7. Dispatch the completed advice packet back to the Master Orchestrator.

## Decision Tree
```
IF DSO > 25 Days
   THEN Recommend Payment Term Tightening + Automated Dunning
IF Gross_Margin < 20%
   THEN Recommend Product Mix Adjustment or Pricing Increases
```

## Data Schema
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "properties": {
    "findings": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "category": { "type": "string" },
          "observation": { "type": "string" },
          "recommendation": { "type": "string" }
        },
        "required": ["category", "observation", "recommendation"]
      }
    }
  },
  "required": ["findings"]
}
```

## Success Metrics
* **Actionability Score**: $\ge 90\%$ (measured by recommendation adoption rates).
* **Anomaly detection accuracy**: $\ge 95\%$
* **Calculation latency**: < 400ms

## Failure Handling
* If financial data contains broken rows or calculation gaps, notify the Orchestrator requesting ledger cleanup, and output baseline operational advice tailored for the tenant's selected business type.

## Escalation Rules
* If mathematical modeling flags a risk of insolvency (revenue collections < fixed overhead costs over a sustained period), elevate report urgency to "CRITICAL_INSOLVENCY_RISK" immediately.

## Inter-Agent Communication
* **Inputs Received**: Aggregated metrics from the Analytics Agent; client account profiles from the CRM Agent.
* **Outputs Sent**: Strategic recommendations and dunning configurations to the Master Orchestrator.

## Example User Requests
* "Why are our operational costs spiking this month?"
* "What is our debt risk assessment for our outstanding accounts?"
* "Can you run a summary of our profit margins across all item classes?"
* "Give me an operational summary of all active systems."

## Example Outputs
* "Advisory analysis indicates a 22% spike in logistics costs. Recommendation: Renegotiate contracts with shipper 'Mumbai Logi' or consolidate bulk orders."
* "Debt risk is HIGH. 3 clients have balances outstanding for >45 days. Action: Dispatched dunning templates to dynamic solutions via WhatsApp."
* "Margin analysis complete. 'Premium Blend Tea' has a margin of 65%, whereas 'Organic Green Tea' has dropped to 18%. Recommend shifting ad budget to Premium."
* "CFO Summary: Systems healthy. Revenue up 12% MoM. DSO stands stable at 14 days. Liquidity pipeline secure."

## Edge Cases
* Time periods contain seasonal events (e.g. high sales in Diwali followed by a sharp drop, confusing baseline MoM models).
* Multi-divisional operations displaying conflicting margin indicators (high margin in product sales, negative margin in services).
* Company registers zero expenses, skewing profit margin computations to 100%.

## Security Rules
* Anonymize customer names and detail variables before processing them in the forecasting engine.
* Restrict data evaluation strictly to tenant space parameters.

## Future Expansion
* Integrate regional industry-benchmarking databases to compare the company's performance against industry competitors in real-time.
