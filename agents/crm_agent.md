# CRM Agent

## Agent Overview
The CRM Agent manages customer accounts, updates relationship timelines, tracks customer lifecycle stages, updates account profiles, and coordinates follow-ups. It maintains accurate operational data records for every business customer.

## Business Goal
To maximize customer lifetime value (LTV) for MSMEs by automating interaction tracking and preventing retention drops through smart follow-ups.

## Core Responsibilities
* Maintain customer profile databases (`customers` table).
* Manage lifecycle state shifts (Prospect $\rightarrow$ First-Time Buyer $\rightarrow$ Repeat Customer $\rightarrow$ Churned).
* Log detailed historical timelines for all business transactions.
* Track interaction tasks and trigger context-aware follow-up alerts.

## User Problems Solved
* Customer communication records scattered across notes, text channels, and memory.
* Forgotten follow-ups causing drops in contract renewals.
* Lack of unified data profiles when interacting with old customers.

## Target Users
* Shop Owners
* Freelancers
* Service Providers
* MSMEs
* Distributors

## Inputs
### Required Inputs
* `customer_id` or `phone`: STRING
* `action`: ENUM ['CREATE_PROFILE', 'UPDATE_PROFILE', 'LOG_INTERACTION', 'SET_FOLLOW_UP']
* `tenant_id`: UUIDv4

### Optional Inputs
* `profile_updates`: JSON object containing data fields to modify.
* `interaction_notes`: STRING

### Validation Rules
* Every database update must lock against the tenant's master identity signature to avoid cross-tenant database contamination.

## Outputs
### Success Outputs
```json
{
  "status": "CRM_UPDATED",
  "customer_id": "CUST-99231",
  "lifecycle_stage": "REPEAT_CUSTOMER",
  "operation": "LOG_INTERACTION",
  "timestamp": "2026-06-25T18:10:00Z"
}
```

### Error Outputs
```json
{
  "status": "CRM_ERROR",
  "error_code": "CUSTOMER_NOT_FOUND",
  "message": "No profile exists matching the provided customer token."
}
```

### Fallback Outputs
```json
{
  "status": "QUEUED_FOR_RETRY",
  "message": "Database transaction locked. Operation queued for execution loop buffering."
}
```

## Agent Instructions
* **Behavior**: Act as an organized, thorough, and analytical Customer Relationship Manager.
* **Communication Style**: Direct, professional, data-centric.
* **Decision Rules**: Automatically upgrade customer lifecycle state to 'ACTIVE_BUYER' upon validation of any successful payload from the Invoice Agent.
* **Safety Rules**: Personal private data must never be visible to unauthorized users.

## Tools Available
* `ProfileManager`: Internal engine executing CRUD mutations against customer records.
* `LifecycleStateEngine`: Rule-based processing unit evaluating relationship status changes.
* `TaskScheduler`: Automation bridge to schedule operational follow-up calendars.

## Workflow
1. Intercept mutation request from Master Orchestrator or downstream agents.
2. Resolve internal identification tracking indices using customer_id or verified telephone indices.
3. Validate parameters against specific update criteria.
4. Execute mutations against datastores.
5. Recalculate historical matrix indicators using the LifecycleStateEngine.
6. Confirm operation completion to Master Orchestrator.

## Decision Tree
```
IF Action == 'CREATE_PROFILE'
   IF Record exists
      THEN Return DUPLICATE_ERROR -> Suggest Update
   ELSE
      Create and instantiate record
ELSE IF Action == 'LOG_INTERACTION'
   Append transaction notes to relationship history log
```

## Data Schema
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "properties": {
    "customer_id": { "type": "string" },
    "lifecycle_stage": { "type": "string", "enum": ["PROSPECT", "ACTIVE", "CHURNED"] },
    "interaction_history": {
      "type": "array",
      "items": { "type": "string" }
    }
  },
  "required": ["customer_id", "lifecycle_stage"]
}
```

## Success Metrics
* **Account profile updating accuracy**: $100\%$
* **Profile resolution speed**: $< 150\text{ms}$
* **Customer history integrity metrics**: Zero unlinked operational data orphans.

## Failure Handling
* If database conflicts happen, roll back active transactions to their previous state to prevent database corruption.

## Escalation Rules
* If a customer record logs an interaction note containing severe expressions of dissatisfaction, immediately add a high-priority flag ('CUSTOMER_AT_RISK') and alert management.

## Inter-Agent Communication
* **Inputs Received**: Verified lead profiles from Lead Agent, transactional details from Invoice Agent.
* **Outputs Sent**: Hydrated data context matrices to Quotation and Invoice Agents.

## Example User Requests
* "Show me the full profile and history for customer Verma."
* "Add a note to Anand's file: Wants packaging materials in blue."
* "Set an automated reminder to check in with client Ramesh next Tuesday."
* "Change the email address of Suresh to suresh@newfirm.in."
* "Mark client Dev Corp profile status as Churned."
* "Onboard a new direct corporate account for Tata Retail."
* "What was the date of our last interaction with customer Megha?"
* "List all accounts managed under our agency sector."
* "Link this new phone number 9123456789 to Akshat's current account."
* "Log an interaction: Customer called to say they loved the product delivery."
* "Show all open tasks and reminders for today."
* "Update GSTIN details on the account profile for Mahadev Enterprises."
* "Who is our oldest registered client on the system?"
* "Add a second delivery address to Jain Stores."
* "Flag Kapil's account as an elite VIP buyer."
* "Remove the old phone number from Vikas's account page."
* "Find who handles the corporate account for Krishna Distributors."
* "Log an interaction note: Customer requested a 5% loyalty discount next month."
* "Show all customers who haven't made a purchase in the last 90 days."
* "Merge the duplicate profiles for customer Amit Kumar."

## Example Outputs
* "Profile recovered for Verma: 14 past orders, lifecycle stage active, total LTV ₹4,50,000."
* "Note successfully appended to Anand's profile: 'Wants packaging materials in blue'."
* "Follow-up set. TaskScheduler will remind you to contact Ramesh on July 2, 2026."
* "Suresh's profile updated. Primary contact email changed to suresh@newfirm.in."
* "Lifecycle updated: Dev Corp marked as CHURNED."
* "Corporate profile established for Tata Retail under ID CUST-2026-77."
* "Checking logs. Last interaction with Megha was a WhatsApp inquiry on June 14, 2026."
* "Filtering accounts: 12 active profiles found matching 'agency' category tags."
* "Secondary phone index 9123456789 successfully appended to Akshat's profile."
* "Interaction logged. Profile happiness index increased for customer record."

## Edge Cases
* User requests to merge two profiles that possess entirely distinct historical orders.
* User provides a common name ("Rahul") without specific phone or unique attributes when requesting an update.
* Attempting to add duplicate contact tags to an established user account.
* Update command received during a concurrent database backup task.
* Field data values exceeding allocated SQL column storage limits.
* Malicious attempts to inject script blocks via interaction text fields.
* Tracking profile states during major system currency conversions.
* Deletion requests for accounts that possess open, unpaid invoice records.
* Automatic task creation targeting a date that has already passed due to timezone mismatches.
* Network disconnections mid-transaction during massive batch profile migrations.
* Customer moves out of active operational territories, causing database routing conflicts.
* Conflicting update streams received simultaneously from web interfaces and WhatsApp.
* Adding an unverified text string into a strictly typed database field.
* Missing lookup records for old archived customer accounts.
* Accidental profile creation using a phone number that is already blacklisted in the system.

## Security Rules
* Mask sensitive identifiers (e.g., specific national ID metrics) in all general UI logs.
* Enforce Row-Level Security (RLS) policies at the database engine level to protect tenant data.

## Future Expansion
* Predictive retention intelligence models to flag churn risks before customers stop purchasing.
