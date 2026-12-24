import base64
import uuid

import pytest
from django.contrib.auth import get_user_model

from accounts.models import Membership, Organization
from conversations.models import Attachment, ComposerDraft
from mailboxes.models import Mailbox, MailboxGrant

pytestmark = pytest.mark.django_db


# Streaming responses emit request_finished and close database connections.
# Exercise their complete lifecycle outside pytest-django's wrapping transaction.
@pytest.mark.django_db(transaction=True)
def test_private_file_revision_scope_copy_and_delete(client):
    user = get_user_model().objects.create_user(username="author")
    org = Organization.objects.create(name="Files")
    Membership.objects.create(user=user, organization=org, role="member")
    mailbox = Mailbox.objects.create(organization=org, name="Files")
    MailboxGrant.objects.create(user=user, mailbox=mailbox, can_send=True)
    draft = ComposerDraft.objects.create(author=user, mailbox=mailbox)
    client.force_login(user)
    url = f"/api/v1/drafts/{draft.pk}/files/"
    data = {"revision": 1, "name": "../../sample.txt", "data": base64.b64encode(b"sample").decode()}
    result = client.post(url, data, content_type="application/json")
    assert result.status_code == 200
    item = Attachment.objects.get()
    assert item.name == "sample.txt" and item.file.read() == b"sample"
    assert result.json()["revision"] == 2
    download = client.get(f"/api/v1/attachments/{item.pk}/")
    assert download.status_code == 200
    assert b"".join(download.streaming_content) == b"sample"
    download.close()
    assert client.post(url, data, content_type="application/json").status_code == 409
    assert Attachment.objects.count() == 1
    assert (
        client.post(url, {"revision": 2, "data": "!"}, content_type="application/json").status_code
        == 400
    )
    stranger = get_user_model().objects.create_user(username="stranger")
    Membership.objects.create(user=stranger, organization=org, role="member")
    MailboxGrant.objects.create(user=stranger, mailbox=mailbox, can_send=True)
    client.force_login(stranger)
    assert client.get(f"/api/v1/attachments/{item.pk}/").status_code == 404
    assert (
        client.post(url, {**data, "revision": 2}, content_type="application/json").status_code
        == 404
    )
    client.force_login(user)
    assert (
        client.post(
            url, {"revision": 2, "remove_id": str(uuid.uuid4())}, content_type="application/json"
        ).status_code
        == 404
    )
    response = client.post(
        url, {"revision": 2, "remove_id": str(item.pk)}, content_type="application/json"
    )
    assert response.status_code == 200 and response.json()["attachments"] == []


def test_upload_quota_and_forward_source_scope(client):
    from django.core.files.base import ContentFile
    from django.utils import timezone

    from accounts.models import StoragePolicy
    from conversations.models import Message, Thread

    user = get_user_model().objects.create_user(username="quota-author")
    org = Organization.objects.create(name="Quota")
    Membership.objects.create(user=user, organization=org, role="member")
    box = Mailbox.objects.create(organization=org, name="Drafts")
    hidden = Mailbox.objects.create(organization=org, name="Hidden source")
    MailboxGrant.objects.create(user=user, mailbox=box, can_send=True)
    draft = ComposerDraft.objects.create(author=user, mailbox=box)
    message = Message.objects.create(
        mailbox=hidden,
        thread=Thread.objects.create(mailbox=hidden),
        direction="inbound",
        raw_digest="source",
        received_at=timezone.now(),
    )
    source = Attachment.objects.create(
        message=message, name="source.txt", size=6, file=ContentFile(b"source", name="source.txt")
    )
    client.force_login(user)
    url = f"/api/v1/drafts/{draft.pk}/files/"
    request = {"revision": 1, "source_id": str(source.pk)}
    assert client.post(url, request, content_type="application/json").status_code == 403
    MailboxGrant.objects.create(user=user, mailbox=hidden, can_send=False)
    StoragePolicy.objects.update_or_create(pk=1, defaults={"attachment_limit_mb": 0})
    assert client.post(url, request, content_type="application/json").status_code == 400
    StoragePolicy.objects.filter(pk=1).update(attachment_limit_mb=1)
    result = client.post(url, request, content_type="application/json")
    assert result.status_code == 200
    copied = Attachment.objects.get(draft=draft)
    assert copied.file.name != source.file.name
    assert copied.file.read() == b"source"
    assert (
        client.post(
            url,
            {
                "revision": 2,
                "name": "large",
                "data": base64.b64encode(b"x" * (5 * 1024 * 1024 + 1)).decode(),
            },
            content_type="application/json",
        ).status_code
        == 400
    )
    assert Attachment.objects.count() == 2
    for _ in range(19):
        Attachment.objects.create(
            draft=draft, name="small", size=1, file=ContentFile(b"x", name="small")
        )
    assert (
        client.post(
            url, {"revision": 2, "name": "extra", "data": "eA=="}, content_type="application/json"
        ).status_code
        == 400
    )
