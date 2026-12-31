import uuid

from django.conf import settings
from django.db import models

from contacts.models import Company, RecipientIdentity


class Person(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)
    name = models.CharField(max_length=160)
    phone = models.CharField(max_length=40, blank=True)
    language = models.CharField(max_length=8, blank=True)
    country = models.CharField(max_length=2, blank=True)
    tags = models.JSONField(default=list)
    custom = models.JSONField(default=dict)
    revision = models.PositiveIntegerField(default=1)
    merged_into = models.ForeignKey("self", null=True, on_delete=models.PROTECT)


class PersonAddress(models.Model):
    person = models.ForeignKey(Person, on_delete=models.PROTECT, related_name="addresses")
    identity = models.ForeignKey(RecipientIdentity, on_delete=models.PROTECT)
    primary = models.BooleanField(default=False)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["person", "identity"], name="unique_person_identity"),
            models.UniqueConstraint(
                fields=["person"], condition=models.Q(primary=True), name="single_primary_address"
            ),
        ]


class Affiliation(models.Model):
    person = models.ForeignKey(Person, on_delete=models.PROTECT, related_name="affiliations")
    company = models.ForeignKey(Company, on_delete=models.PROTECT)
    role = models.CharField(max_length=160, blank=True)
    primary = models.BooleanField(default=False)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["person", "company"], name="person_company_once"),
            models.UniqueConstraint(
                fields=["person"], condition=models.Q(primary=True), name="one_primary_affiliation"
            ),
        ]


class Receipt(models.Model):
    actor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)
    operation = models.CharField(max_length=32)
    key = models.UUIDField()
    digest = models.CharField(max_length=64)
    result = models.JSONField()

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["actor", "operation", "key"], name="directory_request_once"
            )
        ]


class Audience(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)
    name = models.CharField(max_length=100)
    revision = models.PositiveIntegerField(default=1)
    rules = models.JSONField(default=list)
    members = models.ManyToManyField(Person, related_name="audiences", blank=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["owner", "name"], name="audience_name_per_owner")
        ]


class FirstContact(models.Model):
    snapshot = models.CharField(max_length=64, blank=True, editable=False)
    decision = models.JSONField(default=dict, editable=False)
    intent = models.OneToOneField(
        "campaigns.SendIntent", primary_key=True, on_delete=models.PROTECT
    )
    person = models.ForeignKey(Person, on_delete=models.PROTECT)
    reserved_at = models.DateTimeField(auto_now_add=True)


class CompanyInbox(models.Model):
    identity = models.OneToOneField(RecipientIdentity, primary_key=True, on_delete=models.PROTECT)
    company = models.ForeignKey(Company, on_delete=models.PROTECT, related_name="inboxes")


class ContactWindow(models.Model):
    organization = models.OneToOneField(
        "accounts.Organization", primary_key=True, on_delete=models.PROTECT
    )
    days = models.PositiveSmallIntegerField(default=14)
    revision = models.PositiveIntegerField(default=1)

    class Meta:
        constraints = [
            models.CheckConstraint(condition=models.Q(days__gte=1), name="contact_window_positive")
        ]


class MailboxReadKey(models.Model):
    """Test directory only. Losing a grant permanently detaches the key."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    membership = models.ForeignKey("accounts.Membership", on_delete=models.CASCADE)
    grant = models.ForeignKey("mailboxes.MailboxGrant", null=True, on_delete=models.SET_NULL)
    security_version = models.PositiveIntegerField()
    label = models.CharField(max_length=100)
    digest = models.CharField(max_length=64, unique=True, editable=False)
    expires_at = models.DateTimeField()
    created_at = models.DateTimeField(auto_now_add=True)
    revoked_at = models.DateTimeField(null=True)
    last_used_at = models.DateTimeField(null=True)


class OwnershipOffer(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    owner = models.ForeignKey("accounts.Membership", on_delete=models.PROTECT, related_name="+")
    successor = models.ForeignKey("accounts.Membership", on_delete=models.PROTECT, related_name="+")
    owner_version = models.PositiveIntegerField()
    successor_version = models.PositiveIntegerField()
    created_at = models.DateTimeField(auto_now_add=True)
    state = models.CharField(max_length=16, default="pending")


class DirectoryExport(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    membership = models.ForeignKey("accounts.Membership", on_delete=models.CASCADE)
    security_version = models.PositiveIntegerField()
    selection = models.JSONField()
    fingerprint = models.CharField(max_length=64, blank=True)
    state = models.CharField(max_length=16, default="scheduled")
    expires_at = models.DateTimeField()


class AffiliationChange(models.Model):
    person = models.ForeignKey(Person, on_delete=models.PROTECT)
    actor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)
    revision = models.PositiveIntegerField()
    operation = models.CharField(max_length=16)
    before = models.JSONField()
    after = models.JSONField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["person", "revision"], name="person_affiliation_change")
        ]


class ListSubscription(models.Model):
    confirmation = models.UUIDField(null=True, unique=True, editable=False)
    audience = models.ForeignKey(Audience, on_delete=models.PROTECT)
    identity = models.ForeignKey(RecipientIdentity, on_delete=models.PROTECT)
    created_at = models.DateTimeField(auto_now_add=True)
    withdrawn_at = models.DateTimeField(null=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["audience", "identity"],
                condition=models.Q(withdrawn_at=None),
                name="active_list_address",
            )
        ]


class ContactReview(models.Model):
    intent = models.OneToOneField(
        "campaigns.SendIntent", primary_key=True, on_delete=models.PROTECT
    )
    subscription = models.ForeignKey(ListSubscription, null=True, on_delete=models.PROTECT)
    basis = models.CharField(max_length=200)
    snapshot = models.CharField(max_length=64, editable=False)
    created_at = models.DateTimeField(auto_now_add=True)
    withdrawn_at = models.DateTimeField(null=True)


class CallOutcome(models.Model):
    task = models.OneToOneField("sales.Task", primary_key=True, on_delete=models.PROTECT)
    state = models.CharField(max_length=12)
    note = models.CharField(max_length=500)
    created_at = models.DateTimeField(auto_now_add=True)


class AccountPreferences(models.Model):
    membership = models.OneToOneField(
        "accounts.Membership", primary_key=True, on_delete=models.CASCADE
    )
    revision = models.PositiveIntegerField(default=1)
    options = models.JSONField(default=dict)
