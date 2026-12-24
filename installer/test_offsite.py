import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from configurator import ConfigurationError
from offsite import checksum, transfer


class OffsiteTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.source = Path(tmp.name) / "private.age"
        self.source.write_bytes(b"age-encryption.org/v1\nfixture")
        self.mount = Path(tmp.name) / "remote"
        self.mount.mkdir()
        self.digest = checksum(self.source)

    def test_refuse_unmounted_directory(self):
        with self.assertRaises(ConfigurationError):
            transfer(self.source, self.mount, "core", self.digest)

    @patch.object(Path, "is_mount", return_value=True)
    def test_idempotent_copy_and_no_overwrite(self, _):
        target = transfer(self.source, self.mount, "core", self.digest)
        self.assertEqual(target, transfer(self.source, self.mount, "core", self.digest))
        self.assertEqual(target.read_bytes(), self.source.read_bytes())
        target.write_bytes(b"changed")
        with self.assertRaises(ConfigurationError):
            transfer(self.source, self.mount, "core", self.digest)
        self.assertEqual(target.read_bytes(), b"changed")

    @patch.object(Path, "is_mount", return_value=True)
    def test_reject_plaintext_or_changed_ciphertext(self, _):
        with self.assertRaises(ConfigurationError):
            transfer(self.source, self.mount, "public", "wrong")
        self.source.write_bytes(b"plaintext")
        with self.assertRaises(ConfigurationError):
            transfer(self.source, self.mount, "core", checksum(self.source))
        self.assertFalse(list(self.mount.iterdir()))
