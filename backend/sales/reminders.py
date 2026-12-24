from datetime import timedelta

from django.db.models import Exists, F, OuterRef, Q
from django.shortcuts import get_object_or_404
from django.utils import timezone
from drf_spectacular.utils import extend_schema
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.response import Response

from accounts.models import Membership

from .models import Task, TaskReminder
from .views import task_scope


def materialize():
    """Bounded idempotent catch-up after worker downtime; never sends mail."""
    existing = TaskReminder.objects.filter(
        task_id=OuterRef("pk"), owner_id=OuterRef("owner_id"), due_at=OuterRef("due_at")
    )
    tasks = (
        Task.objects.filter(
            completed_at__isnull=True,
            due_at__lte=timezone.now(),
            owner_id__in=Membership.objects.filter(active=True, user__is_active=True).values(
                "user_id"
            ),
        )
        .annotate(notified=Exists(existing))
        .filter(notified=False)
        .order_by("due_at", "pk")[:500]
    )
    created = 0
    for task in tasks:
        _, new = TaskReminder.objects.get_or_create(
            task=task, owner_id=task.owner_id, due_at=task.due_at
        )
        created += int(new)
    return created


def visible(user):
    return TaskReminder.objects.filter(
        owner=user,
        task__in=task_scope(user),
        task__completed_at__isnull=True,
        owner_id=F("task__owner_id"),
        due_at=F("task__due_at"),
    )


class ReminderItem(serializers.Serializer):
    id = serializers.IntegerField()
    task_id = serializers.UUIDField()
    title = serializers.CharField()
    due_at = serializers.DateTimeField()


class ReminderPage(serializers.Serializer):
    count = serializers.IntegerField()
    results = ReminderItem(many=True)


class ReminderChange(serializers.Serializer):
    snooze_minutes = serializers.ChoiceField(choices=[0, 15, 60, 1440], default=0)


@extend_schema(responses=ReminderPage)
@api_view(["GET"])
def collection(request):
    query = (
        visible(request.user)
        .filter(acknowledged_at__isnull=True)
        .filter(Q(snoozed_until__isnull=True) | Q(snoozed_until__lte=timezone.now()))
        .select_related("task")
        .order_by("due_at", "id")
    )
    return Response(
        {
            "count": query.count(),
            "results": [
                {"id": r.pk, "task_id": r.task_id, "title": r.task.title, "due_at": r.due_at}
                for r in query[:50]
            ],
        }
    )


@extend_schema(request=ReminderChange, responses={204: None})
@api_view(["POST"])
def change(request, reminder_id):
    data = ReminderChange(data=request.data)
    data.is_valid(raise_exception=True)
    reminder = get_object_or_404(visible(request.user), pk=reminder_id)
    minutes = data.validated_data["snooze_minutes"]
    if minutes:
        reminder.snoozed_until = timezone.now() + timedelta(minutes=minutes)
        reminder.acknowledged_at = None
    else:
        reminder.acknowledged_at = timezone.now()
    reminder.save(update_fields=["snoozed_until", "acknowledged_at"])
    return Response(status=204)
