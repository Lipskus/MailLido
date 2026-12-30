"""Private directory pilot: one-use export, with no stored copy of contact data."""

import csv
import hashlib
import io
import json
from datetime import timedelta

from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import PermissionDenied, ValidationError

from accounts.models import Membership
from accounts.permissions import can_export
from accounts.security import audit

from .models import DirectoryExport
from .views import Conflict, scope, writer


def selection(user, identifiers):
    people = (
        scope(user)
        .select_for_update()
        .filter(pk__in=identifiers)
        .order_by("pk")
        .values("id", "revision")
    )
    return {str(row["id"]): row["revision"] for row in people}


def snapshot(user, identifiers):
    rows = list(
        scope(user)
        .filter(pk__in=identifiers)
        .order_by("pk")
        .values("name", "phone", "language", "country")
    )
    fingerprint = hashlib.sha256(json.dumps(rows, sort_keys=True).encode()).hexdigest()
    return rows, fingerprint


@transaction.atomic
def schedule(user, person_ids):
    member = writer(user)
    if not can_export(member):
        raise PermissionDenied()
    if not 1 <= len(person_ids) <= 10000:
        raise ValidationError("Select between one and 10000 people")
    selected = selection(user, person_ids)
    if len(selected) != len(person_ids):
        raise PermissionDenied()
    _, fingerprint = snapshot(user, selected)
    job = DirectoryExport.objects.create(
        fingerprint=fingerprint,
        membership=member,
        security_version=member.security_version,
        selection=selected,
        expires_at=timezone.now() + timedelta(hours=1),
    )
    audit(user, "directory.export_scheduled", job.pk)
    return job.pk


def finish(job, user, state):
    job.state = state
    if state != "ready":
        job.fingerprint = ""
        job.selection = {}
    job.save(update_fields=["state", "fingerprint", "selection"])
    audit(user, "directory.export_" + state, job.pk)


def cell(text):
    if text.lstrip().startswith(("=", "+", "-", "@")) or text.startswith(("\t", "\r", "\n")):
        return "'" + text
    return text


def csv_payload(rows):
    stream = io.StringIO(newline="")
    writer = csv.writer(stream)
    columns = ("name", "phone", "language", "country")
    writer.writerow(columns)
    for row in rows:
        writer.writerow(cell(row[key]) for key in columns)
    return stream.getvalue().encode("utf-8")


@transaction.atomic
def advance(user, identifier, *, download=False, as_csv=False):
    """The worker acts for the requester. A different user cannot consume or cancel it."""
    member = Membership.objects.select_for_update().select_related("user").filter(user=user).first()
    if not member:
        raise PermissionDenied()
    job = (
        DirectoryExport.objects.select_for_update().filter(pk=identifier, membership=member).first()
    )
    if not job:
        raise PermissionDenied()
    if job.state != ("ready" if download else "scheduled"):
        raise Conflict()
    if (
        not member.active
        or not member.user.is_active
        or not can_export(member)
        or member.security_version != job.security_version
        or job.expires_at <= timezone.now()
        or selection(member.user, job.selection) != job.selection
    ):
        finish(job, user, "blocked")
        return None

    rows, fingerprint = snapshot(member.user, job.selection)
    if fingerprint != job.fingerprint:
        finish(job, user, "blocked")
        return None
    result = csv_payload(rows) if download and as_csv else rows
    if job.expires_at <= timezone.now():
        finish(job, user, "blocked")
        return None
    if download:
        finish(job, user, "downloaded")
        return result
    finish(job, user, "ready")
    return "ready"
