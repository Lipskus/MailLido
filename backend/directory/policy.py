"""Organization policy in the isolated directory URL configuration."""

from drf_spectacular.utils import extend_schema
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response

from accounts.permissions import membership_for, require_workspace_admin

from .acquisition import reserve_first_contact, update_contact_window
from .models import ContactWindow
from .views import Conflict


class Window(serializers.Serializer):
    days = serializers.IntegerField(min_value=1, max_value=32767)
    revision = serializers.IntegerField(min_value=1)


@extend_schema(methods=["GET"], responses=Window)
@extend_schema(methods=["PUT"], request=Window, responses=Window)
@api_view(["GET", "PUT"])
def contact_window(request):
    member = membership_for(request.user)
    require_workspace_admin(member)
    if request.method == "GET":
        policy = ContactWindow.objects.filter(organization_id=member.organization_id).first()
        return Response(Window(policy or ContactWindow()).data)
    body = request.data
    if not isinstance(body, dict) or set(body) != {"days", "revision"}:
        raise ValidationError("Expected only days and revision")
    if any(type(value) is not int for value in body.values()):
        raise ValidationError("Expected integers")
    serializer = Window(data=body)
    serializer.is_valid(raise_exception=True)
    policy = update_contact_window(request.user, **serializer.validated_data)
    return Response(Window(policy).data)


class OpportunityDecision(serializers.Serializer):
    intent = serializers.UUIDField()
    opportunity = serializers.UUIDField()
    revision = serializers.IntegerField(min_value=1)
    reason = serializers.CharField(max_length=500)


@extend_schema(request=OpportunityDecision, responses={204: None})
@api_view(["POST"])
def opportunity_decision(request, person_id):
    body = request.data
    if not isinstance(body, dict) or set(body) != set(OpportunityDecision().fields):
        raise ValidationError("Expected the decision for one recipient")
    if type(body["revision"]) is not int or not isinstance(body["reason"], str):
        raise ValidationError("Expected an integer revision and a text reason")
    serializer = OpportunityDecision(data=body)
    serializer.is_valid(raise_exception=True)
    data = dict(serializer.validated_data)
    intent = data.pop("intent")
    if reserve_first_contact(request.user, person_id, intent, decision=data) != "reserved":
        raise Conflict()
    return Response(status=204)
