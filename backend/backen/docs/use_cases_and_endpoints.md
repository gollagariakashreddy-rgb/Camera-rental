# Use Case Design & API Endpoint List
**System Name:** Camera Rental Booking System  
**Company:** SD Digitals  

This document describes the system actors, use case workflows, API contract specifications, and the initial test case suite.

---

## 1. Use Case Diagram
Below is the system use case diagram illustrating interactions between the Customers, Rental Admins/Delivery Team, and the Backend System.

```mermaid
graph TD
    %% Actors
    Customer[Customer / Creator]
    Admin[Rental Admin / Delivery Staff]
    System[System Engine / Rules Backend]

    %% Use Cases for Customer
    Customer --> UC1(View Camera Equipment)
    Customer --> UC2(Submit Booking Request)
    Customer --> UC3(Chat with FAQ Bot)
    Customer --> UC4(Request Custom Quotation)

    %% Use Cases for Admin
    Admin --> UC5(View Dashboard Metrics)
    Admin --> UC6(Process Booking - Approve/Cancel)
    Admin --> UC7(Log Equipment Return & Damages)
    Admin --> UC8(Handle Handover Escalation)

    %% System Engine Actions
    System --> UC9(Validate Availability & Check Conflicts)
    System --> UC10(Auto-calculate Rates & Deposits)
    System --> UC11(Trigger Notifications WhatsApp/Email)

    %% Connections
    UC2 -.-> Include .-> UC9
    UC2 -.-> Include .-> UC10
    UC6 -.-> Include .-> UC11
    UC7 -.-> Include .-> UC11
```

---

## 2. API Endpoint List

### 1. Equipment Endpoints
#### `GET /api/equipment`
- **Description:** Retrieve list of camera equipment. Supports filtering by status or searching by name.
- **Query Parameters:**
  - `status` (optional): `available`, `rented`, `maintenance`
  - `q` (optional): text search term
- **Response (200 OK):**
  ```json
  [
    {
      "id": "eq_01",
      "name": "Sony FX3 Cinema Camera",
      "category": "Camera",
      "day_rate": 1500,
      "deposit_amount": 5000,
      "status": "available",
      "serial_no": "SONYFX3-99211"
    }
  ]
  ```

#### `GET /api/equipment/:id`
- **Description:** Get details of a single equipment item.
- **Response (200 OK):**
  ```json
  {
    "id": "eq_01",
    "name": "Sony FX3 Cinema Camera",
    "category": "Camera",
    "day_rate": 1500,
    "deposit_amount": 5000,
    "status": "available",
    "serial_no": "SONYFX3-99211"
  }
  ```

---

### 2. Booking Endpoints
#### `POST /api/bookings`
- **Description:** Submit a new rental booking request.
- **Request Body:**
  ```json
  {
    "customer_name": "Rajesh Kumar",
    "customer_email": "rajesh@gmail.com",
    "customer_phone": "+919876543210",
    "equipment_id": "eq_01",
    "start_date": "2026-06-20",
    "end_date": "2026-06-25"
  }
  ```
- **Response (201 Created):**
  ```json
  {
    "message": "Booking submitted successfully",
    "booking": {
      "id": "bk_1001",
      "customer_name": "Rajesh Kumar",
      "customer_email": "rajesh@gmail.com",
      "customer_phone": "+919876543210",
      "equipment_id": "eq_01",
      "start_date": "2026-06-20",
      "end_date": "2026-06-25",
      "total_price": 7500,
      "deposit_amount": 5000,
      "status": "pending",
      "owner_assigned": "Unassigned",
      "created_at": "2026-06-16T14:32:00.000Z"
    }
  }
  ```

#### `GET /api/bookings`
- **Description:** Retrieve list of bookings. Supports filtering by status or customer name.
- **Query Parameters:**
  - `status` (optional): `pending`, `approved`, `active`, `completed`, `cancelled`
- **Response (200 OK):**
  ```json
  [
    {
      "id": "bk_1001",
      "customer_name": "Rajesh Kumar",
      "equipment_name": "Sony FX3 Cinema Camera",
      "start_date": "2026-06-20",
      "end_date": "2026-06-25",
      "total_price": 7500,
      "status": "pending"
    }
  ]
  ```

#### `GET /api/bookings/:id`
- **Description:** Get detailed information for a specific booking, including returns logs and chat history references if available.
- **Response (200 OK):**
  ```json
  {
    "booking": {
      "id": "bk_1001",
      "customer_name": "Rajesh Kumar",
      "customer_email": "rajesh@gmail.com",
      "customer_phone": "+919876543210",
      "equipment_id": "eq_01",
      "equipment_name": "Sony FX3 Cinema Camera",
      "start_date": "2026-06-20",
      "end_date": "2026-06-25",
      "total_price": 7500,
      "deposit_amount": 5000,
      "status": "pending",
      "owner_assigned": "Unassigned",
      "created_at": "2026-06-16T14:32:00.000Z"
    },
    "history": [],
    "return_log": null
  }
  ```

#### `POST /api/bookings/:id/process`
- **Description:** Update booking status (Admin flow: approve, cancel, start rental, etc.).
- **Request Body:**
  ```json
  {
    "action": "approve",
    "owner_assigned": "Staff Amit"
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "message": "Booking status updated to approved",
    "booking": {
      "id": "bk_1001",
      "status": "approved",
      "owner_assigned": "Staff Amit"
    }
  }
  ```

---

### 3. Returns Endpoints
#### `POST /api/returns`
- **Description:** Log return of equipment, assess damages, and process refunds.
- **Request Body:**
  ```json
  {
    "booking_id": "bk_1001",
    "return_date": "2026-06-25",
    "condition": "damaged",
    "damage_notes": "Lens cap missing and scratch on the main dial.",
    "damage_charges": 500
  }
  ```
- **Response (201 Created):**
  ```json
  {
    "message": "Equipment return logged successfully",
    "return_log": {
      "id": "rt_2001",
      "booking_id": "bk_1001",
      "return_date": "2026-06-25",
      "condition": "damaged",
      "damage_notes": "Lens cap missing and scratch on the main dial.",
      "damage_charges": 500,
      "deposit_refunded": 4500
    }
  }
  ```

---

### 4. Quotations Endpoints
#### `POST /api/quotations`
- **Description:** Submit request for custom quotation (e.g. bulk equipment, multi-week shoot).
- **Request Body:**
  ```json
  {
    "customer_name": "Siddharth Verma",
    "customer_email": "siddharth@filmlab.in",
    "details": "Need 3x Sony FX3, 2x Tripods, and a set of primes for 12 days."
  }
  ```
- **Response (201 Created):**
  ```json
  {
    "id": "qt_3001",
    "customer_name": "Siddharth Verma",
    "details": "Need 3x Sony FX3, 2x Tripods, and a set of primes for 12 days.",
    "estimated_price": 54000,
    "status": "pending"
  }
  ```

---

### 5. Chat & FAQ Endpoints
#### `POST /api/chat`
- **Description:** Send message to the FAQ bot. Matches questions and flags handover.
- **Request Body:**
  ```json
  {
    "session_id": "sess_9982",
    "message": "What is your camera rental deposit policy?"
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "reply": "At SD Digitals, we collect a refundable security deposit for all camera rentals (typically between ₹3000 to ₹10000 depending on the camera value). The deposit is fully refunded within 24 hours of returning the gear in original condition.",
    "intent_detected": "deposit_policy",
    "handed_over": false
  }
  ```

---

### 6. Dashboard Endpoints
#### `GET /api/dashboard`
- **Description:** Retrieve system statistics, counts, alerts, and notifications.
- **Response (200 OK):**
  ```json
  {
    "counts": {
      "pending": 3,
      "approved": 2,
      "active": 4,
      "completed": 12,
      "cancelled": 1
    },
    "revenue": {
      "total_rental_revenue": 95000,
      "total_damage_charges": 1500
    },
    "alerts": [
      {
        "type": "overdue",
        "message": "Booking bk_0998 is overdue! Customer: Rahul. Expected return was 2026-06-15."
      }
    ],
    "notifications": [
      {
        "channel": "WhatsApp",
        "to": "+919876543210",
        "body": "Hi Rajesh, your booking bk_1001 has been APPROVED. Delivery staff Amit will deliver the gear on 2026-06-20."
      }
    ]
  }
  ```

---

## 3. Initial Test Cases (Student 3)

| Test ID | Module | Description | Input Payload / Action | Expected Output | Status |
|---|---|---|---|---|---|
| TC-01 | Equipment | Get all equipment | `GET /api/equipment` | HTTP 200, array of cameras. | Planned |
| TC-02 | Booking | Create booking with valid dates | `POST /api/bookings` | HTTP 201, booking object, calculated price. | Planned |
| TC-03 | Booking | Create booking with overlapping dates | `POST /api/bookings` for same camera & dates | HTTP 400, "Equipment is already booked for these dates". | Planned |
| TC-04 | Booking | Create booking with start date in past | `POST /api/bookings` with past start date | HTTP 400, "Start date cannot be in the past". | Planned |
| TC-05 | Booking | Process booking: approve | `POST /api/bookings/bk_1001/process` | HTTP 200, status updated to approved. | Planned |
| TC-06 | Return | Log return and charge damage fee | `POST /api/returns` with charge = 500 | HTTP 201, return logged, refund is deposit - 500. | Planned |
| TC-07 | FAQ Bot | Match query with confidence | `POST /api/chat` ("What is your refund speed?") | HTTP 200, FAQ text reply, handed_over = false. | Planned |
| TC-08 | FAQ Bot | Low confidence queries handover | `POST /api/chat` ("Can you discount by 50%?") | HTTP 200, "I am handing you over to an agent...", handed_over = true. | Planned |
