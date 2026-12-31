"""Explicit v1 mappings in the isolated directory. No name-based identity matching."""

from uuid import UUID

from django.db import transaction
from rest_framework.exceptions import ValidationError

from accounts.models import Organization
from accounts.permissions import membership_for, require_workspace_admin
from accounts.security import audit
from contacts.models import Contact, ContactNote, OutboundBlock, RecipientIdentity
from recipient_control.models import Suppression

from .history import record_affiliations
from .models import Affiliation, CompanyInbox, Person, PersonAddress
from .views import Conflict, writer


@transaction.atomic
def map_legacy_contacts(user, groups, *, commit=False):
    """Each ordered group contains (identity UUID, reviewed revision) pairs."""
    if type(commit) is not bool or not isinstance(groups, (list, tuple)) or not groups:
        raise ValidationError("Expected an ordered mapping plan")
    if any(not isinstance(g, (list, tuple)) or not 1 <= len(g) <= 20 for g in groups):
        raise ValidationError("Expected groups of one to twenty reviewed addresses")
    # The v1 schema enforces a single organization. Lock it before the membership.
    org = membership_for(user).organization_id
    Organization.objects.select_for_update().get(pk=org)
    require_workspace_admin(writer(user))
    pairs = [pair for group in groups for pair in group]
    if any(
        not isinstance(pair, (list, tuple))
        or len(pair) != 2
        or not isinstance(pair[0], UUID)
        or type(pair[1]) is not int
        or pair[1] < 1
        for pair in pairs
    ):
        raise ValidationError("Expected identity UUID and positive reviewed revision")
    revisions = dict(pairs)
    if len(revisions) != len(pairs):
        raise ValidationError("Each address requires one revision and one assignment")
    identities = RecipientIdentity.objects.select_for_update().filter(pk__in=revisions)
    if len(list(identities.order_by("pk"))) != len(revisions):
        raise Conflict()
    if CompanyInbox.objects.filter(pk__in=revisions).exists():
        raise Conflict()
    if PersonAddress.objects.filter(identity_id__in=revisions).exists():
        raise Conflict()
    contacts = Contact.objects.select_for_update().filter(pk__in=revisions).order_by("pk")
    rows = {row.pk: row for row in contacts}
    if set(rows) != set(revisions):
        raise Conflict()
    for row in rows.values():
        if row.revision != revisions[row.pk] or row.state != "active" or not row.name.strip():
            raise Conflict()
        if row.company and not row.company_record_id:
            raise Conflict()
    links = 0
    for group in groups:
        source = rows[group[0][0]]
        companies = []
        person = Person.objects.create(
            owner=user,
            name=source.name,
            language=source.language,
            tags=source.tags,
            custom=source.custom,
        )
        for index, (key, _) in enumerate(group):
            row = rows[key]
            if (
                row.name != source.name
                or row.language != source.language
                or row.tags != source.tags
                or row.custom != source.custom
            ):
                raise Conflict("Resolve inconsistent contact attributes before mapping")
            PersonAddress.objects.create(person=person, identity_id=key, primary=index == 0)
            company = row.company_record_id
            if company and company not in companies:
                Affiliation.objects.create(person=person, company_id=company, primary=not companies)
                companies.append(company)
                links += 1
        record_affiliations(user, person, "legacy", [])
        audit(user, "directory.legacy_mapping", person.pk)
    counts = {
        "people": len(groups),
        "addresses": len(rows),
        "affiliations": links,
        "notes": ContactNote.objects.filter(contact_id__in=rows).count(),
        "blocks": OutboundBlock.objects.filter(identity_id__in=rows, active=True).count(),
        "opt_outs": Suppression.objects.filter(recipient_key__in=rows).count(),
    }
    if not commit:
        transaction.set_rollback(True)
    return counts
