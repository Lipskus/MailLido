"""MailLido installation planning. No host/provider mutations in the P1 CLI."""
import argparse
import ipaddress
import json
import os
import platform
import re
import shutil
from pathlib import Path


class ConfigurationError(ValueError):
    pass


def require(condition, message):
    if not condition:
        raise ConfigurationError(message)


def exact_keys(value, keys, label):
    require(isinstance(value, dict) and set(value) == set(keys), f"Invalid fields in {label}")


def validate(config):
    exact_keys(config, {"schema_version", "installation_id", "topology", "core", "public"} | ({"control"} if "control" in config else set()), "installation")
    require(type(config["schema_version"]) is int and config["schema_version"] == 1, "Unsupported schema version")
    require(isinstance(config["installation_id"], str) and re.fullmatch(r"[a-z][a-z0-9-]{2,39}", config["installation_id"]), "Invalid installation ID")
    require(config["topology"] in {"single_host", "two_hosts"}, "Unsupported topology")
    for role in ("core", "public"):
        zone = config[role]
        exact_keys(zone, {"host", "hostname", "bind", "access", "gateway", "tls"}, role)
        require(isinstance(zone["host"], str) and re.fullmatch(r"[a-zA-Z0-9.-]{1,253}", zone["host"]), "Invalid host reference")
        require(isinstance(zone["hostname"], str) and len(zone["hostname"]) <= 253 and all(re.fullmatch(r"[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?", part) for part in zone["hostname"].split('.')) and '.' in zone["hostname"], "Invalid hostname")
        try:
            address = ipaddress.ip_address(zone["bind"])
        except ValueError as exc:
            raise ConfigurationError("Bind must be an explicit IP address") from exc
        require(zone["gateway"] in {"managed", "existing"}, "Unknown gateway owner")
        allowed_access = {"vpn", "netbird", "cloudflare_access"} if role == "core" else {"https", "cloudflare_tunnel"}
        require(zone["access"] in allowed_access, "Invalid access profile for zone")
        if role == "core":
            require(not address.is_unspecified and not address.is_multicast and (address.is_private or address.is_loopback or address in ipaddress.ip_network("100.64.0.0/10")), "Private panel cannot bind to a public/wildcard address")
            if zone["access"] == "cloudflare_access":
                require(address.is_loopback, "Tunnel private origin must bind to loopback")
        if zone["access"] == "cloudflare_tunnel":
            require(address.is_loopback, "Tunnel public origin must bind to loopback")
        tls = zone["tls"]
        exact_keys(tls, {"method", "credential_ref", "certificate_ref", "key_ref"}, f"{role}.tls")
        require(tls["method"] in {"dns_cloudflare", "http01", "custom", "external"}, "Unknown TLS method")
        if role == "core":
            require(tls["method"] != "http01", "Use DNS-01 or trusted supplied TLS for the private panel")
        for field in ("credential_ref", "certificate_ref", "key_ref"):
            ref = tls[field]
            require(ref is None or (isinstance(ref, str) and re.fullmatch(r"[a-z][a-z0-9_-]{2,63}", ref)), "Use named secret references, never paths or raw credentials")
        if tls["method"] == "dns_cloudflare":
            require(tls["credential_ref"] is not None, "Cloudflare DNS-01 requires a named credential reference")
        else:
            require(tls["credential_ref"] is None, "Unused DNS credentials are forbidden")
        if tls["method"] == "custom":
            require(tls["certificate_ref"] and tls["key_ref"], "Custom TLS requires certificate and key references")
        else:
            require(tls["certificate_ref"] is None and tls["key_ref"] is None, "Unused certificate material is forbidden")
        if tls["method"] == "external":
            require(zone["gateway"] == "existing", "External certificates require an external gateway owner")
    require(config["core"]["hostname"] != config["public"]["hostname"], "Private and public hostnames must differ")
    if config["topology"] == "two_hosts":
        require(config["core"]["host"] != config["public"]["host"], "Two-host profile needs two distinct host references")
    else:
        require(config["core"]["host"] == config["public"]["host"], "Single-host profile needs one host reference")
    if "control" in config:
        exact_keys(config["control"], {"hostname", "bind"}, "control")
        hostname = config["control"]["hostname"]
        require(isinstance(hostname, str) and len(hostname) <= 253 and all(re.fullmatch(r"[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?", part) for part in hostname.split('.')) and '.' in hostname, "Invalid control hostname")
        address = ipaddress.ip_address(config["control"]["bind"])
        require(not address.is_unspecified and not address.is_multicast and (address.is_private or address.is_loopback or address in ipaddress.ip_network("100.64.0.0/10")), "Control listener must bind to a private/VPN address")
    return config


def plan(config):
    validate(config)
    zones = {}
    for role in ("core", "public"):
        zone = config[role]
        zones[role] = {
            "role": role, "host": zone["host"], "hostname": zone["hostname"],
            "bind": zone["bind"], "access": zone["access"], "gateway": zone["gateway"],
            "tls_method": zone["tls"]["method"],
            "compose_project": f"{config['installation_id']}-{role}",
            "database": f"{config['installation_id']}-{role}-data",
            "secret_references": [f"{role}-database", f"{role}-django"] + (["core-encryption"] if role == "core" else []),
            "readiness": "not_verified", "apply_supported": False,
        }
        if zone["tls"]["method"] == "custom":
            zones[role]["certificate_references"] = [zone["tls"]["certificate_ref"],zone["tls"]["key_ref"]]
        # DNS credentials belong exclusively to the management executor, not recipient bundles.
    return {
        "schema_version": 1, "installation_id": config["installation_id"],
        "topology": config["topology"], "zones": zones,
        "shared_host_risk": config["topology"] == "single_host",
        "management": {"dns_credential_references": sorted({config[r]["tls"]["credential_ref"] for r in ("core", "public") if config[r]["tls"]["credential_ref"]})},
        "checks_required": ["private ingress denied externally over IPv4 and IPv6", "public recipient route independent of VPN", "certificate validation and renewal", "restricted core-to-public control path"],
        "apply_supported": False,
    }


def render(config, destination):
    result = plan(config)
    destination = Path(destination)
    require(not destination.exists(), "Output already exists; refusing to overwrite files")
    destination.mkdir(parents=True, mode=0o700)
    for role in ("core", "public"):
        role_dir = destination / role
        role_dir.mkdir(mode=0o700)
        content = {"schema_version":1,"installation_id":result["installation_id"],**result["zones"][role]}
        write_private(role_dir / "installation.json", content)
    write_private(destination / "management.json", result)
    return result


def write_private(path, value):
    with open(path, "x", encoding="utf-8", opener=lambda p,flags: os.open(p,flags,0o600)) as stream:
        json.dump(value, stream, indent=2)
        stream.write("\n")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("operation", choices=["inspect", "plan", "render"])
    parser.add_argument("--config", type=Path)
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()
    try:
        if args.operation == "inspect":
            result = {"os":platform.system(),"architecture":platform.machine(),"docker_available":bool(shutil.which("docker")),"host_network_and_encryption":"not_verified","read_only":True}
        else:
            require(args.config is not None, "--config is required")
            require(args.config.stat().st_size <= 65536, "Configuration exceeds limit")
            config = json.loads(args.config.read_text())
            if args.operation == "render":
                require(args.output is not None, "--output is required")
                result = render(config,args.output)
            else:
                result = plan(config)
        print(json.dumps(result,indent=2))
    except (ConfigurationError, ValueError, OSError, TypeError) as exc:
        parser.exit(2, f"Configuration rejected: {exc}\n")


if __name__ == "__main__":
    main()
