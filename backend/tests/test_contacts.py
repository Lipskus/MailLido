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


def test_company_records_revision_rename_and_contact_links(member_client):
    from contacts.models import Company

    client = member_client
    contact = post(
        client, "/api/v1/contacts/", {"email": "company@example.test", "company": "Acme"}
    ).json()
    company = Company.objects.get()
    assert contact["company_id"] == str(company.pk)
    assert post(client, "/api/v1/companies/", {"name": "acme"}).status_code == 400
    url = f"/api/v1/companies/{company.pk}/"
    assert (
        client.patch(
            url,
            {
                "revision": 1,
                "name": "Acme Team",
                "website": "https://example.test",
                "industry": "Software",
            },
            content_type="application/json",
        ).status_code
        == 200
    )
    saved = client.get(f"/api/v1/contacts/{contact['id']}/").json()
    assert saved["company"] == "Acme Team" and saved["revision"] == 2
    assert (
        client.patch(
            url, {"revision": 1, "name": "Stale"}, content_type="application/json"
        ).status_code
        == 409
    )
    assert client.delete(url).status_code == 400
    assert (
        client.patch(
            f"/api/v1/contacts/{contact['id']}/",
            {"revision": 1, "name": "Stale"},
            content_type="application/json",
        ).status_code
        == 409
    )
    assert (
        client.patch(
            f"/api/v1/contacts/{contact['id']}/",
            {"revision": 2, "company": ""},
            content_type="application/json",
        ).status_code
        == 200
    )
    assert client.delete(url).status_code == 204


def test_contact_history_excludes_ungranted_mailbox_content(member_client):
    from conversations.models import Thread
    from mailboxes.models import Mailbox, MailboxGrant

    client = member_client
    contact = post(client, "/api/v1/contacts/", {"email": "history@example.test"}).json()
    member = Membership.objects.get()
    mailbox = Mailbox.objects.create(organization=member.organization, name="Private")
    thread = Thread.objects.create(
        mailbox=mailbox, contact_id=contact["id"], subject="Restricted conversation"
    )
    url = f"/api/v1/contacts/{contact['id']}/history/"
    assert post(client, url, {"text": "Shared contact note"}).status_code == 201
    response = client.get(url)
    assert response.status_code == 200
    assert response.json()["notes"][0]["text"] == "Shared contact note"
    assert (
        response.json()["conversations"] == []
        and b"Restricted conversation" not in response.content
    )
    MailboxGrant.objects.create(mailbox=mailbox, user=member.user)
    assert client.get(url).json()["conversations"][0]["id"] == str(thread.pk)
    member.role = "viewer"
    member.save()
    assert post(client, url, {"text": "Forbidden"}).status_code == 403


def test_bulk_contacts_is_atomic_and_csv_mapping_is_explicit(member_client):
    client = member_client
    data = {"csv": "Adres,Nazwa,Jezyk\nmap@example.test,Map,de\n"}
    assert post(client, "/api/v1/contacts/import/columns/", data).json()["headers"] == [
        "Adres",
        "Nazwa",
        "Jezyk",
    ]
    data.update(
        mapping={"email": "Adres", "name": "Nazwa", "language": "Jezyk"},
        request_key=str(uuid.uuid4()),
    )
    assert not post(client, "/api/v1/contacts/import/preview/", data).json()["errors"]
    assert post(client, "/api/v1/contacts/import/apply/", data).status_code == 200
    contact = Contact.objects.get()
    endpoint = "/api/v1/contacts/bulk/"
    assert (
        post(
            client, endpoint, {"ids": [str(contact.pk), str(uuid.uuid4())], "language": "fr"}
        ).status_code
        == 400
    )
    contact.refresh_from_db()
    assert contact.language == "de"
    assert post(
        client, endpoint, {"ids": [str(contact.pk)], "language": "fr", "add_tag": "priority"}
    ).json() == {"updated": 1}
    assert client.get("/api/v1/contacts/?tag=priority").json()["count"] == 1
    assert (
        post(client, endpoint, {"ids": [str(contact.pk)], "remove_tag": "priority"}).status_code
        == 200
    )
    assert client.get("/api/v1/contacts/?tag=priority").json()["count"] == 0
    member = Membership.objects.get()
    member.role = "viewer"
    member.save()
    assert post(client, endpoint, {"ids": [str(contact.pk)], "state": "trash"}).status_code == 403


def test_outbound_block_requires_admin_review_and_survives_reimport(member_client):
    import time

    from contacts.models import OutboundBlock

    client = member_client
    contact = post(client, "/api/v1/contacts/", {"email": "blocked@example.test"}).json()
    endpoint = f"/api/v1/contacts/{contact['id']}/outbound-block/"
    data = {"blocked": True, "note": "Recipient requested no further contact"}
    assert post(client, endpoint, data).status_code == 403
    member = Membership.objects.get()
    member.role = "owner"
    member.save()
    session = client.session
    session["mfa_verified_at"] = time.time()
    session["authenticated_at"] = time.time()
    session.save()
    assert post(client, endpoint, data).status_code == 204
    assert client.get(f"/api/v1/contacts/{contact['id']}/").json()["outbound_blocked"] is True
    client.patch(
        f"/api/v1/contacts/{contact['id']}/", {"state": "trash"}, content_type="application/json"
    )
    assert client.delete(f"/api/v1/contacts/{contact['id']}/").status_code == 204
    recreated = post(client, "/api/v1/contacts/", {"email": "blocked@example.test"}).json()
    assert recreated["outbound_blocked"] is True
    assert OutboundBlock.objects.get().active
    Suppression.objects.create(recipient_key=contact["id"])
    assert (
        post(
            client, endpoint, {"blocked": False, "note": "Reviewed an administrative mistake"}
        ).status_code
        == 204
    )
    assert client.get(f"/api/v1/contacts/{contact['id']}/").json()["suppressed"] is True


def test_company_casefold_expansion_fits_index(member_client):
    from contacts.models import Company

    name = "\u0390" * 160
    response = post(member_client, "/api/v1/companies/", {"name": name})
    assert response.status_code == 201
    assert len(Company.objects.get().name_key) == 480
    assert post(member_client, "/api/v1/companies/", {"name": name}).status_code == 400


def test_bulk_failure_rolls_back_every_contact_and_history(member_client):
    from accounts.models import AuditEvent

    client = member_client
    first = post(client, "/api/v1/contacts/", {"email": "first@example.test"}).json()
    second = post(client, "/api/v1/contacts/", {"email": "second@example.test"}).json()
    Contact.objects.filter(pk=second["id"]).update(tags=[f"tag-{n}" for n in range(30)])
    response = post(
        client,
        "/api/v1/contacts/bulk/",
        {"ids": [first["id"], second["id"]], "state": "trash", "add_tag": "overflow"},
    )
    assert response.status_code == 400
    assert Contact.objects.filter(state="active", revision=1).count() == 2
    assert not AuditEvent.objects.filter(action="contact.bulk_updated").exists()


def test_bounded_contact_pages_do_not_skip_or_repeat_rows(member_client):
    for index in range(31):
        identity = RecipientIdentity.objects.create(email=f"page-{index}@example.test")
        Contact.objects.create(identity=identity, name=f"Name {index:03}")
    endpoint = "/api/v1/contacts/"
    first = member_client.get(endpoint, {"limit": 25}).json()
    second = member_client.get(endpoint, {"limit": 25, "offset": 25}).json()
    assert first["count"] == second["count"] == 31
    assert len(first["results"]) == 25 and len(second["results"]) == 6
    assert len({row["id"] for row in first["results"] + second["results"]}) == 31
    assert len(member_client.get(endpoint).json()["results"]) == 31
    for query in ({"limit": 0}, {"limit": 101}, {"limit": "bad"}, {"offset": -1}):
        assert member_client.get(endpoint, query).status_code == 400
