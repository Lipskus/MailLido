import io
import json
import tarfile
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from configurator import ConfigurationError
from maintenance import apply, check_drift, extract_backup, fingerprint, provision_secrets, save_state
from production import render_production
from test_production import release


class MaintenanceTests(unittest.TestCase):
    def setUp(self):
        self.temporary=tempfile.TemporaryDirectory()
        self.addCleanup(self.temporary.cleanup)
        self.path=Path(self.temporary.name)/"core"
        config=json.loads((Path(__file__).parent/"examples/two-hosts.json").read_text())
        render_production(config,release(),"core",self.path)
        save_state(self.path,{"phase":"rendered","files":fingerprint(self.path)})

    def test_secret_generation_preserves_encryption_key_and_separation(self):
        provision_secrets(self.path)
        key=(self.path/"secrets/encryption").read_bytes()
        provision_secrets(self.path)
        self.assertEqual(key,(self.path/"secrets/encryption").read_bytes())
        self.assertNotEqual((self.path/"secrets/database").read_bytes(),(self.path/"secrets/django").read_bytes())
        self.assertNotIn(key.decode().strip(),(self.path/"state.json").read_text())

    def test_drift_is_rejected(self):
        (self.path/"nginx.conf").write_text("changed")
        with self.assertRaises(ConfigurationError):check_drift(self.path)

    def test_failed_migration_never_starts_apps(self):
        commands=[]
        def execute(path,*args,**kwargs):
            commands.append(args)
            if "migrate" in args:raise ConfigurationError("Fixture failure")
        with patch("maintenance.verify"),patch("maintenance.doctor",return_value={"missing_secret_files":[]}),patch("maintenance.command") as command,patch("maintenance.compose",side_effect=execute):
            command.return_value.stdout=b""
            with self.assertRaises(ConfigurationError):apply(self.path,{})
        self.assertEqual(json.loads((self.path/"state.json").read_text())["phase"],"migrating")
        self.assertNotIn(("up","-d","--wait"),commands)

    def test_restore_archive_rejects_traversal_and_links(self):
        for name,kind in [("../escape",tarfile.REGTYPE),("database.dump",tarfile.SYMTYPE)]:
            archive=Path(self.temporary.name)/"malformed.tar"
            with tarfile.open(archive,"w") as tar:
                item=tarfile.TarInfo(name);item.type=kind;item.linkname="/etc/passwd"
                tar.addfile(item,io.BytesIO(b""))
            with self.assertRaises(ConfigurationError):extract_backup(archive,self.path)
