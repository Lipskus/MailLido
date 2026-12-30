"""Real core client -> mTLS control -> isolated public database -> recipient POST."""
import os
import socket
import sqlite3
import subprocess
import sys
import tempfile
import time
import urllib.request
import uuid
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"backend"))
os.environ["DJANGO_SETTINGS_MODULE"]="config.test_settings"
import django
django.setup()
from django.core.management import call_command
from recipient_control.client import PublicClient
from recipient_control.models import Suppression, SyncState
from recipient_control.services import create_link, initialize, marketing_allowed, provision, reconcile, retry_paused


def free_port():
    with socket.socket() as sock:
        sock.bind(("127.0.0.1",0))
        return sock.getsockname()[1]

def wait_for(port, process):
    for _ in range(100):
        if process.poll() is not None:
            raise AssertionError("Integration process exited")
        try:
            with socket.create_connection(("127.0.0.1",port),timeout=.1):
                return
        except OSError:
            time.sleep(.05)
    raise AssertionError("Integration process startup timed out")

call_command("migrate",verbosity=0)
with tempfile.TemporaryDirectory(prefix="maillido-recipient-") as temporary:
    folder=Path(temporary)
    def openssl(*args):
        subprocess.run(["openssl",*args],cwd=folder,check=True,capture_output=True)
    openssl("req","-x509","-newkey","rsa:2048","-nodes","-keyout","ca.key","-out","ca.pem","-days","1","-subj","/CN=integration CA")
    for name in ("server","client"):
        openssl("req","-newkey","rsa:2048","-nodes","-keyout",name+".key","-out",name+".csr","-subj","/CN="+name)
        (folder/(name+".ext")).write_text("subjectAltName=IP:127.0.0.1\nextendedKeyUsage="+("serverAuth" if name=="server" else "clientAuth")+"\n")
        openssl("x509","-req","-in",name+".csr","-CA","ca.pem","-CAkey","ca.key","-CAcreateserial","-out",name+".pem","-days","1","-extfile",name+".ext")
    control_port, public_port=free_port(),free_port()
    env=dict(os.environ,PUBLIC_CONTROL_CERT=str(folder/"server.pem"),PUBLIC_CONTROL_KEY=str(folder/"server.key"),PUBLIC_CONTROL_CLIENT_CA=str(folder/"ca.pem"))
    env.pop("DJANGO_SETTINGS_MODULE",None)
    args=[str(ROOT/"public-service/.venv/bin/python"),str(ROOT/"tests/recipient_runtime.py"),str(ROOT/"public-service"),str(folder/"public.sqlite3")]
    subprocess.run([*args,"migrate","unused"],env=env,check=True)
    processes=[]
    try:
        for mode,port in (("control",control_port),("recipient",public_port)):
            process=subprocess.Popen([*args,mode,f"127.0.0.1:{port}"],env=env,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
            processes.append(process)
            wait_for(port,process)
        client=PublicClient(f"https://127.0.0.1:{control_port}",str(folder/"ca.pem"),str(folder/"client.pem"),str(folder/"client.key"))
        initialize(client)
        link=create_link(uuid.uuid4())
        token=provision(client,link)
        assert marketing_allowed(client,link)
        url=f"http://127.0.0.1:{public_port}/u/{link.handle}/{token}/"
        with urllib.request.urlopen(url,timeout=3) as response:
            assert response.status==200
        assert marketing_allowed(client,link)
        with urllib.request.urlopen(urllib.request.Request(url,data=b"List-Unsubscribe=One-Click",method="POST"),timeout=3) as response:
            assert response.status==200
        reconcile(client)
        assert Suppression.objects.filter(recipient_key=link.recipient_key).exists()
        assert not marketing_allowed(client,link)
        reconcile(client)
        assert SyncState.objects.get().cursor==1
        import hashlib, json, secrets
        from datetime import timedelta
        from django.utils import timezone
        handle, token = uuid.uuid4(), secrets.token_urlsafe(32)
        digest = hashlib.sha256(b"opaque-capsule-fixture").hexdigest()
        result = client.call("track-provision", {"handle":str(handle), "verifier":hashlib.sha256(token.encode()).hexdigest(), "kind":"click", "capsule_digest":digest, "expires_at":(timezone.now()+timedelta(days=1)).isoformat()})
        assert result["ready"]
        track_url=f"http://127.0.0.1:{public_port}/t/click/{handle}/{token}/"
        with urllib.request.urlopen(track_url,timeout=3) as response:
            assert b"crypto.subtle" in response.read()
        assert client.call("track-check", {"handles":[str(handle)]})["results"][0]["observed_at"] is None
        request=urllib.request.Request(track_url, data=json.dumps({"digest":digest}).encode(), headers={"Content-Type":"application/json"}, method="POST")
        with urllib.request.urlopen(request,timeout=3) as response:
            assert response.status==200
        assert client.call("track-check", {"handles":[str(handle)]})["results"][0]["observed_at"]
        second=create_link(uuid.uuid4())
        second_token = provision(client, second)
        second_url = f"http://127.0.0.1:{public_port}/u/{second.handle}/{second_token}/"
        assert marketing_allowed(client, second)
        untouched = create_link(uuid.uuid4())
        provision(client, untouched)
        assert marketing_allowed(client, untouched)
        processes[0].terminate()
        processes[0].wait(timeout=10)
        assert not marketing_allowed(client,second)
        assert SyncState.objects.get().paused
        # A new recipient opts out while the private mTLS endpoint is offline.
        with urllib.request.urlopen(second_url, timeout=3) as response:
            assert response.status == 200
        for body in (b"confirm=yes", b"List-Unsubscribe=One-Click"):
            request = urllib.request.Request(second_url, data=body, method="POST")
            with urllib.request.urlopen(request, timeout=3) as response:
                assert response.status == 200
        assert SyncState.objects.get().cursor == 1
        assert not Suppression.objects.filter(recipient_key=second.recipient_key).exists()
        # Check the logical contents, including any committed rows still in SQLite's WAL.
        database = sqlite3.connect((folder / "public.sqlite3").as_uri() + "?mode=ro", uri=True)
        try:
            snapshot = "\n".join(database.iterdump()).lower()
        finally:
            database.close()
        assert second.handle.hex in snapshot or str(second.handle) in snapshot
        for item in (link, second, untouched):
            assert item.recipient_key.hex not in snapshot
            assert str(item.recipient_key) not in snapshot
        assert second_token.lower() not in snapshot

        restored = subprocess.Popen(
            [*args, "control", f"127.0.0.1:{control_port}"],
            env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )
        processes.append(restored)
        wait_for(control_port, restored)
        for _ in range(2):
            assert retry_paused(client)
            state = SyncState.objects.get()
            assert state.cursor == 2 and state.paused
            assert Suppression.objects.filter(recipient_key=second.recipient_key).count() == 1
            assert not Suppression.objects.filter(recipient_key=untouched.recipient_key).exists()
            assert not marketing_allowed(client, untouched)
        print("PASS: new opt-out during outage, mTLS recovery, one decision and continued pause")
    finally:
        for process in processes:
            if process.poll() is None:
                process.terminate()
                process.wait(timeout=10)
