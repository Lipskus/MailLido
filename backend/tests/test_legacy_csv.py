import json
import os
import subprocess
import sys
import uuid
from pathlib import Path

import pytest
from django.conf import settings
from django.contrib.auth import get_user_model
from django.db import connection
from django.test import Client, override_settings

from accounts.models import AuditEvent, Membership, Organization
from contacts.models import Company, Contact, ContactNote, OutboundBlock
from directory.legacy import apply_legacy_review, review_legacy_contacts
from directory.models import PersonAddress, Receipt
from recipient_control.models import Suppression

pytestmark = [pytest.mark.django_db(transaction=True), pytest.mark.urls("directory.urls")]
base = "/api/v2/legacy-csv/"


def account(org, username, role="admin"):
    user = get_user_model().objects.create_user(username=username)
    Membership.objects.create(user=user, organization=org, role=role)
    client = Client()
    client.force_login(user)
    return user, client


def post(client, url, data):
    return client.post(url, data, content_type="application/json")


def payload():
    names = ("edit", "note", "blocked", "stop", "clean")
    rows = "".join(f"{name}@port.example,{name},Port,pl\n" for name in names)
    return {"request_key": str(uuid.uuid4()), "csv": "email,name,company,language\n" + rows}


def test_other_session_changes_preview_and_only_clean_entry_goes_to_trash():
    org = Organization.objects.create(name="Port")
    actor, client = account(org, "adam")
    _, other = account(org, "ewa", "member")
    data = payload()
    key = data["request_key"]
    undo = f"{base}{key}/undo/"
    assert post(client, base, data).json() == {"created": 5, "skipped": 0}
    assert Company.objects.count() == 1
    people = {c.name: c for c in Contact.objects.all()}
    preview = post(client, undo, {"action": "preview"}).json()
    assert preview["eligible"] == 5
    with override_settings(ROOT_URLCONF="config.urls"):
        assert client.get(base).status_code == 404
        path = f"/api/v1/contacts/{people['edit'].pk}/"
        update = {"name": "Anna Nowak", "company": "Marina", "revision": 1}
        assert other.patch(path, update, content_type="application/json").status_code == 200
        history = f"/api/v1/contacts/{people['note'].pk}/history/"
        assert post(other, history, {"text": "Rozmowa"}).status_code == 201
    OutboundBlock.objects.create(identity_id=people["blocked"].pk, updated_by=actor, note="CRM")
    Suppression.objects.create(recipient_key=people["stop"].pk)
    confirm = {"action": "confirm", "preview": preview["preview"]}
    assert post(client, undo, confirm).status_code == 409
    assert Contact.objects.filter(state="active").count() == 5
    current = post(client, undo, {"action": "preview"}).json()
    assert current["eligible"] == 1
    assert current["kept"] == 4
    confirm["preview"] = current["preview"]
    assert post(client, undo, confirm).json() == {"trashed": 1, "kept": 4}
    assert Contact.objects.get(state="trash").pk == people["clean"].pk
    assert Contact.objects.get(pk=people["edit"].pk).company_record.name == "Marina"
    assert ContactNote.objects.get(contact=people["note"]).text == "Rozmowa"
    assert OutboundBlock.objects.get(identity_id=people["blocked"].pk).active
    assert Suppression.objects.get().recipient_key == people["stop"].pk
    assert "port.example" not in json.dumps(Receipt.objects.get(key=key).result)

    if connection.vendor == "postgresql":
        restart_check(client, data, undo, confirm)
    assert post(client, undo, confirm).json() == {"trashed": 1, "kept": 4}
    assert post(client, base, data).json() == {"created": 5, "skipped": 0}
    assert Contact.objects.count() == 5
    assert Contact.objects.get(state="trash").revision == 2
    assert AuditEvent.objects.filter(action="directory.csv_undone", target_id=key).count() == 1


def restart_check(client, data, undo, confirm):
    # Boot another Django process on the committed pytest database, with the original session.
    database = connection.settings_dict["NAME"]
    assert database.startswith("test_")
    connection.close()
    session = client.cookies[settings.SESSION_COOKIE_NAME].value
    env = dict(os.environ, CORE_DB_NAME=database, DJANGO_SETTINGS_MODULE="config.test_settings")
    subprocess.run(
        [sys.executable, "-c", FRESH_PROCESS],
        input=json.dumps([session, data, undo, confirm]),
        cwd=Path(__file__).resolve().parents[1],
        env=env,
        text=True,
        check=True,
        timeout=45,
    )


FRESH_PROCESS = """
import json
import sys
import django

django.setup()
from django.conf import settings
from django.test import Client, override_settings
from contacts.models import Contact, ContactNote, OutboundBlock
from recipient_control.models import Suppression

assert settings.DATABASES['default']['NAME'].startswith('test_')
session, data, undo, confirm = json.load(sys.stdin)
client = Client()
client.cookies[settings.SESSION_COOKIE_NAME] = session
with override_settings(ROOT_URLCONF='directory.urls'):
    result = client.post(undo, confirm, content_type='application/json')
    assert result.json() == {'trashed': 1, 'kept': 4}
    result = client.post('/api/v2/legacy-csv/', data, content_type='application/json')
    assert result.json() == {'created': 5, 'skipped': 0}
assert Contact.objects.get(state='trash').name == 'clean'
assert Contact.objects.get(name='Anna Nowak').company_record.name == 'Marina'
assert ContactNote.objects.get(text='Rozmowa').contact.name == 'note'
assert OutboundBlock.objects.get(active=True).identity.email == 'blocked@port.example'
assert Suppression.objects.get().recipient_key == Contact.objects.get(name='stop').pk
"""


def test_legacy_csv_owner_rights_replay_and_recreated_contact():
    org = Organization.objects.create(name="Port")
    user, client = account(org, "adam")
    _, other = account(org, "ewa")
    data = payload()
    undo = f"{base}{data['request_key']}/undo/"
    assert post(client, base, dict(data, duplicate_policy="update")).status_code == 400
    assert post(client, base, data).status_code == 201
    assert post(client, base, dict(data, csv=data["csv"] + "\n")).status_code == 409
    assert post(other, undo, {"action": "preview"}).status_code == 404
    assert post(other, base, data).json() == {"created": 0, "skipped": 5}
    assert post(other, undo, {"action": "preview"}).json()["eligible"] == 0
    assert post(client, undo, {"action": "confirm"}).status_code == 409
    victim = Contact.objects.get(name="clean")
    identity = victim.identity
    victim.delete()
    replacement = Contact.objects.create(identity=identity, name="Replacement")
    preview = post(client, undo, {"action": "preview"}).json()
    assert preview["eligible"] == 4
    confirm = {"action": "confirm", "preview": preview["preview"]}
    Membership.objects.filter(user=user).update(role="member")
    assert post(client, undo, confirm).status_code == 403
    assert Contact.objects.filter(state="active").count() == 5
    Membership.objects.filter(user=user).update(role="admin")
    assert post(client, undo, confirm).json() == {"trashed": 4, "kept": 1}
    assert Contact.objects.get(state="active").pk == replacement.pk


def test_mapping_after_preview_requires_review_and_keeps_the_mapped_address():
    org = Organization.objects.create(name="Port")
    actor, client = account(org, "adam")
    data = payload()
    undo = f"{base}{data['request_key']}/undo/"
    assert post(client, base, data).status_code == 201
    preview = post(client, undo, {"action": "preview"}).json()
    item = Contact.objects.get(name="edit")
    plan = [[(item.pk, item.revision)]]
    counts, confirmation = review_legacy_contacts(actor, plan)
    assert apply_legacy_review(actor, plan, confirmation) == counts
    confirm = {"action": "confirm", "preview": preview["preview"]}
    assert post(client, undo, confirm).status_code == 409
    assert Contact.objects.filter(state="active").count() == 5
    revised = post(client, undo, {"action": "preview"}).json()
    assert revised["eligible"] == 4
    confirm["preview"] = revised["preview"]
    assert post(client, undo, confirm).json() == {"trashed": 4, "kept": 1}
    remaining = Contact.objects.get(state="active")
    assert remaining.pk == item.pk
    link = PersonAddress.objects.get(identity_id=item.pk)
    assert link.person.affiliations.get().company_id == remaining.company_record_id
