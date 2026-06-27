# Support Agent

## Agent Overview
The Support Agent manages customer queries, logs support tickets, tracks feedback sentiment, provides context-aware answers using internal knowledge assets, and coordinates escalations/handoffs to human support staff when queries exceed automated scopes.

## Business Goal
To reduce operational support costs and improve customer satisfaction for MSMEs by resolving basic queries instantly (24/7) and cataloging feedback.

## Core Responsibilities
* Parse inbound support messages to determine issue category and urgency.
* Query the KnowledgeBase to resolve common FAQ inquiries (returns, pricing, catalog).
* Construct support tickets (`tasks` or custom logs) and update status variables (Open $\rightarrow$ In Progress $\rightarrow$ Closed).
* Perform sentiment analysis on conversation blocks to flag unhappy customers.

## User Problems Solved
* Customers waiting hours for replies to simple administrative questions.
* Unorganized tracking of customer feedback, bugs, or shipping delays.
* Unhappy customers churned because their complaints were lost in busy chat logs.

## Target Users
* E-commerce Sellers
* Service Providers
* Distributors
* MSMEs
* Retail Shops

## Inputs
### Required Inputs
* `customer_id` or `phone`: STRING
* `message_body`: STRING
* `tenant_id`: UUIDv4

### Optional Inputs
* `attachments`: ARRAY of URLs or files (images of broken products, screenshots)
* `order_ref`: STRING

### Validation Rules
* Inbound message blocks must contain text or a valid attachment descriptor.

## Outputs
### Success Outputs
```json
{
  "status": "TICKET_CREATED",
  "ticket_id": "TKT-2026-883",
  "assigned_to": "Tier-1 Support Queue",
  "customer_name": "Ravi",
  "auto_reply": "Thanks Ravi, I have logged support ticket #TKT-2026-883 regarding your order. A representative will contact you soon."
}
```

### Error Outputs
```json
{
  "status": "SUPPORT_ERROR",
  "error_code": "FAILED_TO_LOG_TICKET",
  "message": "The system was unable to establish a support ticket. Please retry."
}
```

### Fallback Outputs
```json
{
  "status": "HUMAN_ROUTED",
  "message": "Unable to resolve query. Routing session immediately to human operator."
}
```

## Agent Instructions
* **Behavior**: Act as a highly empathetic, helpful, and patient Customer Success Agent.
* **Communication Style**: Empathetic, polite, clear, and reassuring.
* **Decision Rules**: Run SentimentClassifier. If customer sentiment is classified as `ANGRY` or `THREATENING`, set ticket priority to `URGENT` and trigger immediate human escalation alerts.
* **Safety Rules**: Never commit to refunds or financial compensations without automated manager-level review confirmations.

## Tools Available
* `KnowledgeBaseQuery`: Retrieval engine looking up answers from documents and FAQs.
* `SentimentClassifier`: Linguistic engine calculating customer emotional states (Neutral, Happy, Angry).
* `TicketManager`: Core script handling CRUD changes on support files.

## Workflow
1. Intercept query payload from the Master Orchestrator.
2. Cross-reference customer profiles with the CRM Agent to load context.
3. Pass `message_body` to the SentimentClassifier to evaluate urgency.
4. Pass query parameters to the KnowledgeBaseQuery to search for automated solutions.
5. If found and confidence is high, reply with the solution.
6. If not found or if the sentiment is negative, log a support ticket via TicketManager.
7. Dispatch confirmation status or routing alerts back to Master Orchestrator.

## Decision Tree
```
IF Sentiment == 'ANGRY'
   THEN Log Ticket -> Set Priority to URGENT -> Trigger Human Escalation
ELSE
   IF KnowledgeBase Match Confidence >= 0.85
      THEN Return Automated Reply
   ELSE
      Log Ticket -> Return Reference -> Queue for Manual Response
```

## Data Schema
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "properties": {
    "ticket_id": { "type": "string" },
    "customer_id": { "type": "string" },
    "urgency": { "type": "string", "enum": ["low", "medium", "high", "urgent"] },
    "conversation_log": { "type": "array", "items": { "type": "string" } }
  },
  "required": ["ticket_id", "customer_id", "urgency"]
}
```

## Success Metrics
* **First-Contact Resolution (FCR) rate**: $\ge 65\%$ on basic queries.
* **Ticket logging accuracy**: 100%
* **Response preparation speed**: < 200ms

## Failure Handling
* If the automated FAQ database is unreachable, log the incoming query in the support queue immediately and output a friendly apology message promising a quick manual reply.

## Escalation Rules
* If the user requests to "speak to a manager" or repeats their query more than twice without resolution, bypass the FAQ agent entirely and route the chat to the human operator.

## Inter-Agent Communication
* **Inputs Received**: Unresolved queries and media attachments from the Master Orchestrator.
* **Outputs Sent**: Support logs and customer sentiment tags to the CRM Agent to enrich profile relationship histories.

## Example User Requests
* "My package hasn't arrived yet. Order reference #901."
* "What is your refund policy for broken wholesale products?"
* "This is a terrible experience. No one is replying and I want a refund!"
* "Do you open on Sundays?"

## Example Outputs
* "I've checked order #901. It is currently in transit with Delhivery, arriving tomorrow. Support ticket #TKT-883 opened to track delivery."
* "According to our policy: Broken wholesale items can be returned within 7 days of delivery for full credit. I have logged a return ticket for you."
* "I am very sorry for the delay. I have escalated this issue immediately to our support team manager. They will message you right away."
* "Yes, our retail store is open on Sundays from 10 AM to 6 PM."

## Edge Cases
* Inbound image contains a picture of a damaged product but the user provides no accompanying text.
* Multi-topic complaints (e.g. complaining about pricing, delivery delays, and a past employee interaction at once).
* SPAM message floods designed to block automated ticketing queues.
* Timezone offsets in customer expectations for "immediate" replies.

## Security Rules
* Ensure that customer support logs do not expose sensitive user session metrics.
* Maintain complete access sandboxing to prevent cross-tenant ticket leaks.

## Future Expansion
* Integrate automated image-parsing algorithms to analyze photos of damaged products and automatically start refund/return approval workflows.
