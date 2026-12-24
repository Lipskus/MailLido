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
