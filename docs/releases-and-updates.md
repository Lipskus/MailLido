# Releases and controlled updates

Decision: 2026-12-24. Host installation, backup, restore, update and interrupted-transition recovery commands are implemented in `installer/maintenance.py`. No production release has been published; the release trust policy remains disabled pending actual attestation verification.

## Build and distribution

Use GitHub Releases for versions, notes and the release manifest; publish separate core and public-service OCI images to GHCR. GitHub Actions performs tests/builds/provenance/publication only. It receives no production SSH key, VPN enrollment, database credentials or private deployment route. A self-hosted runner on the production server is not required.

Release from an exact reviewed commit/tag after required checks. Pin third-party actions and dependencies; grant publication permissions only to the release job, not arbitrary pull requests. Produce software bills of materials and supported provenance attestations. Stage the release until every declared platform/image/manifest is available, then mark the version ready. Do not publish a ready release that references missing images.

A versioned manifest binds source commit, version, supported platforms, core/public/web/certificate image digests, configuration schema, database migration versions, inter-service protocol compatibility, minimum updater version, upgrade steps and rollback limitations. Fetch and verify the manifest itself using established signing/attestation tooling; checksums alone do not authenticate a publisher.

Use maintained verification tools and an explicit trusted repository/workflow/issuer/ref policy, not a new verification algorithm. Verify each OCI digest and expected provenance identity; never accept “some valid signature” from an arbitrary publisher. If GitHub attestation availability/plan is unsuitable, select an established signed-bundle alternative before release; never silently skip verification.

Deployment profiles and installer behavior are specified in [installation-design.md](installation-design.md). Installer and updater share the versioned installation manifest, resource ownership, secret references and phase journal. A release manifest enumerates every image needed for each role; core/public zones do not imply exactly two images or containers.

## Installation-side updater

A host-local, operator-controlled utility performs updates using outbound HTTPS only. It is separate from the Django web process. The web UI may check versions and show a plan, but cannot execute arbitrary shell commands or access the Docker socket. Until a narrowly scoped privileged updater is implemented and reviewed, applying an update is a local CLI action.

Default: notify, do not automatically apply. Optional unattended mode later requires an explicit configured window and the same backup/compatibility gates. No Watchtower-style blind replacement of stateful components. Never depend on mutable latest tags, run git pull in production, or execute an unverified remote shell script.

Operator lifecycle (see `installer/README.md` for implemented command syntax and remaining acceptance gates):

1. **Check**: query release metadata with caching/backoff; stable channel excludes prereleases; show current and target core/public versions.
2. **Plan**: verify manifest provenance, allowed upgrade path/platform, disk space, protocol compatibility and required downtime. Display changes and backup/rollback consequences.
3. **Prepare**: download verified images by digest and stage config; take consistent backups of affected private/public databases, attachments and configuration; confirm key-recovery material exists separately.
4. **Quiesce**: acquire per-installation update lock, pause campaign scheduling, drain workers and reconcile in-flight/unknown sends. Stop incompatible writes during migration; never assume a crashed send was not accepted.
5. **Apply**: use the manifest's supported order. Prefer backward-compatible public protocol expansion before core update, with tested N/N-1 compatibility. Other changes require an explicit maintenance window and sending pause.
6. **Verify**: health, migrations, core/public handshake, event reconciliation and a controlled smoke check. Keep normal marketing sending paused until the planned resume condition is met.
7. **Record**: persist version/digests/result and redacted operator log; retain previous verified images/config and the backup under retention policy.

If public and private hosts are administered separately, each runs its local updater. The private core never needs the public host's Docker socket or root shell; it detects public version through the restricted control protocol and blocks unsupported combinations.

## Failure and rollback

Failure before migration leaves the running version intact. Reverting an image is permitted only when the schema/config/protocol remains compatible. For incompatible or irreversible migration, use the documented restore/recovery path, not an automatic downgrade.

On public-service outage, keep marketing paused while opt-out processing/recovery is handled. Public backup restoration must preserve/reconcile decisions as described in security-boundaries.md. A private restore must not silently resurrect completed send intents. All recovery starts with sending paused; unknown SMTP outcomes stay unresolved until reviewed.

Updater interruption must be restartable from a durable phase record; lock and phase checks prevent concurrent partial applies. Network/provenance failures preserve the current installation. Do not mark the release installed before health and compatibility checks succeed.

## UI and milestones

Settings → General → System shows core/public versions, last check, update availability, notes, compatibility status and the operator update plan. It shows “Update requires host action” until an authorized updater exists. Roles: all users may see their app version; Owner controls update policy and plan.

P1: two image/build boundaries and CI quality gates; document manifest schema/trust policy.
P2: protocol version negotiation and compatibility checks.
P8: implement distribution/updater/rollback, fresh-host installation and N→N+1/failed-migration/interrupted-update recovery tests. No production update is performed by this document.

Sources checked 2026-12-24: [GitHub Docker image publication](https://docs.github.com/en/actions/tutorials/publish-packages/publish-docker-images), [GitHub artifact attestations](https://docs.github.com/en/actions/how-tos/secure-your-work/use-artifact-attestations/use-artifact-attestations), [GitHub CLI attestation verification](https://cli.github.com/manual/gh_attestation_verify). Actions is a build service in this architecture, not the production deployment controller.

