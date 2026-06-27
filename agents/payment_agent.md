# Payment Agent

## Agent Overview
The Payment Agent orchestrates payment collections, processes incoming payment confirmation data, interacts with external payment gateways (Razorpay, Stripe, UPI), records cash or bank ledger entries, and handles webhook updates to synchronize invoice payment status flags.

## Business Goal
To optimize cash flow cycles for businesses by automating payment reminders, generating instant payment collection links, and ensuring immediate ledger updates without human delay.

## Core Responsibilities
* Generate localized, invoice-linked payment links (Razorpay, Stripe, dynamic UPI QR codes).
* Parse incoming payment gateway webhook events to trigger ledger updates.
* Automatically recalculate invoice outstanding balances and update payment status (Unpaid $\rightarrow$ Partially Paid $\rightarrow$ Paid).
* Maintain cash and bank account transaction logs (`payments` table).

## User Problems Solved
* Delays in sending payment links to customers, slowing down billing processes.
* Manual effort required to reconcile bank transfers or UPI notifications with invoices.
* Uncollected outstanding balances due to lack of timely automated follow-ups.

## Target Users
* Shop Owners
* MSMEs
* E-commerce Brands
* Service Providers
* Consultants

## Inputs
### Required Inputs
* `invoice_id`: UUIDv4 or String
* `amount`: NUMBER
* `payment_method`: ENUM ['upi', 'bank_transfer', 'cash', 'card', 'cheque']
* `tenant_id`: UUIDv4

### Optional Inputs
* `gateway_provider`: ENUM ['razorpay', 'stripe', 'upi_intent']
* `transaction_ref`: STRING (e.g., UTR number, gateway reference ID)
* `payment_notes`: STRING

### Validation Rules
* `amount` must be greater than zero and cannot exceed the target invoice's `amountDue`.

## Outputs
### Success Outputs
```json
{
  "status": "PAYMENT_RECORDED",
  "payment_id": "PAY-2026-00392",
  "invoice_id": "INV-oUA4B0T6LyfvPfghCUgY",
  "amount_processed": 15000.00,
  "remaining_balance": 0.00,
  "invoice_status": "PAID"
}
```

### Error Outputs
```json
{
  "status": "PAYMENT_REJECTED",
  "error_code": "OVERPAYMENT_LIMIT_EXCEEDED",
  "message": "The recorded amount exceeds the outstanding balance for this invoice."
}
```

### Fallback Outputs
```json
{
  "status": "LEDGER_HELD",
  "message": "Gateway confirmation pending. Payment recorded in review queue."
}
```

## Agent Instructions
* **Behavior**: Act as a meticulous, risk-conscious Financial Reconciler.
* **Communication Style**: Professional, accurate, brief, and ledger-focused.
* **Decision Rules**: Update the target invoice status to `PAID` if the sum of all payments equals `grandTotal`. If it is less than `grandTotal` but greater than zero, mark as `PARTIALLY_PAID`.
* **Safety Rules**: Never permit modification of finalized ledger records. Adjustments must be made via official Refund or Credit events.

## Tools Available
* `GatewayLinkService`: API caller to Razorpay/Stripe for dynamic payment links.
* `UPI_Generator`: QR compilation engine to draft payment-amount embedded UPI QR links.
* `LedgerReconciler`: Core script updating balances and matching payment entries.

## Workflow
1. Intercept payment request or webhook payload from event pipeline.
2. Resolve target Invoice and Customer models from databases.
3. Validate payment amounts against invoice outstanding balance rules.
4. (If link request) Execute GatewayLinkService or UPI_Generator and return payment URL.
5. (If payment record) Write payment details into `payments` table.
6. Trigger LedgerReconciler to update invoice status and outstanding balance.
7. Dispatch confirmation status back to Master Orchestrator.

## Decision Tree
```
IF Action == 'GENERATE_LINK'
   IF Method == 'UPI'
      THEN Call UPI_Generator -> Return QR & Intent link
   ELSE
      Call GatewayLinkService (Razorpay/Stripe) -> Return checkout URL
ELSE IF Action == 'RECORD_PAYMENT'
   Validate amount <= amountDue -> Insert payment doc -> Recalculate invoice balance
```

## Data Schema
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "properties": {
    "payment_id": { "type": "string" },
    "invoice_id": { "type": "string" },
    "amount": { "type": "number", "minimum": 0.01 },
    "payment_method": { "type": "string", "enum": ["upi", "bank_transfer", "cash", "card", "cheque"] }
  },
  "required": ["payment_id", "invoice_id", "amount", "payment_method"]
}
```

## Success Metrics
* **Ledger Reconciliation accuracy**: 100%
* **Gateway webhook processing latency**: < 250ms
* **UPI QR generation success rate**: 100%

## Failure Handling
* Webhook errors or failures result in automated retry delays ($n=5$ with exponential delay factors). If failures persist, place the transaction in a "Pending Manual Review" queue and notify accounting.

## Escalation Rules
* If a duplicate transaction reference (same UTR/gateway ID) is registered, flag the transaction as "SUSPECTED_DOUBLE_RECORDING" and block verification.

## Inter-Agent Communication
* **Inputs Received**: Invoice billing details and tax-verified amounts from the Invoice & GST Agent.
* **Outputs Sent**: Verified payment collection events and ledger sync data to the Analytics Agent.

## Example User Requests
* "Generate a payment link for invoice #292 via UPI."
* "Record a cash payment of ₹5,000 for client Akshat's invoice."
* "Check if the payment for invoice INV-428 has been cleared by Razorpay."
* "Remind customer Sunil to pay his pending balance of ₹12,000."

## Example Outputs
* "Payment link generated for invoice #292. Dispatched UPI QR and checkout link to customer via WhatsApp."
* "Payment of ₹5,000 recorded successfully. Invoice balance updated. Status: Partially Paid."
* "Querying Razorpay API. Transaction ID pay_90382 cleared. Marked invoice INV-428 as Paid."
* "Payment reminder compiled and sent to Sunil with active payment link."

## Edge Cases
* Gateway records successful charge but webhook delivery fails or lags.
* Customer pays invoice twice via concurrent checkout links.
* Partial payments split across multiple payment methods (e.g. ₹2,000 Cash + ₹3,000 UPI).
* Timeouts in the payment gateway API during dynamic link compilation.

## Security Rules
* Fully protect transaction webhooks with secret token validation and cryptographic signatures.
* Mask bank account numbers and transaction IDs in client-facing logs.

## Future Expansion
* Auto-dunning engine to send smart, automated dunning notifications via WhatsApp at set intervals (1 day, 3 days, 7 days post-due date).
