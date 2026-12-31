"""Real core client -> mTLS control -> isolated public database -> recipient POST."""
import os
import socket
import sqlite3
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
import uuid
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"backend"))
os.environ["DJANGO_SETTINGS_MODULE"]="config.test_settings"
import django
django.setup()
from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.test import override_settings
from accounts.models import Membership, Organization
from campaigns.models import Campaign, SendAttempt, SendIntent
from campaigns.services import deliver
from contacts.models import Contact, RecipientIdentity
from mailboxes.models import Mailbox, MailboxGrant
from recipient_control.client import PublicClient
from recipient_control.locales import LABELS
from recipient_control.models import Suppression, SyncState
from recipient_control.services import create_link, initialize, marketing_allowed, provision, reconcile, retry_paused


def queued_messages(client):
    org = Organization.objects.create(name="Port")
    user = get_user_model().objects.create_user(username="local-test")
    Membership.objects.create(user=user, organization=org, role="member")
    address = RecipientIdentity.objects.create(email="kontakt@port.example")
    contact = Contact.objects.create(identity=address)
    for sender in ("adam@port.example", "ewa@port.example"):
        box = Mailbox.objects.create(organization=org, name=sender, email=sender, active=True)
        MailboxGrant.objects.create(user=user, mailbox=box, can_send=True)
        campaign = Campaign.objects.create(
            name="Porty", created_by=user, mailbox=box, state="running",
            purpose="marketing", window_start=0, window_end=24,
        )
        link = create_link(contact.pk, "pl")
        token = provision(client, link)
        intent = SendIntent.objects.create(
            campaign=campaign, contact=contact, recipient_link=link,
            sender=sender, recipient=address.email, language="pl",
            mailbox_configuration_version=box.configuration_version,
            message_id=str(uuid.uuid4()),
        )
        yield intent, link, token


def outage_message(client, source, address, locale):
    identity = RecipientIdentity.objects.create(email=address)
    contact = Contact.objects.create(identity=identity)
    link = create_link(contact.pk, locale)
    token = provision(client, link)
    intent = SendIntent.objects.create(
        campaign=source.campaign, contact=contact, recipient_link=link,
        sender=source.sender, recipient=address, language=locale,
        mailbox_configuration_version=source.mailbox_configuration_version,
        message_id=str(uuid.uuid4()),
    )
    return intent, link, token


def forbid_transport(*args, **kwargs):
    raise AssertionError("A blocked message must never reach SMTP")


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
        (first, link, token), (other, alternate, _) = queued_messages(client)
        assert marketing_allowed(client, alternate)
        assert marketing_allowed(client,link)
        url=f"http://127.0.0.1:{public_port}/u/{link.handle}/{token}/"
        with urllib.request.urlopen(url,timeout=3) as response:
            assert response.status==200
        assert marketing_allowed(client,link)
        with urllib.request.urlopen(urllib.request.Request(url,data=b"List-Unsubscribe=One-Click",method="POST"),timeout=3) as response:
            assert response.status==200
        assert not Suppression.objects.filter(recipient_key=link.recipient_key).exists()
        with override_settings(CORE_SENDING_ENABLED=True):
            # Start with the other handle while the CRM has not consumed the event.
            assert deliver(other.pk, client, transport=forbid_transport) == "marketing_blocked"
            other.refresh_from_db()
            assert other.state == "queued" and not SyncState.objects.get().paused
            assert deliver(first.pk, client, transport=forbid_transport) == "marketing_blocked"
            assert Suppression.objects.filter(recipient_key=link.recipient_key).exists()
            reconcile(client)
            assert deliver(other.pk, client, transport=forbid_transport) == "marketing_blocked"
            for message in (first, other):
                message.refresh_from_db()
                assert message.state == "suppressed"
                assert deliver(message.pk, client, transport=forbid_transport) == "not_claimed"
            assert not SendAttempt.objects.exists()
        assert Suppression.objects.filter(recipient_key=link.recipient_key).exists()
        print("PASS: public POST blocks original queue before sync and both mailboxes after sync")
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
        waiting, second, second_token = outage_message(client, first, "anna@port.example", "pl")
        pending, third, third_token = outage_message(client, other, "stefan@port.example", "de")
        third_url = f"http://127.0.0.1:{public_port}/u/{third.handle}/{third_token}/"
        assert marketing_allowed(client, third)
        second_url = f"http://127.0.0.1:{public_port}/u/{second.handle}/{second_token}/"
        assert marketing_allowed(client, second)
        untouched = create_link(uuid.uuid4())
        provision(client, untouched)
        assert marketing_allowed(client, untouched)
        # A mail scanner or recipient can open every localized page without opting out.
        for locale in LABELS:
            localized = create_link(uuid.uuid4(), locale=locale)
            capability = provision(client, localized)
            page = f"http://127.0.0.1:{public_port}/u/{localized.handle}/{capability}/"
            request = urllib.request.Request(page, headers={"Accept-Language": "en"})
            with urllib.request.urlopen(request, timeout=3) as response:
                document = response.read().decode()
                assert f'<html lang="{locale}">' in document
                assert 'method="post"' in document and 'name="confirm"' in document
                assert response.headers["Cache-Control"] == "no-store"
                assert response.headers["Referrer-Policy"] == "no-referrer"
                assert "noindex" in response.headers["X-Robots-Tag"]
                assert capability not in document and str(localized.handle) not in document
                assert str(localized.recipient_key) not in document
                assert first.recipient not in document and other.sender not in document
            with urllib.request.urlopen(page + "?cancel=1", timeout=3) as response:
                assert response.status == 200 and b"<form" not in response.read()
            malformed = urllib.request.Request(page, data=b"confirm=yes&confirm=no", method="POST")
            try:
                urllib.request.urlopen(malformed, timeout=3)
            except urllib.error.HTTPError as error:
                assert error.code == 400
                error.close()
            else:
                raise AssertionError("Conflicting confirmation was accepted")
            assert marketing_allowed(client, localized)
        reconcile(client)
        assert SyncState.objects.get().cursor == 1
        print(f"PASS: {len(LABELS)} localized prompts, cancellations and ambiguous confirmations, no new decisions")
        processes[0].terminate()
        processes[0].wait(timeout=10)
        assert not marketing_allowed(client,second)
        assert SyncState.objects.get().paused
        with override_settings(CORE_SENDING_ENABLED=True):
            for message in (waiting, pending):
                assert deliver(message.pk, client, transport=forbid_transport) == "marketing_blocked"
                message.refresh_from_db()
                assert message.state == "queued"
        # Separate recipients decide while the control service is down.
        with urllib.request.urlopen(second_url, timeout=3) as response:
            assert response.status == 200
        for destination, body in (
            (second_url, b"confirm=yes"),
            (third_url, b"List-Unsubscribe=One-Click"),
            (second_url, b"List-Unsubscribe=One-Click"),
            (third_url, b"confirm=yes"),
        ):
            request = urllib.request.Request(destination, data=body, method="POST")
            with urllib.request.urlopen(request, timeout=3) as response:
                assert response.status == 200
        assert SyncState.objects.get().cursor == 1
        assert not Suppression.objects.filter(recipient_key=second.recipient_key).exists()
        assert not Suppression.objects.filter(recipient_key=third.recipient_key).exists()
        assert not SendAttempt.objects.exists()
        # Check the logical contents, including any committed rows still in SQLite's WAL.
        database = sqlite3.connect((folder / "public.sqlite3").as_uri() + "?mode=ro", uri=True)
        try:
            snapshot = "\n".join(database.iterdump()).lower()
        finally:
            database.close()
        assert second.handle.hex in snapshot or str(second.handle) in snapshot
        assert third.handle.hex in snapshot or str(third.handle) in snapshot
        for item in (link, alternate, second, third, untouched):
            assert item.recipient_key.hex not in snapshot
            assert str(item.recipient_key) not in snapshot
        assert second_token.lower() not in snapshot and third_token.lower() not in snapshot
        assert waiting.recipient not in snapshot and pending.recipient not in snapshot
        assert first.recipient not in snapshot and other.sender not in snapshot

        restored = subprocess.Popen(
            [*args, "control", f"127.0.0.1:{control_port}"],
            env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )
        processes.append(restored)
        wait_for(control_port, restored)
        for _ in range(2):
            assert retry_paused(client)
            state = SyncState.objects.get()
            assert state.cursor == 3 and state.paused
            assert Suppression.objects.filter(recipient_key=third.recipient_key).count() == 1
            assert Suppression.objects.filter(recipient_key=second.recipient_key).count() == 1
            assert not Suppression.objects.filter(recipient_key=untouched.recipient_key).exists()
            assert not marketing_allowed(client, untouched)
        with override_settings(CORE_SENDING_ENABLED=True):
            for message in (waiting, pending):
                assert deliver(message.pk, client, transport=forbid_transport) == "marketing_blocked"
                message.refresh_from_db()
                assert message.state == "suppressed"
                assert deliver(message.pk, client, transport=forbid_transport) == "not_claimed"
        assert not SendAttempt.objects.exists()
        print("PASS: two outage opt-outs, mTLS replay, continued pause and zero SMTP attempts")
    finally:
        for process in processes:
            if process.poll() is None:
                process.terminate()
                process.wait(timeout=10)
