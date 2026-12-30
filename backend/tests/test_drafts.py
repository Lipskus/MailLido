import uuid

import pyotp
import pytest
from django.contrib.auth import get_user_model
from django.test import Client

from accounts.models import Membership, Organization
from campaigns.models import SendAttempt, SendIntent
from conversations.models import ComposerDraft
from mailboxes.models import Mailbox, MailboxGrant

pytestmark = pytest.mark.django_db


def test_draft_owner_scope_revision_and_revoked_mailbox(client):
    org = Organization.objects.create(name="Draft workspace")
    author = get_user_model().objects.create_user(username="draft-author")
    other = get_user_model().objects.create_user(username="other-author")
    for user in (author, other):
        Membership.objects.create(user=user, organization=org, role="member")
    box = Mailbox.objects.create(organization=org, name="Untested")
    for user in (author, other):
        MailboxGrant.objects.create(user=user, mailbox=box, can_send=True)
    client.force_login(author)
    identifier = uuid.uuid4()
    url = f"/api/v1/drafts/{identifier}/"
    data = {
        "revision": 0,
        "mailbox_id": str(box.pk),
        "purpose": "correspondence",
        "language": "pl",
        "text": "  Incomplete text\n",
    }
    response = client.put(url, data, content_type="application/json")
    assert response.status_code == 200 and response.json()["revision"] == 1
    assert client.get(url).json()["text"] == data["text"]
    assert client.put(url, data, content_type="application/json").status_code == 409
    client.force_login(other)
    assert client.get("/api/v1/drafts/").json()["count"] == 0
    assert client.get(url).status_code == 404
    assert (
        client.put(url, {**data, "revision": 1}, content_type="application/json").status_code == 404
    )
    client.force_login(author)
    MailboxGrant.objects.filter(user=author).update(can_send=False)
    assert client.get("/api/v1/drafts/").json()["count"] == 0
    assert client.delete(url, {"revision": 1}, content_type="application/json").status_code == 404
    MailboxGrant.objects.filter(user=author).update(can_send=True)
    assert client.delete(url, {"revision": 1}, content_type="application/json").status_code == 204
    assert not ComposerDraft.objects.exists()


def test_two_live_sessions_detect_conflict_then_both_lose_draft_access(client):
    org = Organization.objects.create(name="Port")
    user = get_user_model().objects.create_user(username="writer")
    Membership.objects.create(user=user, organization=org, role="member")
    box = Mailbox.objects.create(organization=org, name="Team")
    grant = MailboxGrant.objects.create(user=user, mailbox=box, can_send=True)
    peer = Client()
    for device in (client, peer):
        device.force_login(user)
    url = f"/api/v1/drafts/{uuid.uuid4()}/"
    data = {
        "mailbox_id": str(box.pk),
        "purpose": "correspondence",
        "language": "pl",
        "text": "Draft",
        "revision": 0,
    }

    def save(device, revision, text):
        payload = data | {"revision": revision, "text": text}
        return device.put(url, payload, content_type="application/json")

    assert save(client, 0, "Original").status_code == 200
    assert peer.get(url).json()["revision"] == 1
    assert save(client, 1, "New version").json()["revision"] == 2
    assert save(peer, 1, "Stale edit").status_code == 409
    assert peer.get(url).json()["text"] == "New version"
    grant.delete()
    for device in (client, peer):
        assert device.get(url).status_code == 404
        assert save(device, 2, "Denied edit").status_code == 404
        assert device.get("/api/v1/drafts/").json()["count"] == 0
    assert ComposerDraft.objects.get().text == "New version"


def test_recovery_session_revokes_original_then_reopens_draft_without_a_send():
    org = Organization.objects.create(name="Port")
    credentials = {"username": "writer-mfa", "password": str(uuid.uuid4())}
    user = get_user_model().objects.create_user(**credentials)
    Membership.objects.create(user=user, organization=org, role="member")
    box = Mailbox.objects.create(organization=org, name="Team")
    MailboxGrant.objects.create(user=user, mailbox=box, can_send=True)
    original, recovery = Client(), Client()
    verify = "/api/v1/auth/mfa/verify/"
    sessions = "/api/v1/security/sessions/"
    url = f"/api/v1/drafts/{uuid.uuid4()}/"
    data = {
        "mailbox_id": str(box.pk),
        "purpose": "correspondence",
        "language": "pl",
        "text": "Draft awaiting review",
        "revision": 0,
    }

    def login(device):
        response = device.post(
            "/api/v1/auth/login/",
            credentials,
            content_type="application/json",
            REMOTE_ADDR="192.0.2.41",
        )
        assert response.status_code == 200

    login(original)
    secret = original.post("/api/v1/auth/mfa/enroll/").json()["secret"]
    token = pyotp.TOTP(secret).now()
    codes = original.post(verify, {"token": token}, content_type="application/json").json()
    assert original.put(url, data, content_type="application/json").status_code == 200
    login(recovery)
    assert recovery.get(url).status_code == 403
    one_use = {"token": codes["recovery_codes"][0], "recovery": True}
    assert recovery.post(verify, one_use, content_type="application/json").status_code == 200
    previous = [entry for entry in recovery.get(sessions).json() if not entry["current"]]
    assert len(previous) == 1
    assert recovery.delete(f"{sessions}{previous[0]['id']}/").status_code == 204
    hidden = original.get(url)
    assert hidden.status_code in (401, 403)
    assert b"Draft awaiting review" not in hidden.content
    assert "no-store" in hidden["Cache-Control"]
    login(original)
    assert original.post(verify, one_use, content_type="application/json").status_code == 403
    assert original.get(url).status_code == 403
    restored = recovery.get(url).json()
    assert restored["text"] == data["text"] and restored["revision"] == 1
    assert not SendIntent.objects.exists() and not SendAttempt.objects.exists()
