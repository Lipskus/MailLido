import uuid

from django.conf import settings
from django.db import models

from contacts.models import Contact
from mailboxes.models import Mailbox


class Thread(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    mailbox = models.ForeignKey(Mailbox, on_delete=models.PROTECT)
    contact = models.ForeignKey(Contact, null=True, on_delete=models.PROTECT)
    subject = models.CharField(max_length=998, blank=True)
    state = models.CharField(max_length=8, default="active")
    assignee = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL)
    unread = models.BooleanField(default=True)
    revision = models.PositiveIntegerField(default=1)
    updated_at = models.DateTimeField(auto_now=True)


class Message(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    thread = models.ForeignKey(Thread, on_delete=models.CASCADE)
    mailbox = models.ForeignKey(Mailbox, on_delete=models.PROTECT)
    direction = models.CharField(max_length=8)
    purpose = models.CharField(max_length=16, default="unknown")
    rfc_id = models.CharField(max_length=998, blank=True, db_index=True)
    raw_digest = models.CharField(max_length=64)
    sender = models.EmailField(blank=True)
    recipients = models.JSONField(default=list)
    to_recipients = models.JSONField(default=list)
    cc_recipients = models.JSONField(default=list)
    text = models.TextField(blank=True)
    html = models.TextField(blank=True)
    automatic = models.BooleanField(default=False)
    received_at = models.DateTimeField()
    attachment_warning = models.BooleanField(default=False)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["mailbox", "raw_digest"], name="one_mailbox_message_digest"
            )
        ]


def attachment_path(instance, filename):
    return f"attachments/{uuid.uuid4().hex}"


class Attachment(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    message = models.ForeignKey(Message, null=True, on_delete=models.CASCADE)
    draft = models.ForeignKey("ComposerDraft", null=True, on_delete=models.CASCADE)
    intent = models.ForeignKey("campaigns.SendIntent", null=True, on_delete=models.PROTECT)
    name = models.CharField(max_length=200)
    content_type = models.CharField(max_length=100)
    size = models.PositiveIntegerField()
    file = models.FileField(upload_to=attachment_path)

    class Meta:
        constraints = [
            models.CheckConstraint(
                condition=(
                    models.Q(message__isnull=False, draft__isnull=True, intent__isnull=True)
                    | models.Q(message__isnull=True, draft__isnull=False, intent__isnull=True)
                    | models.Q(message__isnull=True, draft__isnull=True, intent__isnull=False)
                ),
                name="attachment_has_one_owner",
            )
        ]


class SyncCursor(models.Model):
    mailbox = models.ForeignKey(Mailbox, on_delete=models.CASCADE)
    folder = models.CharField(max_length=100, default="INBOX")
    uidvalidity = models.PositiveBigIntegerField(default=0)
    last_uid = models.PositiveBigIntegerField(default=0)
    status = models.CharField(max_length=24, default="not_synced")
    checked_at = models.DateTimeField(null=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["mailbox", "folder"], name="one_folder_cursor")
        ]


class RemoteMessage(models.Model):
    mailbox = models.ForeignKey(Mailbox, on_delete=models.CASCADE)
    folder = models.CharField(max_length=100)
    uidvalidity = models.PositiveBigIntegerField()
    uid = models.PositiveBigIntegerField()
    message = models.ForeignKey(Message, null=True, on_delete=models.SET_NULL)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["mailbox", "folder", "uidvalidity", "uid"], name="one_remote_message"
            )
        ]


class Tombstone(models.Model):
    mailbox = models.ForeignKey(Mailbox, on_delete=models.CASCADE)
    raw_digest = models.CharField(max_length=64)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["mailbox", "raw_digest"], name="one_message_tombstone")
        ]


class DeliveryRequest(models.Model):
    request_key = models.UUIDField(unique=True)
    digest = models.CharField(max_length=64)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)
    intent = models.OneToOneField("campaigns.SendIntent", on_delete=models.PROTECT)


class ComposerDraft(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    mailbox = models.ForeignKey(Mailbox, on_delete=models.PROTECT)
    thread = models.ForeignKey(Thread, null=True, on_delete=models.PROTECT)
    thread_revision = models.PositiveIntegerField(null=True)
    recipient = models.CharField(max_length=254, blank=True)
    extra_to = models.JSONField(default=list)
    cc = models.JSONField(default=list)
    bcc = models.JSONField(default=list)
    subject = models.CharField(max_length=200, blank=True)
    text = models.TextField(blank=True)
    purpose = models.CharField(max_length=16, default="correspondence")
    language = models.CharField(max_length=8, default="en")
    revision = models.PositiveIntegerField(default=1)
    updated_at = models.DateTimeField(auto_now=True)
