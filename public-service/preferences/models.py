import uuid

from django.db import models


class ProtocolState(models.Model):
    id = models.PositiveSmallIntegerField(primary_key=True, default=1)
    generation = models.UUIDField(default=uuid.uuid4, editable=False)
    sequence = models.PositiveBigIntegerField(default=0)
    acknowledged = models.PositiveBigIntegerField(default=0)


class Preference(models.Model):
    handle = models.UUIDField(primary_key=True, editable=False)
    verifier = models.CharField(max_length=64)
    locale = models.CharField(max_length=8, default="en")
    expires_at = models.DateTimeField()
    opted_out = models.BooleanField(default=False)


class Event(models.Model):
    sequence = models.PositiveBigIntegerField(primary_key=True)
    handle = models.ForeignKey(Preference, on_delete=models.PROTECT, db_column="handle")
    created_at = models.DateTimeField(auto_now_add=True)


class TrackingCapability(models.Model):
    handle = models.UUIDField(primary_key=True)
    verifier = models.CharField(max_length=64)
    kind = models.CharField(max_length=5)
    capsule_digest = models.CharField(max_length=64, blank=True)
    expires_at = models.DateTimeField()
    observed_at = models.DateTimeField(null=True)
