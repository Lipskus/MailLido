from datetime import timedelta

from django.db import transaction
from django.utils import timezone
from drf_spectacular.utils import extend_schema
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.response import Response

from accounts.permissions import membership_for, require_workspace_admin
from accounts.security import audit
from mailboxes.access import require_mailbox
from mailboxes.models import Mailbox
from mailboxes.serializers import MailboxSerializer
from mailboxes.views import describe, record_test


class Activation(serializers.Serializer):
    configuration_version = serializers.IntegerField(min_value=1)
    active = serializers.BooleanField()


@extend_schema(request=None, responses=MailboxSerializer)
@api_view(["POST"])
def test_connection(request, mailbox_id, protocol):
    return record_test(request, mailbox_id, protocol, automatic=False)


@extend_schema(request=Activation, responses=MailboxSerializer)
@api_view(["POST"])
@transaction.atomic
def activation(request, mailbox_id):
    require_workspace_admin(membership_for(request.user))
    require_mailbox(request.user, mailbox_id, write=True)
    data = Activation(data=request.data)
    data.is_valid(raise_exception=True)
    mailbox = Mailbox.objects.select_for_update().get(pk=mailbox_id)
    revision = data.validated_data["configuration_version"]
    if revision != mailbox.configuration_version:
        return Response({"error": {"code": "configuration_changed"}}, status=409)
    active = data.validated_data["active"]
    if active:
        now = timezone.now()
        passed = set(
            mailbox.connectiontest_set.filter(
                configuration_version=revision,
                status="passed",
                checked_at__range=(now - timedelta(hours=24), now),
            ).values_list("protocol", flat=True)
        )
        missing = sorted({"smtp", "imap"} - passed)
        if missing:
            return Response(
                {"error": {"code": "retest_required", "protocols": missing}}, status=409
            )
    if active != mailbox.active:
        mailbox.active = active
        mailbox.save(update_fields=["active"])
        audit(request.user, "mailbox.activated" if active else "mailbox.deactivated", mailbox.pk)
    return Response(describe(mailbox))
