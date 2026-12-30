import pytest
from django.contrib.auth import get_user_model
from django.db import transaction
from rest_framework.exceptions import PermissionDenied, ValidationError

from accounts.models import AuditEvent, Membership, Organization
from contacts.models import Company, Contact, ContactNote, OutboundBlock, RecipientIdentity
from directory.legacy import map_legacy_contacts
from directory.models import Affiliation, AffiliationChange, Person, PersonAddress
from directory.views import Conflict, scope
from recipient_control.models import Suppression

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
