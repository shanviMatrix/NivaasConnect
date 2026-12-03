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
