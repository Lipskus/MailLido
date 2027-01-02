from django.conf import settings
from django.db import models


class Binding(models.Model):
    """Company/deal context never changes the recipient of a reply."""

    thread = models.OneToOneField(
        "conversations.Thread", on_delete=models.CASCADE, primary_key=True
    )
    company = models.ForeignKey("contacts.Company", null=True, on_delete=models.CASCADE)
    deal = models.ForeignKey("sales.Opportunity", null=True, on_delete=models.CASCADE)


class Flag(models.Model):
    thread = models.ForeignKey("conversations.Thread", on_delete=models.CASCADE)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    starred = models.BooleanField(default=False)
    read_message = models.UUIDField(null=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["thread", "user"], name="maildesk_thread_user")
        ]


class Edition(models.Model):
    """Immutable content. Access and withdrawal apply to the entire series."""

    series = models.UUIDField(db_index=True)
    number = models.PositiveIntegerField()
    organization = models.ForeignKey("accounts.Organization", on_delete=models.CASCADE)
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)
    kind = models.CharField(max_length=12)
    name = models.CharField(max_length=200)
    language = models.CharField(max_length=8)
    shared = models.BooleanField(default=False)
    withdrawn = models.BooleanField(default=False)
    subject = models.CharField(max_length=200, blank=True)
    text = models.TextField(blank=True)
    size = models.PositiveIntegerField(default=0)
    payload = models.BinaryField(null=True)
    created = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["series", "number"], name="maildesk_edition_number")
        ]


class Enclosure(models.Model):
    attachment = models.OneToOneField(
        "conversations.Attachment", on_delete=models.CASCADE, primary_key=True
    )
    edition = models.ForeignKey(Edition, on_delete=models.PROTECT)


class Batch(models.Model):
    draft = models.OneToOneField(
        "campaigns.Campaign", on_delete=models.CASCADE, primary_key=True, related_name="origin"
    )
    source = models.ForeignKey(
        "campaigns.Campaign", on_delete=models.PROTECT, related_name="batches"
    )
    source_revision = models.PositiveIntegerField()


class CampaignPlan(models.Model):
    """Private, incomplete wizard state. Never consumed by delivery workers."""

    id = models.UUIDField(primary_key=True)
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    organization = models.ForeignKey("accounts.Organization", on_delete=models.CASCADE)
    mailbox = models.ForeignKey("mailboxes.Mailbox", null=True, on_delete=models.CASCADE)
    campaign = models.ForeignKey("campaigns.Campaign", null=True, on_delete=models.CASCADE)
    version = models.PositiveIntegerField(default=0)
    revision = models.PositiveIntegerField(default=0)
    approved = models.BooleanField(default=False)
    synced = models.BooleanField(default=False)
    payload = models.JSONField(default=dict)
    updated = models.DateTimeField(auto_now=True)
