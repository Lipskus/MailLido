"""Private v2 results for delegated contact calls, separate from the mailbox."""

from django.db import transaction
from django.db.models import Q
from django.utils import timezone
from drf_spectacular.utils import extend_schema
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response

from accounts.models import Organization
from accounts.permissions import membership_for
from accounts.security import audit
from sales.models import Task

from .models import CallOutcome
from .views import Conflict, writer


class CallDecision(serializers.Serializer):
    revision = serializers.IntegerField(min_value=1)
    state = serializers.ChoiceField(choices=["completed", "cancelled"])
    note = serializers.CharField(max_length=500)


class CallResult(serializers.Serializer):
    revision = serializers.IntegerField()
    state = serializers.CharField()
    note = serializers.CharField()


@extend_schema(methods=["GET"], responses=CallResult)
@extend_schema(methods=["POST"], request=CallDecision, responses=CallResult)
@api_view(["GET", "POST"])
@transaction.atomic
def outcome(request, task_id):
    user = request.user
    org = membership_for(user).organization_id
    Organization.objects.select_for_update().get(pk=org)
    if writer(user).organization_id != org:
        raise PermissionDenied()
    task = (
        Task.objects.select_for_update()
        .filter(
            Q(created_by=user) | Q(owner=user),
            pk=task_id,
            contact__isnull=False,
            thread=None,
            opportunity=None,
            duration_minutes=0,
        )
        .first()
    )
    if not task or task.owner_id == task.created_by_id:
        raise PermissionDenied()
    result = CallOutcome.objects.filter(task=task).first()
    if request.method == "POST":
        body = request.data
        if not isinstance(body, dict) or set(body) != set(CallDecision().fields):
            raise ValidationError("Expected revision, state and note")
        if type(body["revision"]) is not int or not isinstance(body["note"], str):
            raise ValidationError("Invalid call result")
        serializer = CallDecision(data=body)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        cancel = data["state"] == "cancelled"
        if user.pk != (task.created_by_id if cancel else task.owner_id):
            raise PermissionDenied()
        if result or task.completed_at or data["revision"] != task.revision:
            raise Conflict()
        result = CallOutcome.objects.create(task=task, state=data["state"], note=data["note"])
        task.completed_at = timezone.now()
        task.revision += 1
        task.save(update_fields=["completed_at", "revision"])
        audit(user, "directory.call_" + result.state, task.pk)
    if not result and task.completed_at:
        raise Conflict()
    response = Response(
        {
            "revision": task.revision,
            "state": result.state if result else "pending",
            "note": result.note if result else "",
        }
    )
    response["Cache-Control"] = "private, no-store"
    return response
