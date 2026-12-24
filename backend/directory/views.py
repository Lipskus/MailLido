import hashlib
import json

from django.db import transaction
from django.db.models import Exists, OuterRef, Prefetch
from django.http import Http404
from drf_spectacular.utils import extend_schema
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.exceptions import APIException, PermissionDenied, ValidationError
from rest_framework.response import Response

from accounts.models import Membership
from accounts.permissions import membership_for, require_export
from accounts.security import audit
from contacts.models import OutboundBlock, RecipientIdentity
from contacts.serializers import LANGUAGES
from recipient_control.models import Suppression

from .models import Affiliation, Person, PersonAddress, Receipt


class Conflict(APIException):
    status_code = 409
    default_code = "revision_conflict"
    default_detail = "Reload the affected records"


class Create(serializers.Serializer):
    key = serializers.UUIDField()
    name = serializers.CharField(max_length=160)
    language = serializers.ChoiceField(choices=LANGUAGES, allow_blank=True, default="")
    addresses = serializers.ListField(
        child=serializers.EmailField(max_length=254), min_length=1, max_length=20
    )

    def validate_addresses(self, values):
        addresses = [v.strip().casefold() for v in values]
        if len(set(addresses)) != len(values):
            raise ValidationError("Repeated address")
        return addresses


class Merge(serializers.Serializer):
    source = serializers.UUIDField()
    source_revision = serializers.IntegerField(min_value=1)
    target_revision = serializers.IntegerField(min_value=1)
    primary = serializers.UUIDField()
    key = serializers.UUIDField()
    preview = serializers.BooleanField(default=True)


class Query(serializers.Serializer):
    offset = serializers.IntegerField(min_value=0, default=0, max_value=1000000)
    q = serializers.CharField(allow_blank=True, default="", max_length=160)


class AddressOutput(serializers.Serializer):
    id = serializers.UUIDField(source="identity_id")
    email = serializers.EmailField(source="identity.email")
    primary = serializers.BooleanField()
    blocked = serializers.BooleanField()
    opted_out = serializers.BooleanField()


class PersonOutput(serializers.Serializer):
    id = serializers.UUIDField()
    name = serializers.CharField()
    language = serializers.CharField(allow_blank=True)
    revision = serializers.IntegerField()
    addresses = AddressOutput(many=True)


class Page(serializers.Serializer):
    total = serializers.IntegerField()
    items = PersonOutput(many=True)
    next_offset = serializers.IntegerField(allow_null=True)


class Result(serializers.Serializer):
    id = serializers.UUIDField()
    revision = serializers.IntegerField()
    address_count = serializers.IntegerField()


def scope(user):
    member = membership_for(user)
    qs = Person.objects.filter(merged_into=None)
    return qs if member.role in ("admin", "owner") else qs.filter(owner=user)


def parse(cls, data):
    if not isinstance(data, dict) or set(data) - set(cls().fields):
        raise ValidationError("Unknown field")
    serializer = cls(data=data)
    serializer.is_valid(raise_exception=True)
    return serializer.validated_data


def page(request):
    data = parse(Query, request.query_params)
    links = (
        PersonAddress.objects.select_related("identity")
        .annotate(
            blocked=Exists(
                OutboundBlock.objects.filter(identity_id=OuterRef("identity_id"), active=True)
            ),
            opted_out=Exists(Suppression.objects.filter(recipient_key=OuterRef("identity_id"))),
        )
        .order_by("-primary", "identity_id")
    )
    people = (
        scope(request.user)
        .filter(name__icontains=data["q"])
        .prefetch_related(Prefetch("addresses", queryset=links))
        .order_by("name", "id")
    )
    total = people.count()
    start = data["offset"]
    return Response(
        {
            "items": PersonOutput(people[start : start + 50], many=True).data,
            "total": total,
            "next_offset": start + 50 if start + 50 < total else None,
        }
    )


def writer(user):
    member = Membership.objects.select_for_update().get(pk=membership_for(user).pk)
    if not member.active or member.role == "viewer":
        raise PermissionDenied()
    return member


def once(user, operation, data, run):
    digest = hashlib.sha256(json.dumps(data, sort_keys=True, default=str).encode()).hexdigest()
    keys = dict(actor=user, operation=operation, key=data["key"])
    previous = Receipt.objects.filter(**keys).first()
    if previous:
        if previous.digest != digest:
            raise Conflict()
        if not scope(user).filter(pk=previous.result["id"]).exists():
            raise Http404
        return Response(previous.result)
    result = run()
    audit(user, "directory." + operation, result["id"])
    Receipt.objects.create(**keys, digest=digest, result=result)
    return Response(result)


@extend_schema(parameters=[Query], responses=Page)
@api_view(["GET"])
def people(request):
    return page(request)


@extend_schema(parameters=[Query], responses=Page)
@api_view(["GET"])
def export(request):
    require_export(request.user)
    audit(request.user, "directory.export")
    return page(request)


@extend_schema(request=Create, responses=Result)
@api_view(["POST"])
@transaction.atomic
def create(request):
    writer(request.user)
    data = parse(Create, request.data)

    return once(request.user, "create", data, lambda: insert(request.user, data))


def insert(user, data):
    person = Person.objects.create(name=data["name"], language=data["language"], owner=user)
    for address in sorted(data["addresses"]):
        identity, _ = RecipientIdentity.objects.get_or_create(email=address)
        PersonAddress.objects.create(
            person=person, identity=identity, primary=address == data["addresses"][0]
        )
    return {"id": str(person.pk), "revision": 1, "address_count": len(data["addresses"])}


class Batch(serializers.Serializer):
    rows = Create(many=True, min_length=1, max_length=50)


class Outcome(serializers.Serializer):
    key = serializers.UUIDField()
    status = serializers.ChoiceField(choices=["saved", "invalid", "conflict"])
    result = Result(required=False)
    fields = serializers.ListField(child=serializers.CharField(), required=False)


@extend_schema(request=Batch, responses=Outcome(many=True))
@api_view(["POST"])
@transaction.atomic
def batch(request):
    """Retry a chunk using stable per-row keys; invalid rows can be corrected in place."""
    writer(request.user)
    rows = request.data.get("rows") if isinstance(request.data, dict) else None
    if not isinstance(rows, list) or not 1 <= len(rows) <= 50 or set(request.data) != {"rows"}:
        raise ValidationError("Supply 1–50 mapped rows")
    keys = [
        serializers.UUIDField().run_validation(row.get("key") if isinstance(row, dict) else None)
        for row in rows
    ]
    if len(set(keys)) != len(keys):
        raise ValidationError("Duplicate row key")
    outcomes = []
    for row, key in zip(rows, keys, strict=True):
        try:
            data = parse(Create, row)
        except ValidationError as error:
            fields = list(error.detail) if isinstance(error.detail, dict) else ["row"]
            outcomes.append({"key": key, "status": "invalid", "fields": fields})
            continue
        try:
            saved = once(request.user, "import", data, lambda d=data: insert(request.user, d))
        except (Conflict, Http404):
            outcomes.append({"key": key, "status": "conflict"})
        else:
            outcomes.append({"key": key, "status": "saved", "result": saved.data})
    return Response(outcomes)


@extend_schema(request=Merge, responses=Result)
@api_view(["POST"])
@transaction.atomic
def merge(request, person_id):
    writer(request.user)
    data = parse(Merge, request.data)
    data["target"] = person_id

    def run():
        pair = {
            x.pk: x
            for x in scope(request.user)
            .select_for_update()
            .filter(pk__in=[person_id, data["source"]])
            .order_by("pk")
        }
        if len(pair) != 2:
            raise Http404
        target, source = pair[person_id], pair[data["source"]]
        if target.owner_id != source.owner_id or (target.revision, source.revision) != (
            data["target_revision"],
            data["source_revision"],
        ):
            raise Conflict()
        identities = set(
            PersonAddress.objects.filter(person_id__in=list(pair)).values_list(
                "identity_id", flat=True
            )
        )
        if data["primary"] not in identities:
            raise ValidationError("Choose a primary address from these records")
        if not data["preview"]:
            target.addresses.update(primary=False)
            for identity in identities:
                PersonAddress.objects.update_or_create(
                    person=target,
                    identity_id=identity,
                    defaults={"primary": identity == data["primary"]},
                )
            for link in source.affiliations.all():
                other, created = Affiliation.objects.get_or_create(
                    person=target, company=link.company, defaults={"role": link.role}
                )
                if not created and other.role != link.role:
                    raise Conflict()
            source.merged_into = target
            for person in (source, target):
                person.revision += 1
                person.save()
        return {"id": str(target.pk), "revision": target.revision, "address_count": len(identities)}

    return Response(run()) if data["preview"] else once(request.user, "merge", data, run)
