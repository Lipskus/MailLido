import json
import time
from contextlib import contextmanager
from email.message import EmailMessage

import pytest
from django.contrib.auth import get_user_model
from django.test import Client, override_settings

from accounts.models import Membership, Organization
from accounts.security import cipher
from conversations.models import Attachment, Message, RemoteMessage, SyncCursor, Thread
from conversations.services import ingest
from conversations.sync import synchronize
from mailboxes.access import grant_access
from mailboxes.models import Mailbox, MailboxGrant

pytestmark = pytest.mark.django_db


@pytest.fixture
def mailbox_fixture(client, tmp_path):
    owner = get_user_model().objects.create_user(username="inbox-owner")
    Membership.objects.create(
        user=owner, organization=Organization.objects.create(name="Workspace"), role="member"
    )
    mailbox = Mailbox.objects.create(
        organization_id=1,
        name="Inbox",
        email="team@example.test",
        configuration_ciphertext=cipher().encrypt(json.dumps({"imap": {}}).encode()).decode(),
    )
    Membership.objects.filter(user=owner).update(role="admin")
    grant_access(owner, mailbox, owner, True)
    Membership.objects.filter(user=owner).update(role="member")
    client.force_login(owner)
    with override_settings(MEDIA_ROOT=tmp_path):
        yield mailbox, client


def raw_message(
    identifier="<fixture@example.test>", reference=None, automatic=False, attachment=False
):
    message = EmailMessage()
    message["From"] = "sender@example.test"
    message["To"] = "team@example.test"
    message["Subject"] = "Fixture thread"
    message["Message-ID"] = identifier
    if reference:
        message["In-Reply-To"] = reference
    if automatic:
        message["Auto-Submitted"] = "auto-replied"
    message.set_content("Plain body")
    message.add_alternative(
        '<p>HTML</p><img src="https://tracker.example.test/p"><script>alert(1)</script>',
        subtype="html",
    )
    if attachment:
        message.add_attachment(
            b"fixture attachment",
            maintype="application",
            subtype="octet-stream",
            filename="../../fixture.txt",
        )
    return message.as_bytes()


def test_replay_threading_sanitization_and_attachment_scope(mailbox_fixture):
    mailbox, client = mailbox_fixture
    raw = raw_message(attachment=True)
    first = ingest(mailbox.pk, "INBOX", 1, 1, raw)
    assert ingest(mailbox.pk, "INBOX", 1, 1, raw).pk == first.pk
    assert ingest(mailbox.pk, "INBOX", 2, 8, raw).pk == first.pk
    assert Message.objects.count() == 1 and RemoteMessage.objects.count() == 2
    reply = ingest(
        mailbox.pk, "INBOX", 2, 9, raw_message("<reply@example.test>", "<fixture@example.test>")
    )
    assert reply.thread_id == first.thread_id
    assert "<img" not in reply.html and "<script" not in reply.html
    attachment = Attachment.objects.get()
    assert attachment.name == "fixture.txt"
    assert "fixture.txt" not in attachment.file.name
    response = client.get(f"/api/v1/attachments/{attachment.pk}/")
    assert response.status_code == 200
    assert response["Content-Type"] == "application/octet-stream"
    assert b"fixture" in b"".join(response.streaming_content)
    mailbox.mailboxgrant_set.all().delete()
    assert client.get(f"/api/v1/attachments/{attachment.pk}/").status_code == 403


def test_archive_conflict_delete_and_tombstone_prevent_reappearance(mailbox_fixture):
    mailbox, client = mailbox_fixture
    raw = raw_message()
    message = ingest(mailbox.pk, "INBOX", 1, 1, raw)
    thread = message.thread
    path = f"/api/v1/conversations/{thread.pk}/"
    response = client.patch(
        path, {"revision": thread.revision, "state": "trash"}, content_type="application/json"
    )
    assert response.status_code == 200
    assert (
        client.patch(
            path, {"revision": thread.revision, "state": "active"}, content_type="application/json"
        ).status_code
        == 409
    )
    assert (
        client.delete(
            path, {"revision": response.json()["revision"]}, content_type="application/json"
        ).status_code
        == 403
    )
    Membership.objects.update(role="admin")
    session = client.session
    session["mfa_verified_at"] = 1
    session.save()
    assert (
        client.delete(
            path, {"revision": response.json()["revision"]}, content_type="application/json"
        ).status_code
        == 204
    )
    assert not Thread.objects.exists()
    assert ingest(mailbox.pk, "INBOX", 2, 100, raw) is None
    assert not Message.objects.exists()


def test_sync_uses_peek_readonly_uidvalidity_and_deduplicates(mailbox_fixture):
    mailbox, _ = mailbox_fixture
    raw = raw_message()

    class Fixture:
        validity = 1

        def select(self, folder, readonly=False):
            assert readonly and folder == "INBOX"
            return "OK", [b"1"]

        def response(self, name):
            assert name == "UIDVALIDITY"
            return name, [str(self.validity).encode()]

        def uid(self, operation, *args):
            if operation == "search":
                return "OK", [b"1"]
            if args[1] == "(RFC822.SIZE)":
                return "OK", [f"1 (RFC822.SIZE {len(raw)})".encode()]
            assert args[1] == "(BODY.PEEK[])"
            return "OK", [(b"1", raw), b")"]

    fixture = Fixture()

    @contextmanager
    def connect(_):
        yield fixture

    assert synchronize(mailbox.pk, connector=connect) == 1
    assert synchronize(mailbox.pk, connector=connect) == 0
    fixture.validity = 2
    assert synchronize(mailbox.pk, connector=connect) == 1
    assert Message.objects.count() == 1
    assert SyncCursor.objects.get().uidvalidity == 2
    assert SyncCursor.objects.get().last_uid == 1


def test_conversation_assignment_and_pagination_preserve_scope(mailbox_fixture):
    from django.utils import timezone

    mailbox, client = mailbox_fixture
    member = Membership.objects.get(role="member")
    thread = Thread.objects.create(mailbox=mailbox, subject="Assignment fixture")
    target = get_user_model().objects.create_user(username="assigned-reader")
    Membership.objects.create(user=target, organization=member.organization, role="member")
    MailboxGrant.objects.create(user=target, mailbox=mailbox, can_send=False)
    url = f"/api/v1/conversations/{thread.pk}/"
    change = {"revision": 1, "assignee_id": target.pk}
    assert client.patch(url, change, content_type="application/json").status_code == 400
    MailboxGrant.objects.filter(user=target).update(can_send=True)
    assert client.patch(url, change, content_type="application/json").status_code == 200
    assert client.get("/api/v1/conversations/?assigned=me").json()["count"] == 0
    assert client.get("/api/v1/conversations/?q=Assignment").json()["count"] == 1
    assert client.get("/api/v1/conversations/?offset=-1").status_code == 400
    assert client.get(f"/api/v1/mailboxes/{mailbox.pk}/assignees/").json() == [
        {"id": target.pk, "username": target.username},
        {"id": member.user_id, "username": member.user.username},
    ]
    Message.objects.bulk_create(
        [
            Message(
                thread=thread,
                mailbox=mailbox,
                direction="inbound",
                raw_digest=f"digest-{i}",
                sender="sender@example.test",
                text=str(i),
                received_at=timezone.now(),
            )
            for i in range(201)
        ]
    )
    page = client.get(url).json()
    assert len(page["messages"]) == 200 and page["message_count"] == 201
    assert page["latest_inbound_sender"] == "sender@example.test"
    older = client.get(url + "?offset=200").json()
    assert len(older["messages"]) == 1
    assert not {m["id"] for m in page["messages"]} & {m["id"] for m in older["messages"]}


def test_revoking_live_access_covers_search_history_thread_and_file(mailbox_fixture):
    mailbox, client = mailbox_fixture
    message = ingest(mailbox.pk, "INBOX", 1, 1, raw_message(attachment=True))
    member = Membership.objects.get()
    admin = get_user_model().objects.create_user(username="revoking-admin")
    Membership.objects.create(user=admin, organization=member.organization, role="admin")
    grant_access(admin, mailbox, admin, True)
    management = Client()
    management.force_login(admin)
    session = management.session
    session["authenticated_at"] = time.time()
    session.save()

    contact = client.post(
        "/api/v1/contacts/", {"email": "linked@example.test"}, content_type="application/json"
    ).json()
    thread = message.thread
    thread.contact_id = contact["id"]
    thread.save(update_fields=["contact"])
    history = f"/api/v1/contacts/{thread.contact_id}/history/"
    search = f"/api/v1/conversations/?mailbox={mailbox.pk}&q=Fixture"
    detail = f"/api/v1/conversations/{thread.pk}/"
    file = f"/api/v1/attachments/{Attachment.objects.get().pk}/"
    assert client.get(search).json()["count"] == 1
    assert client.get(history).json()["conversations"][0]["id"] == str(thread.pk)
    assert client.get(detail).json()["messages"][0]["id"] == str(message.pk)
    response = client.get(file)
    assert "no-store" in response["Cache-Control"]
    assert b"fixture" in b"".join(response.streaming_content)

    url = f"/api/v1/mailboxes/{mailbox.pk}/grants/"
    body = {"member_id": member.pk, "access": "none"}
    assert management.post(url, body, content_type="application/json").status_code == 200
    assert client.get(search).json() == {"count": 0, "results": []}
    assert client.get(history).json()["conversations"] == []
    for path in (detail, file):
        denied = client.get(path)
        assert denied.status_code == 403
        assert b"fixture" not in denied.content.lower()
    assert management.get(detail).status_code == 200
    assert management.get(search).json()["count"] == 1


@pytest.mark.parametrize("change", ["revoked", "replaced", "session", "disabled", "renamed"])
def test_attachment_rechecks_open_file(mailbox_fixture, monkeypatch, change):
    mailbox, client = mailbox_fixture
    ingest(mailbox.pk, "INBOX", 1, 1, raw_message(attachment=True))
    item = Attachment.objects.get()
    member = Membership.objects.get()
    files = []
    storage = item.file.storage
    original = storage.open

    def open_then_change(name, mode):
        stream = original(name, mode)
        files.append(stream)
        if change in {"revoked", "replaced"}:
            MailboxGrant.objects.filter(user=member.user, mailbox=mailbox).delete()
            if change == "replaced":
                MailboxGrant.objects.create(user=member.user, mailbox=mailbox, can_send=True)
        elif change == "session":
            Membership.objects.filter(pk=member.pk).update(security_version=2)
        elif change == "disabled":
            Membership.objects.filter(pk=member.pk).update(active=False)
        else:
            Attachment.objects.filter(pk=item.pk).update(name="replacement.txt")
        return stream

    monkeypatch.setattr(storage, "open", open_then_change)
    response = client.get(f"/api/v1/attachments/{item.pk}/")
    assert response.status_code == 403
    assert not response.streaming
    assert b"fixture" not in response.content.lower()
    assert len(files) == 1 and files[0].closed


def test_maildesk_link_and_private_flags(mailbox_fixture):
    from contacts.models import Company
    from maildesk.models import Binding

    box, client = mailbox_fixture
    message = ingest(box.pk, "INBOX", 1, 1, raw_message())
    thread = message.thread
    Thread.objects.filter(pk=thread.pk).update(contact=None)
    url = f"/api/v1/conversations/{thread.pk}/"
    listing = "/api/v1/conversations/?desk=unlinked"
    result = client.get(listing).json()
    assert result["unlinked_count"] == 1
    assert result["results"][0]["summary"]["sender"] == "sender@example.test"
    payload = {"revision": thread.revision, "personal_read": True, "starred": True}
    assert client.patch(url, payload, content_type="application/json").status_code == 200
    assert client.get(listing + "&unread=1").json()["count"] == 0
    assert client.get(listing + "&starred=1").json()["count"] == 1
    peer = get_user_model().objects.create_user(username="desk-peer")
    Membership.objects.create(user=peer, organization=box.organization, role="member")
    other = Client()
    other.force_login(peer)
    assert other.get(listing).json()["count"] == 0
    MailboxGrant.objects.create(user=peer, mailbox=box, can_send=False)
    assert other.get(listing + "&unread=1").json()["count"] == 1
    assert other.get(listing + "&starred=1").json()["count"] == 0
    company = Company.objects.create(name="Port", name_key="port")
    link = {"revision": thread.revision, "company_id": str(company.pk)}
    assert other.patch(url, link, content_type="application/json").status_code == 403
    assert client.patch(url, link, content_type="application/json").status_code == 200
    assert client.patch(url, link, content_type="application/json").status_code == 409
    assert Binding.objects.get(thread=thread).company == company
    assert client.get(listing).json()["count"] == 0
    assert client.get("/api/v1/conversations/?desk=active").json()["count"] == 1
    assert client.get("/api/v1/conversations/").json()["count"] == 1


def test_library_editions_and_access(mailbox_fixture):
    mailbox, client = mailbox_fixture
    url = "/api/v1/library/"
    data = {"kind": "file", "name": "a.txt", "language": "pl", "data": "YWJj"}
    assert client.post(url, dict(data, shared=True), "application/json").status_code == 403
    original = client.post(url, data, "application/json").json()
    update = dict(data, series=original["series"], previous=1, data="ZGVm")
    assert client.post(url, update, "application/json").json()["number"] == 2
    assert client.post(url, update, "application/json").status_code == 409
    link = url + "?download=" + str(original["id"])
    assert client.get(link).json()["data"] == "YWJj"
    second = get_user_model().objects.create_user(username="other-editor")
    Membership.objects.create(user=second, organization=mailbox.organization, role="member")
    other = Client()
    other.force_login(second)
    assert other.get(link).status_code == 404
    assert other.get(url + "?kind=file").json()["count"] == 0
    draft = "/api/v1/drafts/11111111-1111-4111-8111-111111111111/"
    body = {"mailbox_id": str(mailbox.pk), "revision": 0, "purpose": "correspondence"}
    assert client.put(draft, dict(body, language="pl"), "application/json").status_code == 200
    add = {"revision": 1, "library_id": original["id"]}
    result = client.post(draft + "files/", add, "application/json")
    assert result.json()["attachments"][0]["size"] == 3
    client.post(url, {"withdraw": original["series"]}, "application/json")
    assert client.get(link).status_code == 404
    add["revision"] = 2
    assert client.post(draft + "files/", add, "application/json").status_code == 404


def test_dispatch_scoped_batches_and_evidence(mailbox_fixture):
    from campaigns.models import Campaign, SendAttempt, SendIntent
    from contacts.models import Contact, RecipientIdentity

    box, client = mailbox_fixture
    owner = get_user_model().objects.get(username="inbox-owner")
    contacts = [
        Contact.objects.create(identity=RecipientIdentity.objects.create(email=f"p{i}@example.org"))
        for i in range(3)
    ]
    campaign = Campaign.objects.create(
        name="Porty", mailbox=box, purpose="correspondence", state="running", created_by=owner
    )
    campaign.audience.add(contacts[0])
    item = SendIntent.objects.create(
        campaign=campaign, contact=contacts[0], recipient="p0@example.org", state="unknown"
    )
    SendAttempt.objects.create(intent=item, state="unknown", code="timeout")
    url = "/api/v1/dispatch/"
    assert client.get(url).json()["results"][0]["started"] == 1
    assert client.get(url + "?queue=1&state=issues").json()["count"] == 1
    detail = url + f"?queue=1&intent={item.pk}"
    assert client.get(detail).json()["item"]["code"] == "timeout"
    data = {
        "campaign": str(campaign.pk),
        "revision": 1,
        "action": "batch",
        "ids": [str(c.pk) for c in contacts[1:]],
    }
    result = client.post(url, data, "application/json")
    draft = Campaign.objects.get(pk=result.json()["id"])
    assert draft.state == "draft" and draft.audience.count() == 2
    assert campaign.audience.count() == 1 and not draft.sendintent_set.exists()
    assert client.post(url, data, "application/json").status_code == 400
    data.update(campaign=str(draft.pk), action="exclude", ids=[str(contacts[1].pk)])
    assert client.post(url, data, "application/json").status_code == 200
    assert client.post(url, data, "application/json").status_code == 409
    assert client.get(url + f"?campaign={campaign.pk}").json()["batches"][0]["total"] == 1
    box.mailboxgrant_set.all().delete()
    assert client.get(detail).status_code == 404
    assert client.get(url).json()["count"] == 0


def test_wizard_private_revision_and_start(mailbox_fixture):
    import uuid

    from django.utils import timezone

    from campaigns.models import Campaign
    from contacts.models import Contact, OutboundBlock, RecipientIdentity
    from mailboxes.models import ConnectionTest

    box, client = mailbox_fixture
    contact = Contact.objects.create(
        identity=RecipientIdentity.objects.create(email="test@example.org")
    )
    url = "/api/v1/dispatch/?wizard=1"
    key = str(uuid.uuid4())
    payload = dict(
        name="Porty",
        category="correspondence",
        contact_ids=[],
        mailbox_id=None,
        variants={},
        steps=[],
        timezone="Europe/Warsaw",
        daily_limit=20,
        window_start=9,
        window_end=17,
    )

    def post(version, action="save"):
        return client.post(
            url, dict(id=key, version=version, action=action, payload=payload), "application/json"
        )

    assert post(0).json()["version"] == 1
    assert post(0).status_code == 409
    assert not Campaign.objects.exists()
    assert post(1, "sync").status_code == 400
    assert client.get(url + "&plan=" + key).json()["plan"]["payload"]["name"] == "Porty"
    other = get_user_model().objects.create_user(username="other-planner")
    Membership.objects.create(user=other, organization=box.organization, role="member")
    stranger = Client()
    stranger.force_login(other)
    assert stranger.get(url + "&plan=" + key).status_code == 404
    payload.update(
        mailbox_id=str(box.pk),
        contact_ids=[str(contact.pk)],
        confirmed=True,
        basis="Documents",
        variants={"en": {"subject": "Test", "text": "Hello"}},
    )
    assert post(1).status_code == 200
    assert post(2, "sync").status_code == 200
    c = Campaign.objects.get()
    assert c.state == "draft" and c.audience.count() == 1
    assert not c.sendintent_set.exists()
    assert post(3, "start").status_code == 409
    assert post(3).status_code == 200
    assert post(4, "prepare").status_code == 409
    assert post(4, "sync").status_code == 200
    c.refresh_from_db()
    c.revision += 1
    c.save()
    assert post(5, "sync").status_code == 409
    c.revision -= 1
    c.save()
    box.active = True
    box.save()
    for protocol in ["smtp", "imap"]:
        ConnectionTest.objects.create(
            mailbox=box,
            protocol=protocol,
            status="passed",
            checked_at=timezone.now(),
            configuration_version=box.configuration_version,
        )
    assert client.get(url + "&plan=" + key).json()["people"][0]["email"] == "test@example.org"
    assert post(5, "prepare").json()["state"] == "prepared"
    assert post(6, "start").status_code == 409
    assert post(6, "approve").json()["approved"]
    block = OutboundBlock.objects.create(identity=contact.identity, note="STOP")
    assert post(7, "start").status_code == 400
    block.delete()
    assert post(7, "start").json()["state"] == "running"
    assert post(7, "start").status_code == 409
    assert c.sendintent_set.count() == 1
    box.mailboxgrant_set.all().delete()
    assert client.get(url + "&plan=" + key).status_code == 404
