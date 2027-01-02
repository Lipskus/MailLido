"""Export metadata for a fresh local backup. No archive or keys leave the host."""

import argparse
import hashlib
import json
import re
from pathlib import Path


def manifest(directory, pair):
    def read(name):
        return json.loads((directory / name).read_text(encoding="utf-8"))

    state = read("state.json")
    role = read("installation.json")["role"]
    version = read("release.json")["version"]
    if (
        state["phase"] != "backed_up_sending_paused"
        or role not in ("core", "public")
        or not re.fullmatch(r"[a-zA-Z0-9_-]{1,64}", pair)
        or not re.fullmatch(r"[0-9]+\.[0-9]+\.[0-9]+", version)
    ):
        raise ValueError
    archive = Path(state["backup"])
    if not archive.is_absolute() or archive.is_symlink() or not archive.is_file():
        raise ValueError
    size = archive.stat().st_size
    with archive.open("rb") as stream:
        digest = hashlib.file_digest(stream, "sha256").hexdigest()
    if size == 0 or digest != state["backup_sha256"]:
        raise ValueError
    return {
        "schema": 1,
        "pair": pair,
        "role": role,
        "version": version,
        "size": size,
        "sha256": digest,
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--directory", type=Path, required=True)
    parser.add_argument("--pair", required=True)
    args = parser.parse_args()
    try:
        print(json.dumps(manifest(args.directory, args.pair)))
    except (OSError, ValueError, KeyError, TypeError):
        parser.exit(2, "Check the latest backup, installation state and pair ID.\n")
