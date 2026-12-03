"""Cookie-based login/logout. Uses an in-memory fake pool, so no database is needed."""

import pytest
from fastapi.testclient import TestClient

from app.api.dependencies import get_current_user
from app.core.config import settings
from app.core.security import create_access_token, hash_password
from app.main import app


PASSWORD = "correct-horse-battery"
ACCOUNT = {
    "account_id": 41,
    "username": "cookie_resident",
    "password_hash": hash_password(PASSWORD),
    "role": "Resident",
    "resident_id": 7,
    "guard_id": None,
    "is_active": True,
}
COOKIE = settings.auth_cookie_name
LOGIN_URL = "/api/v1/auth/login"
ME_URL = "/api/v1/auth/me"
LOGOUT_URL = "/api/v1/auth/logout"


class FakeCursor:
    def __init__(self, accounts):
        self.accounts = accounts
        self.row = None

    async def __aenter__(self):
        return self

    async def __aexit__(self, *exc):
        return False

    async def execute(self, query, params=()):
        if "WHERE username = %s" in query:
            key, value = "username", params[0]
        elif "WHERE account_id = %s" in query:
            key, value = "account_id", params[0]
        else:
            raise AssertionError(f"Unexpected query in auth test: {query}")
        self.row = next((a for a in self.accounts if a[key] == value), None)

    async def fetchone(self):
        return dict(self.row) if self.row else None


class FakeConnection:
    def __init__(self, accounts):
        self.accounts = accounts

    async def __aenter__(self):
        return self

    async def __aexit__(self, *exc):
        return False

    def cursor(self, row_factory=None):
        return FakeCursor(self.accounts)


class FakePool:
    def __init__(self, accounts):
        self.accounts = accounts

    def connection(self):
        return FakeConnection(self.accounts)


@pytest.fixture
def client(admin_auth_for_legacy_tests):
    # Use the real get_current_user (conftest replaces it with a fake admin).
    app.dependency_overrides.pop(get_current_user, None)
    previous_pool = getattr(app.state, "db_pool", None)
    app.state.db_pool = FakePool([ACCOUNT])

    # Not used as a context manager, so the lifespan (real pool) never starts.
    yield TestClient(app)

    if previous_pool is None:
        del app.state.db_pool
    else:
        app.state.db_pool = previous_pool


def login(client, password=PASSWORD):
    return client.post(
        LOGIN_URL,
        json={"username": ACCOUNT["username"], "password": password},
    )


def test_login_sets_http_only_cookie_and_keeps_token_out_of_body(client):
    response = login(client)

    assert response.status_code == 200
    body = response.json()
    assert "access_token" not in body
    assert body["user"]["username"] == ACCOUNT["username"]

    set_cookie = response.headers["set-cookie"]
    assert set_cookie.startswith(f"{COOKIE}=")
    assert "HttpOnly" in set_cookie
    assert f"Path={settings.api_v1_prefix}" in set_cookie
    assert "SameSite=lax" in set_cookie
    assert f"Max-Age={settings.access_token_expire_minutes * 60}" in set_cookie


def test_wrong_password_sets_no_cookie(client):
    response = login(client, password="wrong-password-123")

    assert response.status_code == 401
    assert "set-cookie" not in response.headers


def test_cookie_authenticates_later_requests(client):
    assert login(client).status_code == 200

    response = client.get(ME_URL)

    assert response.status_code == 200
    assert response.json()["account_id"] == ACCOUNT["account_id"]


def test_request_without_cookie_or_header_is_rejected(client):
    assert client.get(ME_URL).status_code == 401


def test_logout_clears_cookie(client):
    assert login(client).status_code == 200

    response = client.post(LOGOUT_URL)

    assert response.status_code == 204
    set_cookie = response.headers["set-cookie"]
    assert set_cookie.startswith(f"{COOKIE}=")
    assert "Max-Age=0" in set_cookie
    assert f"Path={settings.api_v1_prefix}" in set_cookie
    assert client.get(ME_URL).status_code == 401


def test_bearer_header_is_still_accepted(client):
    token = create_access_token(ACCOUNT)

    response = client.get(ME_URL, headers={"Authorization": f"Bearer {token}"})

    assert response.status_code == 200
    assert response.json()["username"] == ACCOUNT["username"]
