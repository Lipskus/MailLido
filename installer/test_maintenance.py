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

    def test_schedule_fails_closed_before_and_after_stop(self):
        from maintenance import scheduled_backup
        from unittest.mock import Mock
        directory = Path(self.temporary.name)
        with self.assertRaises(ConfigurationError):
            scheduled_backup(self.path,directory,"age1fixture")
        save_state(self.path,{"phase":"running_sending_paused","files":fingerprint(self.path)})
        with patch("maintenance.compose") as compose, patch("maintenance.command"), patch("maintenance.backup") as backup:
            compose.return_value = Mock(stdout=b"api")
            with self.assertRaises(ConfigurationError):
                scheduled_backup(self.path,directory,"age1fixture")
            backup.assert_not_called()
            compose.return_value = Mock(stdout=b"api database worker scheduler gateway certificate-agent".replace(b" ",b"\n"))
            backup.side_effect = ConfigurationError("dump failed")
            with self.assertRaisesRegex(ConfigurationError,"dump failed"):
                scheduled_backup(self.path,directory,"age1fixture")
            self.assertTrue(all(call.args[1]=="ps" for call in compose.call_args_list))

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

    def test_interrupted_configuration_can_resume_only_exact_staged_changes(self):
        import maintenance
        state=check_drift(self.path)
        config=json.loads((self.path/"compose.json").read_text())
        config["services"]["api"]["environment"]["CORE_SENDING_ENABLED"]="1"
        target=release();target["version"]="0.2.0"
        maintenance.stage_configuration(self.path,state,config,target)
        real_write=maintenance.atomic_json
        def fail_second(path,value):
            if path.name=="release.json":raise OSError("Simulated host interruption")
            real_write(path,value)
        with patch("maintenance.verify"),patch("maintenance.atomic_json",side_effect=fail_second):
            with self.assertRaises(OSError):maintenance.complete_configuration(self.path,{})
        self.assertEqual(json.loads((self.path/"state.json").read_text())["phase"],"configuration_prepared")
        with patch("maintenance.verify"):
            maintenance.complete_configuration(self.path,{})
        self.assertEqual(check_drift(self.path)["phase"],"update_prepared")
        self.assertEqual(json.loads((self.path/"release.json").read_text())["version"],"0.2.0")
        self.assertFalse((self.path/"configuration-transition").exists())

    def test_interrupted_configuration_refuses_unrelated_drift(self):
        import maintenance
        maintenance.stage_configuration(self.path,check_drift(self.path),json.loads((self.path/"compose.json").read_text()),release())
        (self.path/"nginx.conf").write_text("unexpected")
        with patch("maintenance.verify"):
            with self.assertRaises(ConfigurationError):maintenance.complete_configuration(self.path,{})

    def test_host_enablement_keeps_delivery_pause_and_updates_all_private_processes(self):
        import maintenance
        state=check_drift(self.path);state["phase"]="running_sending_paused";save_state(self.path,state)
        with patch("maintenance.verify"),patch("maintenance.stop_writers"),patch("maintenance.apply") as apply_mock:
            result=maintenance.enable_sending(self.path,{})
        config=json.loads((self.path/"compose.json").read_text())
        for name in ("api","worker","scheduler"):
            self.assertEqual(config["services"][name]["environment"]["CORE_SENDING_ENABLED"],"1")
        self.assertIn("paused",result["application_delivery"])
        apply_mock.assert_called_once()
        check_drift(self.path)

    def test_update_plan_space_and_pull_failure_preserve_running_services(self):
        import maintenance
        from types import SimpleNamespace
        state=check_drift(self.path);state["phase"]="running_sending_paused";save_state(self.path,state)
        target=release();target["version"]="0.2.0"
        destination=Path(self.temporary.name)/"backup.age"
        with patch("maintenance.verify",return_value=target), patch("maintenance.compose",return_value=SimpleNamespace(stdout=b"1000")), patch("maintenance.shutil.disk_usage",return_value=SimpleNamespace(free=1)):
            with self.assertRaises(ConfigurationError):maintenance.update_plan(self.path,self.path/"release.json",{},destination)
        with patch("maintenance.verify",return_value=target), patch("maintenance.compose",return_value=SimpleNamespace(stdout=b"1000")), patch("maintenance.shutil.disk_usage",return_value=SimpleNamespace(free=10**12)), patch("maintenance.command",side_effect=ConfigurationError("registry offline")), patch("maintenance.backup") as backup:
            with self.assertRaises(ConfigurationError):maintenance.update(self.path,self.path/"release.json",{},destination,"age1fixture")
            backup.assert_not_called()
        self.assertEqual(check_drift(self.path)["phase"],"running_sending_paused")
        self.assertFalse(destination.exists())

    def test_failed_migration_resumes_without_enabling_sending(self):
        import maintenance
        from types import SimpleNamespace
        state=check_drift(self.path);state["phase"]="migrating";save_state(self.path,state)
        with patch("maintenance.verify"), patch("maintenance.doctor",return_value={"missing_secret_files":[]}), patch("maintenance.compose",return_value=SimpleNamespace(stdout=b"")) as execute:
            maintenance.resume(self.path,{})
        self.assertEqual(check_drift(self.path)["phase"],"running_sending_paused")
        self.assertTrue(any("pause_delivery" in call.args for call in execute.call_args_list))
        config=json.loads((self.path/"compose.json").read_text())
        self.assertEqual(config["services"]["api"]["environment"]["CORE_SENDING_ENABLED"],"0")
