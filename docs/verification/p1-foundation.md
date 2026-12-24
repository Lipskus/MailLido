# P1 foundation verification

Date: 2026-12-24. This records foundation acceptance, not production readiness.

## Remote evidence

- [Run 51474577474](https://github.com/Lipskus/MailLido/actions/runs/51474577474), c930aee: all three jobs passed, including PostgreSQL tests, independent builds and browser workflow.
- [Run 51476017757](https://github.com/Lipskus/MailLido/actions/runs/51476017757), 2809079: all four jobs passed. The runtime job verified separate stacks, PostgreSQL, a real Redis-backed worker task, public package exclusion, public-to-core database denial and loopback ports.
- Expanded contracts/installer/recovery suite: pending verification after push. Do not infer success from workflow configuration alone.

## Latest local evidence

- Core: 24 pytest cases passed; one PostgreSQL concurrency case intentionally skipped on SQLite.
- Public package: six tests passed in the preceding validation, unchanged service code.
- Browser: two tests passed against real Django, including MFA, recovery login, localization, workspace changes, responsive navigation and session revocation; malformed session responses fail closed.
- Installer: six standard-library tests passed.
- Schema/type snapshots, formatting and production frontend build are checked again before push.

MFA uses PyOTP and cryptography Fernet/MultiFernet. Tests exercise application correctness and replay protection, not cryptographic security research. Key rotation/reset and log field exclusion have regression coverage. Invitations use manually delivered one-time links. Owner/admin roles do not implicitly grant mailbox access.

## Limits and production gates

No Docker is available locally; remote CI supplies container runtime evidence. A single-host test does not establish two-host/VPN/Cloudflare isolation or protection from host compromise. The installer only plans/renders; release trust is a disabled policy, not an implemented updater. SMTP fixture messages are discarded, and no real-provider interoperability or recipient sending has been tested. Public unsubscribe and business modules are not implemented. Full deployment, ACME, backups/restoration, signed update enforcement and distribution notices remain required by P8.
