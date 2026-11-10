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
