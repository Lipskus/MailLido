# Installation and host maintenance

The standalone Python 3.12 CLI validates the versioned topology/access/TLS contract and renders separate role manifests. It does not install software, alter DNS/firewalls, deploy certificates or apply updates. Use the separate maintenance CLI below for the implemented P8 operations.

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

Managed TLS requires a supplied trusted bootstrap certificate before executor enrollment. Existing proxy/tunnel mode accepts only loopback HTTP origins; HTTPS must already terminate at the trusted host proxy. Firewall, VPN, Cloudflare Access policies and external IPv4/IPv6 exposure still require real deployment verification. Do not treat generated Compose as proof of that configuration.

## Certificate executor enrollment

The optional fourth release image is `certificates`. After rendering a role bundle, supplying trusted bootstrap TLS and preparing the management mTLS material, the host operator can enroll it:

```sh
sudo python installer/maintenance.py enroll-certificates --directory /srv/maillido/core --config installation-config.json --certificate-config installer/examples/certificates.json
```

Replace example hostnames, interface addresses, contact email and Cloudflare zone ID. Enrollment requests acceptance of the configured CA terms. Staging is the default; staging certificates are not browser-trusted. Never replace the only production management certificate with a staging certificate: use a disposable staging installation first. The current CLI enrolls only a managed gateway, before initial `apply`.

Supply the listed `agent-server-cert`, `agent-server-key`, `agent-client-ca` files independently for each role. Private management additionally needs `agent-server-ca`, `agent-client-cert` and `agent-client-key`; the CA bundle must trust the enrolled private issuer and public deployer. Server certificate SANs must match their configured management hostname. The private issuer resolves its local management alias in Docker. Its public deployer hostname must resolve to the public host's VPN/private address. Firewall port 8445 so only the private issuer can connect; mTLS remains mandatory.

The executor runs as UID 101, with no Docker socket or host PID namespace. It shares only the gateway PID namespace to reload that gateway and a role-specific certificate directory. The private executor retains DNS tokens/ACME accounts in its own named volume. The public executor receives only its public leaf certificate/key, challenge files and minimal job metadata; it cannot issue certificates or accept DNS credentials. CRM services do not mount the executor state volume.

Use the private settings panel for checks, issue/renew, write-only Cloudflare token replacement and custom PEM installation. Host enrollment fixes allowed hostnames and destinations; browser requests cannot add arbitrary domains/commands/paths. Preserve a separate encrypted recovery copy of the executor volume and certificate directory, alongside the separately protected application keys. Application database/attachment backups currently exclude executor secrets/state. Re-enrollment from bootstrap and replacing the DNS token is the documented fallback if that state is lost; it does not restore an ACME account.

Real Let's Encrypt/Cloudflare issuance, renewal and gateway reload acceptance remains a release gate. No production CA request has been performed by CI.

## Resuming maintenance and enabling sending

`resume --directory PATH` verifies the pending release and accepts only the recorded old/new hashes after an interrupted configuration replacement. Unexpected edits stop recovery. It also restarts services after a completed or interrupted backup; migrations remain idempotent and private delivery remains paused. Do not edit Compose files to bypass drift checks.

`enable-sending --directory CORE_PATH` is a host-operator capability switch. It requires a running verified private installation, pauses delivery, updates all private processes and restarts them. It does **not** resume campaigns or global application delivery. The owner must separately review unresolved attempts and resume delivery in the private panel after acceptance. The default installation, update and restore workflows never enable this capability themselves.

## Release discovery and pre-update plan

```sh
python installer/maintenance.py check-releases --directory /srv/maillido/core
python installer/maintenance.py plan-update --directory /srv/maillido/core --release /secure/downloads/release.json --backup /secure/backups/next.age
```

`check-releases` uses the operator's GitHub CLI session, filters stable published semantic-version tags and caches metadata for one hour in the private installation directory. It never downloads/runs a remote script or enables trust. No available stable release is a valid result.

`plan-update` verifies the manifest and all image attestations before inspecting the database/attachment size and free scratch/backup capacity. It does not pause services or change images. The actual update pre-downloads required images before backing up/stopping writers. Both paths reject downgrade, stale installation phase, an existing backup/snapshot and insufficient capacity. External recovery keys and public-before-core coordination remain operator responsibilities.

## Scheduled encrypted snapshots

Use a maintenance window. This interrupts the selected service and **leaves core delivery paused** for operator review. Do not use this schedule where unattended resumption is required. Use an existing operator-only directory outside the installation, with sufficient free space for the encrypted output and private temporary storage. Keep the age identity offline. Replace the recipient placeholder with the public key.

```cron
15 2 * * * /usr/bin/python3 /opt/maillido/installer/maintenance.py scheduled-backup --directory /srv/maillido/core --backup-directory /secure/backups/core --age-recipient age1REPLACE
```

Schedule the public role separately with its own directory and key. The CLI takes the operator lock, checks the installation phase, bundle drift, running services and encryption key before stopping writers. A successful snapshot restarts the existing services without recreating containers or migrating. Monitor exit status, archive space, service readiness and delivery status. If interrupted, inspect the recorded phase before using the verified resume workflow. Archives are never automatically deleted. Configure retention independently and run transfer only after successful completion.

## Scheduled transfer of the latest completed backup

Mount a dedicated remote POSIX filesystem (for example NFS over a private network) separately on each host. Restrict the mount to the operator; it must support hard links and fsync. Use separate storage credentials for core and public. Configure retention and immutable snapshots at the destination. The application receives no credentials or paths. Example root crontab on the core host:

```cron
17 3 * * * /usr/bin/python3 /opt/maillido/installer/offsite.py --directory /srv/maillido/core --mount /mnt/maillido-core
```

Use the public bundle and its own mount for the public job. Create fresh backups with the updated maintenance CLI first. The job checks drift, the completed archive digest and the mount, stages the ciphertext, verifies the copy and refuses to replace an existing file. A missing mount fails closed. It transfers only the latest completed archive; schedule it after each backup before creating another. It does not initiate downtime, create snapshots or resume delivery. Monitor exit status and backup age separately. A repeated check of the same digest does not refresh its transfer timestamp.

The private diagnostics endpoint exposes only three nullable timestamps. Restore records are written after database and attachment restore with delivery paused, before external acceptance. A restored database can contain old receipts from the original installation. Copy verification is not a restore drill. Test restores on an isolated clean installation with separately stored recovery keys.
