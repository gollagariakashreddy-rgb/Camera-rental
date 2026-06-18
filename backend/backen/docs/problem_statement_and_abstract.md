# Project Problem Statement & Abstract
**System Name:** Camera Rental Booking System  
**Company:** SD Digitals  
**Internship Duration:** 01 June 2026 – 30 June 2026 (26 Working Days)

---

## 1. Problem Statement

### Frontend/User Interface Perspective (Student 1)
Currently, customers of SD Digitals (creators, photographers, and general clients) face a fragmented experience. There is no central, unified user interface to view camera gear availability, calculate rental rates dynamically based on selected start and end dates, or submit secure booking requests. Instead, bookings are conducted via ad-hoc channels such as WhatsApp messages, emails, or phone calls. This lacks real-time availability updates, increases the friction to reserve gear, and does not provide customers with an interactive portal to view booking history, invoices, or faq answers directly.

### Backend/Technical System Perspective (Student 2)
Behind the scenes, SD Digitals' operations are scattered across spreadsheets, manual message logs, and human memory. There is no automated database to track camera availability, resulting in a high risk of double-bookings. The current system cannot validate incoming date inputs programmatically, check for overlap, or enforce rules regarding deposit refunds, damage reports, and returns. System actions, audit logs, and owner assignments (which staff member handles which delivery/return) are not logged, preventing the team from generating automated reports or follow-up notifications.

### Testing & Deployment Perspective (Student 3)
Without a consolidated system, validating operational workflows and data entry checks is impossible to automate. Testing must be done manually on paper or via messaging screenshots. There is no version-controlled codebase, meaning team members lack a single source of truth for deployment. The lack of standard API contracts makes it difficult to establish automated verification (such as unit, integration, and load testing), leading to high error rates and slow deployments.

---

## 2. Project Abstract
The **Camera Rental Booking System** is a digital solution built for SD Digitals to streamline and automate camera equipment rental, creator support, and revenue operations. By replacing manual workflows (calls, WhatsApp, spreadsheets) with a centralized database and API-driven application, this system eliminates double-bookings, reduces operational delays, and provides transparency for both customers and administrators.

The system features:
- A **Customer Interface** (simulated via chat-style UI and forms) where creators select rental dates, view real-time availability and dynamic pricing (daily rate $\times$ duration), pay deposits, and submit requests.
- An **FAQ Assistant** powered by a rule-based matching engine, capable of instantly answering customer queries and triggering human-agent handovers when necessary.
- A **Rental Operations Dashboard** for SD Digitals' admin and delivery staff, displaying booking statuses (pending, approved, active, completed, cancelled), returns, damage reports, system alerts (e.g., overdue returns), and revenue charts.
- An **API Backend** built on Node.js and Express, implementing validation rules, rental logic, and notification triggers (WhatsApp/Email simulations), supported by a structured, relational-style persistence layer.

This prototype represents a complete digital transformation of SD Digitals' rental services, ensuring faster customer responses, reduced administrative overhead, and secured revenue tracking.
