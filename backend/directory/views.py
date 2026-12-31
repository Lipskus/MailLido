import hashlib
import json

from django.db import transaction
from django.db.models import Exists, OuterRef, Prefetch, Q
from django.http import Http404
from drf_spectacular.utils import extend_schema
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.exceptions import APIException, PermissionDenied, ValidationError
from rest_framework.response import Response

from accounts.models import Membership
from accounts.permissions import membership_for, require_export
from accounts.security import audit
from contacts.models import Company, OutboundBlock, RecipientIdentity
from contacts.serializers import LANGUAGES, ContactInput, CustomFieldInput
from contacts.views import field_collection
from recipient_control.models import Suppression

from .history import affiliations_of, record_affiliations
from .models import Affiliation, CompanyInbox, Person, PersonAddress, Receipt


class Conflict(APIException):
    status_code = 409
    default_code = "revision_conflict"
    default_detail = "Reload the affected records"


class Attributes(serializers.Serializer):
    phone = serializers.CharField(max_length=40, required=False)
    country = serializers.RegexField(r"^[A-Za-z]{2}$", allow_blank=True, required=False)
    tags = serializers.ListField(
        child=serializers.CharField(max_length=40), max_length=30, required=False
    )
    custom = serializers.DictField(required=False)

    def validate_phone(self, value):
        digits = "".join(c for c in value if c in "0123456789")
        rest = value.removeprefix("+")
        if not 3 <= len(digits) <= 15 or any(c not in "0123456789 ()-." for c in rest):
            raise ValidationError("Invalid phone number")
        return value

    def validate_custom(self, value):
        return ContactInput().validate_custom(value)

    def validate_tags(self, value):
        return sorted({item.casefold() for item in value})

    def validate_country(self, value):
        return value.upper()


class Create(Attributes):
    key = serializers.UUIDField()
    name = serializers.CharField(max_length=160)
    language = serializers.ChoiceField(choices=LANGUAGES, allow_blank=True, default="")
    addresses = serializers.ListField(child=serializers.EmailField(max_length=254), max_length=20)

    def validate(self, attrs):
        if not attrs["addresses"] and not attrs.get("phone"):
            raise ValidationError({"addresses": "Supply a phone number or email address"})
        return attrs

    def validate_addresses(self, values):
        addresses = [v.strip().casefold() for v in values]
        if len(set(addresses)) != len(values):
            raise ValidationError("Repeated address")
        return addresses


class Merge(serializers.Serializer):
    source = serializers.UUIDField()
    source_revision = serializers.IntegerField(min_value=1)
    target_revision = serializers.IntegerField(min_value=1)
    primary = serializers.UUIDField(allow_null=True)
    key = serializers.UUIDField()
    preview = serializers.BooleanField(default=True)
    custom_choices = serializers.DictField(
        child=serializers.ChoiceField(choices=["source", "target"]), required=False
    )


class Query(serializers.Serializer):
    offset = serializers.IntegerField(min_value=0, default=0, max_value=1000000)
    audience = serializers.UUIDField(required=False)
    q = serializers.CharField(allow_blank=True, default="", max_length=160)


class AddressOutput(serializers.Serializer):
    id = serializers.UUIDField(source="identity_id")
    email = serializers.EmailField(source="identity.email")
    primary = serializers.BooleanField()
    blocked = serializers.BooleanField()
    opted_out = serializers.BooleanField()


class CompanyLink(serializers.Serializer):
    name = serializers.CharField(max_length=160)
    role = serializers.CharField(max_length=160, allow_blank=True)
    primary = serializers.BooleanField()


class CompanyOutput(CompanyLink):
    name = serializers.CharField(source="company.name")
    id = serializers.UUIDField(source="company_id")


class LinkChange(serializers.Serializer):
    revision = serializers.IntegerField(min_value=1)
    key = serializers.UUIDField()
    companies = CompanyLink(many=True, max_length=50)

    def validate_companies(self, rows):
        if rows and sum(item["primary"] for item in rows) != 1:
            raise ValidationError("Choose exactly one primary company")
        if len({item["name"].casefold() for item in rows}) != len(rows):
            raise ValidationError("Duplicate company")
        return rows


class PersonOutput(Attributes):
    id = serializers.UUIDField()
    name = serializers.CharField()
    language = serializers.CharField(allow_blank=True)
    revision = serializers.IntegerField()
    addresses = AddressOutput(many=True)
    affiliations = CompanyOutput(many=True)


class Page(serializers.Serializer):
    total = serializers.IntegerField()
    items = PersonOutput(many=True)
    next_offset = serializers.IntegerField(allow_null=True)


class Result(serializers.Serializer):
    id = serializers.UUIDField()
    revision = serializers.IntegerField()
    address_count = serializers.IntegerField()


def scope(user):
    return _member_scope(membership_for(user))


def _member_scope(member):
    qs = Person.objects.filter(merged_into=None)
    return qs if member.role in ("admin", "owner") else qs.filter(owner_id=member.user_id)


def _read_scope(member):
    return (
        member.pk,
        member.organization_id,
        member.role,
        member.security_version,
        member.can_export,
    )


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
    member = membership_for(request.user)
    people = _member_scope(member)
    term = data["q"]
    if term:
        # Keep one row per person even when several addresses and companies match.
        addresses = PersonAddress.objects.filter(
            person_id=OuterRef("pk"), identity__email__icontains=term
        )
        companies = Affiliation.objects.filter(
            person_id=OuterRef("pk"), company__name__icontains=term
        )
        people = people.filter(
            Q(name__icontains=term)
            | Q(phone__icontains=term)
            | Exists(addresses)
            | Exists(companies)
        )
    people = people.prefetch_related(
        Prefetch("addresses", queryset=links),
        Prefetch(
            "affiliations",
            queryset=Affiliation.objects.select_related("company").order_by(
                "-primary", "company_id"
            ),
        ),
    ).order_by("name", "id")
    if "audience" in data:
        from .audiences import filter_people

        people = filter_people(request.user, people, data["audience"])
    total = people.count()
    start = data["offset"]
    items = PersonOutput(people[start : start + 50], many=True).data
    # The count and prefetches are separate queries. Never deliver a page
    # assembled under an earlier membership, even when it contains no rows.
    if _read_scope(membership_for(request.user)) != _read_scope(member):
        raise PermissionDenied("Directory access changed")
    return Response(
        {
            "items": items,
            "total": total,
            "next_offset": start + 50 if start + 50 < total else None,
        }
    )


def writer(user):
    expected = membership_for(user)
    member = (
        Membership.objects.select_for_update()
        .select_related("user")
        .filter(
            pk=expected.pk,
            organization_id=expected.organization_id,
            user_id=user.pk,
            active=True,
            user__is_active=True,
            role=expected.role,
            security_version=expected.security_version,
        )
        .first()
    )
    if not member or member.role == "viewer":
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
@transaction.atomic
def export(request):
    # Role changes and exports lock the same membership through serialization.
    writer(request.user)
    require_export(request.user)
    response = page(request)
    audit(request.user, "directory.export")
    return response


@extend_schema(request=Create, responses=Result)
@api_view(["POST"])
@transaction.atomic
def create(request):
    writer(request.user)
    data = parse(Create, request.data)

    return once(request.user, "create", data, lambda: insert(request.user, data))


@transaction.atomic
def insert(user, data):
    person = Person.objects.create(
        name=data["name"],
        phone=data.get("phone", ""),
        language=data["language"],
        owner=user,
        country=data.get("country", ""),
        custom=data.get("custom", {}),
        tags=data.get("tags", []),
    )
    for address in sorted(data["addresses"]):
        identity, _ = RecipientIdentity.objects.get_or_create(email=address)
        RecipientIdentity.objects.select_for_update().get(pk=identity.pk)
        if CompanyInbox.objects.filter(pk=identity.pk).exists():
            raise Conflict("Address unavailable for a personal record")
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


@extend_schema(request=LinkChange, responses=Result)
@api_view(["PUT"])
@transaction.atomic
def affiliations(request, person_id):
    writer(request.user)
    data = parse(LinkChange, request.data)
    data["target"] = person_id

    def run():
        person = scope(request.user).select_for_update().filter(pk=person_id).first()
        if not person:
            raise Http404
        if data["revision"] != person.revision:
            raise Conflict()
        before = affiliations_of(person)
        person.affiliations.all().delete()
        for row in sorted(data["companies"], key=lambda item: item["name"].casefold()):
            company, _ = Company.objects.get_or_create(
                name_key=row["name"].casefold(), defaults={"name": row["name"]}
            )
            Affiliation.objects.create(
                person=person, company=company, role=row["role"], primary=row["primary"]
            )
        person.revision += 1
        person.save(update_fields=["revision"])
        record_affiliations(request.user, person, "edit", before)
        return {
            "id": str(person.pk),
            "revision": person.revision,
            "address_count": person.addresses.count(),
        }

    return once(request.user, "affiliations", data, run)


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
        if data["primary"] not in (identities or {None}):
            raise ValidationError("Choose a primary address from these records")
        if source.phone and target.phone and source.phone != target.phone:
            raise Conflict("Resolve conflicting phone numbers before merging")
        conflicts = {
            key
            for key, value in source.custom.items()
            if key in target.custom
            and (target.custom[key] != value or type(target.custom[key]) is not type(value))
        }
        choices = data.get("custom_choices", {})
        if set(choices) != conflicts:
            raise Conflict("Choose the source or target for each conflicting custom field")
        combined = source.custom | target.custom
        for key, side in choices.items():
            if side == "source":
                combined[key] = source.custom[key]
        if len(set(target.tags + source.tags)) > 30 or len(target.custom | source.custom) > 50:
            raise Conflict("Combined metadata exceeds limits")
        existing = {link.company_id: link for link in target.affiliations.all()}
        incoming = list(source.affiliations.all())
        for link in incoming:
            previous = existing.get(link.company_id)
            if previous and previous.role and link.role and previous.role != link.role:
                raise Conflict("Resolve conflicting company roles before merging")
        if len(set(existing) | {link.company_id for link in incoming}) > 50:
            raise Conflict("Too many company affiliations")
        if not data["preview"]:
            before = affiliations_of(target)
            target.addresses.update(primary=False)
            for identity in identities:
                PersonAddress.objects.update_or_create(
                    person=target,
                    identity_id=identity,
                    defaults={"primary": identity == data["primary"]},
                )
            for link in incoming:
                previous = existing.get(link.company_id)
                if previous is None:
                    Affiliation.objects.create(
                        person=target,
                        company_id=link.company_id,
                        role=link.role,
                        primary=link.primary and not existing,
                    )
                elif not previous.role and link.role:
                    previous.role = link.role
                    previous.save(update_fields=["role"])
            target.phone = target.phone or source.phone
            target.custom = combined
            target.tags = sorted(set(source.tags + target.tags))
            target.country = target.country or source.country
            for audience in source.audiences.select_for_update().order_by("pk"):
                audience.members.add(target)
                audience.members.remove(source)
                audience.revision += 1
                audience.save(update_fields=["revision"])
            source.merged_into = target
            for person in (source, target):
                person.revision += 1
                person.save()
            record_affiliations(request.user, target, "merge", before)
        return {"id": str(target.pk), "revision": target.revision, "address_count": len(identities)}

    return Response(run()) if data["preview"] else once(request.user, "merge", data, run)


class FieldDefinition(CustomFieldInput):
    # Counts are included only for administrators listing the directory.
    usage_count = serializers.IntegerField(required=False)


@extend_schema(methods=["GET"], responses=FieldDefinition(many=True))
@extend_schema(methods=["POST"], request=FieldDefinition, responses={201: FieldDefinition})
@extend_schema(methods=["PATCH"], request=FieldDefinition, responses=FieldDefinition)
@api_view(["GET", "POST", "PATCH"])
@transaction.atomic
def fields(request):
    if request.method != "GET":
        writer(request.user)
    return field_collection(request, scope(request.user))


class FieldValues(serializers.Serializer):
    key = serializers.UUIDField()
    revision = serializers.IntegerField(min_value=1)
    custom = serializers.DictField()

    def validate_custom(self, value):
        return ContactInput().validate_custom(value)


@extend_schema(request=FieldValues, responses=Result)
@api_view(["PUT"])
@transaction.atomic
def custom(request, person_id):
    writer(request.user)
    data = parse(FieldValues, request.data)
    data["target"] = person_id

    def run():
        person = scope(request.user).select_for_update().filter(pk=person_id).first()
        if not person:
            raise Http404
        if data["revision"] != person.revision:
            raise Conflict()
        person.custom = data["custom"]
        person.revision += 1
        person.save(update_fields=["custom", "revision"])
        return {
            "id": str(person.pk),
            "revision": person.revision,
            "address_count": person.addresses.count(),
        }

    return once(request.user, "custom", data, run)
