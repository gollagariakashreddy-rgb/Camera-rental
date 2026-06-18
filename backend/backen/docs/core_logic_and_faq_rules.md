# Core Logic, FAQ Engine & Handover Workflow
**System Name:** Camera Rental Booking System  
**Company:** SD Digitals  

This document explains the business logic rules, the search strategy for FAQ retrieval, the handover flow, and testing criteria.

---

## 1. Chat Flow & FAQ Search Logic
To provide instant support, the backend implements a local rule-based FAQ retrieval module in `/backend/src/faq.js`.

### Keyword & Multi-phrase Scoring Algorithm
Instead of strict string matching, queries are tokenized, lowercase-normalized, and checked for keyword overlap.
Each FAQ entry in the knowledge base is defined with a set of `patterns` (phrases or keywords) and a corresponding `answer`.
When a user submits a message:
1. Normalize query (remove punctuation, convert to lowercase).
2. For each FAQ item, check how many keywords match the user message.
3. Compute a similarity score:
   $$\text{Score} = \frac{\text{Matched Keywords}}{\text{Total Keywords in Pattern}}$$
4. Select the FAQ item with the highest score.
5. If the highest score is above a threshold (e.g. `0.40`), return the answer.
6. If the score is below the threshold, classify it as "low confidence" and trigger the **Agent Handover** workflow.

### FAQ Knowledge Base Data

| FAQ Category | Keywords / Key Phrases | Automated Answer |
|---|---|---|
| **deposit_policy** | deposit, refund, security, advance, money | We collect a refundable security deposit for all equipment rentals (₹3000 to ₹10000 depending on value). This is refunded within 24 hours of returning the gear in original condition. |
| **damage_charges** | damage, scratch, broken, repair, lost | If equipment is returned damaged, repair costs are deducted from the deposit. If damage is major, the client is liable for repair/replacement cost. |
| **cancel_policy** | cancel, refund booking, fee, reschedule | Bookings cancelled at least 48 hours prior to start date receive a full deposit refund. Cancellations within 48 hours incur a 20% cancellation charge. |
| **docs_required** | ID, documents, proof, Aadhar, license | You must upload a government-issued photo ID (Aadhar Card, PAN Card, or Driving License) and a local address proof before checkout. |
| **timing** | timing, open, close, pickup, return | Our physical pick-up point is open Monday to Saturday, 9:00 AM to 7:00 PM. Sunday pickups can be arranged with prior notice. |

---

## 2. Agent Handover Workflow
When a query does not match any FAQs with high confidence, or when the user explicitly requests human assistance, the engine transitions the chat session to "handover mode".

```mermaid
graph TD
    UserQuery[User Types Message] --> Normalize[Normalize Query]
    Normalize --> Scoring[Calculate Match Scores]
    Scoring --> CheckConfidence{Best Score >= 0.40?}
    CheckConfidence -- Yes --> Respond[Return FAQ Answer]
    CheckConfidence -- No --> Handover[Flag Chat Session: handed_over = true]
    Handover --> AlertAdmin[Post Handover Alert to Admin Dashboard]
    AlertAdmin --> PromptUser[Reply: "I am routing your request to a customer support specialist..."]
```

---

## 3. Booking Workflow State Machine

```mermaid
stateDiagram-v2
    [*] --> Pending : Customer submits booking
    Pending --> Approved : Admin checks availability, assigns owner
    Pending --> Cancelled : Customer cancels or Admin rejects
    Approved --> Active : Delivery team delivers gear (Handover)
    Approved --> Cancelled : Customer cancels
    Active --> Completed : Customer returns gear (Deposit refunded)
```

1. **Submission Check**: Booking is created as `pending`. An alert is generated if the customer phone number is invalid.
2. **Approval Check**: Changing status to `approved` validates that the camera status in the database is set to `available`. It then updates the owner assignment.
3. **Checkout Check**: Changing status to `active` updates the physical equipment status in the database to `rented`.
4. **Return Check**: Changing status to `completed` triggers the returns logic, requiring a Return record. The equipment status resets to `available` (or `maintenance` if damages are flagged).

---

## 4. Test Scenarios for Core Logic (Student 3)

| Scenario ID | Test Goal | Input Query / Data | Expected Action | Expected Output |
|---|---|---|---|---|
| SC-01 | Exact FAQ Match | "What is the deposit policy?" | Find match in deposit policy. | Exact answer on deposits, `handed_over = false`. |
| SC-02 | Keyword-only Match | "documents needed for rental" | Match words: "documents". | Returns documents requirements answer. |
| SC-03 | Custom Question Handover | "can I pay you in crypto next week?" | Similarity < 0.40. | Flag `handed_over = true` + handover reply. |
| SC-04 | Booking Overlap | Two bookings for `eq_01` overlapping by 1 day | Check overlap rule. | Rejects second booking with HTTP 400 conflict. |
| SC-05 | Booking Price Calc | Sony FX3 (₹1500/day) for 4 days | 4 days $\times$ ₹1500 = ₹6000. | Total Price ₹6000, Deposit ₹5000. |
| SC-06 | Return Refund Damage | Deposit ₹5000, damage charge ₹1200 | Deduct charge from deposit. | Return record created, refund ₹3800. |
