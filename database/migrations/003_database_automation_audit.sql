BEGIN;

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

COMMIT;
