import json
import socket
from datetime import timedelta
from unittest.mock import patch

import pytest
from django.contrib.auth import get_user_model
from django.test import override_settings
from django.utils import timezone

from accounts.models import Membership, Organization
from accounts.security import cipher
from mailboxes.models import Mailbox
from mailboxes.transports import TransportFailure, connection

pytestmark = pytest.mark.django_db


@pytest.fixture
def owner_client(client):
    user = get_user_model().objects.create_user(username="mailbox-owner")
    Membership.objects.create(
        user=user, organization=Organization.objects.create(name="Workspace"), role="owner"
    )
    client.force_login(user)
    session = client.session
    session["mfa_verified_at"] = 1
    session.save()
    return client


def configuration():
    return {
        "name": "Team mailbox",
        "email": "team@example.test",
        "smtp": {
            "host": "smtp.example.test",
            "port": 465,
            "tls": "implicit",
            "username": "team",
            "password": "private-fixture-password",
        },
        "imap": {
            "host": "imap.example.test",
            "port": 993,
            "tls": "implicit",
            "username": "team",
            "password": "private-fixture-password",
        },
    }


def test_saved_not_ready_retest_and_configuration_changes(owner_client):
    client = owner_client
    data = configuration()
    response = client.post("/api/v1/mailboxes/", data, content_type="application/json")
    assert response.status_code == 201
    assert not response.json()["active"]
    mailbox = Mailbox.objects.get()
    assert "private-fixture-password" not in mailbox.configuration_ciphertext
    assert json.loads(cipher().decrypt(mailbox.configuration_ciphertext.encode())) == data
    assert "password" not in response.content.decode()
    base = f"/api/v1/mailboxes/{mailbox.pk}/"
    with patch("mailboxes.views.check", return_value={"status": "passed", "code": "authenticated"}):
        assert not client.post(base + "test/smtp/").json()["active"]
        assert client.post(base + "test/imap/").json()["active"]
    with patch("mailboxes.views.check", side_effect=TransportFailure("timeout")):
        result = client.post(base + "test/smtp/").json()
        assert not result["active"]
        assert next(t for t in result["tests"] if t["protocol"] == "smtp")["code"] == "timeout"
    result = client.put(base, data, content_type="application/json").json()
    assert not result["active"] and result["tests"] == [] and result["configuration_version"] == 2


def test_draft_tests_do_not_save_mailbox(owner_client):
    with patch("mailboxes.views.check", return_value={"status": "passed", "code": "authenticated"}):
        result = owner_client.post(
            "/api/v1/mailboxes/draft/test/smtp/", configuration(), content_type="application/json"
        )
    assert result.status_code == 200
    assert not Mailbox.objects.exists()


def test_old_test_cannot_mark_changed_configuration_ready(owner_client):
    owner_client.post("/api/v1/mailboxes/", configuration(), content_type="application/json")
    mailbox = Mailbox.objects.get()

    def concurrent_change(*args):
        Mailbox.objects.filter(pk=mailbox.pk).update(configuration_version=2)
        return {"status": "passed", "code": "authenticated"}

    with patch("mailboxes.views.check", side_effect=concurrent_change):
        response = owner_client.post(f"/api/v1/mailboxes/{mailbox.pk}/test/smtp/")
    assert response.status_code == 409
    mailbox.refresh_from_db()
    assert not mailbox.active
    assert not mailbox.connectiontest_set.exists()


def test_private_targets_and_mixed_dns_results_are_rejected():
    for addresses in (["127.0.0.1"], ["169.254.169.254"], ["8.8.8.8", "10.0.0.1"]):
        answers = [(socket.AF_INET, socket.SOCK_STREAM, 6, "", (a, 465)) for a in addresses]
        with (
            override_settings(MAILBOX_PRIVATE_HOST_ALLOWLIST=[]),
            patch("socket.getaddrinfo", return_value=answers),
            patch("socket.socket") as sock,
        ):
            with pytest.raises(TransportFailure, match="host_not_allowed"):
                connection("mail.example.test", 465)
            sock.assert_not_called()


@override_settings(ROOT_URLCONF="directory.urls")
def test_explicit_activation_only_after_current_independent_checks(owner_client):
    api = owner_client
    base = "/api/v2/mailboxes/"
    created = api.post(base, configuration(), content_type="application/json").json()
    path = base + created["id"] + "/"

    def change(active=True, version=1):
        return api.post(
            path + "activation/",
            {"active": active, "configuration_version": version},
            content_type="application/json",
        )

    def check(protocol):
        with patch(
            "mailboxes.views.check", return_value={"status": "passed", "code": "authenticated"}
        ):
            return api.post(path + "test/" + protocol + "/").json()

    assert change().status_code == 409
    assert not check("smtp")["active"]
    with patch("mailboxes.views.check", side_effect=TransportFailure("timeout")):
        assert not api.post(path + "test/imap/").json()["active"]
    assert change().json()["error"]["protocols"] == ["imap"]
    assert not check("imap")["active"]
    box = Mailbox.objects.get()
    box.connectiontest_set.filter(protocol="smtp").update(
        checked_at=timezone.now() - timedelta(days=2)
    )
    assert change().json()["error"]["protocols"] == ["smtp"]
    assert not check("smtp")["active"]
    assert change().json()["active"]
    assert not change(False).json()["active"]
    assert not check("imap")["active"]
    api.put(path, configuration(), content_type="application/json")
    assert change().json()["error"]["code"] == "configuration_changed"
    assert change(version=2).status_code == 409
    box.mailboxgrant_set.all().delete()
    assert change(version=2).status_code == 403
