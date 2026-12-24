"""Shared contact records; mailbox history remains explicitly scoped."""

from django.db import transaction
from django.db.models import F
from django.shortcuts import get_object_or_404
from drf_spectacular.utils import extend_schema, inline_serializer
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response

from accounts.models import AuditEvent, Organization
from accounts.permissions import membership_for
from accounts.security import audit
from campaigns.models import SendIntent
from campaigns.recipients import stop_queued
from conversations.models import Thread
from mailboxes.access import visible_mailboxes
from sales.models import Opportunity
from sales.views import task_scope

from .models import Company, Contact, ContactNote
from .serializers import LANGUAGES
from .views import writable


class CompanyInput(serializers.Serializer):
    name = serializers.CharField(max_length=160)
    website = serializers.URLField(required=False, allow_blank=True, default="")
    industry = serializers.CharField(max_length=160, required=False, allow_blank=True, default="")
    notes = serializers.CharField(max_length=10000, required=False, allow_blank=True, default="")
    revision = serializers.IntegerField(min_value=1, required=False)


class CompanyOutput(CompanyInput):
    id = serializers.UUIDField()
    contacts = serializers.IntegerField()


class CompanyDetail(CompanyOutput):
    deals = serializers.ListField(child=serializers.DictField())
    tasks = serializers.ListField(child=serializers.DictField())


def describe_company(company):
    return {
        "id": company.pk,
        "name": company.name,
        "website": company.website,
        "industry": company.industry,
        "notes": company.notes,
        "revision": company.revision,
        "contacts": Contact.objects.filter(company_record=company).count(),
    }


@extend_schema(methods=["GET"], responses=CompanyOutput(many=True))
@extend_schema(methods=["POST"], request=CompanyInput, responses=CompanyOutput)
@api_view(["GET", "POST"])
def companies(request):
    if request.method == "POST":
        writable(request)
        serializer = CompanyInput(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        data.pop("revision", None)
        with transaction.atomic():
            Organization.objects.select_for_update().get(pk=1)
            if Company.objects.filter(name_key=data["name"].casefold()).exists():
                raise ValidationError("Company name already exists")
            company = Company.objects.create(**data, name_key=data["name"].casefold())
            audit(request.user, "company.created", company.pk)
        return Response(describe_company(company), status=201)
    try:
        start = int(request.query_params.get("offset", 0))
        if start < 0:
            raise ValueError
    except ValueError:
        raise ValidationError("Invalid offset") from None
    query = Company.objects.filter(
        name__icontains=request.query_params.get("q", "")[:160]
    ).order_by("name", "id")
    return Response([describe_company(company) for company in query[start : start + 100]])


@extend_schema(methods=["GET"], responses=CompanyDetail)
@extend_schema(methods=["PATCH"], request=CompanyInput, responses=CompanyOutput)
@extend_schema(methods=["DELETE"], request=None, responses={204: None})
@api_view(["GET", "PATCH", "DELETE"])
def company(request, company_id):
    item = get_object_or_404(Company, pk=company_id)
    if request.method == "GET":
        result = describe_company(item)
        result["deals"] = list(
            Opportunity.objects.filter(contact__company_record=item)
            .exclude(stage__in=["won", "lost"])
            .order_by("-updated_at", "pk")
            .values("id", "title", "value", "currency", "stage")[:10]
        )
        result["tasks"] = list(
            task_scope(request.user)
            .filter(contact__company_record=item, completed_at__isnull=True)
            .order_by("due_at", "pk")
            .values("id", "title", "due_at")[:10]
        )
        return Response(result)
    writable(request)
    with transaction.atomic():
        Organization.objects.select_for_update().get(pk=1)
        item = Company.objects.select_for_update().get(pk=item.pk)
        if request.method == "DELETE":
            if Contact.objects.filter(company_record=item).exists():
                raise ValidationError("Reassign linked contacts before deleting their company")
            item.delete()
            audit(request.user, "company.deleted", company_id)
            return Response(status=204)
        serializer = CompanyInput(data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        if data.pop("revision", None) != item.revision:
            return Response({"error": {"code": "revision_conflict"}}, status=409)
        if "name" in data:
            data["name_key"] = data["name"].casefold()
            if Company.objects.exclude(pk=item.pk).filter(name_key=data["name_key"]).exists():
                raise ValidationError("Company name already exists")
        for key, value in data.items():
            setattr(item, key, value)
        item.revision += 1
        item.save()
        if "name" in data:
            Contact.objects.filter(company_record=item).update(
                company=item.name, revision=F("revision") + 1
            )
        audit(request.user, "company.updated", item.pk)
    return Response(describe_company(item))


class NoteInput(serializers.Serializer):
    text = serializers.CharField(max_length=10000)


@extend_schema(methods=["POST"], request=NoteInput, responses={201: None})
@extend_schema(
    methods=["GET"],
    responses=inline_serializer(
        "ContactHistory",
        {
            "notes": serializers.ListField(),
            "conversations": serializers.ListField(),
            "submissions": serializers.ListField(),
            "opportunities": serializers.ListField(),
            "tasks": serializers.ListField(),
            "changes": serializers.ListField(),
            "exclusions": serializers.ListField(),
        },
    ),
)
@api_view(["GET", "POST"])
def history(request, contact_id):
    contact = get_object_or_404(Contact, pk=contact_id)
    if request.method == "POST":
        writable(request)
        data = NoteInput(data=request.data)
        data.is_valid(raise_exception=True)
        ContactNote.objects.create(contact=contact, author=request.user, **data.validated_data)
        audit(request.user, "contact.note_added", contact.pk)
        return Response(status=201)
    from django.db.models import Q

    from recipient_control.models import Suppression

    from .models import OutboundBlock

    exclusions = []
    suppression = Suppression.objects.filter(recipient_key=contact.pk).first()
    if suppression:
        exclusions.append(
            {"scope": "marketing", "source": suppression.source, "at": suppression.created_at}
        )
    block = OutboundBlock.objects.filter(identity_id=contact.pk).first()
    if block and block.active:
        exclusions.append({"scope": "all", "source": block.reason, "at": block.updated_at})
    if membership_for(request.user).role in {"owner", "admin"}:
        if block and block.active:
            exclusions[-1]["note"] = block.note
        for entry in (
            AuditEvent.objects.filter(
                target_id=str(contact.pk),
                action__in=["recipient.outbound_blocked", "recipient.outbound_block_cleared"],
            )
            .select_related("actor")
            .order_by("-created_at")[:50]
        ):
            exclusions.append(
                {
                    "scope": "history",
                    "source": entry.action,
                    "at": entry.created_at,
                    "actor": entry.actor.username if entry.actor else None,
                }
            )
    mailboxes = visible_mailboxes(request.user)
    return Response(
        {
            "exclusions": exclusions,
            "notes": list(
                ContactNote.objects.filter(contact=contact)
                .order_by("-created_at")
                .values("id", "text", "created_at", "author__username")[:100]
            ),
            "conversations": list(
                Thread.objects.filter(contact=contact, mailbox__in=mailboxes)
                .order_by("-updated_at")
                .values("id", "subject", "state", "updated_at")[:100]
            ),
            "submissions": list(
                SendIntent.objects.filter(contact=contact, campaign__mailbox__in=mailboxes)
                .order_by("-created_at")
                .values("id", "subject", "state", "created_at", "campaign_id", "campaign__name")[
                    :100
                ]
            ),
            "opportunities": list(
                Opportunity.objects.filter(contact=contact)
                .order_by("-created_at")
                .values("id", "title", "stage", "value", "currency", "created_at")[:100]
            ),
            "tasks": list(
                task_scope(request.user)
                .filter(Q(contact=contact) | Q(opportunity__contact=contact))
                .order_by("due_at")
                .values("id", "title", "due_at", "completed_at")[:100]
            ),
            "changes": list(
                AuditEvent.objects.filter(target_id=str(contact.pk), action__startswith="contact.")
                .order_by("-created_at")
                .values("action", "created_at")[:100]
            ),
        }
    )


class Bulk(serializers.Serializer):
    ids = serializers.ListField(child=serializers.UUIDField(), min_length=1, max_length=100)
    state = serializers.ChoiceField(choices=["active", "archived", "trash"], required=False)
    language = serializers.ChoiceField(choices=LANGUAGES, required=False)
    add_tag = serializers.CharField(max_length=40, required=False)
    remove_tag = serializers.CharField(max_length=40, required=False)


@extend_schema(
    request=Bulk,
    responses=inline_serializer("BulkContactsResult", {"updated": serializers.IntegerField()}),
)
@api_view(["POST"])
def bulk(request):
    writable(request)
    serializer = Bulk(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data
    ids = set(data.pop("ids"))
    if not data:
        raise ValidationError("Choose a bulk change")
    with transaction.atomic():
        Organization.objects.select_for_update().get(pk=1)
        contacts = list(Contact.objects.select_for_update().filter(pk__in=ids).order_by("pk"))
        if len(contacts) != len(ids):
            raise ValidationError("Contact selection changed")
        for contact in contacts:
            tags = set(contact.tags)
            if data.get("add_tag"):
                tags.add(data["add_tag"])
            if data.get("remove_tag"):
                tags.discard(data["remove_tag"])
            if len(tags) > 30:
                raise ValidationError("Contact tag limit")
            contact.tags = sorted(tags)
            for key in ("state", "language"):
                if key in data:
                    setattr(contact, key, data[key])
            contact.revision += 1
            contact.save()
            audit(request.user, "contact.bulk_updated", contact.pk)
        if data.get("state") in {"archived", "trash"}:
            stop_queued(ids, "cancelled")
    return Response({"updated": len(contacts)})


@extend_schema(
    responses=inline_serializer(
        "ContactTags", {"tags": serializers.ListField(child=serializers.CharField())}
    )
)
@api_view(["GET"])
def tags(request):
    # Tags contain no mailbox-specific content; contacts are shared within this installation.
    values = set()
    for items in Contact.objects.values_list("tags", flat=True).iterator():
        values.update(items)
    return Response({"tags": sorted(values)[:1000]})


class BlockInput(serializers.Serializer):
    blocked = serializers.BooleanField()
    note = serializers.CharField(min_length=10, max_length=1000)


@extend_schema(request=BlockInput, responses={204: None})
@api_view(["POST"])
def outbound_block(request, contact_id):
    from accounts.permissions import membership_for, require_workspace_admin
    from accounts.security import require_recent

    from .models import OutboundBlock

    require_workspace_admin(membership_for(request.user))
    require_recent(request)
    serializer = BlockInput(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data
    with transaction.atomic():
        # Serialize operator changes with queued-message creation and contact edits.
        Organization.objects.select_for_update().get(pk=1)
        contact = get_object_or_404(Contact.objects.select_for_update(), pk=contact_id)
        was_blocked = OutboundBlock.objects.filter(identity=contact.identity, active=True).exists()
        OutboundBlock.objects.update_or_create(
            identity=contact.identity,
            defaults={
                "active": data["blocked"],
                "reason": "manual",
                "note": data["note"],
                "updated_by": request.user,
            },
        )
        if data["blocked"] or was_blocked:
            # Include a queued row committed concurrently with an inbound DSN block.
            stop_queued([contact.pk], "blocked")
        audit(
            request.user,
            "recipient.outbound_blocked" if data["blocked"] else "recipient.outbound_block_cleared",
            contact.pk,
        )
    return Response(status=204)
