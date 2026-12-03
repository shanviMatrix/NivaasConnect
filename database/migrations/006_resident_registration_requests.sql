BEGIN;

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

COMMIT;
