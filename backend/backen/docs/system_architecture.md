# System Architecture Diagram & Integration Plan
**System Name:** Camera Rental Booking System  
**Company:** SD Digitals  

This document describes the structural layout of the Camera Rental Booking System, detail components, communication protocols, and integration points.

---

## 1. System Architecture Diagram

```mermaid
graph TB
    subgraph Client Layer (Frontend)
        UI[Chat-Style UI & Forms - HTML/CSS/JS]
        Dash[Operations Dashboard - HTML/CSS/JS]
    end

    subgraph Service Layer (Backend APIs)
        Server[Express App Server - server.js]
        Routes[API Router - Equipment, Bookings, Returns, Chat]
        Logic[Rule & Workflow Engine - workflow.js]
        FAQ[FAQ NLP Engine - faq.js]
    end

    subgraph Data Layer
        DB[(File-based Relational JSON DB - db.js)]
        DataDir[JSON Collections: /data/*.json]
    end

    subgraph External Simulations (Services)
        Notify[Messaging Service Simulator - WhatsApp/Email API Logs]
    end

    %% Flow connections
    UI -->|JSON requests| Server
    Dash -->|JSON requests| Server
    Server --> Routes
    Routes --> Logic
    Routes --> FAQ
    Logic --> DB
    FAQ --> DB
    DB --> DataDir
    Logic -->|Trigger Alerts/Confirmations| Notify
```

---

## 2. Component Descriptions

### 1. Client Layer (Frontend)
- **Chat-Style UI & Forms**: HTML and JavaScript forms that collect user data, handle basic validation (e.g. check for empty fields), and communicate with the backend via RESTful `fetch` requests.
- **Operations Dashboard**: Provides a unified interface for SD Digitals staff to view booking statuses, assign delivery owners, log returns, and monitor high-priority system alerts.

### 2. Service Layer (Backend Node.js/Express)
- **API Server & Router**: Exposes URL paths, parses request payloads, sets appropriate headers (including CORS for frontend requests), and maps incoming requests to their respective controllers.
- **Workflow & Rule Engine (`workflow.js`)**: Executes business calculations (days, pricing, deposits), checks for double-bookings, and coordinates DB changes based on status transitions.
- **FAQ Matching Engine (`faq.js`)**: Processes incoming user inquiries using character/keyword token matches against the local FAQ database to return immediate answers or flag handover.

### 3. Data Layer (`db.js`)
- **Persistence Wrapper**: A lightweight relational database facade that simulates SQL commands (Select, Insert, Update, Inner Joins, and Foreign Key integrity checks). It reads and writes JSON collection files to the disk asynchronously to ensure data is preserved across server restarts.

### 4. External Simulator
- **Notification Queue**: Because real WhatsApp Business APIs or Email APIs require active credentials and monthly fees, the backend records outgoing message payloads to an internal logs collection. This allows testing and verification that the notifications are formatted and triggered at the correct lifecycle events.

---

## 3. Integration Protocols & Contracts
- **Data Exchange Format**: All requests and responses are exchanged strictly as `application/json`.
- **CORS Handling**: Cross-Origin Resource Sharing is enabled for all HTTP methods (`GET`, `POST`, `OPTIONS`) to allow communication from any frontend host address.
- **Authentication (Concept)**: For this prototype, roles are simulated via headers or user profiles passed in payloads.
