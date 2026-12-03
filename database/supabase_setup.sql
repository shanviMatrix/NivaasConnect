-- NivaasConnect: full setup for an EMPTY Supabase database.
-- Paste into Supabase > SQL Editor and click Run, once.
-- Generated from database/schema, seeds and migrations; edit those files, not this one.
-- Runs as one transaction: if any statement fails, nothing is created.

BEGIN;

-- ===== schema/01_apartments.sql
CREATE TABLE apartments (
    apartment_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    building_name VARCHAR(100) NOT NULL,
    flat_number VARCHAR(20) NOT NULL,
    floor_number INTEGER CHECK (floor_number >= 0),
    UNIQUE (building_name, flat_number)
);


-- ===== schema/02_residents.sql
CREATE TABLE residents (
    resident_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    phone VARCHAR(15),
    apartment_id INTEGER NOT NULL REFERENCES apartments(apartment_id)
);


-- ===== schema/03_vendors.sql
CREATE TABLE IF NOT EXISTS vendors (
    vendor_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    vendor_name VARCHAR(120) NOT NULL,
    service_category VARCHAR(80) NOT NULL,
    phone VARCHAR(15),
    email VARCHAR(150) UNIQUE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);


-- ===== schema/04_security_guards.sql
CREATE TABLE IF NOT EXISTS security_guards (
    guard_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    phone VARCHAR(15) NOT NULL UNIQUE,
    shift_name VARCHAR(20) NOT NULL
        CHECK (shift_name IN ('Morning', 'Evening', 'Night', 'Rotational')),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);


-- ===== schema/05_maintenance_bills.sql
CREATE TABLE IF NOT EXISTS maintenance_bills (
    bill_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    apartment_id INTEGER NOT NULL
        REFERENCES apartments(apartment_id),
    billing_month DATE NOT NULL,
    amount NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
    due_date DATE NOT NULL,
    bill_status VARCHAR(20) NOT NULL DEFAULT 'Unpaid'
        CHECK (bill_status IN ('Unpaid', 'Partially Paid', 'Paid', 'Overdue')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (apartment_id, billing_month)
);


-- ===== schema/06_payments.sql
CREATE TABLE IF NOT EXISTS payments (
    payment_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    bill_id INTEGER NOT NULL
        REFERENCES maintenance_bills(bill_id),
    amount NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
    payment_date TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    payment_method VARCHAR(20) NOT NULL
        CHECK (payment_method IN ('Cash', 'UPI', 'Card', 'Bank Transfer')),
    transaction_reference VARCHAR(100) UNIQUE,
    payment_status VARCHAR(20) NOT NULL DEFAULT 'Completed'
        CHECK (payment_status IN ('Pending', 'Completed', 'Failed', 'Refunded'))
);


-- ===== schema/07_complaints.sql
CREATE TABLE IF NOT EXISTS complaints (
    complaint_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    resident_id INTEGER NOT NULL
        REFERENCES residents(resident_id),
    vendor_id INTEGER
        REFERENCES vendors(vendor_id),
    title VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(50) NOT NULL
        CHECK (category IN (
            'Plumbing', 'Electrical', 'Cleaning', 'Lift',
            'Parking', 'Security', 'Common Area', 'Other'
        )),
    priority VARCHAR(15) NOT NULL DEFAULT 'Medium'
        CHECK (priority IN ('Low', 'Medium', 'High', 'Urgent')),
    complaint_status VARCHAR(20) NOT NULL DEFAULT 'Open'
        CHECK (complaint_status IN (
            'Open', 'Assigned', 'In Progress', 'Resolved', 'Closed'
        )),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMPTZ,
    CHECK (resolved_at IS NULL OR resolved_at >= created_at)
);


-- ===== schema/08_visitor_logs.sql
CREATE TABLE IF NOT EXISTS visitor_logs (
    visitor_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    resident_id INTEGER NOT NULL
        REFERENCES residents(resident_id),
    guard_id INTEGER NOT NULL
        REFERENCES security_guards(guard_id),
    visitor_name VARCHAR(100) NOT NULL,
    visitor_phone VARCHAR(15),
    purpose VARCHAR(200) NOT NULL,
    entry_time TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    exit_time TIMESTAMPTZ,
    approval_status VARCHAR(15) NOT NULL DEFAULT 'Pending'
        CHECK (approval_status IN ('Pending', 'Approved', 'Denied')),
    CHECK (exit_time IS NULL OR exit_time >= entry_time)
);


-- ===== schema/09_facilities.sql
CREATE TABLE IF NOT EXISTS facilities (
    facility_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    facility_name VARCHAR(100) NOT NULL UNIQUE,
    location_description VARCHAR(150),
    capacity INTEGER CHECK (capacity > 0),
    booking_fee NUMERIC(10, 2) NOT NULL DEFAULT 0
        CHECK (booking_fee >= 0),
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);


-- ===== schema/10_facility_bookings.sql
CREATE TABLE IF NOT EXISTS facility_bookings (
    booking_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    facility_id INTEGER NOT NULL
        REFERENCES facilities(facility_id),
    resident_id INTEGER NOT NULL
        REFERENCES residents(resident_id),
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ NOT NULL,
    booking_status VARCHAR(20) NOT NULL DEFAULT 'Pending'
        CHECK (booking_status IN (
            'Pending', 'Approved', 'Rejected', 'Cancelled', 'Completed'
        )),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CHECK (end_time > start_time)
);


-- ===== schema/11_society_events.sql
CREATE TABLE IF NOT EXISTS society_events (
    event_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    event_title VARCHAR(150) NOT NULL,
    description TEXT,
    venue VARCHAR(150) NOT NULL,
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ NOT NULL,
    created_by INTEGER NOT NULL
        REFERENCES residents(resident_id),
    event_status VARCHAR(20) NOT NULL DEFAULT 'Planned'
        CHECK (event_status IN ('Planned', 'Ongoing', 'Completed', 'Cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CHECK (end_time > start_time)
);


-- ===== schema/12_indexes.sql
CREATE INDEX IF NOT EXISTS idx_bills_apartment
    ON maintenance_bills(apartment_id);

CREATE INDEX IF NOT EXISTS idx_payments_bill
    ON payments(bill_id);

CREATE INDEX IF NOT EXISTS idx_complaints_resident_status
    ON complaints(resident_id, complaint_status);

CREATE INDEX IF NOT EXISTS idx_complaints_vendor
    ON complaints(vendor_id);

CREATE INDEX IF NOT EXISTS idx_visitors_resident_entry
    ON visitor_logs(resident_id, entry_time DESC);

CREATE INDEX IF NOT EXISTS idx_visitors_guard
    ON visitor_logs(guard_id);

CREATE INDEX IF NOT EXISTS idx_bookings_facility_time
    ON facility_bookings(facility_id, start_time, end_time);

CREATE INDEX IF NOT EXISTS idx_bookings_resident
    ON facility_bookings(resident_id);

CREATE INDEX IF NOT EXISTS idx_events_start_time
    ON society_events(start_time);


-- ===== schema/13_user_accounts.sql
CREATE TABLE IF NOT EXISTS user_accounts (
    account_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    username VARCHAR(80) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,

    role VARCHAR(20) NOT NULL
        CHECK (role IN ('Admin', 'Resident', 'Security')),

    resident_id INTEGER UNIQUE
        REFERENCES residents(resident_id),

    guard_id INTEGER UNIQUE
        REFERENCES security_guards(guard_id),

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT user_accounts_role_link_check CHECK (
        (role = 'Admin' AND resident_id IS NULL AND guard_id IS NULL)
        OR
        (role = 'Resident' AND resident_id IS NOT NULL AND guard_id IS NULL)
        OR
        (role = 'Security' AND resident_id IS NULL AND guard_id IS NOT NULL)
    )
);


-- ================= DEMO SEED DATA =================
-- Must run before migration 001, which renames society_events.created_by.

-- ===== seeds/01_apartments.sql
INSERT INTO apartments (building_name, flat_number, floor_number)
VALUES
('A Block', '101', 1),
('A Block', '102', 1),
('B Block', '201', 2);


-- ===== seeds/02_residents.sql
INSERT INTO residents (full_name, email, phone, apartment_id)
VALUES
('Aarav Sharma', 'aarav@example.com', '9876500001', 1),
('Diya Verma', 'diya@example.com', '9876500002', 1),
('Kabir Singh', 'kabir@example.com', '9876500003', 2),
('Meera Gupta', 'meera@example.com', '9876500004', 3);


-- ===== seeds/03_vendors.sql
INSERT INTO vendors (vendor_name, service_category, phone, email)
VALUES
('Apex Plumbing Services', 'Plumbing', '9876511001', 'apex@example.com'),
('Bright Electrical Works', 'Electrical', '9876511002', 'bright@example.com'),
('CleanCare Services', 'Cleaning', '9876511003', 'cleancare@example.com');


-- ===== seeds/04_security_guards.sql
INSERT INTO security_guards (full_name, phone, shift_name)
VALUES
('Rajesh Kumar', '9876522001', 'Morning'),
('Amit Yadav', '9876522002', 'Night');


-- ===== seeds/05_maintenance_bills.sql
INSERT INTO maintenance_bills
(apartment_id, billing_month, amount, due_date, bill_status)
SELECT apartment_id, DATE '2026-10-01',
CASE WHEN flat_number = '201' THEN 1800 ELSE 1500 END,
DATE '2026-10-10',
CASE WHEN flat_number = '101' THEN 'Paid'
     WHEN flat_number = '102' THEN 'Partially Paid'
     ELSE 'Overdue' END
FROM apartments
WHERE (building_name = 'A Block' AND flat_number IN ('101','102'))
   OR (building_name = 'B Block' AND flat_number = '201');


-- ===== seeds/06_payments.sql
INSERT INTO payments
(bill_id, amount, payment_method, transaction_reference, payment_status)
SELECT mb.bill_id,
CASE WHEN a.flat_number = '101' THEN 1500 ELSE 500 END,
CASE WHEN a.flat_number = '101' THEN 'UPI' ELSE 'Cash' END,
CASE WHEN a.flat_number = '101' THEN 'NC-TXN-1001' ELSE 'NC-TXN-1002' END,
'Completed'
FROM maintenance_bills mb
JOIN apartments a ON a.apartment_id = mb.apartment_id
WHERE mb.billing_month = DATE '2026-10-01'
AND a.building_name = 'A Block'
AND a.flat_number IN ('101','102');


-- ===== seeds/07_complaints.sql
INSERT INTO complaints
(resident_id, vendor_id, title, description, category, priority, complaint_status)
SELECT r.resident_id, v.vendor_id, d.title, d.description,
d.category, d.priority, d.status
FROM (VALUES
('aarav@example.com', 'Apex Plumbing Services',
 'Water leakage in bathroom', 'Water is leaking from the bathroom tap.',
 'Plumbing', 'High', 'Assigned'),
('diya@example.com', 'Bright Electrical Works',
 'Corridor light not working', 'The corridor light near the flat is not working.',
 'Electrical', 'Medium', 'In Progress'),
('kabir@example.com', NULL,
 'Parking area cleanliness', 'Parking area needs proper cleaning.',
 'Cleaning', 'Low', 'Open')
) AS d(email, vendor_name, title, description, category, priority, status)
JOIN residents r ON r.email = d.email
LEFT JOIN vendors v ON v.vendor_name = d.vendor_name;


-- ===== seeds/08_visitor_logs.sql
INSERT INTO visitor_logs
(resident_id, guard_id, visitor_name, visitor_phone, purpose,
 entry_time, exit_time, approval_status)
SELECT r.resident_id, g.guard_id, d.visitor_name, d.visitor_phone,
d.purpose, CURRENT_TIMESTAMP - d.entry_offset,
CASE WHEN d.approval_status = 'Approved'
THEN CURRENT_TIMESTAMP - INTERVAL '30 minutes' ELSE NULL END,
d.approval_status
FROM (VALUES
('aarav@example.com', '9876522001', 'Rohan Mehta', '9876533001',
 'Personal Visit', INTERVAL '2 hours', 'Approved'),
('diya@example.com', '9876522002', 'Priya Sharma', '9876533002',
 'Food Delivery', INTERVAL '10 minutes', 'Pending')
) AS d(email, guard_phone, visitor_name, visitor_phone,
purpose, entry_offset, approval_status)
JOIN residents r ON r.email = d.email
JOIN security_guards g ON g.phone = d.guard_phone;


-- ===== seeds/09_facilities.sql
INSERT INTO facilities
(facility_name, location_description, capacity, booking_fee)
VALUES
('Community Hall', 'Ground Floor', 100, 2000),
('Swimming Pool', 'Clubhouse Area', 30, 500),
('Indoor Badminton Court', 'Sports Block', 4, 300);


-- ===== seeds/10_facility_bookings.sql
INSERT INTO facility_bookings
(facility_id, resident_id, start_time, end_time, booking_status)
SELECT f.facility_id, r.resident_id, d.start_time, d.end_time, d.status
FROM (VALUES
('Community Hall', 'aarav@example.com',
 TIMESTAMPTZ '2026-11-14 10:00:00+05:30',
 TIMESTAMPTZ '2026-11-14 13:00:00+05:30', 'Approved'),
('Indoor Badminton Court', 'kabir@example.com',
 TIMESTAMPTZ '2026-11-15 17:00:00+05:30',
 TIMESTAMPTZ '2026-11-15 18:00:00+05:30', 'Pending')
) AS d(facility_name, email, start_time, end_time, status)
JOIN facilities f ON f.facility_name = d.facility_name
JOIN residents r ON r.email = d.email;


-- ===== seeds/11_society_events.sql
INSERT INTO society_events
(event_title, description, venue, start_time, end_time, created_by, event_status)
SELECT
'Diwali Community Celebration',
'Community gathering and cultural celebration.',
'Community Hall',
TIMESTAMPTZ '2026-11-08 18:00:00+05:30',
TIMESTAMPTZ '2026-11-08 21:00:00+05:30',
resident_id,
'Planned'
FROM residents
WHERE email = 'diya@example.com';


-- ================= MIGRATIONS =================

-- ===== migrations/001_event_creator_accounts.sql

ALTER TABLE society_events
    RENAME COLUMN created_by TO legacy_created_by_resident_id;

-- Historical events retain their resident attribution.
-- New events are attributed to authenticated user accounts.
ALTER TABLE society_events
    ALTER COLUMN legacy_created_by_resident_id DROP NOT NULL;

ALTER TABLE society_events
    ADD COLUMN created_by_account_id INTEGER
    REFERENCES user_accounts(account_id);

ALTER TABLE society_events
    ADD CONSTRAINT society_events_creator_source_check
    CHECK (
        (
            legacy_created_by_resident_id IS NOT NULL
            AND created_by_account_id IS NULL
        )
        OR
        (
            legacy_created_by_resident_id IS NULL
            AND created_by_account_id IS NOT NULL
        )
    );

CREATE INDEX idx_society_events_creator_account
    ON society_events(created_by_account_id)
    WHERE created_by_account_id IS NOT NULL;



-- ===== migrations/002_financial_reporting.sql

CREATE OR REPLACE VIEW v_bill_financials AS
SELECT
    b.bill_id,
    b.apartment_id,
    a.building_name,
    a.flat_number,
    b.billing_month,
    b.amount AS billed_amount,
    b.due_date,
    b.bill_status,
    b.created_at,
    COALESCE(
        SUM(p.amount) FILTER (WHERE p.payment_status = 'Completed'),
        0
    ) AS paid_amount,
    GREATEST(
        b.amount - COALESCE(
            SUM(p.amount) FILTER (WHERE p.payment_status = 'Completed'),
            0
        ),
        0
    ) AS outstanding_amount,
    (
        b.due_date < CURRENT_DATE
        AND b.amount > COALESCE(
            SUM(p.amount) FILTER (WHERE p.payment_status = 'Completed'),
            0
        )
    ) AS is_overdue
FROM maintenance_bills AS b
JOIN apartments AS a
    ON a.apartment_id = b.apartment_id
LEFT JOIN payments AS p
    ON p.bill_id = b.bill_id
GROUP BY
    b.bill_id,
    a.apartment_id,
    a.building_name,
    a.flat_number;



-- ===== migrations/003_database_automation_audit.sql

CREATE TABLE IF NOT EXISTS audit_logs (
    audit_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    table_name TEXT NOT NULL,
    record_id TEXT,
    operation VARCHAR(10) NOT NULL
        CHECK (operation IN ('INSERT', 'UPDATE', 'DELETE')),
    actor_account_id INTEGER
        REFERENCES user_accounts(account_id) ON DELETE SET NULL,
    database_user TEXT NOT NULL DEFAULT CURRENT_USER,
    old_data JSONB,
    new_data JSONB,
    transaction_id BIGINT NOT NULL DEFAULT txid_current(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_table_record
    ON audit_logs(table_name, record_id);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at
    ON audit_logs(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_audit_logs_actor
    ON audit_logs(actor_account_id)
    WHERE actor_account_id IS NOT NULL;


-- Automatically maintain complaint resolution timestamps.
CREATE OR REPLACE FUNCTION set_complaint_resolution_timestamp()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    IF NEW.complaint_status IN ('Resolved', 'Closed') THEN
        NEW.resolved_at := COALESCE(OLD.resolved_at, CURRENT_TIMESTAMP);
    ELSE
        NEW.resolved_at := NULL;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_complaint_resolution_timestamp
    ON complaints;

CREATE TRIGGER trg_complaint_resolution_timestamp
BEFORE INSERT OR UPDATE OF complaint_status
ON complaints
FOR EACH ROW
EXECUTE FUNCTION set_complaint_resolution_timestamp();


-- Recalculate bill status whenever its payments change.
CREATE OR REPLACE FUNCTION sync_bill_status_from_payments()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    affected_bill_id INTEGER;
    affected_ids INTEGER[];
BEGIN
    IF TG_OP = 'INSERT' THEN
        affected_ids := ARRAY[NEW.bill_id];
    ELSIF TG_OP = 'DELETE' THEN
        affected_ids := ARRAY[OLD.bill_id];
    ELSE
        affected_ids := ARRAY[OLD.bill_id, NEW.bill_id];
    END IF;

    FOREACH affected_bill_id IN ARRAY affected_ids LOOP
        IF affected_bill_id IS NOT NULL THEN
            UPDATE maintenance_bills AS b
            SET bill_status = CASE
                WHEN COALESCE((
                    SELECT SUM(p.amount)
                    FROM payments AS p
                    WHERE p.bill_id = b.bill_id
                      AND p.payment_status = 'Completed'
                ), 0) >= b.amount
                    THEN 'Paid'
                WHEN COALESCE((
                    SELECT SUM(p.amount)
                    FROM payments AS p
                    WHERE p.bill_id = b.bill_id
                      AND p.payment_status = 'Completed'
                ), 0) > 0
                    THEN 'Partially Paid'
                WHEN b.due_date < CURRENT_DATE
                    THEN 'Overdue'
                ELSE 'Unpaid'
            END
            WHERE b.bill_id = affected_bill_id;
        END IF;
    END LOOP;

    RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_bill_status_from_payments
    ON payments;

CREATE TRIGGER trg_sync_bill_status_from_payments
AFTER INSERT OR UPDATE OR DELETE
ON payments
FOR EACH ROW
EXECUTE FUNCTION sync_bill_status_from_payments();


-- Generic audit trigger for important application tables.
CREATE OR REPLACE FUNCTION capture_audit_log()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    old_row JSONB;
    new_row JSONB;
    current_row JSONB;
    record_key TEXT;
    actor_text TEXT;
    actor_id INTEGER;
BEGIN
    IF TG_OP IN ('UPDATE', 'DELETE') THEN
        old_row := to_jsonb(OLD);
    END IF;

    IF TG_OP IN ('INSERT', 'UPDATE') THEN
        new_row := to_jsonb(NEW);
    END IF;

    current_row := COALESCE(new_row, old_row);

    record_key := CASE TG_TABLE_NAME
        WHEN 'apartments' THEN current_row ->> 'apartment_id'
        WHEN 'residents' THEN current_row ->> 'resident_id'
        WHEN 'vendors' THEN current_row ->> 'vendor_id'
        WHEN 'security_guards' THEN current_row ->> 'guard_id'
        WHEN 'maintenance_bills' THEN current_row ->> 'bill_id'
        WHEN 'payments' THEN current_row ->> 'payment_id'
        WHEN 'complaints' THEN current_row ->> 'complaint_id'
        WHEN 'visitor_logs' THEN current_row ->> 'visitor_id'
        WHEN 'facilities' THEN current_row ->> 'facility_id'
        WHEN 'facility_bookings' THEN current_row ->> 'booking_id'
        WHEN 'society_events' THEN current_row ->> 'event_id'
        WHEN 'user_accounts' THEN current_row ->> 'account_id'
        ELSE NULL
    END;

    actor_text := current_setting('nivaas.account_id', TRUE);

    IF actor_text ~ '^[0-9]+$' THEN
        actor_id := actor_text::INTEGER;
    END IF;

    INSERT INTO audit_logs (
        table_name,
        record_id,
        operation,
        actor_account_id,
        database_user,
        old_data,
        new_data
    )
    VALUES (
        TG_TABLE_NAME,
        record_key,
        TG_OP,
        actor_id,
        CURRENT_USER,
        old_row,
        new_row
    );

    RETURN NULL;
END;
$$;


DO $$
DECLARE
    target_table TEXT;
BEGIN
    FOREACH target_table IN ARRAY ARRAY[
        'apartments',
        'residents',
        'vendors',
        'security_guards',
        'maintenance_bills',
        'payments',
        'complaints',
        'visitor_logs',
        'facilities',
        'facility_bookings',
        'society_events',
        'user_accounts'
    ]
    LOOP
        EXECUTE format(
            'DROP TRIGGER IF EXISTS trg_audit_changes ON %I',
            target_table
        );

        EXECUTE format(
            'CREATE TRIGGER trg_audit_changes
             AFTER INSERT OR UPDATE OR DELETE ON %I
             FOR EACH ROW EXECUTE FUNCTION capture_audit_log()',
            target_table
        );
    END LOOP;
END;
$$;



-- ===== migrations/004_audit_password_redaction.sql
CREATE OR REPLACE FUNCTION capture_audit_log()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    old_row JSONB := NULL;
    new_row JSONB := NULL;
    current_row JSONB;
    record_key BIGINT;
    actor_text TEXT;
    actor_id INTEGER;
BEGIN
    IF TG_OP IN ('UPDATE', 'DELETE') THEN
        old_row := to_jsonb(OLD);

        IF TG_TABLE_NAME = 'user_accounts' THEN
            old_row := old_row - 'password_hash';
        END IF;
    END IF;

    IF TG_OP IN ('INSERT', 'UPDATE') THEN
        new_row := to_jsonb(NEW);

        IF TG_TABLE_NAME = 'user_accounts' THEN
            new_row := new_row - 'password_hash';
        END IF;
    END IF;

    current_row := COALESCE(new_row, old_row);

    record_key := CASE TG_TABLE_NAME
        WHEN 'apartments' THEN (current_row ->> 'apartment_id')::BIGINT
        WHEN 'residents' THEN (current_row ->> 'resident_id')::BIGINT
        WHEN 'vendors' THEN (current_row ->> 'vendor_id')::BIGINT
        WHEN 'security_guards' THEN (current_row ->> 'guard_id')::BIGINT
        WHEN 'maintenance_bills' THEN (current_row ->> 'bill_id')::BIGINT
        WHEN 'payments' THEN (current_row ->> 'payment_id')::BIGINT
        WHEN 'complaints' THEN (current_row ->> 'complaint_id')::BIGINT
        WHEN 'visitor_logs' THEN (current_row ->> 'visitor_id')::BIGINT
        WHEN 'facilities' THEN (current_row ->> 'facility_id')::BIGINT
        WHEN 'facility_bookings' THEN (current_row ->> 'booking_id')::BIGINT
        WHEN 'society_events' THEN (current_row ->> 'event_id')::BIGINT
        WHEN 'user_accounts' THEN (current_row ->> 'account_id')::BIGINT
        ELSE NULL
    END;

    actor_text := current_setting('nivaas.account_id', TRUE);

    IF actor_text ~ '^[0-9]+$' THEN
        actor_id := actor_text::INTEGER;
    END IF;

    INSERT INTO audit_logs (
        table_name,
        record_id,
        operation,
        actor_account_id,
        database_user,
        old_data,
        new_data,
        transaction_id
    )
    VALUES (
        TG_TABLE_NAME,
        record_key,
        TG_OP,
        actor_id,
        CURRENT_USER,
        old_row,
        new_row,
        txid_current()
    );

    IF TG_OP = 'DELETE' THEN
        RETURN OLD;
    END IF;

    RETURN NEW;
END;
$$;

-- Remove hashes captured by the earlier audit function.
UPDATE audit_logs
SET
    old_data = old_data - 'password_hash',
    new_data = new_data - 'password_hash'
WHERE table_name = 'user_accounts'
  AND (
      old_data ? 'password_hash'
      OR new_data ? 'password_hash'
  );


-- ===== migrations/005_fix_complaint_resolution_insert.sql
CREATE OR REPLACE FUNCTION set_complaint_resolution_timestamp()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    IF NEW.complaint_status IN ('Resolved', 'Closed') THEN
        IF TG_OP = 'INSERT' THEN
            NEW.resolved_at := CURRENT_TIMESTAMP;
        ELSE
            NEW.resolved_at := COALESCE(
                OLD.resolved_at,
                CURRENT_TIMESTAMP
            );
        END IF;
    ELSE
        NEW.resolved_at := NULL;
    END IF;

    RETURN NEW;
END;
$$;


-- ===== migrations/006_resident_registration_requests.sql

-- Self-service resident sign-up requests, reviewed by an Admin.
-- Columns match backend/app/api/v1/registrations.py.
CREATE TABLE IF NOT EXISTS resident_registration_requests (
    request_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    phone VARCHAR(15),
    apartment_id INTEGER NOT NULL
        REFERENCES apartments(apartment_id),
    username VARCHAR(80) NOT NULL,
    -- Cleared to '' once the request is reviewed.
    password_hash TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'Pending'
        CHECK (status IN ('Pending', 'Approved', 'Rejected')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    reviewed_at TIMESTAMPTZ,
    reviewed_by INTEGER
        REFERENCES user_accounts(account_id) ON DELETE SET NULL,
    CHECK (
        (status = 'Pending' AND reviewed_at IS NULL)
        OR (status <> 'Pending' AND reviewed_at IS NOT NULL)
    )
);

-- Only one pending request per email and per username.
CREATE UNIQUE INDEX IF NOT EXISTS uq_registration_pending_email
    ON resident_registration_requests (LOWER(email))
    WHERE status = 'Pending';

CREATE UNIQUE INDEX IF NOT EXISTS uq_registration_pending_username
    ON resident_registration_requests (username)
    WHERE status = 'Pending';

CREATE INDEX IF NOT EXISTS idx_registration_created_at
    ON resident_registration_requests (created_at DESC);



-- ================= SUPABASE LOCKDOWN =================
-- The FastAPI backend connects as the postgres role (the table owner),
-- which bypasses RLS. These statements stop Supabase's public Data API
-- (anon / authenticated keys) from reading or writing these tables.
DO $$
DECLARE
    t TEXT;
BEGIN
    FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' LOOP
        EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    END LOOP;
END;
$$;

ALTER VIEW v_bill_financials SET (security_invoker = true);

REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon, authenticated;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM anon, authenticated;

COMMIT;
