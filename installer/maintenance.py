"""Host-local MailLido installation and recovery. No web process/Docker socket bridge."""
import argparse
import base64
import fcntl
import hashlib
import json
import os
import secrets
import shutil
import ssl
import subprocess
import tempfile
from contextlib import contextmanager
from pathlib import Path

from configurator import ConfigurationError, require, validate, write_private
from production import render_production
from releases import verify

ROOT = Path(__file__).resolve().parent.parent


def read_json(path):
    path = Path(path)
    require(path.is_file() and path.stat().st_size <= 1024*1024, "Missing or oversized configuration")
    return json.loads(path.read_text())


def command(args, *, output=None, source=None):
    result = subprocess.run(args, stdin=source, stdout=output or subprocess.PIPE, stderr=subprocess.PIPE, timeout=900)
    require(result.returncode == 0, f"{args[0]} operation failed; installation remains paused")
    return result


def compose(path, *args, **kwargs):
    return command(["docker","compose","-f",str(path/"compose.json"),*args], **kwargs)


def fingerprint(path):
    names = ["compose.json", "nginx.conf", "release.json", "installation.json"]
    if (path/"secrets/certificate-policy").exists(): names.append("secrets/certificate-policy")
    return {name:hashlib.sha256((path/name).read_bytes()).hexdigest() for name in names}


def save_state(path, state):
    temporary=path/".state.pending"
    with open(temporary,"w",opener=lambda p,f:os.open(p,f,0o600)) as stream:
        json.dump(state,stream,indent=2);stream.flush();os.fsync(stream.fileno())
    os.replace(temporary,path/"state.json")


@contextmanager
def lock(path):
    with open(path/"operator.lock","a",opener=lambda p,f:os.open(p,f,0o600)) as stream:
        try:fcntl.flock(stream,fcntl.LOCK_EX|fcntl.LOCK_NB)
        except BlockingIOError:raise ConfigurationError("Another operator action is running") from None
        yield


def check_drift(path):
    state=read_json(path/"state.json")
    require(state["files"] == fingerprint(path), "Bundle drift detected; review and render a new verified bundle")
    return state


def provision_secrets(path):
    """Only generate missing application secrets. Never replace keys on retry."""
    installation=read_json(path/"installation.json")
    names=["database","django"]+(["encryption"] if installation["role"]=="core" else [])
    for name in names:
        target=path/"secrets"/name
        if target.exists():continue
        value=base64.urlsafe_b64encode(secrets.token_bytes(32)).decode() if name=="encryption" else secrets.token_urlsafe(48)
        # Parent mode 0700 protects these readable single-file Docker bind mounts.
        with open(target,"x",opener=lambda p,f:os.open(p,f,0o444)) as stream:stream.write(value+"\n")
    return {"generated_or_preserved":names,"additional_material":"Supply zone-specific TLS and mTLS files; encryption-key recovery copy must be stored separately"}


def doctor(path):
    state=check_drift(path)
    config=read_json(path/"compose.json")
    missing=[]
    for name in config["secrets"]:
        target=path/"secrets"/name
        if not target.is_file() or target.is_symlink() or not 1<=target.stat().st_size<=65536:missing.append(name)
    installation=read_json(path/"installation.json")
    if not missing and "tls-cert" in config["secrets"]:
        context=ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        try:context.load_cert_chain(path/"secrets/tls-cert",path/"secrets/tls-key")
        except (ssl.SSLError,OSError):raise ConfigurationError("Supplied certificate/key pair is invalid") from None
        command(["openssl","x509","-in",str(path/"secrets/tls-cert"),"-noout","-checkhost",installation["hostname"],"-checkend","3600"])
    return {"role":installation["role"],"phase":state["phase"],"missing_secret_files":missing,"docker_available":bool(shutil.which("docker")),"public_reachability":"not_verified","certificate_chain_trust":"operator_verification_required","sending":"disabled_until_explicit_operator_enablement"}


def phase(path,state,value):
    state["phase"]=value;save_state(path,state)


def apply(path,policy):
    state=check_drift(path)
    verify(path/"release.json",policy)
    require(not doctor(path)["missing_secret_files"],"Supply all required secret files before apply")
    compose(path,"config","--quiet")
    require(state["phase"] in {"rendered","pulling","migrating","starting","restored_sending_paused","update_prepared","backed_up_sending_paused","backup_stopping","backup_writers_stopped"}, "Use the update workflow with a backup for an existing running installation")
    if state["phase"] == "rendered":
        existing=command(["docker","volume","ls","--filter","label=com.docker.compose.project="+read_json(path/"compose.json")["name"],"--format","{{.Name}}"])
        require(not existing.stdout.strip(), "Existing installation volumes require the recovery/update workflow")
    prepared=state["phase"]=="update_prepared"
    phase(path,state,"pulling")
    if not prepared:compose(path,"pull")
    role=read_json(path/"installation.json")["role"]
    if "certificate-agent" in read_json(path/"compose.json")["services"]:
        compose(path,"stop","certificate-agent")
    # Stop writers before migrations. This also applies when resuming interrupted apply.
    compose(path,"stop",*( ["gateway","scheduler","worker","api"] if role=="core" else ["gateway","api","control"] ))
    phase(path,state,"migrating")
    compose(path,"up","-d","--wait","database",*( ["broker"] if role=="core" else [] ))
    compose(path,"run","--rm","--no-deps","api","python","manage.py","migrate","--noinput")
    if role=="core":compose(path,"run","--rm","--no-deps","api","python","manage.py","pause_delivery")
    phase(path,state,"starting")
    compose(path,"up","-d","--wait")
    # A running container is not sufficient; use Django's database readiness function.
    code=f"import os;os.environ.setdefault('DJANGO_SETTINGS_MODULE',{'config.settings' if role=='core' else 'recipient.settings'!r});import django;django.setup();from django.db import connection;connection.ensure_connection();assert connection.is_usable()"
    compose(path,"exec","-T","api","python","-c",code)
    phase(path,state,"running_sending_paused")
    return {"phase":state["phase"],"external_ingress_and_public_handshake":"require_operator_acceptance"}


def stop_writers(path):
    if "certificate-agent" in read_json(path/"compose.json")["services"]:
        compose(path,"stop","certificate-agent")
    role=read_json(path/"installation.json")["role"]
    if role=="core":
        compose(path,"exec","-T","api","python","manage.py","pause_delivery")
        compose(path,"stop","scheduler","worker","gateway","api")
    else:compose(path,"stop","gateway","api","control")
    return role


def recovery_receipt(path,operation):
    # Older images used during a rolling update may lack this command.
    import sys
    try:
        compose(path,"run","--rm","--no-deps","-T","api","python","manage.py","record_recovery",operation)
    except (ConfigurationError,subprocess.TimeoutExpired):
        print("Recovery operation completed but panel receipt unavailable",file=sys.stderr)


def backup(path,destination,recipient):
    import tarfile
    state=check_drift(path)
    require(recipient.startswith("age1") and len(recipient)<200,"Supply an age recipient public key")
    require(not destination.exists(),"Backup destination exists")
    require(shutil.which("age"),"Install the maintained age tool before backup")
    phase(path,state,"backup_stopping")
    role=stop_writers(path)
    phase(path,state,"backup_writers_stopped")
    with tempfile.TemporaryDirectory(prefix="maillido-backup-") as temporary:
        work=Path(temporary)
        with open(work/"database.dump","wb") as stream:
            compose(path,"exec","-T","database","pg_dump","-U",f"maillido_{role}","-d",f"maillido_{role}","-Fc",output=stream)
        if role=="core":
            code="import sys,tarfile; t=tarfile.open(fileobj=sys.stdout.buffer,mode='w|');t.add('/var/lib/maillido/attachments',arcname='attachments');t.close()"
            with open(work/"attachments.tar","wb") as stream:compose(path,"run","--rm","--no-deps","-T","api","python","-c",code,output=stream)
        for name in ["installation.json","release.json","compose.json","nginx.conf"]:shutil.copyfile(path/name,work/name)
        archive=work/"backup.tar"
        with tarfile.open(archive,"w") as tar:
            for item in work.iterdir():
                if item!=archive:tar.add(item,arcname=item.name,recursive=False)
        try:
            with open(destination,"xb",opener=lambda p,f:os.open(p,f,0o600)) as target, open(archive,"rb") as source:
                command(["age","-r",recipient],source=source,output=target)
        except Exception:
            destination.unlink(missing_ok=True);raise
    from offsite import checksum
    state["backup_sha256"]=checksum(destination)
    state["backup"]=str(destination.resolve())
    phase(path,state,"backed_up_sending_paused")
    if role=="core":
        recovery_receipt(path,"backup")
    return {"backup":str(destination),"role":role,"writers":"stopped","secrets":"excluded; keep recovery keys separately"}


def scheduled_backup(path, directory, recipient):
    """Run under the bundle lock. Never re-enable application delivery."""
    import uuid
    from datetime import datetime, timezone

    state = check_drift(path)
    require(state["phase"] == "running_sending_paused", "Installation is not ready")
    require(directory.is_absolute() and directory.is_dir() and directory.resolve() == directory,
            "Choose an existing absolute backup directory without symlinks")
    require(not directory.is_relative_to(path), "Keep backups outside the installation")
    role = read_json(path/"installation.json")["role"]
    services = ["api","gateway","scheduler","worker"] if role=="core" else ["api","gateway","control"]
    if "certificate-agent" in read_json(path/"compose.json")["services"]:
        services.append("certificate-agent")
    running = compose(path,"ps","--services","--status","running").stdout.decode().splitlines()
    require(set(services + ["database"]).issubset(running), "Missing running services")
    require(recipient.startswith("age1") and len(recipient)<200, "Expected an age key")
    # Check recipient syntax and destination writability before interrupting writers.
    with tempfile.TemporaryFile(dir=directory) as probe, open(os.devnull, "rb") as source:
        command(["age","-r",recipient],source=source,output=probe)
    stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    destination = directory / f"maillido-{role}-{stamp}-{uuid.uuid4().hex}.age"
    backup(path, destination, recipient)
    state = check_drift(path)
    require(state["phase"]=="backed_up_sending_paused", "Incomplete backup")
    compose(path,"up","-d","--no-recreate","--no-deps","--wait",*services)
    compose(path,"exec","-T","api","python","manage.py","check","--database","default")
    phase(path,state,"running_sending_paused")
    return {"backup":str(destination),"role":role,"services":"restarted","delivery":"paused" if role=="core" else "not_applicable"}


def extract_backup(archive, destination):
    import tarfile
    allowed={"database.dump","attachments.tar","installation.json","release.json","compose.json","nginx.conf"}
    seen=set()
    with tarfile.open(archive,"r:") as tar:
        for member in tar:
            require(member.name in allowed and member.name not in seen and member.isfile(), "Unexpected backup archive entry")
            seen.add(member.name)
            require(member.size <= shutil.disk_usage(destination).free, "Insufficient recovery disk space")
            with tar.extractfile(member) as source, open(destination/member.name,"xb") as target:
                shutil.copyfileobj(source,target)
    require({"database.dump","installation.json","release.json"} <= seen, "Incomplete backup archive")


def restore(path, archive, identity, policy):
    import tarfile
    from pathlib import PurePosixPath
    state=check_drift(path)
    require(state["phase"] in {"rendered","restore_failed"}, "Restore only into a clean installation")
    verify(path/"release.json",policy)
    require(not doctor(path)["missing_secret_files"], "Supply recovery secrets before restore")
    require(shutil.which("age"), "Install the maintained age tool")
    installed=read_json(path/"installation.json")
    role=installed["role"]
    with tempfile.TemporaryDirectory(prefix="maillido-restore-") as temporary:
        work=Path(temporary)
        decrypted=work/"decrypted.tar"
        with open(archive,"rb") as source, open(decrypted,"xb") as target:
            command(["age","--decrypt","--identity",str(identity)],source=source,output=target)
        extract_backup(decrypted,work)
        saved=read_json(work/"installation.json")
        require(saved["role"]==role and saved["installation_id"]==installed["installation_id"], "Backup belongs to another installation/role")
        require(read_json(work/"release.json")==read_json(path/"release.json"), "Restore with the exact backed-up release before upgrading")
        if role=="core":
            require((work/"attachments.tar").is_file(), "Attachment backup missing")
            with tarfile.open(work/"attachments.tar") as attachments:
                count=0
                for item in attachments:
                    count+=1
                    name=PurePosixPath(item.name)
                    require(count<=100000 and not name.is_absolute() and ".." not in name.parts and name.parts[0]=="attachments" and (item.isdir() or item.isfile()), "Unsafe attachment archive entry")
        compose(path,"stop")
        compose(path,"up","-d","--wait","database")
        query="SELECT count(*) FROM information_schema.tables WHERE table_schema='public'"
        empty=compose(path,"exec","-T","database","psql","-U",f"maillido_{role}","-d",f"maillido_{role}","-Atc",query)
        require(empty.stdout.strip()==b"0", "Restore refuses a nonempty database")
        phase(path,state,"restore_failed")
        if role=="core":
            check="from pathlib import Path; p=Path('/var/lib/maillido/attachments'); assert not any(p.iterdir()), 'Attachment store is not empty'"
            compose(path,"run","--rm","--no-deps","-T","api","python","-c",check)
        with open(work/"database.dump","rb") as source:
            compose(path,"exec","-T","database","pg_restore","--exit-on-error","--no-owner","--no-acl","-U",f"maillido_{role}","-d",f"maillido_{role}",source=source)
        if role=="core":
            # Python's data filter rejects links/path escape again inside the container.
            code="import sys,tarfile; t=tarfile.open(fileobj=sys.stdin.buffer,mode='r|');t.extractall('/var/lib/maillido',filter='data');t.close()"
            with open(work/"attachments.tar","rb") as source:compose(path,"run","--rm","--no-deps","-T","api","python","-c",code,source=source)
        compose(path,"run","--rm","--no-deps","api","python","manage.py","pause_delivery" if role=="core" else "mark_restored")
        phase(path,state,"restored_sending_paused")
        if role=="core":
            recovery_receipt(path,"restore")
    return {"phase":state["phase"],"next":"Apply the same verified release, verify ingress and reconcile public generation before any send resume"}


def update_plan(path, release_path, policy, destination):
    state=check_drift(path)
    require(state["phase"]=="running_sending_paused", "Update requires a healthy installed phase")
    target=verify(release_path,policy)
    from releases import version
    current=read_json(path/"release.json")
    require(version(target["version"])>version(current["version"]), "Downgrades and same-version updates are refused")
    require(not destination.exists() and destination.parent.is_dir(), "Use a new backup file in an existing directory")
    require(not (path/("previous-"+current["version"])).exists(), "Previous update snapshot already exists")
    role=read_json(path/"installation.json")["role"]
    size=compose(path,"exec","-T","database","psql","-U",f"maillido_{role}","-d",f"maillido_{role}","-Atc","SELECT pg_database_size(current_database())")
    database_bytes=int(size.stdout.strip())
    attachment_bytes=0
    if role=="core":
        code="from pathlib import Path;print(sum(p.stat().st_size for p in Path('/var/lib/maillido/attachments').rglob('*') if p.is_file()))"
        attachment_bytes=int(compose(path,"exec","-T","api","python","-c",code).stdout.strip())
    require(database_bytes>=0 and attachment_bytes>=0,"Invalid storage size")
    estimated=database_bytes+attachment_bytes
    # Uncompressed scratch plus archive duplication, encrypted destination, and headroom.
    required=3*estimated+1024**3
    volumes={Path(tempfile.gettempdir()).resolve(),destination.parent.resolve()}
    free=min(shutil.disk_usage(folder).free for folder in volumes)
    require(free>=required,"Insufficient backup/scratch capacity; free space before updating")
    return {"current":current["version"],"target":target["version"],"role":role,
            "backup_bytes_estimate":estimated,"minimum_free_bytes":required,"available_bytes":free,
            "order":target["migration_order"],"rollback":target["rollback"],
            "separate_key_recovery_required":True,"sending_after_update":"paused",
            "external_acceptance":"Verify public host first and retain external recovery keys"}, target


def update(path, release_path, policy, destination, recipient):
    _,target=update_plan(path,release_path,policy,destination)
    state=check_drift(path)
    current=read_json(path/"release.json")
    role=read_json(path/"installation.json")["role"]
    roles=[role]+(["web"] if role=="core" else [])
    if "certificate-agent" in read_json(path/"compose.json")["services"]:roles.append("certificates")
    # Fail a registry/network download before pausing or modifying running services.
    for image_role in roles:command(["docker","pull",target["images"][image_role]])
    update_plan(path,release_path,policy,destination)
    backup(path,destination,recipient)
    rollback=path/("previous-"+current["version"])
    require(not rollback.exists(), "Previous update snapshot already exists")
    rollback.mkdir(mode=0o700)
    for name in ("compose.json","release.json","state.json"):shutil.copyfile(path/name,rollback/name)
    config=read_json(path/"compose.json");role=read_json(path/"installation.json")["role"]
    for name in (["api","worker","scheduler"] if role=="core" else ["api","control"]):config["services"][name]["image"]=target["images"][role]
    if role=="core":config["services"]["gateway"]["image"]=target["images"]["web"]
    if "certificate-agent" in config["services"]:config["services"]["certificate-agent"]["image"]=target["images"]["certificates"]
    state=check_drift(path)
    stage_configuration(path,state,config,target)
    complete_configuration(path,policy)
    return apply(path,policy)



def enable_sending(path,policy):
    state=check_drift(path)
    verify(path/"release.json",policy)
    require(read_json(path/"installation.json")["role"]=="core","Only the private role can send")
    require(state["phase"]=="running_sending_paused","Start and verify the installation first")
    stop_writers(path)
    config=read_json(path/"compose.json")
    for name in ("api","worker","scheduler"):
        config["services"][name]["environment"]["CORE_SENDING_ENABLED"]="1"
    stage_configuration(path,state,config,read_json(path/"release.json"))
    complete_configuration(path,policy)
    apply(path,policy)
    return {"host_sending_capability":True,"application_delivery":"paused; owner must review unresolved attempts and explicitly resume in the panel"}



def atomic_json(path,value):
    temporary=path.with_name(path.name+".pending")
    with open(temporary,"w",opener=lambda p,f:os.open(p,f|os.O_NOFOLLOW,0o600)) as stream:
        json.dump(value,stream,indent=2);stream.write("\n");stream.flush();os.fsync(stream.fileno())
    os.replace(temporary,path)


def stage_configuration(path,state,config,release):
    folder=path/"configuration-transition"
    if folder.exists():
        require("transition" not in state,"Resume the pending configuration transition before starting another operation")
        require(not folder.is_symlink(),"Invalid transition directory")
        shutil.rmtree(folder)
    folder.mkdir(mode=0o700)
    atomic_json(folder/"compose.json",config)
    atomic_json(folder/"release.json",release)
    state["transition"]={"before":state["files"],"after":{name:hashlib.sha256((folder/name).read_bytes()).hexdigest() for name in ("compose.json","release.json")}}
    phase(path,state,"configuration_prepared")


def complete_configuration(path,policy):
    state=read_json(path/"state.json")
    require(state["phase"]=="configuration_prepared" and "transition" in state,"No pending configuration transition")
    transition=state["transition"];folder=path/"configuration-transition"
    verify(folder/"release.json",policy)
    current=fingerprint(path)
    for name,value in transition["before"].items():
        require(current.get(name) in {value,transition["after"].get(name,value)},"Unexpected modification during interrupted transition")
    require(set(current)==set(transition["before"]),"Unexpected configuration file during transition")
    for name,value in transition["after"].items():
        require(name in {"compose.json","release.json"} and hashlib.sha256((folder/name).read_bytes()).hexdigest()==value,"Staged configuration changed")
    for name in ("compose.json","release.json"):
        atomic_json(path/name,read_json(folder/name))
    state["files"]=fingerprint(path)
    state.pop("transition")
    phase(path,state,"update_prepared")
    shutil.rmtree(folder)
    return state


def resume(path,policy):
    state=read_json(path/"state.json")
    if state["phase"]=="configuration_prepared":complete_configuration(path,policy)
    return apply(path,policy)


def wizard():
    topology=input("Topology [two_hosts/single_host] (two_hosts): ").strip() or "two_hosts"
    result={"schema_version":1,"installation_id":input("Installation ID (maillido): ").strip() or "maillido","topology":topology}
    for role in ["core","public"]:
        host=input(f"{role} host reference: ").strip()
        hostname=input(f"{role} HTTPS hostname: ").strip()
        bind=input(f"{role} bind IP (private/VPN for core): ").strip()
        access=input(f"{role} access ({'vpn/netbird/cloudflare_access' if role=='core' else 'https/cloudflare_tunnel'}): ").strip()
        gateway=input(f"{role} gateway [managed/existing]: ").strip()
        method=input(f"{role} TLS [dns_cloudflare/http01/custom/external]: ").strip()
        result[role]={"host":host,"hostname":hostname,"bind":bind,"access":access,"gateway":gateway,"tls":{"method":method,"credential_ref":input("DNS credential reference (name only): ").strip() if method=="dns_cloudflare" else None,"certificate_ref":input("Certificate reference: ").strip() if method=="custom" else None,"key_ref":input("Private key reference: ").strip() if method=="custom" else None}}
    result["control"]={"hostname":input("Public control mTLS hostname: ").strip(),"bind":input("Public control private/VPN bind IP: ").strip()}
    return validate(result)


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("operation",choices=["wizard","render","secrets","doctor","apply","backup","scheduled-backup","restore","update","enroll-certificates","enable-sending","resume","check-releases","plan-update"])
    parser.add_argument("--config",type=Path);parser.add_argument("--release",type=Path)
    parser.add_argument("--policy",type=Path,default=ROOT/"deploy/release-trust.json")
    parser.add_argument("--role",choices=["core","public"])
    parser.add_argument("--certificate-config",type=Path)
    parser.add_argument("--directory",type=Path,required=True)
    parser.add_argument("--backup-directory",type=Path)
    parser.add_argument("--backup",type=Path);parser.add_argument("--age-recipient");parser.add_argument("--age-identity",type=Path)
    args=parser.parse_args()
    try:
        path=args.directory.resolve()
        if args.operation=="wizard":
            require(not path.exists(),"Configuration destination exists");write_private(path,wizard());result={"configuration":str(path)}
        elif args.operation=="render":
            require(args.config and args.release and args.role,"Render requires --config, --release and --role")
            manifest=verify(args.release,read_json(args.policy))
            result=render_production(read_json(args.config),manifest,args.role,path)
            save_state(path,{"phase":"rendered","files":fingerprint(path)})
        else:
            require(path.is_dir() and not path.is_symlink(),"Installation directory missing")
            with lock(path):
                if args.operation=="check-releases":
                    from releases import check_available
                    check_drift(path)
                    cache=path/"release-check.json"
                    import time
                    if cache.exists() and 0<=time.time()-cache.stat().st_mtime<3600:
                        result=read_json(cache)
                    else:
                        result=check_available(read_json(path/"release.json")["version"])
                        atomic_json(cache,result)
                elif args.operation=="plan-update":
                    require(args.release and args.backup,"Plan requires --release and --backup")
                    result,_=update_plan(path,args.release.resolve(),read_json(args.policy),args.backup.resolve())
                elif args.operation=="secrets":check_drift(path);result=provision_secrets(path)
                elif args.operation=="enable-sending":
                    require(input("Enable the host sending capability, keeping application delivery paused? Type ENABLE: ")=="ENABLE","Sending capability not enabled")
                    result=enable_sending(path,read_json(args.policy))
                elif args.operation=="enroll-certificates":
                    require(args.config and args.certificate_config,"Enrollment requires --config and --certificate-config")
                    require(input("Accept the configured ACME CA terms and enroll this executor? Type ACCEPT: ")=="ACCEPT","ACME terms not accepted")
                    from certificates import enroll
                    state=check_drift(path)
                    require(state["phase"]=="rendered","Enroll certificates before the first apply")
                    manifest=verify(path/"release.json",read_json(args.policy))
                    result=enroll(path,read_json(args.config),read_json(args.certificate_config),manifest,read_json(path/"installation.json")["role"])
                    state["files"]=fingerprint(path);save_state(path,state)
                elif args.operation=="doctor":result=doctor(path)
                elif args.operation=="apply":result=apply(path,read_json(args.policy))
                elif args.operation=="resume":result=resume(path,read_json(args.policy))
                elif args.operation=="scheduled-backup":
                    require(args.backup_directory and args.age_recipient, "Supply --backup-directory and --age-recipient")
                    result=scheduled_backup(path,args.backup_directory,args.age_recipient)
                elif args.operation=="restore":
                    require(args.backup and args.age_identity,"Restore requires --backup and --age-identity")
                    result=restore(path,args.backup.resolve(),args.age_identity.resolve(),read_json(args.policy))
                elif args.operation=="update":
                    require(args.release and args.backup and args.age_recipient,"Update requires --release, --backup and --age-recipient")
                    result=update(path,args.release.resolve(),read_json(args.policy),args.backup.resolve(),args.age_recipient)
                else:
                    require(args.backup and args.age_recipient,"Backup requires --backup and --age-recipient")
                    result=backup(path,args.backup.resolve(),args.age_recipient)
        print(json.dumps(result,indent=2))
    except (ConfigurationError,ValueError,OSError,TypeError,subprocess.TimeoutExpired):
        parser.exit(2,"Operation stopped. Check the configuration, required tools and phase record; no secret diagnostics are printed.\n")


if __name__=="__main__":main()
