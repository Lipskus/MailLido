"""Scoped mailbox configuration and multilingual sender settings."""

import json

from django.db import transaction
from django.shortcuts import get_object_or_404
from drf_spectacular.utils import extend_schema
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response

from accounts.models import Membership, Organization
from accounts.permissions import membership_for, require_workspace_admin
from accounts.security import audit, cipher, require_recent
from campaigns.models import Campaign, SenderSignature
from contacts.serializers import LANGUAGES

from .access import grant_access, require_mailbox
from .models import Mailbox, MailboxGrant
from .serializers import ConnectionSerializer


class EditableConnection(ConnectionSerializer):
    password = serializers.CharField(
        max_length=4096, trim_whitespace=False, write_only=True, required=False, allow_blank=True
    )


class SettingsInput(serializers.Serializer):
    configuration_version = serializers.IntegerField(min_value=1)
    name = serializers.CharField(max_length=160)
    email = serializers.EmailField()
    daily_limit = serializers.IntegerField(min_value=1, max_value=10000)
    smtp = EditableConnection()
    imap = EditableConnection()


class Signature(serializers.Serializer):
    language = serializers.ChoiceField(choices=LANGUAGES)
    display_name = serializers.CharField(max_length=160, allow_blank=True)
    text = serializers.CharField(max_length=10000, allow_blank=True, trim_whitespace=False)

    def validate_display_name(self, value):
        if "\r" in value or "\n" in value:
            raise ValidationError("Invalid sender name")
        return value


class SettingsOutput(SettingsInput):
    draft_usage = serializers.ListField(child=serializers.DictField())
    signatures = Signature(many=True)


def describe(mailbox):
    data = (
        json.loads(cipher().decrypt(mailbox.configuration_ciphertext.encode()))
        if mailbox.configuration_ciphertext
        else {}
    )
    return {
        "configuration_version": mailbox.configuration_version,
        "name": mailbox.name,
        "email": mailbox.email,
        "daily_limit": mailbox.daily_limit,
        **{
            p: {k: v for k, v in data.get(p, {}).items() if k != "password"}
            for p in ("smtp", "imap")
        },
        "draft_usage": [
            {
                "id": row.pk,
                "name": row.name,
                "languages": sorted(
                    set(row.variants).union(*(step["variants"] for step in row.steps))
                ),
            }
            for row in Campaign.objects.filter(mailbox=mailbox, kind="campaign", state="draft")
            .only("id", "name", "variants", "steps")
            .order_by("-created_at", "id")[:100]
        ],
        "signatures": list(mailbox.sendersignature_set.values("language", "display_name", "text")),
    }


@extend_schema(methods=["GET"], responses=SettingsOutput)
@extend_schema(methods=["PUT"], request=SettingsInput, responses=SettingsOutput)
@api_view(["GET", "PUT"])
def settings(request, mailbox_id):
    require_workspace_admin(membership_for(request.user))
    mailbox = require_mailbox(request.user, mailbox_id, write=True)
    if request.method == "PUT":
        serializer = SettingsInput(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        with transaction.atomic():
            mailbox = Mailbox.objects.select_for_update().get(pk=mailbox.pk)
            if mailbox.configuration_version != data["configuration_version"]:
                return Response({"error": {"code": "configuration_changed"}}, status=409)
            old = (
                json.loads(cipher().decrypt(mailbox.configuration_ciphertext.encode()))
                if mailbox.configuration_ciphertext
                else {}
            )
            for protocol in ("smtp", "imap"):
                if not data[protocol].get("password"):
                    previous = old.get(protocol, {})
                    if any(
                        data[protocol][k] != previous.get(k)
                        for k in ("host", "port", "tls", "username")
                    ) or not previous.get("password"):
                        raise ValidationError("Enter a password when changing connection identity")
                    data[protocol]["password"] = previous["password"]
            config = {k: data[k] for k in ("name", "email", "smtp", "imap")}
            mailbox.name = data["name"]
            mailbox.email = data["email"]
            mailbox.daily_limit = data["daily_limit"]
            mailbox.configuration_ciphertext = (
                cipher().encrypt(json.dumps(config).encode()).decode()
            )
            mailbox.configuration_version += 1
            mailbox.active = False
            mailbox.save()
            audit(request.user, "mailbox.configuration_changed", mailbox.pk)
    return Response(describe(mailbox))


@extend_schema(request=Signature(many=True), responses=Signature(many=True))
@api_view(["PUT"])
def signatures(request, mailbox_id):
    require_workspace_admin(membership_for(request.user))
    mailbox = require_mailbox(request.user, mailbox_id, write=True)
    serializer = Signature(data=request.data, many=True)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data
    if len(data) > len(LANGUAGES) or len({v["language"] for v in data}) != len(data):
        raise ValidationError("Duplicate or too many language signatures")
    with transaction.atomic():
        Mailbox.objects.select_for_update().get(pk=mailbox.pk)
        SenderSignature.objects.filter(mailbox=mailbox).delete()
        SenderSignature.objects.bulk_create(
            [SenderSignature(mailbox=mailbox, **item) for item in data]
        )
        audit(request.user, "mailbox.signatures_changed", mailbox.pk)
    return Response(data)


class GrantInput(serializers.Serializer):
    member_id = serializers.IntegerField(min_value=1)
    access = serializers.ChoiceField(choices=["none", "read", "send"])


class GrantOutput(serializers.Serializer):
    member_id = serializers.IntegerField()
    username = serializers.CharField()
    role = serializers.CharField()
    access = serializers.CharField()


@extend_schema(methods=["GET"], responses=GrantOutput(many=True))
@extend_schema(methods=["POST"], request=GrantInput, responses=GrantOutput(many=True))
@api_view(["GET", "POST"])
def grants(request, mailbox_id):
    actor = membership_for(request.user)
    require_workspace_admin(actor)
    mailbox = require_mailbox(request.user, mailbox_id, write=True)
    if request.method == "POST":
        require_recent(request)
        serializer = GrantInput(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        with transaction.atomic():
            Organization.objects.select_for_update().get(pk=actor.organization_id)
            target = get_object_or_404(
                Membership, pk=data["member_id"], organization=actor.organization, active=True
            )
            if target.role == "viewer" and data["access"] == "send":
                raise ValidationError("Viewer cannot send")
            if data["access"] == "none":
                MailboxGrant.objects.filter(mailbox=mailbox, user=target.user).delete()
                audit(request.user, "mailbox.access_revoked", mailbox.pk)
            else:
                grant_access(request.user, mailbox, target.user, can_send=data["access"] == "send")
            admins = Membership.objects.filter(
                organization=actor.organization, active=True, role__in=["owner", "admin"]
            ).values_list("user_id", flat=True)
            if not MailboxGrant.objects.filter(
                mailbox=mailbox, user_id__in=admins, can_send=True
            ).exists():
                raise ValidationError(
                    "Keep at least one active mailbox administrator with send access"
                )
    permissions = {
        g.user_id: "send" if g.can_send else "read"
        for g in MailboxGrant.objects.filter(mailbox=mailbox)
    }
    return Response(
        [
            {
                "member_id": m.pk,
                "username": m.user.username,
                "role": m.role,
                "access": permissions.get(m.user_id, "none"),
            }
            for m in Membership.objects.filter(
                organization=actor.organization, active=True
            ).select_related("user")
        ]
    )


class TestMessage(serializers.Serializer):
    request_key = serializers.UUIDField()
    recipient = serializers.EmailField()
    language = serializers.ChoiceField(choices=LANGUAGES, default="en")


class TestMessageResult(serializers.Serializer):
    intent_id = serializers.UUIDField()
    state = serializers.CharField()


@extend_schema(request=TestMessage, responses=TestMessageResult)
@api_view(["POST"])
def test_message(request, mailbox_id):
    from django.conf import settings

    from conversations.sending import queue_correspondence

    require_workspace_admin(membership_for(request.user))
    require_recent(request)
    mailbox = require_mailbox(request.user, mailbox_id, write=True)
    serializer = TestMessage(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data
    allowed = {mailbox.email.casefold(), *settings.CORE_TEST_RECIPIENTS}
    if data["recipient"].casefold() not in allowed:
        raise ValidationError(
            "Choose the mailbox's own address or an operator-designated test recipient"
        )
    intent = queue_correspondence(
        request.user,
        {
            **data,
            "recipient": data["recipient"].casefold(),
            "mailbox_id": mailbox.pk,
            "subject": "MailLido connection test",
            "text": "This is a MailLido test message requested by your mailbox administrator. Reply to verify inbound synchronization.",
        },
    )
    audit(request.user, "mailbox.test_message_queued", intent.pk)
    return Response({"intent_id": intent.pk, "state": intent.state}, status=202)
