import uuid

import pytest
from django.contrib.auth import get_user_model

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
