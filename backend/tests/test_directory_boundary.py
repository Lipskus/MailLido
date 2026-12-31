import uuid

import pytest
from django.contrib.auth import get_user_model
from django.db import connection, transaction
from django.http import Http404
from django.test import Client, override_settings
from rest_framework.exceptions import PermissionDenied

from accounts.models import AuditEvent, Membership, Organization
from contacts.models import Company, Contact, OutboundBlock, RecipientIdentity
from directory.history import affiliation_history
from directory.inboxes import register_inbox
from directory.legacy import apply_legacy_review, review_legacy_contacts
from directory.models import Affiliation, Audience, Person, PersonAddress, Receipt
from directory.views import Conflict
from recipient_control.models import Suppression

pytestmark = [pytest.mark.django_db, pytest.mark.urls("directory.urls")]
base = "/api/v2/people/"


def operator(org, name):
    user = get_user_model().objects.create_user(username=name)
    Membership.objects.create(user=user, organization=org, role="member")
    client = Client()
    client.force_login(user)
    return user, client


def person(client, addresses):
    response = client.post(
        base + "create/",
        {"key": str(uuid.uuid4()), "name": "Anna Nowak", "addresses": addresses},
        content_type="application/json",
    )
    assert response.status_code == 200
    return response.json()["id"]


def link(client, identifier, roles, revision=1):
    return client.put(
        f"{base}{identifier}/affiliations/",
        {
            "key": str(uuid.uuid4()),
            "revision": revision,
            "companies": [
                {"name": name, "role": role, "primary": index == 0}
                for index, (name, role) in enumerate(roles)
            ],
        },
        content_type="application/json",
    )


def test_two_annas_three_addresses_two_companies_and_revoked_writes():
    org = Organization.objects.create(name="Port")
    _, adam = operator(org, "adam")
    user, ewa = operator(org, "ewa")
    first = person(adam, ["anna@port.example"])
    second = person(ewa, ["zakupy@port.example", "anna@marina.example"])
    assert link(adam, first, [("Port", "Sales")]).status_code == 200
    roles = [("Port", "Purchasing"), ("Marina", "Manager")]
    assert link(ewa, second, roles).status_code == 200
    assert link(adam, second, roles, 2).status_code == 404
    assert link(ewa, second, roles, 1).status_code == 409
    for client, identifier in [(adam, first), (ewa, second)]:
        results = client.get(base, {"q": "Anna"}).json()
        assert results["total"] == 1
        assert results["items"][0]["id"] == identifier
    selected = ewa.get(base).json()["items"][0]
    assert [a["email"] for a in selected["addresses"]] == [
        "zakupy@port.example",
        "anna@marina.example",
    ]
    assert [a["role"] for a in selected["affiliations"]] == ["Purchasing", "Manager"]
    Membership.objects.filter(user=user).update(role="viewer")
    assert link(ewa, second, [], 2).status_code == 403
    assert ewa.get(base).json()["items"][0] == selected


def test_merge_confirmation_detects_changes_and_retains_source_restrictions():
    org = Organization.objects.create(name="Port")
    user, client = operator(org, "adam")
    other = Client()
    other.force_login(user)
    target = person(client, ["anna@port.example"])
    source = person(client, ["zakupy@port.example"])
    primary = RecipientIdentity.objects.get(email="anna@port.example")
    alternate = RecipientIdentity.objects.get(email="zakupy@port.example")
    OutboundBlock.objects.create(identity=alternate, updated_by=user, note="Requested")
    group = Audience.objects.create(owner=user, name="Mariny")
    group.members.add(source)
    url = f"{base}{target}/merge/"
    data = {
        "source": source,
        "source_revision": 1,
        "target_revision": 1,
        "primary": str(primary.pk),
        "key": str(uuid.uuid4()),
    }

    def submit(**changes):
        return client.post(url, data | changes, content_type="application/json")

    assert submit().status_code == 200
    assert link(other, source, [("Port", "Office")]).status_code == 200
    assert submit(preview=False).status_code == 409
    assert not Person.objects.filter(merged_into_id=target).exists()
    assert link(other, target, [("Port", "Sales")]).status_code == 200
    data.update(source_revision=2, target_revision=2)
    assert submit().status_code == 409
    assert link(other, source, [("Marina", "Office")], 2).status_code == 200
    data.update(source_revision=3)
    assert submit().json()["address_count"] == 2
    previous = affiliation_history(user, target)
    assert len(previous) == 1
    saved = submit(preview=False)
    assert saved.status_code == 200
    assert submit(preview=False).json() == saved.json()
    history = affiliation_history(user, target)
    assert len(history) == 2 and history[0] == previous[0]
    assert history[1]["operation"] == "merge"
    assert history[1]["before"] == history[0]["after"]
    assert len(history[1]["after"]) == 2
    assert AuditEvent.objects.filter(action="directory.merge").count() == 1
    assert str(group.members.get().pk) == target
    assert Person.objects.get(pk=source).merged_into_id == uuid.UUID(target)
    Suppression.objects.create(recipient_key=alternate.pk)
    page = other.get(base).json()
    assert page["total"] == 1
    profile = page["items"][0]
    assert profile["id"] == target
    assert len(profile["affiliations"]) == 2
    main, old = profile["addresses"]
    assert main["primary"] and main["email"] == primary.email
    assert not old["primary"] and old["email"] == alternate.email
    assert old["blocked"] and old["opted_out"]


def test_phone_only_import_retries_visibility_and_merge_into_email_record():
    org = Organization.objects.create(name="Port")
    _, client = operator(org, "adam")
    _, other = operator(org, "ewa")
    row = {"key": str(uuid.uuid4()), "name": "Anna Nowak", "addresses": []}
    phone = "+48 000 000 123"

    def upload(**changes):
        response = client.post(
            base + "import/", {"rows": [row | changes]}, content_type="application/json"
        )
        assert response.status_code == 200
        return response.json()[0]

    assert upload()["status"] == "invalid"
    assert upload(phone="+++123")["status"] == "invalid"
    saved = upload(phone=phone)
    assert saved["result"]["address_count"] == 0
    assert upload(phone=phone) == saved
    assert upload(phone="+48 000 000 456")["status"] == "conflict"
    assert not RecipientIdentity.objects.exists()
    assert other.get(base, {"q": phone}).json()["total"] == 0
    profile = client.get(base, {"q": phone}).json()["items"][0]
    assert profile["addresses"] == [] and profile["phone"] == phone
    target = person(client, ["anna@port.example"])
    address = RecipientIdentity.objects.get(email="anna@port.example")
    Suppression.objects.create(recipient_key=address.pk)
    data = {
        "source": profile["id"],
        "source_revision": 1,
        "target_revision": 1,
        "primary": None,
        "preview": False,
        "key": str(uuid.uuid4()),
    }
    url = f"{base}{target}/merge/"
    assert client.post(url, data, content_type="application/json").status_code == 400
    data["primary"] = str(address.pk)
    assert client.post(url, data, content_type="application/json").status_code == 200
    result = client.get(base, {"q": phone}).json()["items"][0]
    assert result["id"] == target and result["phone"] == phone
    assert result["addresses"][0]["opted_out"]


def test_phone_only_merge_requires_agreement_and_never_creates_a_recipient():
    org = Organization.objects.create(name="Port")
    _, client = operator(org, "adam")

    def create(phone):
        data = {"key": str(uuid.uuid4()), "name": "Anna", "addresses": [], "phone": phone}
        return client.post(base + "create/", data, content_type="application/json").json()["id"]

    target = create("+48 000 000 123")
    url = f"{base}{target}/merge/"
    data = {
        "source": create("+48 000 000 456"),
        "source_revision": 1,
        "target_revision": 1,
        "primary": None,
        "preview": False,
        "key": str(uuid.uuid4()),
    }
    assert client.post(url, data, content_type="application/json").status_code == 409
    assert not Person.objects.filter(merged_into_id=target).exists()
    data["source"] = create("+48 000 000 123")
    result = client.post(url, data, content_type="application/json")
    assert result.status_code == 200
    assert result.json()["address_count"] == 0
    assert not RecipientIdentity.objects.exists()


def test_office_identity_rejects_personal_import_without_partial_rows():
    org = Organization.objects.create(name="Port")
    user, client = operator(org, "adam")
    company = Company.objects.create(name="Port", name_key="port")
    Membership.objects.filter(user=user).update(role="admin")
    inbox = register_inbox(user, company.pk, "biuro@port.example")
    Membership.objects.filter(user=user).update(role="member")
    row = {
        "name": "Anna",
        "key": str(uuid.uuid4()),
        "addresses": ["anna@port.example", "BIURO@port.example"],
    }
    res = client.post(base + "create/", row, content_type="application/json")
    assert res.status_code == 409
    res = client.post(base + "import/", {"rows": [row]}, content_type="application/json")
    assert res.json()[0]["status"] == "conflict"
    assert not Person.objects.exists()
    assert RecipientIdentity.objects.get().pk == inbox.pk
    row["addresses"].pop()
    res = client.post(base + "import/", {"rows": [row]}, content_type="application/json")
    assert res.json()[0]["status"] == "saved"
    assert Person.objects.get().addresses.count() == 1


def test_rehearse_two_legacy_addresses_then_roll_back_with_history_and_blocks():
    org = Organization.objects.create(name="Port")
    user, client = operator(org, "adam")
    _, other = operator(org, "ewa")
    addresses = ["anna@port.example", "anna@marina.example"]
    csv = (
        "email,name,company,language\n"
        "anna@port.example,Anna Nowak,Port,pl\n"
        "anna@marina.example,Anna Nowak,Marina,pl\n"
    )
    with override_settings(ROOT_URLCONF="config.urls"):
        response = client.post(
            "/api/v1/contacts/import/apply/",
            {"csv": csv, "request_key": str(uuid.uuid4())},
            content_type="application/json",
        )
        assert response.json()["created"] == 2
        keys = [RecipientIdentity.objects.get(email=address).pk for address in addresses]
        Suppression.objects.create(recipient_key=keys[0])
        OutboundBlock.objects.create(identity_id=keys[1], updated_by=user, note="Internal")
        paths = [f"/api/v1/contacts/{key}/history/" for key in keys]
        note = {"text": "Spotkanie w porcie"}
        assert client.post(paths[0], note, content_type="application/json").status_code == 201
        before = [client.get(path).json() for path in paths]
        assert "Spotkanie w porcie" in str(before[0])
        assert "Spotkanie w porcie" not in str(before[1])
        assert "Internal" not in str(before)
    assert Company.objects.count() == 2
    legacy = set(Contact.objects.values_list("pk", "company_record_id", "revision"))
    audit = AuditEvent.objects.count()
    with transaction.atomic():
        # An explicit mapping, never a match inferred from the same name.
        identifier = person(client, addresses)
        roles = [("Port", "Sales"), ("Marina", "Manager")]
        assert link(client, identifier, roles).status_code == 200
        assert Person.objects.count() == 1
        assert set(Affiliation.objects.values_list("company_id", flat=True)) == {
            company for _, company, _ in legacy
        }
        assert PersonAddress.objects.count() == Affiliation.objects.count() == 2
        assert Company.objects.count() == RecipientIdentity.objects.count() == 2
        result = client.get(base).json()["items"][0]
        assert [a["id"] for a in result["addresses"]] == list(map(str, keys))
        assert [a["opted_out"] for a in result["addresses"]] == [True, False]
        assert [a["blocked"] for a in result["addresses"]] == [False, True]
        assert other.get(base).json()["total"] == 0
        with override_settings(ROOT_URLCONF="config.urls"):
            assert [client.get(path).json() for path in paths] == before
        transaction.set_rollback(True)

    assert not Person.objects.exists()
    assert not PersonAddress.objects.exists()
    assert not Affiliation.objects.exists()
    assert not Receipt.objects.exists()
    assert AuditEvent.objects.count() == audit
    assert set(Contact.objects.values_list("pk", "company_record_id", "revision")) == legacy
    assert Company.objects.count() == RecipientIdentity.objects.count() == 2
    assert Suppression.objects.get().recipient_key == keys[0]
    assert OutboundBlock.objects.get().identity_id == keys[1]
    with override_settings(ROOT_URLCONF="config.urls"):
        assert [client.get(path).json() for path in paths] == before


def test_export_rechecks_second_page_and_records_only_completed_reads():
    org = Organization.objects.create(name="Port")
    user, browser = operator(org, "adam")
    other, _ = operator(org, "ewa")
    second = Client()
    second.force_login(user)
    Person.objects.bulk_create([Person(owner=user, name=f"Port {i:02}") for i in range(51)])
    Person.objects.create(owner=other, name="Port private")
    url = base + "export/"
    member = Membership.objects.filter(user=user)
    events = AuditEvent.objects.filter(action="directory.export")
    assert browser.get(url).status_code == 403
    member.update(can_export=True)
    assert browser.get(url, {"offset": -1}).status_code == 400
    assert not events.exists()
    first = browser.get(url)
    assert first["Cache-Control"] == "no-store"
    assert first.json()["total"] == 51
    assert len(first.json()["items"]) == 50
    assert events.count() == 1
    query = {"offset": first.json()["next_offset"]}
    member.update(can_export=False)
    for client in (browser, second):
        denied = client.get(url, query)
        assert denied.status_code == 403
        assert "Port 50" not in str(denied.content)
    assert events.count() == 1
    member.update(can_export=True, role="viewer")
    assert second.get(url, query).status_code == 403
    visible = second.get(base, query)
    assert visible["Cache-Control"] == "no-store"
    assert [row["name"] for row in visible.json()["items"]] == ["Port 50"]
    member.update(role="member")
    assert second.get(url, query).json() == visible.json()
    assert events.count() == 2


def test_lookup_by_secondary_address_or_company_keeps_one_row_and_rechecks_scope():
    org = Organization.objects.create(name="Port")
    user, adam = operator(org, "adam")
    _, ewa = operator(org, "ewa")
    first = person(adam, ["anna@port.example", "zakupy@port.example"])
    second = person(ewa, ["anna@private.example"])
    assert link(adam, first, [("Port East", "Sales"), ("Port West", "Buyer")]).status_code == 200
    assert link(ewa, second, [("Port West", "Manager")]).status_code == 200
    for term in ("port", "ZAKUPY@", "West", "Anna"):
        result = adam.get(base, {"q": term})
        assert result["Cache-Control"] == "no-store"
        assert result.json()["total"] == 1
        assert [row["id"] for row in result.json()["items"]] == [first]
        assert b"private.example" not in result.content
    assert adam.get(base, {"q": "private.example"}).json()["total"] == 0
    assert ewa.get(base, {"q": "zakupy@"}).json()["total"] == 0
    member = Membership.objects.filter(user=user)
    member.update(role="admin")
    assert adam.get(base, {"q": "Port West"}).json()["total"] == 2
    assert adam.get(base + "export/", {"q": "port"}).json()["total"] == 2
    member.update(role="member", can_export=True)
    export = adam.get(base + "export/", {"q": "port"})
    assert export.json()["total"] == 1
    assert b"private.example" not in export.content
    assert adam.get(base, {"q": "Port West", "offset": 1}).json()["items"] == []
    assert link(adam, first, [("Port East", "Sales")], revision=2).status_code == 200
    assert adam.get(base, {"q": "West"}).json()["total"] == 0


def test_employer_history_retains_old_role_without_granting_access_to_another_user():
    org = Organization.objects.create(name="Port")
    user, client = operator(org, "adam")
    outsider, _ = operator(org, "ewa")
    identifier = person(client, ["anna@port.example"])
    assert link(client, identifier, [("Port", "Sales")]).status_code == 200
    assert link(client, identifier, [("Marina", "Director")], 2).status_code == 200
    assert link(client, identifier, [], 2).status_code == 409
    assert link(client, identifier, [], 3).status_code == 200
    with pytest.raises(Http404):
        affiliation_history(outsider, identifier)
    changes = affiliation_history(user, identifier)
    assert [row["revision"] for row in changes] == [2, 3, 4]
    first, second, last = changes
    assert first["before"] == [] and last["after"] == []
    assert first["after"] == second["before"]
    assert second["after"] == last["before"]
    assert first["after"][0]["role"] == "Sales"
    assert second["after"][0]["role"] == "Director"
    assert first["after"][0]["company"] != second["after"][0]["company"]
    assert not Person.objects.get(pk=identifier).affiliations.exists()
    assert "anna@port.example" not in str(changes)


def test_primary_company_change_is_idempotent_and_rolls_back_with_the_person():
    org = Organization.objects.create(name="Port")
    user, client = operator(org, "adam")
    identifier = person(client, ["anna@port.example"])
    roles = [("Port", "Owner"), ("Marina", "Director")]
    assert link(client, identifier, roles).status_code == 200
    body = {
        "key": str(uuid.uuid4()),
        "revision": 2,
        "companies": [
            {"name": name, "role": role, "primary": index == 1}
            for index, (name, role) in enumerate(roles)
        ],
    }
    with transaction.atomic():
        for _ in range(2):
            response = client.put(
                f"{base}{identifier}/affiliations/", body, content_type="application/json"
            )
            assert response.status_code == 200
        first, second = affiliation_history(user, identifier)
        assert second["before"] == first["after"]
        assert [r["role"] for r in second["after"] if r["primary"]] == ["Director"]
        transaction.set_rollback(True)
    assert len(affiliation_history(user, identifier)) == 1
    assert Person.objects.get(pk=identifier).affiliations.get(primary=True).role == "Owner"


def test_history_rechecks_current_permissions_and_never_returns_actor_or_contact_details():
    org = Organization.objects.create(name="Port")
    user, adam = operator(org, "adam")
    reviewer, ewa = operator(org, "ewa")
    identifier = person(adam, ["anna@port.example"])
    url = f"{base}{identifier}/affiliations/history/"
    assert adam.get(url).json() == {"changes": []}
    assert link(adam, identifier, [("Port", "Sales")]).status_code == 200
    assert link(adam, identifier, [("Marina", "Director")], 2).status_code == 200
    assert ewa.get(url).status_code == 404
    assert adam.post(url).status_code == 405
    access = Membership.objects.filter(user=reviewer)
    access.update(role="admin")
    result = ewa.get(url)
    assert result["Cache-Control"] == "no-store"
    first, second = result.json()["changes"]
    assert set(first) == {"before", "after", "created_at", "revision", "operation"}
    assert first["after"] == second["before"]
    assert second["after"][0]["role"] == "Director"
    assert set(second["after"][0]) == {"company", "role", "primary"}
    assert b"anna@" not in result.content and b"adam" not in result.content
    access.update(role="member")
    assert ewa.get(url).status_code == 404
    access.update(active=False)
    assert ewa.get(url).status_code == 403
    get_user_model().objects.filter(pk=user.pk).update(is_active=False)
    with pytest.raises(PermissionDenied):
        affiliation_history(user, identifier)


@pytest.mark.parametrize("change", ["role", "membership", "account", "version", "export"])
def test_discard_directory_page_when_access_changes_during_serialization(monkeypatch, change):
    from directory import views

    org = Organization.objects.create(name="Port")
    user, browser = operator(org, "adam")
    other, _ = operator(org, "ewa")
    member = Membership.objects.filter(user=user)
    member.update(role="admin")
    if change == "export":
        member.update(role="member", can_export=True)
    owner = user if change == "export" else other
    Person.objects.create(owner=owner, name="Private directory entry")
    represent = views.PersonOutput.to_representation
    seen = []

    def revoke(serializer, person):
        data = represent(serializer, person)
        seen.append(person.pk)
        if change == "role":
            member.update(role="viewer")
        elif change == "membership":
            member.update(active=False)
        elif change == "account":
            get_user_model().objects.filter(pk=user.pk).update(is_active=False)
        elif change == "version":
            member.update(security_version=2)
        else:
            member.update(can_export=False)
        return data

    with monkeypatch.context() as patch:
        patch.setattr(views.PersonOutput, "to_representation", revoke)
        url = base + "export/" if change == "export" else base
        result = browser.get(url, {"q": "Private"})
    assert len(seen) == 1
    assert result.status_code == 403
    assert b"Private directory entry" not in result.content
    assert b"next_offset" not in result.content
    assert not AuditEvent.objects.filter(action="directory.export").exists()
    if change == "role":
        assert browser.get(base).json()["total"] == 0


@pytest.mark.django_db(transaction=True)
@pytest.mark.parametrize("late_decision", ["stop", "absolute"])
def test_mapped_csv_preserves_history_across_rollback_and_reconnect(late_decision):
    org = Organization.objects.create(name="Port")
    actor, client = operator(org, "adam")
    Membership.objects.filter(user=actor).update(role="admin")
    colleague, second = operator(org, "ewa")
    csv = (
        "email,name,company,language\n"
        "anna@port.example,Anna Nowak,Port,pl\n"
        "anna@marina.example,Anna Nowak,Marina,pl\n"
    )
    with override_settings(ROOT_URLCONF="config.urls"):
        response = client.post(
            "/api/v1/contacts/import/apply/",
            {"csv": csv, "request_key": str(uuid.uuid4())},
            content_type="application/json",
        )
        assert response.json()["created"] == 2
        contacts = list(Contact.objects.order_by("-identity__email"))
        primary, alternate = contacts
        Suppression.objects.create(recipient_key=primary.pk)
        OutboundBlock.objects.create(identity_id=alternate.pk, updated_by=actor, note="Internal")
        paths = [f"/api/v1/contacts/{row.pk}/history/" for row in contacts]
        for index, path in enumerate(paths):
            note = {"text": f"Rozmowa {index}"}
            assert client.post(path, note, content_type="application/json").status_code == 201
        original = [client.get(path).json() for path in paths]

    office = register_inbox(actor, primary.company_record_id, "office@port.example")
    plan = [[(row.pk, Contact.objects.get(pk=row.pk).revision) for row in contacts]]
    counts, confirmation = review_legacy_contacts(actor, plan)
    assert counts == {
        "people": 1,
        "addresses": 2,
        "affiliations": 2,
        "notes": 2,
        "blocks": 1,
        "opt_outs": 1,
    }
    assert client.get(base).json()["total"] == 0
    with transaction.atomic():
        assert apply_legacy_review(actor, plan, confirmation) == counts
        result = client.get(base, {"q": "anna@marina.example"}).json()
        assert result["total"] == 1
        entry = result["items"][0]
        assert [row["id"] for row in entry["addresses"]] == [str(row.pk) for row in contacts]
        assert [row["blocked"] for row in entry["addresses"]] == [False, True]
        assert [row["opted_out"] for row in entry["addresses"]] == [True, False]
        assert len(entry["affiliations"]) == 2
        assert not PersonAddress.objects.filter(identity_id=office.pk).exists()
        assert second.get(base).json()["total"] == 0
        Membership.objects.filter(user=colleague).update(role="admin")
        assert second.get(base, {"q": "Marina"}).json() == result
        Membership.objects.filter(user=colleague).update(role="viewer")
        assert second.get(base, {"q": "Marina"}).json()["total"] == 0
        with override_settings(ROOT_URLCONF="config.urls"):
            assert [client.get(path).json() for path in paths] == original
        transaction.set_rollback(True)
    assert client.get(base).json()["total"] == 0
    assert not AuditEvent.objects.filter(action="directory.legacy_mapping").exists()
    with override_settings(ROOT_URLCONF="config.urls"):
        assert [client.get(path).json() for path in paths] == original
    assert apply_legacy_review(actor, plan, confirmation) == counts
    assert client.get(base, {"q": "anna@port.example"}).json()["total"] == 1

    # A committed pilot must still see later v1 decisions after a reconnect.
    assert not connection.in_atomic_block
    if connection.vendor == "postgresql":
        connection.close()
    with override_settings(ROOT_URLCONF="config.urls"):
        assert client.get(base).status_code == 404
        assert [client.get(path).json() for path in paths] == original
        if late_decision == "stop":
            Suppression.objects.create(recipient_key=alternate.pk)
        else:
            OutboundBlock.objects.create(identity_id=primary.pk, updated_by=actor, note="Late")
    if connection.vendor == "postgresql":
        connection.close()
    assert second.get(base).json()["total"] == 0
    data = client.get(base, {"q": "anna@marina.example"}).json()
    assert data["total"] == 1
    addresses = data["items"][0]["addresses"]
    assert [row["id"] for row in addresses] == [str(row.pk) for row in contacts]
    assert [row["blocked"] for row in addresses] == [late_decision == "absolute", True]
    assert [row["opted_out"] for row in addresses] == [True, late_decision == "stop"]
    with pytest.raises(Conflict):
        apply_legacy_review(actor, plan, confirmation)
    assert Person.objects.count() == 1
    assert PersonAddress.objects.count() == 2
    assert Affiliation.objects.count() == 2
    assert AuditEvent.objects.filter(action="directory.legacy_mapping").count() == 1


@pytest.mark.parametrize(
    ("urls", "path"),
    [("config.urls", "/api/v1/contacts/fields/"), ("directory.urls", "/api/v2/fields/")],
)
@pytest.mark.parametrize("change", ["role", "membership", "account", "version", "unchanged"])
def test_field_counts_recheck_access_after_last_group(monkeypatch, urls, path, change):
    from django.db.models import QuerySet

    from contacts.models import CustomField

    org = Organization.objects.create(name="Port")
    user, browser = operator(org, "adam")
    member = Membership.objects.filter(user=user)
    member.update(role="admin")
    CustomField.objects.bulk_create(
        [CustomField(key=f"berth_{i}", label=f"Dock {i}", kind="text") for i in range(65)]
    )
    aggregate = QuerySet.aggregate
    chunks = []

    def count(query, *args, **kwargs):
        data = aggregate(query, *args, **kwargs)
        if "field_0" not in kwargs:
            return data
        chunks.append(len(kwargs))
        if len(chunks) == 2:
            if change == "role":
                member.update(role="viewer")
            elif change == "membership":
                member.update(active=False)
            elif change == "account":
                get_user_model().objects.filter(pk=user.pk).update(is_active=False)
            elif change == "version":
                member.update(security_version=2)
        return data

    with override_settings(ROOT_URLCONF=urls), monkeypatch.context() as patch:
        patch.setattr(QuerySet, "aggregate", count)
        result = browser.get(path)
    assert chunks == [64, 1]
    if change == "unchanged":
        assert result.status_code == 200
        assert len(result.json()) == 65
        assert all(field["usage_count"] == 0 for field in result.json())
    else:
        assert result.status_code == 403
        assert b"usage_count" not in result.content
        assert b"berth_" not in result.content
