import uuid

from django.db import models


class SyncState(models.Model):
    id = models.PositiveSmallIntegerField(primary_key=True, default=1)
    generation = models.UUIDField(null=True)
    cursor = models.PositiveBigIntegerField(default=0)
    paused = models.BooleanField(default=True)


class RecipientLink(models.Model):
    handle = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    recipient_key = models.UUIDField(db_index=True)
    token_ciphertext = models.TextField()
    locale = models.CharField(max_length=8, default="en")
    expires_at = models.DateTimeField()
    provisioned = models.BooleanField(default=False)


class Suppression(models.Model):
    recipient_key = models.UUIDField(unique=True)
    created_at = models.DateTimeField(auto_now_add=True)
    source = models.CharField(max_length=32, default="public_opt_out")
