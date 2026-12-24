import json
import resource
import time
from pathlib import Path
from uuid import uuid4

import pytest
from django.contrib.auth import get_user_model
from django.test import override_settings
from rest_framework.test import APIClient

from accounts.models import AuditEvent, Membership, Organization
from contacts.models import OutboundBlock, RecipientIdentity
from directory.models import Person
from recipient_control.models import Suppression

pytestmark = pytest.mark.django_db
base = "/api/v2/people/"


@pytest.fixture
def access():
    with override_settings(ROOT_URLCONF="directory.urls"):
        org = Organization.objects.create(name="Private")
        user = get_user_model().objects.create_user(username="a")
        member = Membership.objects.create(organization=org, user=user, role="member")
        api = APIClient()
        api.force_login(user)
        yield api, member


def create(api, name):
    payload = {"name": name, "key": str(uuid4()), "addresses": [name + "@example.org"]}
    receipt = api.post(base + "create/", payload, format="json")
    assert receipt.status_code == 200, receipt.content
    assert api.post(base + "create/", payload, format="json").json() == receipt.json()
    assert (
        api.post(base + "create/", {**payload, "name": "changed"}, format="json").status_code == 409
    )
    return receipt.json()["id"]


def test_merge_keeps_restrictions_and_conflicts(access):
    api, _ = access
    first = create(api, "First")
    second = create(api, "Second")
    identity = RecipientIdentity.objects.get(email="second@example.org")
    Suppression.objects.create(recipient_key=identity.pk)
    OutboundBlock.objects.create(identity=identity, note="private")
    route = base + first + "/merge/"
    data = {
        "source": second,
        "key": str(uuid4()),
        "primary": str(identity.pk),
        "target_revision": 1,
        "source_revision": 1,
    }
    assert api.post(route, data, format="json").json()["address_count"] == 2
    assert api.get(base).json()["total"] == 2
    data["preview"] = False
    assert api.post(route, {**data, "source_revision": 2}, format="json").status_code == 409
    receipt = api.post(route, data, format="json")
    assert receipt.status_code == 200
    assert api.post(route, data, format="json").json() == receipt.json()
    assert AuditEvent.objects.filter(action="directory.merge").count() == 1
    page = api.get(base).json()
    assert page["total"] == 1
    links = page["items"][0]["addresses"]
    assert len(links) == 2 and links[0]["primary"] and not links[1]["primary"]
    assert links[0]["blocked"] and links[0]["opted_out"]
    assert "private" not in str(page)


def test_access_and_export(access):
    api, member = access
    first = create(api, "Visible")
    other = get_user_model().objects.create_user(username="other")
    hidden = Person.objects.create(owner=other, name="Hidden")
    assert api.get(base + "export/").status_code == 403
    member.can_export = True
    member.save()
    assert api.get(base + "export/?q=Vis").json() == api.get(base + "?q=Vis").json()
    assert api.get(base).json()["total"] == 1
    payload = {
        "source": str(hidden.pk),
        "source_revision": 1,
        "target_revision": 1,
        "primary": str(uuid4()),
        "key": str(uuid4()),
    }
    assert api.post(base + first + "/merge/", payload, format="json").status_code == 404
    member.role = "viewer"
    member.save()
    assert api.post(base + "create/", {}, format="json").status_code == 403
    assert api.get(base + "export/").status_code == 403
    assert APIClient().get(base).status_code == 403
    secured = APIClient(enforce_csrf_checks=True)
    secured.force_login(member.user)
    assert secured.post(base + "create/", {}, format="json").status_code == 403


def test_resume_mapped_import_with_correction_and_permission_change(access):
    api, member = access
    rows = [
        {"key": str(uuid4()), "name": "First", "addresses": ["user@example.org"], "language": "de"},
        {"key": str(uuid4()), "name": "Next", "addresses": ["invalid"], "language": "xx"},
    ]

    def send(items):
        return api.post(base + "import/", {"rows": items}, format="json")

    assert send([rows[0], rows[0]]).status_code == 400
    assert send([rows[0]] * 51).status_code == 400
    assert not Person.objects.exists()
    first = send(rows).json()
    assert first[0]["status"] == "saved"
    assert first[1]["status"] == "invalid"
    assert set(first[1]["fields"]) == {"addresses", "language"}
    assert send(rows).json() == first
    rows[1].update(language="pl", addresses=["next@example.org"])
    second = send(rows).json()
    assert second[0] == first[0] and second[1]["status"] == "saved"
    rows[0]["name"] = "Unexpected overwrite"
    assert send(rows).json()[0]["status"] == "conflict"
    assert (
        Person.objects.count() == AuditEvent.objects.filter(action="directory.import").count() == 2
    )
    member.active = False
    member.save()
    assert send(rows).status_code == 403


def test_import_export_measurement(access, settings):
    from django.db import connection

    api, member = access
    member.can_export = True
    member.save()
    start = time.perf_counter()
    for chunk in range(10):
        rows = [
            {
                "key": str(uuid4()),
                "addresses": [f"sample{i}@example.test"],
                "name": f"Sample {i:03d}",
                "language": "pl",
            }
            for i in range(chunk * 50, (chunk + 1) * 50)
        ]
        response = api.post(base + "import/", {"rows": rows}, format="json")
        assert response.status_code == 200 and all(r["status"] == "saved" for r in response.json())
    imported = time.perf_counter()
    ids = set()
    for offset in range(0, 500, 50):
        query = {"offset": offset, "q": "Sample"}
        listed = api.get(base, query).json()
        exported = api.get(base + "export/", query).json()
        assert listed == exported
        assert listed["next_offset"] == (offset + 50 if offset < 450 else None)
        ids.update(person["id"] for person in listed["items"])
    assert len(ids) == 500
    metrics = {
        "database": connection.vendor,
        "rows": len(ids),
        "batch": 50,
        "import_seconds": round(imported - start, 3),
        "list_and_export_seconds": round(time.perf_counter() - imported, 3),
        "pytest_process_peak_rss_kib_linux": resource.getrusage(resource.RUSAGE_SELF).ru_maxrss,
    }
    out = Path(settings.BASE_DIR) / "test-results" / "directory.json"
    out.parent.mkdir(exist_ok=True)
    out.write_text(json.dumps(metrics, indent=2))


def test_primary_company_and_role_conflicts_in_preview(access):
    api, member = access
    first, second = create(api, "First"), create(api, "Second")
    route = base + first + "/affiliations/"
    a = {"name": "Alfa", "role": "Buyer", "primary": True}
    b = {"name": "Beta", "role": "Owner", "primary": False}
    payload = {"revision": 1, "key": str(uuid4()), "companies": [a, b]}

    def put(items):
        return api.put(route, dict(payload, companies=items), format="json")

    assert put([b]).status_code == 400
    assert put([a, dict(b, name="ALFA")]).status_code == 400
    assert put([a, b]).json()["revision"] == 2
    assert put([a, b]).json()["revision"] == 2
    assert api.put(route, dict(payload, key=str(uuid4())), format="json").status_code == 409
    route = base + second + "/affiliations/"
    payload["key"] = str(uuid4())
    assert put([dict(a, role="Director")]).status_code == 200
    before = api.get(base).json()["items"]
    assert before[0]["affiliations"][0]["primary"]
    merge = {
        "key": str(uuid4()),
        "source": second,
        "target_revision": 2,
        "source_revision": 2,
        "primary": before[0]["addresses"][0]["id"],
    }
    for preview in (True, False):
        assert (
            api.post(
                base + first + "/merge/", dict(merge, preview=preview), format="json"
            ).status_code
            == 409
        )
    assert api.get(base).json()["items"] == before
    member.role = "viewer"
    member.save()
    assert put([]).status_code == 403


def test_private_audiences_filter_scoped_export_and_blocked_addresses(access):
    from contacts.models import CustomField

    api, member = access
    member.can_export = True
    member.save()
    CustomField.objects.create(key="score", label="Score", kind="number")
    payload = {
        "key": str(uuid4()),
        "name": "Beta",
        "addresses": ["beta@example.org"],
        "country": "nl",
        "language": "en",
        "custom": {"score": True},
    }
    assert api.post(base + "create/", payload, format="json").status_code == 400
    payload.update(custom={"score": 5}, tags=["VIP", "vip"])
    first = api.post(base + "create/", payload, format="json").json()["id"]
    second = create(api, "Second")
    route = "/api/v2/audiences/"

    def save(name, **kwargs):
        return api.post(route, dict(name=name, **kwargs), format="json")

    manual = save("Manual", members=[first, second]).json()["id"]
    dynamic = save(
        "Dynamic",
        rules=[
            [{"field": "country", "value": "NL"}, {"field": "blocked", "value": "no"}],
            [{"field": "name", "value": "second"}],
        ],
    ).json()["id"]
    assert save("Bad", rules=[[]]).status_code == 400

    def read(group):
        data = api.get(base, {"audience": group}).json()
        assert api.get(base + "export/", {"audience": group}).json() == data
        return data["items"]

    assert len(read(dynamic)) == 2
    assert read(manual)[0]["tags"] == ["vip"]
    assert read(manual)[0]["custom"] == {"score": 5}
    Suppression.objects.create(
        recipient_key=RecipientIdentity.objects.get(email="beta@example.org").pk
    )
    assert [row["id"] for row in read(dynamic)] == [second]
    assert len(read(manual)) == 2
    other = get_user_model().objects.create_user(username="outsider")
    Membership.objects.create(user=other, organization=member.organization, role="member")
    api.force_login(other)
    assert api.get(route).json() == []
    assert api.get(base, {"audience": manual}).status_code == 404
    assert save("Hidden", members=[first]).status_code == 404


def test_merge_requires_exact_field_choices_and_preserves_false_and_zero(access):
    api, _ = access
    target = create(api, "Left")
    source = create(api, "Right")
    left = {"region": "PL", "active": True, "score": 0}
    right = {"region": "DE", "active": False, "score": 2, "extra": "only"}
    Person.objects.filter(pk=target).update(custom=left)
    Person.objects.filter(pk=source).update(custom=right)
    route = base + target + "/merge/"
    payload = {
        "source": source,
        "key": str(uuid4()),
        "primary": str(RecipientIdentity.objects.get(email="left@example.org").pk),
        "target_revision": 1,
        "source_revision": 1,
    }
    choices = {"region": "source", "active": "source", "score": "target"}

    def send(mapping, preview):
        data = dict(payload, custom_choices=mapping, preview=preview)
        return api.post(route, data, format="json")

    for preview in (True, False):
        assert send({}, preview).status_code == 409
        assert send(dict(choices, extra="target"), preview).status_code == 409
        assert send(dict(choices, score="other"), preview).status_code == 400
    assert send(choices, True).status_code == 200
    assert Person.objects.get(pk=target).custom == left
    assert send(choices, False).status_code == 200
    assert send(dict(choices, score="source"), False).status_code == 409
    assert Person.objects.get(pk=target).custom == {
        "region": "DE",
        "active": False,
        "score": 0,
        "extra": "only",
    }


def test_field_definition_roles_counts_and_revisioned_value_replacement(access):
    api, member = access
    target = create(api, "FieldTest")
    route = base + target + "/custom/"
    fields = "/api/v2/fields/"
    definition = {"key": "priority", "label": "Priority", "kind": "choice", "options": ["A", "B"]}

    def role(name):
        member.role = name
        member.save(update_fields=["role"])

    assert api.post(fields, definition, format="json").status_code == 403
    role("admin")
    assert api.post(fields, definition, format="json").status_code == 201
    role("member")
    payload = {"key": str(uuid4()), "revision": 1, "custom": {"priority": "A"}}

    def update(**changes):
        return api.put(route, dict(payload, **changes), format="json")

    assert update(custom={"priority": "C"}).status_code == 400
    assert update().json()["revision"] == 2
    assert update().json()["revision"] == 2
    assert update(key=str(uuid4())).status_code == 409
    assert "usage_count" not in api.get(fields).json()[0]
    role("viewer")
    assert update().status_code == 403
    role("admin")
    assert api.get(fields).json()[0]["usage_count"] == 1
    change = dict(definition, revision=1, label="Renamed")
    assert api.patch(fields, dict(change, options=["B"]), format="json").status_code == 400
    assert api.patch(fields, change, format="json").status_code == 200
    assert api.patch(fields, change, format="json").status_code == 409
    assert update(key=str(uuid4()), revision=2, custom={}).status_code == 200
    assert api.get(fields).json()[0]["usage_count"] == 0
    assert AuditEvent.objects.filter(action="directory.custom").count() == 2


def test_private_audience_replacement_merge_and_delete_are_revisioned(access):
    api, member = access
    target, source = create(api, "Ada"), create(api, "Bea")
    base_route = "/api/v2/audiences/"
    group = api.post(base_route, {"name": "My list", "members": [source]}, format="json").json()
    route = base_route + group["id"] + "/"
    change = {
        "name": "New",
        "revision": 1,
        "rules": [[{"field": "name", "value": "Ada"}]],
        "members": [],
    }
    other = get_user_model().objects.create_user(username="second-owner")
    Membership.objects.create(user=other, organization=member.organization, role="admin")
    api.force_login(other)
    assert api.put(route, change, format="json").status_code == 404
    assert api.delete(route + "?revision=1").status_code == 404
    api.force_login(member.user)
    merge = {
        "source": source,
        "target_revision": 1,
        "source_revision": 1,
        "key": str(uuid4()),
        "preview": False,
        "primary": str(RecipientIdentity.objects.get(email="ada@example.org").pk),
    }
    assert api.post(base + target + "/merge/", merge, format="json").status_code == 200
    updated = api.get(base_route).json()[0]
    assert updated["revision"] == 2 and updated["members"] == [target]
    assert api.put(route, change, format="json").status_code == 409
    assert api.put(route, {"name": "clear", "revision": 2}, format="json").status_code == 400
    change["revision"] = 2
    saved = api.put(route, change, format="json").json()
    assert saved["members"] == [] and saved["revision"] == 3
    assert api.get(base, {"audience": group["id"]}).json()["total"] == 1
    assert api.delete(route + "?revision=2").status_code == 409
    assert api.delete(route + "?revision=3").status_code == 204
    assert api.get(base, {"audience": group["id"]}).status_code == 404
    assert api.get(base).json()["total"] == 1
    assert AuditEvent.objects.filter(action="directory.audience_deleted").count() == 1
