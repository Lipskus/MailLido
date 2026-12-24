import copy
import json
from pathlib import Path
import unittest
import tempfile

from configurator import ConfigurationError, plan, render


class ConfiguratorTests(unittest.TestCase):
    def setUp(self):
        self.config=json.loads((Path(__file__).parent / "examples/two-hosts.json").read_text())

    def test_role_bundles_do_not_disclose_management_or_core_secrets(self):
        with tempfile.TemporaryDirectory() as parent:
            output=Path(parent)/"rendered"
            render(self.config,output)
            public=(output/"public/installation.json").read_text()
            self.assertNotIn("dns-challenges",public)
            self.assertNotIn("core-encryption",public)
            self.assertNotIn("private-host",public)
            self.assertFalse(json.loads(public)["apply_supported"])
            with self.assertRaises(ConfigurationError):render(self.config,output)

    def test_single_host_has_explicit_risk(self):
        self.config["topology"]="single_host"
        self.config["public"]["host"]=self.config["core"]["host"]
        self.assertTrue(plan(self.config)["shared_host_risk"])

    def test_rejects_exposed_private_bind(self):
        for address in ["0.0.0.0","::","8.8.8.8"]:
            with self.subTest(address=address):
                self.config["core"]["bind"]=address
                with self.assertRaises(ConfigurationError):plan(self.config)

    def test_rejects_private_http_challenge(self):
        self.config["core"]["tls"]={"method":"http01","credential_ref":None,"certificate_ref":None,"key_ref":None}
        with self.assertRaises(ConfigurationError):plan(self.config)

    def test_rejects_unknown_fields_and_inline_credentials(self):
        for key,value in [("password","do-not-accept"),("shell","touch /tmp/unwanted")]:
            config=copy.deepcopy(self.config);config[key]=value
            with self.assertRaises(ConfigurationError):plan(config)
        self.config["core"]["tls"]["credential_ref"]="/etc/secret"
        with self.assertRaises(ConfigurationError):plan(self.config)

    def test_two_hosts_require_distinct_hosts(self):
        self.config["public"]["host"]=self.config["core"]["host"]
        with self.assertRaises(ConfigurationError):plan(self.config)


if __name__ == "__main__":unittest.main()
