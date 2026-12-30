import uuid

import pytest
from django.contrib.auth import get_user_model
from django.test import Client

from accounts.models import AuditEvent, Membership, Organization
from contacts.models import OutboundBlock, RecipientIdentity
from directory.models import Audience, Person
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
    saved = submit(preview=False)
    assert saved.status_code == 200
    assert submit(preview=False).json() == saved.json()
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
