"""Enroll narrow certificate executors; never expose a Docker socket to them."""
import ipaddress
import json
import os
import re
import shutil
from pathlib import Path

from configurator import exact_keys, require, validate, write_private
from production import hardened


def policy(config,manager,role):
    validate(config)
    require(role in {"core", "public"}, "Invalid certificate role")
    exact_keys(manager,{"email","staging","core","public"},"certificate management")
    require(isinstance(manager["email"],str) and re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+",manager["email"]),"Valid ACME contact email required")
    require(type(manager["staging"]) is bool,"Explicit ACME staging choice required")
    for zone in ("core","public"):
        exact_keys(manager[zone],{"hostname","bind","zone_id"},"certificate endpoint")
        hostname=manager[zone]["hostname"]
        require(isinstance(hostname,str) and len(hostname)<=253 and "." in hostname and all(re.fullmatch(r"[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?",p) for p in hostname.split('.')),"Invalid management hostname")
        address=ipaddress.ip_address(manager[zone]["bind"])
        require(not address.is_unspecified and not address.is_multicast and (address.is_private or address.is_loopback or address in ipaddress.ip_network("100.64.0.0/10")),"Certificate listener must be private/VPN-only")
        if config[zone]["tls"]["method"]=="dns_cloudflare":require(isinstance(manager[zone]["zone_id"],str) and re.fullmatch(r"[0-9a-f]{32}",manager[zone]["zone_id"]),"Cloudflare zone ID required")
    result={"mode":"issuer" if role=="core" else "deployer","state_dir":"/state","bind":{"host":"0.0.0.0","port":8445},"tls":{"certificate":"/run/secrets/agent-server-cert","key":"/run/secrets/agent-server-key","client_ca":"/run/secrets/agent-client-ca"},"targets":{}}
    remote={"kind":"remote","origin":f"https://{manager['public']['hostname']}:8445","target":"public","ca_file":"/run/secrets/agent-server-ca","client_cert":"/run/secrets/agent-client-cert","client_key":"/run/secrets/agent-client-key"}
    for zone in (["core","public"] if role=="core" else ["public"]):
        method=config[zone]["tls"]["method"]
        target={"hostname":config[zone]["hostname"],"method":method if role=="core" else "custom","zone":zone,"staging":manager["staging"],"deploy":{"kind":"local","directory":"/certificates","reload_pid":1,"verify_host":"gateway","verify_port":8443} if zone==role else remote}
        if config[zone]["gateway"]=="existing":target["deploy"]={"kind":"external"}
        if role=="core":
            target.update(email=manager["email"],terms_accepted=True)
            if method=="dns_cloudflare":target.update(zone_id=manager[zone]["zone_id"],credential_file=f"/state/cloudflare-{zone}-token")
            elif method=="http01":target["http_deploy"]=remote
        elif method=="http01":target["webroot"]="/acme"
        result["targets"][zone]=target
    return result


def enroll(path,config,manager,release,role):
    require(os.geteuid()==0,"Certificate enrollment requires the host operator to initialize UID 101 directories")
    require(config[role]["gateway"]=="managed","Managed executor enrollment requires a managed gateway")
    settings=policy(config,manager,role)
    path=Path(path)
    compose=json.loads((path/"compose.json").read_text())
    require("certificate-agent" not in compose["services"],"Certificate executor is already enrolled")
    for name in ("tls-cert", "tls-key"):
        require((path/"secrets"/name).is_file(), "Bootstrap HTTPS certificate/key must exist before enrollment")
    folder=path/"certificates";folder.mkdir(mode=0o700)
    initial=folder/"generation-bootstrap";initial.mkdir(mode=0o700)
    for source,destination in [("tls-cert","fullchain.pem"),("tls-key","privkey.pem")]:
        require((path/"secrets"/source).is_file(),"Bootstrap HTTPS certificate/key must exist before enrollment")
        shutil.copyfile(path/"secrets"/source,initial/destination)
        (initial/destination).chmod(0o600);os.chown(initial/destination,101,101)
    os.chown(folder,101,101);os.chown(initial,101,101)
    (folder/"current").symlink_to(initial.name)
    nginx=(path/"nginx.conf").read_text().replace("/run/secrets/tls-cert","/etc/maillido-tls/current/fullchain.pem").replace("/run/secrets/tls-key","/etc/maillido-tls/current/privkey.pem")
    (path/"nginx.conf").write_text(nginx)
    compose["services"]["gateway"]["volumes"].append("./certificates:/etc/maillido-tls:ro")
    compose["services"]["gateway"]["secrets"]=[]
    names=["certificate-policy","agent-server-cert","agent-server-key","agent-client-ca"]
    if role=="core":names += ["agent-server-ca","agent-client-cert","agent-client-key"]
    agent=hardened(release["images"]["certificates"],user="101:101",pid="service:gateway",secrets=names,volumes=["certificate-state:/state","./certificates:/certificates"],networks={"app":{},"certificate-management":{"aliases":[manager[role]["hostname"]]},"outbound" if role=="core" else "control":{}},depends_on=["gateway"])
    if role=="public":
        agent["ports"]=[{"host_ip":manager[role]["bind"],"target":8445,"published":"8445"}]
        if config["public"]["tls"]["method"]=="http01":
            os.chown(path/"acme",101,101)
            agent["volumes"].append("./acme:/acme")
    else:
        for name in ("api","worker","scheduler"):
            service=compose["services"][name]
            service["secrets"]=list(service["secrets"])+["agent-server-ca","agent-client-cert","agent-client-key"]
            service["networks"]=list(service["networks"])+["certificate-management"]
            service["environment"].update(CERTIFICATE_AGENT_ORIGIN=f"https://{manager['core']['hostname']}:8445",CERTIFICATE_AGENT_CA="/run/secrets/agent-server-ca",CERTIFICATE_AGENT_CERT="/run/secrets/agent-client-cert",CERTIFICATE_AGENT_KEY="/run/secrets/agent-client-key")
    compose["services"]["certificate-agent"]=agent
    compose["networks"]["certificate-management"]={"internal":True}
    compose["volumes"]["certificate-state"]={}
    for name in names:compose["secrets"][name]={"file":"./secrets/"+name}
    write_private(path/"secrets/certificate-policy",settings)
    (path/"secrets/certificate-policy").chmod(0o444)
    (path/"compose.json").write_text(json.dumps(compose,indent=2)+"\n")
    return {"executor":"enrolled_not_started","required_mtls_files":[n for n in names if n!="certificate-policy"],"dns_tokens":"Enter only through an already trusted private HTTPS panel"}
