"""Bounded outbound mTLS client; no redirects, proxy inheritance or insecure fallback."""

import json
import ssl
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, HTTPSHandler, ProxyHandler, Request, build_opener


class PublicUnavailable(Exception):
    pass


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        raise PublicUnavailable("Public redirect rejected")


class PublicClient:
    def __init__(self, base_url, ca_file, certificate_file, key_file):
        url = urlsplit(base_url)
        if (
            url.scheme != "https"
            or not url.hostname
            or url.username
            or url.password
            or url.query
            or url.fragment
            or url.path not in {"", "/"}
        ):
            raise ValueError("An HTTPS control origin is required")
        self.base_url = base_url.rstrip("/")
        context = ssl.create_default_context(cafile=ca_file)
        context.load_cert_chain(certificate_file, key_file)
        self.opener = build_opener(ProxyHandler({}), NoRedirect(), HTTPSHandler(context=context))

    def call(self, operation, data):
        if operation not in {
            "status",
            "provision",
            "events",
            "ack",
            "check",
            "track-provision",
            "track-check",
        }:
            raise ValueError("Unknown control operation")
        request = Request(
            self.base_url + "/control/v1/" + operation + "/",
            data=json.dumps(data).encode(),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        try:
            with self.opener.open(request, timeout=5) as response:
                payload = response.read(65537)
                if len(payload) > 65536 or response.status != 200:
                    raise PublicUnavailable("Invalid public response")
                result = json.loads(payload)
                if not isinstance(result, dict):
                    raise PublicUnavailable("Invalid public response")
                return result
        except Exception as exc:
            raise PublicUnavailable("Public service unavailable") from exc
