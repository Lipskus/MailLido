from concurrent.futures import ThreadPoolExecutor
from threading import Barrier
from unittest.mock import patch

import pytest
from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.db import connection, connections
from django.test import Client, override_settings
from rest_framework.exceptions import PermissionDenied, ValidationError

from accounts.models import AuditEvent, Membership, Organization
from directory.models import AccountPreferences
from directory.preferences import read_preferences, update_preferences
from directory.views import Conflict

pytestmark = pytest.mark.django_db


def session(name):
    client = Client()
    response = client.post(
        "/api/v1/auth/login/",
        {"username": name, "password": "test-password-only"},
        content_type="application/json",
    )
    assert response.status_code == 200
    return client.get("/api/v1/workspace/").wsgi_request


@pytest.fixture
def sessions():
    cache.clear()
    org = Organization.objects.create(name="Port", timezone="Europe/Berlin")
    for name in ("adam", "ewa"):
        user = get_user_model().objects.create_user(username=name, password="test-password-only")
        Membership.objects.create(user=user, organization=org, role="member")
    return session("adam"), session("adam"), session("ewa")


def test_preferences_survive_login_without_changing_other_members_or_organization(sessions):
    first, second, other = sessions
    defaults = read_preferences(first)
    assert defaults["timezone"] == "Europe/Berlin"
    assert not AccountPreferences.objects.exists()
    changes = {
        **defaults,
        "timezone": "Asia/Nicosia",
        "first_name": "Adam",
        "language": "de",
        "theme": "dark",
        "digest": "weekly",
        "email": True,
    }
    saved = update_preferences(first, changes)
    assert saved == {**changes, "revision": 1}
    assert read_preferences(session("adam")) == saved
    assert read_preferences(other) == defaults
    assert Organization.objects.get().timezone == "Europe/Berlin"
    with pytest.raises(Conflict):
        update_preferences(second, {**defaults, "language": "ru"})
    assert update_preferences(second, saved) == saved
    events = AuditEvent.objects.filter(action="account.preferences.updated")
    assert events.get().target_id == str(Membership.objects.get(user=first.user).pk)


@pytest.mark.parametrize(
    "change",
    [
        {"revision": False},
        {"language": "fr"},
        {"digest_hour": 24},
        {"email": 1},
        {"timezone": "Unknown/Zone"},
        {"timezone": "../UTC"},
        {"role": "owner"},
        {"membership": 2},
        {"start": "https://example.org"},
    ],
)
def test_invalid_preferences_cannot_partially_save(sessions, change):
    first, second, _ = sessions
    defaults = read_preferences(first)
    with pytest.raises(ValidationError):
        update_preferences(first, {**defaults, "first_name": "Adam", **change})
    assert read_preferences(second) == defaults
    assert not AccountPreferences.objects.exists()


def test_preferences_require_current_session_and_atomic_audit(sessions):
    first, second, _ = sessions
    defaults = read_preferences(first)
    body = {**defaults, "first_name": "Adam", "density": "comfortable"}
    with (
        patch("directory.preferences.audit", side_effect=RuntimeError),
        pytest.raises(RuntimeError),
    ):
        update_preferences(first, body)
    assert read_preferences(second) == defaults
    Membership.objects.filter(user=first.user).update(active=False)
    with pytest.raises(PermissionDenied):
        update_preferences(first, body)
    with pytest.raises(PermissionDenied):
        read_preferences(second)
    assert not AccountPreferences.objects.exists()


def test_account_api_is_private_and_rejects_replaced_session(sessions):
    path = "/api/v2/preferences/"
    client = Client(enforce_csrf_checks=True)

    def login(name):
        token = client.get("/api/v1/auth/csrf/").json()["csrfToken"]
        response = client.post(
            "/api/v1/auth/login/",
            {"username": name, "password": "test-password-only"},
            content_type="application/json",
            HTTP_X_CSRFTOKEN=token,
        )
        assert response.status_code == 200

    login("adam")
    assert client.get(path).status_code == 404
    with override_settings(ROOT_URLCONF="directory.urls"):
        response = client.get(path)
        assert response["Cache-Control"] == "no-store"
        scope = response["X-Profile-Scope"]
        check = client.get(path, HTTP_X_PROFILE_CHECK="1")
        assert check.status_code == 204 and not check.content
        assert check["X-Profile-Scope"] == scope
        assert "X-CSRFToken" not in check
        assert client.session.session_key not in scope
        draft = {**response.json(), "theme": "dark"}
        headers = {"HTTP_X_CSRFTOKEN": response["X-CSRFToken"], "content_type": "application/json"}
        assert client.put(path, draft, **headers).status_code == 403
        headers["HTTP_X_PROFILE_SCOPE"] = scope
        assert client.put(path, draft, **headers).status_code == 200
        assert client.put(path, draft, **headers).status_code == 409
        assert client.put(path, {**draft, "user": 2}, **headers).status_code == 400
    client.logout()
    login("ewa")
    with override_settings(ROOT_URLCONF="directory.urls"):
        assert client.put(path, draft, **headers).status_code == 403
        assert client.get(path, HTTP_X_PROFILE_CHECK="1")["X-Profile-Scope"] != scope
        fresh = client.get(path)
        # Even with a valid current CSRF token and the same revision, an old
        # form cannot apply the previous member's details to this account.
        headers["HTTP_X_CSRFTOKEN"] = fresh["X-CSRFToken"]
        assert fresh.json()["revision"] == draft["revision"]
        assert client.put(path, draft, **headers).status_code == 403
        assert client.get(path).json()["theme"] == "system"
        headers["HTTP_X_PROFILE_SCOPE"] = fresh["X-Profile-Scope"]
        assert client.put(path, draft, **headers).status_code == 200


def test_profile_poll_does_not_read_saved_options(sessions):
    client = Client()
    client.force_login(sessions[0].user)
    with override_settings(ROOT_URLCONF="directory.urls"):
        path = "/api/v2/preferences/"
        # A session without a registered LoginSession must still be refused.
        assert client.get(path, HTTP_X_PROFILE_CHECK="1").status_code == 403
        client.logout()
    login = client.post(
        "/api/v1/auth/login/",
        {"username": "adam", "password": "test-password-only"},
        content_type="application/json",
    )
    assert login.status_code == 200
    with (
        override_settings(ROOT_URLCONF="directory.urls"),
        patch("directory.preferences.snapshot") as snapshot,
    ):
        response = client.get(path, HTTP_X_PROFILE_CHECK="1")
        assert response.status_code == 204
        snapshot.assert_not_called()


@pytest.mark.django_db(transaction=True)
@pytest.mark.parametrize("existing", [False, True])
def test_simultaneous_profile_writes_commit_one_complete_revision(sessions, existing):
    if connection.vendor != "postgresql":
        pytest.skip("Requires PostgreSQL row locks")
    first, second, other = sessions
    defaults = read_preferences(first)
    current = update_preferences(first, {**defaults, "language": "en"}) if existing else defaults
    changes = [
        {**current, "first_name": "Adam", "language": "de", "theme": "dark"},
        {**current, "first_name": "Ada", "language": "ru", "theme": "light"},
    ]
    ready = Barrier(2, timeout=10)

    def save(request, body):
        try:
            ready.wait()
            return update_preferences(request, body)
        except Conflict:
            return None
        finally:
            connections.close_all()

    with ThreadPoolExecutor(2) as pool:
        results = list(pool.map(save, (first, second), changes))
    assert results.count(None) == 1
    winner = 1 - results.index(None)
    version = current["revision"] + 1
    assert results[winner] == {**changes[winner], "revision": version}
    assert read_preferences(first) == read_preferences(second) == results[winner]
    assert read_preferences(other) == defaults
    assert AccountPreferences.objects.get().revision == version
    assert AuditEvent.objects.filter(action="account.preferences.updated").count() == version


def test_new_profile_inherits_workspace_language_until_explicit_save(sessions):
    first, second, other = sessions
    Organization.objects.update(language="de")
    defaults = read_preferences(first)
    assert defaults["language"] == "de"
    update_preferences(first, {**defaults, "language": "en"})
    assert read_preferences(second)["language"] == "en"
    assert read_preferences(other)["language"] == "de"
    assert Organization.objects.get().language == "de"
