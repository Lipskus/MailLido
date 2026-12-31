"""Explicit v1 mappings in the isolated directory. No name-based identity matching."""

import json
from uuid import UUID

from django.db import transaction
from django.utils.crypto import constant_time_compare, salted_hmac
from rest_framework.exceptions import ValidationError

from accounts.models import AuditEvent, Organization
from accounts.permissions import membership_for, require_workspace_admin
from accounts.security import audit
from contacts.models import Company, Contact, ContactNote, OutboundBlock, RecipientIdentity
from recipient_control.models import RecipientLink, Suppression

from .history import record_affiliations
from .models import Affiliation, AffiliationChange, CompanyInbox, Person, PersonAddress
from .views import Conflict, writer


def _source_records(rows):
    """Compare v1 rows in memory only. Do not fetch or expose link credentials."""
    contacts = Contact.objects.filter(pk__in=rows)
    companies = Company.objects.filter(pk__in=contacts.values("company_record_id"))
    offices = CompanyInbox.objects.filter(company__in=companies)
    # Both tables reference the identity separately. Neither foreign key
    # prevents one mailbox from belonging to a company and a person.
    if (
        CompanyInbox.objects.filter(pk__in=rows).exists()
        or PersonAddress.objects.filter(identity_id__in=offices.values("identity_id")).exists()
    ):
        raise Conflict("Resolve the shared office and personal address before mapping")
    protected = set(rows) | set(offices.values_list("identity_id", flat=True))
    links = RecipientLink.objects.filter(recipient_key__in=protected).values_list(
        "handle", "recipient_key", "locale", "expires_at", "provisioned"
    )
    return [
        list(query.order_by("pk"))
        for query in (
            companies.values_list(),
            offices.values_list(),
            RecipientIdentity.objects.filter(pk__in=protected).values_list(),
            contacts.values_list(),
            ContactNote.objects.filter(contact_id__in=rows).values_list(),
            OutboundBlock.objects.filter(identity_id__in=protected).values_list(),
            Suppression.objects.filter(recipient_key__in=protected).values_list(),
            links,
        )
    ]


def _profile(record):
    # JSON booleans and numbers are distinct even though True == 1 in Python.
    return record.name, record.language, record.tags, json.dumps(record.custom, sort_keys=True)


def _verify_assignments(user, assignments, rows):
    """Read back the exact links while the migration transaction is still open."""
    saved = Person.objects.filter(pk__in=assignments, owner=user, merged_into=None, revision=1)
    # v1 does not provide a personal phone or country. Neither can be
    # inferred from a company, a mailbox or a different contact.
    people = {person.pk: _profile(person) for person in saved.filter(phone="", country="")}
    expected_addresses = set()
    expected_links = set()
    expected_history = {}
    for person_id, group in assignments.items():
        source = rows[group[0][0]]
        if people.get(person_id) != _profile(source):
            raise Conflict("Stored assignments differ from the reviewed mapping")
        employers = {}
        for index, (identity, _) in enumerate(group):
            expected_addresses.add((person_id, identity, index == 0))
            company = rows[identity].company_record_id
            if company:
                employers.setdefault(company, not employers)
        for company, primary in employers.items():
            expected_links.add((person_id, company, primary, ""))
        if employers:
            expected_history[person_id] = [
                {"company": str(company), "role": "", "primary": employers[company]}
                for company in sorted(employers)
            ]

    addresses = PersonAddress.objects.filter(person_id__in=assignments)
    links = Affiliation.objects.filter(person_id__in=assignments)
    actual_addresses = set(addresses.values_list("person_id", "identity_id", "primary"))
    actual_links = set(links.values_list("person_id", "company_id", "primary", "role"))
    if (
        actual_addresses != expected_addresses
        or actual_links != expected_links
        or PersonAddress.objects.filter(identity_id__in=rows).count() != len(rows)
    ):
        raise Conflict("Stored assignments differ from the reviewed mapping")
    # A correct current link must not conceal missing or reassigned history.
    for event in AffiliationChange.objects.filter(person_id__in=assignments):
        if (
            event.person_id not in expected_history
            or event.actor_id != user.pk
            or event.operation != "legacy"
            or event.revision != 1
            or event.before != []
            or event.after != expected_history.pop(event.person_id)
        ):
            raise Conflict("Stored affiliation history differs from the reviewed mapping")
    if expected_history:
        raise Conflict("Stored affiliation history is incomplete")
    targets = {str(person_id) for person_id in assignments}
    events = AuditEvent.objects.filter(action="directory.legacy_mapping", target_id__in=targets)
    recorded = list(events.values_list("target_id", "actor_id"))
    if len(recorded) != len(targets) or set(recorded) != {(key, user.pk) for key in targets}:
        raise Conflict("Mapping audit does not match the reviewed assignments")
    return len(people), len(actual_addresses), len(actual_links)


def review_legacy_contacts(user, groups):
    """Rehearse a plan and bind its confirmation to the exact reviewed v1 rows."""
    return _map(user, groups, commit=False, review=True)


def apply_legacy_review(user, groups, confirmation):
    """Only apply the same plan under the same administrator after a rehearsal."""
    if not isinstance(confirmation, str) or not confirmation:
        raise Conflict("Missing mapping confirmation")
    return _map(user, groups, commit=True, confirmation=confirmation)


def map_legacy_contacts(user, groups, *, commit=False):
    """Single-step test fixture. Use review/apply for the two-step migration pilot."""
    return _map(user, groups, commit=commit)


@transaction.atomic
def _map(user, groups, *, commit, review=False, confirmation=None):
    """Each ordered group contains (identity UUID, reviewed revision) pairs."""
    if type(commit) is not bool or not isinstance(groups, (list, tuple)) or not groups:
        raise ValidationError("Expected an ordered mapping plan")
    if any(not isinstance(g, (list, tuple)) or not 1 <= len(g) <= 20 for g in groups):
        raise ValidationError("Expected groups of one to twenty reviewed addresses")
    # The v1 schema enforces a single organization. Lock it before the membership.
    org = membership_for(user).organization_id
    Organization.objects.select_for_update().get(pk=org)
    member = writer(user)
    require_workspace_admin(member)
    if member.organization_id != org:
        raise Conflict()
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
    if PersonAddress.objects.filter(identity_id__in=revisions).exists():
        raise Conflict()
    contacts = Contact.objects.select_for_update().filter(pk__in=revisions).order_by("pk")
    rows = {row.pk: row for row in contacts}
    if set(rows) != set(revisions):
        raise Conflict()
    employer_ids = {row.company_record_id for row in rows.values() if row.company_record_id}
    employers = {
        item.pk: item
        for item in Company.objects.select_for_update().filter(pk__in=employer_ids).order_by("pk")
    }
    for row in rows.values():
        if row.revision != revisions[row.pk] or row.state != "active" or not row.name.strip():
            raise Conflict()
        employer = employers.get(row.company_record_id)
        if employer is None:
            if row.company or row.company_record_id:
                raise Conflict("Resolve the missing employer before mapping")
        elif employer.name.strip().casefold() != employer.name_key or (
            row.company and row.company.strip().casefold() != employer.name_key
        ):
            raise Conflict("Resolve the conflicting employer before mapping")
    original = _source_records(rows)
    if review or confirmation is not None:
        # Keep notes and addresses in memory. Emit only a keyed fingerprint.
        actor = [org, user.pk, member.pk, member.role, member.security_version]
        payload = json.dumps([actor, groups, original], default=str, sort_keys=True)
        fingerprint = salted_hmac("directory.legacy.v1", payload, algorithm="sha256").hexdigest()
        if confirmation is not None and not constant_time_compare(confirmation, fingerprint):
            raise Conflict("Mapping source changed since review")
    assignments = {}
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
        expected = _profile(source)
        for index, (key, _) in enumerate(group):
            row = rows[key]
            if _profile(row) != expected:
                raise Conflict("Resolve inconsistent contact attributes before mapping")
            PersonAddress.objects.create(person=person, identity_id=key, primary=index == 0)
            company = row.company_record_id
            if company and company not in companies:
                Affiliation.objects.create(person=person, company_id=company, primary=not companies)
                companies.append(company)
        assignments[person.pk] = group
        record_affiliations(user, person, "legacy", [])
        audit(user, "directory.legacy_mapping", person.pk)
    people, addresses, links = _verify_assignments(user, assignments, rows)
    counts = {
        "people": people,
        "addresses": addresses,
        "affiliations": links,
        "notes": ContactNote.objects.filter(contact_id__in=rows).count(),
        "blocks": OutboundBlock.objects.filter(identity_id__in=rows, active=True).count(),
        "opt_outs": Suppression.objects.filter(recipient_key__in=rows).count(),
    }
    if json.dumps(_source_records(rows), default=str, sort_keys=True) != json.dumps(
        original, default=str, sort_keys=True
    ):
        raise Conflict("Legacy records changed during mapping")
    if not commit:
        transaction.set_rollback(True)
    return (counts, fingerprint) if review else counts
