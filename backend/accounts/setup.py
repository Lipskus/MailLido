"""Read-only setup evidence; never infer public reachability from configuration."""

from datetime import timedelta

from django.conf import settings
from django.utils import timezone
from drf_spectacular.utils import extend_schema
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.response import Response

from campaigns.models import Campaign, DeliveryControl
from contacts.models import Contact
from mailboxes.access import visible_mailboxes
from recipient_control.models import SyncState

from .models import MFADevice, ServiceHeartbeat
from .permissions import membership_for, require_workspace_admin


class SetupOutput(serializers.Serializer):
    mfa_confirmed = serializers.BooleanField()
    verified_mailboxes = serializers.IntegerField()
    visible_mailboxes = serializers.IntegerField()
    has_contacts = serializers.BooleanField()
    has_campaigns = serializers.BooleanField()
    workers_current = serializers.BooleanField()
    recipient_initialized = serializers.BooleanField()
    recipient_paused = serializers.BooleanField()
    operator_sending_enabled = serializers.BooleanField()
    delivery_paused = serializers.BooleanField()
    external_acceptance_required = serializers.BooleanField()


@extend_schema(responses=SetupOutput)
@api_view(["GET"])
def checklist(request):
    require_workspace_admin(membership_for(request.user))
    now = timezone.now()
    mailboxes = visible_mailboxes(request.user).prefetch_related("connectiontest_set")
    verified = sum(
        box.active
        and {
            test.protocol
            for test in box.connectiontest_set.all()
            if test.configuration_version == box.configuration_version
            and test.status == "passed"
            and test.checked_at
            and test.checked_at >= now - timedelta(hours=24)
        }
        == {"smtp", "imap"}
        for box in mailboxes
    )
    recipient = SyncState.objects.filter(pk=1).first()
    control = DeliveryControl.objects.filter(pk=1).first()
    return Response(
        {
            "mfa_confirmed": MFADevice.objects.filter(user=request.user, confirmed=True).exists(),
            "verified_mailboxes": verified,
            "visible_mailboxes": len(mailboxes),
            "has_contacts": Contact.objects.filter(state="active").exists(),
            "has_campaigns": Campaign.objects.filter(
                mailbox__in=mailboxes, kind="campaign"
            ).exists(),
            "workers_current": set(
                ServiceHeartbeat.objects.filter(
                    checked_at__gte=now - timedelta(minutes=5)
                ).values_list("component", flat=True)
            )
            >= {"dispatch", "mailbox-sync", "recipient-sync"},
            "recipient_initialized": bool(recipient and recipient.generation),
            "recipient_paused": not recipient or recipient.paused,
            "operator_sending_enabled": settings.CORE_SENDING_ENABLED,
            "delivery_paused": bool(control and control.paused),
            "external_acceptance_required": True,
        }
    )
