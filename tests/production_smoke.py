"""Disposable Docker-only CI: packaged HTTPS, isolated control and encrypted restore.

This test substitutes locally built fixture image tags and verification; it does not
publish images, issue real certificates, deploy a host or assert release provenance.
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path
from unittest.mock import patch

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"installer"))
import maintenance
from production import render_production
from test_production import release


def run(args,**kwargs):
    return subprocess.run(args,check=True,capture_output=True,**kwargs)


def compose(path,*args,**kwargs):
    return run(["docker","compose","-f",str(path/"compose.json"),*args],**kwargs)


def inside(path,code):
    return compose(path,"exec","-T","api","python","-c",code).stdout


for role,context in [("core","backend"),("public","public-service"),("web","frontend")]:
    subprocess.run(["docker","build","-t",f"maillido-fixture:{role}",str(ROOT/context)],check=True)
with tempfile.TemporaryDirectory(prefix="maillido-production-ci-") as temporary:
    work=Path(temporary);paths=[]
    config=json.loads((ROOT/"installer/examples/two-hosts.json").read_text())
    config["installation_id"]="maillido-production-fixture"
    config["core"]["bind"]=config["public"]["bind"]=config["control"]["bind"]="127.0.0.1"
    fixture=release()
    fixture["images"]={role:f"maillido-fixture:{role}" for role in ["core","public","web"]}
    def openssl(*args):run(["openssl",*args],cwd=work)
    openssl("req","-x509","-newkey","rsa:2048","-nodes","-keyout","ca.key","-out","ca.pem","-days","1","-subj","/CN=Disposable CI CA")
    for name in ["server","client"]:
        openssl("req","-newkey","rsa:2048","-nodes","-keyout",name+".key","-out",name+".csr","-subj","/CN="+name)
        (work/(name+".ext")).write_text("subjectAltName=DNS:crm.example.test,DNS:links.example.test,DNS:control.example.test\nextendedKeyUsage="+("serverAuth" if name=="server" else "clientAuth")+"\n")
        openssl("x509","-req","-in",name+".csr","-CA","ca.pem","-CAkey","ca.key","-CAcreateserial","-out",name+".pem","-days","1","-extfile",name+".ext")
    try:
        for role,port in [("core",18443),("public",18444)]:
            path=work/role;paths.append(path)
            render_production(config,fixture,role,path)
            data=json.loads((path/"compose.json").read_text())
            data["services"]["gateway"]["ports"][0]["published"]=str(port)
            if role=="public":
                data["services"]["gateway"]["ports"][1]["published"]="18080"
                data["services"]["control"]["ports"][0]["published"]="18445"
            (path/"compose.json").write_text(json.dumps(data))
            maintenance.save_state(path,{"phase":"rendered","files":maintenance.fingerprint(path)})
            maintenance.provision_secrets(path)
            for source,target in [("ca.pem","control-ca"),("client.pem" if role=="core" else "server.pem","control-cert"),("client.key" if role=="core" else "server.key","control-key"),("server.pem","tls-cert"),("server.key","tls-key")]:
                shutil.copyfile(work/source,path/"secrets"/target);(path/"secrets"/target).chmod(0o444)
            compose(path,"up","-d","--wait","database",*( ["broker"] if role=="core" else [] ))
            compose(path,"run","--rm","--no-deps","api","python","manage.py","migrate","--noinput")
            compose(path,"up","-d","--wait")
            domain=config[role]["hostname"]
            args=["curl","--noproxy","*","--silent","--show-error","--fail","--cacert",str(work/"ca.pem"),"--resolve",f"{domain}:{port}:127.0.0.1",f"https://{domain}:{port}/health/ready/"]
            for attempt in range(40):
                response=subprocess.run(args,capture_output=True)
                if response.returncode==0:break
                time.sleep(.5)
            assert response.returncode==0,"Packaged HTTPS readiness failed"
        core,public=paths
        csrf=run(["curl","--noproxy","*","--silent","--fail","--cacert",str(work/"ca.pem"),"--resolve","crm.example.test:18443:127.0.0.1","https://crm.example.test:18443/api/v1/auth/csrf/"])
        assert "csrfToken" in json.loads(csrf.stdout)
        wrong=run(["curl","--noproxy","*","--silent","--output","/dev/null","--write-out","%{http_code}","--cacert",str(work/"ca.pem"),"--resolve","links.example.test:18444:127.0.0.1","https://links.example.test:18444/api/v1/session/"])
        assert wrong.stdout==b"404"
        mtls=["curl","--noproxy","*","--silent","--fail","--cacert",str(work/"ca.pem"),"--resolve","control.example.test:18445:127.0.0.1","https://control.example.test:18445/control/v1/status/","--header","Content-Type: application/json","--data","{}"]
        assert subprocess.run(mtls,capture_output=True).returncode!=0
        assert run([*mtls,"--cert",str(work/"client.pem"),"--key",str(work/"client.key")]).returncode==0
        setup="import os;os.environ.setdefault('DJANGO_SETTINGS_MODULE','config.settings');import django;django.setup();"
        inside(core,setup+"from contacts.models import Contact,RecipientIdentity;Contact.objects.create(identity=RecipientIdentity.objects.create(email='restore@example.test'),name='Recovery fixture');from pathlib import Path;Path('/var/lib/maillido/attachments/fixture').write_bytes(b'attachment recovery fixture')")
        identity=work/"age-identity"
        run(["age-keygen","-o",str(identity)])
        recipient=run(["age-keygen","-y",str(identity)]).stdout.decode().strip()
        destination=work/"core-backup.age"
        maintenance.backup(core,destination,recipient)
        assert destination.read_bytes().startswith(b"age-encryption.org/")
        compose(core,"down","--volumes")
        maintenance.save_state(core,{"phase":"rendered","files":maintenance.fingerprint(core)})
        with patch("maintenance.verify",return_value=fixture):
            maintenance.restore(core,destination,identity,{})
        compose(core,"up","-d","--wait")
        inside(core,setup+"from contacts.models import Contact;assert Contact.objects.get().name=='Recovery fixture';from campaigns.models import DeliveryControl;assert DeliveryControl.objects.get(pk=1).paused;from pathlib import Path;assert Path('/var/lib/maillido/attachments/fixture').read_bytes()==b'attachment recovery fixture'")
        print("PASS: packaged HTTPS, private API route, public route allowlist, mTLS client requirement, age encrypted database/attachment restore with delivery paused")
    finally:
        for path in reversed(paths):
            subprocess.run(["docker","compose","-f",str(path/"compose.json"),"down","--volumes","--remove-orphans"],check=False,capture_output=True)
