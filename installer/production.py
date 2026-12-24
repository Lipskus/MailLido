"""Deterministic role-specific Compose bundles. No Docker or provider calls here."""
import json
from pathlib import Path

from configurator import require, validate, write_private

POSTGRES = "postgres:17-alpine@sha256:84962f84a57fd2e6333de040999ad81cb6497e10bbf428579955fec06c5db325"
REDIS = "redis:8-alpine@sha256:7c001f908c1ff6b7cb87fabf75dce17abea4de0f4a4a1e26d94a43a7c2a4ddb2"
GATEWAY = "nginxinc/nginx-unprivileged:stable-alpine@sha256:f5116ed4606f3eb015dd4a8e28cb9b351476dc0ad4bc6e9f93b19cec130cdf03"


def nginx(zone, role):
    managed = zone["gateway"] == "managed"
    listen = "listen 8443 ssl;\nssl_certificate /run/secrets/tls-cert;\nssl_certificate_key /run/secrets/tls-key;\nssl_protocols TLSv1.2 TLSv1.3;" if managed else "listen 8080;"
    app = "location / { try_files $uri /index.html; add_header Cache-Control no-cache; }\nlocation /assets/ { try_files $uri =404; }" if role == "core" else "location / { return 404; }"
    routes = ["/api/", "/health/"] if role == "core" else ["/u/", "/t/", "/health/"]
    proxy = "\n".join(f'''location {route} {{ proxy_pass http://api:8000; proxy_set_header Host $host; proxy_set_header X-Forwarded-Proto https; proxy_set_header X-Forwarded-For ""; proxy_set_header X-Real-IP ""; proxy_cache off; }}''' for route in routes)
    challenge = ""
    if managed and zone["tls"]["method"] == "http01":
        challenge = f'''server {{ listen 8080; server_name {zone['hostname']}; access_log off; error_log /dev/null; location /.well-known/acme-challenge/ {{ root /var/lib/acme; }} location / {{ return 404; }} }}'''
    return f'''server {{
{listen}
server_name {zone['hostname']};
root /usr/share/nginx/html;
access_log off;
error_log /dev/null;
client_max_body_size {"8m" if role == "core" else "16k"};
add_header Referrer-Policy no-referrer always;
add_header X-Content-Type-Options nosniff always;
add_header X-Frame-Options DENY always;
{proxy}
{app}
}}
{challenge}
'''


def hardened(image, **kwargs):
    return {"image": image, "restart": "unless-stopped", "cap_drop": ["ALL"], "security_opt": ["no-new-privileges:true"], "read_only": True, "tmpfs": ["/tmp"], **kwargs}


def bundle(config, release, role):
    validate(config)
    require(role in {"core", "public"}, "Invalid role")
    require("control" in config, "Production bundles require an explicit private control address")
    zone = config[role]
    managed = zone["gateway"] == "managed"
    # An external gateway/tunnel must be on the local host; no plaintext LAN origin.
    if not managed:
        require(zone["bind"] in {"127.0.0.1", "::1"}, "Existing gateway origins must bind to loopback")
    prefix = role.upper()
    names = ["database", "django"] + (["encryption", "control-ca", "control-cert", "control-key"] if role == "core" else [])
    environment = {
        f"{prefix}_SECRET_KEY_FILE": "/run/secrets/django",
        f"{prefix}_DB_PASSWORD_FILE": "/run/secrets/database",
        f"{prefix}_DB_HOST": "database",
        f"{prefix}_ALLOWED_HOSTS": zone["hostname"],
    }
    if role == "core":
        environment.update({"MAILLIDO_ENV": "production", "CORE_ENCRYPTION_KEYS_FILE": "/run/secrets/encryption", "CORE_ATTACHMENT_ROOT": "/var/lib/maillido/attachments", "CORE_TRUST_PROXY": "1", "CORE_CSRF_ORIGINS": f"https://{zone['hostname']}", "CORE_REDIS_URL": "redis://broker:6379/0", "CORE_SENDING_ENABLED": "0", "PUBLIC_CONTROL_ORIGIN": f"https://{config['control']['hostname']}:8444", "PUBLIC_CONTROL_CA": "/run/secrets/control-ca", "PUBLIC_CONTROL_CLIENT_CERT": "/run/secrets/control-cert", "PUBLIC_CONTROL_CLIENT_KEY": "/run/secrets/control-key", "PUBLIC_RECIPIENT_ORIGIN": f"https://{config['public']['hostname']}"})
    health = {"test": ["CMD", "pg_isready", "-U", f"maillido_{role}", "-d", f"maillido_{role}"], "interval": "5s", "retries": 12}
    depends = {"database": {"condition": "service_healthy"}}
    api = hardened(release["images"][role], environment=environment, secrets=names, networks=["app", "data"], depends_on=depends)
    services = {"api": api, "database": {"image": POSTGRES, "restart": "unless-stopped", "environment": {"POSTGRES_DB": f"maillido_{role}", "POSTGRES_USER": f"maillido_{role}", "POSTGRES_PASSWORD_FILE": "/run/secrets/database"}, "secrets": ["database"], "volumes": ["database:/var/lib/postgresql/data"], "networks": ["data"], "healthcheck": health}}
    volumes = {"database": {}}
    if role == "core":
        api["volumes"] = ["attachments:/var/lib/maillido/attachments"]
        api["networks"].append("outbound")
        depends["broker"] = {"condition": "service_healthy"}
        services["broker"] = hardened(REDIS, networks=["data"], command=["redis-server", "--save", "", "--appendonly", "no"], healthcheck={"test": ["CMD", "redis-cli", "ping"], "interval": "5s", "retries": 12})
        services["worker"] = {**api, "command": ["celery", "-A", "config", "worker", "--loglevel=WARNING", "--concurrency=2"], "stop_grace_period": "5m"}
        services["scheduler"] = {**api, "command": ["celery", "-A", "config", "beat", "--loglevel=WARNING", "--schedule=/tmp/celerybeat"]}
        volumes["attachments"] = {}
    else:
        control_names = ["database", "django", "control-ca", "control-cert", "control-key"]
        control_env = {**environment, "PUBLIC_ALLOWED_HOSTS": config["control"]["hostname"], "PUBLIC_CONTROL_BIND": "0.0.0.0:8002", "PUBLIC_CONTROL_CLIENT_CA": "/run/secrets/control-ca", "PUBLIC_CONTROL_CERT": "/run/secrets/control-cert", "PUBLIC_CONTROL_KEY": "/run/secrets/control-key"}
        services["control"] = hardened(release["images"][role], environment=control_env, secrets=control_names, command=["python", "control_server.py"], ports=[{"target":8002,"published":"8444","host_ip":config["control"]["bind"]}], networks=["data", "control"], depends_on=depends)
        names += ["control-ca", "control-cert", "control-key"]
        # Do not let the internet-facing recipient process read mTLS server material.
        api["secrets"] = ["database", "django"]
    gateway_names = ["tls-cert", "tls-key"] if managed else []
    bindings = [{"target":8443 if managed else 8080, "published":"443" if managed else ("8080" if role=="core" else "8081"), "host_ip":zone["bind"]}]
    gateway_volumes = ["./nginx.conf:/etc/nginx/conf.d/default.conf:ro"]
    if managed and zone["tls"]["method"] == "http01":
        bindings.append({"target":8080,"published":"80","host_ip":zone["bind"]})
        gateway_volumes.append("./acme:/var/lib/acme:ro")
    services["gateway"] = hardened(release["images"]["web"] if role=="core" else GATEWAY, secrets=gateway_names, ports=bindings, volumes=gateway_volumes, networks=["app", "ingress"], depends_on=["api"])
    all_names = set(names+gateway_names)
    networks = {"app":{"internal":True}, "data":{"internal":True}, "ingress":{}}
    networks["outbound" if role=="core" else "control"] = {}
    return {"name":f"{config['installation_id']}-{role}","services":services,"volumes":volumes,"networks":networks,"secrets":{name:{"file":f"./secrets/{name}"} for name in sorted(all_names)}}


def render_production(config, release, role, destination):
    compose = bundle(config, release, role)
    destination = Path(destination)
    require(not destination.exists(), "Bundle destination already exists")
    destination.mkdir(parents=True, mode=0o700)
    (destination/"secrets").mkdir(mode=0o700)
    (destination/"acme").mkdir(mode=0o755)
    write_private(destination/"compose.json", compose)
    write_private(destination/"release.json", release)
    write_private(destination/"installation.json", {"installation_id":config["installation_id"],"role":role,"hostname":config[role]["hostname"],"access":config[role]["access"],"tls":config[role]["tls"]["method"]})
    (destination/"nginx.conf").write_text(nginx(config[role], role))
    (destination/"nginx.conf").chmod(0o644)
    return {"role":role,"path":str(destination),"secret_files_required":list(compose["secrets"]),"sending_enabled":False}
