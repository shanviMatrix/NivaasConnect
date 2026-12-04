from fastapi.testclient import TestClient

from app.api.dependencies import get_current_user
from app.main import app


def set_user(role, resident_id=None, guard_id=None):
    app.dependency_overrides[get_current_user] = lambda: {
        "account_id": 1,
        "username": "dashboard-test",
        "role": role,
        "resident_id": resident_id,
        "guard_id": guard_id,
        "is_active": True,
    }


def test_admin_dashboard_returns_financial_and_society_metrics():
    set_user("Admin")

    try:
        with TestClient(app) as client:
            response = client.get("/api/v1/dashboards/admin")

        assert response.status_code == 200
        data = response.json()

        expected_fields = {
            "total_apartments",
            "total_residents",
            "occupied_apartments",
            "active_guards",
            "total_bills",
            "total_billed",
            "total_collected",
            "total_outstanding",
            "overdue_bills",
            "active_complaints",
            "resolved_complaints",
            "pending_visitors",
            "visitors_inside",
            "visitors_today",
            "pending_bookings",
            "upcoming_events",
        }
        assert expected_fields <= data.keys()
    finally:
        app.dependency_overrides.pop(get_current_user, None)


def test_dashboard_role_restrictions():
    cases = [
        ("Resident", "/api/v1/dashboards/admin"),
        ("Security", "/api/v1/dashboards/admin"),
        ("Admin", "/api/v1/dashboards/resident"),
        ("Admin", "/api/v1/dashboards/security"),
    ]

    try:
        with TestClient(app) as client:
            for role, endpoint in cases:
                set_user(role, resident_id=1, guard_id=1)
                response = client.get(endpoint)
                assert response.status_code == 403, (
                    f"{role} unexpectedly accessed {endpoint}"
                )
    finally:
        app.dependency_overrides.pop(get_current_user, None)


def test_resident_dashboard_returns_data(monkeypatch):
    from app.services import dashboard_service

    async def fake_dashboard(pool, resident_id):
        assert resident_id == 21
        return {
            "resident": {"resident_id": 21, "full_name": "Test Resident"},
            "financials": {"total_bills": 2},
            "complaints": {"total_complaints": 1},
            "recent_payments": [],
            "upcoming_events": [],
        }

    monkeypatch.setattr(
        dashboard_service, "get_resident_dashboard", fake_dashboard
    )
    set_user("Resident", resident_id=21)

    try:
        with TestClient(app) as client:
            response = client.get("/api/v1/dashboards/resident")

        assert response.status_code == 200
        assert response.json()["resident"]["resident_id"] == 21
    finally:
        app.dependency_overrides.pop(get_current_user, None)


def test_security_dashboard_returns_data(monkeypatch):
    from app.services import dashboard_service

    async def fake_dashboard(pool, guard_id):
        assert guard_id == 31
        return {
            "guard": {"guard_id": 31, "full_name": "Test Guard"},
            "statistics": {"visitors_today": 4},
            "recent_visitors": [],
        }

    monkeypatch.setattr(
        dashboard_service, "get_security_dashboard", fake_dashboard
    )
    set_user("Security", guard_id=31)

    try:
        with TestClient(app) as client:
            response = client.get("/api/v1/dashboards/security")

        assert response.status_code == 200
        assert response.json()["guard"]["guard_id"] == 31
    finally:
        app.dependency_overrides.pop(get_current_user, None)


def test_resident_dashboard_returns_404_for_missing_profile(monkeypatch):
    from app.services import dashboard_service

    async def fake_dashboard(pool, resident_id):
        return None

    monkeypatch.setattr(
        dashboard_service, "get_resident_dashboard", fake_dashboard
    )
    set_user("Resident", resident_id=999999)

    try:
        with TestClient(app) as client:
            response = client.get("/api/v1/dashboards/resident")

        assert response.status_code == 404
    finally:
        app.dependency_overrides.pop(get_current_user, None)


def test_security_dashboard_returns_404_for_missing_profile(monkeypatch):
    from app.services import dashboard_service

    async def fake_dashboard(pool, guard_id):
        return None

    monkeypatch.setattr(
        dashboard_service, "get_security_dashboard", fake_dashboard
    )
    set_user("Security", guard_id=999999)

    try:
        with TestClient(app) as client:
            response = client.get("/api/v1/dashboards/security")

        assert response.status_code == 404
    finally:
        app.dependency_overrides.pop(get_current_user, None)
