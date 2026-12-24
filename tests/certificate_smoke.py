"""Disposable Docker fixture: enrolled public deployer, challenge and gateway reload.

Uses a local test CA only. Never contacts ACME or a DNS provider.
"""
import json
import shutil
import ssl
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
import uuid
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "installer"))
from certificates import enroll
from production import render_production
from test_production import release


def run(args, **kwargs):
    return subprocess.run(args, check=True, capture_output=True, **kwargs)


with tempfile.TemporaryDirectory(prefix="maillido-certificates-ci-") as temporary:
    work = Path(temporary)
    path = work / "public"
    config = json.loads((ROOT / "installer/examples/two-hosts.json").read_text())
    manager = json.loads((ROOT / "installer/examples/certificates.json").read_text())
    config["installation_id"] = "maillido-certificate-fixture"
    config["public"]["bind"] = manager["public"]["bind"] = "127.0.0.1"
    manager["public"]["hostname"] = "localhost"
    # Policy requires a fully qualified name, while localhost resolves without DNS.
    manager["public"]["hostname"] = "certdeploy.example.test"
    fixture = release()
    fixture["images"]["certificates"] = "maillido-test:certificates"
    render_production(config, fixture, "public", path)
    def openssl(*args):
        run(["openssl", *args], cwd=work)
    openssl("req", "-x509", "-newkey", "rsa:2048", "-nodes", "-keyout", "ca.key", "-out", "ca.pem", "-days", "1", "-subj", "/CN=Disposable certificate CI CA", "-addext", "keyUsage=critical,keyCertSign,cRLSign")
    for name in ["bootstrap", "replacement", "client", "manager"]:
        openssl("req", "-newkey", "rsa:2048", "-nodes", "-keyout", name+".key", "-out", name+".csr", "-subj", "/CN="+name)
        (work/(name+".ext")).write_text("subjectAltName=DNS:links.example.test,DNS:certdeploy.example.test,IP:127.0.0.1\nextendedKeyUsage="+("clientAuth" if name=="client" else "serverAuth")+"\nkeyUsage=critical,digitalSignature,keyEncipherment\nbasicConstraints=critical,CA:FALSE\nsubjectKeyIdentifier=hash\nauthorityKeyIdentifier=keyid,issuer\n")
        openssl("x509", "-req", "-in", name+".csr", "-CA", "ca.pem", "-CAkey", "ca.key", "-CAcreateserial", "-out", name+".pem", "-days", "1", "-extfile", name+".ext")
    for source, target in [("bootstrap.pem", "tls-cert"), ("bootstrap.key", "tls-key"), ("manager.pem", "agent-server-cert"), ("manager.key", "agent-server-key"), ("ca.pem", "agent-client-ca")]:
        shutil.copyfile(work/source, path/"secrets"/target)
        (path/"secrets"/target).chmod(0o444)
    enroll(path, config, manager, fixture, "public")
    data = json.loads((path/"compose.json").read_text())
    data["services"] = {key: value for key, value in data["services"].items() if key in {"gateway", "certificate-agent"}}
    data["services"]["api"] = {"image": "maillido-fixture:public", "command": ["python", "-m", "http.server", "8000"], "networks": ["app"]}
    data["services"]["gateway"]["ports"][0]["published"] = "19443"
    data["services"]["gateway"]["ports"][1]["published"] = "19080"
    data["services"]["certificate-agent"]["ports"][0]["published"] = "19445"
    used = set(data["services"]["certificate-agent"]["secrets"])
    data["secrets"] = {key: value for key, value in data["secrets"].items() if key in used}
    (path/"compose.json").write_text(json.dumps(data))
    context = ssl.create_default_context(cafile=str(work/"ca.pem"))
    context.load_cert_chain(work/"client.pem", work/"client.key")
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}), urllib.request.HTTPSHandler(context=context))
    def call(operation, payload=None):
        request = urllib.request.Request("https://127.0.0.1:19445/v1/"+operation, data=json.dumps(payload).encode() if payload is not None else None, headers={"Content-Type":"application/json"})
        with opener.open(request, timeout=5) as response:
            return json.load(response)
    def compose(*args):
        return run(["docker", "compose", "-f", str(path/"compose.json"), *args])
    try:
        compose("up", "-d")
        for attempt in range(60):
            try:
                call("status")
                break
            except (OSError, urllib.error.URLError) as error:
                last_error = str(error)
                time.sleep(1)
        else:
            print(compose("ps", "--all").stdout.decode())
            print(compose("logs", "--no-color", "--tail", "60", "certificate-agent", "gateway").stdout.decode())
            raise AssertionError("Certificate executor did not start: " + last_error)
        job_id = str(uuid.uuid4())
        token = "T"*43
        call("challenge", {"target":"public", "job_id":job_id, "token":token, "validation":token+"."+"V"*43})
        with urllib.request.urlopen("http://127.0.0.1:19080/.well-known/acme-challenge/"+token, timeout=5) as response:
            assert response.read().decode() == token+"."+"V"*43
        call("challenge", {"target":"public", "job_id":job_id, "remove":True})
        try:
            urllib.request.urlopen("http://127.0.0.1:19080/.well-known/acme-challenge/"+token, timeout=5)
            raise AssertionError("Challenge was not removed")
        except urllib.error.HTTPError as error:
            assert error.code == 404
        job = call("jobs", {"request_key":str(uuid.uuid4()), "target":"public", "action":"install", "certificate":(work/"replacement.pem").read_text()+(work/"ca.pem").read_text(), "key":(work/"replacement.key").read_text()})
        for attempt in range(30):
            item = next(j for j in call("status")["jobs"] if j["id"] == job["id"])
            if item["status"] not in {"queued", "running"}:
                break
            time.sleep(1)
        assert item["status"] == "succeeded", item
        assert (path/"certificates/current/privkey.pem").read_text() == (work/"replacement.key").read_text()
        import socket
        with socket.create_connection(("127.0.0.1", 19443), timeout=5) as raw:
            with context.wrap_socket(raw, server_hostname="links.example.test") as connection:
                import hashlib
                assert hashlib.sha256(connection.getpeercert(binary_form=True)).hexdigest() == item["result"]["fingerprint"]
        print("PASS: non-root mTLS deployer, owned HTTP challenge and actual gateway certificate reload")
    finally:
        compose("down", "--volumes", "--remove-orphans")
