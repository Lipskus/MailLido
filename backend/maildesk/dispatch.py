"""Mailbox-scoped views. Estimates are lower bounds, never delivery promises."""

from datetime import datetime, time, timedelta
from zoneinfo import ZoneInfo

from django.db import transaction
from django.db.models import Count, Q
from django.db.models.functions import Coalesce
from django.shortcuts import get_object_or_404
from django.utils import timezone
from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import extend_schema
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response

from accounts.permissions import lock_writer, membership_for
from accounts.security import audit
from campaigns.models import Campaign, RecipientEvent, SendIntent
from campaigns.operations import state
from campaigns.review import earliest_slot
from campaigns.services import mailbox_usage
from contacts.models import Contact
from conversations.models import SyncCursor
from mailboxes.access import require_mailbox, visible_mailboxes

from .models import Batch
from .wizard import wizard

PROBLEMS = ("unknown", "failed", "blocked", "bounced", "rejected")


def uid(value):
    return serializers.UUIDField().run_validation(value)


def stats(campaign, now):
    intents = campaign.sendintent_set
    counts = intents.aggregate(
        started=Count("contact", distinct=True, filter=Q(sendattempt__isnull=False)),
        accepted=Count("contact", distinct=True, filter=Q(sendattempt__state="accepted")),
        waiting=Count("contact", distinct=True, filter=Q(state="queued")),
        issues=Count("contact", distinct=True, filter=Q(state__in=PROBLEMS)),
    )
    replies = RecipientEvent.objects.filter(intent__campaign=campaign, kind="replied")
    cursor = SyncCursor.objects.filter(mailbox=campaign.mailbox, folder="INBOX").first()
    return {
        "id": campaign.pk,
        "name": campaign.name,
        "owner": campaign.created_by.username,
        "revision": campaign.revision,
        "state": campaign.state,
        "box": campaign.mailbox.email,
        "box_id": campaign.mailbox_id,
        "active": campaign.mailbox.active,
        "sync": cursor.status if cursor else "",
        "checked": cursor.checked_at if cursor else None,
        "total": campaign.audience.count(),
        "replies": replies.values("intent__contact").distinct().count(),
        "zone": campaign.timezone,
        "start": campaign.window_start,
        "end": campaign.window_end,
        "limit": min(campaign.daily_limit, campaign.mailbox.daily_limit),
        "used": mailbox_usage(campaign.mailbox, now),
        "next": earliest_slot(campaign, now),
        **counts,
    }


def recipients(campaign):
    people = {}
    for c in campaign.audience.select_related("identity").order_by("name", "pk"):
        people[c.pk] = {
            "id": c.pk,
            "name": c.name,
            "email": c.identity.email,
            "company": c.company,
            "language": c.language,
            "state": "draft",
            "step": 0,
            "last": None,
            "accepted": False,
            "issues": False,
            "queued": False,
            "pending_since": None,
        }
    for i in campaign.sendintent_set.select_related("sendattempt").order_by("step"):
        person = people.get(i.contact_id)
        if not person:
            continue
        attempt = getattr(i, "sendattempt", None)
        if attempt:
            person["accepted"] |= attempt.state == "accepted"
            if not person["last"] or attempt.started_at > person["last"]:
                person["last"] = attempt.started_at
        person["issues"] |= i.state in PROBLEMS
        if i.state == "queued" and not person["queued"]:
            person["queued"] = True
            person["pending_since"] = i.created_at
        if person["state"] in PROBLEMS or person["state"] == "queued":
            continue
        person.update(state=i.state, step=i.step + 1, language=i.language, email=i.recipient)
    replies = RecipientEvent.objects.filter(intent__campaign=campaign, kind="replied")
    for pk in replies.values_list("intent__contact_id", flat=True):
        if pk in people:
            people[pk]["state"] = "replied"
    return list(people.values())


def record(i, admin, detail=False):
    a = getattr(i, "sendattempt", None)
    review = getattr(a, "attemptreview", None)
    result = {
        "id": i.pk,
        "campaign": i.campaign.name,
        "campaign_id": i.campaign_id,
        "box": i.sender or i.campaign.mailbox.email,
        "recipient": i.recipient,
        "step": i.step + 1,
        "state": i.state,
        "created": i.created_at,
        "attempt": a.pk if a else None,
        "started": a.started_at if a else None,
        "finished": a.finished_at if a else None,
        "code": a.code if a else "",
        "reviewed": bool(review),
    }
    if detail:
        result.update(
            subject=i.subject,
            text=i.text,
            message_id=i.message_id,
            evidence=review.note if review and admin else "",
        )
    return result


def queue(request, campaigns, offset, now):
    params = request.query_params
    admin = membership_for(request.user).role in {"admin", "owner"}
    query = SendIntent.objects.filter(campaign__in=campaigns).select_related(
        "campaign__mailbox", "sendattempt__attemptreview"
    )
    if params.get("intent"):
        item = get_object_or_404(query, pk=uid(params["intent"]))
        return {"item": record(item, admin, True)}
    summary = None
    if params.get("campaign"):
        campaign = get_object_or_404(campaigns, pk=uid(params["campaign"]))
        summary = stats(campaign, now)
        query = query.filter(campaign=campaign)
    if term := params.get("q", "").strip()[:160]:
        query = query.filter(
            Q(recipient__icontains=term)
            | Q(sender__icontains=term)
            | Q(campaign__name__icontains=term)
        )
    query = query.annotate(moment=Coalesce("sendattempt__started_at", "created_at"))
    if params.get("day"):
        day = serializers.DateField().run_validation(params["day"])
        start = datetime.combine(day, time.min, tzinfo=ZoneInfo("Europe/Warsaw"))
        query = query.filter(moment__gte=start, moment__lt=start + timedelta(days=1))
    totals = query.aggregate(
        waiting=Count("pk", filter=Q(state="queued")),
        accepted=Count("pk", filter=Q(state="accepted")),
        issues=Count("pk", filter=Q(state__in=PROBLEMS)),
    )
    status = params.get("state")
    if status == "issues":
        query = query.filter(state__in=PROBLEMS)
    elif status:
        query = query.filter(state=status)
    page = query.order_by("-moment", "id")[offset : offset + 10]
    return {
        "count": query.count(),
        "results": [record(i, admin) for i in page],
        "summary": summary,
        "totals": totals,
        "choices": list(campaigns.values("id", "name").order_by("name")),
        "control": state(),
    }


class Selection(serializers.Serializer):
    campaign = serializers.UUIDField()
    revision = serializers.IntegerField(min_value=1)
    action = serializers.ChoiceField(choices=["batch", "exclude"])
    ids = serializers.ListField(child=serializers.UUIDField(), min_length=1, max_length=200)


@transaction.atomic
def change(request):
    form = Selection(data=request.data)
    form.is_valid(raise_exception=True)
    data = form.validated_data
    lock_writer(membership_for(request.user))
    source = get_object_or_404(
        Campaign.objects.select_for_update(), pk=data["campaign"], kind="campaign"
    )
    require_mailbox(request.user, source.mailbox_id, write=True)
    if data["revision"] != source.revision:
        return Response({"error": "revision_conflict"}, status=409)
    ids = set(data["ids"])
    if data["action"] == "exclude":
        if source.state != "draft" or source.sendintent_set.exists():
            raise ValidationError("Only unprepared drafts can change")
        if source.audience.filter(pk__in=ids).count() != len(ids):
            raise ValidationError("Selection changed")
        if source.audience.count() <= len(ids):
            raise ValidationError("Keep at least one recipient")
        source.audience.remove(*ids)
        source.revision += 1
        source.save(update_fields=["revision"])
        audit(request.user, "campaign.audience_reduced", source.pk)
        return Response({"id": source.pk})
    if source.state not in {"running", "paused", "completed", "prepared"}:
        raise ValidationError("Use a prepared campaign")
    if source.audience.filter(pk__in=ids).exists():
        raise ValidationError("Already in campaign")
    if source.batches.filter(draft__audience__in=ids).exists():
        raise ValidationError("Already in batch")
    people = list(Contact.objects.filter(pk__in=ids, state="active"))
    if len(people) != len(ids):
        raise ValidationError("Unavailable contacts")
    draft = Campaign.objects.get(pk=source.pk)
    draft.pk = None
    draft._state.adding = True
    draft.name = source.name[:132] + f" · partia +{len(ids)}"
    draft.created_by = request.user
    draft.state = "draft"
    draft.revision = 1
    draft.save(force_insert=True)
    draft.audience.set(people)
    Batch.objects.create(draft=draft, source=source, source_revision=source.revision)
    audit(request.user, "campaign.batch_created", draft.pk)
    return Response({"id": draft.pk})


@extend_schema(methods=["GET"], operation_id="dispatch_read", responses=OpenApiTypes.OBJECT)
@extend_schema(
    methods=["POST"],
    operation_id="dispatch_write",
    request=OpenApiTypes.OBJECT,
    responses=OpenApiTypes.OBJECT,
)
@api_view(["GET", "POST"])
def dispatch(request):
    if request.query_params.get("wizard"):
        return wizard(request)
    if request.method == "POST":
        return change(request)
    params = request.query_params
    now = timezone.now()
    boxes = visible_mailboxes(request.user)
    campaigns = Campaign.objects.filter(mailbox__in=boxes, kind="campaign").select_related(
        "created_by", "mailbox"
    )
    offset = serializers.IntegerField(min_value=0, max_value=1000000).run_validation(
        params.get("offset", 0)
    )
    if params.get("queue"):
        return Response(queue(request, campaigns, offset, now))
    if params.get("campaign"):
        c = get_object_or_404(campaigns, pk=uid(params["campaign"]))
        batches = campaigns.filter(origin__source=c).order_by("-created_at")
        return Response(
            {
                "campaign": stats(c, now),
                "people": recipients(c),
                "batches": [stats(b, now) for b in batches],
                "control": state(),
            }
        )
    if owner := params.get("owner"):
        campaigns = campaigns.filter(created_by__username=owner)
    if box := params.get("box"):
        campaigns = campaigns.filter(mailbox_id=uid(box))
    if status := params.get("state"):
        campaigns = campaigns.filter(state=status)
    if term := params.get("q", "").strip():
        campaigns = campaigns.filter(name__icontains=term[:160])
    page = campaigns.order_by("-created_at", "-pk")[offset : offset + 11]
    owners = Campaign.objects.filter(mailbox__in=boxes, kind="campaign")
    return Response(
        {
            "count": campaigns.count(),
            "results": [stats(c, now) for c in page],
            "owners": sorted(set(owners.values_list("created_by__username", flat=True))),
            "control": state(),
        }
    )
