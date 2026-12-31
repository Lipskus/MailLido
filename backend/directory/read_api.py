"""Isolated v2 pilot. Session-only administration, key-only subject lookup."""

from django.db import transaction
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework import serializers
from rest_framework.decorators import api_view, authentication_classes, permission_classes
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.permissions import BasePermission
from rest_framework.response import Response

from . import read_keys
from .ownership import authenticated_member
from .views import parse


class RequestKey(serializers.Serializer):
    mailbox = serializers.UUIDField()
    label = serializers.CharField(max_length=100)
    expires_at = serializers.DateTimeField()


class IssuedKey(serializers.Serializer):
    id = serializers.UUIDField()
    secret = serializers.CharField()


class Subject(serializers.Serializer):
    subject = serializers.CharField()


@extend_schema(request=RequestKey, responses={201: IssuedKey})
@api_view(["POST"])
@transaction.atomic
def create(request):
    authenticated_member(request)
    if request.query_params:
        raise ValidationError("Unexpected parameter")
    values = parse(RequestKey, request.data)
    identifier, secret = read_keys.issue(
        request.user, values["mailbox"], values["label"], values["expires_at"]
    )
    return Response(
        {"id": identifier, "secret": secret}, status=201, headers={"Cache-Control": "no-store"}
    )


@extend_schema(request=None, responses={204: None})
@api_view(["POST"])
@transaction.atomic
def revoke(request, identifier):
    authenticated_member(request)
    if request.query_params or request.data:
        raise ValidationError("Unexpected parameter")
    read_keys.revoke(request.user, identifier)
    return Response(status=204)


class SubjectAccess(BasePermission):
    def has_permission(self, request, view):
        scheme, _, secret = request.headers.get("Authorization", "").partition(" ")
        if scheme.lower() != "bearer" or request.query_params or request.method != "GET":
            raise PermissionDenied()
        request.mail_subject = read_keys.read_subject(secret, view.kwargs["thread_id"])
        return True


@extend_schema(
    parameters=[OpenApiParameter("Authorization", str, OpenApiParameter.HEADER, required=True)],
    responses=Subject,
)
@api_view(["GET"])
@authentication_classes([])
@permission_classes([SubjectAccess])
def subject(request, thread_id):
    return Response({"subject": request.mail_subject}, headers={"Cache-Control": "no-store"})
