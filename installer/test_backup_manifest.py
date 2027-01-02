"""Run with python3 installer/test_backup_manifest.py."""

import hashlib
import json
import tempfile
import unittest
from pathlib import Path

from backup_manifest import manifest


class BackupManifestTest(unittest.TestCase):
    def test_metadata_and_corruption(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            archive = root / "example.age"
            archive.write_bytes(b"fixture")
            state = {
                "phase": "backed_up_sending_paused",
                "backup": str(archive),
                "backup_sha256": hashlib.sha256(b"fixture").hexdigest(),
            }
            (root / "state.json").write_text(json.dumps(state))
            (root / "release.json").write_text('{"version":"1.8.2"}')
            for role in ("core", "public"):
                (root / "installation.json").write_text(json.dumps({"role": role}))
                result = manifest(root, "jan-15")
                self.assertEqual(result["role"], role)
                self.assertEqual(result["sha256"], state["backup_sha256"])
                self.assertNotIn(folder, json.dumps(result))
            with self.assertRaises(ValueError):
                manifest(root, "../other")
            archive.write_bytes(b"changed")
            with self.assertRaises(ValueError):
                manifest(root, "jan-15")


if __name__ == "__main__":
    unittest.main()
