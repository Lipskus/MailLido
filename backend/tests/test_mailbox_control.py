from unittest.mock import patch

import pytest
from django.contrib.auth import get_user_model
from django.utils import timezone

from accounts.models import Membership, Organization
from mailboxes.control import resolve
from mailboxes.models import ConnectionTest, Mailbox, MailboxGrant

pytestmark = pytest.mark.django_db
URL = "/api/v1/mailbox-control/"


@pytest.fixture
def box(client):
    user = get_user_model().objects.create_user(username="manager")
    m = Membership.objects.create(
        user=user, organization=Organization.objects.create(name="Pilot"), role="admin"
    )
    item = Mailbox.objects.create(
        name="Office",
        email="office@example.test",
        organization=m.organization,
        configuration_ciphertext="private",
    )
    MailboxGrant.objects.create(user=user, mailbox=item, can_send=True)
    client.force_login(user)
    return item


def run(client, box, action, **kw):
    return client.post(
        URL,
        {"action": action, "mailbox": str(box.pk), "version": 1, **kw},
        content_type="application/json",
    )


def test_limits(client, box):
    assert run(client, box, "activate").status_code == 400
    for p in ["smtp", "imap"]:
        ConnectionTest.objects.create(
            mailbox=box,
            protocol=p,
            configuration_version=1,
            status="passed",
            checked_at=timezone.now(),
            code="ok",
        )
    assert run(client, box, "activate").json()["active"]
    assert run(client, box, "limit", previous=20, limit=75).json() == {"active": True, "limit": 75}
    assert run(client, box, "limit", previous=20, limit=100).status_code == 409
    assert client.get(URL).json()["items"][0]["used"] == 0
    assert b"private" not in client.get(URL).content
    MailboxGrant.objects.update(can_send=False)
    assert not client.get(URL).json()["items"]
    assert run(client, box, "dns").status_code == 403


def test_dns(client, box):
    with patch("mailboxes.control.resolve") as query:
        query.side_effect = lambda name, kind: (
            None if kind == "MX" else ["v=spf1 -all", "unrelated"] if name == "example.test" else []
        )
        data = run(client, box, "dns", selector="").json()
        assert [r["status"] for r in data["records"]] == ["found", "selector", "missing", "error"]
        assert data["records"][0]["values"] == ["v=spf1 -all"]
        assert run(client, box, "dns", selector="not a selector").status_code == 400
        assert query.call_count == 3
    with patch("mailboxes.control.subprocess.run") as call:
        call.return_value.stdout = b';; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 5\nexample.test. 50 IN TXT "v=spf1 " "-all"\n'
        assert resolve("example.test", "TXT") == ["v=spf1 -all"]


def test_test_does_not_activate(client, box):
    with patch("mailboxes.control.record_test") as check:
        from rest_framework.response import Response

        check.return_value = Response({})
        assert run(client, box, "test", protocol="smtp").status_code == 200
        assert check.call_args.kwargs["automatic"] is False


def test_manual_probe_preserves_active_until_failure(client, box):
    box.active = True
    box.save()
    with patch("mailboxes.views.cipher") as key, patch("mailboxes.views.run_check") as check:
        key.return_value.decrypt.return_value = b'{"smtp": {}}'
        check.return_value = {"status": "passed", "code": "ok"}
        assert run(client, box, "test", protocol="smtp").json()["active"]
        check.return_value = {"status": "failed", "code": "failed"}
        assert not run(client, box, "test", protocol="smtp").json()["active"]
        check.return_value = {"status": "passed", "code": "ok"}
        assert not run(client, box, "test", protocol="smtp").json()["active"]
