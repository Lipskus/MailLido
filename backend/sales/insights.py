"""Opt-in sales proposals and scoped reporting for the CRM."""

import uuid
from datetime import datetime, time, timedelta
from datetime import timezone as tz

from django.db import transaction
from django.db.models import Count, Q
from django.db.models.functions import TruncDate
from django.shortcuts import get_object_or_404
from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import extend_schema
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response

from accounts.permissions import (
    can_export,
    lock_writer,
    membership_for,
    require_export,
    require_workspace_admin,
)
from accounts.security import audit
from campaigns.models import Campaign, RecipientEvent, SendAttempt, TrackingLink

from .models import Activity, Opportunity, Task
from .reports import report_access
from .views import STAGES, digest, owner


# Append-only events. A rule revision is the id of its most recent definition.
# Serialize commands with the same workspace lock as opportunity and task edits.
class Command(serializers.Serializer):
    action = serializers.ChoiceField(
        choices=["save", "toggle", "test", "scan", "approve", "reject"]
    )
    revision = serializers.IntegerField(min_value=1, required=False)
    decision = serializers.IntegerField(min_value=1, required=False)
    deal = serializers.UUIDField(required=False)
    reason = serializers.CharField(max_length=400, required=False)


class Definition(serializers.Serializer):
    title = serializers.CharField(max_length=100)
    stage = serializers.ChoiceField(choices=STAGES)
    task = serializers.CharField(max_length=160)
    delay = serializers.IntegerField(min_value=0, max_value=90)
    limit = serializers.IntegerField(min_value=1, max_value=100)


def ledger(member):
    return Activity.objects.filter(
        action__startswith="rule.", changes__workspace=member.organization_id
    )


def record(member, action, **data):
    row = Activity.objects.create(
        actor=member.user,
        action="rule." + action,
        changes={"workspace": member.organization_id, **data},
    )
    audit(member.user, row.action, row.pk)
    return row


def snapshot(member):
    rules, decisions = {}, {}
    for event in ledger(member).select_related("actor").order_by("pk"):
        data = event.changes
        if event.action == "rule.saved":
            rules[data["key"]] = {
                **data,
                "revision": event.pk,
                "author": event.actor.username if event.actor else "—",
            }
        elif event.action == "rule.proposed":
            decisions[event.pk] = {**data, "id": event.pk, "state": "pending"}
        elif event.action == "rule.resolved":
            decisions[data["decision"]].update(
                data,
                resolved_at=event.created_at,
                actor=event.actor.username if event.actor else "—",
            )
    return rules, decisions


def preview(rule, deal):
    if deal.stage != rule["stage"] or deal.contact.state != "active":
        return "changed"
    if Task.objects.filter(
        opportunity=deal, completed_at=None, thread=None, title__iexact=rule["task"]
    ).exists():
        return "duplicate"
    return "ready"


def scan(member, rules, decisions):
    seen = {(d["key"], d["event"]) for d in decisions.values()}
    count = 0
    for rule in rules.values():
        if not rule["enabled"]:
            continue
        remaining = rule["limit"]
        events = (
            Activity.objects.filter(
                pk__gt=rule["revision"],
                opportunity__isnull=False,
            )
            .filter(
                Q(action="opportunity.created", changes__stage=rule["stage"])
                | Q(action="opportunity.updated", changes__stage__after=rule["stage"])
            )
            .select_related("opportunity__contact", "opportunity__owner")
            .order_by("pk")
        )
        for event in events.iterator():
            if (rule["key"], event.pk) in seen:
                continue
            deal = event.opportunity
            proposal = record(
                member,
                "proposed",
                key=rule["key"],
                revision=rule["revision"],
                version=rule["version"],
                title=rule["title"],
                stage=rule["stage"],
                task=rule["task"],
                event=event.pk,
                at=event.created_at.isoformat(),
                due=(event.created_at + timedelta(days=rule["delay"])).isoformat(),
                deal=str(deal.pk),
                name=deal.title,
                owner=deal.owner.username,
                owner_id=deal.owner_id,
                deal_revision=deal.revision,
            )
            state = preview(rule, deal)
            if state != "ready":
                record(member, "resolved", decision=proposal.pk, state=state)
            count += 1
            remaining -= 1
            if not remaining:
                break
    return Response({"count": count})


def resolve(member, rules, decisions, data):
    d = decisions.get(data.get("decision"))
    if not d:
        raise ValidationError("Missing decision")
    if d["state"] != "pending":
        return Response({"state": d["state"]}, status=409)
    rule = rules[d["key"]]
    state = "rejected"
    if data["action"] == "reject":
        if not data.get("reason"):
            raise ValidationError("Reason required")
    else:
        if not rule["enabled"] or rule["revision"] != d["revision"]:
            return Response({"state": "stale"}, status=409)
        deal = get_object_or_404(Opportunity.objects.select_for_update(), pk=d["deal"])
        state = preview(rule, deal) if deal.revision == d["deal_revision"] else "changed"
        if state == "ready":
            assigned = owner(deal.owner_id)
            if assigned.membership.organization_id != member.organization_id:
                raise PermissionDenied()
            key = uuid.uuid5(uuid.NAMESPACE_URL, f"maillido/sales/{d['key']}/{d['event']}")
            task = Task.objects.create(
                request_key=key,
                request_digest=digest(d),
                created_by=member.user,
                owner=assigned,
                contact=deal.contact,
                opportunity=deal,
                title=d["task"],
                due_at=datetime.fromisoformat(d["due"]),
            )
            Activity.objects.create(
                task=task, opportunity=deal, actor=member.user, action="task.created"
            )
            audit(member.user, "task.created", task.pk)
            state = "approved"
    record(member, "resolved", decision=d["id"], state=state, reason=data.get("reason", ""))
    return Response({"state": state})


@transaction.atomic
def command(request, member):
    require_workspace_admin(member)
    lock_writer(member)
    form = Command(data=request.data)
    form.is_valid(raise_exception=True)
    data = form.validated_data
    action = data["action"]
    rules, decisions = snapshot(member)
    if action == "scan":
        return scan(member, rules, decisions)
    if action in ("approve", "reject"):
        return resolve(member, rules, decisions, data)
    current = next((r for r in rules.values() if r["revision"] == data.get("revision")), None)
    if not current and ("revision" in data or action != "save"):
        return Response({"state": "stale"}, status=409)
    if action == "test":
        deal = get_object_or_404(Opportunity, pk=data.get("deal"))
        return Response({"state": preview(current, deal), "owner": deal.owner.username})
    form = Definition(data=request.data if action == "save" else current)
    form.is_valid(raise_exception=True)
    key = current["key"] if current else str(uuid.uuid4())
    version = (current["version"] if current else 0) + int(action == "save")
    saved = record(
        member,
        "saved",
        key=key,
        version=version,
        enabled=action == "toggle" and not current["enabled"],
        **form.validated_data,
    )
    if current:
        for d in decisions.values():
            if d["key"] == key and d["state"] == "pending":
                record(member, "resolved", decision=d["id"], state="stale")
    return Response({"revision": saved.pk})


class Range(serializers.Serializer):
    author = serializers.IntegerField(min_value=1, max_value=2147483647, required=False)
    start = serializers.DateField()
    end = serializers.DateField()
    mailbox = serializers.UUIDField(required=False)
    campaign = serializers.UUIDField(required=False)
    step = serializers.IntegerField(min_value=1, max_value=32768, required=False)


def participations(attempts):
    return (
        attempts.order_by().values("intent__campaign_id", "intent__contact_id").distinct().count()
    )


def metrics(request, view):
    form = Range(data=request.query_params)
    form.is_valid(raise_exception=True)
    data = form.validated_data
    start, finish = data["start"], data["end"]
    if finish < start or (finish - start).days > 365 or finish.year > 9998:
        raise ValidationError("Invalid date range")
    lower = datetime.combine(start, time.min, tz.utc)
    upper = datetime.combine(finish + timedelta(days=1), time.min, tz.utc)
    mailbox = data.get("mailbox")
    access = report_access(request.user, mailbox)
    campaigns = Campaign.objects.filter(mailbox_id__in=access[-1], kind="campaign")
    attempts = SendAttempt.objects.filter(
        intent__campaign__mailbox_id__in=access[-1], started_at__gte=lower, started_at__lt=upper
    )
    if view == "campaign":
        attempts = attempts.filter(intent__campaign__kind="campaign")
    authors = []
    if view == "operations":
        authors = list(
            attempts.order_by()
            .values("intent__campaign__created_by_id", "intent__campaign__created_by__username")
            .distinct()
            .order_by("intent__campaign__created_by__username")
        )
        if data.get("author"):
            attempts = attempts.filter(intent__campaign__created_by_id=data["author"])
    if data.get("campaign"):
        attempts = attempts.filter(
            intent__campaign_id=data["campaign"], intent__campaign__kind="campaign"
        )
    steps = list(
        attempts.order_by("intent__step").values_list("intent__step", flat=True).distinct()
    )
    if data.get("step"):
        attempts = attempts.filter(intent__step=data["step"] - 1)
    events = RecipientEvent.objects.filter(created_at__lt=upper)
    replied = Q(intent_id__in=events.filter(kind="replied").values("intent_id"))
    bounced = Q(intent_id__in=events.filter(kind="bounced").values("intent_id"))
    accepted = Q(state="accepted")
    totals = attempts.aggregate(
        attempts=Count("pk"),
        accepted=Count("pk", filter=accepted),
        failed=Count("pk", filter=Q(state__in=["failed", "rejected"])),
        unknown=Count("pk", filter=Q(state="unknown")),
    )
    daily = {
        r["day"]: r
        for r in attempts.annotate(day=TruncDate("started_at", tzinfo=tz.utc))
        .values("day")
        .annotate(
            attempts=Count("pk"),
            accepted=Count("pk", filter=accepted),
            replies=Count("pk", filter=replied),
        )
    }
    days = [start + timedelta(days=i) for i in range((finish - start).days + 1)]
    response = {
        **totals,
        "authors": authors,
        "partial": upper > datetime.now(tz.utc)
        or totals["unknown"] > 0
        or attempts.filter(state="submitting").exists(),
        "start": start,
        "end": finish,
        "steps": [i + 1 for i in steps],
        "campaigns": list(campaigns.order_by("name", "pk").values("id", "name", "mailbox_id")),
        "daily": [
            daily.get(d, {"day": d, "attempts": 0, "accepted": 0, "replies": 0}) for d in days
        ],
    }
    if view == "campaign":
        cohort = attempts.filter(accepted)
        response["people"] = participations(cohort)
        response["replies"] = participations(cohort.filter(replied))
        response["unique"] = cohort.order_by().values("intent__contact_id").distinct().count()
        response["breakdown"] = list(
            attempts.values("intent__step")
            .annotate(
                accepted=Count("pk", filter=accepted),
                replies=Count("pk", filter=accepted & replied),
                bounces=Count("pk", filter=bounced),
            )
            .order_by("intent__step")
        )
        links = TrackingLink.objects.filter(intent__sendattempt__in=cohort)
        for kind in ("open", "click"):
            tracked = links.filter(kind=kind)
            response[kind] = (
                tracked.filter(observed_at__lt=upper).values("intent_id").distinct().count()
                if tracked.exists()
                else None
            )
    if report_access(request.user, mailbox) != access:
        raise PermissionDenied()
    return response


@extend_schema(methods=["GET"], operation_id="insights_read", responses=OpenApiTypes.OBJECT)
@extend_schema(
    methods=["POST"],
    operation_id="insights_write",
    request=OpenApiTypes.OBJECT,
    responses=OpenApiTypes.OBJECT,
)
@api_view(["GET", "POST"])
def insights(request):
    member = membership_for(request.user)
    if request.method == "POST":
        return command(request, member)
    view = request.query_params.get("view", "rules")
    exporting = request.query_params.get("csv") == "1"
    if exporting:
        require_export(request.user)
    if view == "rules":
        rules, decisions = snapshot(member)
        data = {
            "rules": list(rules.values()),
            "decisions": list(reversed(decisions.values())),
            "deals": list(
                Opportunity.objects.order_by("title", "id").values("id", "title", "stage")
            ),
        }
    elif view == "sales":
        data = {
            "rows": list(
                Opportunity.objects.select_related("owner")
                .order_by("-created_at", "id")
                .values(
                    "id",
                    "title",
                    "owner_id",
                    "owner__username",
                    "stage",
                    "value",
                    "currency",
                    "lost_reason",
                )
            )
        }
    elif view in ("campaign", "operations"):
        data = metrics(request, view)
    else:
        raise ValidationError("Invalid view")
    if exporting:
        require_export(request.user)
    data["export"] = can_export(member)
    response = Response(data)
    response["Cache-Control"] = "no-store"
    return response
