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


## Host operations (P8, acceptance in progress)

`python installer/maintenance.py --help` exposes `wizard`, `render`, `secrets`, `doctor`, `apply`, `backup`, `restore` and `update`. Every operation requires `--directory`; wizard uses it as the configuration output filename, other operations use an installation directory. `render` additionally requires `--config`, `--release` and `--role core|public`. It verifies the release through GitHub CLI before writing anything. Current repository policy deliberately denies release application until first-release attestation evidence is recorded.

No production credentials belong in the repository. `secrets` generates only missing database, Django and core encryption material and never rotates an existing key. Supply TLS leaf/chain/key and mTLS CA/client/server material in the named role-specific `secrets/` files before `doctor`/`apply`. Protect the installation parent (0700); Docker mounts each declared file only into its intended process. Keep a separate encrypted recovery copy of encryption keys.

`backup --backup PATH.age --age-recipient age1...` pauses/stops writers and leaves them stopped. `restore --backup PATH.age --age-identity IDENTITY_FILE` is restricted to a clean database/store, the same installation/role and the exact backed-up release. It does not overwrite live data. `update --release release.json --backup PATH.age --age-recipient age1...` verifies the newer release and backs up before replacing images. Migrations never automatically downgrade; failure leaves the recorded phase and paused writers for recovery.

Managed TLS expects supplied certificate material until the ACME executor is accepted. Existing proxy/tunnel mode accepts only loopback HTTP origins; HTTPS must already terminate at the trusted host proxy. Firewall, VPN, Cloudflare Access policies and external IPv4/IPv6 exposure still require real deployment verification. Do not treat generated Compose as proof of that configuration.
