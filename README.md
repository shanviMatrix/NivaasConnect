# NivaasConnect

A SQL-first apartment and society management web application.

## Technology Stack
- Backend: Python, FastAPI, PostgreSQL 18, Psycopg 3, Pydantic, JWT, Argon2
- Frontend: React, Vite, TypeScript, Tailwind CSS, shadcn/ui, Lucide React

## Features
- Role-based authentication and authorization
- Apartment and resident management
- Vendor and security guard management
- Maintenance bills and payments
- Complaint management
- Visitor entry, approval and checkout
- Facilities and facility bookings
- Society events
- Admin, Resident and Security dashboards
- Financial reports
- Database triggers and audit logs

## Project Structure
- backend/ — FastAPI application and tests
- database/schema/ — PostgreSQL table definitions
- database/seeds/ — Sample data
- database/migrations/ — Database migrations
- database/queries/ — SQL reports and reusable queries
- frontend/ — React application
- docs/ — Project documentation

## Setup
See backend/README.md and database/README.md.

## API Documentation
When the backend is running, visit /docs.

## Testing
Run from the backend directory:
- Activate the virtual environment.
- Run pytest -q.

Never commit .env files, credentials or virtual environments.
