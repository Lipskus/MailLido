"""Bounded text-only XLSX input. No files extracted, formulas or external references evaluated."""

import csv
import io
import re
import zipfile
import zlib
from xml.etree import ElementTree as xml

from drf_spectacular.utils import extend_schema, inline_serializer
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response

from .views import writable


def part(book, name):
    info = book.getinfo(name)
    if info.file_size > 3_000_000 or info.compress_type not in (0, 8):
        raise ValueError
    raw = book.read(info)
    text = raw.decode("utf-8-sig")
    if "<!" in text or "\x00" in text or text.count("<") > 140000:
        raise ValueError
    return xml.fromstring(text)


def rich_text(node):
    return "".join(t.text or "" for t in node.iterfind(".//{*}t"))


def convert(payload):
    if len(payload) > 500000:
        raise ValueError
    with zipfile.ZipFile(io.BytesIO(payload)) as book:
        names = book.namelist()
        if (
            len(names) > 300
            or len(set(names)) != len(names)
            or any(n.endswith(".bin") for n in names)
        ):
            raise ValueError
        sheets = part(book, "xl/workbook.xml").findall("./{*}sheets/{*}sheet")
        if len(sheets) != 1 or sheets[0].get("state", "visible") != "visible":
            raise ValueError
        rid = next(v for k, v in sheets[0].attrib.items() if k.endswith("}id"))
        rels = part(book, "xl/_rels/workbook.xml.rels")
        target = next(
            r.attrib["Target"]
            for r in rels
            if r.get("Id") == rid and not r.get("TargetMode") == "External"
        )
        if not re.fullmatch(r"(?:/xl/)?worksheets/sheet[0-9]+\.xml", target):
            raise ValueError
        sheet = part(book, target[1:] if target.startswith("/") else "xl/" + target)
        strings = []
        if "xl/sharedStrings.xml" in names:
            strings = [rich_text(n) for n in part(book, "xl/sharedStrings.xml").findall("{*}si")]
        out = io.StringIO()
        writer = csv.writer(out)
        width = 0
        for index, row in enumerate(sheet.findall("./{*}sheetData/{*}row"), 1):
            if (
                index > 1001
                or int(row.get("r", index)) != index
                or row.get("hidden") in ("1", "true")
            ):
                raise ValueError
            values = []
            for cell in row.findall("{*}c"):
                match = re.fullmatch(r"([A-Z]{1,2})(\d+)", cell.get("r", ""))
                if not match or int(match[2]) != index or cell.find("{*}f") is not None:
                    raise ValueError
                col = 0
                for letter in match[1]:
                    col = 26 * col + ord(letter) - 64
                if not len(values) < col <= 100:
                    raise ValueError
                kind = cell.get("t", "n")
                value = cell.findtext("{*}v", "")
                if kind == "s":
                    if not value.isdecimal():
                        raise ValueError
                    value = strings[int(value)]
                elif kind == "inlineStr":
                    value = rich_text(cell)
                elif kind not in ("str", "n", "b"):
                    raise ValueError
                if len(value) > 2048:
                    raise ValueError
                values.extend([""] * (col - len(values) - 1))
                values.append(value)
            if index == 1:
                width = len(values)
            if not width or len(values) > width:
                raise ValueError
            writer.writerow(values + [""] * (width - len(values)))
            if out.tell() > 500000:
                raise ValueError
        if not width:
            raise ValueError
        return out.getvalue()


@extend_schema(
    request=inline_serializer("WorkbookInput", {"file": serializers.FileField()}),
    responses=inline_serializer("WorkbookText", {"csv": serializers.CharField()}),
)
@api_view(["POST"])
def workbook(request):
    writable(request)
    file = request.FILES.get("file")
    if not file or file.size > 500000:
        raise ValidationError("Expected one small workbook")
    try:
        return Response({"csv": convert(file.read())})
    except (
        ValueError,
        KeyError,
        IndexError,
        StopIteration,
        RuntimeError,
        xml.ParseError,
        zipfile.BadZipFile,
        zlib.error,
        OverflowError,
    ):
        raise ValidationError(
            "Expected one visible text-only worksheet with contiguous rows"
        ) from None
