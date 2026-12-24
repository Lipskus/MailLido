"""Run only on an owned disposable Docker runner; never prunes unrelated resources."""
import base64
import json
import os
import secrets
import subprocess
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
env = dict(os.environ)
env.update({name: secrets.token_urlsafe(64) for name in (
    "CORE_SECRET_KEY", "CORE_DB_PASSWORD", "PUBLIC_SECRET_KEY", "PUBLIC_DB_PASSWORD"
)})
env["CORE_ENCRYPTION_KEYS"] = base64.urlsafe_b64encode(secrets.token_bytes(32)).decode()


def compose(zone, *args, capture=False):
    return subprocess.run(["docker", "compose", "-f", str(ROOT / "deploy" / f"{zone}.dev.yaml"), *args],
                          env=env, check=True, text=True, capture_output=capture)


def inside(zone, code):
    return compose(zone, "exec", "-T", "api", "python", "-c", code, capture=True).stdout


def ready(port):
    for _ in range(60):
        try:
            with urllib.request.urlopen(f"http://127.0.0.1:{port}/health/ready/", timeout=2) as response:
                if response.status == 200:
                    return
        except Exception:
            time.sleep(1)
    raise AssertionError(f"Service on {port} did not become ready")


try:
    compose("core", "up", "-d", "--build")
    compose("public", "up", "-d", "--build")
    compose("core", "exec", "-T", "api", "python", "manage.py", "migrate", "--noinput")
    compose("public", "exec", "-T", "api", "python", "manage.py", "migrate", "--noinput")
    ready(8000)
    ready(8001)
    inside("core", """
import smtplib
import time
for attempt in range(20):
    try:
        smtp = smtplib.SMTP('mail-sink', 2525, timeout=5)
        break
    except OSError:
        if attempt == 19:
            raise
        time.sleep(1)
with smtp:
    assert smtp.sendmail('fixture@example.test', ['recipient@example.test'],
                         'Subject: fixture\\r\\n\\r\\nTest fixture') == {}
    try:
        smtp.sendmail('fixture@example.test', ['recipient@example.com'], 'fixture')
    except smtplib.SMTPRecipientsRefused:
        pass
    else:
        raise AssertionError('SMTP fixture accepted a non-test recipient')
""")
    inside("core", "import os; os.environ.setdefault('DJANGO_SETTINGS_MODULE','config.settings'); import django; django.setup(); from accounts.tasks import smoke; r=smoke.apply_async(ignore_result=False); assert r.get(timeout=30)['status']=='ok'")
    inside("core", """
import os
os.environ.setdefault('DJANGO_SETTINGS_MODULE','config.settings')
import django; django.setup()
from django.contrib.auth import get_user_model
from accounts.models import Organization, Membership
from mailboxes.models import Mailbox
from contacts.models import RecipientIdentity, Contact
from campaigns.models import Campaign, SendIntent, SendAttempt, DeliveryControl
user=get_user_model().objects.create_user(username='restart-fixture')
org=Organization.objects.create(name='Restart fixture')
Membership.objects.create(user=user,organization=org,role='member')
box=Mailbox.objects.create(organization=org,name='Inactive fixture')
contact=Contact.objects.create(identity=RecipientIdentity.objects.create(email='restart@example.test'))
campaign=Campaign.objects.create(mailbox=box,created_by=user,purpose='correspondence',state='completed')
intent=SendIntent.objects.create(campaign=campaign,contact=contact,recipient=contact.identity.email,state='accepted')
SendAttempt.objects.create(intent=intent,state='accepted',code='synthetic_fixture')
DeliveryControl.objects.update_or_create(pk=1,defaults={'paused':False})
""")
    compose("core", "restart", "broker", "worker", "scheduler")
    inside("core", """
import os
os.environ.setdefault('DJANGO_SETTINGS_MODULE','config.settings')
import django; django.setup()
from accounts.tasks import smoke
from campaigns.models import SendIntent, SendAttempt
from campaigns.tasks import submit_intent
assert smoke.apply_async(ignore_result=False).get(timeout=60)['status']=='ok'
intent=SendIntent.objects.get(recipient='restart@example.test')
for _ in range(2):
    assert submit_intent.apply_async(args=[str(intent.pk)],ignore_result=False).get(timeout=60)=='not_claimed'
intent.refresh_from_db()
assert intent.state=='accepted' and SendAttempt.objects.filter(intent=intent).count()==1
""")
    inside("public", "import os,importlib.util; assert importlib.util.find_spec('accounts') is None; assert not any(k.startswith('CORE_') for k in os.environ)")
    core_id = compose("core", "ps", "-q", "database", capture=True).stdout.strip()
    details=json.loads(subprocess.check_output(["docker","inspect",core_id],text=True))[0]
    address=next(iter(details["NetworkSettings"]["Networks"].values()))["IPAddress"]
    inside("public", f"import socket; s=socket.socket(); s.settimeout(2); result=s.connect_ex(({address!r},5432)); s.close(); assert result != 0, 'Public service reached private database'")
    for zone in ("core","public"):
        identifiers=compose(zone,"ps","-q",capture=True).stdout.split()
        for identifier in identifiers:
            container=json.loads(subprocess.check_output(["docker","inspect",identifier],text=True))[0]
            for port, bindings in container["NetworkSettings"]["Ports"].items():
                assert not bindings or all(binding["HostIp"]=="127.0.0.1" for binding in bindings)
                if port in {"5432/tcp","6379/tcp"}:
                    assert not bindings
    print("PASS: separate stacks, PostgreSQL, Redis worker, public package boundary, private database isolation and loopback ports")
finally:
    for zone in ("public","core"):
        compose(zone,"down","--volumes","--remove-orphans")
