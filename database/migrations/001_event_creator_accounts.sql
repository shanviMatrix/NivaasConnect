BEGIN;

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

COMMIT;
