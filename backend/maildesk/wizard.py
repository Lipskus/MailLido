"""User-owned working copies and version-bound campaign decisions for the CRM."""

from django.db import transaction
from django.db.models import Exists, OuterRef, Q
from django.shortcuts import get_object_or_404
from rest_framework import serializers
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response

from accounts.permissions import lock_writer, membership_for
from accounts.security import audit
from campaigns.models import Campaign
from campaigns.serializers import CampaignInput
from campaigns.services import prepare
from contacts.models import Contact, OutboundBlock
from contacts.serializers import LANGUAGES
from mailboxes.access import require_mailbox, visible_mailboxes
from recipient_control.models import Suppression

from .models import CampaignPlan


class Edit(serializers.Serializer):
    id = serializers.UUIDField()
    version = serializers.IntegerField(min_value=0)
    action = serializers.ChoiceField(choices=["save", "sync", "prepare", "approve", "start"])
    campaign = serializers.UUIDField(allow_null=True, default=None)
    revision = serializers.IntegerField(min_value=0, default=0)
    payload = serializers.DictField(required=False)


class WorkingCopy(serializers.Serializer):
    name = serializers.CharField(max_length=160)
    category = serializers.ChoiceField(
        choices=["correspondence", "cold", "marketing", "newsletter"]
    )
    basis = serializers.CharField(max_length=1000, allow_blank=True, default="")
    confirmed = serializers.BooleanField(default=False)
    contact_ids = serializers.ListField(child=serializers.UUIDField(), max_length=200)
    mailbox_id = serializers.UUIDField(allow_null=True)
    variants = serializers.DictField()
    steps = serializers.ListField(child=serializers.DictField(), max_length=5)
    timezone = serializers.CharField(max_length=64, allow_blank=True)
    daily_limit = serializers.IntegerField()
    window_start = serializers.IntegerField()
    window_end = serializers.IntegerField()
    tracking_enabled = serializers.BooleanField(default=False)
    language_mode = serializers.ChoiceField(choices=["contact", "fixed"], default="contact")
    fixed_language = serializers.CharField(default="pl", max_length=8)
    fallback_language = serializers.CharField(default="", max_length=8, allow_blank=True)

    def validate(self, data):
        for step in [{"variants": data["variants"]}, *data["steps"]]:
            variants = step.get("variants")
            if not isinstance(variants, dict) or not isinstance(step.get("delay_days", 1), int):
                raise ValidationError("Invalid step")
            for language, v in variants.items():
                if (
                    language not in LANGUAGES
                    or not isinstance(v, dict)
                    or not all(isinstance(v.get(k), str) for k in ("subject", "text"))
                    or not isinstance(v.get("html", ""), str)
                ):
                    raise ValidationError("Invalid variant")
        return data


def snapshot(plan):
    return {
        "id": plan.pk,
        "version": plan.version,
        "revision": plan.revision,
        "campaign": plan.campaign_id,
        "approved": plan.approved,
        "state": plan.campaign.state if plan.campaign_id else "draft",
        "synced": plan.synced,
        "payload": plan.payload,
    }


def wizard(request):
    member = membership_for(request.user)
    if member.role == "viewer":
        raise PermissionDenied()
    plans = CampaignPlan.objects.filter(author=request.user, organization=member.organization)
    if request.method == "POST":
        return update(request, member, plans)
    boxes = visible_mailboxes(request.user).filter(
        mailboxgrant__user=request.user, mailboxgrant__can_send=True
    )
    plans = plans.filter(
        Q(mailbox=None) | Q(mailbox__in=boxes), Q(campaign=None) | Q(campaign__mailbox__in=boxes)
    )
    result = {
        "boxes": list(boxes.values("id", "email", "active", "daily_limit").order_by("email")),
        "plans": [
            {"id": p.pk, "name": p.payload["name"], "version": p.version}
            for p in plans.filter(
                Q(campaign=None) | Q(campaign__state__in=["draft", "prepared"])
            ).order_by("-updated")[:100]
        ],
    }
    key = request.query_params.get("plan")
    campaign = request.query_params.get("campaign")
    if key:
        result["plan"] = snapshot(
            get_object_or_404(plans, pk=serializers.UUIDField().run_validation(key))
        )
    elif campaign:
        p = (
            plans.filter(campaign_id=serializers.UUIDField().run_validation(campaign))
            .order_by("-updated")
            .first()
        )
        if p and p.campaign.revision == p.revision:
            result["plan"] = snapshot(p)
    if "plan" in result:
        ids = result["plan"]["payload"]["contact_ids"]
    elif campaign:
        c = get_object_or_404(
            Campaign,
            pk=serializers.UUIDField().run_validation(campaign),
            mailbox__in=boxes,
            kind="campaign",
        )
        ids = c.audience.values_list("pk", flat=True)
    else:
        ids = []
    result["people"] = [
        {
            "id": p.pk,
            "name": p.name,
            "email": p.identity.email,
            "company": p.company,
            "language": p.language,
            "state": p.state,
            "outbound_blocked": p.blocked,
            "suppressed": p.suppressed,
        }
        for p in Contact.objects.filter(pk__in=ids)
        .select_related("identity")
        .annotate(
            blocked=Exists(OutboundBlock.objects.filter(identity_id=OuterRef("pk"), active=True)),
            suppressed=Exists(Suppression.objects.filter(recipient_key=OuterRef("pk"))),
        )
    ]
    return Response(result)


def check_audience(ids, marketing):
    contacts = list(Contact.objects.filter(pk__in=ids, state="active"))
    if (
        not ids
        or len(contacts) != len(ids)
        or OutboundBlock.objects.filter(identity_id__in=ids, active=True).exists()
        or (marketing and Suppression.objects.filter(recipient_key__in=ids).exists())
    ):
        raise ValidationError("Review audience")
    return contacts


def sync(plan, user):
    p = plan.payload
    if not p["basis"] or not p["confirmed"]:
        raise ValidationError("Review contact rules")
    marketing = p["category"] != "correspondence"
    form = CampaignInput(data={**p, "purpose": "marketing" if marketing else "correspondence"})
    form.is_valid(raise_exception=True)
    data = dict(form.validated_data)
    if p["category"] == "cold" and (
        p["tracking_enabled"]
        or any(
            v.get("html")
            for group in [p["variants"], *(s.get("variants", {}) for s in p["steps"])]
            for v in group.values()
        )
    ):
        raise ValidationError("Plain text only")
    audience = check_audience(data.pop("contact_ids"), marketing)
    box = require_mailbox(user, data.pop("mailbox_id"), write=True)
    if plan.campaign_id:
        c = plan.campaign
        c.revision += 1
    else:
        c = Campaign(created_by=user)
    c.mailbox = box
    for field, value in data.items():
        setattr(c, field, value)
    c.save()
    c.audience.set(audience)
    plan.campaign = c
    plan.revision = c.revision
    plan.synced = True
    plan.approved = False
    audit(user, "campaign.wizard_synced", c.pk)


@transaction.atomic
def update(request, member, plans):
    form = Edit(data=request.data)
    form.is_valid(raise_exception=True)
    data = form.validated_data
    user = request.user
    lock_writer(member)
    action = data["action"]
    if data["version"]:
        plan = get_object_or_404(plans.select_for_update(), pk=data["id"])
    elif action == "save" and not CampaignPlan.objects.filter(pk=data["id"]).exists():
        plan = CampaignPlan(
            pk=data["id"],
            author=user,
            organization=member.organization,
            campaign_id=data["campaign"],
            revision=data["revision"],
        )
    else:
        return Response(status=409)
    if plan.version != data["version"]:
        return Response(status=409)
    if plan.mailbox_id:
        require_mailbox(user, plan.mailbox_id, write=True)
    if plan.campaign_id:
        c = get_object_or_404(
            Campaign.objects.select_for_update(), pk=plan.campaign_id, kind="campaign"
        )
        plan.campaign = c
        require_mailbox(user, c.mailbox_id, write=True)
        if c.revision != plan.revision or c.state != (
            "prepared" if action in ("approve", "start") else "draft"
        ):
            return Response(status=409)
    elif action not in ("save", "sync"):
        return Response(status=409)
    if action == "save":
        copy = WorkingCopy(data=data.get("payload", {}))
        copy.is_valid(raise_exception=True)
        name = copy.validated_data["name"]
        if (
            plans.exclude(pk=plan.pk).filter(payload__name__iexact=name).exists()
            or Campaign.objects.filter(
                kind="campaign", mailbox__in=visible_mailboxes(user), name__iexact=name
            )
            .exclude(pk=plan.campaign_id)
            .exists()
        ):
            return Response(status=422)
        plan.payload = dict(copy.data)
        plan.synced = False
        plan.mailbox_id = copy.validated_data["mailbox_id"]
        if plan.mailbox_id:
            require_mailbox(user, plan.mailbox_id, write=True)
        plan.approved = False
    elif action == "sync":
        sync(plan, user)
    else:
        if not plan.synced:
            return Response(status=409)
        check_audience(list(c.audience.values_list("pk", flat=True)), c.purpose == "marketing")
        if action == "prepare":
            if not plan.revision or not plan.payload["confirmed"] or not plan.payload["basis"]:
                raise ValidationError("Review contact rules")
            prepare(c.pk, user)
            c.refresh_from_db()
        elif action == "approve":
            plan.approved = True
        else:
            if not plan.approved:
                return Response(status=409)
            c.state = "running"
            c.save(update_fields=["state"])
            audit(user, "campaign.start", c.pk)
    plan.version += 1
    plan.save()
    audit(user, "wizard." + action, plan.pk)
    return Response(snapshot(plan))
