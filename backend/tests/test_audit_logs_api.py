from fastapi.testclient import TestClient

from app.api.dependencies import get_current_user
from app.main import app


def authenticate_as(role):
    app.dependency_overrides[get_current_user] = lambda: {
        "account_id": 1,
        "username": "audit-test",
        "role": role,
        "resident_id": 1 if role == "Resident" else None,
        "guard_id": 1 if role == "Security" else None,
        "is_active": True,
    }


def test_admin_can_read_and_filter_audit_logs():
    authenticate_as("Admin")

    try:
        with TestClient(app) as client:
            response = client.get(
                "/api/v1/audit-logs",
                params={
                    "limit": 10,
                    "offset": 0,
                    "table_name": "apartments",
                    "operation": "INSERT",
                },
            )

        assert response.status_code == 200
        data = response.json()
        assert {"total", "limit", "offset", "items"} <= data.keys()
        assert data["limit"] == 10
        assert isinstance(data["items"], list)

        for item in data["items"]:
            assert item["table_name"] == "apartments"
            assert item["operation"] == "INSERT"
    finally:
        app.dependency_overrides.pop(get_current_user, None)


def test_non_admin_cannot_read_audit_logs():
    try:
        with TestClient(app) as client:
            for role in ("Resident", "Security"):
                authenticate_as(role)
                response = client.get("/api/v1/audit-logs")
                assert response.status_code == 403
    finally:
        app.dependency_overrides.pop(get_current_user, None)


def test_audit_log_rejects_invalid_operation():
    authenticate_as("Admin")

    try:
        with TestClient(app) as client:
            response = client.get(
                "/api/v1/audit-logs?operation=TRUNCATE"
            )

        assert response.status_code == 422
    finally:
        app.dependency_overrides.pop(get_current_user, None)
