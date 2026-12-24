from django.db import transaction
from django.db.models import Exists, OuterRef, Q
from django.http import Http404
from drf_spectacular.utils import extend_schema
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.response import Response

from accounts.security import audit
from contacts.models import OutboundBlock
from recipient_control.models import Suppression

from .models import Affiliation, Audience, PersonAddress
from .views import Conflict, parse, scope, writer


class Rule(serializers.Serializer):
    field = serializers.ChoiceField(choices=["name", "country", "language", "company", "blocked"])
    value = serializers.CharField(max_length=160)
    negate = serializers.BooleanField(default=False)

    def validate(self, attrs):
        if attrs["field"] == "blocked" and attrs["value"] not in ("yes", "no"):
            raise serializers.ValidationError("Expected yes or no")
        return attrs


class Definition(serializers.Serializer):
    name = serializers.CharField(max_length=100)
    members = serializers.ListField(child=serializers.UUIDField(), max_length=500, default=list)
    rules = serializers.ListField(
        child=serializers.ListField(child=Rule(), min_length=1, max_length=8),
        max_length=8,
        default=list,
    )

    def validate(self, attrs):
        if attrs["members"] and attrs["rules"]:
            raise serializers.ValidationError("Select manual membership or rules")
        return attrs


class Summary(serializers.Serializer):
    id = serializers.UUIDField()
    name = serializers.CharField()
    revision = serializers.IntegerField()
    rules = serializers.JSONField()
    members = serializers.ListField(child=serializers.UUIDField())


def restrict(user, audience):
    return scope(user).filter(audiences=audience)


def describe(user, audience):
    return {
        "id": audience.pk,
        "name": audience.name,
        "revision": audience.revision,
        "rules": audience.rules,
        "members": list(restrict(user, audience).values_list("pk", flat=True))
        if not audience.rules
        else [],
    }


@extend_schema(methods=["GET"], responses=Summary(many=True))
@extend_schema(methods=["POST"], request=Definition, responses={201: Summary})
@api_view(["GET", "POST"])
@transaction.atomic
def collection(request):
    if request.method == "GET":
        return Response(
            [
                describe(request.user, a)
                for a in Audience.objects.filter(owner=request.user).order_by("name")
            ]
        )
    writer(request.user)
    data = parse(Definition, request.data)
    if Audience.objects.filter(owner=request.user, name__iexact=data["name"]).exists():
        raise Conflict()
    ids = set(data["members"])
    visible = list(scope(request.user).filter(pk__in=ids).order_by("pk").select_for_update())
    if len(visible) != len(ids):
        raise Http404
    audience = Audience.objects.create(owner=request.user, name=data["name"], rules=data["rules"])
    audience.members.add(*visible)
    audit(request.user, "directory.audience_created", audience.pk)
    return Response(describe(request.user, audience), status=201)


def filter_people(user, people, identifier):
    audience = Audience.objects.filter(owner=user, pk=identifier).first()
    if not audience:
        raise Http404
    if not audience.rules:
        return people.filter(audiences=audience)
    restricted = PersonAddress.objects.filter(person_id=OuterRef("pk")).filter(
        Q(identity_id__in=OutboundBlock.objects.filter(active=True).values("identity_id"))
        | Q(identity_id__in=Suppression.objects.values("recipient_key"))
    )
    union = Q()
    for section in audience.rules:
        intersection = Q()
        for rule in section:
            field, value = rule["field"], rule["value"]
            if field == "company":
                condition = Q(
                    Exists(
                        Affiliation.objects.filter(
                            person_id=OuterRef("pk"), company__name_key=value.casefold()
                        )
                    )
                )
            elif field == "blocked":
                condition = Q(Exists(restricted))
                if value == "no":
                    condition = ~condition
            elif field == "name":
                condition = Q(name__icontains=value)
            else:
                condition = Q(**{field + "__iexact": value})
            intersection &= ~condition if rule["negate"] else condition
        union |= intersection
    return people.filter(union)
