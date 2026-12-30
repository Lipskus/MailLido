"""Explicit company addresses in the private directory pilot."""

from django.db import transaction
from rest_framework import serializers

from accounts.permissions import require_workspace_admin
from accounts.security import audit
from contacts.models import Company, Contact, RecipientIdentity

from .models import CompanyInbox, PersonAddress
from .views import Conflict, writer


@transaction.atomic
def register_inbox(user, company_id, address):
    require_workspace_admin(writer(user))
    company = Company.objects.select_for_update().get(pk=company_id)
    email = serializers.EmailField(max_length=254).run_validation(address).casefold()
    identity, _ = RecipientIdentity.objects.get_or_create(email=email)
    RecipientIdentity.objects.select_for_update().get(pk=identity.pk)
    existing = CompanyInbox.objects.filter(pk=identity.pk).first()
    if existing and existing.company_id == company.pk:
        return existing
    if (
        existing
        or PersonAddress.objects.filter(identity=identity).exists()
        or Contact.objects.filter(pk=identity.pk).exists()
    ):
        raise Conflict("Resolve the existing address before linking it")
    inbox = CompanyInbox.objects.create(identity=identity, company=company)
    audit(user, "directory.company_inbox_created", identity.pk)
    return inbox
