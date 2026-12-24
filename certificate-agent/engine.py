"""Constrained certificate operations. Targets and filesystem paths are host-enrolled."""

import hashlib
import json
import os
import re
import shlex
import signal
import socket
import ssl
import subprocess
import sys
import threading
import time
import urllib.request
import uuid
from datetime import datetime, timezone
from pathlib import Path

from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from dns_hook import atomic, cleanup


class CertificateError(Exception):
    pass


def require(value, code):
    if not value:
        raise CertificateError(code)


def validate_policy(policy):
    require(policy.get("mode") in {"issuer", "deployer"}, "invalid_mode")
    require(Path(policy["state_dir"]).is_absolute(), "invalid_state_directory")
    require(
        isinstance(policy.get("targets"), dict) and 1 <= len(policy["targets"]) <= 10,
        "invalid_targets",
    )
    for key, target in policy["targets"].items():
        require(re.fullmatch(r"[a-z][a-z0-9-]{1,39}", key), "invalid_target_id")
        hostname = target.get("hostname", "")
        require(
            len(hostname) <= 253
            and "." in hostname
            and all(
                re.fullmatch(r"[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?", p)
                for p in hostname.split(".")
            ),
            "invalid_hostname",
        )
        require(
            target.get("method") in {"dns_cloudflare", "http01", "custom", "external"},
            "invalid_method",
        )
        if target["method"] == "http01":
            require(target.get("zone") == "public", "private_http01_forbidden")
        if policy["mode"] == "deployer":
            require(target["method"] in {"custom", "external"}, "public_agent_cannot_issue")
            require(
                "credential_file" not in target and "zone_id" not in target,
                "public_dns_secret_forbidden",
            )
        if target["method"] == "dns_cloudflare":
            require(re.fullmatch(r"[0-9a-f]{32}", target.get("zone_id", "")), "invalid_zone")
            require(Path(target["credential_file"]).is_absolute(), "invalid_credential_reference")
        deploy = target["deploy"]
        require(deploy.get("kind") in {"local", "remote", "external"}, "invalid_deployment")
        if deploy["kind"] == "local":
            require(Path(deploy["directory"]).is_absolute(), "invalid_certificate_directory")
            require(
                type(deploy.get("reload_pid")) is int and deploy["reload_pid"] > 0,
                "invalid_reload_target",
            )
            require(1 <= deploy.get("verify_port", 8443) <= 65535, "invalid_probe_port")
        elif deploy["kind"] == "remote":
            require(policy["mode"] == "issuer", "deployer_cannot_forward")
            require(deploy["origin"].startswith("https://"), "https_deployment_required")
    return policy


def inspect_pair(certificate, key, hostname):
    require(len(certificate) <= 131072 and len(key) <= 32768, "certificate_size_limit")
    certs = x509.load_pem_x509_certificates(certificate.encode())
    require(certs, "empty_certificate")
    leaf = certs[0]
    private = serialization.load_pem_private_key(key.encode(), password=None)
    encoding = serialization.Encoding.DER
    format = serialization.PublicFormat.SubjectPublicKeyInfo
    require(
        private.public_key().public_bytes(encoding, format)
        == leaf.public_key().public_bytes(encoding, format),
        "key_mismatch",
    )
    names = leaf.extensions.get_extension_for_class(
        x509.SubjectAlternativeName
    ).value.get_values_for_type(x509.DNSName)
    require(hostname in names, "hostname_mismatch")
    now = datetime.now(timezone.utc)
    require(
        leaf.not_valid_before_utc <= now < leaf.not_valid_after_utc, "certificate_expired_or_future"
    )
    for child, parent in zip(certs, certs[1:]):
        child.verify_directly_issued_by(parent)
    return {
        "hostname": hostname,
        "issuer": leaf.issuer.rfc4514_string(),
        "expires_at": leaf.not_valid_after_utc.isoformat(),
        "fingerprint": leaf.fingerprint(hashes.SHA256()).hex(),
    }


def probe(target, certificate, expected):
    deploy = target["deploy"]
    context = ssl.create_default_context(cadata=certificate)
    context.verify_flags |= ssl.VERIFY_X509_PARTIAL_CHAIN
    for _ in range(10):
        try:
            with socket.create_connection(
                (deploy["verify_host"], deploy.get("verify_port", 8443)), timeout=3
            ) as raw:
                with context.wrap_socket(raw, server_hostname=target["hostname"]) as stream:
                    if hashlib.sha256(stream.getpeercert(binary_form=True)).hexdigest() == expected:
                        return True
        except (OSError, ssl.SSLError):
            pass
        time.sleep(0.5)
    return False


def deploy_local(target, certificate, key, reload=None, verify=None):
    info = inspect_pair(certificate, key, target["hostname"])
    folder = Path(target["deploy"]["directory"])
    folder.mkdir(parents=True, exist_ok=True, mode=0o700)
    generation = folder / ("generation-" + uuid.uuid4().hex)
    generation.mkdir(mode=0o700)
    for name, value in [("fullchain.pem", certificate), ("privkey.pem", key)]:
        with open(generation / name, "x", opener=lambda p, f: os.open(p, f, 0o600)) as stream:
            stream.write(value)
            stream.flush()
            os.fsync(stream.fileno())
    current = folder / "current"
    previous = os.readlink(current) if current.is_symlink() else None
    require(not current.exists() or current.is_symlink(), "certificate_pointer_conflict")
    pending = folder / ".current.pending"
    pending.unlink(missing_ok=True)
    pending.symlink_to(generation.name)
    os.replace(pending, current)
    reload = reload or (lambda: os.kill(target["deploy"]["reload_pid"], signal.SIGHUP))
    try:
        reload()
        require((verify or probe)(target, certificate, info["fingerprint"]), "endpoint_not_updated")
    except Exception:
        if previous:
            pending.symlink_to(previous)
            os.replace(pending, current)
            reload()
        else:
            current.unlink(missing_ok=True)
        raise
    # Retain this generation and the prior pair; no broad deletion of arbitrary files.
    for old in folder.glob("generation-*"):
        if old.name not in {generation.name, previous} and old.is_dir() and not old.is_symlink():
            for name in ("fullchain.pem", "privkey.pem"):
                (old / name).unlink(missing_ok=True)
            try:
                old.rmdir()
            except OSError:
                pass
    return {**info, "status": "installed"}


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        raise CertificateError("redirect_rejected")


def remote_call(deploy, operation, payload):
    context = ssl.create_default_context(cafile=deploy["ca_file"])
    context.load_cert_chain(deploy["client_cert"], deploy["client_key"])
    opener = urllib.request.build_opener(
        urllib.request.ProxyHandler({}), NoRedirect(), urllib.request.HTTPSHandler(context=context)
    )
    body = json.dumps(payload).encode() if payload is not None else None
    req = urllib.request.Request(
        deploy["origin"].rstrip("/") + "/v1/" + operation,
        data=body,
        headers={"Content-Type": "application/json"},
    )
    with opener.open(req, timeout=10) as response:
        data = response.read(262145)
        require(len(data) <= 262144, "response_limit")
        return json.loads(data)


class Engine:
    def __init__(self, policy, runner=None):
        self.policy = validate_policy(policy)
        self.root = Path(policy["state_dir"])
        self.root.mkdir(parents=True, exist_ok=True, mode=0o700)
        (self.root / "jobs").mkdir(exist_ok=True, mode=0o700)
        (self.root / "dns").mkdir(exist_ok=True, mode=0o700)
        self.lock = threading.Lock()
        self.runner = runner or self.command
        self.cleanup_pending = False
        for path in (self.root / "jobs").glob("*.json"):
            data = json.loads(path.read_text())
            if data["status"] in {"queued", "running"}:
                data["status"] = "interrupted"
                atomic(path, data)
        self.retry_cleanup()

    def retry_cleanup(self):
        self.cleanup_pending = False
        for path in (self.root / "dns").glob("*.json"):
            try:
                if json.loads(path.read_text()).get("kind") == "http":
                    from http_hook import cleanup as http_cleanup

                    http_cleanup(path)
                else:
                    cleanup(path)
            except Exception:
                self.cleanup_pending = True

    def command(self, args, env):
        with subprocess.Popen(
            args,
            env=env,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            start_new_session=True,
        ) as process:
            try:
                require(process.wait(timeout=600) == 0, "acme_failed")
            except subprocess.TimeoutExpired:
                os.killpg(process.pid, signal.SIGKILL)
                process.wait()
                raise CertificateError("acme_timeout") from None

    def targets(self):
        result = []
        for key, target in self.policy["targets"].items():
            status = {
                "id": key,
                "hostname": target["hostname"],
                "method": target["method"],
                "zone": target.get("zone", "public"),
                "status": "not_installed",
                "credential_configured": bool(
                    target.get("credential_file") and Path(target["credential_file"]).is_file()
                ),
                "staging": target.get("staging", True),
            }
            saved = self.root / ("target-" + key + ".json")
            if saved.exists():
                status.update(json.loads(saved.read_text()))
            result.append(status)
        return {
            "targets": result,
            "cleanup_pending": self.cleanup_pending,
            "jobs": [
                json.loads(p.read_text())
                for p in sorted(
                    (self.root / "jobs").glob("*.json"),
                    key=lambda p: p.stat().st_mtime,
                    reverse=True,
                )[:30]
            ],
        }

    def credential(self, target_id, token):
        require(self.policy["mode"] == "issuer", "credential_forbidden")
        target = self.policy["targets"].get(target_id)
        require(target and target["method"] == "dns_cloudflare", "credential_target_rejected")
        require(
            isinstance(token, str) and re.fullmatch(r"[A-Za-z0-9_-]{20,200}", token),
            "invalid_token",
        )
        with self.lock:
            require(
                not any(
                    json.loads(p.read_text())["status"] in {"queued", "running"}
                    for p in (self.root / "jobs").glob("*.json")
                ),
                "agent_busy",
            )
            path = Path(target["credential_file"])
            path.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
            temporary = path.with_suffix(".pending")
            with open(temporary, "w", opener=lambda p, f: os.open(p, f, 0o600)) as stream:
                stream.write(token)
                stream.flush()
                os.fsync(stream.fileno())
            os.replace(temporary, path)
            return {"configured": True}

    def http_challenge(self, data):
        require(self.policy["mode"] == "deployer", "http_challenge_role_rejected")
        require(
            set(data) <= {"target", "job_id", "token", "validation", "remove"},
            "invalid_challenge_fields",
        )
        target = self.policy["targets"].get(data.get("target"))
        require(
            target and target.get("zone") == "public" and target.get("webroot"),
            "challenge_target_rejected",
        )
        job = str(uuid.UUID(data["job_id"]))
        journal = self.root / ("http-" + job + ".json")
        with self.lock:
            if data.get("remove") is True:
                if journal.exists():
                    saved = json.loads(journal.read_text())
                    require(saved["target"] == data["target"], "challenge_target_mismatch")
                    (
                        Path(target["webroot"]) / ".well-known/acme-challenge" / saved["token"]
                    ).unlink(missing_ok=True)
                    journal.unlink()
                return {"removed": True}
            token = data.get("token", "")
            validation = data.get("validation", "")
            require(
                re.fullmatch(r"[A-Za-z0-9_-]{20,256}", token)
                and re.fullmatch(re.escape(token) + r"\.[A-Za-z0-9_-]{20,256}", validation),
                "invalid_http_challenge",
            )
            folder = Path(target["webroot"]) / ".well-known/acme-challenge"
            folder.mkdir(parents=True, exist_ok=True, mode=0o755)
            if journal.exists():
                require(json.loads(journal.read_text())["token"] == token, "challenge_conflict")
            elif (folder / token).exists():
                raise CertificateError("challenge_conflict")
            atomic(journal, {"target": data["target"], "token": token, "created_at": time.time()})
            with open(folder / token, "w", opener=lambda p, f: os.open(p, f, 0o644)) as stream:
                stream.write(validation)
            return {"installed": True}

    def submit(self, data):
        require(
            set(data) <= {"request_key", "target", "action", "certificate", "key"}
            and {"request_key", "target", "action"} <= set(data),
            "invalid_job_fields",
        )
        identifier = str(uuid.UUID(data["request_key"]))
        target = self.policy["targets"].get(data["target"])
        require(target is not None, "unknown_target")
        require(data["action"] in {"check", "issue", "renew", "install"}, "unknown_action")
        if self.policy["mode"] == "deployer":
            require(data["action"] in {"check", "install"}, "issuance_forbidden")
        if data["action"] in {"issue", "renew"}:
            require(target["method"] in {"dns_cloudflare", "http01"}, "issuance_method_rejected")
        if data["action"] == "install":
            inspect_pair(data.get("certificate", ""), data.get("key", ""), target["hostname"])
        else:
            require("certificate" not in data and "key" not in data, "unused_secret_rejected")
        digest = hashlib.sha256(json.dumps(data, sort_keys=True).encode()).hexdigest()
        with self.lock:
            path = self.root / "jobs" / (identifier + ".json")
            if path.exists():
                existing = json.loads(path.read_text())
                require(existing["digest"] == digest, "request_key_conflict")
                return existing
            # Bound expensive issuance and serialize all jobs per agent.
            require(
                not any(
                    json.loads(p.read_text())["status"] in {"queued", "running"}
                    for p in (self.root / "jobs").glob("*.json")
                ),
                "agent_busy",
            )
            if data["action"] == "issue":
                previous = [json.loads(p.read_text()) for p in (self.root / "jobs").glob("*.json")]
                require(
                    not any(
                        j["target"] == data["target"]
                        and j["action"] == "issue"
                        and time.time() - j["created_at"] < 3600
                        for j in previous
                    ),
                    "issuance_backoff",
                )
            job = {
                "id": identifier,
                "target": data["target"],
                "action": data["action"],
                "digest": digest,
                "status": "queued",
                "created_at": time.time(),
            }
            atomic(path, job)
            threading.Thread(target=self.execute, args=(path, job, data), daemon=True).start()
            return job

    def execute(self, path, job, data):
        target = self.policy["targets"][job["target"]]
        job["status"] = "running"
        atomic(path, job)
        try:
            self.retry_cleanup()
            require(not self.cleanup_pending, "dns_cleanup_pending")
            if job["action"] == "check":
                deploy = target["deploy"]
                if deploy["kind"] == "local":
                    folder = Path(deploy["directory"]) / "current"
                    certificate = (folder / "fullchain.pem").read_text()
                    result = inspect_pair(
                        certificate, (folder / "privkey.pem").read_text(), target["hostname"]
                    )
                    require(probe(target, certificate, result["fingerprint"]), "endpoint_mismatch")
                    result["status"] = "installed"
                elif deploy["kind"] == "remote":
                    result = self.remote_job(
                        deploy,
                        {"request_key": job["id"], "target": deploy["target"], "action": "check"},
                    )
                else:
                    raise CertificateError("external_verification_required")
                atomic(self.root / ("target-" + job["target"] + ".json"), result)
            else:
                if job["action"] == "install":
                    certificate, key = data["certificate"], data["key"]
                else:
                    certificate, key = self.issue(job, target)
                result = self.deploy(job, target, certificate, key)
                atomic(self.root / ("target-" + job["target"] + ".json"), result)
            job["status"] = "succeeded"
            job["result"] = result
        except Exception as error:
            job["status"] = "failed"
            job["error"] = str(error) if isinstance(error, CertificateError) else "operation_failed"
        finally:
            self.retry_cleanup()
            job["finished_at"] = time.time()
            atomic(path, job)

    def issue(self, job, target):
        require(target.get("terms_accepted") is True, "acme_terms_required")
        name = job["target"]
        directory = self.root / "acme" / name
        directory.mkdir(parents=True, exist_ok=True, mode=0o700)
        common = [
            "certbot",
            "--non-interactive",
            "--config-dir",
            str(directory),
            "--work-dir",
            str(directory / "work"),
            "--logs-dir",
            str(directory / "logs"),
            "--cert-name",
            name,
        ]
        env = dict(os.environ)
        journal = self.root / "dns" / (job["id"] + ".json")
        args = [
            *common,
            "certonly",
            "--agree-tos",
            "--email",
            target["email"],
            "-d",
            target["hostname"],
            "--server",
            "https://acme-staging-v02.api.letsencrypt.org/directory"
            if target.get("staging", True)
            else "https://acme-v02.api.letsencrypt.org/directory",
        ]
        if target["method"] == "dns_cloudflare":
            atomic(
                journal,
                {
                    "hostname": target["hostname"],
                    "zone_id": target["zone_id"],
                    "credential_file": target["credential_file"],
                    "comment": "maillido:" + job["id"],
                    "propagation_seconds": target.get("propagation_seconds", 60),
                    "phase": "pending",
                },
            )
            env["MAILLIDO_DNS_JOB"] = str(journal)
            hook = str(Path(__file__).with_name("dns_hook.py"))
            args += [
                "--manual",
                "--preferred-challenges",
                "dns",
                "--manual-auth-hook",
                shlex.join([sys.executable, hook, "auth"]),
                "--manual-cleanup-hook",
                shlex.join([sys.executable, hook, "cleanup"]),
            ]
        else:
            if target.get("http_deploy"):
                journal = self.root / "dns" / (job["id"] + "-http.json")
                atomic(
                    journal,
                    {
                        "kind": "http",
                        "hostname": target["hostname"],
                        "job_id": job["id"],
                        "target": target["http_deploy"]["target"],
                        "deploy": target["http_deploy"],
                        "phase": "pending",
                    },
                )
                env["MAILLIDO_HTTP_JOB"] = str(journal)
                hook = str(Path(__file__).with_name("http_hook.py"))
                args += [
                    "--manual",
                    "--preferred-challenges",
                    "http",
                    "--manual-auth-hook",
                    shlex.join([sys.executable, hook, "auth"]),
                    "--manual-cleanup-hook",
                    shlex.join([sys.executable, hook, "cleanup"]),
                ]
            else:
                args += ["--webroot", "--webroot-path", target["webroot"]]
        if job["action"] == "renew":
            args = [*common, "renew"]
        try:
            self.runner(args, env)
        finally:
            if journal.exists():
                if json.loads(journal.read_text()).get("kind") == "http":
                    from http_hook import cleanup as http_cleanup

                    http_cleanup(journal)
                else:
                    cleanup(journal)
        return (directory / "live" / name / "fullchain.pem").read_text(), (
            directory / "live" / name / "privkey.pem"
        ).read_text()

    def deploy(self, job, target, certificate, key):
        info = inspect_pair(certificate, key, target["hostname"])
        deploy = target["deploy"]
        if deploy["kind"] == "external":
            return {**info, "status": "issued_not_deployed"}
        if deploy["kind"] == "local":
            return deploy_local(target, certificate, key)
        return self.remote_job(
            deploy,
            {
                "request_key": job["id"],
                "target": deploy["target"],
                "action": "install",
                "certificate": certificate,
                "key": key,
            },
        )

    def remote_job(self, deploy, payload):
        result = remote_call(deploy, "jobs", payload)
        for _ in range(30):
            time.sleep(1)
            status = remote_call(deploy, "status", None)
            item = next((j for j in status["jobs"] if j["id"] == result["id"]), None)
            if item and item["status"] == "succeeded":
                return item["result"]
            if item and item["status"] in {"failed", "interrupted"}:
                raise CertificateError("remote_deployment_failed")
        raise CertificateError("remote_deployment_timeout")

    def renewal_loop(self):
        while True:
            for target, item in self.policy["targets"].items():
                if (
                    self.policy["mode"] != "issuer"
                    or item["method"] not in {"dns_cloudflare", "http01"}
                    or not (self.root / ("target-" + target + ".json")).exists()
                ):
                    continue
                previous = [json.loads(p.read_text()) for p in (self.root / "jobs").glob("*.json")]
                if any(
                    j["target"] == target
                    and j["action"] == "renew"
                    and time.time() - j["created_at"] < 12 * 60 * 60
                    for j in previous
                ):
                    continue
                try:
                    job = self.submit(
                        {"request_key": str(uuid.uuid4()), "target": target, "action": "renew"}
                    )
                    path = self.root / "jobs" / (job["id"] + ".json")
                    for _ in range(700):
                        if json.loads(path.read_text())["status"] not in {"queued", "running"}:
                            break
                        time.sleep(1)
                except Exception:
                    pass
            time.sleep(60 * 60)
