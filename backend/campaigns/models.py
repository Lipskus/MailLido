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
    mailbox = models.ForeignKey(Mailbox, on_delete=models.PROTECT)
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)
    purpose = models.CharField(
        max_length=16, choices=[("marketing", "Marketing"), ("correspondence", "Correspondence")]
    )
    language_mode = models.CharField(max_length=8, default="contact")
    fixed_language = models.CharField(max_length=8, default="en")
    fallback_language = models.CharField(max_length=8, blank=True)
    variants = models.JSONField(default=dict)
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
    recipient = models.EmailField()
    subject = models.CharField(max_length=998)
    text = models.TextField()
    html = models.TextField(blank=True)
    language = models.CharField(max_length=8)
    state = models.CharField(max_length=16, default="queued")
    message_id = models.CharField(max_length=200)
    unsubscribe_url = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["campaign", "contact"], name="one_campaign_recipient")
        ]


class SendAttempt(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    intent = models.OneToOneField(SendIntent, on_delete=models.PROTECT)
    state = models.CharField(max_length=16, default="submitting")
    code = models.CharField(max_length=64, blank=True)
    started_at = models.DateTimeField(auto_now_add=True)
    finished_at = models.DateTimeField(null=True)
