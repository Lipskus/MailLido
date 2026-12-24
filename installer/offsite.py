"""Transfer the last completed age archive to a dedicated mounted filesystem."""

import argparse
import hashlib
import os
import shutil
import tempfile
from pathlib import Path

from configurator import require


def checksum(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def transfer(source, mount, role, expected):
    require(role in {"core", "public"}, "Unknown installation role")
    require(
        mount.is_absolute()
        and mount.resolve() == mount
        and mount != Path("/")
        and mount.is_mount(),
        "A dedicated mounted destination is required",
    )
    require(
        source.is_absolute() and source.is_file() and not source.is_symlink(),
        "Missing backup archive",
    )
    with source.open("rb") as stream:
        require(
            stream.readline(64) == b"age-encryption.org/v1\n", "Expected age ciphertext"
        )
    require(checksum(source) == expected, "Backup contents changed")
    target = mount / f"maillido-{role}-{expected}.age"
    if target.exists():
        require(
            not target.is_symlink()
            and target.is_file()
            and checksum(target) == expected,
            "Existing archive differs",
        )
        return target
    with tempfile.TemporaryDirectory(dir=mount, prefix=".incoming-") as temp:
        stage = Path(temp) / "archive"
        with source.open("rb") as src, stage.open("xb") as dst:
            shutil.copyfileobj(src, dst)
            dst.flush()
            os.fsync(dst.fileno())
        require(checksum(stage) == expected, "Transfer verification failed")
        os.link(stage, target)
    require(checksum(target) == expected, "Final copy verification failed")
    return target


def main():
    from maintenance import check_drift, compose, lock, read_json, save_state

    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--directory", required=True, type=Path)
    parser.add_argument("--mount", required=True, type=Path)
    args = parser.parse_args()
    os.umask(0o077)
    path = args.directory.resolve()
    with lock(path):
        state = check_drift(path)
        require(
            state["phase"] in {"running_sending_paused", "backed_up_sending_paused"},
            "Complete backup or resume maintenance first",
        )
        role = read_json(path / "installation.json")["role"]
        digest = state.get("backup_sha256")
        require(digest and state.get("backup"), "No recorded backup with checksum")
        transfer(Path(state["backup"]), args.mount, role, digest)
        if state.get("offsite_sha256") != digest:
            if role == "core":
                compose(
                    path,
                    "run",
                    "--rm",
                    "--no-deps",
                    "-T",
                    "api",
                    "python",
                    "manage.py",
                    "record_recovery",
                    "offsite",
                )
            state["offsite_sha256"] = digest
            save_state(path, state)
        print("Encrypted archive verified on mounted storage")


if __name__ == "__main__":
    main()
