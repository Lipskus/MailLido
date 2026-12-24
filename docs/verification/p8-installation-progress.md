# P8 installation and recovery progress

The host tooling now includes an interactive configuration wizard, deterministic production role bundles, secret-file provisioning, drift/lock/phase checks, certificate/key checks, initial apply, encrypted backups, clean-database restoration and a backup-first update path. These commands are not yet production-accepted.

Private core, public recipient API and public mTLS control have separate image/process/network responsibilities. Core includes the built React gateway, API, worker, scheduler, PostgreSQL and Redis. Public includes a route-restricted gateway, recipient API, control process and its own PostgreSQL. Recipient API cannot read control certificate material. DNS credentials are absent from both application bundles. Database/Redis ports are unpublished. Private TLS may bind only to the configured private/VPN address. Existing gateway origins are loopback-only. Cloudflare/NetBird enrollment is still an external operator task.

Production sending is disabled by environment and has a persistent database pause. Restore pauses running core campaigns. Public restore rotates its event generation, forcing private reconciliation to fail closed. No restoration automatically clears suppression or retries unknown SMTP submissions.

Backups use maintained `age`, with a recipient public key, and include the stopped-writer database, attachments and non-secret configuration. Secret files are deliberately excluded; retain encryption-key recovery material separately. Restore refuses a nonempty database and unsafe archive paths/links. Backups leave writers stopped. No command prunes unrelated Docker resources or deletes an existing production database.

Release verification delegates to `gh attestation verify`, requiring the exact repository, workflow, tag, source digest, OIDC issuer and GitHub-hosted runner for the manifest and all four application images. A manually dispatched tag-only workflow builds linux/amd64, emits SBOM/provenance and creates a draft release after exact-commit CI. It has not been dispatched. The trust policy remains disabled until actual first-release verification succeeds. No production release or deployment is claimed.

A dedicated GitHub CI job builds the production images and exercises supplied local-fixture TLS, recipient route restrictions, mTLS client authentication and an encrypted database/attachment restore. Its local image/provenance substitutions apply only to disposable test fixtures; they are not deployment bypass flags.

Remaining P8 gates: actual HTTP-01/DNS-01 issuance/renewal and provider crash cleanup, trusted two-host deployment, VPN/Cloudflare/IPv6 reachability, first-release attestation/registry permissions and full acceptance with real mail providers. Certificate panel/executor, interrupted configuration transition recovery, storage quotas and manual retention cleanup are implemented. A successful one-runner container test is not a two-host security acceptance.


Continued verification: [CI 51493812405](https://github.com/Lipskus/MailLido/actions/runs/51493812405) passed all seven jobs for `cf2f327c48aa7dcc636946f951448a5658beb8bf`, including PostgreSQL, browser, recipient mTLS and encrypted Docker backup/restore. The pinned certificate image built and imported its runtime as UID 101. Subsequent work adds an actual packaged gateway-reload fixture, configuration transition recovery and host sending enablement; these require their own CI result before acceptance.

Mailbox management now includes write-only password-preserving edits with configuration-version conflicts, per-language signatures/sender names, daily limits and explicit member grants. Prepared message content and sender names remain snapshots. Local browser coverage exercises editing and signature save; backend tests cover permission boundaries, password non-disclosure and header validation.


[CI 51496390974](https://github.com/Lipskus/MailLido/actions/runs/51496390974) passed all seven jobs for `f00dfd1ff144da236e71608c1e01a905e445b9b5`. Production packaging exercised the certificate executor against a real packaged gateway, including mTLS, challenge lifecycle, certificate installation and verified TLS reload. This fixture uses a disposable local CA; it does not claim public-CA issuance.

Storage policy defaults to no cleanup. Owner-selected trash age and attachment quota are exposed in private settings; cleanup is explicit, bounded and permission-scoped. Linked records and pending sends prevent destructive cleanup. Recipient identities, opt-outs, outbound blocks and audit history are retained: trash cleanup is not a complete personal-data erasure operation. Database-recorded attachment sizes enforce the quota; orphaned files and physical disk capacity require operator monitoring. Secrets, ACME/DNS state and certificate recovery material need a separate encrypted recovery copy.
