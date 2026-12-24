import json
import sys
import time
import uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path

import pytest
from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import rsa
from cryptography.x509.oid import NameOID

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "certificate-agent"))
from dns_hook import atomic, authenticate, cleanup  # noqa: E402
from engine import CertificateError, Engine, deploy_local, inspect_pair, validate_policy  # noqa: E402


def pair(host="crm.example.test"):
    key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    name = x509.Name([x509.NameAttribute(NameOID.COMMON_NAME, host)])
    cert = (
        x509.CertificateBuilder()
        .subject_name(name)
        .issuer_name(name)
        .public_key(key.public_key())
        .serial_number(x509.random_serial_number())
        .not_valid_before(datetime.now(timezone.utc) - timedelta(minutes=1))
        .not_valid_after(datetime.now(timezone.utc) + timedelta(days=2))
        .add_extension(x509.SubjectAlternativeName([x509.DNSName(host)]), critical=False)
        .sign(key, hashes.SHA256())
    )
    return cert.public_bytes(serialization.Encoding.PEM).decode(), key.private_bytes(
        serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8, serialization.NoEncryption()
    ).decode()


def target(tmp_path):
    return {
        "hostname": "crm.example.test",
        "method": "custom",
        "zone": "core",
        "deploy": {
            "kind": "local",
            "directory": str(tmp_path / "certificates"),
            "reload_pid": 1,
            "verify_host": "gateway",
            "verify_port": 8443,
        },
    }


def test_invalid_pair_and_failed_endpoint_preserve_previous_certificate(tmp_path):
    config = target(tmp_path)
    certificate, key = pair()
    deploy_local(config, certificate, key, reload=lambda: None, verify=lambda *args: True)
    before = (tmp_path / "certificates/current").readlink()
    other, other_key = pair()
    with pytest.raises(CertificateError):
        inspect_pair(certificate, other_key, config["hostname"])
    with pytest.raises(CertificateError):
        deploy_local(config, other, other_key, reload=lambda: None, verify=lambda *args: False)
    assert (tmp_path / "certificates/current").readlink() == before
    assert (tmp_path / "certificates/current/privkey.pem").read_text() == key
    with pytest.raises(CertificateError):
        inspect_pair(certificate, key, "other.example.test")


def test_public_deployer_cannot_receive_dns_credentials_or_issue(tmp_path):
    config = {
        "mode": "deployer",
        "state_dir": str(tmp_path / "state"),
        "targets": {"core": target(tmp_path)},
    }
    engine = Engine(config)
    with pytest.raises(CertificateError):
        engine.credential("core", "x" * 40)
    with pytest.raises(CertificateError):
        engine.submit({"request_key": str(uuid.uuid4()), "target": "core", "action": "issue"})
    config["targets"]["core"]["credential_file"] = "/secrets/cloudflare"
    with pytest.raises(CertificateError):
        validate_policy(config)


def test_jobs_are_idempotent_and_never_persist_uploaded_private_keys(tmp_path):
    config = {
        "mode": "issuer",
        "state_dir": str(tmp_path / "state"),
        "targets": {"core": {**target(tmp_path), "deploy": {"kind": "external"}}},
    }
    engine = Engine(config)
    certificate, key = pair()
    data = {
        "request_key": str(uuid.uuid4()),
        "target": "core",
        "action": "install",
        "certificate": certificate,
        "key": key,
    }
    result = engine.submit(data)
    for _ in range(50):
        saved = json.loads((tmp_path / "state/jobs" / (result["id"] + ".json")).read_text())
        if saved["status"] not in {"queued", "running"}:
            break
        time.sleep(0.02)
    assert saved["status"] == "succeeded"
    assert engine.submit(data)["id"] == result["id"]
    assert len(list((tmp_path / "state/jobs").glob("*.json"))) == 1
    assert key not in str(engine.targets())
    assert "PRIVATE KEY" not in "".join(p.read_text() for p in (tmp_path / "state").rglob("*.json"))


def test_dns_cleanup_recovers_create_response_loss_and_preserves_other_txt_values(tmp_path):
    class Provider:
        def __init__(self):
            self.records = [
                {
                    "id": "b" * 32,
                    "name": "_acme-challenge.crm.example.test",
                    "content": "v" * 43,
                    "comment": "another-owner",
                }
            ]

        def call(self, method, path, body=None):
            if method == "POST":
                self.records.append({**body, "id": "a" * 32})
                raise OSError("Simulated loss after provider committed the record")
            if method == "GET":
                return {
                    "result": self.records.copy(),
                    "result_info": {"total_count": len(self.records)},
                }
            self.records = [r for r in self.records if r["id"] != path.rsplit("/", 1)[1]]
            return {"result": None}

    api = Provider()
    journal = tmp_path / "job.json"
    atomic(
        journal,
        {
            "hostname": "crm.example.test",
            "zone_id": "c" * 32,
            "credential_file": "/unused",
            "comment": "maillido:" + str(uuid.uuid4()),
            "phase": "pending",
            "propagation_seconds": 60,
        },
    )
    with pytest.raises(OSError):
        authenticate(journal, "crm.example.test", "v" * 43, api=api, wait=lambda seconds: None)
    assert len(api.records) == 2
    cleanup(journal, api)
    cleanup(journal, api)
    assert len(api.records) == 1 and api.records[0]["comment"] == "another-owner"
    assert json.loads(journal.read_text())["phase"] == "cleaned"


def test_http_challenge_ownership_idempotency_and_path_restriction(tmp_path):
    public = {**target(tmp_path), "zone": "public", "webroot": str(tmp_path / "acme")}
    engine = Engine(
        {"mode": "deployer", "state_dir": str(tmp_path / "state"), "targets": {"public": public}}
    )
    token = "T" * 43
    data = {
        "target": "public",
        "job_id": str(uuid.uuid4()),
        "token": token,
        "validation": token + "." + "V" * 43,
    }
    assert engine.http_challenge(data) == {"installed": True}
    assert engine.http_challenge(data) == {"installed": True}
    challenge = tmp_path / "acme/.well-known/acme-challenge" / token
    assert challenge.read_text() == data["validation"]
    with pytest.raises(CertificateError):
        engine.http_challenge({**data, "job_id": str(uuid.uuid4())})
    with pytest.raises(CertificateError):
        engine.http_challenge({**data, "token": "../other"})
    assert challenge.exists()
    assert engine.http_challenge(
        {"target": "public", "job_id": data["job_id"], "remove": True}
    ) == {"removed": True}
    assert not challenge.exists()
    assert engine.http_challenge(
        {"target": "public", "job_id": data["job_id"], "remove": True}
    ) == {"removed": True}


def test_executor_listener_requires_client_certificate(tmp_path):
    import socket
    import ssl
    import subprocess
    import threading

    from server import Server

    def openssl(*args):
        subprocess.run(["openssl", *args], cwd=tmp_path, check=True, capture_output=True)

    openssl(
        "req",
        "-x509",
        "-newkey",
        "rsa:2048",
        "-nodes",
        "-keyout",
        "ca.key",
        "-out",
        "ca.pem",
        "-days",
        "1",
        "-subj",
        "/CN=Disposable executor test CA",
    )
    for name in ["server", "client"]:
        openssl(
            "req",
            "-newkey",
            "rsa:2048",
            "-nodes",
            "-keyout",
            name + ".key",
            "-out",
            name + ".csr",
            "-subj",
            "/CN=" + name,
        )
        (tmp_path / (name + ".ext")).write_text(
            "subjectAltName=DNS:localhost\nextendedKeyUsage="
            + ("serverAuth" if name == "server" else "clientAuth")
            + "\n"
        )
        openssl(
            "x509",
            "-req",
            "-in",
            name + ".csr",
            "-CA",
            "ca.pem",
            "-CAkey",
            "ca.key",
            "-CAcreateserial",
            "-out",
            name + ".pem",
            "-days",
            "1",
            "-extfile",
            name + ".ext",
        )
    context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    context.load_cert_chain(tmp_path / "server.pem", tmp_path / "server.key")
    context.load_verify_locations(tmp_path / "ca.pem")
    context.verify_mode = ssl.CERT_REQUIRED
    engine = Engine(
        {
            "mode": "deployer",
            "state_dir": str(tmp_path / "state"),
            "targets": {"public": {**target(tmp_path), "zone": "public"}},
        }
    )
    server = Server(("127.0.0.1", 0), engine, context)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    client = ssl.create_default_context(cafile=str(tmp_path / "ca.pem"))

    def request():
        with socket.create_connection(server.server_address, timeout=3) as raw:
            with client.wrap_socket(raw, server_hostname="localhost") as connection:
                connection.sendall(
                    b"GET /v1/status HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n\r\n"
                )
                return connection.recv(4096)

    try:
        with pytest.raises((ssl.SSLError, ConnectionError)):
            request()
        client.load_cert_chain(tmp_path / "client.pem", tmp_path / "client.key")
        assert b"200 OK" in request()
    finally:
        server.shutdown()
        server.server_close()
        thread.join(timeout=3)


def test_credential_rotation_waits_for_active_job(tmp_path):
    token_path = tmp_path / "token"
    config = {
        "mode": "issuer",
        "state_dir": str(tmp_path / "state"),
        "targets": {
            "core": {
                **target(tmp_path),
                "method": "dns_cloudflare",
                "credential_file": str(token_path),
                "zone_id": "a" * 32,
            }
        },
    }
    engine = Engine(config)
    engine.credential("core", "a" * 40)
    job = engine.root / "jobs" / (str(uuid.uuid4()) + ".json")
    atomic(job, {"status": "running"})
    with pytest.raises(CertificateError, match="agent_busy"):
        engine.credential("core", "b" * 40)
    assert token_path.read_text() == "a" * 40
    atomic(job, {"status": "failed"})
    assert engine.credential("core", "b" * 40) == {"configured": True}
    assert token_path.read_text() == "b" * 40
