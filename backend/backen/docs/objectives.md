# Project Objectives
**System Name:** Camera Rental Booking System  
**Company:** SD Digitals  

This document outlines the 15 objectives for our development, split across the three main project roles.

---

## 1. Frontend & User Interface Objectives (Student 1)
1. **Interactive Equipment Showcase**: Build a responsive catalog screen showing available camera gear with high-quality descriptions, specifications, status indicators, and daily rates.
2. **Simplified Rental Booking Form**: Create a user-friendly form that allows customers to input date ranges, select equipment, calculate pricing dynamically, and submit booking requests with instant feedback.
3. **Conversational Help Desk (FAQ Chat UI)**: Design a chat-style interface that allows customers to type queries, receive automated answers, and request a human agent handover if needed.
4. **Operations Dashboard UI**: Develop a clean administrative dashboard showing booking counts, active rentals, status updates, damage logs, and system alerts.
5. **Interactive Handover and Return Actions**: Create quick-action buttons for the delivery/returns team to update statuses (e.g., mark as "active" on delivery or "completed" on return) from the dashboard.

---

## 2. Backend & System Objectives (Student 2)
1. **RESTful API Endpoint Development**: Create a robust Express API covering all operations: equipment retrieval, booking creation, status updates, returns logging, and dashboard statistics.
2. **Data Consistency & Relational Storage**: Design a database structure to store equipment, bookings, invoices, deposits, returns, and chat histories, preventing double-bookings programmatically.
3. **Automated Price & Deposit Calculation**: Build a business logic layer that computes total rental costs (days rented $\times$ day_rate) and security deposits, enforcing minimum requirements.
4. **FAQ Retrieval & Intent Detection Engine**: Implement a rule-based query parser that calculates text similarity to find matching FAQs and flags low-confidence queries for human agent handover.
5. **Status-Driven Lifecycle & Notification Queue**: Implement a finite state machine for bookings (`pending` $\rightarrow$ `approved` $\rightarrow$ `active` $\rightarrow$ `completed`/`cancelled`) and log WhatsApp/Email notification alerts in a messaging queue.

---

## 3. Testing, Quality & Deployment Objectives (Student 3)
1. **100% Core Workflow Test Coverage**: Write and execute automated API integration test cases covering the complete lifecycle from camera creation to booking, approval, checkout, return, and reporting.
2. **Robust Validation & Error Handling Testing**: Conduct boundary tests on dates (e.g., negative duration, booking in the past, booking unavailable dates) and assert that the server returns appropriate HTTP error codes (e.g., 400 Bad Request) with clear error messages.
3. **Automated API Testing Script**: Establish a custom test suite (`run_tests.js`) that runs with a single command to verify backend logic before deployment or merges.
4. **Structured Test Tracking**: Maintain a master `test_tracker.md` documenting test case descriptions, input payloads, expected vs. actual outcomes, and pass/fail statuses.
5. **Reliable Production Deployment**: Prepare the backend for public deployment (e.g., to Render/Railway), configure environment variables, document the deployment guide, and perform post-deployment verification.
