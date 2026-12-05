# 🏡 NivaasConnect
### A SQL-First, Full-Stack Residential Community Management Platform

<p align="center">
  <strong>One connected platform for residents, administrators, and security teams.</strong>
</p>

<p align="center">
  <img alt="Python" src="https://img.shields.io/badge/Python-3.x-3776AB?logo=python&logoColor=white">
  <img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-REST%20API-009688?logo=fastapi&logoColor=white">
  <img alt="React" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white">
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-18-4169E1?logo=postgresql&logoColor=white">
  <img alt="License" src="https://img.shields.io/badge/Architecture-Layered-blue">
</p>

NivaasConnect is a full-stack web application for managing the operational workflows of residential societies and apartment communities. It brings apartment records, resident onboarding, maintenance billing, payments, complaints, visitor activity, facility reservations, and society events into a single system.

The project is built with a **SQL-first mindset**: PostgreSQL is the source of truth, the FastAPI backend owns business rules and data access, and the React frontend consumes versioned REST endpoints.

> **Project focus:** relational database design, REST API development, authentication and authorization, transaction-safe workflows, and maintainable separation of concerns.

---

## Contents

- [Problem & Goals](#-problem--goals)
- [Features](#-features)
- [Technology Stack](#-technology-stack)
- [Architecture](#-architecture)
- [Database Design](#-database-design)
- [Entity Relationship Diagram](#-entity-relationship-diagram)
- [Key Engineering Workflows](#-key-engineering-workflows)
- [REST API Reference](#-rest-api-reference)
- [Security Design](#-security-design)
- [Repository Structure](#-repository-structure)
- [Local Development](#-local-development)
- [Database Setup](#-database-setup)
- [Testing & Quality Checks](#-testing--quality-checks)
- [Deployment Architecture](#-deployment-architecture)
- [Engineering Notes & Future Work](#-engineering-notes--future-work)

---

## 🎯 Problem & Goals

Residential communities often coordinate day-to-day work through disconnected spreadsheets, phone calls, paper records, and messaging groups. That makes it harder to maintain consistent information, trace requests, and understand the current status of operational tasks.

NivaasConnect aims to provide a centralized application with:

- A shared, relational data model for society operations.
- Role-aware access for administrators, residents, and security personnel.
- Explicit workflows for registration, visitor handling, complaints, payments, and bookings.
- Backend validation and database constraints to protect data integrity.
- Reporting endpoints for financial and operational visibility.

---

## ✨ Features

| Area | Capabilities represented in the application |
|---|---|
| Identity & access | Login, logout, current-user lookup, account creation, role checks |
| Apartments | Create, view, update, and delete apartment records |
| Resident onboarding | Public apartment lookup, registration request, admin review and approval/rejection |
| Residents | Resident directory and individual resident records, including own-profile access |
| Maintenance | Maintenance bills, bill status, and resident-scoped bill access |
| Payments | Payment records associated with maintenance bills |
| Complaints | Create and manage complaints with resident-aware access |
| Visitors | Visitor records, resident directory for the gate workflow, approval, and checkout |
| Security | Security guard records and security dashboard |
| Vendors | Vendor and service-provider records |
| Facilities | Facility records and availability-related management |
| Facility bookings | Create bookings, view bookings, and admin status updates |
| Society events | Create, view, update, and delete community events |
| Dashboards | Admin, Resident, and Security dashboard endpoints |
| Financial reports | Financial summary, monthly collections, outstanding dues, payment-method summary |
| Audit trail | Query audit records by table and operation |

*The table describes backend capabilities visible in the current repository. It does not imply that every possible workflow has been externally deployed or production-validated.*

---

## 🧰 Technology Stack

### Frontend

- **React 19** — Component-driven user interface.
- **Vite 8** — Frontend development server and production bundler.
- **JavaScript (ES modules)** — Frontend application logic.
- **React Router** — Client-side routing.
- **Lucide React** — Icon components.
- **Fetch API** — HTTP communication with the backend.

### Backend

- **Python** — Application language.
- **FastAPI** — Asynchronous REST API framework.
- **Pydantic / Pydantic Settings** — Request schemas and environment-based configuration.
- **Psycopg 3** — PostgreSQL driver and connection-pool integration.
- **PyJWT** — JWT creation and verification.
- **pwdlib + Argon2** — Password hashing and verification.
- **Uvicorn** — ASGI application server.

### Database

- **PostgreSQL 18** — Relational database engine.
- **SQL** — Schema definition, joins, aggregation, views, indexes, and transactions.
- **PL/pgSQL** — Database trigger functions.
- **JSONB** — Structured old/new row data in audit records.
- **Row-Level Security (RLS)** — Enabled by the Supabase setup script.

### Developer Tooling

- Git and GitHub
- Ubuntu / Linux
- Visual Studio Code
- npm
- Python virtual environments
- pytest

---

## 🏛️ Architecture

NivaasConnect uses a layered client-server architecture. Each layer has a defined responsibility.

```mermaid
flowchart TB
    U["Browser / User"]
    FE["React 19 + Vite Frontend"]
    API["FastAPI REST API<br/>/api/v1"]
    AUTH["Authentication & Role Dependencies"]
    SCHEMA["Pydantic Request / Response Schemas"]
    SERVICE["Service Layer<br/>Business & Query Logic"]
    DBPOOL["Psycopg 3 Connection Pool"]
    DB[("PostgreSQL 18")]
    U --> FE
    FE <-->|"HTTPS / JSON + Cookie"| API
    API --> AUTH
    API --> SCHEMA
    AUTH --> SERVICE
    SCHEMA --> SERVICE
    SERVICE --> DBPOOL
    DBPOOL <--> DB
```

### Request lifecycle

1. A user interacts with a React page.
2. The frontend API client sends an HTTP request to the configured API base URL.
3. The browser includes the authentication cookie when `credentials: 'include'` is enabled.
4. FastAPI dependencies authenticate the request and enforce role/resource access.
5. Pydantic validates request data and response models where declared.
6. The route delegates database operations to a service module or performs a focused query.
7. Psycopg executes parameterized SQL using the application connection pool.
8. FastAPI returns a JSON response or an appropriate HTTP error.
9. The frontend updates the relevant view.

**Database access is backend-only.** The React application does not connect directly to PostgreSQL.

### Backend layering

- `app/api/v1/`: HTTP routes, endpoint dependencies, and HTTP status handling.
- `app/schemas/`: Input validation and response models.
- `app/services/`: Resource-specific business and database operations.
- `app/db/`: Connection-pool and database connection setup.
- `app/core/`: Application settings and security utilities.

---

## 🗃️ Database Design

PostgreSQL is the system of record. The schema uses primary keys, foreign keys, uniqueness rules, check constraints, and indexes to represent the relationships and business rules of the application.

### Core tables

| Table | Primary responsibility |
|---|---|
| `apartments` | Building, flat, and floor details |
| `residents` | Resident identity and apartment association |
| `user_accounts` | Login identity, password hash, role, and linked resident/guard |
| `vendors` | Service-provider details |
| `security_guards` | Security personnel and shift details |
| `maintenance_bills` | Apartment-level monthly bills |
| `payments` | Payments associated with maintenance bills |
| `complaints` | Resident complaints, priority, category, status, and optional vendor |
| `visitor_logs` | Visitor entry, approval, guard, and checkout information |
| `facilities` | Shared society facilities and booking fees |
| `facility_bookings` | Resident reservations of facilities |
| `society_events` | Community event details and creator attribution |
| `resident_registration_requests` | Pending/approved/rejected resident onboarding requests |
| `audit_logs` | Audit records for selected table operations |

### Entity Relationship Diagram

The following ER diagram is based on the current SQL setup and migrations. It shows the principal foreign-key relationships; `audit_logs` is intentionally excluded from the relationship lines because it stores generic table/record identifiers rather than a foreign key to every audited table.

```mermaid
erDiagram
    APARTMENTS {
        int apartment_id PK
        varchar building_name
        varchar flat_number
        int floor_number
    }
    RESIDENTS {
        int resident_id PK
        varchar full_name
        varchar email UK
        varchar phone
        int apartment_id FK
    }
    USER_ACCOUNTS {
        int account_id PK
        varchar username UK
        text password_hash
        varchar role
        int resident_id FK,UK
        int guard_id FK,UK
        boolean is_active
    }
    SECURITY_GUARDS {
        int guard_id PK
        varchar full_name
        varchar phone UK
        varchar shift_name
        boolean is_active
    }
    VENDORS {
        int vendor_id PK
        varchar vendor_name
        varchar service_category
        varchar email UK
        boolean is_active
    }
    MAINTENANCE_BILLS {
        int bill_id PK
        int apartment_id FK
        date billing_month
        numeric amount
        date due_date
        varchar bill_status
    }
    PAYMENTS {
        int payment_id PK
        int bill_id FK
        numeric amount
        varchar payment_method
        varchar payment_status
        varchar transaction_reference UK
    }
    COMPLAINTS {
        int complaint_id PK
        int resident_id FK
        int vendor_id FK
        varchar category
        varchar priority
        varchar complaint_status
        timestamptz resolved_at
    }
    VISITOR_LOGS {
        int visitor_id PK
        int resident_id FK
        int guard_id FK
        varchar visitor_name
        timestamptz entry_time
        timestamptz exit_time
        varchar approval_status
    }
    FACILITIES {
        int facility_id PK
        varchar facility_name UK
        int capacity
        numeric booking_fee
    }
    FACILITY_BOOKINGS {
        int booking_id PK
        int facility_id FK
        int resident_id FK
        timestamptz start_time
        timestamptz end_time
        varchar booking_status
    }
    SOCIETY_EVENTS {
        int event_id PK
        int legacy_created_by_resident_id FK
        int created_by_account_id FK
        varchar event_title
        timestamptz start_time
        timestamptz end_time
        varchar event_status
    }
    RESIDENT_REGISTRATION_REQUESTS {
        int request_id PK
        int apartment_id FK
        int reviewed_by FK
        varchar email
        varchar username
        text password_hash
        varchar status
        timestamptz reviewed_at
    }
    AUDIT_LOGS {
        bigint audit_id PK
        text table_name
        text record_id
        varchar operation
        int actor_account_id FK
        jsonb old_data
        jsonb new_data
    }

    APARTMENTS ||--o{ RESIDENTS : contains
    APARTMENTS ||--o{ MAINTENANCE_BILLS : billed_for
    RESIDENTS o|--o| USER_ACCOUNTS : linked_account
    SECURITY_GUARDS o|--o| USER_ACCOUNTS : linked_account
    MAINTENANCE_BILLS ||--o{ PAYMENTS : receives
    RESIDENTS ||--o{ COMPLAINTS : raises
    VENDORS o|--o{ COMPLAINTS : assigned_to
    RESIDENTS ||--o{ VISITOR_LOGS : host
    SECURITY_GUARDS ||--o{ VISITOR_LOGS : records
    FACILITIES ||--o{ FACILITY_BOOKINGS : reserved_in
    RESIDENTS ||--o{ FACILITY_BOOKINGS : books
    RESIDENTS o|--o{ SOCIETY_EVENTS : legacy_creator
    USER_ACCOUNTS o|--o{ SOCIETY_EVENTS : account_creator
    APARTMENTS ||--o{ RESIDENT_REGISTRATION_REQUESTS : requested_for
    USER_ACCOUNTS o|--o{ RESIDENT_REGISTRATION_REQUESTS : reviewed_by
    USER_ACCOUNTS o|--o{ AUDIT_LOGS : actor
```

**Relationship notes**

- One apartment can be associated with multiple resident records and maintenance bills.
- One maintenance bill can have multiple payment records, enabling partial-payment tracking.
- A complaint belongs to a resident and may optionally reference a vendor.
- Visitor records reference both the resident being visited and the security guard recording the visit.
- A facility booking references one facility and one resident.
- User accounts link to a resident or a security guard according to the account role. Admin accounts have neither link.
- Society events preserve legacy resident creator references while new event records can reference the authenticated creator account. A database check constraint requires exactly one creator source.
- Registration requests reference the selected apartment and optionally the reviewing admin account.
- Audit rows store generic table and record identifiers; the actor account is a separate optional foreign key.

### Database concepts demonstrated

- Primary keys and identity columns.
- Foreign keys and referential integrity.
- Unique and composite unique constraints.
- Check constraints for enumerated statuses and valid time/amount ranges.
- One-to-many and optional relationships.
- Joins, including inner and left joins.
- Aggregations with `SUM()`, `GROUP BY`, and filtered aggregates.
- Views for reusable financial calculations.
- Indexes on frequently filtered or joined columns.
- Transactions and row-level locking in critical workflows.
- PL/pgSQL trigger functions.
- JSONB audit records.
- Supabase RLS enablement and Data API privilege revocation.

### Financial reporting view

The migration creates `v_bill_financials`, which combines maintenance bills, apartments, and payments. It calculates:

- Total completed payment amount.
- Outstanding amount, floored at zero.
- Whether a bill is overdue based on due date and completed payments.

The view uses `LEFT JOIN` so a bill remains in the result even if it has no payment records, and `COALESCE` to treat a missing payment sum as zero.

### Database automation

The setup includes PostgreSQL trigger functions for:

- Maintaining complaint `resolved_at` timestamps when the complaint enters or leaves a resolved/closed state.
- Recalculating a bill's payment status after payment inserts, updates, or deletes.
- Recording insert, update, and delete operations on selected tables in `audit_logs`.

The audit function removes `password_hash` from user-account audit JSON before storing it.

---

## 🔁 Key Engineering Workflows

### 1. Resident registration and approval

A visitor can submit a registration request without immediately receiving an account. The backend validates the selected apartment, checks for duplicate email/username use, hashes the password, and stores the request as pending.

An administrator reviews the request. Approval creates the resident and linked user account inside a database transaction. Rejection marks the request as rejected. In both cases, the temporary request password hash is cleared after review.

```mermaid
flowchart TD
    A["Visitor selects apartment and submits details"] --> B["POST /registration/requests"]
    B --> C["Validate input and apartment"]
    C --> D["Check existing email and username"]
    D --> E["Hash password with Argon2"]
    E --> F["Persist Pending registration"]
    F --> G["Admin reviews request"]
    G --> H{"Approve?"}
    H -->|Yes| I["Transaction: insert resident"]
    I --> J["Insert linked Resident user account"]
    J --> K["Mark request Approved and clear request hash"]
    H -->|No| L["Mark request Rejected and clear request hash"]
```

### 2. Authentication

The login endpoint verifies the submitted password against the stored Argon2 hash and checks that the account is active. On success, the backend sets a signed JWT in an **HttpOnly cookie**. The frontend API client uses `credentials: 'include'`, so browser JavaScript does not need to read the token.

### 3. Maintenance and payments

Maintenance bills are associated with apartments. Payment records reference a bill, and the database trigger recalculates the bill status when payment records change. The financial reporting view exposes paid and outstanding amounts for reporting endpoints.

### 4. Visitor entry and checkout

Admin and Security roles can access visitor workflows. A security user operates within the guard identity linked to their account. Visitor approval and checkout endpoints apply guard-scoped filtering/validation in the service layer.

### 5. Facility booking

Residents can create bookings for themselves; administrators can create bookings for a specified resident and update booking status. The service layer checks facility existence, active status, and booking-time conflicts before creating a reservation.

---

## 🔌 REST API Reference

Base URL (local development):

```text
http://localhost:8000/api/v1
```

The backend exposes interactive OpenAPI documentation at `/docs` and the OpenAPI schema at `/openapi.json` while running.

**Role abbreviations:** Public = no authenticated user dependency on the route; Admin = administrator; Resident = resident; Security = security user; Authenticated = role/resource access dependency. The API's actual dependencies remain authoritative.

### Health

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/health` | Public | Check API and database connectivity |

### Authentication

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/auth/login` | Public | Authenticate and set HttpOnly JWT cookie |
| POST | `/auth/logout` | Public | Clear authentication cookie |
| GET | `/auth/me` | Authenticated | Return current user |
| POST | `/auth/accounts` | Admin | Create a Resident or Security account linked to an existing record |

### Resident registration

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/registration/apartments` | Public | List apartments for the registration form |
| POST | `/registration/requests` | Public | Submit a registration request |
| GET | `/registration/requests` | Admin | List registration requests |
| PATCH | `/registration/requests/{request_id}` | Admin | Approve or reject a request |

### Apartments

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/apartments` | Admin | List apartments |
| POST | `/apartments` | Admin | Create apartment |
| GET | `/apartments/{apartment_id}` | Admin | Get apartment |
| PUT | `/apartments/{apartment_id}` | Admin | Update apartment |
| DELETE | `/apartments/{apartment_id}` | Admin | Delete apartment |

### Residents

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/residents` | Authenticated/resource access | List residents |
| POST | `/residents` | Authenticated/resource access | Create resident |
| GET | `/residents/me` | Resident | Get own resident profile |
| GET | `/residents/{resident_id}` | Authenticated/resource access | Get resident |
| PUT | `/residents/{resident_id}` | Authenticated/resource access | Update resident |
| DELETE | `/residents/{resident_id}` | Authenticated/resource access | Delete resident |

### Complaints

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/complaints` | Admin, Resident | List complaints (resident results are scoped) |
| POST | `/complaints` | Admin, Resident | Create complaint |
| GET | `/complaints/{complaint_id}` | Admin, Resident | Get complaint (resident-scoped) |
| PUT | `/complaints/{complaint_id}` | Admin, Resident | Update complaint |
| DELETE | `/complaints/{complaint_id}` | Admin, Resident | Delete complaint (resident-scoped) |

### Maintenance bills

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/maintenance-bills` | Admin, Resident | List bills (resident-scoped) |
| POST | `/maintenance-bills` | Admin | Create bill |
| GET | `/maintenance-bills/{bill_id}` | Admin, Resident | Get bill (resident-scoped) |
| PUT | `/maintenance-bills/{bill_id}` | Admin | Update bill |
| DELETE | `/maintenance-bills/{bill_id}` | Admin | Delete bill |

### Payments

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/payments` | Admin, Resident | List payments (resident-scoped) |
| POST | `/payments` | Admin | Create payment record |
| GET | `/payments/{payment_id}` | Admin, Resident | Get payment (resident-scoped) |

### Visitors

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/visitors` | Admin, Security | List visitor records (guard-scoped for Security) |
| GET | `/visitors/resident-directory` | Admin, Security | List resident directory for visitor workflow |
| POST | `/visitors` | Admin, Security | Create visitor record |
| GET | `/visitors/{visitor_id}` | Admin, Security | Get visitor record (guard-scoped for Security) |
| PUT | `/visitors/{visitor_id}/approval` | Admin, Security | Update visitor approval |
| POST | `/visitors/{visitor_id}/checkout` | Admin, Security | Check visitor out |

### Facilities and bookings

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/facilities` | Authenticated/resource access | List facilities |
| POST | `/facilities` | Authenticated/resource access | Create facility |
| GET | `/facilities/{facility_id}` | Authenticated/resource access | Get facility |
| PUT | `/facilities/{facility_id}` | Authenticated/resource access | Update facility |
| DELETE | `/facilities/{facility_id}` | Authenticated/resource access | Delete facility |
| GET | `/facility-bookings` | Admin, Resident | List bookings (resident-scoped) |
| POST | `/facility-bookings` | Admin, Resident | Create booking |
| GET | `/facility-bookings/{booking_id}` | Admin, Resident | Get booking (resident-scoped) |
| PUT | `/facility-bookings/{booking_id}/status` | Admin | Update booking status |

### Society events

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/society-events` | Authenticated/resource access | List events |
| POST | `/society-events` | Admin | Create event |
| GET | `/society-events/{event_id}` | Authenticated/resource access | Get event |
| PUT | `/society-events/{event_id}` | Admin | Update event |
| DELETE | `/society-events/{event_id}` | Admin | Delete event |

### Vendors and security guards

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/vendors` | Authenticated/resource access | List vendors |
| POST | `/vendors` | Authenticated/resource access | Create vendor |
| GET | `/vendors/{vendor_id}` | Authenticated/resource access | Get vendor |
| PUT | `/vendors/{vendor_id}` | Authenticated/resource access | Update vendor |
| DELETE | `/vendors/{vendor_id}` | Authenticated/resource access | Delete vendor |
| GET | `/security-guards` | Authenticated/resource access | List guards |
| POST | `/security-guards` | Authenticated/resource access | Create guard |
| GET | `/security-guards/me` | Security | Get own guard profile |
| GET | `/security-guards/{guard_id}` | Authenticated/resource access | Get guard |
| PUT | `/security-guards/{guard_id}` | Authenticated/resource access | Update guard |
| DELETE | `/security-guards/{guard_id}` | Authenticated/resource access | Delete guard |

### Dashboards, reports, and audit logs

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/dashboards/admin` | Admin | Admin dashboard data |
| GET | `/dashboards/resident` | Resident | Resident dashboard data |
| GET | `/dashboards/security` | Security | Security dashboard data |
| GET | `/reports/financial-summary` | Admin | Financial summary |
| GET | `/reports/monthly-collections` | Admin | Monthly collections (configurable months) |
| GET | `/reports/outstanding-dues` | Admin | Outstanding dues |
| GET | `/reports/payment-methods` | Admin | Payment method summary |
| GET | `/audit-logs` | Admin | List audit entries with optional table/operation filters |

List endpoints that accept pagination use `limit` and `offset` query parameters (normally defaulting to 50 rows and limiting a page to 100 rows).

> For exact request and response schemas, validation rules, and generated endpoint details, use the live Swagger UI at `/docs`. The route table above documents the registered route surface; it is not a replacement for the generated OpenAPI contract.

---

## 🔐 Security Design

Security controls implemented in the current backend/database code include:

- **Argon2 password hashing:** passwords are hashed before storage and verified during login.
- **HttpOnly JWT cookie:** the login token is set as an HttpOnly cookie rather than returned to frontend JavaScript.
- **Cookie configuration:** Secure and SameSite behavior is controlled through backend settings; production should use HTTPS and a Secure cookie.
- **Role dependencies:** protected routes use role-based dependencies and resource-access checks.
- **Resident/guard scoping:** selected endpoints filter data using the authenticated resident or guard identity.
- **Pydantic validation:** request payloads are validated at the API boundary.
- **Parameterized SQL:** database calls use bound parameters rather than string-concatenated user input.
- **Database constraints:** uniqueness, foreign keys, and check constraints enforce important invariants.
- **Audit password redaction:** the audit trigger removes user password hashes from audit JSON.
- **Supabase API lockdown:** the setup script enables RLS on public tables and revokes table/sequence privileges from `anon` and `authenticated` roles; the backend connects through its configured database role.

**Production hardening to review before public deployment:** HTTPS and secure cookie settings, secrets management, database least-privilege roles, backup/restore, rate limiting, CSRF protections appropriate to the cookie deployment model, monitoring, and migration automation.

---

## 📁 Repository Structure

```text
NivaasConnect/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── dependencies.py
│   │   │   └── v1/
│   │   │       ├── router.py
│   │   │       ├── auth.py
│   │   │       ├── registrations.py
│   │   │       ├── apartments.py
│   │   │       ├── residents.py
│   │   │       ├── complaints.py
│   │   │       ├── maintenance_bills.py
│   │   │       ├── payments.py
│   │   │       ├── visitors.py
│   │   │       ├── facilities.py
│   │   │       ├── facility_bookings.py
│   │   │       ├── society_events.py
│   │   │       ├── vendors.py
│   │   │       ├── security_guards.py
│   │   │       ├── dashboards.py
│   │   │       ├── reports.py
│   │   │       └── audit_logs.py
│   │   ├── core/             # Settings and security utilities
│   │   ├── db/               # Psycopg connection pool
│   │   ├── schemas/          # Pydantic schemas
│   │   ├── services/         # Resource/business logic
│   │   └── main.py           # FastAPI application entry point
│   ├── scripts/
│   ├── tests/
│   ├── .env.example
│   └── requirements.txt
│
├── database/
│   ├── schema/               # PostgreSQL table definitions and indexes
│   ├── seeds/                # Demo data
│   ├── migrations/           # Incremental schema changes
│   ├── queries/              # Reusable SQL queries/reports
│   └── supabase_setup.sql    # Consolidated empty-database setup
│
├── frontend/
│   ├── src/
│   │   ├── api/              # API client and resource functions
│   │   ├── auth/             # Auth context/provider and roles
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   ├── landing/
│   │   │   ├── login/
│   │   │   ├── resident/
│   │   │   └── security/
│   │   ├── routes/
│   │   └── App.jsx
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

---

## 🛠️ Local Development

### Prerequisites

- Python version compatible with the backend dependencies.
- Node.js and npm compatible with the installed Vite version.
- PostgreSQL 18, or a configured PostgreSQL-compatible Supabase database.
- Git.

### 1. Clone the repository

```bash
git clone https://github.com/shanviMatrix/NivaasConnect.git
cd NivaasConnect
```

### 2. Configure the backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Edit `backend/.env` and set the database connection values and a long, random JWT secret. The backend reads settings with the `NIVAAS_` prefix.

Important settings:

| Variable | Purpose |
|---|---|
| `NIVAAS_DB_HOST` | PostgreSQL host |
| `NIVAAS_DB_PORT` | PostgreSQL port (default 5432) |
| `NIVAAS_DB_NAME` | Database name |
| `NIVAAS_DB_USER` | Database user |
| `NIVAAS_DB_PASSWORD` | Database password |
| `NIVAAS_JWT_SECRET` | Secret used to sign JWTs |
| `NIVAAS_JWT_ALGORITHM` | JWT signing algorithm |
| `NIVAAS_ACCESS_TOKEN_EXPIRE_MINUTES` | Token lifetime |
| `NIVAAS_AUTH_COOKIE_SECURE` | Set `true` behind HTTPS in production |
| `NIVAAS_AUTH_COOKIE_SAMESITE` | Cookie SameSite policy |
| `NIVAAS_CORS_ORIGINS` | Allowed frontend origins |

Start the backend from the `backend/` directory:

```bash
uvicorn app.main:app --reload
```

Backend root: `http://localhost:8000`

Health check: `http://localhost:8000/api/v1/health`

Swagger UI: `http://localhost:8000/docs`

### 3. Configure the frontend

Open a second terminal:

```bash
cd NivaasConnect/frontend
npm install
```

Create `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

Start Vite:

```bash
npm run dev
```

The Vite development server prints the local frontend URL in the terminal (typically `http://localhost:5173`).

### 4. Build the frontend

```bash
npm run build
```

The production bundle is generated in `frontend/dist/`.

---

## 🧱 Database Setup

The repository contains individual schema, seed, and migration SQL files, as well as a consolidated `database/supabase_setup.sql` for an **empty Supabase database**.

The consolidated setup script is intended to be executed once in the Supabase SQL Editor against a new/empty database. It wraps setup in a transaction and includes schema creation, demo seed data, migrations, audit/trigger setup, and Supabase Data API lockdown.

For a local PostgreSQL installation, follow the SQL file ordering documented in `database/README.md` and inspect the schema/migration files before applying them. Seed files are for initial sample data and should not be rerun against an already seeded database.

**Do not run the consolidated setup script on an existing database.** It is designed for an empty database, not as a repeatable migration command.

Never commit `.env` files, passwords, JWT secrets, database credentials, or virtual environments.

---

## 🧪 Testing & Quality Checks

Run backend tests from `backend/`:

```bash
source .venv/bin/activate
pytest -v
```

Compile-check backend Python modules:

```bash
python -m compileall -q app
```

Run frontend linting and production build from `frontend/`:

```bash
npm run lint
npm run build
```

Use Swagger UI or an API client to validate endpoint behavior, status codes, request validation, and role restrictions.

---

## ☁️ Deployment Architecture

The following is a **proposed production deployment topology**, not a claim that the repository is currently deployed to these services.

```mermaid
flowchart TB
    CLIENT["Residents / Admin / Security<br/>Web Browser"]
    DNS["DNS + HTTPS"]
    HOST["Static Frontend Hosting<br/>React build: frontend/dist"]
    EDGE["HTTPS Reverse Proxy / API Gateway"]
    APP["FastAPI Application<br/>Uvicorn workers"]
    DBNET["Private Database Network"]
    PG[("Managed PostgreSQL 18<br/>Backups + Restricted Access")]
    OBS["Application Logs<br/>Metrics + Error Monitoring"]

    CLIENT --> DNS
    DNS --> HOST
    CLIENT -->|"API requests + HttpOnly cookie"| EDGE
    EDGE --> APP
    APP --> DBNET
    DBNET --> PG
    APP --> OBS
```

### Deployment responsibilities

| Component | Responsibility |
|---|---|
| Static frontend host | Serves the compiled React application |
| HTTPS ingress / reverse proxy | Terminates TLS and forwards API requests |
| FastAPI service | Runs application routes, validation, authorization, and business logic |
| PostgreSQL service | Stores application data and executes SQL/trigger logic |
| Secrets manager / environment | Supplies database credentials and JWT signing secret |
| Monitoring and backups | Supports diagnostics and recovery |

### Production configuration checklist

- Serve frontend and backend over HTTPS.
- Set `NIVAAS_AUTH_COOKIE_SECURE=true`.
- Configure `NIVAAS_CORS_ORIGINS` with the exact frontend origin(s).
- Keep PostgreSQL inaccessible from the public internet where possible.
- Use a least-privilege database account for the application.
- Store secrets in the hosting provider's secret manager.
- Configure database backups and test restoration.
- Add monitoring, structured logs, and deployment health checks.
- Apply database migrations as a controlled release step.

---

## 🧭 Engineering Notes & Future Work

### Current design strengths

- Clear frontend/backend/database separation.
- SQL-first relational model with explicit constraints.
- Resource-specific FastAPI routers and service modules.
- Reusable frontend API client.
- HttpOnly cookie-based JWT handling.
- Role-aware and resource-aware endpoint dependencies.
- Transactional resident approval workflow.
- Database triggers for selected derived state and audit behavior.
- Financial reporting view and reporting endpoints.

### Potential next steps

- Add broader automated integration tests for role isolation and transaction rollback.
- Introduce a formal, versioned migration runner for all environments.
- Add rate limiting and abuse protection to public authentication/registration endpoints.
- Add CSRF protection appropriate to the cookie-based authentication model.
- Add structured logging, metrics, and error monitoring.
- Add pagination/filtering standards across all collection endpoints.
- Review concurrency behavior for overlapping facility bookings at the database level.
- Add CI checks for linting, tests, and frontend builds.
- Containerize the backend and frontend for reproducible deployment.

---

## 👩‍💻 Project

**NivaasConnect** — Full-Stack Society & Apartment Management Platform

**Repository:** [github.com/shanviMatrix/NivaasConnect](https://github.com/shanviMatrix/NivaasConnect)

**Built with:** React · FastAPI · PostgreSQL · SQL

*Designed around the idea that good software starts with a well-structured data model, clear system boundaries, and reliable workflows.*
