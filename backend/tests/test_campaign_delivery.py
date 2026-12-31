import json
import uuid
from datetime import timedelta
from unittest.mock import Mock

import pytest
from django.contrib.auth import get_user_model
from django.test import override_settings
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from accounts.models import Membership, Organization
from accounts.security import cipher
from campaigns.models import Campaign, SendAttempt, SenderSignature, SendIntent
from campaigns.services import content, deliver, prepare
from contacts.models import Contact, RecipientIdentity
from mailboxes.access import grant_access
from mailboxes.models import ConnectionTest, Mailbox

pytestmark = pytest.mark.django_db


@pytest.fixture
def campaign_fixture():
    owner = get_user_model().objects.create_user(username="campaign-owner")
    org = Organization.objects.create(name="Workspace")
    Membership.objects.create(user=owner, organization=org, role="owner")
    mailbox = Mailbox.objects.create(
        organization=org,
        name="Fixture",
        email="sender@example.test",
        active=True,
        configuration_ciphertext=cipher().encrypt(json.dumps({"smtp": {}}).encode()).decode(),
    )
    grant_access(owner, mailbox, owner, can_send=True)
    for protocol in ("smtp", "imap"):
        ConnectionTest.objects.create(
            mailbox=mailbox,
            configuration_version=1,
            protocol=protocol,
            status="passed",
            code="authenticated",
            checked_at=timezone.now(),
        )
    contact = Contact.objects.create(
        identity=RecipientIdentity.objects.create(email="recipient@example.test"),
        name="Ada",
        language="pl",
    )
    campaign = Campaign.objects.create(
        name="Fixture",
        mailbox=mailbox,
        created_by=owner,
        purpose="correspondence",
        variants={"pl": {"subject": "Witaj {{name}}", "text": "Zwykła wiadomość dla {{name}}"}},
        window_start=0,
        window_end=24,
    )
    campaign.audience.add(contact)
    return campaign, owner, contact


def start(campaign, owner):
    prepare(campaign.pk, owner)
    campaign.refresh_from_db()
    campaign.state = "running"
    campaign.save()
    return SendIntent.objects.get(campaign=campaign)


def test_plain_correspondence_snapshot_and_duplicate_delivery(campaign_fixture):
    campaign, owner, contact = campaign_fixture
    signature = SenderSignature.objects.create(
        mailbox=campaign.mailbox, language="pl", text="Pozdrawiamy", display_name="MailLido team"
    )
    intent = start(campaign, owner)
    assert intent.sender_name == "MailLido team"
    signature.display_name = "Changed after preparation"
    signature.text = "Changed signature"
    signature.save()
    assert intent.subject == "Witaj Ada"
    assert intent.text.endswith("Pozdrawiamy")
    assert "Unsubscribe" not in intent.text and not intent.unsubscribe_url
    assert intent.recipient_link_id is None
    contact.name = "Changed after approval"
    contact.save()
    transport = Mock(return_value={"state": "accepted", "code": "smtp_accepted"})
    assert deliver(intent.pk, transport=transport) == "accepted"
    assert deliver(intent.pk, transport=transport) == "not_claimed"
    assert transport.call_count == 1
    assert transport.call_args.args[3] == "Witaj Ada"
    assert transport.call_args.kwargs["unsubscribe_url"] == ""
    assert transport.call_args.kwargs["sender_name"] == "MailLido team"
    assert SendAttempt.objects.count() == 1


def test_unknown_submission_is_never_blindly_retried(campaign_fixture):
    campaign, owner, _ = campaign_fixture
    intent = start(campaign, owner)
    transport = Mock(side_effect=TimeoutError)
    assert deliver(intent.pk, transport=transport) == "unknown"
    assert deliver(intent.pk, transport=transport) == "not_claimed"
    assert transport.call_count == 1
    assert SendAttempt.objects.get().state == "unknown"


def test_pause_revoked_access_and_shared_daily_limit_block_claims(campaign_fixture):
    campaign, owner, _ = campaign_fixture
    intent = start(campaign, owner)
    transport = Mock(return_value={"state": "accepted", "code": "smtp_accepted"})
    campaign.state = "paused"
    campaign.save()
    assert deliver(intent.pk, transport=transport) == "not_claimed"
    campaign.state = "running"
    campaign.save()
    Membership.objects.filter(user=owner).update(active=False)
    assert deliver(intent.pk, transport=transport) == "permission_denied"
    Membership.objects.filter(user=owner).update(active=True)
    Mailbox.objects.filter(pk=campaign.mailbox_id).update(daily_limit=0)
    assert deliver(intent.pk, transport=transport) == "daily_limit"
    transport.assert_not_called()
    assert not SendAttempt.objects.exists()


def test_missing_translation_and_stale_tests_reject_preparation(campaign_fixture):
    campaign, owner, contact = campaign_fixture
    contact.language = "de"
    contact.save()
    with pytest.raises(ValidationError, match="Missing language"):
        prepare(campaign.pk, owner)
    assert not SendIntent.objects.exists()
    campaign.fallback_language = "pl"
    campaign.save()
    assert content(campaign, contact)["language"] == "pl"
    ConnectionTest.objects.update(checked_at=timezone.now() - timedelta(days=2))
    with pytest.raises(ValidationError, match="24 hours"):
        prepare(campaign.pk, owner)
    assert not SendIntent.objects.exists()


def test_marketing_requires_public_state_and_inserts_only_explicit_capability(campaign_fixture):
    import uuid

    from recipient_control.models import Suppression, SyncState

    campaign, owner, contact = campaign_fixture
    campaign.purpose = "marketing"
    campaign.save()
    generation = uuid.uuid4()
    SyncState.objects.create(generation=generation, paused=False)

    class Edge:
        def call(self, operation, data):
            return {
                "protocol": 1,
                "generation": str(generation),
                "handle": data["handle"],
                "opted_out": False,
                "expired": False,
            }

    edge = Edge()
    with override_settings(PUBLIC_RECIPIENT_ORIGIN="https://links.example.test"):
        prepare(campaign.pk, owner, edge=edge)
    intent = SendIntent.objects.get()
    assert intent.unsubscribe_url.startswith("https://links.example.test/u/")
    assert intent.unsubscribe_url in intent.text
    campaign.state = "running"
    campaign.save()
    Suppression.objects.create(recipient_key=contact.pk)
    transport = Mock()
    assert deliver(intent.pk, edge=edge, transport=transport) == "marketing_blocked"
    transport.assert_not_called()
    intent.refresh_from_db()
    assert intent.state == "suppressed"


def test_html_is_sanitized_and_personalization_cannot_inject_markup(campaign_fixture):
    campaign, _, contact = campaign_fixture
    campaign.purpose = "marketing"
    campaign.variants["pl"]["html"] = (
        '<p>{{name}}</p><script>alert(1)</script><img src="https://tracker.example.test/pixel"><a href="javascript:alert(2)">link</a>'
    )
    contact.name = "<img src=x onerror=alert(3)>"
    result = content(campaign, contact)
    assert "<script" not in result["html"] and "<img" not in result["html"]
    assert "javascript:" not in result["html"]
    assert "&lt;img" in result["html"]
    campaign.purpose = "correspondence"
    assert content(campaign, contact)["html"] == ""


@pytest.mark.django_db(transaction=True)
def test_concurrent_workers_claim_one_durable_attempt(campaign_fixture):
    from concurrent.futures import ThreadPoolExecutor
    from threading import Barrier, Lock

    from django.db import close_old_connections, connection

    if connection.vendor != "postgresql":
        pytest.skip("Concurrent claims require PostgreSQL in GitHub CI")
    campaign, owner, _ = campaign_fixture
    intent = start(campaign, owner)
    barrier = Barrier(2)
    lock = Lock()
    calls = []

    def transport(*args, **kwargs):
        with lock:
            calls.append(1)
        return {"state": "accepted", "code": "smtp_accepted"}

    def worker(_):
        close_old_connections()
        try:
            barrier.wait(timeout=5)
            return deliver(intent.pk, transport=transport)
        finally:
            close_old_connections()

    with ThreadPoolExecutor(max_workers=2) as pool:
        results = list(pool.map(worker, range(2)))
    assert sorted(results) == ["accepted", "not_claimed"]
    assert len(calls) == 1
    assert SendAttempt.objects.count() == 1


def test_followup_delay_and_human_reply_stop_sequence(campaign_fixture):
    from email.message import EmailMessage

    from campaigns.models import RecipientEvent
    from conversations.services import ingest

    campaign, owner, contact = campaign_fixture
    campaign.steps = [
        {"delay_days": 2, "variants": {"pl": {"subject": "Follow-up", "text": "Second message"}}}
    ]
    campaign.save()
    prepare(campaign.pk, owner)
    campaign.state = "running"
    campaign.save()
    first, followup = list(SendIntent.objects.order_by("step"))
    transport = Mock(return_value={"state": "accepted", "code": "smtp_accepted"})
    assert deliver(first.pk, transport=transport) == "accepted"
    assert deliver(followup.pk, transport=transport) == "followup_not_due"
    automatic = EmailMessage()
    automatic["From"] = contact.identity.email
    automatic["To"] = campaign.mailbox.email
    automatic["In-Reply-To"] = first.message_id
    automatic["Auto-Submitted"] = "auto-replied"
    automatic.set_content("Out of office")
    ingest(campaign.mailbox_id, "INBOX", 1, 1, automatic.as_bytes())
    followup.refresh_from_db()
    assert followup.state == "queued"
    del automatic["Auto-Submitted"]
    automatic.set_content("Human reply")
    ingest(campaign.mailbox_id, "INBOX", 1, 2, automatic.as_bytes())
    followup.refresh_from_db()
    assert followup.state == "replied"
    assert RecipientEvent.objects.filter(kind="replied").count() == 1
    assert deliver(followup.pk, transport=transport) == "not_claimed"
    assert transport.call_count == 1


def test_correspondence_request_retry_reuses_one_intent(campaign_fixture):
    import uuid

    from conversations.sending import queue_correspondence

    campaign, owner, contact = campaign_fixture
    data = {
        "request_key": uuid.uuid4(),
        "mailbox_id": campaign.mailbox_id,
        "recipient": contact.identity.email,
        "subject": "Plain reply",
        "text": "Body",
        "language": "pl",
    }
    first = queue_correspondence(owner, data)
    second = queue_correspondence(owner, data)
    assert first.pk == second.pk
    assert SendIntent.objects.count() == 1
    assert not first.unsubscribe_url and not first.html
    with pytest.raises(ValidationError, match="Request key"):
        queue_correspondence(owner, {**data, "text": "Different"})


def test_configuration_change_blocks_approved_sender_snapshot(campaign_fixture):
    campaign, owner, _ = campaign_fixture
    intent = start(campaign, owner)
    Mailbox.objects.filter(pk=campaign.mailbox_id).update(
        configuration_version=2, email="changed@example.test"
    )
    transport = Mock()
    assert deliver(intent.pk, transport=transport) == "configuration_changed"
    transport.assert_not_called()


def test_dsn_failure_stops_followups_once(campaign_fixture):
    from email.message import EmailMessage

    from campaigns.models import RecipientEvent
    from conversations.services import ingest

    campaign, owner, contact = campaign_fixture
    campaign.steps = [
        {"delay_days": 2, "variants": {"pl": {"subject": "Later", "text": "Followup"}}}
    ]
    campaign.save()
    prepare(campaign.pk, owner)
    campaign.state = "running"
    campaign.save()
    first, followup = list(SendIntent.objects.order_by("step"))
    deliver(first.pk, transport=Mock(return_value={"state": "accepted", "code": "smtp_accepted"}))
    report = EmailMessage()
    report["From"] = "mailer-daemon@example.test"
    report["To"] = campaign.mailbox.email
    report["Auto-Submitted"] = "auto-generated"
    report.set_type("multipart/report")
    explanation = EmailMessage()
    explanation.set_content("Delivery failed")
    report.attach(explanation)
    status = EmailMessage()
    status.set_type("message/delivery-status")
    block = EmailMessage()
    block["Final-Recipient"] = "rfc822; " + contact.identity.email
    block["Action"] = "failed"
    block["Status"] = "5.1.1"
    status.set_payload([block])
    report.attach(status)
    original = EmailMessage()
    original.set_content("Message-ID: " + first.message_id + "\r\n", subtype="rfc822-headers")
    report.attach(original)
    raw = report.as_bytes()
    ingest(campaign.mailbox_id, "INBOX", 1, 50, raw)
    ingest(campaign.mailbox_id, "INBOX", 1, 50, raw)
    followup.refresh_from_db()
    assert followup.state == "bounced"
    assert RecipientEvent.objects.filter(kind="bounced").count() == 1


def test_interrupted_attempt_recovery_records_unknown_and_never_resends(campaign_fixture, client):
    import time

    from campaigns.models import AttemptReview, DeliveryControl
    from campaigns.tasks import recover_interrupted

    campaign, owner, contact = campaign_fixture
    intent = start(campaign, owner)
    intent.state = "submitting"
    intent.save()
    attempt = SendAttempt.objects.create(intent=intent)
    SendAttempt.objects.filter(pk=attempt.pk).update(
        started_at=timezone.now() - timedelta(minutes=6)
    )
    assert recover_interrupted() == 1
    assert recover_interrupted() == 0
    intent.refresh_from_db()
    assert intent.state == "unknown"
    transport = Mock()
    assert deliver(intent.pk, transport=transport) == "not_claimed"
    transport.assert_not_called()
    client.force_login(owner)
    session = client.session
    session["mfa_verified_at"] = time.time()
    session["authenticated_at"] = time.time()
    session.save()
    DeliveryControl.objects.update_or_create(pk=1, defaults={"paused": True})
    assert (
        client.post(
            "/api/v1/system/delivery/", {"paused": False}, content_type="application/json"
        ).status_code
        == 400
    )
    result = client.post(
        f"/api/v1/outbox/attempts/{attempt.pk}/review/",
        {"note": "Provider log reviewed; delivery remains uncertain"},
        content_type="application/json",
    )
    assert result.status_code == 204
    assert AttemptReview.objects.count() == 1
    assert (
        client.post(
            "/api/v1/system/delivery/", {"paused": False}, content_type="application/json"
        ).status_code
        == 200
    )
    intent.refresh_from_db()
    assert intent.state == "unknown"
    assert client.get("/api/v1/outbox/").json()["results"][0]["reviewed"] is True
    campaign.mailbox.mailboxgrant_set.all().delete()
    assert client.get("/api/v1/outbox/").json()["count"] == 0


def test_draft_edit_conflicts_and_prepared_preview_uses_snapshot(campaign_fixture, client):
    import time

    campaign, owner, contact = campaign_fixture
    client.force_login(owner)
    session = client.session
    session["mfa_verified_at"] = time.time()
    session.save()
    url = f"/api/v1/campaigns/{campaign.pk}/draft/"
    data = client.get(url).json()
    data.pop("id")
    data.pop("state")
    data["name"] = "Reviewed draft"
    assert client.put(url, data, content_type="application/json").status_code == 200
    assert client.put(url, data, content_type="application/json").status_code == 409
    prepare(campaign.pk, owner)
    contact.name = "Changed after preparation"
    contact.save()
    preview = client.get(f"/api/v1/campaigns/{campaign.pk}/preview/").json()["messages"]
    assert preview[0]["prepared"] is True
    assert preview[0]["subject"] == "Witaj Ada"
    data["revision"] = 2
    assert client.put(url, data, content_type="application/json").status_code == 409


def test_all_outbound_block_prevents_correspondence_and_prepared_delivery(campaign_fixture):
    from rest_framework.exceptions import ValidationError

    from contacts.models import OutboundBlock
    from conversations.sending import queue_correspondence

    campaign, owner, contact = campaign_fixture
    intent = start(campaign, owner)
    OutboundBlock.objects.create(
        identity=contact.identity, note="Recipient requested no further mail"
    )
    transport = Mock()
    assert deliver(intent.pk, transport=transport) == "recipient_blocked"
    transport.assert_not_called()
    with pytest.raises(ValidationError):
        queue_correspondence(
            owner,
            {
                "request_key": uuid.uuid4(),
                "mailbox_id": campaign.mailbox_id,
                "recipient": contact.identity.email,
                "language": "en",
                "subject": "Do not send",
                "text": "Blocked",
            },
        )


def test_manual_marketing_keeps_purpose_and_honors_optout(campaign_fixture, monkeypatch):
    from conversations.models import Message
    from conversations.sending import queue_correspondence
    from conversations.services import record_outbound
    from recipient_control.models import Suppression, SyncState

    campaign, owner, contact = campaign_fixture
    generation = uuid.uuid4()
    SyncState.objects.create(generation=generation, paused=False)

    class Edge:
        def call(self, operation, data):
            return {
                "protocol": 1,
                "generation": str(generation),
                "handle": data["handle"],
                "opted_out": False,
                "expired": False,
            }

    monkeypatch.setattr("campaigns.services.public_client", lambda: Edge())
    data = {
        "request_key": uuid.uuid4(),
        "mailbox_id": campaign.mailbox_id,
        "recipient": contact.identity.email,
        "subject": "Individual message",
        "text": "Literal {{name}}",
        "language": "pl",
        "purpose": "marketing",
    }
    with override_settings(PUBLIC_RECIPIENT_ORIGIN="https://links.example.test"):
        intent = queue_correspondence(owner, data)
    assert intent.campaign.purpose == "marketing"
    assert intent.unsubscribe_url in intent.text
    assert "{{name}}" in intent.text
    record_outbound(intent)
    record_outbound(intent)
    assert Message.objects.count() == 1
    assert Message.objects.get().purpose == "marketing"
    Suppression.objects.create(recipient_key=contact.pk)
    with pytest.raises(ValidationError, match="opted out"):
        queue_correspondence(owner, {**data, "request_key": uuid.uuid4()})
    ordinary = queue_correspondence(
        owner, {**data, "request_key": uuid.uuid4(), "purpose": "correspondence"}
    )
    assert not ordinary.unsubscribe_url and ordinary.text == "Literal {{name}}"
    record_outbound(ordinary)
    assert Message.objects.filter(purpose="correspondence").count() == 1


def test_campaign_pages_are_stable_scoped_and_searchable(campaign_fixture, client):
    campaign, owner, _ = campaign_fixture
    Membership.objects.filter(user=owner).update(role="member")
    client.force_login(owner)
    Campaign.objects.bulk_create(
        [
            Campaign(name=f"Paged {i}", mailbox=campaign.mailbox, created_by=owner)
            for i in range(101)
        ]
    )
    hidden = Mailbox.objects.create(organization_id=1, name="Hidden")
    Campaign.objects.create(name="Paged hidden", mailbox=hidden, created_by=owner)
    first = client.get("/api/v1/campaigns/?q=Paged").json()
    second = client.get("/api/v1/campaigns/?q=Paged&offset=100").json()
    assert client.get(f"/api/v1/campaigns/?mailbox={hidden.pk}").json()["count"] == 0
    assert client.get("/api/v1/campaigns/?mailbox=bad").status_code == 400
    language = next(iter(campaign.variants))
    filtered = client.get(
        "/api/v1/campaigns/", {"creator": owner.username, "language": language}
    ).json()
    assert filtered["count"] == 1
    assert filtered["results"][0]["mailbox_name"] == campaign.mailbox.name
    assert first["count"] == 101 and len(first["results"]) == 100
    assert len(second["results"]) == 1
    assert not {c["id"] for c in first["results"]} & {c["id"] for c in second["results"]}
    assert client.get("/api/v1/campaigns/?offset=-1").status_code == 400


def test_saved_draft_is_consumed_atomically_and_retry_is_idempotent(campaign_fixture):
    from conversations.models import ComposerDraft
    from conversations.sending import queue_correspondence

    campaign, user, contact = campaign_fixture
    saved = ComposerDraft.objects.create(
        author=user,
        mailbox=campaign.mailbox,
        recipient=contact.identity.email,
        subject="Saved draft",
        text="  Body\n",
        language="pl",
    )
    data = {
        "request_key": saved.pk,
        "draft_id": saved.pk,
        "draft_revision": 1,
        "mailbox_id": campaign.mailbox_id,
        "recipient": saved.recipient,
        "subject": saved.subject,
        "text": saved.text,
        "language": "pl",
        "purpose": "correspondence",
    }
    with pytest.raises(ValidationError, match="Save all draft"):
        queue_correspondence(user, {**data, "text": "Unsaved change"})
    assert ComposerDraft.objects.filter(pk=saved.pk).exists()
    intent = queue_correspondence(user, data)
    assert not ComposerDraft.objects.filter(pk=saved.pk).exists()
    assert queue_correspondence(user, data).pk == intent.pk
    assert SendIntent.objects.count() == 1


def test_group_recipient_blocks_limits_and_reply_threading(campaign_fixture):
    from email.message import EmailMessage

    from campaigns.models import RecipientEvent
    from contacts.models import OutboundBlock
    from conversations.sending import queue_correspondence
    from conversations.services import ingest

    campaign, user, contact = campaign_fixture
    data = {
        "request_key": uuid.uuid4(),
        "mailbox_id": campaign.mailbox_id,
        "recipient": contact.identity.email,
        "cc": ["other@example.test"],
        "subject": "Group",
        "text": "Shared text",
        "language": "pl",
    }
    group = queue_correspondence(user, data)
    other = Contact.objects.get(identity__email="other@example.test")
    assert group.recipient_count == 2 and group.additional_recipient_keys == [str(other.pk)]
    campaign.mailbox.daily_limit = 1
    campaign.mailbox.save()
    transport = Mock(return_value={"state": "accepted", "code": "smtp_accepted"})
    assert deliver(group.pk, transport=transport) == "daily_limit"
    transport.assert_not_called()
    campaign.mailbox.daily_limit = 2
    campaign.mailbox.save()
    assert deliver(group.pk, transport=transport) == "accepted"
    group.refresh_from_db()
    reply = EmailMessage()
    reply["From"] = other.identity.email
    reply["To"] = campaign.mailbox.email
    reply["Cc"] = contact.identity.email
    reply["In-Reply-To"] = group.message_id
    reply.set_content("Group response")
    incoming = ingest(campaign.mailbox_id, "INBOX", 1, 200, reply.as_bytes())
    assert incoming.thread_id == group.conversation_thread_id
    assert incoming.cc_recipients == [contact.identity.email]
    assert RecipientEvent.objects.filter(intent=group, kind="replied").count() == 1
    blocked = queue_correspondence(user, {**data, "request_key": uuid.uuid4()})
    OutboundBlock.objects.create(identity=other.identity)
    assert deliver(blocked.pk, transport=transport) == "recipient_blocked"
    assert transport.call_count == 1
    single = queue_correspondence(user, {**data, "request_key": uuid.uuid4(), "cc": []})
    assert deliver(single.pk, transport=transport) == "daily_limit"
    with pytest.raises(ValidationError, match="blocks all outbound"):
        queue_correspondence(user, {**data, "request_key": uuid.uuid4()})
    with pytest.raises(ValidationError, match="campaign"):
        queue_correspondence(user, {**data, "request_key": uuid.uuid4(), "purpose": "marketing"})


def test_group_dsn_blocks_only_the_failed_recipient(campaign_fixture):
    from email.message import EmailMessage

    from contacts.models import OutboundBlock
    from conversations.sending import queue_correspondence
    from conversations.services import ingest

    campaign, user, contact = campaign_fixture
    intent = queue_correspondence(
        user,
        {
            "request_key": uuid.uuid4(),
            "mailbox_id": campaign.mailbox_id,
            "recipient": contact.identity.email,
            "cc": ["failed@example.test"],
            "subject": "Group",
            "text": "Body",
            "language": "pl",
        },
    )
    other_group = queue_correspondence(
        user,
        {
            "request_key": uuid.uuid4(),
            "mailbox_id": campaign.mailbox_id,
            "recipient": contact.identity.email,
            "bcc": ["failed@example.test"],
            "subject": "Another queued group",
            "text": "Also must stop on failure",
            "language": "pl",
        },
    )
    report = EmailMessage()
    report["From"] = "mailer-daemon@example.test"
    report["Auto-Submitted"] = "auto-generated"
    report.set_type("multipart/report")
    status = EmailMessage()
    status.set_type("message/delivery-status")
    block = EmailMessage()
    block["Final-Recipient"] = "rfc822; failed@example.test"
    block["Action"] = "failed"
    status.set_payload([block])
    report.attach(status)
    original = EmailMessage()
    original.set_content("Message-ID: " + intent.message_id + "\r\n", subtype="rfc822-headers")
    report.attach(original)
    ingest(campaign.mailbox_id, "INBOX", 1, 202, report.as_bytes())
    assert OutboundBlock.objects.get().identity.email == "failed@example.test"
    assert not OutboundBlock.objects.filter(identity=contact.identity).exists()
    other_group.refresh_from_db()
    assert other_group.state == "blocked"


@pytest.mark.parametrize("recipient_role", ["extra_to", "cc", "bcc"])
@pytest.mark.parametrize("restriction", ["archive", "bulk_trash", "block"])
def test_group_restriction_is_terminal_even_after_restore(
    campaign_fixture, client, recipient_role, restriction
):
    import time

    from conversations.sending import queue_correspondence

    campaign, user, contact = campaign_fixture
    intent = queue_correspondence(
        user,
        {
            "request_key": uuid.uuid4(),
            "mailbox_id": campaign.mailbox_id,
            "recipient": contact.identity.email,
            recipient_role: ["restricted@example.test"],
            "subject": "Pending group",
            "text": "Must not resume after restriction clears",
            "language": "pl",
        },
    )
    other = Contact.objects.get(identity__email="restricted@example.test")
    unrelated = queue_correspondence(
        user,
        {
            "request_key": uuid.uuid4(),
            "mailbox_id": campaign.mailbox_id,
            "recipient": contact.identity.email,
            "subject": "Unrelated",
            "text": "No restricted recipient",
            "language": "pl",
        },
    )
    client.force_login(user)
    session = client.session
    session["mfa_verified_at"] = time.time()
    session["authenticated_at"] = time.time()
    session.save()
    url = f"/api/v1/contacts/{other.pk}/"
    if restriction == "block":
        response = client.post(
            url + "outbound-block/",
            {"blocked": True, "note": "Recipient requested no more contact"},
            content_type="application/json",
        )
        assert response.status_code == 204
        # Model a queue row committed after an inbound DSN set the restriction.
        # Operator clearance must terminally stop it too, not expose it to dispatch.
        SendIntent.objects.filter(pk=intent.pk).update(state="queued")
        response = client.post(
            url + "outbound-block/",
            {"blocked": False, "note": "Reviewed block; do not resume old mail"},
            content_type="application/json",
        )
        assert response.status_code == 204
        expected = "blocked"
    else:
        if restriction == "archive":
            response = client.patch(url, {"state": "archived"}, content_type="application/json")
        else:
            response = client.post(
                "/api/v1/contacts/bulk/",
                {"ids": [str(other.pk)], "state": "trash"},
                content_type="application/json",
            )
        assert response.status_code == 200
        assert (
            client.patch(url, {"state": "active"}, content_type="application/json").status_code
            == 200
        )
        expected = "cancelled"
    intent.refresh_from_db()
    unrelated.refresh_from_db()
    assert intent.state == expected
    assert unrelated.state == "queued"
    transport = Mock(return_value={"state": "accepted", "code": "smtp_accepted"})
    assert deliver(intent.pk, transport=transport) == "not_claimed"
    transport.assert_not_called()


def test_group_claim_cancels_missing_additional_contact(campaign_fixture):
    from conversations.sending import queue_correspondence

    campaign, user, contact = campaign_fixture
    intent = queue_correspondence(
        user,
        {
            "request_key": uuid.uuid4(),
            "mailbox_id": campaign.mailbox_id,
            "recipient": contact.identity.email,
            "bcc": ["missing@example.test"],
            "subject": "Missing recipient",
            "text": "Do not wait indefinitely",
            "language": "pl",
        },
    )
    Contact.objects.get(identity__email="missing@example.test").delete()
    transport = Mock()
    assert deliver(intent.pk, transport=transport) == "recipient_inactive"
    intent.refresh_from_db()
    assert intent.state == "cancelled"
    transport.assert_not_called()


def test_saved_attachments_transfer_once_after_acceptance(campaign_fixture):
    from django.core.files.base import ContentFile

    from conversations.models import Attachment, ComposerDraft
    from conversations.sending import queue_correspondence

    campaign, user, contact = campaign_fixture
    draft = ComposerDraft.objects.create(
        author=user,
        mailbox=campaign.mailbox,
        recipient=contact.identity.email,
        subject="File",
        text="Attached",
        language="pl",
    )
    item = Attachment.objects.create(
        draft=draft,
        name="proof.txt",
        size=5,
        content_type="text/plain",
        file=ContentFile(b"proof", name="proof.txt"),
    )
    original_path = item.file.name
    data = {
        "request_key": uuid.uuid4(),
        "draft_id": draft.pk,
        "draft_revision": 1,
        "mailbox_id": campaign.mailbox_id,
        "recipient": contact.identity.email,
        "subject": "File",
        "text": "Attached",
        "language": "pl",
        "purpose": "correspondence",
    }
    intent = queue_correspondence(user, data)
    item.refresh_from_db()
    assert item.intent_id == intent.pk and item.draft_id is None
    assert queue_correspondence(user, data).pk == intent.pk
    transport = Mock(return_value={"state": "accepted", "code": "smtp_accepted"})
    assert deliver(intent.pk, transport=transport) == "accepted"
    assert transport.call_args.kwargs["attachments"] == [{"name": "proof.txt", "data": b"proof"}]
    item.refresh_from_db()
    assert item.message_id and not item.intent_id and item.file.name == original_path
    assert Attachment.objects.count() == 1
    assert deliver(intent.pk, transport=transport) == "not_claimed"
    assert transport.call_count == 1


def test_tracking_opt_in_capsule_privacy_health_and_report(campaign_fixture, client, settings):
    import base64
    import hashlib
    import re

    from cryptography.hazmat.primitives.ciphers.aead import AESGCM

    from campaigns.models import TrackingLink
    from recipient_control.models import SyncState

    campaign, user, _ = campaign_fixture
    campaign.purpose = "marketing"
    campaign.tracking_enabled = True
    destination = "https://destination.example.test/private?customer=secret-person&lang=pl"
    campaign.variants = {
        "pl": {
            "subject": "Track",
            "text": destination,
            "html": f'<p><a href="{destination}">Visit</a></p>',
        }
    }
    campaign.save()
    generation = uuid.uuid4()
    SyncState.objects.create(generation=generation, paused=False)

    class Edge:
        def __init__(self):
            self.records = []
            self.available = True
            self.observed = None

        def call(self, operation, data):
            if operation == "status":
                return {"protocol": 1, "generation": str(generation), "sequence": 0}
            if operation == "track-provision":
                self.records.append(data)
                return {"handle": data["handle"], "ready": True}
            if operation == "track-check":
                return {
                    "results": [
                        {"handle": h, "available": self.available, "observed_at": self.observed}
                        for h in data["handles"]
                    ]
                }
            return {
                "protocol": 1,
                "generation": str(generation),
                "handle": data["handle"],
                "opted_out": False,
                "expired": False,
            }

    edge = Edge()
    with override_settings(PUBLIC_RECIPIENT_ORIGIN="https://links.example.test"):
        prepare(campaign.pk, user, edge=edge)
    intent = campaign.sendintent_set.get()
    assert "secret-person" not in json.dumps(edge.records)
    assert TrackingLink.objects.filter(intent=intent).count() == 2
    capsule = re.search(r"/t/click/[^\s]+/#([A-Za-z0-9_-]+)", intent.text).group(1)
    encoded = base64.urlsafe_b64decode(capsule + "=" * (-len(capsule) % 4))
    assert AESGCM(encoded[:32]).decrypt(encoded[32:44], encoded[44:], None).decode() == destination
    click = next(row for row in edge.records if row["kind"] == "click")
    assert click["capsule_digest"] == hashlib.sha256(capsule.encode()).hexdigest()
    assert intent.unsubscribe_url in intent.text
    assert "<img " in intent.html
    campaign.state = "running"
    campaign.save()
    transport = Mock(return_value={"state": "accepted", "code": "smtp_accepted"})
    settings.PUBLIC_RECIPIENT_ORIGIN = "https://new.example.test"
    assert deliver(intent.pk, edge=edge, transport=transport) == "configuration_changed"
    transport.assert_not_called()
    settings.PUBLIC_RECIPIENT_ORIGIN = "https://links.example.test"
    edge.available = False
    assert deliver(intent.pk, edge=edge, transport=transport) == "tracking_unavailable"
    transport.assert_not_called()
    edge.available = True
    edge.observed = timezone.now().isoformat()
    assert deliver(intent.pk, edge=edge, transport=transport) == "accepted"
    client.force_login(user)
    import time

    session = client.session
    session["mfa_verified_at"] = time.time()
    session["authenticated_at"] = time.time()
    session.save()
    report = client.get("/api/v1/reports/").json()
    assert report["opens"] == report["clicks"] == report["tracked_intents"] == 1
    assert report["tracking"] == "enabled_approximate"


@pytest.mark.parametrize("missing", [True, False])
def test_outbound_file_failure_preserves_intent_without_retry(campaign_fixture, missing):
    from django.core.files.base import ContentFile

    from conversations.models import Attachment

    campaign, owner, _ = campaign_fixture
    intent = start(campaign, owner)
    item = Attachment.objects.create(
        intent=intent, name="proof.txt", size=5, file=ContentFile(b"proof", name="proof.txt")
    )
    if missing:
        item.file.storage.delete(item.file.name)
    transport = Mock(side_effect=OSError("connection interrupted"))
    assert deliver(intent.pk, transport=transport) == ("failed" if missing else "unknown")
    attempt = SendAttempt.objects.get(intent=intent)
    assert attempt.code == ("attachment_unavailable" if missing else "interrupted_submission")
    item.refresh_from_db()
    assert item.intent_id == intent.pk and item.message_id is None
    assert deliver(intent.pk, transport=transport) == "not_claimed"
    assert transport.call_count == (0 if missing else 1)
    if not missing:
        assert item.file.read() == b"proof"


@pytest.mark.parametrize(
    "instant,expected",
    [
        ("2026-03-29T00:30:00+00:00", "outside_window"),
        ("2026-03-29T01:30:00+00:00", "accepted"),
        ("2026-10-25T00:30:00+00:00", "accepted"),
        ("2026-10-25T01:30:00+00:00", "accepted"),
    ],
)
def test_local_sending_window_across_daylight_saving(campaign_fixture, instant, expected):
    from datetime import datetime
    from unittest.mock import patch

    campaign, owner, _ = campaign_fixture
    campaign.timezone = "Europe/Warsaw"
    campaign.window_start = 2
    campaign.window_end = 4
    campaign.save()
    intent = start(campaign, owner)
    fixed = datetime.fromisoformat(instant)
    ConnectionTest.objects.update(checked_at=fixed)
    transport = Mock(return_value={"state": "accepted", "code": "smtp_accepted"})
    with patch("campaigns.services.timezone.now", return_value=fixed):
        assert deliver(intent.pk, transport=transport) == expected
        if expected == "accepted":
            assert deliver(intent.pk, transport=transport) == "not_claimed"
    assert transport.call_count == (1 if expected == "accepted" else 0)


def test_saved_campaign_test_is_designated_revision_bound_and_idempotent(campaign_fixture, client):
    campaign, user, _ = campaign_fixture
    campaign.steps = [
        {
            "delay_days": 1,
            "variants": {"pl": {"subject": "Follow-up {{name}}", "text": "Test step"}},
        }
    ]
    campaign.save()
    client.force_login(user)
    session = client.session
    session["mfa_verified_at"] = timezone.now().timestamp()
    session["authenticated_at"] = timezone.now().timestamp()
    session.save()
    url = f"/api/v1/campaigns/{campaign.pk}/test/"
    data = {
        "request_key": str(uuid.uuid4()),
        "revision": campaign.revision,
        "recipient": "not-designated@example.test",
        "language": "pl",
        "step": 1,
    }
    assert client.post(url, data, content_type="application/json").status_code == 400
    data["recipient"] = campaign.mailbox.email
    stale = client.post(url, {**data, "revision": 999}, content_type="application/json")
    assert stale.status_code == 409 and SendIntent.objects.count() == 0
    result = client.post(url, data, content_type="application/json")
    assert result.status_code == 202
    assert client.post(url, data, content_type="application/json").json() == result.json()
    intent = SendIntent.objects.get()
    assert intent.recipient == campaign.mailbox.email
    assert intent.subject == "[TEST] Follow-up MailLido test" and intent.text == "Test step"
    assert intent.campaign.purpose == campaign.purpose and intent.campaign.state == "running"
    campaign.refresh_from_db()
    assert campaign.state == "draft" and not campaign.sendintent_set.exists()
    assert Campaign.objects.count() == 2
    Membership.objects.filter(user=user).update(role="member")
    assert (
        client.post(
            url, {**data, "request_key": str(uuid.uuid4())}, content_type="application/json"
        ).status_code
        == 403
    )


def test_preview_uses_real_content_and_never_queues(campaign_fixture, client):
    from contacts.models import OutboundBlock

    c, user, contact = campaign_fixture
    client.force_login(user)
    data = client.get(f"/api/v1/campaigns/{c.pk}/draft/").json()
    endpoint = "/api/v1/campaigns/review/"
    report = client.post(endpoint, data, content_type="application/json").json()
    assert report["eligible"] == 1 and report["sample"]["subject"] == "Witaj Ada"
    c.mailbox.signing_ciphertext = "invalid"
    c.mailbox.save()
    assert (
        "signing" in client.post(endpoint, data, content_type="application/json").json()["blockers"]
    )
    from rest_framework.exceptions import ValidationError

    with pytest.raises(ValidationError, match="signing certificate"):
        prepare(c.pk, user)
    OutboundBlock.objects.create(identity=contact.identity, note="Do not send")
    report = client.post(endpoint, data, content_type="application/json").json()
    assert report["eligible"] == 0 and report["excluded"] == 1 and "audience" in report["blockers"]
    assert not SendIntent.objects.exists()
    c.mailbox.mailboxgrant_set.all().delete()
    assert client.post(endpoint, data, content_type="application/json").status_code == 403


def test_nonexistent_spring_window_and_repeated_fall_hour():
    from datetime import datetime

    from campaigns.review import windows

    assert (
        windows("Europe/Warsaw", 2, 3, datetime.fromisoformat("2026-03-29T00:00:00+00:00"))[0]
        == "2026-03-30T02:00:00+02:00"
    )
    assert (
        windows("Europe/Warsaw", 2, 3, datetime.fromisoformat("2026-10-24T23:00:00+00:00"))[0]
        == "2026-10-25T02:00:00+02:00"
    )


def test_next_slot_accounts_for_shared_quota_delay_pause_and_revocation(campaign_fixture):
    from datetime import timezone as utc
    from zoneinfo import ZoneInfo

    from campaigns.models import DeliveryControl
    from campaigns.review import earliest_slot

    campaign, owner, contact = campaign_fixture
    intent = start(campaign, owner)
    now = timezone.now()
    assert earliest_slot(campaign, now) == now.astimezone(ZoneInfo(campaign.timezone)).isoformat()
    assert not SendAttempt.objects.exists()
    intent.state = "accepted"
    intent.save()
    SendAttempt.objects.create(intent=intent, state="accepted", finished_at=now)
    follow = SendIntent.objects.create(
        campaign=campaign,
        contact=contact,
        sender=intent.sender,
        predecessor=intent,
        step=1,
        delay_days=2,
    )
    campaign.timezone = "UTC"
    campaign.daily_limit = 1
    assert earliest_slot(campaign, now) == (now + timedelta(days=2)).isoformat()
    follow.delay_days = 0
    follow.save()
    reset = now.astimezone(utc.utc).replace(hour=0, minute=0, second=0, microsecond=0) + timedelta(
        days=1
    )
    assert earliest_slot(campaign, now) == reset.isoformat()
    DeliveryControl.objects.update_or_create(pk=1, defaults={"paused": True})
    assert earliest_slot(campaign, now) is None
    DeliveryControl.objects.update(paused=False)
    Membership.objects.filter(user=owner).update(active=False)
    assert earliest_slot(campaign, now) is None


def test_dispatch_skips_large_deferred_prefix_and_recovers_broker_loss(
    campaign_fixture, monkeypatch
):
    from campaigns.tasks import dispatch, submit_intent

    campaign, owner, contact = campaign_fixture
    first = start(campaign, owner)
    first.state = "accepted"
    first.save()
    attempt = SendAttempt.objects.create(intent=first, state="accepted", finished_at=timezone.now())
    SendIntent.objects.bulk_create(
        [
            SendIntent(
                campaign=campaign,
                contact=contact,
                step=i,
                predecessor=first,
                delay_days=2,
                recipient=first.recipient,
                message_id=str(i),
            )
            for i in range(1, 111)
        ]
    )
    ready = SendIntent.objects.create(
        campaign=campaign, contact=contact, step=111, recipient=first.recipient, message_id="now"
    )
    submit = Mock(side_effect=ConnectionError)
    monkeypatch.setattr(submit_intent, "delay", submit)
    with pytest.raises(ConnectionError):
        dispatch()
    submit.assert_called_once_with(str(ready.pk))
    submit.side_effect = None
    assert dispatch() == 1
    assert submit.call_args.args == (str(ready.pk),)
    attempt.finished_at = timezone.now() - timedelta(days=3)
    attempt.save()
    assert dispatch() == 100


def test_dispatch_rotates_over_full_batches_and_skips_stale_config(campaign_fixture, monkeypatch):
    from campaigns.tasks import ready_batch

    original, owner, contact = campaign_fixture
    boxes = Mailbox.objects.bulk_create(
        [
            Mailbox(organization=original.mailbox.organization, active=True, name=str(i))
            for i in range(102)
        ]
    )
    campaigns = Campaign.objects.bulk_create(
        [
            Campaign(
                mailbox=box,
                created_by=owner,
                name=box.name,
                purpose="correspondence",
                state="running",
                window_start=0,
                window_end=24,
            )
            for box in boxes
        ]
    )
    intents = SendIntent.objects.bulk_create(
        [
            SendIntent(
                campaign=c, contact=contact, recipient="test@example.test", message_id=str(c.pk)
            )
            for c in campaigns
        ]
    )
    now = timezone.now()
    monkeypatch.setattr("campaigns.tasks.timezone.now", lambda: now)
    first = set(ready_batch())
    assert len(first) == 100
    now += timedelta(minutes=2)
    assert first | set(ready_batch()) == {intent.pk for intent in intents}
    Mailbox.objects.filter(pk=boxes[0].pk).update(configuration_version=2)
    assert set(ready_batch(102)) == {intent.pk for intent in intents[1:]}


def test_followup_fallback_applies_to_whole_sequence_including_public_page(campaign_fixture):
    from recipient_control.models import SyncState

    campaign, owner, contact = campaign_fixture
    campaign.purpose = "marketing"
    campaign.variants["de"] = {"text": "Angebot", "subject": "Hallo"}
    campaign.steps = [
        {"delay_days": 3, "variants": {"de": {"subject": "Nachfrage", "text": "Mehr"}}}
    ]
    campaign.fallback_language = "de"
    campaign.save()
    generation = uuid.uuid4()
    SyncState.objects.create(generation=generation, paused=False)
    edge = Mock()

    def provision(operation, data):
        assert operation == "provision" and data["locale"] == "de"
        return {
            "protocol": 1,
            "generation": str(generation),
            "handle": data["handle"],
            "opted_out": False,
            "expired": False,
        }

    edge.call.side_effect = provision
    SenderSignature.objects.create(
        mailbox=campaign.mailbox, language="de", text="Viele Grüße", display_name="Team"
    )
    assert content(campaign, contact)["language"] == "de"
    with override_settings(PUBLIC_RECIPIENT_ORIGIN="https://links.example.test"):
        prepare(campaign.pk, owner, edge=edge)
    edge.call.assert_called_once()
    assert SendIntent.objects.count() == 2
    for intent in SendIntent.objects.all():
        assert intent.language == intent.recipient_link.locale == "de"
        assert "Viele Grüße" in intent.text and "Abmelden:" in intent.text
