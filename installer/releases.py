"""Release contract and established GitHub CLI attestation verification."""
import hashlib
import json
import platform
import re
import subprocess
from pathlib import Path

from configurator import exact_keys, require

REPOSITORY = "Lipskus/MailLido"
WORKFLOW = "Lipskus/MailLido/.github/workflows/release.yml"
VERSION = "0.1.0"


def version(value):
    require(isinstance(value, str) and re.fullmatch(r"\d+\.\d+\.\d+", value), "Invalid release version")
    return tuple(map(int, value.split(".")))


def validate_release(data):
    exact_keys(data, {"schema_version","version","source_sha","platforms","images","configuration_schema","protocol","minimum_updater","migration_order","rollback"}, "release")
    require(type(data["schema_version"]) is int and data["schema_version"] == 1, "Unsupported release manifest")
    version(data["version"])
    require(re.fullmatch(r"[0-9a-f]{40}", data["source_sha"]), "Invalid source commit")
    require(isinstance(data["platforms"], list) and data["platforms"] and set(data["platforms"]) <= {"linux/amd64","linux/arm64"}, "Unsupported platforms")
    exact_keys(data["images"], {"core","public","web","certificates"}, "images")
    for role, image in data["images"].items():
        require(isinstance(image, str) and re.fullmatch(rf"ghcr\.io/lipskus/maillido-{role}@sha256:[0-9a-f]{{64}}", image), "Image must use the exact publisher and immutable digest")
    require(type(data["configuration_schema"]) is int and data["configuration_schema"] == 1, "Unsupported installation schema")
    exact_keys(data["protocol"], {"current","accepts"}, "protocol")
    require(data["protocol"]["current"] == 1 and data["protocol"]["accepts"] == [1], "Unsupported public protocol")
    require(version(data["minimum_updater"]) <= version(VERSION), "A newer updater is required")
    require(data["migration_order"] == ["public","core"], "Unsupported migration order")
    require(data["rollback"] in {"restore-required","image-compatible"}, "Unknown rollback policy")
    return data


def run(command):
    # Never relay subprocess diagnostics which may include local paths or credential output.
    result = subprocess.run(command, capture_output=True, timeout=300)
    require(result.returncode == 0, f"Required {command[0]} operation failed")
    return result


def verify(path, policy, runner=run):
    require(policy.get("enabled") is True, "Release trust policy is not enabled; reviewed release evidence is required")
    require(policy.get("repository") == REPOSITORY and policy.get("workflow_path") == ".github/workflows/release.yml" and policy.get("oidc_issuer") == "https://token.actions.githubusercontent.com", "Unexpected publisher policy")
    require(policy.get("require_manifest_attestation") is True and policy.get("require_image_attestations") is True and policy.get("require_digest_match") is True and policy.get("allow_unknown_publisher") is False, "Attestation checks cannot be disabled")
    path = Path(path).resolve()
    require(path.is_file() and path.stat().st_size <= 65536, "Invalid release manifest file")
    original = path.read_bytes()
    manifest = validate_release(json.loads(original))
    require("linux/"+{"x86_64":"amd64","aarch64":"arm64"}.get(platform.machine(), "unsupported") in manifest["platforms"], "Host platform is not declared by this release")
    flags = ["--repo", REPOSITORY, "--signer-workflow", WORKFLOW, "--cert-oidc-issuer", "https://token.actions.githubusercontent.com", "--source-ref", "refs/tags/v"+manifest["version"], "--source-digest", manifest["source_sha"], "--deny-self-hosted-runners"]
    runner(["gh","attestation","verify",str(path),*flags])
    for image in manifest["images"].values():
        runner(["gh","attestation","verify","oci://"+image,*flags])
    require(hashlib.sha256(path.read_bytes()).digest() == hashlib.sha256(original).digest(), "Manifest changed during verification")
    return manifest


def check_available(current_version, runner=run):
    """Metadata is advisory. No downloads, shell scripts, or automatic updates."""
    current = version(current_version)
    reply = runner(["gh", "api", "repos/Lipskus/MailLido/releases?per_page=100"])
    require(len(reply.stdout) <= 1024 * 1024, "Release metadata exceeds limit")
    rows = json.loads(reply.stdout)
    require(isinstance(rows, list), "Invalid release metadata")
    stable = []
    for row in rows:
        if not isinstance(row, dict) or row.get("draft") is not False or row.get("prerelease") is not False:
            continue
        tag = row.get("tag_name", "")
        if not isinstance(tag, str) or not re.fullmatch(r"v\d+\.\d+\.\d+", tag):
            continue
        if row.get("html_url") != f"https://github.com/{REPOSITORY}/releases/tag/{tag}":
            continue
        stable.append((version(tag[1:]), tag, row["html_url"]))
    candidate = max(stable, default=None)
    return {"current": current_version, "latest_stable": candidate[1][1:] if candidate else None,
            "update_available": bool(candidate and candidate[0] > current),
            "release_url": candidate[2] if candidate else None,
            "verification": "metadata_only; manifest and all image attestations still required"}
