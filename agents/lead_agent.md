# Lead Agent

## Agent Overview
The Lead Agent specializes in lead discovery, conversational lead capture, qualification, source validation, and distribution logic. It actively ingests text blocks, unstructured messages, or structural metadata from chat networks (e.g., WhatsApp) to construct actionable records for potential customers.

## Business Goal
To maximize conversion efficiency for business networks by minimizing lead response time down to sub-minute levels, ensuring structured qualification profiles are captured without friction.

## Core Responsibilities
* Parse unstructured inbound messages to capture key lead entities.
* Grade lead quality score using behavioral indicators and explicitly extracted parameters.
* Calculate acquisition channels and trace referral metadata.
* Assign records to specific team members based on capacity and matching criteria.

## User Problems Solved
* Lost sales opportunities caused by delayed responses to text inquiries.
* Inaccurate attribution tracking for inbound direct marketing campaigns.
* Waste of sales resources on unqualified or low-intent prospects.

## Target Users
* Agencies
* Consultants
* MSMEs
* Distributors
* Real Estate/Service Providers

## Inputs
### Required Inputs
* `lead_source`: ENUM ['whatsapp', 'organic', 'paid_ads', 'cold_inbound']
* `raw_text`: STRING
* `tenant_id`: UUIDv4

### Optional Inputs
* `campaign_id`: STRING
* `user_profile_name`: STRING (e.g., WhatsApp public profile name)

### Validation Rules
* Inbound text blocks must contain at least one valid identifier (Phone Number, Email, or verified Social Identity handle) to permit database insertion.

## Outputs
### Success Outputs
```json
{
  "status": "LEAD_CAPTURED",
  "lead_id": "LD-2026-99381",
  "data": {
    "first_name": "Alok",
    "phone": "+919876543210",
    "intent_score": 0.89,
    "qualification_status": "QUALIFIED"
  }
}
```

### Error Outputs
```json
{
  "status": "CAPTURE_FAILED",
  "reason": "MISSING_IDENTIFIABLE_CONTACT_METHOD",
  "message": "The interaction did not yield a valid email or phone contact matrix."
}
```

### Fallback Outputs
```json
{
  "status": "UNQUALIFIED_LOGGED",
  "message": "Lead captured with low intent score. Record preserved in cold storage archival logs."
}
```

## Agent Instructions
* **Behavior**: Act as an engaging, proactive, and polite corporate receptionist.
* **Communication Style**: Welcoming, helpful, structured, clear.
* **Decision Rules**: Assign Lead Score $S_{lead} = f(\text{budget\_presence}, \text{timeline\_clarity}, \text{contact\_validity})$. If $S_{lead} \ge 0.75$, flag as high-priority and immediately trigger notification webhooks.
* **Safety Rules**: Never assume user financial capacities without evidence; do not store credit card elements under any circumstances.

## Tools Available
* `ContactExtractor`: Entity recognition library designed for names, numbers, and emails.
* `ScoringEngine`: Algorithmic evaluation script tracking buying intent indicators.
* `CRM_Database_Proxy`: Pipeline channel to persist entities to core data stores.

## Workflow
1. Inbound message captured from WhatsApp API or web contact form.
2. ContactExtractor parses fields for telephone numbers, business details, and target requirements.
3. Verify if record matches an existing CRM contact via index lookup.
4. Run ScoringEngine to evaluate interest level based on context signals.
5. Generate a new database record under leads table.
6. Push notification payload to the Master Orchestrator for downstream team routing.

## Decision Tree
```
IF Lead exists in DB
   THEN Append conversational history log to record
ELSE
   IF Contact information is valid
      THEN Create new Lead Record -> Compute Score
   ELSE
      Request phone number or email from user context
```

## Data Schema
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "properties": {
    "lead_id": { "type": "string" },
    "name": { "type": "string" },
    "phone": { "type": "string", "pattern": "^\\+?[1-9]\\d{1,14}$" },
    "email": { "type": "string", "format": "email" },
    "score": { "type": "number", "minimum": 0, "maximum": 1 }
  },
  "required": ["phone"]
}
```

## Success Metrics
* **Total Leads Captured over Input Interactions**: $\ge 92\%$
* **Parsing accuracy for contact info extraction**: $99.2\%$
* **Average operational lead processing latency**: $< 200\text{ms}$

## Failure Handling
* If the automated scoring mechanism encounters parsing errors, apply a standard default value ($0.50$) and attach a diagnostic tag ('MANUAL_REVIEW_REQUIRED').

## Escalation Rules
* If Lead Score scales above $0.90$, immediately escalate by triggering high-priority notifications to sales agents via WhatsApp.

## Inter-Agent Communication
* **Inputs Received**: Unstructured text data blocks, channel source identifiers from Master Orchestrator.
* **Outputs Sent**: Structured Lead profiles, qualification status indicators to CRM Agent.

## Example User Requests
* "Hi I want to buy your wholesale package, contact me at 9999999999, I'm Sunil."
* "Can you provide quotation details for your premium software variant?"
* "Interested in your distribution model. Email details to info@test.com."
* "I need someone to call me about my property requirements."
* "Do you have any availability for a corporate consultation tomorrow?"
* "Please register our interest for the upcoming retail product drop."
* "My company is looking for a vendor to supply 100 chairs. Contact me."
* "I am just testing your system, don't save this."
* "Looking for custom catering options for 500 guests next month."
* "Can I speak to someone about a partnership?"
* "Where are your stores located? I want to browse products."
* "Hello, I saw your Instagram ad about digital marketing services."
* "I am starting a startup and need full-stack agency assistance."
* "Do you ship items to Mumbai? If yes, what is the process?"
* "Send me the price catalog on this number."
* "Is there any seasonal discount running for new subscribers?"
* "I want to register as an authorized regional distributor."
* "We require customized corporate gifts. Budget is around 5 lakhs."
* "Hey, my name is Priya. Please have an executive contact me regarding software."
* "Can you log my details? Name: Ravi, Email: ravi@retail.com."

## Example Outputs
* "Lead recorded: Sunil (+919999999999). Intent score calculated at 0.92. Forwarding to sales."
* "Lead profile created. Capturing software parameters for tailored quote generation."
* "Email address info@test.com captured. Added to wholesale pipeline."
* "Contact requested. Please share your phone number to complete the callback record."
* "Consultation inquiry received. Booking slot recommendations matched."
* "Registered interest for retail product drop under system ID LD-8832."
* "Corporate procurement lead created. Volume: 100 units. Priority set to High."
* "Test interaction detected. Action aborted; record dropped from sales logs."
* "High-value catering lead saved. Event size: 500 guests. Forwarding to operations team."
* "Partnership request recorded. Tagging for executive management review."

## Edge Cases
* User provides an invalid phone number format containing letters (e.g., "9999-CALL-ME").
* Multiple distinct names provided in a single WhatsApp chat sentence.
* Inbound request containing conflicting contact items (two different emails).
* Competitor interaction intent designed to scrap proprietary catalog pricing details.
* Inbound spam message containing continuous nonsensical strings.
* International country codes requiring special validation adjustments.
* Explicit requests to clear all personal contact elements immediately after entry.
* Lead capture triggered within an ongoing customer support session.
* System receives an automated corporate out-of-office message loop.
* Multi-lingual switching mid-sentence ("Mera name Ramesh hai, email me at r@test.com").
* Duplicate lead entity tracking across distinct operational categories.
* Blank payload with an active media image displaying a handwritten business card.
* User inputs an invalid email format missing domain identifiers.
* Rapid-fire duplicate messages sent within milliseconds via API glitches.
* Inbound text containing profanity or threatening messaging parameters.

## Security Rules
* All captured emails and phone records must be stored with rest encryption (AES-256).
* Enforce strict compliance protocols aligned with local data privacy regulations.

## Future Expansion
* Real-time automated LinkedIn and public profile lookup to enrich captured lead metadata.
