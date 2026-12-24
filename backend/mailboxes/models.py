import uuid

from django.conf import settings
from django.db import models

from accounts.models import Organization


class Mailbox(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organization = models.ForeignKey(Organization, on_delete=models.PROTECT)
    signing_ciphertext = models.TextField(blank=True)
    signing_expires = models.DateTimeField(null=True)
    signing_address = models.EmailField(blank=True)
    name = models.CharField(max_length=160)
    active = models.BooleanField(default=False)
    daily_limit = models.PositiveSmallIntegerField(default=20)
    email = models.EmailField(blank=True)
    configuration_ciphertext = models.TextField(blank=True)
    configuration_version = models.PositiveIntegerField(default=1)

    @property
    def signing_status(self):
        from django.utils import timezone

        if not self.signing_ciphertext:
            return "disabled"
        if (
            not self.signing_expires
            or self.signing_expires <= timezone.now()
            or self.signing_address.casefold() != self.email.casefold()
        ):
            return "invalid"
        return "configured"


class MailboxGrant(models.Model):
    mailbox = models.ForeignKey(Mailbox, on_delete=models.CASCADE)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    can_send = models.BooleanField(default=False)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["mailbox", "user"], name="one_mailbox_grant")
        ]


class ConnectionTest(models.Model):
    mailbox = models.ForeignKey(Mailbox, on_delete=models.CASCADE)
    protocol = models.CharField(max_length=4, choices=[("smtp", "SMTP"), ("imap", "IMAP")])
    configuration_version = models.PositiveIntegerField()
    status = models.CharField(max_length=8)
    code = models.CharField(max_length=64)
    checked_at = models.DateTimeField()

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["mailbox", "protocol", "configuration_version"],
                name="one_result_per_protocol_revision",
            )
        ]
