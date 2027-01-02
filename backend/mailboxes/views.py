import json
from datetime import timedelta

from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone
from drf_spectacular.utils import extend_schema, inline_serializer
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.response import Response

from accounts.permissions import membership_for, require_workspace_admin
from accounts.security import audit, cipher

from .access import grant_access, require_mailbox, visible_mailboxes
from .models import ConnectionTest, Mailbox
from .serializers import ConfigurationSerializer, MailboxSerializer
from .transports import TransportFailure, check


def describe(mailbox):
    return {
        "id": mailbox.pk,
        "name": mailbox.name,
        "email": mailbox.email,
        "active": mailbox.active,
        "signing_expires": mailbox.signing_expires,
        "signing_status": mailbox.signing_status,
        "configuration_version": mailbox.configuration_version,
        "sync": list(mailbox.synccursor_set.values("folder", "status", "checked_at")),
        "tests": list(
            mailbox.connectiontest_set.filter(
                configuration_version=mailbox.configuration_version
            ).values("protocol", "status", "code", "checked_at")
        ),
    }


def run_check(protocol, config):
    try:
        return check(protocol, config)
    except TransportFailure as exc:
        return {"status": "failed", "code": exc.code}


@extend_schema(methods=["GET"], responses=MailboxSerializer(many=True))
@extend_schema(
    methods=["POST"], request=ConfigurationSerializer, responses={201: MailboxSerializer}
)
@api_view(["GET", "POST"])
def collection(request):
    if request.method == "GET":
        return Response([describe(m) for m in visible_mailboxes(request.user)])
    member = membership_for(request.user)
    require_workspace_admin(member)
    serializer = ConfigurationSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data
    with transaction.atomic():
        mailbox = Mailbox.objects.create(
            organization=member.organization,
            name=data["name"],
            email=data["email"],
            configuration_ciphertext=cipher().encrypt(json.dumps(data).encode()).decode(),
        )
        grant_access(request.user, mailbox, request.user, can_send=True)
        audit(request.user, "mailbox.created", mailbox.pk)
    return Response(describe(mailbox), status=201)


@extend_schema(request=ConfigurationSerializer, responses=MailboxSerializer)
@api_view(["PUT"])
def update(request, mailbox_id):
    require_workspace_admin(membership_for(request.user))
    require_mailbox(request.user, mailbox_id, write=True)
    serializer = ConfigurationSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data
    with transaction.atomic():
        mailbox = get_object_or_404(Mailbox.objects.select_for_update(), pk=mailbox_id)
        mailbox.name = data["name"]
        mailbox.email = data["email"]
        mailbox.configuration_ciphertext = cipher().encrypt(json.dumps(data).encode()).decode()
        mailbox.configuration_version += 1
        mailbox.active = False
        mailbox.save()
        audit(request.user, "mailbox.configuration_changed", mailbox.pk)
    return Response(describe(mailbox))


@extend_schema(
    request=ConfigurationSerializer,
    responses=inline_serializer(
        "ConnectionResult", {"status": serializers.CharField(), "code": serializers.CharField()}
    ),
)
@api_view(["POST"])
def draft_test(request, protocol):
    require_workspace_admin(membership_for(request.user))
    if protocol not in {"smtp", "imap"}:
        return Response(status=404)
    serializer = ConfigurationSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    return Response(run_check(protocol, serializer.validated_data[protocol]))


@extend_schema(request=None, responses=MailboxSerializer)
@api_view(["POST"])
def saved_test(request, mailbox_id, protocol):
    return record_test(request, mailbox_id, protocol, automatic=True)


def record_test(request, mailbox_id, protocol, *, automatic):
    require_workspace_admin(membership_for(request.user))
    mailbox = require_mailbox(request.user, mailbox_id, write=True)
    if protocol not in {"smtp", "imap"}:
        return Response(status=404)
    revision = mailbox.configuration_version
    config = json.loads(cipher().decrypt(mailbox.configuration_ciphertext.encode()))
    result = run_check(protocol, config[protocol])
    with transaction.atomic():
        mailbox = Mailbox.objects.select_for_update().get(pk=mailbox.pk)
        require_workspace_admin(membership_for(request.user))
        require_mailbox(request.user, mailbox_id, write=True)
        if mailbox.configuration_version != revision:
            return Response({"error": {"code": "configuration_changed"}}, status=409)
        ConnectionTest.objects.update_or_create(
            mailbox=mailbox,
            protocol=protocol,
            configuration_version=revision,
            defaults={**result, "checked_at": timezone.now()},
        )
        mailbox.active = (
            (
                mailbox.connectiontest_set.filter(
                    configuration_version=revision,
                    status="passed",
                    checked_at__gte=timezone.now() - timedelta(hours=24),
                ).count()
                == 2
            )
            if automatic
            else mailbox.active and result["status"] == "passed"
        )
        mailbox.save(update_fields=["active"])
        audit(request.user, "mailbox.connection_tested", mailbox.pk)
    return Response(describe(mailbox))
