import uuid

from django.conf import settings
from django.db import models


class RecipientIdentity(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(unique=True)


class Company(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=160)
    name_key = models.CharField(max_length=640, unique=True)
    website = models.URLField(blank=True)
    industry = models.CharField(max_length=160, blank=True)
    notes = models.TextField(blank=True)
    revision = models.PositiveIntegerField(default=1)
    updated_at = models.DateTimeField(auto_now=True)


class Contact(models.Model):
    identity = models.OneToOneField(RecipientIdentity, primary_key=True, on_delete=models.PROTECT)
    name = models.CharField(max_length=160, blank=True)
    company = models.CharField(max_length=160, blank=True)
    company_record = models.ForeignKey(Company, null=True, blank=True, on_delete=models.PROTECT)
    revision = models.PositiveIntegerField(default=1)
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
    revision = models.PositiveIntegerField(default=1)
    options = models.JSONField(default=list)
    key = models.SlugField(unique=True, max_length=40)
    label = models.CharField(max_length=80)
    kind = models.CharField(
        max_length=12,
        choices=[
            ("text", "Text"),
            ("number", "Number"),
            ("boolean", "Boolean"),
            ("choice", "Choice"),
        ],
    )


class ImportBatch(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    request_key = models.UUIDField(unique=True)
    payload_digest = models.CharField(max_length=64)
    result = models.JSONField(default=dict)
    created_at = models.DateTimeField(auto_now_add=True)


class ContactNote(models.Model):
    contact = models.ForeignKey(Contact, on_delete=models.CASCADE)
    author = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL)
    text = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)


class OutboundBlock(models.Model):
    identity = models.OneToOneField(RecipientIdentity, primary_key=True, on_delete=models.PROTECT)
    active = models.BooleanField(default=True)
    reason = models.CharField(max_length=32, default="manual")
    note = models.CharField(max_length=1000)
    updated_by = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL)
    updated_at = models.DateTimeField(auto_now=True)


class ImportSession(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    request_key = models.UUIDField(unique=True)
    payload_digest = models.CharField(max_length=64)
    duplicate_policy = models.CharField(max_length=8)
    rows = models.JSONField(default=list)
    total = models.PositiveIntegerField()
    cursor = models.PositiveIntegerField(default=0)
    state = models.CharField(max_length=10, default="pending")
    result = models.JSONField(default=dict)
    created_at = models.DateTimeField(auto_now_add=True)


class Segment(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=80, unique=True)
    tag = models.CharField(max_length=40, blank=True)
    language = models.CharField(max_length=8, blank=True)
    company = models.CharField(max_length=160, blank=True)
    manual = models.BooleanField(default=False)
    members = models.ManyToManyField(Contact, related_name="manual_groups", blank=True)
