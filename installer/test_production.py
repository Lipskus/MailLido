import copy
import json
import tempfile
import unittest
from pathlib import Path

from configurator import ConfigurationError
from production import bundle, nginx, render_production
from releases import validate_release, verify


def release():
    return {"schema_version":1,"version":"0.1.0","source_sha":"a"*40,"platforms":["linux/amd64","linux/arm64"],"images":{role:f"ghcr.io/lipskus/maillido-{role}@sha256:"+"a"*64 for role in ("core","public","web","certificates")},"configuration_schema":1,"protocol":{"current":1,"accepts":[1]},"minimum_updater":"0.1.0","migration_order":["public","core"],"rollback":"restore-required"}


class ProductionTests(unittest.TestCase):
    def setUp(self):
        self.config=json.loads((Path(__file__).parent/"examples/two-hosts.json").read_text())

    def test_role_boundaries_and_networks(self):
        core=bundle(self.config,release(),"core")
        public=bundle(self.config,release(),"public")
        self.assertEqual(public["services"]["api"]["secrets"],["database","django"])
        self.assertNotIn("encryption",str(public))
        self.assertNotIn("CORE_",str(public))
        self.assertNotIn("ports",core["services"]["database"])
        self.assertNotIn("ports",core["services"]["broker"])
        self.assertNotIn("ports",core["services"]["api"])
        self.assertEqual(core["services"]["api"]["environment"]["CORE_SENDING_ENABLED"],"0")
        self.assertTrue(core["networks"]["data"]["internal"])
        self.assertNotIn("/api/",nginx(self.config["public"],"public"))
        self.assertIn("/.well-known/acme-challenge/",nginx(self.config["public"],"public"))
        self.assertNotIn("/.well-known/acme-challenge/",nginx(self.config["core"],"core"))

    def test_plaintext_origin_cannot_bind_to_lan(self):
        self.config["core"]["gateway"]="existing"
        with self.assertRaises(ConfigurationError):bundle(self.config,release(),"core")

    def test_bundle_never_overwrites_or_contains_raw_secrets(self):
        with tempfile.TemporaryDirectory() as parent:
            path=Path(parent)/"public"
            render_production(self.config,release(),"public",path)
            self.assertEqual((path/"secrets").stat().st_mode & 0o777,0o700)
            self.assertFalse(list((path/"secrets").iterdir()))
            with self.assertRaises(ConfigurationError):render_production(self.config,release(),"public",path)

    def test_provenance_requires_exact_identity_ref_source_and_every_image(self):
        policy=json.loads((Path(__file__).parent.parent/"deploy/release-trust.json").read_text())
        with tempfile.TemporaryDirectory() as parent:
            path=Path(parent)/"release.json";path.write_text(json.dumps(release()))
            with self.assertRaises(ConfigurationError):verify(path,policy,runner=lambda c:None)
            policy["enabled"]=True
            commands=[]
            self.assertEqual(verify(path,policy,runner=commands.append),release())
            self.assertEqual(len(commands),5)
            for command in commands:
                self.assertIn("--source-ref",command)
                self.assertIn("refs/tags/v0.1.0",command)
                self.assertIn("--deny-self-hosted-runners",command)
                self.assertIn("Lipskus/MailLido/.github/workflows/release.yml",command)
            policy["require_image_attestations"]=False
            with self.assertRaises(ConfigurationError):verify(path,policy,runner=commands.append)

    def test_manifest_rejects_mutable_images_protocol_and_unknown_fields(self):
        for change in [{"images":{**release()["images"],"core":"ghcr.io/lipskus/maillido-core:latest"}},{"protocol":{"current":2,"accepts":[2]}},{"command":"arbitrary"}]:
            data=copy.deepcopy(release());data.update(change)
            with self.assertRaises(ConfigurationError):validate_release(data)

    def test_stable_release_metadata_is_advisory_and_filters_untrusted_rows(self):
        from releases import check_available
        from types import SimpleNamespace
        rows=[{"tag_name":"v0.2.0","html_url":"https://github.com/Lipskus/MailLido/releases/tag/v0.2.0","draft":False,"prerelease":False}]
        for changes in [{"draft":True},{"prerelease":True},{"html_url":"https://untrusted.example.test"},{"tag_name":"v3.0.0-preview"}]:
            rows.append({**rows[0],**changes})
        commands=[]
        def runner(args):
            commands.append(args)
            return SimpleNamespace(stdout=json.dumps(rows).encode())
        result=check_available("0.1.0",runner)
        self.assertEqual(result["latest_stable"],"0.2.0")
        self.assertTrue(result["update_available"])
        self.assertIn("metadata_only",result["verification"])
        self.assertEqual(len(commands),1)
        self.assertEqual(commands[0][:2],["gh","api"])
