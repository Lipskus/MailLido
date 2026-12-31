import json
import smtplib
import socketserver
import threading
import time
import uuid
from concurrent.futures import ThreadPoolExecutor
from datetime import timedelta
from email import policy
from email.message import EmailMessage
from email.parser import BytesParser

import pytest
from django.contrib.auth import get_user_model
from django.core.files.base import ContentFile
from django.db import OperationalError, connection, transaction
from django.test import override_settings
from django.utils import timezone
from rest_framework.exceptions import PermissionDenied, ValidationError

from accounts.models import AuditEvent, Membership, Organization
from accounts.security import cipher
from campaigns.models import Campaign, RecipientEvent, SendAttempt, SenderSignature, SendIntent
from campaigns.services import deliver, prepare
from campaigns.tasks import ready_batch, recover_interrupted
from contacts.models import Company, Contact, OutboundBlock, RecipientIdentity
from conversations.models import Attachment
from conversations.services import ingest
from directory.acquisition import reserve_first_contact
from directory.contact_review import confirm_subscription, review, revoke_review, withdraw
from directory.legacy import apply_legacy_review, review_legacy_contacts
from directory.models import (
    Affiliation,
    Audience,
    CompanyInbox,
    ContactReview,
    ListSubscription,
    Person,
    PersonAddress,
)
from directory.reply_stop import confirm_reply_stop
from directory.views import Conflict
from mailboxes import transports
from mailboxes.models import ConnectionTest, Mailbox, MailboxGrant
from recipient_control.client import PublicUnavailable
from recipient_control.models import RecipientLink, Suppression, SyncState
from recipient_control.services import (
    create_link,
    initialize,
    marketing_allowed,
    provision,
    reconcile,
    retry_paused,
)
from sales.models import Opportunity, Task

pytestmark = pytest.mark.django_db


class Edge:
    def __init__(self):
        self.generation = str(uuid.uuid4())
        self.events = []
        self.opted_out = False
        self.fail_ack = False
        self.available = True

    def call(self, operation, data):
        if not self.available or (operation == "ack" and self.fail_ack):
            raise PublicUnavailable("fixture outage")
        base = {"protocol": 1, "generation": self.generation}
        if operation == "status":
            return {**base, "sequence": len(self.events)}
        if operation in {"check", "provision"}:
            return {**base, "handle": data["handle"], "opted_out": self.opted_out, "expired": False}
        if operation == "events":
            events = [e for e in self.events if e["sequence"] > data["cursor"]]
            return {
                **base,
                "events": events,
                "cursor": events[-1]["sequence"] if events else data["cursor"],
            }
        return {**base, "acknowledged": data["cursor"]}


def setup_link():
    edge = Edge()
    initialize(edge)
    link = create_link(uuid.uuid4())
    token = provision(edge, link)
    assert token not in link.token_ciphertext
    return edge, link


def test_live_public_check_and_sticky_private_suppression():
    edge, link = setup_link()
    assert marketing_allowed(edge, link)
    edge.opted_out = True
    assert not marketing_allowed(edge, link)
    edge.opted_out = False
    assert not marketing_allowed(edge, link)
    assert Suppression.objects.get().recipient_key == link.recipient_key


def test_outage_and_restore_generation_fail_closed():
    edge, link = setup_link()
    edge.generation = str(uuid.uuid4())
    assert not marketing_allowed(edge, link)
    assert SyncState.objects.get().paused
    edge.available = False
    assert not marketing_allowed(edge, link)
    with pytest.raises(PublicUnavailable):
        initialize(edge)


def test_ack_failure_keeps_suppression_and_cursor_committed():
    edge, link = setup_link()
    edge.events = [{"sequence": 1, "handle": str(link.handle)}]
    edge.fail_ack = True
    with pytest.raises(PublicUnavailable):
        reconcile(edge)
    assert Suppression.objects.filter(recipient_key=link.recipient_key).exists()
    assert SyncState.objects.get().cursor == 1
    assert SyncState.objects.get().paused


def test_event_replay_idempotent_and_unknown_handle_pauses_atomically():
    edge, link = setup_link()
    edge.events = [{"sequence": 1, "handle": str(link.handle)}]
    reconcile(edge)
    reconcile(edge)
    assert Suppression.objects.count() == 1
    edge.events.append({"sequence": 2, "handle": str(uuid.uuid4())})
    with pytest.raises(PublicUnavailable):
        reconcile(edge)
    assert RecipientLink.objects.count() == 1
    assert SyncState.objects.get().cursor == 1
    assert SyncState.objects.get().paused


@pytest.mark.parametrize("bad", [True, -1, 2, "1"])
def test_bad_cursor_page_is_rejected(bad):
    edge, link = setup_link()
    normal_call = edge.call
    edge.call = lambda operation, data: (
        {
            "protocol": 1,
            "generation": edge.generation,
            "cursor": bad,
            "events": [{"sequence": bad, "handle": str(link.handle)}],
        }
        if operation == "events"
        else normal_call(operation, data)
    )
    with pytest.raises(PublicUnavailable):
        reconcile(edge)
    assert not Suppression.objects.exists()
    assert SyncState.objects.get().paused


def test_recover_ack_with_new_opt_out_without_resuming():
    edge, link = setup_link()
    edge.events = [{"sequence": 1, "handle": str(link.handle)}]
    edge.fail_ack = True
    with pytest.raises(PublicUnavailable):
        reconcile(edge)
    edge.fail_ack = False
    second = create_link(uuid.uuid4())
    edge.events.append({"sequence": 2, "handle": str(second.handle)})
    assert retry_paused(edge)
    assert retry_paused(edge)
    assert Suppression.objects.count() == 2
    assert SyncState.objects.get().cursor == 2
    assert SyncState.objects.get().paused
    edge.events.pop()
    with pytest.raises(PublicUnavailable):
        retry_paused(edge)
    assert SyncState.objects.get().cursor == 2


def test_paused_retry_refuses_unknown_generation_or_handle():
    edge, link = setup_link()
    with pytest.raises(PublicUnavailable):
        retry_paused(edge)
    assert not SyncState.objects.get().paused
    SyncState.objects.update(paused=True)
    previous = edge.generation
    edge.generation = str(uuid.uuid4())
    with pytest.raises(PublicUnavailable):
        retry_paused(edge)
    edge.generation = previous
    edge.events = [
        {"sequence": 1, "handle": str(link.handle)},
        {"sequence": 2, "handle": str(uuid.uuid4())},
    ]
    with pytest.raises(PublicUnavailable):
        retry_paused(edge)
    assert not Suppression.objects.exists()
    assert SyncState.objects.get().cursor == 0
    assert SyncState.objects.get().paused


def test_paused_retry_requires_recent_admin_and_keeps_audit(client, monkeypatch):
    edge, link = setup_link()
    edge.events = [{"sequence": 1, "handle": str(link.handle)}]
    monkeypatch.setattr("recipient_control.views.configured", lambda: True)
    monkeypatch.setattr("campaigns.services.public_client", lambda: edge)
    user = get_user_model().objects.create_user(username="retry-member")
    member = Membership.objects.create(
        user=user, organization=Organization.objects.create(name="Workspace"), role="member"
    )
    client.force_login(user)
    path = "/api/v1/recipient-service/retry-paused/"
    assert client.post(path).status_code == 403
    member.role = "admin"
    member.save()
    assert client.post(path).status_code == 403
    session = client.session
    session["authenticated_at"] = time.time()
    session.save()
    assert client.post(path).status_code == 409
    SyncState.objects.update(paused=True)
    edge.fail_ack = True
    assert client.post(path).status_code == 503
    edge.fail_ack = False
    assert client.post(path).json() == {"status": "caught_up_paused", "ready": False}
    assert AuditEvent.objects.filter(action="recipient_control.retry_failed").count() == 1
    assert AuditEvent.objects.filter(action="recipient_control.caught_up_paused").count() == 1
    assert SyncState.objects.get().paused
    assert Suppression.objects.count() == 1


def test_paused_retry_explicit_pages_and_no_progress():
    edge, link = setup_link()
    SyncState.objects.update(paused=True)
    edge.events = [{"sequence": i, "handle": str(link.handle)} for i in range(1, 102)]
    original = edge.call
    page_size = 0

    def page(operation, data):
        result = original(operation, data)
        if operation == "events":
            events = result["events"][:page_size]
            result["events"] = events
            result["cursor"] = events[-1]["sequence"] if events else data["cursor"]
        return result

    edge.call = page
    with pytest.raises(PublicUnavailable):
        retry_paused(edge)
    assert SyncState.objects.get().cursor == 0
    page_size = 100
    assert retry_paused(edge) is False
    assert SyncState.objects.get().cursor == 100
    assert retry_paused(edge) is True
    assert SyncState.objects.get().cursor == 101
    assert SyncState.objects.get().paused
    assert Suppression.objects.count() == 1


class Sink(socketserver.StreamRequestHandler):
    def handle(self):
        self.connection.settimeout(4)
        self.wfile.write(b"220 localhost\r\n")
        recipients = []
        while line := self.rfile.readline(2048):
            command = line.split()[0].upper()
            if command == b"QUIT":
                self.wfile.write(b"221 bye\r\n")
                return
            if command == b"EHLO":
                self.wfile.write(b"250-localhost\r\n250 AUTH PLAIN\r\n")
                continue
            if command == b"AUTH":
                self.wfile.write(b"235 authenticated\r\n")
                continue
            if command == b"RCPT":
                recipients.append(line.split(b"<")[1].split(b">")[0].decode("ascii"))
            elif command == b"DATA":
                self.wfile.write(b"354 end with dot\r\n")
                parts = []
                while chunk := self.rfile.readline(2048):
                    if chunk == b".\r\n":
                        break
                    parts.append(chunk[1:] if chunk.startswith(b"..") else chunk)
                self.server.messages.append((recipients, b"".join(parts)))
                recipients = []
            elif command not in (b"EHLO", b"HELO", b"MAIL"):
                self.wfile.write(b"502 unsupported\r\n")
                return
            self.wfile.write(b"250 ok\r\n")


@pytest.fixture
def local_receiver(monkeypatch):
    with socketserver.TCPServer(("127.0.0.1", 0), Sink) as server:
        server.messages = []

        def local_smtp(host, port, timeout):
            assert (host, port) == server.server_address
            return smtplib.SMTP(host, port, local_hostname="localhost", timeout=timeout)

        monkeypatch.setattr(transports, "SMTP", local_smtp)
        worker = threading.Thread(target=server.serve_forever, args=(0.05,), daemon=True)
        worker.start()
        try:
            yield server
        finally:
            server.shutdown()
            worker.join(timeout=7)
            assert not worker.is_alive()


def imported_receiver(client, local_receiver, language):
    org = Organization.objects.create(name="Port")
    user = get_user_model().objects.create_user(username="op")
    Membership.objects.create(user=user, organization=org, role="member")
    client.force_login(user)
    path = "/api/v1/contacts/import/apply/"
    data = {
        "csv": f"email,name,language\nmarta@port.example,Marta,{language}\n",
        "request_key": str(uuid.uuid4()),
    }
    assert client.post(path, data, content_type="application/json").json()["created"] == 1
    contact = Contact.objects.get()
    smtp = {
        "host": "127.0.0.1",
        "port": local_receiver.server_address[1],
        "tls": "fixture",
        "username": "demo",
        "password": "demo",
    }
    encrypted = cipher().encrypt(json.dumps({"smtp": smtp}).encode()).decode()
    return org, user, contact, encrypted


def local_box(org, user, sender, encrypted, language):
    box = Mailbox.objects.create(
        organization=org,
        name=sender,
        email=sender,
        active=True,
        configuration_ciphertext=encrypted,
    )
    MailboxGrant.objects.create(user=user, mailbox=box, can_send=True)
    for protocol in ("smtp", "imap"):
        ConnectionTest.objects.create(
            mailbox=box,
            protocol=protocol,
            configuration_version=box.configuration_version,
            status="passed",
            checked_at=timezone.now(),
            code="ok",
        )
    SenderSignature.objects.create(mailbox=box, language=language, text="Adam Kowalski")
    return box


@pytest.mark.parametrize("language", ["pl", "de"])
@pytest.mark.parametrize("decision", ["public", "reply", "ordinary"])
def test_csv_to_smtp_then_stop_across_mailboxes(
    client, settings, local_receiver, language, decision
):
    settings.CORE_SENDING_ENABLED = True
    settings.PUBLIC_RECIPIENT_ORIGIN = "https://preferences.example"
    edge = Edge()
    initialize(edge)
    org, user, contact, encrypted = imported_receiver(client, local_receiver, language)
    greeting = "Dzień dobry" if language == "pl" else "Guten Tag"

    def queue(sender):
        box = local_box(org, user, sender, encrypted, language)
        variant = {"subject": "Port {{ name }}", "text": greeting + " {{ name }}\nSTOP"}
        followup = {"subject": "Re: Port {{ name }}", "text": "STOP"}
        campaign = Campaign.objects.create(
            mailbox=box,
            created_by=user,
            name="Port",
            purpose="marketing",
            variants={language: variant},
            steps=[{"delay_days": 1, "variants": {language: followup}}],
            window_start=0,
            window_end=24,
        )
        campaign.audience.add(contact)
        prepare(campaign.pk, user, edge)
        Campaign.objects.filter(pk=campaign.pk).update(state="running")
        return list(campaign.sendintent_set.order_by("step"))

    first, second = queue("adam@port.example")
    assert ready_batch() == [first.pk]
    person = Person.objects.create(owner=user, name=contact.name)
    PersonAddress.objects.create(person=person, identity=contact.identity, primary=True)
    assert reserve_first_contact(user, person.pk, first.pk) == "reserved"
    wrong = create_link(uuid.uuid4())
    provision(edge, wrong)
    SendIntent.objects.filter(pk=first.pk).update(recipient_link=wrong)
    assert deliver(first.pk, edge) == "marketing_blocked"
    assert not SendAttempt.objects.exists()
    SendIntent.objects.filter(pk=first.pk).update(recipient_link=first.recipient_link)
    assert deliver(first.pk, edge) == "accepted"
    assert deliver(first.pk, edge) == "not_claimed"
    assert not ready_batch()
    assert deliver(second.pk, edge) == "followup_not_due"
    SendAttempt.objects.filter(intent=first).update(finished_at=timezone.now() - timedelta(days=2))
    assert ready_batch() == [second.pk]

    if decision == "public":
        edge.events = [{"sequence": 1, "handle": str(first.recipient_link_id)}]
        reconcile(edge)
        reconcile(edge)
        assert SyncState.objects.get().cursor == 1
        assert Suppression.objects.get().recipient_key == contact.pk
        assert deliver(second.pk, edge) == "marketing_blocked"
        assert deliver(second.pk, edge) == "not_claimed"
        second.refresh_from_db()
        assert second.state == "suppressed"
    else:
        response = EmailMessage()
        response["From"] = first.recipient
        response["To"] = first.sender
        response["In-Reply-To"] = first.message_id
        response["Message-ID"] = "<inbound-1@port.example>"
        response["Subject"] = "Re: Port Marta"
        response.set_content("STOP" if decision == "reply" else "How do I stop the timer?")
        args = (first.campaign.mailbox_id, "INBOX", 1, 1, response.as_bytes())
        reply = ingest(*args)
        assert ingest(*args).pk == reply.pk
        assert RecipientEvent.objects.filter(intent=first, kind="replied").count() == 1
        second.refresh_from_db()
        assert second.state == "replied"
        assert not Suppression.objects.exists()
        if decision == "reply":
            grant = MailboxGrant.objects.get(user=user, mailbox=first.campaign.mailbox)
            grant.can_send = False
            grant.save()
            with pytest.raises(PermissionDenied):
                confirm_reply_stop(user, reply.pk)
            assert not Suppression.objects.exists()
            grant.can_send = True
            grant.save()
            assert confirm_reply_stop(user, reply.pk)
            assert not confirm_reply_stop(user, reply.pk)
            assert Suppression.objects.get().recipient_key == contact.pk
            assert AuditEvent.objects.filter(action="directory.reply_stop").count() == 1
        else:
            with pytest.raises(ValidationError):
                confirm_reply_stop(user, reply.pk)
            assert not Suppression.objects.exists()
        assert deliver(second.pk, edge) == "not_claimed"

    if decision != "ordinary":
        path = "/api/v1/contacts/import/apply/"
        data = {
            "request_key": str(uuid.uuid4()),
            "duplicate_policy": "update",
            "csv": f"email,name,language\nMARTA@PORT.EXAMPLE,Marta Nowak,{language}\n",
        }
        assert client.post(path, data, content_type="application/json").json()["updated"] == 1
        assert Contact.objects.get().pk == contact.pk
        assert [i.state for i in queue("ewa@port.example")] == ["suppressed", "suppressed"]
    assert not ready_batch()
    assert SendAttempt.objects.get().state == "accepted"
    [(recipients, raw)] = local_receiver.messages
    assert recipients == ["marta@port.example"]
    letter = BytesParser(policy=policy.default).parsebytes(raw)
    assert not letter.defects and not letter["Cc"] and not letter["Bcc"]
    assert letter["Subject"] == "Port Marta"
    assert letter["From"] == first.sender and letter["To"] == first.recipient
    assert letter["List-Unsubscribe-Post"] == "List-Unsubscribe=One-Click"
    assert str(letter["List-Unsubscribe"]).strip() == f"<{first.unsubscribe_url}>"
    assert letter.get_content_type() == "text/plain"
    body = letter.get_content()
    assert greeting + " Marta" in body and "Adam Kowalski" in body and "STOP" in body
    assert first.unsubscribe_url in body and "utm_" not in body


@pytest.mark.parametrize("change", ["new", "generation", "rollback", "outage"])
def test_paused_retry_checks_journal_after_ack(change):
    edge, link = setup_link()
    second = create_link(uuid.uuid4())
    SyncState.objects.update(paused=True)
    edge.events = [{"sequence": 1, "handle": str(link.handle)}]
    original = edge.call

    def change_after_ack(operation, data):
        result = original(operation, data)
        if operation == "ack":
            if change == "new":
                edge.events.append({"sequence": 2, "handle": str(second.handle)})
            elif change == "generation":
                edge.generation = str(uuid.uuid4())
            elif change == "rollback":
                edge.events.clear()
            else:
                edge.available = False
        return result

    edge.call = change_after_ack
    if change == "new":
        assert retry_paused(edge) is False
    else:
        with pytest.raises(PublicUnavailable):
            retry_paused(edge)
    assert SyncState.objects.get().cursor == 1
    assert SyncState.objects.get().paused
    assert Suppression.objects.filter(recipient_key=link.recipient_key).exists()
    assert not marketing_allowed(edge, second)
    if change == "new":
        edge.call = original
        assert retry_paused(edge)
        assert SyncState.objects.get().cursor == 2
        assert Suppression.objects.filter(recipient_key=second.recipient_key).exists()
        assert SyncState.objects.get().paused


@pytest.mark.parametrize("change", ["pause", "generation", "withdraw", "expire", "stop"])
def test_local_change_during_public_check_prevents_marketing(monkeypatch, change):
    edge, link = setup_link()
    original = edge.call
    calls = []

    def interrupted(operation, data):
        response = original(operation, data)
        calls.append(operation)
        if change == "pause":
            SyncState.objects.update(paused=True)
        elif change == "generation":
            SyncState.objects.update(generation=uuid.uuid4())
        elif change == "withdraw":
            RecipientLink.objects.filter(pk=link.pk).update(provisioned=False)
        elif change == "expire":
            RecipientLink.objects.filter(pk=link.pk).update(expires_at=timezone.now())
        else:
            Suppression.objects.create(recipient_key=link.recipient_key)
        return response

    monkeypatch.setattr(edge, "call", interrupted)
    assert not marketing_allowed(edge, link)
    assert calls == ["check"]
    assert SyncState.objects.get().paused == (change == "pause")


@pytest.mark.urls("directory.urls")
@pytest.mark.parametrize("event_before_merge", [False, True])
def test_old_link_stops_other_personal_address_in_queue(client, settings, event_before_merge):
    settings.CORE_SENDING_ENABLED = True
    org = Organization.objects.create(name="Port")
    user = get_user_model().objects.create_user(username="op")
    Membership.objects.create(user=user, organization=org, role="member")
    client.force_login(user)

    def address(label):
        person = Person.objects.create(owner=user, name="Anna")
        identity = RecipientIdentity.objects.create(email=f"{label}@port.example")
        PersonAddress.objects.create(person=person, identity=identity, primary=True)
        return person, Contact.objects.create(identity=identity, name="Anna")

    old, source = address("old")
    current, target = address("new")
    edge = Edge()
    initialize(edge)
    link = create_link(source.pk, "pl")
    provision(edge, link)
    box = Mailbox.objects.create(organization=org, name="New")
    MailboxGrant.objects.create(user=user, mailbox=box, can_send=True)
    campaign = Campaign.objects.create(
        name="Porty", created_by=user, mailbox=box, state="running", purpose="marketing"
    )
    intent = SendIntent.objects.create(
        campaign=campaign,
        recipient=target.identity.email,
        contact=target,
        language="pl",
        message_id=str(uuid.uuid4()),
    )
    assert reserve_first_contact(user, current.pk, intent.pk) == "reserved"
    path = f"/api/v2/people/{current.pk}/merge/"
    data = {
        "source": str(old.pk),
        "source_revision": old.revision,
        "target_revision": current.revision,
        "primary": str(target.pk),
        "key": str(uuid.uuid4()),
    }
    assert client.post(path, data, content_type="application/json").status_code == 200
    edge.events = [{"sequence": 1, "handle": str(link.handle)}]
    if event_before_merge:
        reconcile(edge)
    data["preview"] = False
    assert client.post(path, data, content_type="application/json").status_code == 200
    reconcile(edge)
    reconcile(edge)
    assert Suppression.objects.get().recipient_key == source.pk
    assert reserve_first_contact(user, current.pk, intent.pk) == "blocked"
    assert deliver(intent.pk) == "acquisition_blocked"
    assert deliver(intent.pk) == "not_claimed"
    assert not SendAttempt.objects.exists()
    assert AuditEvent.objects.filter(action="directory.first_contact_blocked").count() == 1


@pytest.mark.parametrize("language", ["pl", "de"])
def test_plain_correspondence_during_public_outage_still_checks_local_access(
    client, settings, local_receiver, language
):
    settings.CORE_SENDING_ENABLED = True
    org, user, contact, encrypted = imported_receiver(client, local_receiver, language)
    box = local_box(org, user, "adam@port.example", encrypted, language)
    edge = Edge()
    edge.available = False
    subject = "Potwierdzenie" if language == "pl" else "Bestätigung"
    text = "Dokument nr 34" if language == "pl" else "Dokument Nr. 34"

    def queue():
        campaign = Campaign.objects.create(
            mailbox=box,
            created_by=user,
            name="Port",
            kind="correspondence",
            purpose="correspondence",
            variants={language: {"subject": subject, "text": text}},
            window_start=0,
            window_end=24,
        )
        campaign.audience.add(contact)
        prepare(campaign.pk, user, edge)
        Campaign.objects.filter(pk=campaign.pk).update(state="running")
        return campaign.sendintent_set.get()

    first = queue()
    assert deliver(first.pk, edge) == "accepted"
    assert deliver(first.pk, edge) == "not_claimed"
    second = queue()
    grants = MailboxGrant.objects.filter(user=user, mailbox=box)
    grants.update(can_send=False)
    assert deliver(second.pk, edge) == "permission_denied"
    grants.update(can_send=True)
    OutboundBlock.objects.create(identity=contact.identity, updated_by=user, note="Requested")
    assert deliver(second.pk, edge) == "recipient_blocked"
    assert deliver(second.pk, edge) == "not_claimed"
    assert SendAttempt.objects.count() == 1
    assert not RecipientLink.objects.exists()
    [(recipients, raw)] = local_receiver.messages
    assert recipients == ["marta@port.example"]
    letter = BytesParser(policy=policy.default).parsebytes(raw)
    assert not letter.defects and not letter["Cc"] and not letter["Bcc"]
    assert letter["Subject"] == subject
    assert letter["From"] == first.sender and letter["To"] == first.recipient
    assert not letter["List-Unsubscribe"] and not letter["List-Unsubscribe-Post"]
    assert letter.get_content_type() == "text/plain"
    assert letter.get_content().splitlines() == [text, "", "Adam Kowalski"]


def test_public_event_on_another_handle_waits_for_sync_and_only_blocks_its_address():
    edge, link = setup_link()
    other = create_link(link.recipient_key)
    unrelated = create_link(uuid.uuid4())
    for item in (other, unrelated):
        provision(edge, item)
    edge.events = [{"sequence": 1, "handle": str(link.handle)}]
    assert not marketing_allowed(edge, other)
    assert not marketing_allowed(edge, unrelated)
    assert not Suppression.objects.exists()
    assert not SyncState.objects.get().paused
    reconcile(edge)
    assert not marketing_allowed(edge, other)
    assert marketing_allowed(edge, unrelated)
    assert Suppression.objects.get().recipient_key == link.recipient_key


@pytest.mark.parametrize("sequence", [False, -1, "0"])
def test_invalid_public_sequence_at_dispatch_pauses_marketing(monkeypatch, sequence):
    edge, link = setup_link()
    original = edge.call

    def inconsistent(operation, data):
        response = original(operation, data)
        if operation == "status":
            response["sequence"] = sequence
        return response

    monkeypatch.setattr(edge, "call", inconsistent)
    assert not marketing_allowed(edge, link)
    assert SyncState.objects.get().paused
    assert not Suppression.objects.exists()


@pytest.mark.django_db(transaction=True)
def test_worker_loss_after_loopback_acceptance_never_requeues(client, settings, local_receiver):
    settings.CORE_SENDING_ENABLED = True
    org, user, contact, encrypted = imported_receiver(client, local_receiver, "pl")
    box = local_box(org, user, "adam@port.example", encrypted, "pl")
    campaign = Campaign.objects.create(
        mailbox=box,
        created_by=user,
        name="Port",
        kind="correspondence",
        purpose="correspondence",
        variants={"pl": {"subject": "Dokument", "text": "Potwierdzenie"}},
        window_start=0,
        window_end=24,
    )
    campaign.audience.add(contact)
    edge = Edge()
    prepare(campaign.pk, user, edge)
    Campaign.objects.filter(pk=campaign.pk).update(state="running")
    intent = campaign.sendintent_set.get()
    assert ready_batch() == [intent.pk]

    def lost_worker(*args, **kwargs):
        result = transports.submit(*args, **kwargs)
        assert result["state"] == "accepted"
        # Simulate termination between SMTP acceptance and final database update.
        raise SystemExit("worker stopped")

    with pytest.raises(SystemExit, match="worker stopped"):
        deliver(intent.pk, edge, transport=lost_worker)
    attempt = SendAttempt.objects.get()
    assert attempt.state == "submitting"
    assert not ready_batch()
    assert recover_interrupted() == 0
    started = timezone.now() - timedelta(minutes=6)
    SendAttempt.objects.filter(pk=attempt.pk).update(started_at=started)
    assert recover_interrupted() == 1
    assert recover_interrupted() == 0
    intent.refresh_from_db()
    attempt.refresh_from_db()
    assert intent.state == attempt.state == "unknown"
    assert attempt.code == "worker_interrupted" and attempt.finished_at
    assert not ready_batch()

    def forbidden(*args, **kwargs):
        pytest.fail("A recovered attempt must not contact SMTP")

    assert deliver(intent.pk, edge, transport=forbidden) == "not_claimed"
    assert SendAttempt.objects.count() == 1
    [(recipients, raw)] = local_receiver.messages
    assert recipients == ["marta@port.example"]
    letter = BytesParser(policy=policy.default).parsebytes(raw)
    assert letter["Subject"] == "Dokument"


@pytest.mark.parametrize("with_files", [False, True])
def test_separate_documents_during_outage(client, settings, local_receiver, tmp_path, with_files):
    settings.CORE_SENDING_ENABLED = True
    settings.MEDIA_ROOT = tmp_path
    org, user, first, encrypted = imported_receiver(client, local_receiver, "pl")
    first.company = "Port"
    first.save(update_fields=["company"])
    second = Contact.objects.create(
        identity=RecipientIdentity.objects.create(email="lena@hafen.example"),
        name="Lena",
        company="Hafen",
        language="de",
    )
    box = local_box(org, user, "adam@port.example", encrypted, "pl")
    SenderSignature.objects.create(mailbox=box, language="de", text="Adam Kowalski")
    texts = {"pl": "Uzgodniony dokument 34", "de": "Vereinbartes Dokument 35"}
    campaign = Campaign.objects.create(
        mailbox=box,
        created_by=user,
        name="Dokumenty",
        kind="correspondence",
        purpose="correspondence",
        variants={lang: {"subject": body, "text": body} for lang, body in texts.items()},
        window_start=0,
        window_end=24,
    )
    edge = Edge()
    edge.available = False
    campaign.audience.add(first, second)
    prepare(campaign.pk, user, edge)
    Campaign.objects.filter(pk=campaign.pk).update(state="running")
    intents = list(campaign.sendintent_set.order_by("recipient"))
    assert len(intents) == 2
    for intent in intents:
        if with_files:
            data = texts[intent.language].encode()
            name = intent.language + ".txt"
            Attachment.objects.create(
                intent=intent,
                name=name,
                file=ContentFile(data, name=name),
                content_type="text/plain",
                size=len(data),
            )
        assert deliver(intent.pk, edge) == "accepted"
    edge.available = True
    for intent in intents:
        assert deliver(intent.pk, edge) == "not_claimed"
    assert not ready_batch()
    assert SendAttempt.objects.filter(state="accepted").count() == 2
    assert not RecipientLink.objects.exists()
    assert len(local_receiver.messages) == 2
    message_ids = set()
    for intent, (recipients, raw) in zip(intents, local_receiver.messages, strict=True):
        letter = BytesParser(policy=policy.default).parsebytes(raw)
        assert not letter.defects and not letter["Cc"] and not letter["Bcc"]
        assert recipients == [intent.recipient] and letter["To"] == intent.recipient
        body = letter.get_body(preferencelist=("plain",))
        assert body.get_content_type() == "text/plain"
        assert body.get_content().splitlines() == [texts[intent.language], "", "Adam Kowalski"]
        assert not any(part.get_content_type() == "text/html" for part in letter.walk())
        files = list(letter.iter_attachments())
        assert len(files) == int(with_files)
        if with_files:
            assert files[0].get_filename() == intent.language + ".txt"
            assert files[0].get_payload(decode=True) == texts[intent.language].encode()
        assert not letter["List-Unsubscribe"] and not letter["List-Unsubscribe-Post"]
        assert not intent.unsubscribe_url and not intent.recipient_link_id
        for other in intents:
            if other.pk != intent.pk:
                assert other.recipient.encode() not in raw
                assert texts[other.language] not in body.get_content()
        assert letter["Message-ID"]
        message_ids.add(str(letter["Message-ID"]))
    assert len(message_ids) == 2


@pytest.fixture
def prepared_review(client, settings, local_receiver):
    settings.CORE_SENDING_ENABLED = True
    settings.PUBLIC_RECIPIENT_ORIGIN = "https://preferences.example"
    edge = Edge()
    initialize(edge)
    org, user, contact, encrypted = imported_receiver(client, local_receiver, "pl")
    box = local_box(org, user, "adam@port.example", encrypted, "pl")
    person = Person.objects.create(owner=user, name=contact.name)
    PersonAddress.objects.create(person=person, identity=contact.identity, primary=True)

    return user, contact, edge, review_draft_factory(user, contact, box, edge)


def review_draft_factory(user, contact, box, edge):
    def draft(kind, markup="", *, followup=False):
        variant = {"subject": "Port", "text": "Odpowiedz STOP", "html": markup}
        campaign = Campaign.objects.create(
            mailbox=box,
            created_by=user,
            name="Port",
            kind=kind,
            purpose="marketing",
            variants={"pl": variant},
            steps=[{"delay_days": 1, "variants": {"pl": variant}}] if followup else [],
            window_start=0,
            window_end=24,
        )
        campaign.audience.add(contact)
        prepare(campaign.pk, user, edge)
        return campaign.sendintent_set.get(step=0)

    return draft


def start_reviewed(intent, edge):
    Campaign.objects.filter(pk=intent.campaign_id).update(state="running")
    if intent.campaign.kind == "cold" and ContactReview.objects.filter(intent=intent).exists():
        owner = intent.campaign.created_by
        person = Person.objects.get(owner=owner)
        reserve_first_contact(owner, person.pk, intent.pk)
    return deliver(intent.pk, edge)


@pytest.mark.parametrize("change", ["withdraw", "resubscribe", "other_address", "unchanged"])
def test_newsletter_review_binds_list_and_address(prepared_review, local_receiver, change):
    user, contact, edge, draft = prepared_review
    a = Audience.objects.create(owner=user, name="A")
    b = Audience.objects.create(owner=user, name="B")
    intent = draft("newsletter")
    with pytest.raises(Conflict):
        review(user, intent.pk, "CRM-1", audience=a.pk)
    sub = confirm_subscription(user, a.pk, contact.pk, uuid.uuid4())
    with pytest.raises(Conflict):
        review(user, intent.pk, "CRM-1", audience=b.pk)
    review(user, intent.pk, "CRM-1", audience=a.pk)
    if change != "unchanged":
        assert withdraw(user, sub.pk)
        assert not withdraw(user, sub.pk)
        if change == "resubscribe":
            confirm_subscription(user, a.pk, contact.pk, uuid.uuid4())
        if change == "other_address":
            other = RecipientIdentity.objects.create(email="other@port.example")
            ListSubscription.objects.create(audience=a, identity=other)
    expected = "accepted" if change == "unchanged" else "contact_blocked"
    assert start_reviewed(intent, edge) == expected
    assert deliver(intent.pk, edge) == "not_claimed"
    assert len(local_receiver.messages) == SendAttempt.objects.count() == int(change == "unchanged")
    assert not ListSubscription.objects.filter(audience=b).exists()


@pytest.mark.parametrize("kind", ["cold", "promotion", "newsletter"])
def test_format_cannot_replace_missing_contact_decision(prepared_review, local_receiver, kind):
    user, _, edge, draft = prepared_review
    intent = draft(kind, "<p>Port</p>")
    with pytest.raises(ValidationError):
        review(user, intent.pk, "  ")
    if kind == "cold":
        with pytest.raises(Conflict):
            review(user, intent.pk, "CRM-2")
    assert not ContactReview.objects.exists()
    assert start_reviewed(intent, edge) == "contact_blocked"
    assert deliver(intent.pk, edge) == "not_claimed"
    assert not local_receiver.messages and not SendAttempt.objects.exists()


@pytest.mark.parametrize("kind", ["cold", "promotion", "newsletter"])
def test_review_does_not_replace_the_public_service(prepared_review, local_receiver, kind):
    user, contact, edge, draft = prepared_review
    intent = draft(kind)
    audience = None
    if kind == "newsletter":
        audience = Audience.objects.create(owner=user, name="A")
        confirm_subscription(user, audience.pk, contact.pk, uuid.uuid4())
    review(user, intent.pk, "CRM-3", audience=audience.pk if audience else None)
    edge.available = False
    assert start_reviewed(intent, edge) == "marketing_blocked"
    assert not local_receiver.messages and not SendAttempt.objects.exists()
    assert ListSubscription.objects.count() == int(kind == "newsletter")


@pytest.mark.parametrize("kind", ["cold", "promotion", "newsletter"])
def test_address_block_overrides_approved_review(prepared_review, local_receiver, kind):
    user, contact, edge, draft = prepared_review
    intent = draft(kind)
    audience = None
    if kind == "newsletter":
        audience = Audience.objects.create(owner=user, name="A")
        confirm_subscription(user, audience.pk, contact.pk, uuid.uuid4())
    review(user, intent.pk, "CRM-4", audience=audience.pk if audience else None)
    if kind == "cold":
        Campaign.objects.filter(pk=intent.campaign_id).update(state="running")
        person = Person.objects.get(owner=user)
        assert reserve_first_contact(user, person.pk, intent.pk) == "reserved"
    OutboundBlock.objects.create(identity=contact.identity, updated_by=user, note="All mail")
    expected = "acquisition_blocked" if kind == "cold" else "recipient_blocked"
    assert start_reviewed(intent, edge) == expected
    assert deliver(intent.pk, edge) == "not_claimed"
    assert not local_receiver.messages and not SendAttempt.objects.exists()


@pytest.mark.parametrize("kind", ["cold", "promotion"])
def test_marketing_does_not_create_list_membership(prepared_review, local_receiver, kind):
    user, _, edge, draft = prepared_review
    intent = draft(kind)
    review(user, intent.pk, "CRM-5")
    assert start_reviewed(intent, edge) == "accepted"
    assert deliver(intent.pk, edge) == "not_claimed"
    assert not ListSubscription.objects.exists()
    assert SendAttempt.objects.count() == 1
    [(envelope, raw)] = local_receiver.messages
    assert envelope == [intent.recipient]
    letter = BytesParser(policy=policy.default).parsebytes(raw)
    assert letter.get_content_type() == "text/plain"
    assert "Odpowiedz STOP" in letter.get_content()
    assert intent.unsubscribe_url in letter.get_content()
    assert "utm_" not in letter.get_content()


@pytest.mark.parametrize("field", ["sender_name", "language", "text", "subject", "message_id"])
def test_review_changes_require_a_new_decision(prepared_review, local_receiver, field):
    user, _, edge, draft = prepared_review
    intent = draft("promotion")
    review(user, intent.pk, "CRM-6")
    SendIntent.objects.filter(pk=intent.pk).update(**{field: "changed"})
    assert start_reviewed(intent, edge) == "contact_blocked"
    assert not local_receiver.messages and not SendAttempt.objects.exists()


def test_only_owner_can_withdraw_contact_decision(prepared_review, local_receiver):
    user, _, edge, draft = prepared_review
    intent = draft("promotion")
    review(user, intent.pk, "CRM-7")
    outsider = get_user_model().objects.create_user(username="other-reviewer")
    with pytest.raises(PermissionDenied):
        revoke_review(outsider, intent.pk)
    assert revoke_review(user, intent.pk)
    assert not revoke_review(user, intent.pk)
    with pytest.raises(Conflict):
        review(user, intent.pk, "CRM-8")
    assert start_reviewed(intent, edge) == "contact_blocked"
    assert not local_receiver.messages and not SendAttempt.objects.exists()


def test_cold_review_cannot_skip_first_contact(prepared_review, local_receiver):
    user, _, edge, draft = prepared_review
    intent = draft("cold")
    review(user, intent.pk, "CRM-9")
    Campaign.objects.filter(pk=intent.campaign_id).update(state="running")
    assert deliver(intent.pk, edge) == "acquisition_blocked"
    assert deliver(intent.pk, edge) == "not_claimed"
    assert not local_receiver.messages and not SendAttempt.objects.exists()


@pytest.mark.parametrize("change", ["name", "bytes", "missing", "unchanged"])
def test_review_file_bytes(prepared_review, local_receiver, settings, tmp_path, change):
    settings.MEDIA_ROOT = tmp_path
    user, _, edge, draft = prepared_review
    intent = draft("promotion")
    item = Attachment.objects.create(
        intent=intent,
        name="port.txt",
        file=ContentFile(b"one", name="port.txt"),
        content_type="text/plain",
        size=3,
    )
    review(user, intent.pk, "CRM-10")
    if change == "name":
        Attachment.objects.filter(pk=item.pk).update(name="other.txt")
    if change == "bytes":
        with item.file.open("wb") as stream:
            stream.write(b"two")
    if change == "missing":
        item.file.storage.delete(item.file.name)
    if change == "unchanged":
        assert start_reviewed(intent, edge) == "accepted"
        [(_, raw)] = local_receiver.messages
        [part] = BytesParser(policy=policy.default).parsebytes(raw).iter_attachments()
        assert part.get_payload(decode=True) == b"one"
        assert part.get_filename() == "port.txt"
    else:
        assert start_reviewed(intent, edge) == "contact_blocked"
        assert not local_receiver.messages and not SendAttempt.objects.exists()


def test_confirmation_replay_never_restores_a_withdrawn_subscription(prepared_review):
    user, contact, _, _ = prepared_review
    a = Audience.objects.create(owner=user, name="A")
    b = Audience.objects.create(owner=user, name="B")
    event = uuid.uuid4()
    sub = confirm_subscription(user, a.pk, contact.pk, event)
    assert confirm_subscription(user, a.pk, contact.pk, event) == sub
    assert AuditEvent.objects.filter(action="directory.list_confirmed").count() == 1
    with pytest.raises(Conflict):
        confirm_subscription(user, b.pk, contact.pk, event)
    with pytest.raises(Conflict):
        confirm_subscription(user, a.pk, contact.pk, uuid.uuid4())
    assert withdraw(user, sub.pk)
    with pytest.raises(Conflict):
        confirm_subscription(user, a.pk, contact.pk, event)
    assert not ListSubscription.objects.filter(withdrawn_at=None).exists()
    assert confirm_subscription(user, a.pk, contact.pk, uuid.uuid4()) != sub


def test_import_and_unverified_legacy_rows_are_not_confirmations(prepared_review, local_receiver):
    user, contact, edge, draft = prepared_review
    audience = Audience.objects.create(owner=user, name="A")
    audience.members.add(Person.objects.get(owner=user))
    intent = draft("newsletter")
    with pytest.raises(ValidationError):
        confirm_subscription(user, audience.pk, contact.pk, None)
    with pytest.raises(Conflict):
        review(user, intent.pk, "CRM-11", audience=audience.pk)
    ListSubscription.objects.create(audience=audience, identity=contact.identity)
    with pytest.raises(Conflict):
        review(user, intent.pk, "CRM-11", audience=audience.pk)
    assert start_reviewed(intent, edge) == "contact_blocked"
    assert not local_receiver.messages and not SendAttempt.objects.exists()


def test_confirmation_rechecks_scope_and_rolls_back_on_audit_failure(prepared_review, monkeypatch):
    user, contact, _, _ = prepared_review
    foreign = get_user_model().objects.create_user(username="other-list-owner")
    audience = Audience.objects.create(owner=user, name="A")
    other = Audience.objects.create(owner=foreign, name="B")
    with pytest.raises(PermissionDenied):
        confirm_subscription(user, other.pk, contact.pk, uuid.uuid4())
    with pytest.raises(PermissionDenied):
        confirm_subscription(user, audience.pk, uuid.uuid4(), uuid.uuid4())

    def fail(*args):
        raise RuntimeError("unavailable audit")

    monkeypatch.setattr("directory.contact_review.audit", fail)
    with pytest.raises(RuntimeError, match="unavailable audit"):
        confirm_subscription(user, audience.pk, contact.pk, uuid.uuid4())
    assert not ListSubscription.objects.exists()


@pytest.mark.parametrize(
    "event",
    ["due", "edit", "stop", "reply", "blocked_alias", "outage", "meeting", "completed", "deal"],
)
def test_reviewed_cold_followup(prepared_review, local_receiver, event):
    user, contact, edge, draft = prepared_review
    first = draft("cold", followup=True)
    second = first.campaign.sendintent_set.get(step=1)
    review(user, first.pk, "CRM-12")
    review(user, second.pk, "CRM-13")
    assert start_reviewed(first, edge) == "accepted"
    assert deliver(second.pk, edge) == "followup_not_due"
    SendAttempt.objects.filter(intent=first).update(finished_at=timezone.now() - timedelta(days=2))
    if event == "edit":
        SendIntent.objects.filter(pk=second.pk).update(delay_days=0)
        assert deliver(second.pk, edge) == "contact_blocked"
    elif event in ("meeting", "completed", "deal"):
        person = Person.objects.get(owner=user)
        identity = RecipientIdentity.objects.create(email="work@port.example")
        alias = Contact.objects.create(identity=identity, name=person.name)
        PersonAddress.objects.create(person=person, identity=identity)
        if event == "deal":
            Opportunity.objects.create(
                request_key=uuid.uuid4(),
                created_by=user,
                owner=user,
                contact=alias,
                title="Another conversation",
                stage="proposal",
            )
        else:
            Task.objects.create(
                request_key=uuid.uuid4(),
                created_by=user,
                owner=user,
                contact=alias,
                title="Call with the same person",
                duration_minutes=30,
                due_at=timezone.now(),
                completed_at=timezone.now() if event == "completed" else None,
            )
        assert deliver(second.pk, edge) == "acquisition_blocked"
    elif event == "blocked_alias":
        person = Person.objects.get(owner=user)
        alias = RecipientIdentity.objects.create(email="alias@port.example")
        PersonAddress.objects.create(person=person, identity=alias)
        OutboundBlock.objects.create(identity=alias, updated_by=user, note="All mail")
        assert deliver(second.pk, edge) == "acquisition_blocked"
    elif event in ("stop", "reply"):
        response = EmailMessage()
        response["From"] = first.recipient
        response["To"] = first.sender
        response["In-Reply-To"] = first.message_id
        response["Message-ID"] = "<inbound-2@port.example>"
        response["Subject"] = "Re: Port"
        response.set_content("STOP" if event == "stop" else "How do I stop the timer?")
        reply = ingest(first.campaign.mailbox_id, "INBOX", 1, 1, response.as_bytes())
        if event == "stop":
            assert confirm_reply_stop(user, reply.pk)
            assert not confirm_reply_stop(user, reply.pk)
        assert Suppression.objects.filter(recipient_key=contact.pk).exists() == (event == "stop")
    elif event == "outage":
        edge.available = False
        assert deliver(second.pk, edge) == "marketing_blocked"
        edge.available = True
        assert retry_paused(edge)
        assert SyncState.objects.get(pk=1).paused
        assert deliver(second.pk, edge) == "marketing_blocked"
        second.refresh_from_db()
        assert second.state == "queued"
        assert len(local_receiver.messages) == SendAttempt.objects.count() == 1
        assert not ListSubscription.objects.exists()
        return
    else:
        assert deliver(second.pk, edge) == "accepted"
    assert deliver(second.pk, edge) == "not_claimed"
    expected = 2 if event == "due" else 1
    assert len(local_receiver.messages) == SendAttempt.objects.count() == expected
    assert not ListSubscription.objects.exists()


@pytest.mark.parametrize("kind", ["promotion", "newsletter"])
@pytest.mark.parametrize("change", ["full", "stop", "ambiguous", "unrelated"])
def test_personal_alias_checked_after_review(prepared_review, local_receiver, kind, change):
    user, contact, edge, draft = prepared_review
    intent = draft(kind)
    audience = None
    if kind == "newsletter":
        audience = Audience.objects.create(owner=user, name="Port")
        confirm_subscription(user, audience.pk, contact.pk, uuid.uuid4())
    review(user, intent.pk, "CRM-31", audience=audience.pk if audience else None)
    person = Person.objects.get(owner=user)
    other = Person.objects.create(owner=user, name="Other")
    alias = RecipientIdentity.objects.create(email="old@port.example")
    PersonAddress.objects.create(person=other if change == "unrelated" else person, identity=alias)
    if change == "ambiguous":
        PersonAddress.objects.create(person=other, identity=alias)
    elif change == "stop":
        Suppression.objects.create(recipient_key=alias.pk)
    else:
        OutboundBlock.objects.create(identity=alias, updated_by=user, note="All mail")
    expected = "accepted" if change == "unrelated" else "contact_blocked"
    assert start_reviewed(intent, edge) == expected
    assert deliver(intent.pk, edge) == "not_claimed"
    assert (
        len(local_receiver.messages) == SendAttempt.objects.count() == int(expected == "accepted")
    )
    assert ListSubscription.objects.count() == int(kind == "newsletter")


def test_changed_origin_keeps_queued_message_out_of_transport(
    prepared_review, local_receiver, settings
):
    user, _, edge, draft = prepared_review
    intent = draft("promotion")
    review(user, intent.pk, "CRM-22")
    settings.PUBLIC_RECIPIENT_ORIGIN = "https://new.example"
    assert start_reviewed(intent, edge) == "configuration_changed"
    intent.refresh_from_db()
    assert intent.state == "queued"
    assert not local_receiver.messages and not SendAttempt.objects.exists()
    settings.PUBLIC_RECIPIENT_ORIGIN = "https://preferences.example/"
    assert deliver(intent.pk, edge) == "accepted"
    assert len(local_receiver.messages) == 1


def test_inventory_counts_shared_handles_without_disclosing_urls(prepared_review):
    from io import StringIO

    from django.core.management import call_command
    from django.core.management.base import CommandError

    from campaigns.link_scope import link_inventory

    _, _, _, draft = prepared_review
    intent = draft("cold", followup=True)
    stream = StringIO()
    call_command("inspect_recipient_links", stdout=stream)
    assert stream.getvalue().strip() == "active=1 require_review=0"
    new = "https://new.example"
    stream = StringIO()
    with pytest.raises(CommandError, match="Retain old link handling") as error:
        call_command("inspect_recipient_links", origin=new, stdout=stream)
    assert stream.getvalue().strip() == "active=1 require_review=1"
    assert str(intent.recipient_link_id) not in str(error.value)
    assert intent.recipient not in str(error.value)
    RecipientLink.objects.filter(pk=intent.recipient_link_id).update(expires_at=timezone.now())
    assert link_inventory(new) == {"active": 0, "require_review": 0, "retain_until": None}


def test_newsletter_reply_keeps_subscription_and_stops_sequence(prepared_review, local_receiver):
    user, contact, edge, draft = prepared_review
    a = Audience.objects.create(owner=user, name="A")
    b = Audience.objects.create(owner=user, name="B")
    sub = confirm_subscription(user, a.pk, contact.pk, uuid.uuid4())
    first = draft("newsletter", followup=True)
    second = first.campaign.sendintent_set.get(step=1)
    for intent in (first, second):
        with pytest.raises(Conflict):
            review(user, intent.pk, "CRM-B", audience=b.pk)
        review(user, intent.pk, "CRM-A", audience=a.pk)
    assert start_reviewed(first, edge) == "accepted"
    assert deliver(second.pk, edge) == "followup_not_due"
    [(recipients, raw)] = local_receiver.messages
    original = BytesParser(policy=policy.default).parsebytes(raw)
    assert recipients == [first.recipient]
    assert original["Message-ID"] == first.message_id
    response = EmailMessage()
    response["From"] = first.recipient
    response["To"] = first.sender
    response["In-Reply-To"] = original["Message-ID"]
    response["Message-ID"] = "<inbound-newsletter@port.example>"
    response["Subject"] = "Re: Port"
    response.set_content("Czy można dostać program spotkania?")
    args = (first.campaign.mailbox_id, "INBOX", 1, 1, response.as_bytes())
    reply = ingest(*args)
    assert ingest(*args).pk == reply.pk
    assert RecipientEvent.objects.filter(intent=first, kind="replied").count() == 1
    SendAttempt.objects.filter(intent=first).update(finished_at=timezone.now() - timedelta(days=2))
    second.refresh_from_db()
    assert second.state == "replied"
    assert second.pk not in ready_batch()
    assert deliver(second.pk, edge) == "not_claimed"
    assert len(local_receiver.messages) == SendAttempt.objects.count() == 1
    assert not Suppression.objects.exists()
    assert ListSubscription.objects.get(withdrawn_at=None).pk == sub.pk
    assert not ListSubscription.objects.filter(audience=b).exists()


@pytest.mark.parametrize("kind", ["promotion", "newsletter"])
@pytest.mark.parametrize("source", ["before_merge", "after_merge", "company"])
def test_old_link_after_review_obeys_person_and_office_scope(
    client, prepared_review, local_receiver, kind, source
):
    user, contact, edge, draft = prepared_review
    target = Person.objects.get(owner=user)
    previous = RecipientIdentity.objects.create(email="previous@port.example")
    if source == "company":
        company = Company.objects.create(name="Port", name_key="port")
        CompanyInbox.objects.create(identity=previous, company=company)
        Affiliation.objects.create(company=company, person=target, primary=True)
    else:
        original = Person.objects.create(owner=user, name=target.name)
        PersonAddress.objects.create(person=original, identity=previous, primary=True)
    old_link = create_link(previous.pk, "pl")
    provision(edge, old_link)
    intent = draft(kind)
    audience = None
    if kind == "newsletter":
        audience = Audience.objects.create(owner=user, name="A")
        confirm_subscription(user, audience.pk, contact.pk, uuid.uuid4())
    review(user, intent.pk, "CRM-31", audience=audience.pk if audience else None)
    edge.events = [{"sequence": 1, "handle": str(old_link.handle)}]
    if source == "before_merge":
        reconcile(edge)
    if source != "company":
        path = f"/api/v2/people/{target.pk}/merge/"
        data = {
            "source": str(original.pk),
            "source_revision": original.revision,
            "target_revision": target.revision,
            "primary": str(contact.pk),
            "key": str(uuid.uuid4()),
        }
        with override_settings(ROOT_URLCONF="directory.urls"):
            assert client.post(path, data, content_type="application/json").status_code == 200
            data["preview"] = False
            assert client.post(path, data, content_type="application/json").status_code == 200
        assert target.addresses.get(primary=False).identity_id == previous.pk
    reconcile(edge)
    reconcile(edge)
    assert Suppression.objects.get().recipient_key == previous.pk
    allowed = source == "company"
    expected = "accepted" if allowed else "contact_blocked"
    assert start_reviewed(intent, edge) == expected
    assert deliver(intent.pk, edge) == "not_claimed"
    assert len(local_receiver.messages) == SendAttempt.objects.count() == int(allowed)
    assert ListSubscription.objects.count() == int(kind == "newsletter")
    assert not ListSubscription.objects.filter(identity=previous).exists()
    assert AuditEvent.objects.filter(action="directory.contact_blocked").count() == int(not allowed)


@pytest.mark.parametrize("change", ["unchanged", "revision", "won", "second"])
def test_followup_rechecks_reviewed_opportunity(prepared_review, local_receiver, change):
    user, contact, edge, draft = prepared_review
    first = draft("cold", followup=True)
    second = first.campaign.sendintent_set.get(step=1)
    review(user, first.pk, "CRM-22")
    review(user, second.pk, "CRM-23")
    deal = Opportunity.objects.create(
        request_key=uuid.uuid4(),
        created_by=user,
        owner=user,
        contact=contact,
        title="Port",
        stage="proposal",
    )
    person = Person.objects.get(owner=user)
    Campaign.objects.filter(pk=first.campaign_id).update(state="running")
    decision = {"opportunity": deal.pk, "revision": deal.revision, "reason": "Agreed discussion"}
    result = reserve_first_contact(user, person.pk, first.pk, decision=decision)
    assert result == "reserved"
    assert deliver(first.pk, edge) == "accepted"
    SendAttempt.objects.filter(intent=first).update(finished_at=timezone.now() - timedelta(days=2))
    if change == "revision":
        Opportunity.objects.filter(pk=deal.pk).update(revision=deal.revision + 1)
    elif change == "won":
        Opportunity.objects.filter(pk=deal.pk).update(stage="won")
    elif change == "second":
        Opportunity.objects.create(
            request_key=uuid.uuid4(),
            created_by=user,
            owner=user,
            contact=contact,
            title="Another offer",
            stage="proposal",
        )
    expected = "accepted" if change == "unchanged" else "acquisition_blocked"
    assert deliver(second.pk, edge) == expected
    assert deliver(second.pk, edge) == "not_claimed"
    count = 2 if change == "unchanged" else 1
    assert len(local_receiver.messages) == SendAttempt.objects.count() == count


@pytest.mark.parametrize("kind", ["promotion", "newsletter"])
@pytest.mark.parametrize("during_review", [True, False])
@pytest.mark.parametrize("linked", [True, False])
def test_pre_migration_link_rechecked_at_delivery_after_explicit_mapping(
    client, settings, local_receiver, kind, linked, during_review
):
    """Same name is neither sufficient for grouping nor a reason to block a different person."""
    settings.CORE_SENDING_ENABLED = True
    settings.PUBLIC_RECIPIENT_ORIGIN = "https://preferences.example"
    edge = Edge()
    initialize(edge)
    org, user, contact, encrypted = imported_receiver(client, local_receiver, "pl")
    Membership.objects.filter(user=user).update(role="admin")
    old = Contact.objects.create(
        identity=RecipientIdentity.objects.create(email="old@port.example"),
        name=contact.name,
        language=contact.language,
        tags=contact.tags,
        custom=contact.custom,
    )
    link = create_link(old.pk, "pl")
    provision(edge, link)
    primary = (contact.pk, contact.revision)
    previous = (old.pk, old.revision)
    plan = [[primary, previous]] if linked else [[primary], [previous]]

    def receive_old_decision():
        edge.events = [{"sequence": 1, "handle": str(link.handle)}]
        reconcile(edge)
        reconcile(edge)
        assert Suppression.objects.get().recipient_key == old.pk

    preview, confirmation = review_legacy_contacts(user, plan)
    assert not Person.objects.exists()
    assert preview["opt_outs"] == 0
    if during_review:
        receive_old_decision()
        with pytest.raises(Conflict):
            apply_legacy_review(user, plan, confirmation)
        assert not Person.objects.exists()
        assert not PersonAddress.objects.exists()
        assert not AuditEvent.objects.filter(action="directory.legacy_mapping").exists()
        preview, confirmation = review_legacy_contacts(user, plan)
        assert preview["opt_outs"] == 1
    assert apply_legacy_review(user, plan, confirmation) == preview
    assert preview["people"] == (1 if linked else 2)
    assert preview["addresses"] == 2

    box = local_box(org, user, "adam@port.example", encrypted, "pl")
    draft = review_draft_factory(user, contact, box, edge)
    intent = draft(kind)
    audience = None
    if kind == "newsletter":
        audience = Audience.objects.create(owner=user, name="A")
        confirm_subscription(user, audience.pk, contact.pk, uuid.uuid4())
    review(user, intent.pk, "CRM-31", audience=audience.pk if audience else None)
    if not during_review:
        receive_old_decision()
    assert Suppression.objects.get().recipient_key == old.pk
    assert start_reviewed(intent, edge) == ("contact_blocked" if linked else "accepted")
    assert deliver(intent.pk, edge) == "not_claimed"
    assert len(local_receiver.messages) == SendAttempt.objects.count() == int(not linked)
    assert not ListSubscription.objects.filter(identity=old.identity).exists()


@pytest.mark.parametrize("kind", ["cold", "promotion", "newsletter"])
@pytest.mark.parametrize("change", ["grant", "role", "membership", "account", "block"])
def test_local_revocation_during_remote_check_prevents_claim(
    prepared_review, local_receiver, monkeypatch, kind, change
):
    user, contact, edge, draft = prepared_review
    intent = draft(kind)
    audience = None
    if kind == "newsletter":
        audience = Audience.objects.create(owner=user, name="A")
        confirm_subscription(user, audience.pk, contact.pk, uuid.uuid4())
    review(user, intent.pk, "CRM-59", audience=audience.pk if audience else None)
    original = edge.call
    checks = []

    def interrupted(operation, data):
        result = original(operation, data)
        if operation != "check":
            return result
        checks.append(operation)
        if change == "grant":
            MailboxGrant.objects.filter(user=user, mailbox=intent.campaign.mailbox).update(
                can_send=False
            )
        elif change == "role":
            Membership.objects.filter(user=user).update(role="viewer")
        elif change == "membership":
            Membership.objects.filter(user=user).update(active=False)
        elif change == "account":
            get_user_model().objects.filter(pk=user.pk).update(is_active=False)
        else:
            OutboundBlock.objects.create(
                identity=contact.identity, updated_by=user, note="All mail"
            )
        return result

    monkeypatch.setattr(edge, "call", interrupted)
    blocked = change == "block"
    expected = "recipient_blocked" if blocked else "permission_denied"
    assert start_reviewed(intent, edge) == expected
    assert checks == ["check"]
    intent.refresh_from_db()
    assert intent.state == ("blocked" if blocked else "queued")
    assert deliver(intent.pk, edge) != "accepted"
    assert not local_receiver.messages and not SendAttempt.objects.exists()


@pytest.mark.django_db(transaction=True)
@pytest.mark.parametrize("kind", ["cold", "promotion", "newsletter"])
@pytest.mark.parametrize("phase", ["before", "during"])
def test_other_connection_revokes_or_observes_locked_grant(
    prepared_review, local_receiver, monkeypatch, kind, phase
):
    if connection.vendor != "postgresql":
        pytest.skip("The competing writer requires PostgreSQL row locks")
    user, contact, edge, draft = prepared_review
    intent = draft(kind)
    audience = None
    if kind == "newsletter":
        audience = Audience.objects.create(owner=user, name="A")
        confirm_subscription(user, audience.pk, contact.pk, uuid.uuid4())
    review(user, intent.pk, "CRM-59", audience=audience.pk if audience else None)
    original = edge.call
    mailbox_id = intent.campaign.mailbox_id
    Campaign.objects.filter(pk=intent.campaign_id).update(state="running")
    if kind == "cold":
        reserve_first_contact(user, Person.objects.get(owner=user).pk, intent.pk)
    observed = []

    def revoke():
        try:
            with transaction.atomic():
                grant = MailboxGrant.objects.select_for_update(nowait=True).get(
                    user_id=user.pk, mailbox_id=mailbox_id
                )
                grant.can_send = False
                grant.save(update_fields=["can_send"])
            return "revoked"
        except OperationalError as error:
            return error.__cause__.sqlstate
        finally:
            connection.close()

    def before_response(operation, data):
        response = original(operation, data)
        if operation == "check":
            observed.append(pool.submit(revoke).result(timeout=8))
            # The public link expires while the grant is locked.
            return {**response, "expired": True}
        return response

    with ThreadPoolExecutor(max_workers=1) as pool:
        monkeypatch.setattr(edge, "call", before_response)
        if phase == "during":
            assert deliver(intent.pk, edge) == "marketing_blocked"
            assert observed == ["55P03"]  # PostgreSQL lock_not_available
            assert MailboxGrant.objects.get(user=user, mailbox_id=mailbox_id).can_send
        assert pool.submit(revoke).result(timeout=8) == "revoked"
        observed.clear()
        assert deliver(intent.pk, edge) == "contact_blocked"
        assert not observed
    assert not MailboxGrant.objects.get(user=user, mailbox_id=mailbox_id).can_send
    intent.refresh_from_db()
    assert intent.state == "blocked"
    assert not local_receiver.messages and not SendAttempt.objects.exists()


@pytest.mark.parametrize("kind", ["cold", "promotion", "newsletter"])
@pytest.mark.parametrize("change", ["full", "stop", "ambiguous", "unrelated"])
def test_alias_change_during_final_public_status(prepared_review, local_receiver, kind, change):
    user, contact, edge, draft = prepared_review
    intent = draft(kind)
    audience = None
    if kind == "newsletter":
        audience = Audience.objects.create(owner=user, name="Port")
        confirm_subscription(user, audience.pk, contact.pk, uuid.uuid4())
    review(user, intent.pk, "CRM-31", audience=audience.pk if audience else None)
    person = Person.objects.get(owner=user)
    alias = RecipientIdentity.objects.create(email="former@port.example")
    if change != "unrelated":
        PersonAddress.objects.create(person=person, identity=alias)
    original = edge.call
    seen = []

    def interrupted(operation, data):
        response = original(operation, data)
        if operation != "status" or seen:
            return response
        seen.append(operation)
        if change == "ambiguous":
            other = Person.objects.create(owner=user, name="Other")
            PersonAddress.objects.create(person=other, identity=alias)
        elif change == "stop":
            Suppression.objects.create(recipient_key=alias.pk)
        else:
            OutboundBlock.objects.create(identity=alias, updated_by=user, note="All mail")
        return response

    edge.call = interrupted
    allowed = change == "unrelated"
    assert start_reviewed(intent, edge) == ("accepted" if allowed else "contact_blocked")
    assert seen == ["status"]
    assert deliver(intent.pk, edge) == "not_claimed"
    assert len(local_receiver.messages) == SendAttempt.objects.count() == int(allowed)


@pytest.mark.parametrize("kind", ["cold", "promotion", "newsletter"])
@pytest.mark.parametrize("phase", ["before", "during"])
def test_review_does_not_follow_address_to_another_person(
    prepared_review, local_receiver, kind, phase
):
    user, contact, edge, draft = prepared_review
    intent = draft(kind)
    audience = None
    if kind == "newsletter":
        audience = Audience.objects.create(owner=user, name="Marina")
        confirm_subscription(user, audience.pk, contact.pk, uuid.uuid4())
    review(user, intent.pk, "CRM-31", audience=audience.pk if audience else None)
    person = Person.objects.get(owner=user)
    Campaign.objects.filter(pk=intent.campaign_id).update(state="running")
    if kind == "cold":
        reserve_first_contact(user, person.pk, intent.pk)
    other = Person.objects.create(owner=user, name="Inna osoba")
    original = edge.call
    seen = []

    def reassign():
        addresses = PersonAddress.objects.filter(person=person, identity=contact.identity)
        assert addresses.update(person=other) == 1

    def status(operation, data):
        response = original(operation, data)
        if operation == "status":
            seen.append(operation)
            if phase == "during":
                reassign()
        return response

    if phase == "before":
        reassign()
    edge.call = status
    assert deliver(intent.pk, edge) == "contact_blocked"
    assert seen == (["status"] if phase == "during" else [])
    assert deliver(intent.pk, edge) == "not_claimed"
    intent.refresh_from_db()
    assert intent.state == "blocked"
    assert not local_receiver.messages and not SendAttempt.objects.exists()


@pytest.mark.parametrize("change", ["stop", "pause", "generation", "link", "expire", "unchanged"])
@pytest.mark.parametrize("kind", ["promotion", "newsletter"])
def test_tracking_refresh_rechecks_local_consent(prepared_review, local_receiver, kind, change):
    user, contact, edge, draft = prepared_review
    intent = draft(kind)
    Campaign.objects.filter(pk=intent.campaign_id).update(tracking_enabled=True)
    intent.trackinglink_set.create(kind="open", expires_at=timezone.now() + timedelta(days=1))
    audience = None
    if kind == "newsletter":
        audience = Audience.objects.create(owner=user, name="Marina")
        confirm_subscription(user, audience.pk, contact.pk, uuid.uuid4())
    review(user, intent.pk, "CRM-31", audience=audience.pk if audience else None)
    original = edge.call
    seen = []

    def interrupted(operation, data):
        seen.append(operation)
        if operation != "track-check":
            return original(operation, data)
        if change == "stop":
            Suppression.objects.create(recipient_key=contact.pk)
        elif change == "pause":
            SyncState.objects.update(paused=True)
        elif change == "generation":
            SyncState.objects.update(generation=uuid.uuid4())
        elif change == "link":
            RecipientLink.objects.filter(pk=intent.recipient_link_id).update(provisioned=False)
        elif change == "expire":
            RecipientLink.objects.filter(pk=intent.recipient_link_id).update(
                expires_at=timezone.now() - timedelta(seconds=1)
            )
        return {"results": [{"handle": h, "available": True} for h in data["handles"]]}

    edge.call = interrupted
    allowed = change == "unchanged"
    assert start_reviewed(intent, edge) == ("accepted" if allowed else "marketing_blocked")
    assert seen == ["check", "status", "track-check"]
    assert len(local_receiver.messages) == SendAttempt.objects.count() == int(allowed)
    if change == "stop":
        intent.refresh_from_db()
        assert intent.state == "suppressed"
        assert deliver(intent.pk, edge) == "not_claimed"
        assert not SendAttempt.objects.exists()
