import pytest
from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.test import Client

from accounts.models import Membership, Organization

pytestmark = pytest.mark.django_db


@pytest.fixture
def member():
    user = get_user_model().objects.create_user(
        username="test-owner", password="test-password-only"
    )
    organization = Organization.objects.create(name="Test workspace")
    membership = Membership.objects.create(user=user, organization=organization, role="owner")
    cache.clear()
    return user, membership


def csrf(client):
    return client.get("/api/v1/auth/csrf/").json()["csrfToken"]


def sign_in(client):
    response = client.post(
        "/api/v1/auth/login/",
        {"username": "test-owner", "password": "test-password-only"},
        content_type="application/json",
        HTTP_X_CSRFTOKEN=csrf(client),
    )
    if response.status_code == 200:
        # Role/CSRF tests begin after MFA. Real enrollment/challenge is tested separately.
        session = client.session
        session["mfa_verified_at"] = 1
        session.save()
    return response


def test_login_requires_csrf_even_before_session(member):
    client = Client(enforce_csrf_checks=True)
    response = client.post(
        "/api/v1/auth/login/",
        {"username": "test-owner", "password": "test-password-only"},
        content_type="application/json",
    )
    assert response.status_code == 403
    assert sign_in(client).status_code == 200
    assert client.get("/api/v1/session/").json()["role"] == "owner"


def test_anonymous_cannot_read_private_data(client):
    assert client.get("/api/v1/workspace/").status_code == 403
    assert client.get("/api/v1/schema/").status_code == 403


@pytest.mark.parametrize(
    "role,expected", [("owner", 200), ("admin", 200), ("member", 403), ("viewer", 403)]
)
def test_workspace_write_roles_and_csrf(member, role, expected):
    user, membership = member
    membership.role = role
    membership.save()
    client = Client(enforce_csrf_checks=True)
    token = sign_in(client).json()["csrfToken"]
    assert (
        client.patch(
            "/api/v1/workspace/", {"name": "New"}, content_type="application/json"
        ).status_code
        == 403
    )
    response = client.patch(
        "/api/v1/workspace/",
        {"name": "New"},
        content_type="application/json",
        HTTP_X_CSRFTOKEN=token,
    )
    assert response.status_code == expected


def test_membership_revocation_takes_effect_in_existing_session(member, client):
    user, membership = member
    client.force_login(user)
    membership.active = False
    membership.save()
    assert client.get("/api/v1/session/").status_code == 403
    assert client.get("/api/v1/workspace/").status_code == 403


def test_superuser_has_no_implicit_workspace_grant(client):
    user = get_user_model().objects.create_superuser(username="operator", password="test-only")
    client.force_login(user)
    assert client.get("/api/v1/workspace/").status_code == 403


def test_logout_invalidates_session(member):
    client = Client(enforce_csrf_checks=True)
    token = sign_in(client).json()["csrfToken"]
    assert client.post("/api/v1/auth/logout/", HTTP_X_CSRFTOKEN=token).status_code == 200
    assert client.get("/api/v1/session/").status_code == 403


def test_login_rate_limit(member):
    client = Client(enforce_csrf_checks=True)
    for _ in range(15):
        assert sign_in(client).status_code == 200
    assert sign_in(client).status_code == 429


def test_health_database_failure_is_generic(client, monkeypatch):
    def fail():
        raise RuntimeError("credential-that-must-not-leak")

    monkeypatch.setattr("accounts.views.connection.cursor", fail)
    response = client.get("/health/ready/")
    assert response.status_code == 503
    assert b"credential" not in response.content


def test_logs_do_not_include_request_secrets(client, caplog):
    import logging

    logger = logging.getLogger("maillido.requests")
    logger.addHandler(caplog.handler)
    try:
        client.get("/health/live/?token=do-not-log", HTTP_AUTHORIZATION="Bearer hidden")
        assert "request_id" in caplog.text
        assert "do-not-log" not in caplog.text
        assert "hidden" not in caplog.text
    finally:
        logger.removeHandler(caplog.handler)


def test_workspace_preferences_validate_and_preserve_existing_values(member, client):
    user, membership = member
    client.force_login(user)
    url = "/api/v1/workspace/"
    response = client.patch(
        url,
        {"name": "Updated", "timezone": "America/Toronto", "currency": "CAD"},
        content_type="application/json",
    )
    assert response.status_code == 200
    assert client.get(url).json() == {
        "name": "Updated",
        "timezone": "America/Toronto",
        "currency": "CAD",
    }
    for field, value in [("timezone", "Not/AZone"), ("currency", "INVALID")]:
        response = client.patch(
            url, {"name": "Invalid", field: value}, content_type="application/json"
        )
        assert response.status_code == 400
    assert client.get(url).json()["name"] == "Updated"
    assert (
        client.patch(url, {"name": "Renamed"}, content_type="application/json").status_code == 200
    )
    assert client.get(url).json()["timezone"] == "America/Toronto"
    assert client.get(url).json()["currency"] == "CAD"
