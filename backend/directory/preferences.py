"""Private account preferences for the isolated directory pilot."""

from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from django.db import transaction
from django.middleware.csrf import get_token
from django.utils.crypto import constant_time_compare, salted_hmac
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response

from accounts.security import audit

from .models import AccountPreferences
from .ownership import authenticated_member
from .views import Conflict


class Preferences(serializers.Serializer):
    revision = serializers.IntegerField(min_value=0)
    first_name = serializers.CharField(max_length=150, allow_blank=True)
    last_name = serializers.CharField(max_length=150, allow_blank=True)
    language = serializers.ChoiceField(choices=["pl", "en", "de", "ru"])
    timezone = serializers.CharField(max_length=64)
    date_format = serializers.ChoiceField(choices=["DD.MM.YYYY", "YYYY-MM-DD", "MM/DD/YYYY"])
    theme = serializers.ChoiceField(choices=["system", "light", "dark"])
    density = serializers.ChoiceField(choices=["compact", "comfortable"])
    start = serializers.ChoiceField(choices=["today", "contacts", "mail", "plan"])
    in_app = serializers.BooleanField()
    email = serializers.BooleanField()
    digest = serializers.ChoiceField(choices=["off", "daily", "weekly"])
    digest_hour = serializers.IntegerField(min_value=0, max_value=23)

    def validate_timezone(self, value):
        try:
            ZoneInfo(value)
        except (ValueError, ZoneInfoNotFoundError):
            raise ValidationError("Unknown time zone") from None
        return value


def snapshot(member):
    row = AccountPreferences.objects.filter(membership=member).first()
    defaults = {
        "language": member.organization.language,
        "timezone": member.organization.timezone,
        "date_format": "DD.MM.YYYY",
        "theme": "system",
        "density": "compact",
        "start": "today",
        "in_app": True,
        "email": False,
        "digest": "off",
        "digest_hour": 8,
    }
    return {
        **defaults,
        **(row.options if row else {}),
        "first_name": member.user.first_name,
        "last_name": member.user.last_name,
        "revision": row.revision if row else 0,
    }


@transaction.atomic
def read_preferences(request):
    return snapshot(authenticated_member(request))


@transaction.atomic
def update_preferences(request, body):
    member = authenticated_member(request)
    current = snapshot(member)
    if not isinstance(body, dict) or set(body) != set(current):
        raise ValidationError("Expected complete account preferences")
    if any(type(value) is not type(current[key]) for key, value in body.items()):
        raise ValidationError("Unexpected value type")
    serializer = Preferences(data=body)
    serializer.is_valid(raise_exception=True)
    values = serializer.validated_data
    if values == current:
        return current
    revision = values.pop("revision")
    if revision != current["revision"]:
        raise Conflict()
    user = member.user
    user.first_name = values.pop("first_name")
    user.last_name = values.pop("last_name")
    user.save(update_fields=["first_name", "last_name"])
    AccountPreferences.objects.update_or_create(
        membership=member, defaults={"revision": revision + 1, "options": values}
    )
    audit(user, "account.preferences.updated", member.pk)
    return snapshot(member)


@extend_schema(methods=["GET"], responses=Preferences)
@extend_schema(
    methods=["PUT"],
    parameters=[OpenApiParameter("X-Profile-Scope", str, OpenApiParameter.HEADER, required=True)],
    request=Preferences,
    responses=Preferences,
)
@api_view(["GET", "PUT"])
def account_preferences(request):
    if not request.session.session_key:
        raise PermissionDenied()
    scope = salted_hmac(
        "directory.profile", request.session.session_key, algorithm="sha256"
    ).hexdigest()
    if request.method == "GET" and request.headers.get("X-Profile-Check") == "1":
        # Poll authorization without loading the personal settings or issuing a write token.
        with transaction.atomic():
            authenticated_member(request)
        response = Response(status=204)
    else:
        if request.method == "GET":
            values = read_preferences(request)
        else:
            if not constant_time_compare(request.headers.get("X-Profile-Scope", ""), scope):
                raise PermissionDenied()
            values = update_preferences(request, request.data)
        response = Response(values)
        response["X-CSRFToken"] = get_token(request)
    response["X-Profile-Scope"] = scope
    response["Cache-Control"] = "no-store"
    return response
