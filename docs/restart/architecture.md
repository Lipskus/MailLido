# MailLido restart — architecture proposal

R0 · 2026-12-24 · [Assessment](assessment.md) · [Delivery plan](../roadmap.md)

Status: recommended target for review, not an installed system. One organization per installation, multiple users and mailboxes. Start with the expected small-team workload, not a multi-tenant platform. Revisit the decisions below only against measured constraints. Pin actual dependency and image versions in the implementation PR, with support, license, update and vulnerability checks; the baseline lockfiles are evidence, not a permanent version policy.

## Technology decisions

| Decision | Alternative considered | Why and how to validate |
|---|---|---|
| React + strict TypeScript + Vite, React Router with real paths and nested layouts | Vue/Nuxt, SvelteKit, Next.js, Django templates + HTMX | Server rendering adds little to an authenticated working surface. Vue and Svelte are viable; switching languages or framework does not establish layout discipline. Preserve typed fixtures, editor experience and browser tooling. Prove deep links, refresh, unsaved navigation and keyboard focus in R1. |
| CSS Modules, CSS variables and cascade layers; accessible unstyled primitives from one library (Radix first) | Current global Tailwind plus overrides; themed MUI; fully bespoke primitives | Own geometry, themes and density without styling across feature boundaries. No CSS framework in the new surface by default. Benchmark focus management, virtual keyboard and high contrast. Use semantic HTML before JS widgets. |
| TanStack Query and Table, React Hook Form with Zod, i18next; plain textarea first, Tiptap for optional rich messages | Redux copies of server state, manual table state, HTML-only composer | URL owns shareable filters, query cache owns reads, forms own unsaved input. Share a server-generated DTO contract. Tiptap must pass MIME, plain alternative and sanitization tests before enabling. |
| Storybook component states, MSW fixture transport, Vitest, Playwright and axe | Screenshots from mutable demo data alone | Run the same components and client against isolated fixtures and the private API. Verify offline prototype, controlled failures and focus before live wiring. |
| Django on supported LTS line, DRF, drf-spectacular, psycopg, PostgreSQL | Sekaro FastAPI/SQLAlchemy, NestJS, Go, SQLite | Existing permission and transaction tests are more valuable than async controller throughput here. Start from the 5.2 LTS line subject to support review; plan the next LTS before expiry. Keep typed commands independent of HTTP. Test locks on PostgreSQL, not SQLite. |
| Celery + Redis as a disposable broker; PostgreSQL owns jobs, leases, attempts and timers | PostgreSQL-only worker, external workflow engine | Existing worker recovery tests and queue isolation favor retention initially. A DB-only alternative removes Redis but requires new lifecycle, retry and observability work. Lose Redis during R6 and prove recovery from DB alone. Revisit if operational burden exceeds value. |
| Two independent Docker Compose projects, Nginx or existing reverse proxy, host Python CLI | One container, shared schema, Kubernetes, public serverless frontend | Fits WSL and VM operations. Separate public database, trust roots and ingress. One-host convenience is not host isolation. No Docker socket in app containers. |
| Private opaque object keys on a protected volume, optional S3-compatible adapter later | Database blobs or public object URLs | Stream through authorization, quota and integrity checks. Measure backup time with attachments before adopting external storage. |

Technical references: [Django supported versions](https://www.djangoproject.com/download/), [PostgreSQL locking clauses](https://www.postgresql.org/docs/current/sql-select.html), [Celery task delivery semantics](https://docs.celeryq.dev/en/stable/userguide/tasks.html), [Playwright screenshot environments](https://playwright.dev/docs/test-snapshots). These choices are project recommendations, not claims of benchmark superiority.

## Deployment and trust

~~~mermaid
flowchart LR
  U[Team] -->|VPN or Access| W[Private gateway]
  subgraph Private
    W --> UI[Static app]
    W --> API[Django API]
    API --> D[(Core PostgreSQL)]
    API --> F[Private files]
    S[Scheduler] --> D
    S --> Q[Redis]
    Q --> J[Workers]
    J --> D
    J --> F
  end
  J -->|TLS| M[Mail providers]
  J -->|Outbound mTLS| C[Control listener]
  R[Recipient] -->|HTTPS| E[Public listener]
  subgraph Recipient_zone
    C --> P[(Recipient PostgreSQL)]
    E --> P
  end
~~~

No route from recipient services to core. Each host has its own operator, backups, secrets and restricted certificate executor. Public reader/writer and control listeners use separate route lists, identities and DB roles. No public admin, CRM bundle, analytics SDK, attachment volume, broker, credentials for core or debug error pages. The public confirmation is a small server-rendered page; only reviewed assets/tokens are shared at build time.

**Profiles:** local WSL binds loopback, mail sink and synthetic data only; single host uses two Compose projects with no shared DB, mounts or default network; recommended production separates VMs and firewall domains. Private ingress choices: LAN/VPN/NetBird, or Cloudflare Tunnel + Access with direct origin blocked. Application login remains required. Public HTTPS must not require team authentication. Control ingress is separate, restricted to core and authenticated with mTLS. Verify reachability both ways. A host administrator can cross both zones on a shared host.

**TLS:** independently choose managed gateway, existing proxy or tunnel per zone. Support custom certificate/key or ACME HTTP-01 on a reachable challenge path, DNS-01 with a scoped Cloudflare credential for private hosts. Only the executor may read provider tokens; allowlist exact names and zones, remove only TXT values created by this order. Verify hostname, key, chain and renewal, reload atomically, roll back on failed health check. Distinguish edge and origin certificates. The panel requests bounded operations with recent authentication; no shell, custom paths or arbitrary DNS targets. Bootstrap via CLI before the panel exists. [Full deployment requirements](../certificate-management.md).

## Domain and data ownership

A modular monolith with explicit application services, not a database per private module. Each module writes its own aggregates. Queries across modules must enforce the same object scope as detail views. Use UUID keys, revisions for edits, UTC instants and named IANA zones for civil schedules. No generic polymorphic table for all business data.

| Owner | Authoritative records | Invariant |
|---|---|---|
| Identity | Organization, user, membership, invitation, session, MFA device, recovery code, export grant | Last active Owner protected. Optional enrollment; enrolled accounts must verify. Separate recent-auth challenge, blocked session and denied object. |
| Directory | Person, Address, PersonAddress, Company, Affiliation, Note, FieldDefinition, FieldValue, Tag, ManualGroup, MembershipLink, SegmentRevision, ImportBatch | A person is not an address. Canonical address unique in organization; deliberate shared-address links, at most one primary per person. Do not infer alias equivalence. Prevent ambiguous personalization. |
| Preferences | AddressRestriction, SourceEvent, RecipientHandle, SyncCursor | Durable restrictions independent of person deletion. All-outbound blocks outrank every purpose. Marketing opt-out cannot be cleared by normal edit, merge, group or import. |
| Mailboxes | ProviderAccount, encrypted secret reference, Mailbox, configuration revision, Grant, test, SenderProfileRevision, signing-key reference | Independent test history for each revision. Mailbox management is not content access. Token refresh and provider cursors scoped per account. |
| Campaigns | TemplateRevision, CampaignDraft, StepVariant, SchedulePolicy, AudienceSnapshot, Approval | One immutable revision freezes selected addresses, purpose, rendered content, language, sender and schedule. Approval holds work until a separate authorized start. |
| Delivery | Envelope, Intent, Attempt, review, QuotaReservation, OutboxEvent | Unique revision/address/step for campaigns; explicit To/Cc/Bcc snapshot for shared composer mail. No duplicate submit on retry. Store attempt facts, not inferred delivery. |
| Inbox | Thread, Message, RemoteIdentity, Draft, Attachment, assignment, Tombstone | Deduplicate by mailbox and provider identity with reset semantics. Never merge by subject alone. Local purge does not imply server deletion. |
| Sales | Pipeline, Stage, Deal, DealContact, Task, Meeting, Reminder, Activity | Record stage history, money and currency, owner and next action. Contact links do not grant access to a hidden thread. |
| Reporting and operations | Read projections, audit event, service heartbeat, recovery receipt | Rebuild metrics from durable facts. Separate redacted audit from user-facing timelines and disposable technical logs. |

**Merge:** preview conflicts and affected links, require current revisions, lock in stable order, reassign links, keep alias redirect and actor history, invalidate affected unapproved previews. No mutation of approved content, attempt recipients or suppression. Explicitly resolve conflicting primary addresses; block ambiguous matches. A removed profile must not silently reactivate delivery. Define retention and restricted matching for deleted addresses before accepting real data.

## Command and failure contracts

- Private REST under /api/v2, same-origin cookie sessions and CSRF. Generate the client from OpenAPI; independently validate inputs on the server. Use path IDs, never raw email or message text as routing identifiers. Serve SPA fallback only for application routes. API errors must not return index HTML.
- Scope every list, count, search result, export, attachment, notification and cached detail. Owner/Admin manage configuration, not unrestricted mail. Member writes permitted CRM records; Viewer reads only. Separate read, send, export and permanent-purge rights. Self-grant and privilege changes require audit. On revocation clear sensitive cache and stop fetch loops. Recent-auth requests preserve unsaved data and never automatically replay non-idempotent actions.
- Reads return stable sort with ID tie-breaker, pagination, total or explicit unknown, capability flags and freshness. Writes require revision or If-Match; stale write returns 409 with safe conflict context. Use an idempotency key scoped by organization, actor and operation with a request digest. Same request returns original receipt, changed body is a conflict. Long jobs return 202 with a scoped operation ID and progress.
- Errors expose code, field errors, retry class and opaque trace ID. Separate invalid input, permission, missing object, conflict, throttling, dependency outage and timeout. Never expose raw SMTP, DNS or DB traces. No automatic retry of approvals or uncertain sends.
- Example commands: POST /imports → validate → preview → apply chunk(cursor); POST /mailboxes/tests for temporary credentials; POST /mailboxes/{id}/tests for the saved revision; POST /campaigns/{id}/review → approval with revision and review digest → explicit start; POST /threads/{id}/replies; POST /attempts/{id}/review. Contracts precede integration; these routes are proposed, not live endpoints.

## Sending and inbound mail

**Purpose is explicit, not inferred from text.** Correspondence supports addressed messages, replies, attachments, Cc/Bcc and optional signature, with no automatic unsubscribe or tracking. A plain-text marketing message remains marketing. Store campaign type separately from purpose. Cold mailing, Marketing and Newsletter use the same marketing gates as promotional composer mail. Only Newsletter requires list enrollment; Cold mailing defaults to plain text without enrollment or tracking. Operational campaigns require a specific case and explicit recipients. All campaign types freeze separate envelopes per recipient. No silent downgrade when the edge fails. Draft-only and log-only records never submit. Apply [product rules](../messaging-policy.md) on the server as well as in the editor.

1. Review resolves fixed or contact language, explicit unknown and fallback, all sequence variants and sender footer. Missing content blocks by default. Freeze UTC schedule interpretation, revision and audience selection; deduplicate by address. Recheck permissions and restrictions at approval and submission. Freeze type, purpose, template defaults, document versions, time zone and holiday rules. Revalidate live enrollment, contact eligibility and reply state, never infer them from the snapshot. Track requested, excluded by reason, eligible and actually attempted separately.
2. In one DB transaction record approval, immutable envelopes and durable held work; provision public capabilities outside locks using idempotent operations. Incomplete provisioning is visible and unsendable. Abandoned capabilities expire. No external network waits while holding shared database locks. Only an authorized explicit start (now or scheduled and cancellable) can release that batch after revalidation. New recipients require a new batch.
3. Index ready work by state, next eligible time, mailbox and ID. Lease bounded batches using transactional row locks with SKIP LOCKED for the work queue only. Round-robin across mailboxes. Future, paused, unresolved predecessor and exhausted quota rows must not occupy the ready batch. Use an outbox reconciler for lost queue notifications. Workers carry IDs, not message bodies.
4. Check provider capability, configuration revision, sender, signature lifetime, current grants and envelope restrictions. For marketing require fresh edge state and individual authorization immediately before claim. In a short transaction recheck revisions, pause and local blocks; count reserved and used recipients across all mailbox traffic. Serialize competing contact claims across mailboxes for the same workspace and recipient, and reserve campaign capacity below the shared mailbox ceiling by the configured manual reserve. Use explicit UTC quota reset and local sending windows. Do not imply atomicity across SMTP and the preference service: bound check age, discard stale decisions and log the check/submission timestamps. Track separate campaign and shared mailbox quotas. For reply-dependent sends require current Reply-To sync and reconciled backlog per [K6](../product-pl/kampanie.md).
5. Persist submitting before provider I/O. Accepted, permanently rejected, safely retryable pre-submit failure and unknown are distinct. If transport may have accepted or the worker died after claim, mark unknown, quarantine and require audited review. Never promise exactly-once SMTP. Reclaim expired unsubmitted leases only. Stop follow-ups on reply, bounce, opt-out or block; delay from actual predecessor acceptance.
6. Sync by provider cursor and remote identity. Handle UIDVALIDITY changes, replay, auto-replies, delivery failures and mailbox disconnect. S/MIME signs the final MIME including attachments, not a mutable draft. Quarantine files before preview, verify access on every download, sanitize rich HTML, disable remote images by default. Suppress Bcc in visible headers and public logs.
7. Provider adapters expose capabilities, authorize, refresh, test, submit, synchronize and disconnect. Prefer outbound polling initially to keep private routes private. Store scoped encrypted refresh credentials per account. Serialize refresh; revoked/expired consent disables only the affected account. Require two same-provider accounts, disconnect, failure isolation and fixture plus real-account tests per advertised provider.

## Recipient privacy and operations

Use separate opaque capabilities for opt-out, opens and clicks. Public allowlist: random handles, verifier, purpose/locale, expiry, minimal status, event sequence, generation and acknowledgement; no address, contact ID, organization name, SMTP credentials, plain destination or CRM foreign key. Mapping exists only in core. Treat tokens and metadata as pseudonymous, not proof of anonymity. Redact paths, query strings and headers at proxies, application and telemetry. A compromised live edge can observe traffic or falsify answers; an isolated database dump and a compromised running service are different risks.

GET shows confirmation, explicit POST commits before success, repeated requests are idempotent. Core pulls ordered events and acknowledges only after private commit. On gap, rollback, generation change or unavailable edge, stop affected marketing, reconcile both stores and require explicit release. No tracking when disabled; opens and clicks are signals, not proof of human interaction. Keep recipient and control protocols independently versioned.

Host secrets are separate by zone and purpose. Use established libraries, versioned encryption keys, rotation and recovery drills. Encrypted storage and transport, minimal log retention, scoped credentials, reviewed egress and tested offline recovery keys are deployment requirements. No shared credentials with demo or CI.

Installer plan → doctor → render → apply and verify → bootstrap owner → readiness. Explicit operator enablement and application delivery release are separate. Updates pull verified GitHub release manifests, pinned GHCR digests and operator bundle after trust checks. CI builds; hosts initiate updates. No unattended latest tag or automatic destructive downgrade. Validate protocol compatibility, back up both zones, upgrade compatible edge first, then core; if verification fails, stop and recover from the matching bundle. Sending stays paused after restore. Monitor backlog age, stuck leases, uncertain attempts, sync lag, certificate expiry, free space, backup age, transfer status and last successful restore separately.
