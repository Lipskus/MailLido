import json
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
    SenderSignature.objects.create(mailbox=campaign.mailbox, language="pl", text="Pozdrawiamy")
    intent = start(campaign, owner)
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
