# Database Design, ER Diagram & System Comparison
**System Name:** Camera Rental Booking System  
**Company:** SD Digitals  

This document outlines the relational database schema, Entity-Relationship (ER) model, data validation constraints, and system comparison.

---

## 1. Existing System vs. Proposed System

| Dimension | Existing System (Manual / Spreadsheets) | Proposed System (Automated API & DB) |
|---|---|---|
| **Booking Request** | Customers call/message on WhatsApp; manual date checking. | Customers submit web form; system instantly checks date availability. |
| **Double Booking** | High risk; spreadsheet errors or delayed entries. | Zero risk; backend checks date overlaps programmatically before saving. |
| **Pricing Calculation**| Manual lookup and calculations, leading to pricing errors. | Automated calculations: Total = (Days $\times$ Day Rate) + Deposit. |
| **Status Tracking** | Handled by memory or text logs; no clear ownership. | Definitive state transitions (`pending` $\rightarrow$ `approved` $\rightarrow$ `active` $\rightarrow$ `completed`). |
| **Support FAQ** | Customer support repeating policies manually via messages. | Automated rule-based FAQ Bot; instant answers with handover fallback. |
| **Alerts & Reminders** | Manual follow-ups; return delay alerts often missed. | Operations dashboard highlights overdue bookings, unpaid damages. |

---

## 2. Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    EQUIPMENT ||--o{ BOOKING : "is rented in"
    BOOKING ||--o| RETURN_LOG : "has one"
    BOOKING ||--o{ CHAT_HISTORY : "relates to"
    QUOTATION ||--o{ SYSTEM_AUDIT : "logs actions"

    EQUIPMENT {
        string id PK
        string name
        string category
        number day_rate
        number deposit_amount
        string status
        string serial_no
    }

    BOOKING {
        string id PK
        string customer_name
        string customer_email
        string customer_phone
        string equipment_id FK
        date start_date
        date end_date
        number total_price
        number deposit_amount
        string status
        string owner_assigned
        datetime created_at
    }

    RETURN_LOG {
        string id PK
        string booking_id FK
        date return_date
        string condition
        string damage_notes
        number damage_charges
        number deposit_refunded
    }

    QUOTATION {
        string id PK
        string customer_name
        string customer_email
        string details
        number estimated_price
        string status
    }

    CHAT_HISTORY {
        string id PK
        string session_id
        string sender
        string message
        datetime timestamp
        string intent_detected
        boolean handed_over
    }
```

---

## 3. Database Schema Definitions

### Table: `equipment`
Stores details about rental cameras and accessories.
- `id` (VARCHAR, Primary Key): Unique identifier (e.g. `eq_01`).
- `name` (VARCHAR): Display name of camera/lens.
- `category` (VARCHAR): e.g. `Camera`, `Lens`, `Tripod`, `Lighting`.
- `day_rate` (DECIMAL): Daily rental cost.
- `deposit_amount` (DECIMAL): Refundable security deposit.
- `status` (VARCHAR): Current physical state (`available`, `rented`, `maintenance`).
- `serial_no` (VARCHAR): Manufacturer serial number for physical tracking.

### Table: `bookings`
Tracks camera hire records.
- `id` (VARCHAR, Primary Key): Unique identifier (e.g. `bk_1001`).
- `customer_name` (VARCHAR): Client full name.
- `customer_email` (VARCHAR): Client email address.
- `customer_phone` (VARCHAR): Contact phone number.
- `equipment_id` (VARCHAR, Foreign Key referencing `equipment.id`): Camera being rented.
- `start_date` (DATE): Rental beginning date.
- `end_date` (DATE): Rental return date.
- `total_price` (DECIMAL): Dynamic calculation of total hire cost.
- `deposit_amount` (DECIMAL): Security deposit collected.
- `status` (VARCHAR): Booking state (`pending`, `approved`, `active`, `completed`, `cancelled`).
- `owner_assigned` (VARCHAR): Staff member managing checkout/handover.
- `created_at` (TIMESTAMP): Time when request was submitted.

### Table: `returns`
Logs equipment condition, return date, and deposit settlements.
- `id` (VARCHAR, Primary Key): e.g. `rt_2001`.
- `booking_id` (VARCHAR, Foreign Key referencing `bookings.id`): Associated rental.
- `return_date` (DATE): Actual return date.
- `condition` (VARCHAR): Condition at check-in (`ok`, `damaged`).
- `damage_notes` (TEXT): Description of any scratches, dents, or failures.
- `damage_charges` (DECIMAL): Fines assessed (subtracted from deposit).
- `deposit_refunded` (DECIMAL): Final refund calculation: `deposit_amount - damage_charges`.

---

## 4. Validation Rules & Constraints

1. **Date Validation**:
   - `start_date` must be equal to or greater than today's date (local server time).
   - `end_date` must be greater than `start_date`. Minimum rental duration is 1 day.
2. **Conflict Prevention (Availability Check)**:
   - Programmatic SQL-style overlap query:
     $$\text{Conflict} \iff \text{start\_date} \le \text{Booking.end\_date} \text{ AND } \text{end\_date} \ge \text{Booking.start\_date}$$
   - Any overlap on the same `equipment_id` where booking status is NOT `cancelled` will fail validation.
3. **Status Transitions**:
   - `pending` $\rightarrow$ `approved` (Admin approval and gear allocation)
   - `pending`/`approved` $\rightarrow$ `cancelled` (Customer cancellation or admin rejection)
   - `approved` $\rightarrow$ `active` (Gear checked out and handed over to customer)
   - `active` $\rightarrow$ `completed` (Gear returned, logged, and deposit resolved)
4. **Returns Settlement**:
   - `damage_charges` cannot be negative.
   - If `damage_charges` exceeds `deposit_amount`, the net refund is set to $0$ and the additional amount is flagged as a pending customer invoice.
