from concurrent.futures import ThreadPoolExecutor
from threading import Barrier

import pytest
from django.contrib.auth import get_user_model
from django.db import connection, connections, transaction
from rest_framework.exceptions import PermissionDenied, ValidationError

from accounts.models import AuditEvent, Membership, Organization
from contacts.models import Company, Contact, ContactNote, OutboundBlock, RecipientIdentity
from directory.legacy import apply_legacy_review, map_legacy_contacts, review_legacy_contacts
from directory.models import Affiliation, AffiliationChange, CompanyInbox, Person, PersonAddress
from directory.views import Conflict, scope
from recipient_control.models import RecipientLink, Suppression

pytestmark = pytest.mark.django_db


@pytest.fixture
def sample():
    user = get_user_model().objects.create_user(username="adam")
    org = Organization.objects.create(name="Port")
    Membership.objects.create(user=user, organization=org, role="admin")
    company = Company.objects.create(name="Port", name_key="port")
    rows = []
    for n in range(3):
        identity = RecipientIdentity.objects.create(email=f"anna{n}@port.example")
        contact = Contact.objects.create(identity=identity, name="Anna", company_record=company)
        rows.append((contact.pk, contact.revision))
    ContactNote.objects.create(contact_id=rows[0][0], author=user, text="Rozmowa")
    OutboundBlock.objects.create(identity_id=rows[1][0], updated_by=user, note="Internal")
    Suppression.objects.create(recipient_key=rows[2][0])
    return user, [rows[:2], rows[2:]]


def test_preview_rolls_back_then_explicit_groups_preserve_history_and_restrictions(sample):
    user, plan = sample
    before = AuditEvent.objects.count()
    expected = {
        "people": 2,
        "addresses": 3,
        "affiliations": 2,
        "notes": 1,
        "blocks": 1,
        "opt_outs": 1,
    }
    assert map_legacy_contacts(user, plan) == expected
    assert not Person.objects.exists()
    assert AuditEvent.objects.count() == before
    assert map_legacy_contacts(user, plan, commit=True) == expected
    assert Person.objects.filter(name="Anna").count() == 2
    assert Affiliation.objects.filter(primary=True).count() == 2
    assert PersonAddress.objects.count() == 3
    assert PersonAddress.objects.filter(primary=True).count() == 2
    first = PersonAddress.objects.get(identity_id=plan[0][0][0])
    assert first.primary and first.person.addresses.count() == 2
    assert ContactNote.objects.get().contact_id == first.identity_id
    assert OutboundBlock.objects.get().identity_id == plan[0][1][0]
    assert Suppression.objects.get().recipient_key == plan[1][0][0]
    assert AuditEvent.objects.filter(action="directory.legacy_mapping").count() == 2
    with pytest.raises(Conflict):
        map_legacy_contacts(user, plan, commit=True)
    assert Person.objects.count() == 2


@pytest.mark.parametrize(
    "change", ["name", "revision", "archived", "duplicate", "role", "language"]
)
def test_mapping_rechecks_every_row_and_admin_before_commit(sample, change):
    user, plan = sample
    plan.reverse()
    map_legacy_contacts(user, plan)
    row = Contact.objects.filter(pk=plan[-1][-1][0])
    error = Conflict
    if change == "name":
        row.update(name="Maria")
    elif change == "revision":
        row.update(revision=2)
    elif change == "archived":
        row.update(state="archived")
    elif change == "duplicate":
        plan.append(plan[0])
        error = ValidationError
    elif change == "role":
        Membership.objects.filter(user=user).update(role="member")
        error = PermissionDenied
    else:
        row.update(language="de")
    with pytest.raises(error):
        map_legacy_contacts(user, plan, commit=True)
    assert not Person.objects.exists()
    assert not Affiliation.objects.exists()
    assert not PersonAddress.objects.exists()
    assert not AuditEvent.objects.filter(action="directory.legacy_mapping").exists()
    assert Contact.objects.count() == 3


def test_rehearsal_preserves_full_rows_visibility_and_multiple_employers(sample):
    user, plan = sample
    member = get_user_model().objects.create_user(username="ewa")
    Membership.objects.create(user=member, organization=Organization.objects.get(), role="member")
    existing = Person.objects.create(owner=member, name="Anna", phone="+48000000000")
    second = Company.objects.create(name="Marina", name_key="marina")
    secondary = plan[0][1][0]
    Contact.objects.filter(pk=secondary).update(company_record=second)
    ContactNote.objects.create(contact_id=secondary, author=member, text="Marina")
    models = (
        RecipientIdentity,
        Company,
        Contact,
        ContactNote,
        OutboundBlock,
        Suppression,
        Person,
        PersonAddress,
        Affiliation,
        AffiliationChange,
        AuditEvent,
    )

    def snapshot():
        return {model: list(model.objects.order_by("pk").values()) for model in models}

    before = snapshot()
    preview = map_legacy_contacts(user, plan)
    assert preview["affiliations"] == 3
    assert preview["notes"] == 2
    assert snapshot() == before
    with transaction.atomic():
        assert map_legacy_contacts(user, plan, commit=True) == preview
        assert scope(member).get() == existing
        assert scope(user).count() == 3
        person = PersonAddress.objects.get(identity_id=secondary).person
        assert person.affiliations.get(primary=True).company.name == "Port"
        assert person.affiliations.get(primary=False).company == second
        assert person.addresses.get(primary=False).identity_id == secondary
        change = AffiliationChange.objects.get(person=person)
        assert change.operation == "legacy" and change.before == []
        assert len(change.after) == 2
        mapped = snapshot()
        for model in (RecipientIdentity, Company, Contact, ContactNote, OutboundBlock, Suppression):
            assert mapped[model] == before[model]
        transaction.set_rollback(True)
    assert snapshot() == before
    assert scope(member).get() == existing
    assert map_legacy_contacts(user, plan) == preview


@pytest.mark.parametrize("plan", [True, [None], [[None]], [[([], 1)]], [["ab"]], [[("x",)]]])
def test_malformed_mapping_never_creates_partial_directory(sample, plan):
    user, _ = sample
    with pytest.raises(ValidationError):
        map_legacy_contacts(user, plan, commit=True)
    assert not Person.objects.exists()
    assert not AuditEvent.objects.filter(action="directory.legacy_mapping").exists()


def test_company_inbox_added_after_preview_blocks_the_whole_plan(sample):
    user, plan = sample
    assert map_legacy_contacts(user, plan)["addresses"] == 3
    key = plan[-1][0][0]
    inbox = CompanyInbox.objects.create(identity_id=key, company=Company.objects.get())
    with pytest.raises(Conflict):
        map_legacy_contacts(user, plan, commit=True)
    assert CompanyInbox.objects.get() == inbox
    assert Suppression.objects.get().recipient_key == key
    assert not Person.objects.exists()
    assert not PersonAddress.objects.exists()
    assert not AffiliationChange.objects.exists()
    assert not AuditEvent.objects.filter(action="directory.legacy_mapping").exists()


@pytest.mark.django_db(transaction=True)
def test_overlapping_plans_cannot_split_a_reviewed_assignment(sample):
    if connection.vendor != "postgresql":
        pytest.skip("Requires PostgreSQL row locks")
    first, plan = sample
    second = get_user_model().objects.create_user(username="ewa")
    Membership.objects.create(user=second, organization=Organization.objects.get(), role="admin")
    left, shared = plan[0]
    right = plan[1][0]
    choices = [(first, [left, shared]), (second, [right, shared])]
    ready = Barrier(2, timeout=10)

    def commit(choice):
        user, group = choice
        try:
            assert map_legacy_contacts(user, [group])["addresses"] == 2
            ready.wait()
            try:
                map_legacy_contacts(user, [group], commit=True)
            except Conflict:
                return False
            return True
        finally:
            connections.close_all()

    with ThreadPoolExecutor(2) as pool:
        results = list(pool.map(commit, choices))
    assert results.count(True) == 1
    winner, group = choices[results.index(True)]
    person = Person.objects.get()
    assert person.owner == winner
    assert person.addresses.get(primary=True).identity_id == group[0][0]
    assert person.addresses.get(primary=False).identity_id == shared[0]
    assert PersonAddress.objects.count() == 2
    assert AffiliationChange.objects.get().person == person
    assert AuditEvent.objects.filter(action="directory.legacy_mapping").count() == 1
    assert OutboundBlock.objects.get().identity_id == shared[0]
    assert Suppression.objects.get().recipient_key == right[0]
    assert ContactNote.objects.get().contact_id == left[0]


@pytest.mark.parametrize("commit", [False, True])
@pytest.mark.parametrize(
    "defect", ["address", "company", "primary", "owner", "name", "custom", "phone", "country"]
)
def test_mapping_rejects_equal_totals_with_wrong_links(sample, monkeypatch, commit, defect):
    from directory import legacy

    user, plan = sample
    other = get_user_model().objects.create_user(username="ewa")
    company = Company.objects.create(name="Marina", name_key="marina")
    original = legacy.record_affiliations
    saved = []

    def inject(actor, person, operation, before):
        original(actor, person, operation, before)
        saved.append(person)
        if len(saved) != 2:
            return
        if defect == "address":
            PersonAddress.objects.filter(primary=False).update(person=person)
        elif defect == "company":
            Affiliation.objects.filter(person=person).update(company=company)
        elif defect == "primary":
            saved[0].addresses.filter(primary=True).update(primary=False)
            saved[0].addresses.filter(identity_id=plan[0][1][0]).update(primary=True)
        elif defect == "name":
            Person.objects.filter(pk=person.pk).update(name="Another person")
        elif defect == "custom":
            Person.objects.filter(pk=person.pk).update(custom={"new": True})
        elif defect == "phone":
            Person.objects.filter(pk=person.pk).update(phone="+48 000 000 000")
        elif defect == "country":
            Person.objects.filter(pk=person.pk).update(country="PL")
        else:
            Person.objects.filter(pk=person.pk).update(owner=other)
        assert PersonAddress.objects.count() == 3
        assert Affiliation.objects.count() == 2

    monkeypatch.setattr(legacy, "record_affiliations", inject)
    with pytest.raises(Conflict, match="Stored assignments"):
        map_legacy_contacts(user, plan, commit=commit)
    assert len(saved) == 2
    assert not Person.objects.exists()
    assert not PersonAddress.objects.exists()
    assert not Affiliation.objects.exists()
    assert not AffiliationChange.objects.exists()
    assert not AuditEvent.objects.filter(action="directory.legacy_mapping").exists()
    assert OutboundBlock.objects.get().identity_id == plan[0][1][0]
    assert Suppression.objects.get().recipient_key == plan[1][0][0]
    assert ContactNote.objects.get().contact_id == plan[0][0][0]


@pytest.mark.parametrize("commit", [False, True])
@pytest.mark.parametrize("defect", ["email", "contact", "note", "block", "opt_out", "link"])
def test_mapping_rejects_source_drift_without_count_changes(sample, monkeypatch, commit, defect):
    from django.utils import timezone

    from directory import legacy

    user, plan = sample
    first = plan[0][0][0]
    last = plan[1][0][0]
    link = RecipientLink.objects.create(
        recipient_key=first, token_ciphertext="fixture", expires_at=timezone.now()
    )
    original = legacy.record_affiliations
    before = legacy._source_records([key for group in plan for key, _ in group])

    def inject(actor, person, operation, previous):
        original(actor, person, operation, previous)
        if defect == "email":
            RecipientIdentity.objects.filter(pk=first).update(email="different@port.example")
        elif defect == "contact":
            Contact.objects.filter(pk=first).update(language="de")
        elif defect == "note":
            ContactNote.objects.update(contact_id=last)
        elif defect == "block":
            OutboundBlock.objects.update(identity_id=last)
        elif defect == "opt_out":
            Suppression.objects.update(recipient_key=first)
        else:
            RecipientLink.objects.filter(pk=link.pk).update(recipient_key=last)

    monkeypatch.setattr(legacy, "record_affiliations", inject)
    with pytest.raises(Conflict, match="Legacy records changed"):
        map_legacy_contacts(user, plan, commit=commit)
    assert legacy._source_records([key for group in plan for key, _ in group]) == before
    assert not Person.objects.exists()
    assert not AuditEvent.objects.filter(action="directory.legacy_mapping").exists()


@pytest.mark.parametrize("commit", [False, True])
@pytest.mark.parametrize("defect", ["omitted", "actor", "revision", "before", "after", "operation"])
def test_mapping_requires_the_reviewed_history_for_each_person(sample, monkeypatch, commit, defect):
    from directory import legacy

    user, plan = sample
    other = get_user_model().objects.create_user(username="history-reviewer")
    original = legacy.record_affiliations

    def inject(actor, person, operation, before):
        original(actor, person, operation, before)
        events = AffiliationChange.objects.filter(person=person)
        if defect == "omitted":
            events.delete()
        elif defect == "actor":
            events.update(actor=other)
        elif defect == "revision":
            events.update(revision=2)
        elif defect == "before":
            events.update(before=events.get().after)
        elif defect == "after":
            snapshot = events.get().after
            snapshot[0]["primary"] = False
            events.update(after=snapshot)
        else:
            events.update(operation="update")

    monkeypatch.setattr(legacy, "record_affiliations", inject)
    with pytest.raises(Conflict, match="Stored affiliation history"):
        map_legacy_contacts(user, plan, commit=commit)
    assert not Person.objects.exists()
    assert not AffiliationChange.objects.exists()
    assert not AuditEvent.objects.filter(action="directory.legacy_mapping").exists()


def test_mapping_without_company_does_not_invent_history(sample):
    user, plan = sample
    Contact.objects.update(company="", company_record=None)
    assert map_legacy_contacts(user, plan, commit=True)["affiliations"] == 0
    assert Person.objects.count() == 2
    assert not AffiliationChange.objects.exists()


@pytest.mark.parametrize("commit", [False, True])
@pytest.mark.parametrize("defect", ["company", "office", "email", "suppression", "block"])
def test_mapping_protects_office_and_restrictions(sample, monkeypatch, commit, defect):
    from directory import legacy

    user, plan = sample
    company = Company.objects.get()
    other = Company.objects.create(name="Marina", name_key="marina")
    identity = RecipientIdentity.objects.create(email="office@port.example")
    office = CompanyInbox.objects.create(identity=identity, company=company)
    refusal = Suppression.objects.create(recipient_key=identity.pk)
    block = OutboundBlock.objects.create(identity=identity, updated_by=user, note="Office")
    original = legacy.record_affiliations
    keys = [key for group in plan for key, _ in group]
    before = legacy._source_records(keys)

    def inject(actor, person, operation, previous):
        original(actor, person, operation, previous)
        if defect == "company":
            Company.objects.filter(pk=company.pk).update(notes="Different")
        elif defect == "office":
            CompanyInbox.objects.filter(pk=office.pk).update(company=other)
        elif defect == "email":
            RecipientIdentity.objects.filter(pk=identity.pk).update(email="new@port.example")
        elif defect == "suppression":
            Suppression.objects.filter(pk=refusal.pk).delete()
        else:
            OutboundBlock.objects.filter(pk=block.pk).update(active=False)

    with monkeypatch.context() as patch:
        patch.setattr(legacy, "record_affiliations", inject)
        with pytest.raises(Conflict, match="Legacy records changed"):
            map_legacy_contacts(user, plan, commit=commit)
    assert legacy._source_records(keys) == before
    assert not Person.objects.exists()
    assert not AuditEvent.objects.filter(action="directory.legacy_mapping").exists()
    counts = map_legacy_contacts(user, plan, commit=True)
    assert counts["addresses"] == 3 and counts["blocks"] == counts["opt_outs"] == 1
    assert not PersonAddress.objects.filter(identity=identity).exists()
    assert legacy._source_records(keys) == before


@pytest.mark.parametrize("commit", [False, True])
@pytest.mark.parametrize("defect", ["missing", "duplicate", "actor", "target"])
def test_directory_mapping_audit_requires_one_event_per_person(sample, monkeypatch, commit, defect):
    from directory import legacy

    user, plan = sample
    other = get_user_model().objects.create_user(username="other-operator")
    original = legacy.audit

    def inject(actor, action, target):
        if defect == "missing":
            return
        if defect == "duplicate":
            original(actor, action, target)
        if defect == "actor":
            actor = other
        if defect == "target":
            target = plan[0][0][0]
        original(actor, action, target)

    monkeypatch.setattr(legacy, "audit", inject)
    with pytest.raises(Conflict, match="Mapping audit"):
        map_legacy_contacts(user, plan, commit=commit)
    assert not Person.objects.exists()
    assert not AffiliationChange.objects.exists()
    assert not AuditEvent.objects.filter(action="directory.legacy_mapping").exists()


@pytest.mark.parametrize("commit", [False, True])
@pytest.mark.parametrize("defect", ["incoming", "office", "existing"])
def test_mapping_rejects_personal_and_office_overlap(sample, monkeypatch, commit, defect):
    from directory import legacy

    user, plan = sample
    company = Company.objects.get()
    other = Company.objects.create(name="Marina", name_key="marina")
    identity = RecipientIdentity.objects.create(email="frontdesk@port.example")
    office = CompanyInbox.objects.create(identity=identity, company=company)
    original = legacy.record_affiliations
    if defect == "existing":
        old = Person.objects.create(owner=user, name="Existing")
        PersonAddress.objects.create(person=old, identity=identity, primary=True)

    def inject(actor, person, operation, previous):
        original(actor, person, operation, previous)
        if defect == "incoming":
            CompanyInbox.objects.get_or_create(identity_id=plan[0][0][0], company=other)
        elif defect == "office":
            extra = Person.objects.create(owner=user, name="Unexpected")
            PersonAddress.objects.create(person=extra, identity=identity, primary=True)

    with monkeypatch.context() as patch:
        patch.setattr(legacy, "record_affiliations", inject)
        with pytest.raises(Conflict, match="shared office"):
            map_legacy_contacts(user, plan, commit=commit)
    assert CompanyInbox.objects.get() == office
    assert Person.objects.count() == PersonAddress.objects.count() == int(defect == "existing")
    assert not AffiliationChange.objects.exists()
    assert not AuditEvent.objects.filter(action="directory.legacy_mapping").exists()
    if defect != "existing":
        assert map_legacy_contacts(user, plan, commit=True)["addresses"] == 3


@pytest.mark.parametrize("commit", [False, True])
@pytest.mark.parametrize("defect", ["label", "reference", "key"])
def test_mapping_rejects_mismatched_employer_before_writing(sample, commit, defect):
    user, plan = sample
    Contact.objects.update(company=" PORT ")
    assert map_legacy_contacts(user, plan)["affiliations"] == 2
    last = Contact.objects.filter(pk=plan[-1][0][0])
    if defect == "label":
        last.update(company="Marina")
    elif defect == "reference":
        other = Company.objects.create(name="Marina", name_key="marina")
        last.update(company_record=other)
    else:
        Company.objects.update(name_key="different")
    with pytest.raises(Conflict, match="conflicting employer"):
        map_legacy_contacts(user, plan, commit=commit)
    assert not Person.objects.exists()
    assert not PersonAddress.objects.exists()
    assert not Affiliation.objects.exists()
    assert not AffiliationChange.objects.exists()
    assert not AuditEvent.objects.filter(action="directory.legacy_mapping").exists()
    assert Contact.objects.count() == 3


@pytest.mark.parametrize(
    "change",
    ["order", "groups", "email", "note", "employer", "block", "stop", "actor", "rights", "empty"],
)
def test_review_rejects_drift_between_transactions(sample, change):
    user, plan = sample
    counts, confirmation = review_legacy_contacts(user, plan)
    assert counts["addresses"] == 3
    assert len(confirmation) == 64
    key = plan[0][0][0]
    if change == "order":
        plan[0].reverse()
    elif change == "groups":
        plan[0][1], plan[1][0] = plan[1][0], plan[0][1]
    elif change == "email":
        RecipientIdentity.objects.filter(pk=key).update(email="new@port.example")
    elif change == "note":
        ContactNote.objects.filter(contact_id=key).update(text="Po rozmowie")
    elif change == "employer":
        Company.objects.update(name="Marina", name_key="marina")
    elif change == "block":
        OutboundBlock.objects.update(note="Zmiana powodu")
    elif change == "stop":
        Suppression.objects.all().delete()
        Suppression.objects.create(recipient_key=key)
    elif change == "actor":
        user = get_user_model().objects.create_user(username="second")
        Membership.objects.create(user=user, organization=Organization.objects.get(), role="admin")
    elif change == "rights":
        Membership.objects.filter(user=user).update(security_version=2)
    else:
        confirmation = ""
    with pytest.raises(Conflict):
        apply_legacy_review(user, plan, confirmation)
    assert not Person.objects.exists()
    assert not PersonAddress.objects.exists()
    assert not AffiliationChange.objects.exists()
    assert not AuditEvent.objects.filter(action="directory.legacy_mapping").exists()
    fresh, confirmation = review_legacy_contacts(user, plan)
    assert fresh == counts
    assert apply_legacy_review(user, plan, confirmation) == fresh


@pytest.mark.parametrize("commit", [False, True])
@pytest.mark.parametrize("change", ["account", "active", "rights", "role", "removed"])
def test_mapping_rechecks_writer_at_lock(sample, monkeypatch, change, commit):
    from directory import views

    user, plan = sample
    _, confirmation = review_legacy_contacts(user, plan)
    lookup = views.membership_for

    def change_after_lookup(actor):
        member = lookup(actor)
        members = Membership.objects.filter(pk=member.pk)
        if change == "account":
            get_user_model().objects.filter(pk=actor.pk).update(is_active=False)
        elif change == "active":
            members.update(active=False)
        elif change == "rights":
            members.update(security_version=member.security_version + 1)
        elif change == "role":
            members.update(role="owner")
        else:
            members.delete()
        return member

    monkeypatch.setattr(views, "membership_for", change_after_lookup)
    with pytest.raises(PermissionDenied):
        if commit:
            apply_legacy_review(user, plan, confirmation)
        else:
            review_legacy_contacts(user, plan)
    assert not Person.objects.exists()
    assert not PersonAddress.objects.exists()
    assert not Affiliation.objects.exists()
    assert not AuditEvent.objects.filter(action="directory.legacy_mapping").exists()


@pytest.mark.parametrize("commit", [False, True])
@pytest.mark.parametrize("value", [True, False])
@pytest.mark.parametrize("change", ["second_address", "stored_person", "legacy_contact"])
def test_mapping_preserves_boolean_fields(sample, monkeypatch, commit, value, change):
    from directory import legacy

    user, plan = sample
    Contact.objects.update(custom={"parking": value})
    second = Contact.objects.filter(pk=plan[0][1][0])
    number = {"parking": int(value)}
    original = legacy.record_affiliations

    def change_after_write(actor, person, operation, before):
        original(actor, person, operation, before)
        if change == "stored_person":
            Person.objects.filter(pk=person.pk).update(custom=number)
        elif change == "legacy_contact":
            second.update(custom=number)

    if change == "second_address":
        second.update(custom=number)
    monkeypatch.setattr(legacy, "record_affiliations", change_after_write)
    with pytest.raises(Conflict):
        map_legacy_contacts(user, plan, commit=commit)
    assert not Person.objects.exists()
    assert not PersonAddress.objects.exists()
    assert not AffiliationChange.objects.exists()
    assert not AuditEvent.objects.filter(action="directory.legacy_mapping").exists()
    if change != "second_address":
        assert second.get().custom["parking"] is value


def test_mapping_keeps_boolean_and_number_distinct_regardless_of_key_order(sample):
    user, plan = sample
    Contact.objects.update(custom={"parking": True, "berths": 1})
    Contact.objects.filter(pk=plan[0][1][0]).update(custom={"berths": 1, "parking": True})
    counts, confirmation = review_legacy_contacts(user, plan)
    assert apply_legacy_review(user, plan, confirmation) == counts
    assert Person.objects.count() == 2
    for person in Person.objects.all():
        assert person.custom["parking"] is True
        assert type(person.custom["berths"]) is int
