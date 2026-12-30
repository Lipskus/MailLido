"""Private history for changes inside the caller's directory transaction."""

from django.db import transaction
from django.http import Http404
from drf_spectacular.utils import extend_schema
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response

from accounts.models import Membership

from .models import AffiliationChange


def affiliations_of(person):
    return [
        {"company": str(row.company_id), "role": row.role, "primary": row.primary}
        for row in person.affiliations.order_by("company_id")
    ]


def record_affiliations(actor, person, operation, before):
    after = affiliations_of(person)
    if before != after:
        AffiliationChange.objects.create(
            actor=actor,
            person=person,
            revision=person.revision,
            operation=operation,
            before=before,
            after=after,
        )


@transaction.atomic
def affiliation_history(user, identifier):
    from .views import scope

    if not user.is_authenticated:
        raise PermissionDenied()
    member = Membership.objects.select_for_update().select_related("user").filter(user=user).first()
    if not member or not member.active or not member.user.is_active:
        raise PermissionDenied()
    person = scope(member.user).select_for_update().filter(pk=identifier).first()
    if not person:
        raise Http404
    return list(
        AffiliationChange.objects.filter(person=person)
        .order_by("revision")
        .values("revision", "operation", "before", "after", "created_at")
    )


class AffiliationSnapshot(serializers.Serializer):
    company = serializers.UUIDField()
    role = serializers.CharField()
    primary = serializers.BooleanField()


class AffiliationEvent(serializers.Serializer):
    revision = serializers.IntegerField()
    operation = serializers.CharField()
    before = AffiliationSnapshot(many=True)
    after = AffiliationSnapshot(many=True)
    created_at = serializers.DateTimeField()


class AffiliationHistory(serializers.Serializer):
    changes = AffiliationEvent(many=True)


@extend_schema(operation_id="people_affiliations_history", responses=AffiliationHistory)
@api_view(["GET"])
@transaction.atomic
def changes(request, person_id):
    events = affiliation_history(request.user, person_id)
    response = Response(AffiliationHistory({"changes": events}).data)
    response["Cache-Control"] = "no-store"
    return response
