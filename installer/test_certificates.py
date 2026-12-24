import copy
import json
import unittest
from pathlib import Path

from certificates import policy
from configurator import ConfigurationError


class CertificatePolicyTests(unittest.TestCase):
    def setUp(self):
        root = Path(__file__).parent / "examples"
        self.config = json.loads((root / "two-hosts.json").read_text())
        self.manager = json.loads((root / "certificates.json").read_text())

    def test_public_executor_never_gets_dns_credential_or_acme_account(self):
        private = policy(self.config, self.manager, "core")
        public = policy(self.config, self.manager, "public")
        self.assertEqual(private["mode"], "issuer")
        self.assertEqual(public["mode"], "deployer")
        self.assertEqual(set(public["targets"]), {"public"})
        for forbidden in ["credential_file", "zone_id", "email", "terms_accepted"]:
            self.assertNotIn(forbidden, str(public))
        self.assertEqual(private["targets"]["public"]["http_deploy"]["kind"], "remote")
        self.assertEqual(public["targets"]["public"]["webroot"], "/acme")

    def test_management_listener_rejects_public_or_unspecified_bind(self):
        for address in ["0.0.0.0", "8.8.8.8", "::", "ff02::1"]:
            manager = copy.deepcopy(self.manager)
            manager["public"]["bind"] = address
            with self.assertRaises(ConfigurationError):
                policy(self.config, manager, "public")
