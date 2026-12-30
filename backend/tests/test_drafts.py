import uuid

import pytest
from django.contrib.auth import get_user_model
from django.test import Client

from accounts.models import Membership, Organization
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
