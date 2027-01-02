import uuid

import pytest
from django.contrib.auth import get_user_model
from django.test import Client

from accounts.models import AuditEvent, Membership, Organization
from contacts.models import Company, Contact, CustomField, RecipientIdentity, Segment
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


def test_xlsx_merge_preserves_existing_identity_and_omitted_fields(member_client):
    import io
    from zipfile import ZipFile

    from django.core.files.uploadedfile import SimpleUploadedFile

    def upload(extra=""):
        out = io.BytesIO()
        with ZipFile(out, "w") as book:
            book.writestr(
                "xl/workbook.xml",
                '<workbook xmlns:r="urn:rel"><sheets><sheet r:id="r1"/></sheets></workbook>',
            )
            book.writestr(
                "xl/_rels/workbook.xml.rels",
                '<Relationships><Relationship Id="r1" Target="worksheets/sheet1.xml"/></Relationships>',
            )
            book.writestr(
                "xl/sharedStrings.xml", "<sst><si><t>email</t></si><si><t>name</t></si></sst>"
            )
            book.writestr(
                "xl/worksheets/sheet1.xml",
                f'<worksheet><sheetData><row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c></row><row r="2"><c r="A2" t="inlineStr"><is><t>ONE@example.test</t></is></c><c r="B2" t="str">{extra}<v>Ala</v></c></row></sheetData></worksheet>',
            )
        return member_client.post(
            "/api/v1/contacts/import/xlsx/",
            {"file": SimpleUploadedFile("sheet.xlsx", out.getvalue())},
        )

    person = Contact.objects.create(
        identity=RecipientIdentity.objects.create(email="one@example.test"),
        language="pl",
        tags=["VIP"],
        custom={"a": 1},
        company="Old",
    )
    assert upload("<f>1+1</f>").status_code == 400
    data = {
        "csv": upload().json()["csv"],
        "duplicate_policy": "merge",
        "request_key": str(uuid.uuid4()),
    }
    preview = post(member_client, "/api/v1/contacts/import/preview/", data).json()
    assert preview["rows"][0]["changes"] == {"name": {"before": "", "after": "Ala"}}
    assert post(member_client, "/api/v1/contacts/import/apply/", data).json()["updated"] == 1
    person.refresh_from_db()
    assert (person.name, person.language, person.tags, person.custom, person.company) == (
        "Ala",
        "pl",
        ["VIP"],
        {"a": 1},
        "Old",
    )
    data.update(csv=data["csv"].replace("Ala", "Bob"), request_key=str(uuid.uuid4()))
    assert post(member_client, "/api/v1/contacts/import/apply/", data).json()["skipped"] == 1
    Membership.objects.update(role="viewer")
    assert upload().status_code == 403


def test_segment_recomputes_membership_without_changing_contacts(member_client):
    client = member_client
    endpoint = "/api/v1/contacts/segments/"
    data = {"name": "Partners", "tag": "VIP", "language": "de", "company": "Berlin"}
    identifier = post(client, endpoint, data).json()["id"]
    person = Contact.objects.create(
        identity=RecipientIdentity.objects.create(email="a@example.test"),
        company="Berlin Office",
        tags=["VIP"],
        language="de",
    )
    url = "/api/v1/contacts/?segment=" + identifier
    assert client.get(url).json()["count"] == 1
    person.language = "pl"
    person.save()
    assert client.get(url).json()["count"] == 0
    assert post(client, endpoint, {"name": "Empty"}).status_code == 400
    Membership.objects.update(role="viewer")
    assert client.delete(endpoint + identifier + "/").status_code == 403
    assert Contact.objects.get().tags == ["VIP"]


def test_field_usage_is_admin_only_and_counts_false_without_trash(member_client):
    CustomField.objects.create(key="flag", label="Flag", kind="boolean")
    for i, state in enumerate(["active", "trash", "archived"]):
        Contact.objects.create(
            identity=RecipientIdentity.objects.create(email=f"flag{i}@example.test"),
            state=state,
            custom={"flag": False},
        )
    path = "/api/v1/contacts/fields/"
    assert "usage_count" not in member_client.get(path).json()[0]
    Membership.objects.filter(user__username="contact-member").update(role="admin")
    assert member_client.get(path).json()[0]["usage_count"] == 1


def test_choice_field_safe_edit_and_revision(member_client):
    url = "/api/v1/contacts/fields/"
    data = {"key": "area", "label": "Area", "kind": "choice", "options": ["North", "South"]}
    assert post(member_client, url, data).status_code == 403
    Membership.objects.update(role="owner")
    assert post(member_client, url, {**data, "options": ["North", "north"]}).status_code == 400
    field = post(member_client, url, data).json()
    for area, status in [("West", 400), ("North", 201)]:
        assert (
            post(
                member_client,
                "/api/v1/contacts/",
                {"email": "a@example.test", "custom": {"area": area}},
            ).status_code
            == status
        )

    def patch(**values):
        return member_client.patch(url, {**field, **values}, content_type="application/json")

    assert patch(options=["South"]).status_code == 400
    assert patch(kind="text", options=[]).status_code == 400
    assert patch(options=["North", "South", "East"], label="Region").json()["revision"] == 2
    assert patch(label="Stale").status_code == 409
    assert Contact.objects.get().custom == {"area": "North"}


def test_exclusion_notes_and_actors_are_admin_only(member_client):
    from contacts.models import OutboundBlock

    identity = RecipientIdentity.objects.create(email="privacy@example.test")
    Contact.objects.create(identity=identity)
    OutboundBlock.objects.create(identity=identity, note="Private admin reason")
    Suppression.objects.create(recipient_key=identity.pk)
    path = f"/api/v1/contacts/{identity.pk}/history/"
    rows = member_client.get(path).json()["exclusions"]
    assert {r["scope"] for r in rows} == {"marketing", "all"}
    assert "Private admin reason" not in str(rows)
    Membership.objects.update(role="owner")
    assert "Private admin reason" in str(member_client.get(path).json()["exclusions"])


def test_repair_import_preserves_unmapped_columns_and_multiline_values(member_client):
    import csv
    import io

    url = "/api/v1/contacts/import/"
    data = {
        "mapping": {"email": "address", "name": "person"},
        "csv": 'address,person,other\na@example.test,"Test, Anna",1\ninvalid,"Two\nlines",2\n',
    }
    error = post(member_client, url + "preview/", data).json()["errors"][0]
    assert error["values"]["name"] == "Two\nlines"
    correction = {**data, "row": 3, "values": {"email": "b@example.test"}}
    assert post(member_client, url + "correct/", {**correction, "row": 2}).status_code == 400
    assert (
        post(
            member_client, url + "correct/", {**correction, "values": {"other": "changed"}}
        ).status_code
        == 400
    )
    result = post(member_client, url + "correct/", correction).json()["csv"]
    assert list(csv.reader(io.StringIO(result)))[2] == ["b@example.test", "Two\nlines", "2"]
    assert post(member_client, url + "preview/", {**data, "csv": result}).json()["errors"] == []
    assert not Contact.objects.exists()


def test_manual_group_is_independent_atomic_and_read_only_for_viewers(member_client):
    client = member_client
    endpoint = "/api/v1/contacts/segments/"
    data = {"name": "Manual", "manual": True}
    assert post(client, endpoint, {**data, "tag": "VIP"}).status_code == 400
    group = post(client, endpoint, data).json()["id"]
    rule = post(client, endpoint, {"name": "Auto", "tag": "VIP"}).json()["id"]
    person, other = [
        Contact.objects.create(
            identity=RecipientIdentity.objects.create(email=f"manual{i}@example.test"),
            tags=["VIP"],
            state=state,
        )
        for i, state in enumerate(["active", "archived"])
    ]
    members = endpoint + group + "/members/"
    url = "/api/v1/contacts/?segment=" + group
    add = {"operation": "add", "ids": [str(person.pk)]}
    assert post(client, endpoint + rule + "/members/", add).status_code == 404
    assert post(client, members, {**add, "ids": [str(person.pk), str(other.pk)]}).status_code == 400
    assert client.get(url).json()["count"] == 0
    for _ in range(2):
        assert post(client, members, add).status_code == 204
    assert client.get(url).json()["count"] == 1
    assert post(client, members, {**add, "operation": "remove"}).status_code == 204
    assert client.get(url).json()["count"] == 0
    assert Contact.objects.get(pk=person.pk).tags == ["VIP"]
    Membership.objects.update(role="viewer")
    assert post(client, members, add).status_code == 403


def test_exclusions_show_both_sources_without_admin_notes(member_client):
    from contacts.models import OutboundBlock

    identity = RecipientIdentity.objects.create(email="excluded@example.test")
    Contact.objects.create(identity=identity)
    Suppression.objects.create(recipient_key=identity.pk)
    block = OutboundBlock.objects.create(identity=identity, note="private note")
    url = "/api/v1/contacts/?excluded=1&scope="
    for scope in ("all", "marketing", ""):
        row = member_client.get(url + scope).json()["results"][0]
        assert [item["scope"] for item in row["restrictions"]] == ["all", "marketing"]
        assert "private note" not in str(row)
    assert member_client.get(url + "invalid").status_code == 400
    block.active = False
    block.save()
    assert member_client.get(url + "all").json()["count"] == 0
    assert member_client.get(url + "marketing").json()["count"] == 1


def test_csv_reimport_after_stop_keeps_one_identity_and_decision(member_client):
    client = member_client
    apply = "/api/v1/contacts/import/apply/"
    data = {
        "csv": "email,name,language\nmarta@port.example,Marta,pl\n",
        "request_key": str(uuid.uuid4()),
    }
    assert post(client, apply, data).json()["created"] == 1
    original = Contact.objects.get()
    Suppression.objects.create(recipient_key=original.pk)
    data.update(
        request_key=str(uuid.uuid4()),
        duplicate_policy="update",
        csv="email,name,language\nMARTA@PORT.EXAMPLE,Marta Nowak,de\n",
    )
    for _ in range(2):
        assert post(client, apply, data).json()["updated"] == 1
    assert RecipientIdentity.objects.get().pk == original.pk
    assert Contact.objects.get().language == "de"
    detail = client.get(f"/api/v1/contacts/{original.pk}/").json()
    assert detail["suppressed"] is True
    assert Suppression.objects.get().recipient_key == original.pk


def test_contact_search_reference_is_session_bound_and_requeries(member_client):
    path = "/api/v1/contacts/search/"
    client = member_client
    user = get_user_model().objects.get(username="contact-member")
    other = type(client)()
    other.force_login(user)
    contact = Contact.objects.create(
        identity=RecipientIdentity.objects.create(email="private@port.example"),
        name="Harbour",
        language="de",
    )
    response = post(client, path, {"phrase": "private@", "language": "de"})
    assert response.status_code == 200 and "no-store" in response["Cache-Control"]
    assert response.json()["count"] == 1
    ref = {"reference": response.json()["reference"]}
    assert post(other, path, ref).status_code == 404
    assert post(client, path, ref | {"language": "pl"}).json()["count"] == 0
    assert post(client, path, ref | {"phrase": "x"}).status_code == 400
    assert post(client, path, ref | {"offset": -1}).status_code == 400
    assert post(client, path + "?state=trash", ref).status_code == 400
    Contact.objects.filter(pk=contact.pk).update(state="archived")
    assert post(client, path, ref).json()["count"] == 0
    client.logout()
    client.force_login(user)
    assert post(client, path, ref).status_code == 404


def test_contact_search_reference_expires_and_is_bounded(member_client):
    path = "/api/v1/contacts/search/"
    client = member_client
    keys = [post(client, path, {"phrase": str(i)}).json()["reference"] for i in range(9)]
    assert post(client, path, {"reference": keys[0]}).status_code == 404
    session = client.session
    session["contact_queries"][keys[-1]]["expires"] = 0
    session.save()
    assert post(client, path, {"reference": keys[-1]}).status_code == 404
    assert post(client, path, {"reference": keys[1]}).status_code == 200


def test_contact_reference_cannot_drop_or_change_company(member_client):
    path = "/api/v1/contacts/search/"
    firms = [Company.objects.create(name=n, name_key=n) for n in ("port", "marina")]
    for firm in firms:
        Contact.objects.create(
            identity=RecipientIdentity.objects.create(email=f"{firm.name}@port.example"),
            company_record=firm,
            name="A" * 150,
            language="de",
        )
    scope = {"company": str(firms[0].pk)}
    response = post(member_client, path, scope | {"phrase": "@port.example"})
    assert response.json()["count"] == 1
    ref = {"reference": response.json()["reference"]}
    assert post(member_client, path, scope | ref).json()["count"] == 1
    assert post(member_client, path, ref).status_code == 404
    assert post(member_client, path, ref | {"company": str(firms[1].pk)}).status_code == 404
    assert post(member_client, path, {"phrase": "x" * 254}).status_code == 200
    assert post(member_client, path, {"phrase": "x" * 255}).status_code == 400


def test_contact_and_manual_group_across_three_accounts(member_client):
    def account(role):
        user = get_user_model().objects.create_user(username=role)
        Membership.objects.create(user=user, organization=Organization.objects.get(), role=role)
        session = Client()
        session.force_login(user)
        return session

    editor = account("member")
    reader = account("viewer")
    contacts = "/api/v1/contacts/"
    groups = contacts + "segments/"
    person = post(member_client, contacts, {"name": "Iga", "email": "iga@example.test"}).json()
    path = contacts + person["id"] + "/"
    group = post(editor, groups, {"name": "Port", "manual": True}).json()
    group_path = groups + group["id"] + "/"
    members = group_path + "members/"
    selected = contacts + "?segment=" + group["id"]
    add = {"operation": "add", "ids": [person["id"]]}
    assert post(member_client, members, add).status_code == 204
    old = editor.get(path).json()
    patch = {"name": "Iga Nowak", "revision": old["revision"]}
    assert member_client.patch(path, patch, content_type="application/json").status_code == 200
    assert editor.patch(path, patch, content_type="application/json").status_code == 409
    assert reader.get(selected).json()["results"][0]["name"] == "Iga Nowak"
    remove = add | {"operation": "remove"}
    assert post(reader, members, remove).status_code == 403
    assert reader.delete(group_path).status_code == 403
    assert editor.get(selected).json()["count"] == 1
    assert post(editor, members, remove).status_code == 204
    assert member_client.get(selected).json()["count"] == 0
    assert member_client.delete(group_path).status_code == 204
    assert post(editor, members, add).status_code == 404
    assert editor.get(path).json()["name"] == "Iga Nowak"


@pytest.mark.parametrize("change", ["viewer", "inactive", "version"])
@pytest.mark.parametrize(
    "operation", ["create", "edit", "delete", "import", "group", "drop", "add", "remove"]
)
def test_contact_write_rechecks_access_at_commit(member_client, monkeypatch, change, operation):
    from contacts import views

    person = Contact.objects.create(
        identity=RecipientIdentity.objects.create(email="original@example.test"),
        name="Original",
        state="trash" if operation == "delete" else "active",
    )
    group = Segment.objects.create(name="Port", manual=True)
    if operation == "remove":
        group.members.add(person)
    contacts = "/api/v1/contacts/"
    path = f"{contacts}{person.pk}/"
    groups = contacts + "segments/"
    target = f"{groups}{group.pk}/"
    original = views.writable

    def change_after_check(request):
        member = original(request)
        changes = {
            "viewer": {"role": "viewer"},
            "inactive": {"active": False},
            "version": {"security_version": member.security_version + 1},
        }
        Membership.objects.filter(pk=member.pk).update(**changes[change])
        return member

    def snapshot():
        return (
            list(Contact.objects.values_list("pk", "name", "state", "revision")),
            list(Segment.objects.values_list("pk", "name")),
            list(group.members.values_list("pk", flat=True)),
            RecipientIdentity.objects.count(),
            AuditEvent.objects.count(),
        )

    monkeypatch.setattr(views, "writable", change_after_check)
    before = snapshot()
    client = member_client
    if operation == "create":
        response = post(client, contacts, {"email": "new@example.test"})
    elif operation == "edit":
        response = client.patch(path, {"name": "Other"}, content_type="application/json")
    elif operation == "delete":
        response = client.delete(path)
    elif operation == "import":
        payload = {"request_key": str(uuid.uuid4()), "csv": "email\nnew@example.test\n"}
        response = post(client, contacts + "import/apply/", payload)
    elif operation == "group":
        response = post(client, groups, {"name": "New", "manual": True})
    elif operation == "drop":
        response = client.delete(target)
    else:
        payload = {"operation": operation, "ids": [str(person.pk)]}
        response = post(client, target + "members/", payload)
    assert response.status_code == 403
    assert snapshot() == before
