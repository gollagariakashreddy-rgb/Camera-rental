# Final Internship Project Report
**Project Title:** Camera Rental Booking System  
**Company:** SD Digitals  
**Internship Period:** 01 June 2026 – 30 June 2026 (26 Working Days)  
**Team Structure:** 3 Students (Frontend, Backend, Testing & Deployment)  

---

## Executive Summary
This project report details the design, implementation, and testing of the **Camera Rental Booking System** built for **SD Digitals**. The system is a web-based workflow automation prototype designed to solve the challenges of manual camera bookings (ad-hoc calls, WhatsApp, Excel tracking), which often result in double-booking conflicts, pricing errors, and delayed equipment returns. The developed backend uses Node.js and Express to provide API management, database operations, business validation rules, and an automated rule-based FAQ assistant.

---

## Chapter 1: Introduction & Project Objectives

### 1.1 Introduction
SD Digitals operates in the creative equipment rental industry, managing camera gear delivery, returns, security deposits, and customer queries. The lack of a centralized platform creates delays in customer support, mistakes in calculating rental costs, and a lack of audit history. The Camera Rental Booking System is a digital workflow platform designed to streamline rental requests and automate operations.

### 1.2 Objectives
- Establish an automated booking registration flow with date validation checks.
- Prevent double-booking conflicts programmatically by verifying equipment availability.
- Automate billing calculations based on the daily hire rate, rental days, and dynamic security deposits.
- Provide a rule-based FAQ chatbot to immediately answer customer questions and hand over complex requests to a human agent.
- Display a unified Operations Dashboard containing key performance indicators, active bookings, and system alerts.

---

## Chapter 2: Literature Survey & System Analysis

### 2.1 Literature Survey
A survey of existing camera rental sites (such as ShareGrid and local rental desks) shows that they rely on either manual calendar lookups or expensive enterprise rental software. Key features identified from existing platforms include:
- Real-time availability indicators.
- Automated damage logs and deposit tracking.
- Interactive support channels.
- Operations dashboard with status updates.

Our proposed system is designed as a lightweight, API-first micro-service that combines booking validation, FAQ search, and action alerts in a single platform, making it affordable and accessible for local camera rental desks.

### 2.2 System Analysis & Requirements
- **Functional Requirements**:
  - Retrieve equipment details and availability.
  - Create and process booking requests.
  - Process equipment returns, assess damage fees, and settle deposits.
  - Match chat queries to FAQs and manage customer-agent handovers.
  - Aggregate dashboard metrics (booking counts, revenues, and alerts).
- **Non-Functional Requirements**:
  - Data consistency: Bookings must not overlap for the same camera.
  - Low latency: API requests must complete in less than 200ms.
  - Error resilience: Informative HTTP status codes and validations.

---

## Chapter 3: Database & Architectural Design

### 3.1 Relational Schema Design
The database manages 5 main tables:
1. `equipment` (stores camera inventories, rates, and statuses)
2. `bookings` (stores customer details, rental dates, prices, status, and staff ownership)
3. `returns` (stores return dates, condition states, damage fees, and deposit refunds)
4. `quotations` (stores custom package quotation requests)
5. `chat_history` (stores bot-client conversations)

### 3.2 System Architecture
An API-First Model: The client layer sends JSON payloads to the Express server, which delegates requests to either the Workflow Engine (`workflow.js`) or the FAQ Parser (`faq.js`). Data is saved to the JSON database layer (`db.js`), and action logs are generated as simulated messages.

---

## Chapter 4: Implementation Details

The system is implemented using:
- **Node.js (Express)**: Exposes RESTful APIs and handles CORS headers.
- **Database Engine (`db.js`)**: Implements synchronous disk-write locks to avoid database corruption while reading/writing JSON collections.
- **FAQ Matching Engine (`faq.js`)**: Employs keyword overlapping filters to determine user intent, comparing inputs against pre-registered questions and triggering agent handovers for low-confidence queries.
- **Workflow Calculations (`workflow.js`)**:
  - Rental Days Calculation:
    $$\text{Rental Days} = \frac{\text{End Date} - \text{Start Date}}{1000 \times 60 \times 60 \times 24}$$
  - Pricing Calculation:
    $$\text{Total Price} = \text{Rental Days} \times \text{Day Rate}$$
  - Settle Return:
    $$\text{Deposit Refunded} = \text{Deposit Amount} - \text{Damage Charges}$$

---

## Chapter 5: Testing & Verification

### 5.1 Testing Strategy
We implemented automated API testing using a custom script (`/tests/run_tests.js`) that runs against a test port. The test suite verifies:
- Validation rules (replaces booking attempts for past dates, negative rental days).
- Relational integrity (prevents double bookings).
- Chatbot logic (correctly matches FAQs and triggers handovers).
- Settle return calculations (verifies that damage fees reduce deposit refunds).

### 5.2 Test Results Summary
All 8 test scenarios executed successfully:
- **Equipment Fetch**: Passed (Returned 4 cameras).
- **Booking Creation**: Passed (Correctly calculated price for 3 days of Sony FX3).
- **Double Booking Block**: Passed (Blocked overlapping booking request).
- **Past Date Block**: Passed (Blocked booking starting yesterday).
- **FAQ Retrieval**: Passed (Returned correct deposit policy text).
- **Agent Handover**: Passed (Triggered handover for unknown questions).
- **Return Logging**: Passed (Refunded ₹3500 of a ₹5000 deposit after a ₹1500 damage charge).
- **Dashboard API**: Passed (Correctly updated metrics).

---

## Chapter 6: Conclusion & References

### 6.1 Conclusion
The Camera Rental Booking System successfully implements a digital workflow backend for SD Digitals. By automating availability checking, pricing calculation, FAQ bot replies, and return logs, the system eliminates administrative mistakes and avoids double-booking. The architecture is flexible, enabling future integrations with payment gateways or physical SMS/WhatsApp APIs.

### 6.2 References
1. Node.js Documentation (v26.3.x): [nodejs.org/docs](https://nodejs.org/docs/)
2. Express JS Routing Reference: [expressjs.com](https://expressjs.com/)
3. RESTful API Design Patterns, Fielding, R. T., 2000.
4. SQLite and JSON File Persistence Practices, 2024.
