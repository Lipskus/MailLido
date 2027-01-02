"""Administrative mailbox operations, restricted to existing sender grants."""

import re
import shlex
import subprocess
from concurrent.futures import ThreadPoolExecutor
from datetime import timedelta

from django.db import transaction
from django.utils import timezone
from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import extend_schema
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response

from accounts.permissions import lock_writer, membership_for, require_workspace_admin
from accounts.security import audit
from campaigns.services import mailbox_usage

from .access import require_mailbox, visible_mailboxes
from .models import Mailbox, MailboxGrant
from .serializers import ConnectionSerializer
from .views import describe, record_test, run_check

LABEL = r"[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?"


class Operation(serializers.Serializer):
    action = serializers.ChoiceField(choices=["limit", "dns", "test", "draft", "activate"])
    mailbox = serializers.UUIDField(required=False)
    version = serializers.IntegerField(min_value=1, required=False)
    limit = serializers.IntegerField(min_value=1, max_value=10000, required=False)
    previous = serializers.IntegerField(min_value=1, max_value=10000, required=False)
    selector = serializers.RegexField(
        r"\A" + LABEL + r"(?:\." + LABEL + r")*\Z", allow_blank=True, required=False, max_length=128
    )
    protocol = serializers.ChoiceField(choices=["smtp", "imap"], required=False)
    connection = ConnectionSerializer(required=False)


def resolve(name, kind):
    # Fixed binary, no shell, absolute names, no user-selected resolver or query type.
    try:
        proc = subprocess.run(
            [
                "/usr/bin/dig",
                "-r",
                "+time=2",
                "+tries=1",
                "+noall",
                "+comments",
                "+answer",
                "-t",
                kind,
                "-q",
                name + ".",
            ],
            capture_output=True,
            timeout=4,
            check=True,
        )
        output = proc.stdout.decode("ascii")
        if "status: NXDOMAIN," in output:
            return []
        if "status: NOERROR," not in output:
            return None
        values = []
        for line in output.splitlines():
            fields = line.split(maxsplit=4)
            if len(fields) == 5 and fields[2:4] == ["IN", kind]:
                values.append("".join(shlex.split(fields[4])) if kind == "TXT" else fields[4])
        return values
    except (OSError, ValueError, subprocess.SubprocessError):
        return None


def probe(task):
    key, name = task
    record = {"key": key, "name": name, "values": []}
    if not name:
        return {**record, "status": "selector"}
    values = resolve(name, "MX" if key == "MX" else "TXT")
    if values is None:
        return {**record, "status": "error"}
    if key != "MX":
        pattern = {
            "SPF": r"^v=spf1(?:\s|$)",
            "DMARC": r"^v=DMARC1\s*(?:;|$)",
            "DKIM": r"(?:^|;)\s*p\s*=\s*[^;\s]",
        }[key]
        values = [v for v in values if re.search(pattern, v, re.I)]
    elif values == ["0 ."]:
        return {**record, "status": "null_mx", "values": values}
    return {**record, "status": "found" if values else "missing", "values": values}


def diagnostics(mailbox, selector):
    domain = mailbox.email.rpartition("@")[2].lower()
    if not re.fullmatch(LABEL + r"(?:\." + LABEL + r")+", domain):
        raise ValidationError("Invalid domain")
    dkim = f"{selector}._domainkey.{domain}" if selector else ""
    if max(len(dkim), len(domain) + 7) > 253:
        raise ValidationError("Name too long")
    tasks = [("SPF", domain), ("DKIM", dkim), ("DMARC", "_dmarc." + domain), ("MX", domain)]
    with ThreadPoolExecutor(max_workers=4) as pool:
        records = list(pool.map(probe, tasks))
    return {"domain": domain, "selector": selector, "at": timezone.now(), "records": records}


@extend_schema(methods=["GET"], operation_id="mailbox_control_read", responses=OpenApiTypes.OBJECT)
@extend_schema(
    methods=["POST"],
    operation_id="mailbox_control_write",
    request=OpenApiTypes.OBJECT,
    responses=OpenApiTypes.OBJECT,
)
@api_view(["GET", "POST"])
def control(request):
    member = membership_for(request.user)
    require_workspace_admin(member)
    if request.method == "GET":
        allowed = MailboxGrant.objects.filter(user=request.user, can_send=True).values("mailbox_id")
        now = timezone.now()
        boxes = visible_mailboxes(request.user).filter(pk__in=allowed).order_by("name", "id")
        return Response(
            {
                "items": [
                    {
                        **describe(m),
                        "limit": m.daily_limit,
                        "used": mailbox_usage(m, now),
                        "configured": bool(m.configuration_ciphertext),
                    }
                    for m in boxes
                ]
            }
        )
    form = Operation(data=request.data)
    form.is_valid(raise_exception=True)
    data = form.validated_data
    action = data["action"]
    protocol = data.get("protocol")
    if action == "draft":
        if not protocol or not data.get("connection"):
            raise ValidationError("Missing connection")
        return Response(run_check(protocol, data["connection"]))
    mailbox = require_mailbox(request.user, data.get("mailbox"), write=True)
    if action == "dns":
        result = diagnostics(mailbox, data.get("selector", ""))
        require_workspace_admin(membership_for(request.user))
        require_mailbox(request.user, mailbox.pk, write=True)
        audit(request.user, "mailbox.dns_checked", mailbox.pk)
        return Response(result)
    if action == "test":
        if not protocol or not mailbox.configuration_ciphertext:
            raise ValidationError("Missing account")
        return record_test(request, mailbox.pk, protocol, automatic=False)
    with transaction.atomic():
        lock_writer(member)
        mailbox = Mailbox.objects.select_for_update().get(pk=mailbox.pk)
        require_mailbox(request.user, mailbox.pk, write=True)
        if mailbox.configuration_version != data.get("version"):
            return Response({"error": "stale"}, status=409)
        if action == "limit":
            if data.get("previous") != mailbox.daily_limit:
                return Response({"error": "stale"}, status=409)
            if not data.get("limit"):
                raise ValidationError("Missing limit")
            mailbox.daily_limit = data["limit"]
            mailbox.save(update_fields=["daily_limit"])
        else:
            passed = mailbox.connectiontest_set.filter(
                configuration_version=mailbox.configuration_version,
                status="passed",
                checked_at__gte=timezone.now() - timedelta(hours=24),
            )
            if not mailbox.configuration_ciphertext or set(
                passed.values_list("protocol", flat=True)
            ) != {"smtp", "imap"}:
                raise ValidationError("Check both protocols")
            mailbox.active = True
            mailbox.save(update_fields=["active"])
        audit(request.user, "mailbox." + action, mailbox.pk)
        return Response({"active": mailbox.active, "limit": mailbox.daily_limit})
