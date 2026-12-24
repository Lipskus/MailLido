# Architecture and technology decisions

> Historical baseline. Use the [restart roadmap](roadmap.md) and [target architecture](restart/architecture.md) for new work. Existing tests and safety obligations remain in force.

Accepted on 2026-12-24. This document records the agreed foundation and the implementation constraints derived from it. It does not claim that services already exist.

## ADR-001: Django modular monolith

**Decision:** Django with Django REST Framework, PostgreSQL and a React frontend. This supersedes the earlier FastAPI proposal.

Django provides the model, migration, authentication and administration foundation for a data-heavy CRM. Domain logic belongs in application services used by both API handlers and jobs; it must not be duplicated in views and Celery tasks. Django admin is an operator tool, not the user-facing product.

Use a monorepo. Proposed directories are frontend/, backend/, deploy/ and docs/. Backend modules cover accounts, contacts, mailboxes, campaigns, conversations, sales, reporting and public events. These are domain boundaries within one backend, not independent microservices.

## ADR-002: Frontend

React + TypeScript + Vite; Tailwind CSS + shadcn/ui for a customized component system; TanStack Query for API state and TanStack Table for data grids; Tiptap for message composition.

Keep server pagination, filtering and sorting in the API. Local UI state must not become a second source of truth for campaign state. Validate rich text and personalization on the server and generate email-compatible HTML and plain text; browser preview alone is insufficient.

Version the API under /api/v1/. Publish an OpenAPI contract and validate frontend/backend compatibility in CI. Use explicit error codes and field-level errors.

## ADR-003: Process and network boundaries

| Process | Responsibility | Exposure |
| --- | --- | --- |
| Web/reverse proxy | Serve compiled frontend and route private API traffic | Private workspace entry point |
| Django API | Authentication, authorization and business operations | Private network |
| Celery worker | Sending, synchronization, imports and exports | Internal only |
| Scheduler | Enqueue due work from durable database state | Internal; one active scheduler initially |
| Public endpoint | Unsubscribe, tracked links and optional tracking pixels | Public HTTPS, restricted route set |
| PostgreSQL | Authoritative domain state and event records | Internal only |
| Redis | Celery broker and disposable coordination/cache | Internal only |

Package these roles with Docker Compose; worker and scheduler can reuse the backend image. Container count is an implementation consequence, not a requirement to preserve the old three-container layout.

Private access may use NetBird or Cloudflare Access. Application authentication and authorization are still required. Prefer same-origin, secure HttpOnly session cookies with CSRF protection for the browser; do not store long-lived access tokens in browser local storage.

The production design has two independent deployment zones with separate databases and preferably separate hosts/VMs. The public service contains no CRM models, mailbox credentials or private database connection. Its minimal database stores only opaque handles/token verifiers, opt-out state and limited event metadata; identity mapping exists only in the private core. A shared restricted schema is no longer the selected design.

Only the core initiates authenticated outbound connections to provision tokens, pull events and check marketing suppression. The public service never calls into the private core. A successful unsubscribe durably commits public opt-out state; marketing workers require a current public check and apply negative state privately before submission. Unavailable/inconsistent public state pauses marketing rather than allowing stale preference checks. Genuine correspondence is independent of the public service. See [security boundaries](security-boundaries.md) for the threat model, race limits, restore protocol and required checks.

## ADR-004: Durable jobs and sending

PostgreSQL owns campaign state, due times, send intents, attempts and synchronization cursors. Redis is not the authoritative record of scheduled mail. Use transactional outbox records and a dispatcher/reconciler to bridge database commits and Celery enqueueing.

Workers must tolerate at-least-once task delivery. Enforce unique send intents, bounded leases, atomic claims and per-mailbox limits. The scheduler must be restartable without recreating already completed work.

Sending states must distinguish queued, claimed, submitting, accepted-by-provider, retryable failure, permanent failure, cancelled and unknown outcome. SMTP acceptance does not prove delivery to an inbox.

A timeout or crash after SMTP submission may leave acceptance unknown. SMTP does not provide a universal exactly-once guarantee. Do not blindly retry such an attempt; use provider evidence where available, otherwise surface an operator reconciliation action with the duplicate risk.

Recheck campaign pause/cancel state, mailbox health, limits, replies and suppression just before external submission. Record the narrow race when an external send is already in flight; never claim it can be recalled.

Use bounded retries with backoff for known transient failures. Permanent authentication errors pause the affected mailbox; a retry storm must not block other mailboxes. Store UTC timestamps and explicit scheduling time zones; test daylight-saving boundaries.

## ADR-005: Mail integrations

Start with SMTP sending and IMAP synchronization using maintained protocol libraries. Abstract transport, authentication and capability checks so Graph and Gmail API integrations can be added later.

Define OAuth readiness and test at least one selected real provider during the initial integration milestone. Providers that reject password authentication must not be advertised as supported until a working authentication path exists.

IMAP synchronization needs stable per-folder identifiers, UIDVALIDITY handling, incremental cursors, bounded initial sync and idempotent imports. Thread using Message-ID, In-Reply-To and References with a documented fallback. Parse MIME defensively, sanitize displayed HTML, block remote images by default and safely serve attachments.

Secrets use established encryption libraries and externally supplied keys; keys must not live alongside encrypted values in database backups. Logs must redact credentials, authorization headers and message bodies by default.

## ADR-006: Data and storage

PostgreSQL is the source of truth. Start with one organization per installation and multiple users, with organization-scoped data and tested object authorization. Do not imply that hosted multi-tenant isolation is delivered.

Proposed private entities: MessagePurpose, RecipientPreference, PublicHandleMapping, PublicSyncCursor, Organization, User/Membership, Mailbox, SenderIdentity, Contact, Company, Group, CustomField, Suppression, Campaign, ContentVariant, SequenceStep, Enrollment, SendIntent, SendAttempt, Message, Thread, Assignment, Deal, Stage, Task and AuditEvent.

Use indexed relational columns for identity, ownership, language, status and scheduling. Reserve JSON for validated custom fields and bounded provider metadata. Start with PostgreSQL search; reassess only after measured need.

Store attachment bytes in a dedicated local volume and references in PostgreSQL. Introduce a storage interface for an optional S3-compatible backend. Define quotas, MIME/type handling and retention before enabling uploads. Backups must cover the database, attachments, configuration and separately protected recovery keys.

## ADR-007: Tracking and unsubscribe

Use opaque, non-enumerable tokens and standard maintained signing/verification libraries where needed. Public requests must not expose recipient addresses. Tracking redirects resolve stored destinations; never accept arbitrary redirect URLs supplied by a caller.

A GET unsubscribe landing page offers confirmation to avoid accidental opt-out by link scanners; implement standards-compatible one-click unsubscribe POST separately. The implementation milestone must verify the current provider requirements and applicable standards.

Tracking remains disabled by default and has independent configuration and health. Reports distinguish provider acceptance, delivery evidence, replies, bounces and opt-outs. Bots, prefetching and privacy proxies make open/click rates approximate.

## ADR-008: Operations and dependency policy

Docker Compose packages separate private-core and public-recipient projects. The recommended production security profile uses separate hosts/VMs. A supported single-host profile uses two Compose projects but explicitly retains shared-host/kernel risk; it does not provide equivalent isolation. Keep persistent volumes explicit, expose only required ingress, run services with least privilege and provide readiness/liveness checks. Production sending starts disabled until the administrator completes preflight.

Use supported compatible runtime/framework versions selected and pinned during P1, not unverified version numbers in this planning document. Commit dependency lockfiles, review third-party licenses and select an appropriately licensed Redis distribution/version. Reassess licensed Tiptap extensions before adoption; do not assume paid features are included.

CI will run static checks, meaningful tests and container builds. Publish versioned images and release notes only after release gates pass. Database migration and rollback policies must account for irreversible schema changes; an image rollback alone is not a restore strategy.

## ADR-009: Correspondence and marketing are separate workflows

Ordinary non-marketing messages/replies live in Conversations and may be plain text, with an optional normal signature and no automatically injected unsubscribe block or tracking. Campaigns and individual marketing sends retain opt-out enforcement regardless of text/HTML format. Cold outreach is not inherently non-marketing. Preferences distinguish marketing-only and all-outbound scope. See [message purpose policy](messaging-policy.md).

## ADR-010: Versioned, installation-controlled updates

GitHub Releases distributes version metadata/manifests; GHCR stores core/public images pinned by digest. Actions builds/tests/publishes without production access. A separate local operator-controlled updater verifies provenance/compatibility, backs up, pauses/drains sending, applies migrations and checks health. No web-app Docker socket, blind latest-tag update or automatic irreversible rollback. See [release and update design](releases-and-updates.md).

## ADR-011: Configurator and independent deployment choices

A Python CLI will inspect, plan, render and apply a versioned installation configuration. Support explicit single-host and two-host profiles, then validated advanced placements. Keep topology, private/public access paths and TLS/certificate ownership independent. Managed gateways or existing Nginx/aaPanel integration, VPN/NetBird, Cloudflare Tunnel/Access, direct HTTPS and custom certificates require profile-specific validation. Do not equate proxied DNS with private access or custom origin TLS with secrecy from the terminating proxy. See [installation design and risk register](installation-design.md).

## Implementation decisions still to close

These are engineering checkpoints, not blockers to the accepted stack:

- Exact supported runtime/dependency versions and package managers: P1.
- Initial roles and mailbox visibility matrix: specified in [P0](design/roles.md); server enforcement and verification in P1.
- SMTP/IMAP provider and authentication support matrix: P2.
- Separate public storage, authenticated outbound synchronization, data allowlist and outage/restore enforcement: P1/P2, before real marketing sends.
- Attachment quotas, retention periods and deletion policy: P3/P5.
- Production logo assets and component specifications: [P0 package](design/README.md) prepared; component implementation and browser verification in P1.
- Backup destination priorities and later integration scope: P8 and post-release planning.

