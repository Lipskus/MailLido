"""Loopback-only Playwright fixture, independent from the v1 development database."""
import os
import sys
import tempfile
from pathlib import Path
from wsgiref.simple_server import make_server

if os.environ.get("CI") != "true" or os.environ.get("TEST_POSTGRES"):
    raise RuntimeError("Only for isolated CI with temporary SQLite")

root = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(root / "backend"))
os.environ["DJANGO_SETTINGS_MODULE"] = "directory.settings"
import django
from django.conf import settings

with tempfile.TemporaryDirectory() as folder:
    settings.DATABASES["default"] = {"ENGINE": "django.db.backends.sqlite3", "NAME": folder + "/pilot.sqlite3"}
    settings.ROOT_URLCONF = __name__
    django.setup()
    from django.contrib.auth import get_user_model
    from django.core.management import call_command
    from django.core.wsgi import get_wsgi_application
    from django.http import HttpResponse
    from django.urls import path
    from django.views.static import serve
    from accounts import views
    from accounts.models import Membership, Organization
    from contacts.models import Contact, RecipientIdentity
    from directory import calls
    from sales import views as sales
    from directory.policy import contact_window
    from directory import departure, legacy_csv, ownership, preferences, read_api
    from directory.models import MailboxReadKey
    from mailboxes.models import Mailbox, MailboxGrant
    from conversations.models import Thread
    from django.utils import timezone
    from directory.models import Person
    from django.db import transaction
    from rest_framework.decorators import api_view
    from rest_framework.response import Response

    @api_view(["GET"])
    @transaction.atomic
    def principal(request):
        actor = ownership.authenticated_member(request)
        is_owner = actor.role == "owner"
        target = Membership.objects.filter(
            organization=actor.organization, active=True, user__username="ewa"
        ).exclude(pk=actor.pk).first() if is_owner else None
        permitted = is_owner and MailboxGrant.objects.filter(user=actor.user, mailbox=box).exists()
        active = MailboxReadKey.objects.filter(
            membership=actor, grant__mailbox=box, security_version=actor.security_version,
            revoked_at=None, expires_at__gt=timezone.now()
        ).order_by("created_at")
        response = Response({
            "readScope": {
                "mailbox": box.pk, "thread": thread.pk,
                "keys": list(active.values("id", "label")),
            } if permitted else None,
            "callScope": {
                "user": actor.user_id, "username": actor.user.username,
                "contact": contact.pk, "name": contact.name,
            } if contact and actor.role in ("owner", "admin", "member") else None,
            "member": actor.pk, "owner": is_owner,
            "successor": target.pk if target else None,
        })
        response["Cache-Control"] = "no-store"
        return response


    public = root / "next/web/public/f2"
    def index(request):
        html = (public / "index.html").read_text()
        return HttpResponse(html.replace("</head>", '<meta name="directory-pilot"></head>'))

    urlpatterns = [
        path("f2/", index),
        path("f2/<str:path>", serve, {"document_root": public}),
        path("api/v1/auth/csrf/", views.csrf),
        path("api/v1/auth/login/", views.sign_in),
        path("api/v1/auth/logout/", views.sign_out),
        path("api/v2/legacy-csv/", legacy_csv.create),
        path("api/v2/legacy-csv/<uuid:key>/undo/", legacy_csv.undo),
        path("api/v2/preferences/", preferences.account_preferences),
        path("api/v1/sales/assignees/", sales.assignees),
        path("api/v1/tasks/", sales.tasks),
        path("api/v1/tasks/<uuid:task_id>/", sales.task),
        path("api/v2/calls/<uuid:task_id>/outcome/", calls.outcome),
        path("api/v2/contact-window/", contact_window),
        path("api/v2/ownership/", ownership.offers),
        path("api/v2/ownership/resolve/", ownership.decision),
        path("api/v2/team/<int:member_id>/departure/", departure.preview),
        path("api/v2/read-keys/", read_api.create),
        path("api/v2/read-keys/<uuid:identifier>/revoke/", read_api.revoke),
        path("api/v2/integration/threads/<uuid:thread_id>/subject/", read_api.subject),
        path("pilot/member/", principal),
    ]
    call_command("migrate", verbosity=0, interactive=False)
    org = Organization.objects.create(name="Port")
    for role in ["owner", "viewer", "member"]:
        user = get_user_model().objects.create_user(username='ewa' if role == 'member' else role, password=os.environ["PILOT_PASSWORD"])
        Membership.objects.create(user=user, organization=org, role=role)
    box = Mailbox.objects.create(organization=org, name="Port")
    MailboxGrant.objects.create(user=get_user_model().objects.get(username="owner"), mailbox=box, can_send=False)
    thread = Thread.objects.create(mailbox=box, subject="Raport testowy")
    Person.objects.create(owner=get_user_model().objects.get(username="ewa"), name="Private directory entry")
    contact = None
    if os.environ.get("PILOT_CALLS") == "1":
        contact = Contact.objects.create(
            identity=RecipientIdentity.objects.create(email="iga@example.test"), name="Iga Testowa"
        )
    with make_server("127.0.0.1", 0, get_wsgi_application()) as server:
        print("PILOT_URL=http://127.0.0.1:" + str(server.server_port), flush=True)
        server.serve_forever()
