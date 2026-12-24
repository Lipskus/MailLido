"""Read-only public HTTPS check from the core host, independent of mTLS control."""

import json
import ssl
from urllib.parse import urlsplit
from urllib.request import HTTPSHandler, ProxyHandler, Request, build_opener

from .client import NoRedirect, PublicUnavailable


def probe(origin):
    url = urlsplit(origin)
    if (
        url.scheme != "https"
        or not url.hostname
        or url.username
        or url.password
        or url.query
        or url.fragment
        or url.path not in {"", "/"}
    ):
        raise PublicUnavailable("Invalid public origin")
    opener = build_opener(
        ProxyHandler({}), NoRedirect(), HTTPSHandler(context=ssl.create_default_context())
    )
    try:
        with opener.open(
            Request(origin.rstrip("/") + "/health/ready/", headers={"Accept": "application/json"}),
            timeout=5,
        ) as reply:
            body = reply.read(1025)
            if reply.status != 200 or len(body) > 1024 or json.loads(body) != {"status": "ok"}:
                raise PublicUnavailable("Invalid public readiness response")
    except Exception as exc:
        raise PublicUnavailable("Public HTTPS check failed") from exc
