"""Certbot HTTP-01 publication through a separately enrolled public deployer."""

import json
import os
import sys
from pathlib import Path

from dns_hook import atomic


def cleanup(path):
    from engine import remote_call

    state = json.loads(path.read_text())
    if state["phase"] == "cleaned":
        return
    remote_call(
        state["deploy"],
        "challenge",
        {"target": state["target"], "job_id": state["job_id"], "remove": True},
    )
    state["phase"] = "cleaned"
    atomic(path, state)


def authenticate(path, domain, token, validation):
    from engine import CertificateError, remote_call

    state = json.loads(path.read_text())
    if domain != state["hostname"]:
        raise CertificateError("challenge_scope_rejected")
    state["phase"] = "creating"
    atomic(path, state)
    remote_call(
        state["deploy"],
        "challenge",
        {
            "target": state["target"],
            "job_id": state["job_id"],
            "token": token,
            "validation": validation,
        },
    )
    state["phase"] = "created"
    atomic(path, state)


if __name__ == "__main__":
    try:
        path = Path(os.environ["MAILLIDO_HTTP_JOB"])
        if sys.argv[1] == "auth":
            authenticate(
                path,
                os.environ["CERTBOT_DOMAIN"],
                os.environ["CERTBOT_TOKEN"],
                os.environ["CERTBOT_VALIDATION"],
            )
        elif sys.argv[1] == "cleanup":
            cleanup(path)
        else:
            raise ValueError
    except Exception:
        print("Certificate HTTP hook failed; inspect the private job status.", file=sys.stderr)
        raise SystemExit(1) from None
