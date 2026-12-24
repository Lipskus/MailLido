from django.db import transaction
from django.db.models import Count
from django.shortcuts import get_object_or_404
from drf_spectacular.utils import OpenApiParameter, extend_schema, inline_serializer
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response

from accounts.security import audit
from contacts.models import Contact
from mailboxes.access import require_mailbox, visible_mailboxes

from .models import Campaign, SenderSignature
from .serializers import CampaignInput, CampaignOutput, CampaignPage
from .services import content, prepare


def describe(campaign):
    return {
        "id": campaign.pk,
        "name": campaign.name,
        "mailbox_name": campaign.mailbox.name,
        "languages": sorted(campaign.variants),
        "creator": campaign.created_by.get_username(),
        "purpose": campaign.purpose,
        "state": campaign.state,
        "audience_count": campaign.audience.count(),
        "statuses": {
            row["state"]: row["total"]
            for row in campaign.sendintent_set.values("state").annotate(total=Count("pk"))
        },
    }


@extend_schema(
    methods=["GET"],
    responses=CampaignPage,
    parameters=[
        OpenApiParameter("mailbox", str),
        OpenApiParameter("language", str),
        OpenApiParameter("creator", str),
    ],
)
@extend_schema(methods=["POST"], request=CampaignInput, responses={201: CampaignOutput})
@api_view(["GET", "POST"])
def collection(request):
    if request.method == "GET":
        query = Campaign.objects.filter(
            mailbox__in=visible_mailboxes(request.user), kind="campaign"
        ).order_by("-created_at", "-id")
        try:
            offset = int(request.query_params.get("offset", "0"))
            if not 0 <= offset <= 1000000:
                raise ValueError
        except ValueError:
            raise ValidationError("Invalid page offset") from None
        query = query.select_related("mailbox", "created_by")
        if mailbox := request.query_params.get("mailbox"):
            query = query.filter(mailbox_id=serializers.UUIDField().run_validation(mailbox))
        if language := request.query_params.get("language"):
            query = query.filter(variants__has_key=language)
        if creator := request.query_params.get("creator"):
            query = query.filter(created_by__username__icontains=creator[:150])
        if state := request.query_params.get("state", "").strip():
            query = query.filter(state=state)
        if search := request.query_params.get("q", "").strip():
            query = query.filter(name__icontains=search[:160])
        return Response(
            {"count": query.count(), "results": [describe(c) for c in query[offset : offset + 100]]}
        )
    serializer = CampaignInput(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = dict(serializer.validated_data)
    mailbox = require_mailbox(request.user, data.pop("mailbox_id"), write=True)
    ids = data.pop("contact_ids")
    contacts = list(Contact.objects.filter(pk__in=ids, state="active"))
    if len(contacts) != len(ids):
        raise ValidationError("Audience includes unavailable contacts")
    with transaction.atomic():
        campaign = Campaign.objects.create(mailbox=mailbox, created_by=request.user, **data)
        campaign.audience.set(contacts)
        audit(request.user, "campaign.created", campaign.pk)
    return Response(describe(campaign), status=201)


@extend_schema(
    request=None,
    responses=inline_serializer(
        "CampaignPreview", {"messages": serializers.ListField(child=serializers.DictField())}
    ),
)
@api_view(["GET"])
def preview(request, campaign_id):
    campaign = get_object_or_404(Campaign, pk=campaign_id)
    require_mailbox(request.user, campaign.mailbox_id)
    if campaign.state != "draft" and campaign.sendintent_set.exists():
        return Response(
            {
                "messages": [
                    {
                        "step": item.step,
                        "delay_days": item.delay_days,
                        "recipient": item.recipient,
                        "language": item.language,
                        "subject": item.subject,
                        "text": item.text,
                        "html": item.html,
                        "sender_name": item.sender_name,
                        "unsubscribe_required": bool(item.unsubscribe_url),
                        "prepared": True,
                        "state": item.state,
                        "created_at": item.created_at,
                        "thread_id": item.conversation_thread_id
                        if item.conversation_thread_id
                        and item.conversation_thread.mailbox_id == campaign.mailbox_id
                        else None,
                        "attempt": {
                            "state": item.sendattempt.state,
                            "started_at": item.sendattempt.started_at,
                            "finished_at": item.sendattempt.finished_at,
                        }
                        if hasattr(item, "sendattempt")
                        else None,
                        "events": [
                            {"kind": e.kind, "at": e.created_at}
                            for e in sorted(
                                item.recipientevent_set.all(), key=lambda row: row.created_at
                            )
                        ],
                    }
                    for item in campaign.sendintent_set.select_related(
                        "sendattempt", "conversation_thread"
                    )
                    .prefetch_related("recipientevent_set")
                    .order_by("recipient", "step")
                ]
            }
        )
    signatures = {s.language: s for s in SenderSignature.objects.filter(mailbox=campaign.mailbox)}
    messages = []
    for contact in campaign.audience.select_related("identity"):
        messages.append(
            {
                "step": 0,
                "recipient": contact.identity.email,
                **content(campaign, contact, signatures=signatures),
                "unsubscribe_required": campaign.purpose == "marketing",
            }
        )
        for index, step in enumerate(campaign.steps, start=1):
            messages.append(
                {
                    "step": index,
                    "delay_days": step["delay_days"],
                    "recipient": contact.identity.email,
                    **content(campaign, contact, step["variants"], signatures=signatures),
                    "unsubscribe_required": campaign.purpose == "marketing",
                }
            )
    return Response({"messages": messages})


@extend_schema(operation_id="campaign_transition", request=None, responses=CampaignOutput)
@api_view(["POST"])
def transition(request, campaign_id, action):
    campaign = get_object_or_404(Campaign, pk=campaign_id)
    require_mailbox(request.user, campaign.mailbox_id, write=True)
    if action == "prepare":
        prepare(campaign.pk, request.user)
    else:
        with transaction.atomic():
            campaign = Campaign.objects.select_for_update().get(pk=campaign.pk)
            transitions = {
                "start": ({"prepared"}, "running"),
                "pause": ({"running"}, "paused"),
                "resume": ({"paused"}, "running"),
                "cancel": ({"draft", "prepared", "paused", "running"}, "cancelled"),
            }
            if action not in transitions:
                return Response(status=404)
            sources, target = transitions[action]
            if campaign.state not in sources:
                raise ValidationError("Invalid campaign transition")
            campaign.state = target
            campaign.save(update_fields=["state"])
            if target == "cancelled":
                campaign.sendintent_set.filter(state="queued").update(state="cancelled")
            audit(request.user, "campaign." + action, campaign.pk)
    campaign.refresh_from_db()
    return Response(describe(campaign))


class CampaignDraft(CampaignInput):
    revision = serializers.IntegerField(min_value=1)


class CampaignDraftOutput(CampaignDraft):
    id = serializers.UUIDField()
    state = serializers.CharField()


@extend_schema(methods=["GET"], responses=CampaignDraftOutput)
@extend_schema(methods=["PUT"], request=CampaignDraft, responses=CampaignDraftOutput)
@api_view(["GET", "PUT"])
def draft(request, campaign_id):
    item = get_object_or_404(Campaign, pk=campaign_id, kind="campaign")
    require_mailbox(request.user, item.mailbox_id, write=request.method == "PUT")
    if request.method == "PUT":
        serializer = CampaignDraft(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = dict(serializer.validated_data)
        with transaction.atomic():
            item = Campaign.objects.select_for_update().get(pk=item.pk)
            require_mailbox(request.user, item.mailbox_id, write=True)
            if item.state != "draft" or data.pop("revision") != item.revision:
                return Response({"error": {"code": "draft_changed_or_prepared"}}, status=409)
            mailbox = require_mailbox(request.user, data.pop("mailbox_id"), write=True)
            ids = data.pop("contact_ids")
            contacts = list(Contact.objects.filter(pk__in=ids, state="active"))
            if len(contacts) != len(ids):
                raise ValidationError("Audience changed")
            for key, value in data.items():
                setattr(item, key, value)
            item.mailbox = mailbox
            item.revision += 1
            item.save()
            item.audience.set(contacts)
            audit(request.user, "campaign.draft_updated", item.pk)
    return Response(
        {
            **{
                key: getattr(item, key)
                for key in [
                    "id",
                    "name",
                    "purpose",
                    "tracking_enabled",
                    "mailbox_id",
                    "language_mode",
                    "fixed_language",
                    "fallback_language",
                    "variants",
                    "steps",
                    "timezone",
                    "window_start",
                    "window_end",
                    "daily_limit",
                    "revision",
                    "state",
                ]
            },
            "contact_ids": list(item.audience.values_list("pk", flat=True)),
        }
    )
