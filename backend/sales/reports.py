import csv
import io
from datetime import datetime, time, timedelta
from datetime import timezone as tz

from django.db.models import Count, Q, Sum
from django.db.models.functions import TruncDate
from django.http import HttpResponse
from django.utils import timezone
from drf_spectacular.utils import extend_schema
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response

from accounts.permissions import membership_for, require_export
from campaigns.models import RecipientEvent, SendAttempt, TrackingLink
from mailboxes.access import require_mailbox
from mailboxes.models import MailboxGrant
from recipient_control.models import Suppression

from .models import Opportunity
from .serializers import ReportOutput


class Filters(serializers.Serializer):
    start = serializers.DateField(required=False)
    end = serializers.DateField(required=False)
    mailbox = serializers.UUIDField(required=False)
    campaign = serializers.UUIDField(required=False)


def report_access(user, mailbox):
    membership = membership_for(user)
    grants = MailboxGrant.objects.filter(user=user, mailbox__organization=membership.organization)
    if mailbox:
        require_mailbox(user, mailbox)
        grants = grants.filter(mailbox_id=mailbox)
    return (
        membership.pk,
        membership.security_version,
        membership.role,
        dict(grants.values_list("mailbox_id", "pk")),
    )


def report(request):
    params = Filters(data=request.query_params)
    params.is_valid(raise_exception=True)
    end = params.validated_data.get("end", timezone.now().date())
    start = params.validated_data.get("start", end - timedelta(days=29))
    if end < start or (end - start).days > 365:
        raise ValidationError("Report window must be between 1 and 366 days")
    lower = datetime.combine(start, time.min, tz.utc)
    upper = datetime.combine(end + timedelta(days=1), time.min, tz.utc)
    identifier = params.validated_data.get("mailbox")
    access = report_access(request.user, identifier)
    data = collect_report(params, start, end, lower, upper, list(access[-1]))
    # Never return a report assembled across a grant change, even after regrant.
    if report_access(request.user, identifier) != access:
        raise PermissionDenied("Report access changed")
    return data


def collect_report(params, start, end, lower, upper, mailboxes):
    attempts = SendAttempt.objects.filter(
        intent__campaign__mailbox__in=mailboxes, started_at__gte=lower, started_at__lt=upper
    )
    if campaign := params.validated_data.get("campaign"):
        attempts = attempts.filter(intent__campaign_id=campaign)
    totals = {
        row["state"]: row["count"] for row in attempts.values("state").annotate(count=Count("id"))
    }
    events = RecipientEvent.objects.filter(intent__sendattempt__in=attempts, created_at__lt=upper)
    total = sum(totals.values())
    replied = events.filter(kind="replied").values("intent_id").distinct().count()
    bounced = events.filter(kind="bounced").values("intent_id").distinct().count()
    unsubscribed = (
        attempts.filter(
            intent__contact_id__in=Suppression.objects.filter(source="public_opt_out").values(
                "recipient_key"
            )
        )
        .values("intent__contact_id")
        .distinct()
        .count()
    )
    tracked = TrackingLink.objects.filter(intent__sendattempt__in=attempts)
    tracking_enabled = tracked.exists()
    observed = tracked.filter(observed_at__lt=upper)
    fresh = (
        not tracked.filter(expires_at__gt=timezone.now())
        .filter(
            Q(checked_at__isnull=True)
            | Q(checked_at__lt=timezone.now() - timedelta(minutes=5))
            | Q(available=False)
        )
        .exists()
    )
    by_day = {
        row["day"]: row
        for row in attempts.annotate(day=TruncDate("started_at", tzinfo=tz.utc))
        .values("day")
        .annotate(
            attempts=Count("id"),
            accepted=Count("id", filter=Q(state="accepted")),
            replied=Count(
                "id", filter=Q(intent_id__in=events.filter(kind="replied").values("intent_id"))
            ),
        )
    }
    days = [start + timedelta(days=n) for n in range((end - start).days + 1)]
    return {
        "daily": [
            by_day.get(day, {"day": day, "attempts": 0, "accepted": 0, "replied": 0})
            for day in days
        ],
        "tracked_intents": tracked.values("intent_id").distinct().count(),
        "tracking_health": "current"
        if tracking_enabled and fresh
        else "stale_or_unavailable"
        if tracking_enabled
        else "disabled",
        "start": start,
        "end": end,
        "timezone": "UTC",
        "cohort": "attempt_started_in_window",
        "attempts": total,
        "accepted": totals.get("accepted", 0),
        "rejected": totals.get("rejected", 0),
        "failed": totals.get("failed", 0),
        "unknown": totals.get("unknown", 0),
        "submitting": totals.get("submitting", 0),
        "replied_intents": replied,
        "bounced_intents": bounced,
        "reply_rate": round(replied / total, 4) if total else None,
        "reply_denominator": "all_attempted_messages",
        "currently_unsubscribed_contacts": unsubscribed,
        "unsubscribe_window": "current_state_of_contacts_in_attempt_cohort",
        "delivered": None,
        "delivery_evidence": "not_collected",
        "tracking": "enabled_approximate" if tracking_enabled else "disabled",
        "opens": observed.filter(kind="open").values("intent_id").distinct().count()
        if tracking_enabled
        else None,
        "clicks": observed.filter(kind="click").values("intent_id").distinct().count()
        if tracking_enabled
        else None,
        "recent_events": list(
            events.filter(created_at__gte=lower)
            .order_by("-created_at", "-id")
            .values(
                "id",
                "kind",
                "created_at",
                "intent__contact_id",
                "intent__contact__name",
                "intent__campaign_id",
                "intent__campaign__name",
                "intent__campaign__kind",
                "intent__step",
            )[:30]
        ),
        "campaigns": list(
            attempts.filter(intent__campaign__kind="campaign")
            .values("intent__campaign_id", "intent__campaign__name")
            .annotate(
                attempts=Count("id"),
                accepted=Count("id", filter=Q(state="accepted")),
                replied=Count(
                    "id", filter=Q(intent_id__in=events.filter(kind="replied").values("intent_id"))
                ),
                bounced=Count(
                    "id", filter=Q(intent_id__in=events.filter(kind="bounced").values("intent_id"))
                ),
                unknown=Count("id", filter=Q(state="unknown")),
                failed=Count("id", filter=Q(state__in=["failed", "rejected"])),
            )
            .order_by("-attempts", "intent__campaign_id")[:50]
        ),
        "mailboxes": list(
            attempts.values("intent__campaign__mailbox_id", "state")
            .annotate(count=Count("id"))
            .order_by("intent__campaign__mailbox_id", "state")
        ),
        "pipeline_scope": "current_shared_workspace_not_date_filtered",
        "pipeline": list(
            Opportunity.objects.values("currency", "stage")
            .annotate(count=Count("id"), value=Sum("value"))
            .order_by("currency", "stage")
        ),
    }


@extend_schema(parameters=[Filters], responses=ReportOutput)
@api_view(["GET"])
def overview(request):
    response = Response(report(request))
    response["Cache-Control"] = "no-store"
    return response


@extend_schema(parameters=[Filters], responses={(200, "text/csv"): str})
@api_view(["GET"])
def export(request):
    require_export(request.user)
    data = report(request)
    require_export(request.user)
    out = io.StringIO(newline="")
    writer = csv.writer(out)
    writer.writerow(["metric", "value", "start_utc", "end_utc", "scope"])
    for key in [
        "attempts",
        "accepted",
        "rejected",
        "failed",
        "unknown",
        "submitting",
        "opens",
        "clicks",
        "tracked_intents",
        "replied_intents",
        "bounced_intents",
        "reply_rate",
    ]:
        writer.writerow(
            [
                key,
                data[key] if data[key] is not None else "unavailable",
                data["start"],
                data["end"],
                data["cohort"],
            ]
        )
    writer.writerow(["delivered", "not_collected", data["start"], data["end"], data["cohort"]])
    writer.writerow(["tracking", data["tracking"], data["start"], data["end"], data["cohort"]])
    response = HttpResponse(out.getvalue(), content_type="text/csv; charset=utf-8")
    response["Content-Disposition"] = 'attachment; filename="maillido-report.csv"'
    response["Cache-Control"] = "no-store"
    return response
