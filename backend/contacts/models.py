import uuid

from django.db import models


class RecipientIdentity(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(unique=True)


class Contact(models.Model):
    identity = models.OneToOneField(RecipientIdentity, primary_key=True, on_delete=models.PROTECT)
    name = models.CharField(max_length=160, blank=True)
    company = models.CharField(max_length=160, blank=True)
    language = models.CharField(max_length=8, default="en")
    tags = models.JSONField(default=list)
    custom = models.JSONField(default=dict)
    state = models.CharField(
        max_length=8,
        default="active",
        choices=[("active", "Active"), ("archived", "Archived"), ("trash", "Trash")],
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)


class CustomField(models.Model):
    key = models.SlugField(unique=True, max_length=40)
    label = models.CharField(max_length=80)
    kind = models.CharField(
        max_length=12, choices=[("text", "Text"), ("number", "Number"), ("boolean", "Boolean")]
    )


class ImportBatch(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    request_key = models.UUIDField(unique=True)
    payload_digest = models.CharField(max_length=64)
    result = models.JSONField(default=dict)
    created_at = models.DateTimeField(auto_now_add=True)
