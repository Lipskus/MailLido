import uuid

from django.conf import settings
from django.db import models

from contacts.models import Contact
from mailboxes.models import Mailbox
from recipient_control.models import RecipientLink


class SenderSignature(models.Model):
    mailbox = models.ForeignKey(Mailbox, on_delete=models.CASCADE)
    language = models.CharField(max_length=8)
    display_name = models.CharField(max_length=160, blank=True)
    text = models.TextField(blank=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["mailbox", "language"], name="one_signature_language")
        ]


class Campaign(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=160)
    kind = models.CharField(max_length=16, default="campaign")
    revision = models.PositiveIntegerField(default=1)
    mailbox = models.ForeignKey(Mailbox, on_delete=models.PROTECT)
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)
    purpose = models.CharField(
        max_length=16, choices=[("marketing", "Marketing"), ("correspondence", "Correspondence")]
    )
    tracking_enabled = models.BooleanField(default=False)
    language_mode = models.CharField(max_length=8, default="contact")
    fixed_language = models.CharField(max_length=8, default="en")
    fallback_language = models.CharField(max_length=8, blank=True)
    variants = models.JSONField(default=dict)
    steps = models.JSONField(default=list)
    audience = models.ManyToManyField(Contact)
    state = models.CharField(max_length=16, default="draft")
    timezone = models.CharField(max_length=64, default="Europe/Warsaw")
    window_start = models.PositiveSmallIntegerField(default=9)
    window_end = models.PositiveSmallIntegerField(default=17)
    daily_limit = models.PositiveSmallIntegerField(default=20)
    created_at = models.DateTimeField(auto_now_add=True)


class SendIntent(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    campaign = models.ForeignKey(Campaign, on_delete=models.PROTECT)
    contact = models.ForeignKey(Contact, on_delete=models.PROTECT)
    recipient_link = models.ForeignKey(RecipientLink, null=True, on_delete=models.PROTECT)
    step = models.PositiveSmallIntegerField(default=0)
    delay_days = models.PositiveSmallIntegerField(default=0)
    predecessor = models.ForeignKey("self", null=True, on_delete=models.PROTECT)
    sender = models.EmailField(blank=True)
    sender_name = models.CharField(max_length=160, blank=True)
    mailbox_configuration_version = models.PositiveIntegerField(default=1)
    recipient = models.EmailField()
    extra_to = models.JSONField(default=list)
    cc = models.JSONField(default=list)
    bcc = models.JSONField(default=list)
    additional_recipient_keys = models.JSONField(default=list)
    recipient_count = models.PositiveSmallIntegerField(default=1)
    subject = models.CharField(max_length=998)
    text = models.TextField()
    html = models.TextField(blank=True)
    language = models.CharField(max_length=8)
    state = models.CharField(max_length=16, default="queued")
    message_id = models.CharField(max_length=200)
    unsubscribe_url = models.TextField(blank=True)
    in_reply_to = models.CharField(max_length=998, blank=True)
    conversation_thread = models.ForeignKey(
        "conversations.Thread", null=True, on_delete=models.SET_NULL
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["campaign", "contact", "step"], name="one_campaign_recipient_step"
            )
        ]


class SendAttempt(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    intent = models.OneToOneField(SendIntent, on_delete=models.PROTECT)
    state = models.CharField(max_length=16, default="submitting")
    code = models.CharField(max_length=64, blank=True)
    started_at = models.DateTimeField(auto_now_add=True)
    finished_at = models.DateTimeField(null=True)


class RecipientEvent(models.Model):
    intent = models.ForeignKey(SendIntent, on_delete=models.PROTECT)
    kind = models.CharField(max_length=16)
    source_id = models.UUIDField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["intent", "kind", "source_id"], name="one_recipient_event_source"
            )
        ]


class DeliveryControl(models.Model):
    id = models.PositiveSmallIntegerField(primary_key=True, default=1, editable=False)
    paused = models.BooleanField(default=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.CheckConstraint(condition=models.Q(id=1), name="one_delivery_control")
        ]


class AttemptReview(models.Model):
    attempt = models.OneToOneField(SendAttempt, on_delete=models.PROTECT)
    actor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)
    note = models.CharField(max_length=1000)
    created_at = models.DateTimeField(auto_now_add=True)


class TrackingLink(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    intent = models.ForeignKey(SendIntent, on_delete=models.CASCADE)
    kind = models.CharField(max_length=5)
    expires_at = models.DateTimeField()
    observed_at = models.DateTimeField(null=True)
    checked_at = models.DateTimeField(null=True)
    available = models.BooleanField(default=True)
