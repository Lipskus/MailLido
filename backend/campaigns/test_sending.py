"""Explicit saved-campaign test to a designated address through the durable outbox."""

import hashlib
import json

from django.conf import settings
from django.db import transaction
from django.shortcuts import get_object_or_404
from drf_spectacular.utils import extend_schema
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response

from accounts.models import Organization
from accounts.permissions import membership_for, require_workspace_admin
from accounts.security import audit, require_recent
from contacts.serializers import LANGUAGES
from contacts.services import save_contact
from conversations.models import DeliveryRequest
from mailboxes.access import require_mailbox
from mailboxes.settings_views import TestMessageResult

from .models import Campaign, SendIntent
from .services import prepare


class CampaignTest(serializers.Serializer):
    request_key = serializers.UUIDField()
    revision = serializers.IntegerField(min_value=1)
    recipient = serializers.EmailField()
    language = serializers.ChoiceField(choices=LANGUAGES)
    step = serializers.IntegerField(min_value=0, max_value=5, default=0)


@extend_schema(request=CampaignTest, responses={202: TestMessageResult})
@api_view(["POST"])
def send_test(request, campaign_id):
    require_workspace_admin(membership_for(request.user))
    require_recent(request)
    serializer = CampaignTest(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data
    data["recipient"] = data["recipient"].casefold()
    digest = hashlib.sha256(
        json.dumps(
            {"campaign": str(campaign_id), "kind": "campaign_test", **data},
            default=str,
            sort_keys=True,
        ).encode()
    ).hexdigest()
    with transaction.atomic():
        Organization.objects.select_for_update().get(pk=1)
        source = get_object_or_404(
            Campaign.objects.select_for_update(), pk=campaign_id, kind="campaign"
        )
        mailbox = require_mailbox(request.user, source.mailbox_id, write=True)
        if data["recipient"] not in {mailbox.email.casefold(), *settings.CORE_TEST_RECIPIENTS}:
            raise ValidationError(
                "Use the mailbox address or an operator-designated test recipient"
            )
        previous = DeliveryRequest.objects.filter(request_key=data["request_key"]).first()
        if previous:
            if previous.user_id != request.user.pk or previous.digest != digest:
                raise ValidationError("Test request key already used")
            return Response(
                {"intent_id": previous.intent_id, "state": previous.intent.state}, status=202
            )
        if source.state != "draft" or source.revision != data["revision"]:
            return Response({"error": {"code": "revision_conflict"}}, status=409)
        if data["step"] > len(source.steps):
            raise ValidationError("Unknown sequence step")
        variants = (
            source.variants if data["step"] == 0 else source.steps[data["step"] - 1]["variants"]
        )
        if data["language"] not in variants:
            raise ValidationError("Save this language variant before testing")
        contact, _ = save_contact(
            {"email": data["recipient"], "name": "MailLido test", "language": data["language"]}
        )
        variant = {
            **variants[data["language"]],
            "subject": "[TEST] " + variants[data["language"]]["subject"],
        }
        sample = Campaign.objects.create(
            name=("[TEST] " + source.name)[:160],
            mailbox=mailbox,
            created_by=request.user,
            purpose=source.purpose,
            tracking_enabled=source.tracking_enabled,
            language_mode="fixed",
            fixed_language=data["language"],
            variants={data["language"]: variant},
            window_start=0,
            window_end=24,
            daily_limit=source.daily_limit,
        )
        sample.audience.add(contact)
        prepare(sample.pk, request.user)
        intent = SendIntent.objects.get(campaign=sample)
        if intent.state != "queued":
            raise ValidationError("Test recipient is blocked or suppressed")
        sample.state = "running"
        sample.save(update_fields=["state"])
        DeliveryRequest.objects.create(
            request_key=data["request_key"], digest=digest, user=request.user, intent=intent
        )
        audit(request.user, "campaign.test_queued", intent.pk)
    return Response({"intent_id": intent.pk, "state": intent.state}, status=202)
