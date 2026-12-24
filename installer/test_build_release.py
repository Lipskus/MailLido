import json
import tempfile
import unittest
from pathlib import Path

from build_release import build_manifest
from configurator import ConfigurationError


class ManifestAssemblyTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.images = {role: f"ghcr.io/lipskus/maillido-{role}@sha256:" + str(index) * 64
                       for index, role in enumerate(("core", "public", "web", "certificates"), 1)}
        for role, image in self.images.items():
            (self.root / f"{role}.json").write_text(json.dumps({role: image}))

    def test_exact_source_images_platform_and_safe_migration_order(self):
        manifest = build_manifest(self.root, "v0.2.0", "a" * 40)
        self.assertEqual(manifest["images"], self.images)
        self.assertEqual(manifest["source_sha"], "a" * 40)
        self.assertEqual(manifest["platforms"], ["linux/amd64"])
        self.assertEqual(manifest["migration_order"], ["public", "core"])
        self.assertEqual(manifest["rollback"], "restore-required")

    def test_matrix_artifact_cannot_overwrite_another_role(self):
        (self.root / "public.json").write_text(json.dumps({"public": self.images["public"], "core": self.images["core"]}))
        with self.assertRaises(ConfigurationError):
            build_manifest(self.root, "v0.2.0", "a" * 40)

    def test_rejects_branch_tag_mutable_image_and_missing_artifact(self):
        for tag in ("main", "0.2.0", "v0.2.0-preview"):
            with self.assertRaises(ConfigurationError):
                build_manifest(self.root, tag, "a" * 40)
        (self.root / "core.json").write_text(json.dumps({"core": "ghcr.io/lipskus/maillido-core:latest"}))
        with self.assertRaises(ConfigurationError):
            build_manifest(self.root, "v0.2.0", "a" * 40)
        (self.root / "public.json").unlink()
        with self.assertRaises(FileNotFoundError):
            build_manifest(self.root, "v0.2.0", "a" * 40)


class OperatorPackagingTests(unittest.TestCase):
    def test_real_archive_contains_recovery_docs_and_no_runtime_files(self):
        import tarfile
        from package_operator import package_operator

        with tempfile.TemporaryDirectory() as tmp:
            archive = Path(tmp) / "operator.tar.gz"
            package_operator(archive, Path(__file__).resolve().parent.parent)
            with tarfile.open(archive) as bundle:
                names = set(bundle.getnames())
                for required in (
                    "installer/configurator.py", "installer/maintenance.py",
                    "installer/README.md", "deploy/release-trust.json",
                    "docs/installation-design.md", "docs/certificate-management.md",
                    "docs/releases-and-updates.md", "docs/security-boundaries.md", "LICENSE",
                ):
                    self.assertIn(required, names)
                self.assertFalse(any(
                    Path(name).name.startswith(".env") or
                    any(part in {"__pycache__", "secrets", ".venv", "node_modules"} for part in Path(name).parts) or
                    name.endswith((".pyc", ".sqlite3")) for name in names
                ))
                self.assertFalse(json.load(bundle.extractfile("deploy/release-trust.json"))["enabled"])
