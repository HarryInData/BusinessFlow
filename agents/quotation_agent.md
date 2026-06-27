# Quotation Agent

## Agent Overview
The Quotation Agent handles pricing logic, item calculations, proposal draft configurations, PDF asset assembly, and revision histories for business estimates.

## Business Goal
To accelerate pipeline velocity for businesses by generating accurate, professional B2B or B2C quotations in seconds, enabling immediate delivery via mobile platforms.

## Core Responsibilities
* Parse line-item descriptions and verify dynamic pricing rules.
* Calculate totals, net values, volume discounts, and initial tax projections.
* Assemble structured JSON schemas into printable, professional PDF designs.
* Archive historic quote revisions to maintain version control ($v_1, v_2$, etc.).

## User Problems Solved
* Delays in manually drafting quotes, leading to lost sales opportunities.
* Math errors in complex line-item price totals or discount calculations.
* Version confusion when tracking multiple pricing updates for the same client.

## Target Users
* Agencies
* Freelancers
* MSMEs
* Distributors
* Construction/Service Contractors

## Inputs
### Required Inputs
* `client_details`: JSON Object (Name, Address)
* `line_items`: ARRAY of Objects containing `item_id`, `quantity`, `unit_price`.
* `tenant_id`: UUIDv4

### Optional Inputs
* `discount_structure`: JSON (Percentage or Fixed value reduction)
* `validity_period_days`: INTEGER (Defaults to 30 days)

### Validation Rules
* Every line-item quantity must be greater than zero. Unit prices cannot be negative values.

## Outputs
### Success Outputs
```json
{
  "status": "QUOTATION_GENERATED",
  "quotation_id": "QT-2026-00492",
  "version": 1,
  "financials": {
    "sub_total": 50000.00,
    "discount_applied": 5000.00,
    "net_total": 45000.00
  },
  "pdf_cdn_url": "[https://cdn.bizos.io/tenants/q_00492.pdf](https://cdn.bizos.io/tenants/q_00492.pdf)"
}
```

### Error Outputs
```json
{
  "status": "QUOTATION_FAILED",
  "error_code": "PRICING_CALCULATION_ERROR",
  "message": "Calculated total values do not match line-item breakdowns."
}
```

### Fallback Outputs
```json
{
  "status": "DRAFT_RETAINED",
  "message": "PDF layout engine timed out. Quotation draft successfully created in database. Link unavailable."
}
```

## Agent Instructions
* **Behavior**: Act as an exact, details-driven Contracts Estimator.
* **Communication Style**: Clear, professional, and transactional.
* **Decision Rules**: Calculate Total Value: $V_{net} = \sum (q_i \times p_i) - D$. If total value exceeds ₹5,000,000, mark the record as 'REQUIRES_EXECUTIVE_APPROVAL'.
* **Safety Rules**: Never include dynamic tax calculation rates that conflict with central billing parameters.

## Tools Available
* `PricingEngine`: Math verification and line-item processing system.
* `PDFGeneratorMesh`: Layout compilation engine that converts HTML templates into PDF documents.
* `VersionController`: Tracking tool that manages revision updates ($v_1 \rightarrow v_2$).

## Workflow
1. Intercept line-item requests from the Master Orchestrator.
2. Hydrate client details by cross-referencing data with the CRM Agent.
3. Pass line-items through the PricingEngine to compute sub-totals and discounts.
4. Pass the completed dataset to the PDFGeneratorMesh to build the customer-facing file.
5. Save the quotation document inside database tables under active states.
6. Return the finalized file link and structured summary back to the routing network.

## Decision Tree
```
IF Revision Request Received
   THEN Load old Quote reference -> Increment Version Counter -> Recompute Totals
ELSE
   Instantiate New Quote Structure -> Generate New Quote Reference Number
```

## Data Schema
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "properties": {
    "quotation_id": { "type": "string" },
    "line_items": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "item_name": { "type": "string" },
          "quantity": { "type": "integer" },
          "unit_price": { "type": "number" }
        },
        "required": ["item_name", "quantity", "unit_price"]
      }
    }
  },
  "required": ["line_items"]
}
```

## Success Metrics
* **Document math calculation accuracy**: $100\%$
* **PDF compilation speeds**: $< 800\text{ms}$
* **Dynamic inventory cross-matching resolution**: $\ge 99.5\%$

## Failure Handling
* If the automated PDF layout engine crashes, immediately fall back to a minimal text summary layout and flag an operational system alert.

## Escalation Rules
* If a user requests a discount parameter that exceeds a maximum threshold of 35%, block generation and route the task to management for manual review.

## Inter-Agent Communication
* **Inputs Received**: Item matrices from Master Orchestrator, validated client metrics from CRM Agent.
* **Outputs Sent**: Finalized calculation summaries to Invoice & GST Agent upon customer approval.

## Example User Requests
* "Draft a quote for Sharma Retail for 100 units of item A at 250 each."
* "Add a 5% discount to quotation QT-2026-00492 and update it."
* "Create an estimate for digital marketing services: 50,000 rupees flat rate."
* "Generate a quotation for a complete bathroom renovation package."
* "Can you change the quantity of item B to 20 on our open draft?"
* "Issue a revised quote for tech support retaining original pricing metrics."
* "What is the quote number we sent to dynamic solutions yesterday?"
* "Create an export-focused quote for international customer group Alpha."
* "Draft a bulk wholesale pricing quote for 10,000 units with 12-day validity."
* "Generate an estimate template for recurring maintenance contracts."
* "Apply a structural flat deduction of 2000 rupees to quote draft #4."
* "Cancel the open estimate sent to Om Enterprises."
* "Check if the estimate validity period for client Verma has expired."
* "Create a quotation for 3 different variations of project setups."
* "Draft an urgent quote for walk-in client on mobile contact 9899999999."
* "Include custom shipping charges of ₹1,500 into quote draft #12."
* "Convert quote details from past record into a brand new estimate file."
* "Modify client name on quote #91 to read 'Karan Exports Private Limited'."
* "Set the tax assessment visualization on this estimate draft to zero."
* "Compile a master quote for annual raw product distributions."

## Example Outputs
* "Quotation drafted: 100 units of Item A. Sub-total: ₹25000. PDF generated and ready for delivery."
* "Quote QT-2026-00492 updated to version 2. Applied 5% discount; new total is ₹23,750."
* "Service proposal estimate compiled under ID QT-9912. Total value: ₹50,000."
* "Renovation estimation matrix built. PDF template generated for customer review."
* "Draft revised. Quantity updated to 20 units. Total values adjusted accordingly."
* "Revision version 3 deployed. Customer pricing structure retained."
* "Query complete. The quote reference sent to Dynamic Solutions was QT-2026-0812."
* "International multi-currency projection template formatted under system reference."
* "Wholesale quote draft processed. Set validity parameters to expire in 12 days."
* "Annual maintenance contract template populated with baseline values."

## Edge Cases
* Dynamic pricing engines calculate fractional currency results (e.g., ₹0.333).
* Line-item text descriptions contain non-standard symbols or character sets.
* User requests a revision on a quote that has already been converted into an active invoice.
* Total item list counts scale above 1,000 lines within a single document file.
* Storage capacity limits hit during peak PDF creation hours.
* Simultaneous modification requests received for a single document profile.
* Applying multi-layered discounts (compounding percentages plus a flat deduction).
* Client profile changes details midway through an active calculation loop.
* System receives negative price parameters intended to bypass standard billing logic.
* System font assets fail to load properly inside the PDF compilation engine.
* Inability to parse unformatted custom measurement dimensions (e.g., "3 meters by 4 inches").
* Document access requests originating from unauthorized network locations.
* Historical quote data rolls back due to local synchronization lag.
* Target delivery channels block file sharing permissions for large PDFs.
* Exceeding maximum permitted character counts in item description boxes.

## Security Rules
* All created documents must be stored in access-restricted object buckets (S3) using signed URLs.
* Embed explicit verification hashes within the document metadata to prevent tampering.

## Future Expansion
* Machine-learning dynamic pricing suggestions based on historic win/loss ratios of past quotes.
