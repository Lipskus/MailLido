"""Functional mTLS interoperability against the actual Gunicorn control listener."""

import os
import socket
import ssl
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

import pytest


def test_control_listener_requires_a_trusted_client_certificate(tmp_path):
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
        "/CN=MailLido test CA",
    )
    for name in ("server", "client"):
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
            "subjectAltName=IP:127.0.0.1\nextendedKeyUsage="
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
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        port = sock.getsockname()[1]
    env = dict(
        os.environ,
        PUBLIC_CONTROL_BIND=f"127.0.0.1:{port}",
        PUBLIC_CONTROL_CERT=str(tmp_path / "server.pem"),
        PUBLIC_CONTROL_KEY=str(tmp_path / "server.key"),
        PUBLIC_CONTROL_CLIENT_CA=str(tmp_path / "ca.pem"),
    )
    process = subprocess.Popen(
        [sys.executable, "control_server.py"],
        cwd=Path(__file__).resolve().parents[1],
        env=env,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    try:
        for _ in range(100):
            if process.poll() is not None:
                pytest.fail("Control listener exited during startup")
            try:
                with socket.create_connection(("127.0.0.1", port), timeout=0.1):
                    break
            except OSError:
                time.sleep(0.05)
        else:
            pytest.fail("Control listener did not start")
        context = ssl.create_default_context(cafile=str(tmp_path / "ca.pem"))
        url = f"https://127.0.0.1:{port}/unavailable/"
        request = urllib.request.Request(
            url, headers={"X-Forwarded-Proto": "https", "SSL-Client-Verify": "SUCCESS"}
        )
        with pytest.raises((urllib.error.URLError, OSError)):
            urllib.request.urlopen(request, context=context, timeout=3)
        context.load_cert_chain(str(tmp_path / "client.pem"), str(tmp_path / "client.key"))
        with pytest.raises(urllib.error.HTTPError) as response:
            urllib.request.urlopen(request, context=context, timeout=3)
        assert response.value.code == 404
    finally:
        process.terminate()
        process.wait(timeout=10)
