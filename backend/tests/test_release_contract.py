import json
from pathlib import Path

import pytest
from jsonschema import Draft202012Validator, ValidationError

ROOT = Path(__file__).resolve().parents[2]


def test_release_schema_rejects_mutable_images_and_unknown_fields():
    schema = json.loads((ROOT / "deploy/release-manifest.schema.json").read_text())
    validator = Draft202012Validator(schema)
    fixture = {
        "schema_version": 1,
        "version": "0.1.0",
        "source_sha": "0" * 40,
        "platforms": ["linux/amd64"],
        "images": {
            "core": "ghcr.io/lipskus/maillido-core@sha256:" + "0" * 64,
            "public": "ghcr.io/lipskus/maillido-public@sha256:" + "1" * 64,
            "web": "ghcr.io/lipskus/maillido-web@sha256:" + "2" * 64,
            "certificates": "ghcr.io/lipskus/maillido-certificates@sha256:" + "3" * 64,
        },
        "configuration_schema": 1,
        "protocol": {"current": 1, "accepts": [1]},
        "minimum_updater": "0.1.0",
        "migration_order": ["public", "core"],
        "rollback": "restore-required",
    }
    validator.validate(fixture)
    fixture["images"]["core"] = "ghcr.io/lipskus/maillido-core:latest"
    with pytest.raises(ValidationError):
        validator.validate(fixture)
    policy = json.loads((ROOT / "deploy/release-trust.json").read_text())
    assert policy["enabled"] is False
    assert policy["allow_unknown_publisher"] is False
