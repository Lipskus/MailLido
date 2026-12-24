import time

import pytest
import test_mailbox_connections as fixtures
from django.contrib.auth import get_user_model

from accounts.models import Membership
from mailboxes.models import Mailbox, MailboxGrant

pytestmark = pytest.mark.django_db
owner_client = fixtures.owner_client
configuration = fixtures.configuration


def test_configuration_never_returns_password_and_edit_preserves_only_same_identity(owner_client):
    client = owner_client
    created = client.post(
        "/api/v1/mailboxes/", configuration(), content_type="application/json"
    ).json()
    url = f"/api/v1/mailboxes/{created['id']}/settings/"
    result = client.get(url)
    assert result.status_code == 200 and b"private-fixture-password" not in result.content
    data = result.json()
    data.pop("signatures")
    assert data.pop("draft_usage") == []
    data["name"] = "Renamed"
    data["daily_limit"] = 35
    changed = client.put(url, data, content_type="application/json")
    assert changed.status_code == 200 and changed.json()["configuration_version"] == 2
    assert client.put(url, data, content_type="application/json").status_code == 409
    data["configuration_version"] = 2
    data["smtp"]["host"] = "other.example.test"
    assert client.put(url, data, content_type="application/json").status_code == 400
    assert Mailbox.objects.get(pk=created["id"]).configuration_version == 2
    assert not Mailbox.objects.get(pk=created["id"]).active


def test_grants_require_explicit_mailbox_access_and_preserve_an_administrator(owner_client):
    client = owner_client
    session = client.session
    session["authenticated_at"] = time.time()
    session.save()
    mailbox = client.post(
        "/api/v1/mailboxes/", configuration(), content_type="application/json"
    ).json()
    owner = Membership.objects.get(role="owner")
    user = get_user_model().objects.create_user(username="reader")
    reader = Membership.objects.create(user=user, organization=owner.organization, role="viewer")
    url = f"/api/v1/mailboxes/{mailbox['id']}/grants/"

    def change(member, access):
        return client.post(
            url, {"member_id": member.pk, "access": access}, content_type="application/json"
        )

    assert change(reader, "send").status_code == 400
    assert change(reader, "read").status_code == 200
    assert change(owner, "none").status_code == 400
    assert MailboxGrant.objects.filter(
        mailbox_id=mailbox["id"], user=owner.user, can_send=True
    ).exists()
    assert change(reader, "none").status_code == 200
    client.force_login(user)
    assert client.get(url).status_code == 403
    assert client.get(f"/api/v1/mailboxes/{mailbox['id']}/settings/").status_code == 403


def test_signatures_are_unique_per_language_and_reject_header_injection(owner_client):
    client = owner_client
    mailbox = client.post(
        "/api/v1/mailboxes/", configuration(), content_type="application/json"
    ).json()
    url = f"/api/v1/mailboxes/{mailbox['id']}/signatures/"
    signature = {"language": "pl", "display_name": "MailLido team", "text": "Pozdrawiamy"}
    assert (
        client.put(url, [signature, signature], content_type="application/json").status_code == 400
    )
    assert (
        client.put(
            url,
            [signature, {**signature, "language": "en", "text": "Best regards"}],
            content_type="application/json",
        ).status_code
        == 200
    )
    saved = client.get(f"/api/v1/mailboxes/{mailbox['id']}/settings/").json()["signatures"]
    assert len(saved) == 2
    assert (
        client.put(
            url, [{**signature, "display_name": "Bad\nHeader"}], content_type="application/json"
        ).status_code
        == 400
    )
    assert client.put(url, [], content_type="application/json").status_code == 200


def test_test_message_only_queues_designated_recipient_idempotently(owner_client):
    import uuid

    from django.utils import timezone

    from campaigns.models import SendAttempt, SendIntent
    from mailboxes.models import ConnectionTest

    client = owner_client
    session = client.session
    session["authenticated_at"] = time.time()
    session.save()
    item = client.post(
        "/api/v1/mailboxes/", configuration(), content_type="application/json"
    ).json()
    mailbox = Mailbox.objects.get(pk=item["id"])
    url = f"/api/v1/mailboxes/{mailbox.pk}/test-message/"
    data = {"request_key": str(uuid.uuid4()), "recipient": "outsider@example.test"}
    assert client.post(url, data, content_type="application/json").status_code == 400
    data["recipient"] = mailbox.email
    assert client.post(url, data, content_type="application/json").status_code == 400
    mailbox.active = True
    mailbox.save()
    for protocol in ("smtp", "imap"):
        ConnectionTest.objects.create(
            mailbox=mailbox,
            protocol=protocol,
            configuration_version=mailbox.configuration_version,
            status="passed",
            code="ok",
            checked_at=timezone.now(),
        )
    first = client.post(url, data, content_type="application/json")
    assert first.status_code == 202
    assert client.post(url, data, content_type="application/json").json() == first.json()
    assert SendIntent.objects.count() == 1 and not SendAttempt.objects.exists()
    assert SendIntent.objects.get().recipient == mailbox.email
