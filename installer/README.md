# Installation planner (P1)

The standalone Python 3.12 CLI validates the versioned topology/access/TLS contract and renders separate role manifests. It does not install software, alter DNS/firewalls, deploy certificates or apply updates. Those mutating operations remain P8 work.

```sh
python installer/configurator.py inspect
python installer/configurator.py plan --config installer/examples/two-hosts.json
python installer/configurator.py render --config installer/examples/two-hosts.json --output /tmp/maillido-plan
python -m unittest discover -s installer -v
```

The example uses a NetBird/CGNAT private address; replace it with an address actually assigned to your interface. Address classification is a configuration check, not evidence that a VPN or firewall is configured correctly. `inspect` reports those checks as not verified.

Choices are independent: single/two hosts, VPN/NetBird/Cloudflare Access for private ingress, direct HTTPS/tunnel for public ingress, managed/existing gateway, DNS-01 through Cloudflare/HTTP-01/custom/external certificates. Private HTTP-01 is rejected to avoid opening the CRM to obtain a certificate. Public recipient access cannot require a VPN. The single-host plan explicitly records shared-host risk.

Render writes new directories only, mode 0700, with 0600 manifests. It refuses to overwrite an existing output directory. Public output contains no core host, core key reference or DNS API credential reference. Management-only material belongs to the certificate executor. Named secret references are configuration identifiers, not raw credentials or arbitrary filesystem paths.

Tests run in GitHub Actions on every push and pull request. Successful validation does not mean production readiness: every generated manifest declares `apply_supported: false` and `readiness: not_verified` until an actual installer/doctor exists.
