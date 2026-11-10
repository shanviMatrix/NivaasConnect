import psycopg
from uuid import uuid4

from fastapi.testclient import TestClient

from app.core.config import settings
from app.main import app


def test_audit_trigger_records_apartment_changes():
    suffix = uuid4().hex[:10]
    apartment_id = None

    try:
        with TestClient(app) as client:
            response = client.post(
                "/api/v1/apartments",
                json={
                    "building_name": f"Audit Test {suffix}",
                    "flat_number": f"A-{suffix}",
                    "floor_number": 1,
                },
            )

            assert response.status_code == 201
            apartment_id = response.json()["apartment_id"]

        with psycopg.connect(settings.database_conninfo) as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    SELECT operation, record_id, new_data
                    FROM audit_logs
                    WHERE table_name = 'apartments'
                      AND record_id = %s
                    ORDER BY audit_id DESC
                    LIMIT 1
                    """,
                    (str(apartment_id),),
                )
                audit = cur.fetchone()

        assert audit is not None
        assert audit[0] == "INSERT"
        assert audit[1] == str(apartment_id)
        assert audit[2]["building_name"] == f"Audit Test {suffix}"

    finally:
        if apartment_id is not None:
            with TestClient(app) as client:
                client.delete(f"/api/v1/apartments/{apartment_id}")


def test_complaint_resolution_trigger_exists():
    with psycopg.connect(settings.database_conninfo) as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT EXISTS (
                    SELECT 1
                    FROM pg_trigger
                    WHERE tgname = 'trg_complaint_resolution_timestamp'
                      AND NOT tgisinternal
                )
                """
            )
            assert cur.fetchone()[0]


def test_payment_status_trigger_exists():
    with psycopg.connect(settings.database_conninfo) as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT EXISTS (
                    SELECT 1
                    FROM pg_trigger
                    WHERE tgname = 'trg_sync_bill_status_from_payments'
                      AND NOT tgisinternal
                )
                """
            )
            assert cur.fetchone()[0]


def test_audit_triggers_cover_all_business_tables():
    expected_tables = {
        "apartments",
        "residents",
        "vendors",
        "security_guards",
        "maintenance_bills",
        "payments",
        "complaints",
        "visitor_logs",
        "facilities",
        "facility_bookings",
        "society_events",
        "user_accounts",
    }

    with psycopg.connect(settings.database_conninfo) as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT c.relname
                FROM pg_trigger t
                JOIN pg_class c ON c.oid = t.tgrelid
                JOIN pg_namespace n ON n.oid = c.relnamespace
                WHERE t.tgname = 'trg_audit_changes'
                  AND n.nspname = 'public'
                  AND NOT t.tgisinternal
                """
            )
            actual_tables = {row[0] for row in cur.fetchall()}

    assert actual_tables == expected_tables
