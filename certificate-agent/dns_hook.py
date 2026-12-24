"""Certbot DNS-01 hook with a per-job Cloudflare record ownership journal."""

import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path


class DNSFailure(Exception):
    pass


def atomic(path, data):
    temporary = path.with_suffix(".pending")
    with open(temporary, "w", opener=lambda p, f: os.open(p, f, 0o600)) as stream:
        json.dump(data, stream)
        stream.flush()
        os.fsync(stream.fileno())
    os.replace(temporary, path)


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        raise DNSFailure("redirect_rejected")


class Cloudflare:
    def __init__(self, token_file):
        token = Path(token_file).read_text().strip()
        if not re.fullmatch(r"[A-Za-z0-9_-]{20,200}", token):
            raise DNSFailure("invalid_credential")
        self.token = token
        self.opener = urllib.request.build_opener(urllib.request.ProxyHandler({}), NoRedirect())

    def call(self, method, path, body=None):
        request = urllib.request.Request(
            "https://api.cloudflare.com/client/v4" + path,
            method=method,
            headers={"Authorization": "Bearer " + self.token, "Content-Type": "application/json"},
            data=json.dumps(body).encode() if body is not None else None,
        )
        try:
            with self.opener.open(request, timeout=15) as response:
                payload = response.read(262145)
                if len(payload) > 262144:
                    raise DNSFailure("provider_response_limit")
                result = json.loads(payload)
                if result.get("success") is not True:
                    raise DNSFailure("provider_rejected")
                return result
        except urllib.error.HTTPError as error:
            if error.code == 404 and method == "DELETE":
                return {"success": True, "result": None}
            raise DNSFailure("provider_unavailable") from None
        except (OSError, ValueError):
            raise DNSFailure("provider_unavailable") from None


def cleanup(path, api=None):
    state = json.loads(path.read_text())
    if not state.get("validation") or state.get("phase") == "cleaned":
        return
    api = api or Cloudflare(state["credential_file"])
    prefix = f"/zones/{state['zone_id']}/dns_records"
    # The unique comment survives a crash between provider creation and local ID persistence.
    query = urllib.parse.urlencode(
        {
            "type": "TXT",
            "name": state["record_name"],
            "comment.exact": state["comment"],
            "per_page": 100,
        }
    )
    records = api.call("GET", prefix + "?" + query)
    if records.get("result_info", {}).get("total_count", 0) > 100:
        raise DNSFailure("cleanup_requires_review")
    for record in records["result"] or []:
        if (
            record.get("comment") == state["comment"]
            and record.get("name") == state["record_name"]
            and record.get("content") == state["validation"]
            and re.fullmatch(r"[a-f0-9]{32}", record.get("id", ""))
        ):
            api.call("DELETE", prefix + "/" + record["id"])
    state["phase"] = "cleaned"
    atomic(path, state)


def authenticate(path, domain, validation, api=None, wait=None):
    import time

    state = json.loads(path.read_text())
    if domain != state["hostname"] or not re.fullmatch(r"[A-Za-z0-9_-]{20,256}", validation):
        raise DNSFailure("challenge_scope_rejected")
    api = api or Cloudflare(state["credential_file"])
    # Before contacting the provider, durably record what this job is allowed to remove.
    state.update(record_name="_acme-challenge." + domain, validation=validation, phase="creating")
    atomic(path, state)
    record = api.call(
        "POST",
        f"/zones/{state['zone_id']}/dns_records",
        {
            "type": "TXT",
            "name": state["record_name"],
            "content": validation,
            "ttl": 120,
            "comment": state["comment"],
        },
    )["result"]
    state.update(record_id=record["id"], phase="created")
    atomic(path, state)
    delay = state.get("propagation_seconds", 60)
    if not 10 <= delay <= 600:
        raise DNSFailure("invalid_propagation_delay")
    (wait or time.sleep)(delay)
    if wait is None:
        query = urllib.parse.urlencode({"name": state["record_name"], "type": "TXT"})
        visible = False
        opener = urllib.request.build_opener(urllib.request.ProxyHandler({}), NoRedirect())
        for _ in range(12):
            try:
                request = urllib.request.Request(
                    "https://cloudflare-dns.com/dns-query?" + query,
                    headers={"Accept": "application/dns-json"},
                )
                with opener.open(request, timeout=10) as response:
                    payload = response.read(65537)
                    if len(payload) > 65536:
                        raise DNSFailure("dns_response_limit")
                    result = json.loads(payload)
                    if any(
                        answer.get("type") == 16 and answer.get("data", "").strip('"') == validation
                        for answer in result.get("Answer", [])
                    ):
                        visible = True
                        break
            except (OSError, ValueError):
                pass
            time.sleep(5)
        if not visible:
            raise DNSFailure("dns_propagation_timeout")


if __name__ == "__main__":
    try:
        journal = Path(os.environ["MAILLIDO_DNS_JOB"])
        if sys.argv[1] == "auth":
            authenticate(journal, os.environ["CERTBOT_DOMAIN"], os.environ["CERTBOT_VALIDATION"])
        elif sys.argv[1] == "cleanup":
            cleanup(journal)
        else:
            raise DNSFailure("unknown_hook")
    except Exception:
        print("Certificate DNS hook failed; inspect the private job status.", file=sys.stderr)
        raise SystemExit(1) from None
