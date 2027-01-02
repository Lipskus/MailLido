import hashlib
import json
from datetime import timedelta
from decimal import Decimal

from django.apps import apps
from django.contrib.auth import get_user_model
from django.db import transaction
from django.db.models import Count, Exists, OuterRef, Q, Subquery
from django.db.models.functions import Substr
from django.shortcuts import get_object_or_404
from django.utils import timezone
from drf_spectacular.utils import extend_schema
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response

from accounts.models import Membership
from accounts.permissions import lock_writer, membership_for
from accounts.security import audit
from campaigns.models import Campaign, SendIntent
from contacts.models import Contact
from conversations.models import Message, Thread
from mailboxes.access import require_mailbox, visible_mailboxes

from .models import Activity, Opportunity, Task
from .serializers import (
    Assignees,
    OpportunityOutput,
    OpportunityPage,
    TaskOutput,
    TaskPage,
    TodayOutput,
)

STAGES = ["new", "qualified", "proposal", "negotiation", "won", "lost"]
CURRENCIES = ["EUR", "PLN", "USD", "GBP", "CHF", "CZK", "SEK", "NOK", "DKK", "CAD", "AUD", "JPY"]


def writable(user):
    member = membership_for(user)
    if member.role == "viewer":
        raise PermissionDenied("Read-only workspace access")
    return member


def owner(identifier):
    user = get_object_or_404(get_user_model(), pk=identifier, is_active=True)
    if not (
        Membership.objects.select_for_update()
        .select_related("user")
        .filter(user=user, user__is_active=True, active=True, role__in=["owner", "admin", "member"])
        .first()
    ):
        raise ValidationError("Assignee requires active workspace write access")
    return user


def digest(data):
    return hashlib.sha256(json.dumps(data, sort_keys=True, default=str).encode()).hexdigest()


def task_scope(user):
    return Task.objects.filter(
        Q(thread__isnull=True) | Q(thread__mailbox__in=visible_mailboxes(user))
    )


def task_description(task):
    return {
        key: getattr(task, key)
        for key in [
            "id",
            "title",
            "owner_id",
            "contact_id",
            "opportunity_id",
            "thread_id",
            "due_at",
            "duration_minutes",
            "location",
            "completed_at",
            "revision",
        ]
    }


def opportunity_fields(opportunity):
    return {
        key: getattr(opportunity, key)
        for key in [
            "id",
            "title",
            "contact_id",
            "owner_id",
            "stage",
            "value",
            "currency",
            "expected_close",
            "lost_reason",
            "revision",
        ]
    }


def describe(opportunity, user):
    result = opportunity_fields(opportunity)
    # Shared sales records do not disclose the source mailbox or its message subject.
    result["source_thread_id"] = None
    if (
        opportunity.source_thread_id
        and Thread.objects.filter(
            pk=opportunity.source_thread_id, mailbox__in=visible_mailboxes(user)
        ).exists()
    ):
        result["source_thread_id"] = opportunity.source_thread_id
    return result


def board_page(request, query):
    """One visible next step per opportunity, with stable paging across stage changes."""
    visible = Thread.objects.filter(
        pk=OuterRef("source_thread_id"), mailbox__in=visible_mailboxes(request.user)
    )
    pending = (
        task_scope(request.user)
        .filter(opportunity_id=OuterRef("pk"), completed_at__isnull=True)
        .order_by("due_at", "id")
    )
    batch = list(
        page(
            request,
            query.select_related("contact__identity", "owner")
            .annotate(can_open=Exists(visible), next_id=Subquery(pending.values("pk")[:1]))
            .order_by("-created_at", "id"),
        )
    )
    tasks = {
        row["id"]: row
        for row in task_scope(request.user)
        .filter(pk__in=[o.next_id for o in batch if o.next_id], completed_at__isnull=True)
        .values("id", "title", "due_at", "owner__username")
    }
    results = []
    for item in batch:
        row = opportunity_fields(item)
        row.update(
            source_thread_id=item.source_thread_id if item.can_open else None,
            contact_name=item.contact.name or item.contact.identity.email,
            company=item.contact.company,
            owner_name=item.owner.username,
            created_at=item.created_at,
            next_tasks=[tasks[item.next_id]] if item.next_id in tasks else [],
        )
        results.append(row)
    return Response({"count": query.count(), "results": results})


def page(request, queryset):
    try:
        offset = int(request.query_params.get("offset", "0"))
        if offset < 0 or offset > 1000000:
            raise ValueError
    except ValueError:
        raise ValidationError("Invalid page offset") from None
    return queryset[offset : offset + 100]


class OpportunityInput(serializers.Serializer):
    request_key = serializers.UUIDField()
    title = serializers.CharField(max_length=160)
    contact_id = serializers.UUIDField(required=False)
    source_thread_id = serializers.UUIDField(required=False)
    owner_id = serializers.IntegerField(min_value=1, required=False)
    value = serializers.DecimalField(
        max_digits=14, decimal_places=2, min_value=Decimal(0), default=0
    )
    currency = serializers.ChoiceField(choices=CURRENCIES, default="EUR")
    expected_close = serializers.DateField(allow_null=True, required=False)
    follow_up_days = serializers.IntegerField(min_value=1, max_value=365, required=False)


class OpportunityChange(serializers.Serializer):
    revision = serializers.IntegerField(min_value=1)
    title = serializers.CharField(max_length=160, required=False)
    owner_id = serializers.IntegerField(min_value=1, required=False)
    stage = serializers.ChoiceField(choices=STAGES, required=False)
    value = serializers.DecimalField(
        max_digits=14, decimal_places=2, min_value=Decimal(0), required=False
    )
    currency = serializers.ChoiceField(choices=CURRENCIES, required=False)
    expected_close = serializers.DateField(allow_null=True, required=False)
    lost_reason = serializers.CharField(max_length=500, allow_blank=True, required=False)


@extend_schema(methods=["GET"], operation_id="sales_opportunities_list", responses=OpportunityPage)
@extend_schema(methods=["POST"], request=OpportunityInput, responses=OpportunityOutput)
@api_view(["GET", "POST"])
def opportunities(request):
    if request.method == "GET":
        query = Opportunity.objects.all().order_by("-updated_at", "id")
        if term := request.query_params.get("q", "").strip():
            query = query.filter(title__icontains=term[:100])
        if stage := request.query_params.get("stage"):
            if stage not in STAGES:
                raise ValidationError("Invalid stage")
            query = query.filter(stage=stage)
        if request.query_params.get("board") == "1":
            return board_page(request, query)
        return Response(
            {
                "count": query.count(),
                "results": [describe(o, request.user) for o in page(request, query)],
            }
        )
    member = writable(request.user)
    serializer = OpportunityInput(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data
    with transaction.atomic():
        lock_writer(member)
        existing = Opportunity.objects.filter(request_key=data["request_key"]).first()
        if existing:
            if existing.created_by_id != request.user.pk or existing.request_digest != digest(data):
                raise ValidationError("Request key already used")
            return Response(describe(existing, request.user))
        thread = None
        if data.get("source_thread_id"):
            thread = get_object_or_404(Thread, pk=data["source_thread_id"])
            require_mailbox(request.user, thread.mailbox_id, write=True)
            if not thread.contact_id:
                raise ValidationError("Conversation requires a linked contact")
            if Opportunity.objects.filter(source_thread=thread).exists():
                raise ValidationError("Conversation already has an opportunity")
            if data.get("contact_id", thread.contact_id) != thread.contact_id:
                raise ValidationError("Conversation contact mismatch")
        contact = get_object_or_404(
            Contact, pk=thread.contact_id if thread else data.get("contact_id"), state="active"
        )
        assigned = owner(data.get("owner_id", request.user.pk))
        deal = Opportunity.objects.create(
            request_key=data["request_key"],
            request_digest=digest(data),
            created_by=request.user,
            contact=contact,
            source_thread=thread,
            title=data["title"],
            owner=assigned,
            value=data["value"],
            currency=data["currency"],
            expected_close=data.get("expected_close"),
        )
        Activity.objects.create(
            opportunity=deal,
            actor=request.user,
            action="opportunity.created",
            changes={"stage": "new"},
        )
        if data.get("follow_up_days"):
            # This explicit per-create rule creates exactly one task in the same transaction.
            task = Task.objects.create(
                request_key=data["request_key"],
                request_digest=digest(data),
                created_by=request.user,
                title=deal.title,
                owner=assigned,
                contact=contact,
                opportunity=deal,
                due_at=timezone.now() + timedelta(days=data["follow_up_days"]),
            )
            Activity.objects.create(
                opportunity=deal,
                task=task,
                actor=request.user,
                action="rule.follow_up_created",
                changes={"delay_days": data["follow_up_days"]},
            )
        audit(request.user, "opportunity.created", deal.pk)
    return Response(describe(deal, request.user), status=201)


@extend_schema(methods=["GET"], responses=OpportunityOutput)
@extend_schema(methods=["PATCH"], request=OpportunityChange, responses=OpportunityOutput)
@api_view(["GET", "PATCH"])
def opportunity(request, opportunity_id):
    deal = get_object_or_404(Opportunity, pk=opportunity_id)
    if request.method == "GET":
        result = describe(deal, request.user)
        result["contact_name"] = deal.contact.name or deal.contact.identity.email
        result["company"] = deal.contact.company
        result["owner_name"] = deal.owner.username
        result["created_at"] = deal.created_at
        result["next_tasks"] = list(
            task_scope(request.user)
            .filter(opportunity=deal, completed_at__isnull=True)
            .order_by("due_at", "id")
            .values(
                "id",
                "title",
                "due_at",
                "owner__username",
                "location",
                "duration_minutes",
                "revision",
            )[:10]
        )
        result["history"] = list(
            Activity.objects.filter(opportunity=deal)
            .filter(Q(task__isnull=True) | Q(task__in=task_scope(request.user)))
            .order_by("-created_at")
            .values(
                "action", "changes", "created_at", "actor_id", "actor__username", "task__title"
            )[:100]
        )
        return Response(result)
    member = writable(request.user)
    serializer = OpportunityChange(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data
    with transaction.atomic():
        lock_writer(member)
        deal = Opportunity.objects.select_for_update().get(pk=deal.pk)
        if data.pop("revision") != deal.revision:
            return Response({"error": {"code": "revision_conflict"}}, status=409)
        if "owner_id" in data:
            owner(data["owner_id"])
        if (
            data.get("stage", deal.stage) == "lost"
            and not data.get("lost_reason", deal.lost_reason).strip()
        ):
            raise ValidationError("A loss reason is required")
        if data.get("stage", deal.stage) != "lost":
            data["lost_reason"] = ""
        changes = {
            key: {"before": str(getattr(deal, key)), "after": str(value)}
            for key, value in data.items()
            if getattr(deal, key) != value
        }
        for key, value in data.items():
            setattr(deal, key, value)
        deal.revision += 1
        deal.save()
        Activity.objects.create(
            opportunity=deal, actor=request.user, action="opportunity.updated", changes=changes
        )
        audit(request.user, "opportunity.updated", deal.pk)
    return Response(describe(deal, request.user))


class MeetingFields(serializers.Serializer):
    duration_minutes = serializers.IntegerField(min_value=0, max_value=1440, required=False)
    location = serializers.CharField(max_length=200, allow_blank=True, required=False)


class TaskInput(MeetingFields):
    request_key = serializers.UUIDField()
    title = serializers.CharField(max_length=200)
    owner_id = serializers.IntegerField(min_value=1, required=False)
    contact_id = serializers.UUIDField(required=False)
    opportunity_id = serializers.UUIDField(required=False)
    thread_id = serializers.UUIDField(required=False)
    due_at = serializers.DateTimeField()


class TaskChange(MeetingFields):
    revision = serializers.IntegerField(min_value=1)
    title = serializers.CharField(max_length=200, required=False)
    owner_id = serializers.IntegerField(min_value=1, required=False)
    due_at = serializers.DateTimeField(required=False)
    completed = serializers.BooleanField(required=False)


@extend_schema(methods=["GET"], responses=TaskPage)
@extend_schema(methods=["POST"], request=TaskInput, responses=TaskOutput)
@api_view(["GET", "POST"])
def tasks(request):
    if request.method == "GET":
        query = task_scope(request.user).order_by("due_at", "id")
        for param, lookup, field in (
            ("contact", "contact_id", serializers.UUIDField()),
            ("owner", "owner_id", serializers.IntegerField(min_value=1, max_value=2147483647)),
            ("after", "due_at__gte", serializers.DateTimeField()),
            ("before", "due_at__lt", serializers.DateTimeField()),
        ):
            if param in request.query_params:
                query = query.filter(**{lookup: field.run_validation(request.query_params[param])})
        if request.query_params.get("completed") != "all":
            query = query.filter(completed_at__isnull=True)
        plan = request.query_params.get("plan") == "1"
        if plan:
            query = query.select_related("contact", "owner")
        results = []
        for item in page(request, query):
            row = task_description(item)
            if plan:
                row.update(
                    mine=item.owner_id == request.user.pk,
                    delegated=item.created_by_id == request.user.pk
                    and item.owner_id != request.user.pk,
                    owner_name=item.owner.username,
                    client=(item.contact.company or item.contact.name) if item.contact_id else "",
                )
            results.append(row)
        return Response({"count": query.count(), "results": results})
    member = writable(request.user)
    serializer = TaskInput(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data
    with transaction.atomic():
        lock_writer(member)
        existing = Task.objects.filter(request_key=data["request_key"]).first()
        if existing:
            if (
                existing.created_by_id != request.user.pk
                or existing.request_digest != digest(data)
                or not task_scope(request.user).filter(pk=existing.pk).exists()
            ):
                raise ValidationError("Request key already used")
            return Response(task_description(existing))
        thread = get_object_or_404(Thread, pk=data["thread_id"]) if data.get("thread_id") else None
        if thread:
            require_mailbox(request.user, thread.mailbox_id, write=True)
        deal = (
            get_object_or_404(Opportunity, pk=data["opportunity_id"])
            if data.get("opportunity_id")
            else None
        )
        contact_id = data.get("contact_id") or (
            deal.contact_id if deal else thread.contact_id if thread else None
        )
        if any(
            identifier and identifier != contact_id
            for identifier in [
                deal.contact_id if deal else None,
                thread.contact_id if thread else None,
            ]
        ):
            raise ValidationError("Linked contacts must match")
        contact = get_object_or_404(Contact, pk=contact_id, state="active") if contact_id else None
        assigned = owner(data.get("owner_id", request.user.pk))
        if thread:
            require_mailbox(assigned, thread.mailbox_id, write=True)
        task = Task.objects.create(
            request_key=data["request_key"],
            request_digest=digest(data),
            created_by=request.user,
            title=data["title"],
            owner=assigned,
            contact=contact,
            opportunity=deal,
            thread=thread,
            due_at=data["due_at"],
            duration_minutes=data.get("duration_minutes", 0),
            location=data.get("location", ""),
        )
        Activity.objects.create(
            opportunity=deal, task=task, actor=request.user, action="task.created"
        )
        audit(request.user, "task.created", task.pk)
    return Response(task_description(task), status=201)


@extend_schema(request=TaskChange, responses=TaskOutput)
@api_view(["PATCH"])
def task(request, task_id):
    member = writable(request.user)
    serializer = TaskChange(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data
    with transaction.atomic():
        lock_writer(member)
        item = get_object_or_404(
            task_scope(request.user).select_for_update(of=("self",)), pk=task_id
        )
        if apps.is_installed("directory"):
            from directory.models import CallOutcome

            if item.owner_id != item.created_by_id and item.thread_id is None:
                if request.user.pk not in (item.owner_id, item.created_by_id):
                    raise PermissionDenied()
                # The CRM editor includes the current assignee even for a date-only edit.
                if "owner_id" in data and request.user.pk != item.created_by_id:
                    if data["owner_id"] != item.owner_id:
                        raise PermissionDenied()
                    del data["owner_id"]
            if CallOutcome.objects.filter(task=item).exists():
                return Response({"error": {"code": "call_closed"}}, status=409)
        if item.thread_id:
            require_mailbox(request.user, item.thread.mailbox_id, write=True)
        if data.pop("revision") != item.revision:
            return Response({"error": {"code": "revision_conflict"}}, status=409)
        if "owner_id" in data:
            assigned = owner(data["owner_id"])
            if item.thread_id:
                require_mailbox(assigned, item.thread.mailbox_id, write=True)
        if "completed" in data:
            data["completed_at"] = timezone.now() if data.pop("completed") else None
        for key, value in data.items():
            setattr(item, key, value)
        item.revision += 1
        item.save()
        Activity.objects.create(
            opportunity=item.opportunity,
            task=item,
            actor=request.user,
            action="task.updated",
            changes={key: str(value) for key, value in data.items()},
        )
        audit(request.user, "task.updated", item.pk)
    return Response(task_description(item))


@extend_schema(responses=Assignees)
@api_view(["GET"])
def assignees(request):
    return Response(
        {
            "results": list(
                Membership.objects.filter(
                    active=True, user__is_active=True, role__in=["owner", "admin", "member"]
                ).values("user_id", "user__username")
            )
        }
    )


@extend_schema(responses=TodayOutput)
@api_view(["GET"])
def today(request):
    mailboxes = visible_mailboxes(request.user)
    due = (
        task_scope(request.user)
        .filter(
            owner=request.user,
            completed_at__isnull=True,
            due_at__lte=timezone.now() + timedelta(hours=24),
        )
        .order_by("due_at", "id")
    )
    latest = Message.objects.filter(
        thread_id=OuterRef("pk"), mailbox_id=OuterRef("mailbox_id"), automatic=False
    ).order_by("-received_at", "-id")
    unanswered = (
        Thread.objects.filter(mailbox__in=mailboxes, state="active")
        .annotate(last_direction=Subquery(latest.values("direction")[:1]))
        .filter(last_direction="inbound")
    )
    replies = (
        unanswered.annotate(
            received=Subquery(latest.values("received_at")[:1]),
            sender=Subquery(latest.values("sender")[:1]),
            preview=Subquery(latest.annotate(short=Substr("text", 1, 125)).values("short")[:1]),
        )
        .order_by("-received", "id")
        .values(
            "id",
            "subject",
            "assignee_id",
            "assignee__username",
            "contact__name",
            "contact__company",
            "contact__language",
            "sender",
            "received",
            "preview",
            "unread",
        )[:20]
    )
    recent = (
        Message.objects.filter(mailbox__in=mailboxes, thread__state="active", automatic=False)
        .order_by("-received_at", "-id")
        .values(
            "thread_id", "direction", "received_at", "thread__subject", "thread__contact__name"
        )[:5]
    )
    campaigns = Campaign.objects.filter(mailbox__in=mailboxes)
    issues = SendIntent.objects.filter(
        campaign__in=campaigns, state__in=["unknown", "failed", "rejected", "blocked"]
    )
    outreach = campaigns.filter(kind="campaign")
    running = outreach.filter(state="running")
    active = running.count()
    rows = (
        (running if active else outreach.filter(state="draft"))
        .annotate(
            audience_size=Count("audience", distinct=True),
            accepted_count=Count(
                "sendintent", filter=Q(sendintent__state="accepted"), distinct=True
            ),
            intent_count=Count("sendintent", distinct=True),
        )
        .order_by("-created_at", "id")
        .values(
            "id",
            "name",
            "state",
            "audience_size",
            "accepted_count",
            "intent_count",
            "window_start",
            "window_end",
            "timezone",
        )[:4]
    )
    from campaigns.review import earliest_slot, windows
    from mailboxes.models import ConnectionTest

    now = timezone.now()
    active_rows = (
        running.select_related("mailbox", "created_by").in_bulk([r["id"] for r in rows])
        if active
        else {}
    )
    for row in rows:
        source = active_rows.get(row["id"])
        row["earliest_slot"] = earliest_slot(source, now) if source else None
        slots = windows(row["timezone"], row["window_start"], row["window_end"], now)
        row["next_window"] = slots[0] if slots and row["state"] == "running" else None
    checks = ConnectionTest.objects.filter(
        mailbox_id=OuterRef("pk"),
        configuration_version=OuterRef("configuration_version"),
        status="passed",
        checked_at__gte=now - timedelta(hours=24),
    )
    attention = mailboxes.exclude(
        active=True,
        pk__in=mailboxes.filter(
            Exists(checks.filter(protocol="smtp")), Exists(checks.filter(protocol="imap"))
        ),
    )
    changes = (
        Activity.objects.filter(Q(task__isnull=True) | Q(task__in=task_scope(request.user)))
        .exclude(action__startswith="rule.")
        .order_by("-created_at", "-pk")
        .values(
            "action",
            "created_at",
            "opportunity_id",
            "opportunity__title",
            "task__title",
            "actor__username",
        )[:5]
    )
    return Response(
        {
            "changes": list(changes),
            "due_count": due.count(),
            "tasks": [task_description(t) for t in due[:20]],
            "unanswered_count": unanswered.count(),
            "unanswered": list(replies),
            "recent": list(recent),
            "running_count": active,
            "campaign_rows": list(rows),
            "mailbox_attention_count": attention.count(),
            "send_attention_count": issues.count(),
            "window": "next_24_hours_and_overdue",
        }
    )
