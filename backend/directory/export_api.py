"""Session-authenticated export requests in the isolated directory URL configuration."""

import csv
import io

from django.db import transaction
from django.http import HttpResponse
from drf_spectacular.utils import extend_schema
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response

from .exports import advance, schedule
from .views import parse


class ExportSelection(serializers.Serializer):
    people = serializers.ListField(child=serializers.UUIDField(), min_length=1, max_length=10000)


class ExportTicket(serializers.Serializer):
    id = serializers.UUIDField()


@extend_schema(request=ExportSelection, responses={202: ExportTicket})
@api_view(["POST"])
def request_export(request):
    identifiers = parse(ExportSelection, request.data)["people"]
    if len(identifiers) != len(set(identifiers)):
        raise ValidationError("Repeated person")
    identifier = schedule(request.user, identifiers)
    return Response({"id": str(identifier)}, status=202)


def cell(text):
    if text.lstrip().startswith(("=", "+", "-", "@")) or text.startswith(("\t", "\r", "\n")):
        return "'" + text
    return text


@extend_schema(request=ExportTicket, responses={(200, "text/csv"): str})
@api_view(["POST"])
@transaction.atomic
def download(request):
    identifier = parse(ExportTicket, request.data)["id"]
    rows = advance(request.user, identifier, download=True)
    if rows is None:
        # Keep the terminal blocked state when the permission check fails.
        return Response(status=403)
    stream = io.StringIO(newline="")
    writer = csv.writer(stream)
    columns = ("name", "phone", "language", "country")
    writer.writerow(columns)
    for row in rows:
        writer.writerow(cell(row[key]) for key in columns)
    response = HttpResponse(stream.getvalue(), content_type="text/csv; charset=utf-8")
    response["Content-Disposition"] = 'attachment; filename="people.csv"'
    response["Cache-Control"] = "no-store"
    return response
