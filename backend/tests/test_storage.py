import time
from datetime import timedelta
from email.message import EmailMessage

import pytest
from django.contrib.auth import get_user_model
from django.utils import timezone

from accounts.maintenance import heartbeat
from accounts.models import Membership, Organization, StoragePolicy
from contacts.models import Contact, RecipientIdentity
from conversations.models import Attachment, Message, Thread
from conversations.services import ingest
from mailboxes.models import Mailbox, MailboxGrant
from recipient_control.models import Suppression

pytestmark = pytest.mark.django_db


@pytest.fixture
def owner(client):
    user = get_user_model().objects.create_user(username="storage-owner")
    org = Organization.objects.create(name="Workspace")
    Membership.objects.create(user=user, organization=org, role="owner")
    client.force_login(user)
    session = client.session
    session["mfa_verified_at"] = time.time()
    session["authenticated_at"] = time.time()
    session.save()
    return client, user, org


def test_retention_is_disabled_by_default_and_obeys_mailbox_scope(owner):
    client, user, org = owner
    accessible = Mailbox.objects.create(organization=org, name="Accessible")
    hidden = Mailbox.objects.create(organization=org, name="Hidden")
    MailboxGrant.objects.create(mailbox=accessible, user=user, can_send=True)
    old = Thread.objects.create(mailbox=accessible, subject="Trash", state="trash")
    invisible = Thread.objects.create(mailbox=hidden, subject="Hidden trash", state="trash")
    active = Thread.objects.create(mailbox=accessible, subject="Active", state="active")
    Thread.objects.update(updated_at=timezone.now() - timedelta(days=30))
    identity = RecipientIdentity.objects.create(email="retained@example.test")
    contact = Contact.objects.create(identity=identity, state="trash")
    Contact.objects.update(updated_at=timezone.now() - timedelta(days=30))
    Suppression.objects.create(recipient_key=identity.pk, source="public")
    endpoint = "/api/v1/system/storage/"
    assert client.get(endpoint).json()["threads_eligible"] == 0
    assert (
        client.post(
            endpoint + "cleanup/", {"confirm": True}, content_type="application/json"
        ).json()["threads_deleted"]
        == 0
    )
    assert (
        client.put(
            endpoint,
            {"trash_days": 1, "attachment_limit_mb": 1024},
            content_type="application/json",
        ).status_code
        == 400
    )
    assert (
        client.put(
            endpoint,
            {"trash_days": 7, "attachment_limit_mb": 1024},
            content_type="application/json",
        ).status_code
        == 200
    )
    assert client.get(endpoint).json()["threads_eligible"] == 1
    assert (
        client.post(
            endpoint + "cleanup/", {"confirm": False}, content_type="application/json"
        ).status_code
        == 400
    )
    result = client.post(
        endpoint + "cleanup/", {"confirm": True}, content_type="application/json"
    ).json()
    assert result == {"threads_deleted": 1, "contacts_deleted": 1, "blocked": 0}
    assert not Thread.objects.filter(pk=old.pk).exists()
    assert Thread.objects.filter(pk__in=[invisible.pk, active.pk]).count() == 2
    assert not Contact.objects.filter(pk=contact.pk).exists()
    assert RecipientIdentity.objects.filter(pk=identity.pk).exists()
    assert Suppression.objects.filter(recipient_key=identity.pk).exists()


def test_attachment_quota_retains_message_and_reports_omission(owner):
    client, user, org = owner
    mailbox = Mailbox.objects.create(organization=org, name="Quota")
    StoragePolicy.objects.create(pk=1, attachment_limit_mb=1)
    raw = EmailMessage()
    raw["From"] = "sender@example.test"
    raw["To"] = "recipient@example.test"
    raw["Subject"] = "Quota fixture"
    raw.set_content("Body remains readable")
    raw.add_attachment(
        b"A" * (1024 * 1024 + 1),
        maintype="application",
        subtype="octet-stream",
        filename="large.bin",
    )
    message = ingest(mailbox.pk, "INBOX", 1, 1, raw.as_bytes())
    assert message.attachment_warning and "Body remains readable" in message.text
    assert not Attachment.objects.exists()
    assert Message.objects.count() == 1


def test_diagnostics_and_policy_require_administrator_and_recent_identity(owner):
    client, user, org = owner
    heartbeat("dispatch")
    result = client.get("/api/v1/system/diagnostics/")
    assert result.status_code == 200
    assert result.json()["heartbeats"][0]["status"] == "current"
    session = client.session
    session["authenticated_at"] = 0
    session.save()
    assert (
        client.put(
            "/api/v1/system/storage/",
            {"trash_days": 7, "attachment_limit_mb": 1024},
            content_type="application/json",
        ).status_code
        == 403
    )
    Membership.objects.filter(user=user).update(role="member")
    assert client.get("/api/v1/system/diagnostics/").status_code == 403
    assert client.get("/api/v1/system/storage/").status_code == 403


def test_setup_evidence_is_scoped_and_never_claims_external_acceptance(owner):
    from mailboxes.models import ConnectionTest

    client, user, org = owner
    box = Mailbox.objects.create(organization=org, name="Visible", active=True)
    hidden = Mailbox.objects.create(organization=org, name="Hidden", active=True)
    MailboxGrant.objects.create(mailbox=box, user=user, can_send=True)
    for target in (box, hidden):
        for protocol in ("smtp", "imap"):
            ConnectionTest.objects.create(
                mailbox=target,
                protocol=protocol,
                configuration_version=1,
                status="passed",
                code="authenticated",
                checked_at=timezone.now(),
            )
    url = "/api/v1/system/setup/"
    result = client.get(url).json()
    assert result["visible_mailboxes"] == result["verified_mailboxes"] == 1
    assert result["external_acceptance_required"] and result["recipient_paused"]
    assert not result["delivery_paused"] and not result["workers_current"]
    ConnectionTest.objects.filter(mailbox=box).update(configuration_version=2)
    assert client.get(url).json()["verified_mailboxes"] == 0
    for component in ("dispatch", "mailbox-sync", "recipient-sync"):
        heartbeat(component)
    assert client.get(url).json()["workers_current"]
    Membership.objects.filter(user=user).update(role="member")
    assert client.get(url).status_code == 403


@pytest.mark.parametrize("paused", [None, True, False])
@pytest.mark.parametrize("operator_enabled", [True, False])
def test_setup_and_delivery_status_agree_without_changing_sending_policy(
    owner, settings, paused, operator_enabled
):
    from campaigns.models import DeliveryControl

    client, _, _ = owner
    settings.CORE_SENDING_ENABLED = operator_enabled
    if paused is not None:
        DeliveryControl.objects.create(pk=1, paused=paused)
    setup = client.get("/api/v1/system/setup/").json()
    delivery = client.get("/api/v1/system/delivery/").json()
    assert setup["delivery_paused"] == delivery["paused"] == bool(paused)
    assert setup["operator_sending_enabled"] == delivery["enabled_by_operator"] == operator_enabled
    assert DeliveryControl.objects.count() == (0 if paused is None else 1)


def test_recovery_receipts_are_admin_only_and_null_by_default(owner):
    from django.core.management import call_command

    client, user, org = owner
    url = "/api/v1/system/diagnostics/"
    assert client.get(url).json()["recovery"] == dict(backup=None, restore=None, offsite=None)
    call_command("record_recovery", "backup")
    receipt = client.get(url).json()["recovery"]
    assert receipt["backup"] and receipt["restore"] is None
    Membership.objects.filter(user=user).update(role="member")
    assert client.get(url).status_code == 403
