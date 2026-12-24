import uuid

import pytest
from django.contrib.auth import get_user_model

from accounts.models import Membership, Organization
from contacts.models import Contact, CustomField, RecipientIdentity
from recipient_control.models import Suppression

pytestmark = pytest.mark.django_db


@pytest.fixture
def member_client(client):
    user = get_user_model().objects.create_user(username="contact-member")
    Membership.objects.create(
        user=user, organization=Organization.objects.create(name="Workspace"), role="member"
    )
    client.force_login(user)
    return client


def post(client, path, data):
    return client.post(path, data, content_type="application/json")


def test_languages_import_preview_atomic_errors_and_duplicate_policy(member_client):
    client = member_client
    data = {
        "csv": "email,name,language\nOne@example.test,Ala,pl\nbad,Bob,zz\n",
        "request_key": str(uuid.uuid4()),
    }
    preview = post(client, "/api/v1/contacts/import/preview/", data).json()
    assert preview["errors"][0]["row"] == 3
    assert not Contact.objects.exists()
    assert post(client, "/api/v1/contacts/import/apply/", data).status_code == 400
    assert not Contact.objects.exists()
    data["csv"] = "email,name,language\nOne@example.test,Ala,pl\n"
    first = post(client, "/api/v1/contacts/import/apply/", data)
    assert first.json() == {"created": 1, "updated": 0, "skipped": 0}
    assert post(client, "/api/v1/contacts/import/apply/", data).json() == first.json()
    assert Contact.objects.count() == 1
    assert RecipientIdentity.objects.get().email == "one@example.test"
    assert (
        post(
            client,
            "/api/v1/contacts/import/apply/",
            {**data, "csv": data["csv"].replace("Ala", "Bob")},
        ).status_code
        == 400
    )
    data.update(
        request_key=str(uuid.uuid4()),
        duplicate_policy="update",
        csv=data["csv"].replace("Ala", "Bob"),
    )
    assert post(client, "/api/v1/contacts/import/apply/", data).json()["updated"] == 1
    assert Contact.objects.get().name == "Bob"


def test_deletion_and_reimport_never_clear_suppression(member_client):
    client = member_client
    contact = post(
        client, "/api/v1/contacts/", {"email": "stop@example.test", "language": "de"}
    ).json()
    Suppression.objects.create(recipient_key=contact["id"])
    url = f"/api/v1/contacts/{contact['id']}/"
    assert client.delete(url).status_code == 400
    assert client.patch(url, {"state": "trash"}, content_type="application/json").status_code == 200
    assert client.delete(url).status_code == 204
    recreated = post(client, "/api/v1/contacts/", {"email": "STOP@example.test"}).json()
    assert recreated["id"] == contact["id"]
    assert recreated["suppressed"] is True


def test_viewer_cannot_mutate_and_custom_values_are_typed(member_client):
    client = member_client
    CustomField.objects.create(key="priority", label="Priority", kind="number")
    assert (
        post(
            client, "/api/v1/contacts/", {"email": "a@example.test", "custom": {"priority": True}}
        ).status_code
        == 400
    )
    assert (
        post(
            client, "/api/v1/contacts/", {"email": "a@example.test", "custom": {"unknown": "x"}}
        ).status_code
        == 400
    )
    assert (
        post(
            client, "/api/v1/contacts/", {"email": "a@example.test", "custom": {"priority": 2}}
        ).status_code
        == 201
    )
    Membership.objects.update(role="viewer")
    assert post(client, "/api/v1/contacts/", {"email": "b@example.test"}).status_code == 403
    assert (
        post(
            client, "/api/v1/contacts/import/preview/", {"csv": "email\na@example.test\n"}
        ).status_code
        == 403
    )


def test_filters_archive_mapping_and_export_formula_safety(member_client):
    client = member_client
    assert client.get("/api/v1/contacts/export/").status_code == 403
    Membership.objects.update(can_export=True)
    data = {
        "csv": "Adres,Imie,Jezyk\na@example.test,=FORMULA(),pl\nb@example.test,Bob,en\n",
        "mapping": {"email": "Adres", "name": "Imie", "language": "Jezyk"},
        "request_key": str(uuid.uuid4()),
    }
    assert post(client, "/api/v1/contacts/import/apply/", data).status_code == 200
    result = client.get("/api/v1/contacts/?language=pl").json()
    assert result["count"] == 1
    assert "'=FORMULA()" in client.get("/api/v1/contacts/export/").content.decode()
    contact = result["results"][0]
    client.patch(
        f"/api/v1/contacts/{contact['id']}/", {"state": "archived"}, content_type="application/json"
    )
    assert client.get("/api/v1/contacts/?state=archived").json()["count"] == 1
    data["request_key"] = str(uuid.uuid4())
    data["duplicate_policy"] = "update"
    post(client, "/api/v1/contacts/import/apply/", data)
    assert Contact.objects.get(pk=contact["id"]).state == "archived"


def test_viewer_export_denied_even_with_stale_grant(member_client):
    Membership.objects.update(role="viewer", can_export=True)
    assert member_client.get("/api/v1/contacts/export/").status_code == 403
    assert member_client.get("/api/v1/session/").json()["can_export"] is False
