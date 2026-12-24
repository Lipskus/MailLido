"""Private-panel facade for an independently enrolled mTLS certificate executor."""

import json
import ssl
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, HTTPSHandler, ProxyHandler, Request, build_opener

from django.conf import settings
from drf_spectacular.utils import extend_schema
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response

from .permissions import membership_for, require_workspace_admin
from .security import audit, require_recent


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        raise ValueError("Redirect rejected")


def configured():
    return all(
        getattr(settings, name, "")
        for name in [
            "CERTIFICATE_AGENT_ORIGIN",
            "CERTIFICATE_AGENT_CA",
            "CERTIFICATE_AGENT_CERT",
            "CERTIFICATE_AGENT_KEY",
        ]
    )


def call(operation, data=None):
    if not configured():
        raise ValueError("Executor not enrolled")
    url = urlsplit(settings.CERTIFICATE_AGENT_ORIGIN)
    if (
        url.scheme != "https"
        or not url.hostname
        or url.username
        or url.password
        or url.path not in {"", "/"}
        or url.query
        or url.fragment
    ):
        raise ValueError("Invalid executor origin")
    if operation not in {"status", "jobs", "credential"}:
        raise ValueError("Unknown executor operation")
    context = ssl.create_default_context(cafile=settings.CERTIFICATE_AGENT_CA)
    context.load_cert_chain(settings.CERTIFICATE_AGENT_CERT, settings.CERTIFICATE_AGENT_KEY)
    opener = build_opener(ProxyHandler({}), NoRedirect(), HTTPSHandler(context=context))
    request = Request(
        settings.CERTIFICATE_AGENT_ORIGIN.rstrip("/") + "/v1/" + operation,
        data=json.dumps(data).encode() if data is not None else None,
        headers={"Content-Type": "application/json"},
    )
    with opener.open(request, timeout=10) as response:
        body = response.read(262145)
        if len(body) > 262144:
            raise ValueError("Executor response limit")
        return json.loads(body)


class Target(serializers.Serializer):
    id = serializers.CharField()
    hostname = serializers.CharField()
    method = serializers.CharField()
    zone = serializers.CharField()
    status = serializers.CharField()
    credential_configured = serializers.BooleanField()
    staging = serializers.BooleanField()
    issuer = serializers.CharField(required=False)
    expires_at = serializers.CharField(required=False)
    fingerprint = serializers.CharField(required=False)


class Job(serializers.Serializer):
    id = serializers.UUIDField()
    target = serializers.CharField()
    action = serializers.CharField()
    status = serializers.CharField()
    error = serializers.CharField(required=False)


class Status(serializers.Serializer):
    configured = serializers.BooleanField()
    available = serializers.BooleanField()
    cleanup_pending = serializers.BooleanField()
    targets = Target(many=True)
    jobs = Job(many=True)


@extend_schema(responses=Status)
@api_view(["GET"])
def status(request):
    require_workspace_admin(membership_for(request.user))
    payload = {
        "configured": configured(),
        "available": False,
        "cleanup_pending": False,
        "targets": [],
        "jobs": [],
    }
    if configured():
        try:
            reply = call("status")
            # Serialize only allowlisted metadata; never relay an opaque executor response.
            payload.update(
                available=True,
                cleanup_pending=bool(reply["cleanup_pending"]),
                targets=Target(reply["targets"], many=True).data,
                jobs=Job(reply["jobs"], many=True).data,
            )
        except Exception:
            return Response(payload, status=503)
    return Response(payload)


class JobInput(serializers.Serializer):
    request_key = serializers.UUIDField()
    target = serializers.ChoiceField(choices=["core", "public"])
    action = serializers.ChoiceField(choices=["check", "issue", "renew", "install"])
    certificate = serializers.CharField(max_length=131072, write_only=True, required=False)
    key = serializers.CharField(max_length=32768, write_only=True, required=False)

    def validate(self, data):
        if data["action"] == "install" and not (data.get("certificate") and data.get("key")):
            raise ValidationError("Certificate and key are required")
        if data["action"] != "install" and ("certificate" in data or "key" in data):
            raise ValidationError("Unused secret fields")
        return data


@extend_schema(request=JobInput, responses=Job)
@api_view(["POST"])
def submit(request):
    require_workspace_admin(membership_for(request.user))
    require_recent(request)
    serializer = JobInput(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data
    data["request_key"] = str(data["request_key"])
    try:
        reply = call("jobs", data)
        result = Job(reply).data
    except Exception:
        return Response(
            {"error": {"code": "certificate_executor_unavailable_or_rejected"}}, status=503
        )
    audit(request.user, "certificate.job_requested", data["request_key"])
    return Response(result, status=202)


class CredentialInput(serializers.Serializer):
    target = serializers.ChoiceField(choices=["core", "public"])
    token = serializers.RegexField(r"^[A-Za-z0-9_-]{20,200}$", write_only=True)


@extend_schema(request=CredentialInput, responses={204: None})
@api_view(["POST"])
def credential(request):
    require_workspace_admin(membership_for(request.user))
    require_recent(request)
    serializer = CredentialInput(data=request.data)
    serializer.is_valid(raise_exception=True)
    try:
        call("credential", serializer.validated_data)
    except Exception:
        return Response(
            {"error": {"code": "certificate_executor_unavailable_or_rejected"}}, status=503
        )
    audit(request.user, "certificate.credential_replaced", serializer.validated_data["target"])
    return Response(status=204)
