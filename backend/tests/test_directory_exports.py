from concurrent.futures import ThreadPoolExecutor
from datetime import timedelta
from threading import Barrier

import pytest
from django.contrib.auth import get_user_model
from django.db import connection, connections
from django.test import Client, override_settings
from django.utils import timezone
from rest_framework.exceptions import PermissionDenied

from accounts.models import AuditEvent, Membership, Organization
from directory import exports
from directory.exports import advance, schedule
from directory.models import DirectoryExport, Person
from directory.views import Conflict

pytestmark = pytest.mark.django_db


@pytest.fixture
def people():
    org = Organization.objects.create(name="Port")
    user = get_user_model().objects.create_user(username="adam")
    other = get_user_model().objects.create_user(username="ewa")
    Membership.objects.create(user=user, organization=org, role="member", can_export=True)
    Membership.objects.create(user=other, organization=org, role="admin")
    own = Person.objects.create(owner=user, name="Anna", phone="123456")
    foreign = Person.objects.create(owner=other, name="Private")
    return user, other, own, foreign


def test_prepared_directory_export_only_delivers_once_to_its_requester(people):
    user, other, own, foreign = people
    with pytest.raises(PermissionDenied):
        schedule(user, [own.pk, foreign.pk])
    identifier = schedule(user, [own.pk])
    assert advance(user, identifier) == "ready"
    job = DirectoryExport.objects.get()
    assert job.selection == {str(own.pk): 1}
    with pytest.raises(PermissionDenied):
        advance(other, identifier, download=True)
    assert advance(user, identifier, download=True) == [
        {"name": "Anna", "phone": "123456", "language": "", "country": ""}
    ]
    with pytest.raises(Conflict):
        advance(user, identifier, download=True)
    job.refresh_from_db()
    assert job.selection == {} and not job.fingerprint
    assert AuditEvent.objects.filter(action="directory.export_downloaded").count() == 1


@pytest.mark.parametrize("prepared", [False, True])
@pytest.mark.parametrize("change", ["grant", "version", "owner", "expired", "revision"])
def test_export_rechecks_authorization_and_clears_the_selection(people, prepared, change):
    user, other, own, _ = people
    identifier = schedule(user, [own.pk])
    if prepared:
        assert advance(user, identifier) == "ready"
    member = Membership.objects.filter(user=user)
    if change == "grant":
        member.update(can_export=False)
    elif change == "version":
        member.update(security_version=2)
    elif change == "owner":
        Person.objects.filter(pk=own.pk).update(owner=other)
    elif change == "expired":
        DirectoryExport.objects.update(expires_at=timezone.now() - timedelta(seconds=1))
    else:
        Person.objects.filter(pk=own.pk).update(revision=2)
    assert advance(user, identifier, download=prepared) is None
    job = DirectoryExport.objects.get()
    assert job.state == "blocked" and not job.selection and not job.fingerprint
    assert AuditEvent.objects.filter(action="directory.export_blocked").count() == 1
    member.update(can_export=True)
    with pytest.raises(Conflict):
        advance(user, identifier, download=prepared)


@pytest.mark.parametrize("prepared", [False, True])
def test_same_revision_does_not_authorize_an_unreviewed_replacement(people, prepared):
    user, _, own, _ = people
    identifier = schedule(user, [own.pk])
    if prepared:
        assert advance(user, identifier) == "ready"
    Person.objects.filter(pk=own.pk).update(phone="654321")
    assert advance(user, identifier, download=prepared) is None
    assert DirectoryExport.objects.get().state == "blocked"


def test_export_request_and_single_download_require_the_original_user(people):
    user, other, own, foreign = people
    requester, outsider = Client(), Client()
    requester.force_login(user)
    outsider.force_login(other)
    path = "/api/v2/exports/"
    download = path + "download/"
    data = {"people": [str(own.pk)]}
    fmt = "application/json"
    assert requester.post(path, data, content_type=fmt).status_code == 404
    assert requester.post(download, {}, content_type=fmt).status_code == 404
    Person.objects.filter(pk=own.pk).update(name="=1+1", phone="+48123")
    with override_settings(ROOT_URLCONF="directory.urls"):
        for bad in [[], [str(own.pk)] * 2, ["invalid"]]:
            assert requester.post(path, {"people": bad}, content_type=fmt).status_code == 400
        mixed = {"people": [str(own.pk), str(foreign.pk)]}
        assert requester.post(path, mixed, content_type=fmt).status_code == 403
        assert not DirectoryExport.objects.exists()
        result = requester.post(path, data, content_type=fmt)
        assert result.status_code == 202
        ticket = result.json()
        assert ticket == {"id": str(DirectoryExport.objects.get().pk)}
        assert requester.post(download, ticket, content_type=fmt).status_code == 409
        assert advance(user, ticket["id"]) == "ready"
        assert outsider.post(download, ticket, content_type=fmt).status_code == 403
        assert requester.get(download).status_code == 405
        response = requester.post(download, ticket, content_type=fmt)
        assert response.status_code == 200
        assert response["Cache-Control"] == "no-store"
        assert response["Content-Disposition"] == 'attachment; filename="people.csv"'
        assert response.content == b"name,phone,language,country\r\n'=1+1,'+48123,,\r\n"
        assert requester.post(download, ticket, content_type=fmt).status_code == 409
    assert AuditEvent.objects.filter(action="directory.export_downloaded").count() == 1


@pytest.mark.urls("directory.urls")
@pytest.mark.parametrize("prepared", [False, True])
def test_export_api_cannot_recover_a_blocked_file_after_regrant(people, client, prepared):
    user, _, own, _ = people
    client.force_login(user)
    path = "/api/v2/exports/"
    fmt = "application/json"
    ticket = client.post(path, {"people": [str(own.pk)]}, content_type=fmt).json()
    if prepared:
        assert advance(user, ticket["id"]) == "ready"
    member = Membership.objects.filter(user=user)
    member.update(can_export=False)
    if not prepared:
        assert advance(user, ticket["id"]) is None
    response = client.post(path + "download/", ticket, content_type=fmt)
    assert response.status_code == (403 if prepared else 409)
    assert b"Anna" not in response.content
    member.update(can_export=True)
    assert client.post(path + "download/", ticket, content_type=fmt).status_code == 409
    job = DirectoryExport.objects.get()
    assert job.state == "blocked" and not job.selection and not job.fingerprint
    assert AuditEvent.objects.filter(action="directory.export_blocked").count() == 1
    assert not AuditEvent.objects.filter(action="directory.export_downloaded").exists()


@pytest.mark.django_db(transaction=True)
def test_concurrent_downloads_deliver_only_one_copy(people):
    if connection.vendor != "postgresql":
        pytest.skip("Concurrent row locks require PostgreSQL")
    user, _, own, _ = people
    identifier = schedule(user, [own.pk])
    assert advance(user, identifier) == "ready"
    clients = [Client(), Client()]
    for client in clients:
        client.force_login(user)
    ready = Barrier(2, timeout=10)

    def send(client):
        try:
            ready.wait()
            return client.post(
                "/api/v2/exports/download/",
                {"id": str(identifier)},
                content_type="application/json",
            )
        finally:
            connections.close_all()

    with override_settings(ROOT_URLCONF="directory.urls"), ThreadPoolExecutor(2) as pool:
        responses = sorted(pool.map(send, clients), key=lambda response: response.status_code)
    assert [r.status_code for r in responses] == [200, 409]
    assert b"Anna,123456" in responses[0].content
    assert b"Anna" not in responses[1].content
    job = DirectoryExport.objects.get()
    assert job.state == "downloaded" and not job.selection and not job.fingerprint
    assert AuditEvent.objects.filter(action="directory.export_downloaded").count() == 1


@pytest.mark.urls("directory.urls")
@pytest.mark.parametrize("prepared", [False, True])
def test_export_expiry_while_building_the_result(people, client, monkeypatch, prepared):
    user, _, own, _ = people
    client.force_login(user)
    identifier = schedule(user, [own.pk])
    job = DirectoryExport.objects.get(pk=identifier)
    step = "csv_payload" if prepared else "snapshot"
    original = getattr(exports, step)

    def expire(*args):
        result = original(*args)
        monkeypatch.setattr(timezone, "now", lambda: job.expires_at)
        return result

    monkeypatch.setattr(exports, step, expire)
    if prepared:
        assert advance(user, identifier) == "ready"
        response = client.post(
            "/api/v2/exports/download/",
            {"id": str(identifier)},
            content_type="application/json",
        )
        assert response.status_code == 403
        assert b"Anna" not in response.content
        assert "Content-Disposition" not in response
    else:
        assert advance(user, identifier) is None
    job.refresh_from_db()
    assert job.state == "blocked" and not job.selection and not job.fingerprint
    assert AuditEvent.objects.filter(action="directory.export_blocked").count() == 1
    assert not AuditEvent.objects.filter(action="directory.export_downloaded").exists()
    with pytest.raises(Conflict):
        advance(user, identifier, download=prepared)
