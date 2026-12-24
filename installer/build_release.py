"""Assemble the manifest for the manually dispatched, exact-tag release workflow."""
import json
import os
import re
from pathlib import Path

from configurator import exact_keys, require
from releases import validate_release


def build_manifest(directory, tag, source_sha):
    require(isinstance(tag, str) and re.fullmatch(r"v[0-9]+\.[0-9]+\.[0-9]+", tag), "An exact version tag is required")
    images = {}
    for role in ("core", "public", "web", "certificates"):
        entry = json.loads((Path(directory) / f"{role}.json").read_text())
        # A malformed matrix artifact must not replace another role's image.
        exact_keys(entry, {role}, f"{role} image artifact")
        images[role] = entry[role]
    return validate_release({
        "schema_version": 1, "version": tag[1:], "source_sha": source_sha,
        "platforms": ["linux/amd64"], "images": images,
        "configuration_schema": 1, "protocol": {"current": 1, "accepts": [1]},
        "minimum_updater": "0.1.0", "migration_order": ["public", "core"],
        "rollback": "restore-required",
    })


def main():
    manifest = build_manifest("image-digests", os.environ["GITHUB_REF_NAME"], os.environ["GITHUB_SHA"])
    Path("release.json").write_text(json.dumps(manifest, indent=2) + "\n")


if __name__ == "__main__":
    main()
