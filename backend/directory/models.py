import uuid

from django.conf import settings
from django.db import models

from contacts.models import Company, RecipientIdentity


class Person(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)
    name = models.CharField(max_length=160)
    language = models.CharField(max_length=8, blank=True)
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

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["person", "company"], name="person_company_once")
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
