# Implementation roadmap

> Historical baseline. Use the [restart roadmap](roadmap.md) and [target architecture](restart/architecture.md) for new work. Existing tests and safety obligations remain in force.

Baseline: 2026-12-24.

**Product acceptance reopened:** The approved P0 designs remain the target. See the [34-screen audit and rebuild plan](verification/rebuild-audit.md) for missing workflows and visual acceptance gates.

**Cross-module UI pass:** [Browser comparisons 01–34](verification/rebuild-audit.md#cross-module-rebuild--browser-review). Use the remaining workflow gaps and actual screen differences as exit criteria; this pass does not certify visual parity.

**Engineering state:** P2–P7 application workflows and P8 host tooling are implemented with the verification boundaries below. The [implementation audit](verification/roadmap-closeout.md) records the remaining release gates and supersedes stale feature-gap lists in historical checkpoints. Live-provider, two-host ingress, public-CA and first-release trust acceptance remain open; this is not a production release.

The target is the first production release of MailLido, not an in-place Sekaro upgrade. Milestones are dependency-based rather than calendar promises.

## Sequence

P0 → P1 → P2 → P3 → P4 → P5 → P6 → P7 → P8.

P2 includes restricted public unsubscribe infrastructure before real campaign sending in P4. Controlled test recipients may be used for integration checks. P0 supplies design artifacts and specifications; application development starts in P1.

## P0 — Product and interface specification

Dependencies: accepted stack and product direction.

- [x] Convert the approved visual direction into MailLido screen specifications for Today, Contacts, Campaigns, Conversations, Sales, Reports and Settings.
- [x] Produce production logo assets: light/dark lockups, standalone icon, SVG and favicon.
- [x] Define navigation, table density, typography, spacing, drawers and responsive behavior.
- [x] Specify mailbox setup/testing, multilingual campaign preview, archive/trash/restore and empty/error/loading states.
- [x] Specify initial roles and access scenarios for P1 enforcement.

**Exit gate:** a reviewable screen set covers every core workflow, including long labels and narrow layouts; the user-facing terminology is consistent. A generated logo concept alone is not a production asset package.

**Evidence:** [34 PNG concepts and design contracts](design/README.md), [brand masters](../assets/brand/README.md), [review and verification](design/review.md). These checklist items record delivered specifications/assets, not implemented application behavior. Product owner accepted the designs, with amendments in [messaging policy](messaging-policy.md), [security boundaries](security-boundaries.md) and [release/update design](releases-and-updates.md). Interactive implementation verification is still pending.

## P1 — Repository, application foundation and CI

Dependencies: P0 component and navigation direction.

- [x] Create frontend/, backend/, deploy/ and test structure with pinned supported dependencies and lockfiles.
- [x] Bootstrap React/Vite, Django/DRF, private PostgreSQL, Celery and Redis; create an isolated public-service package with its own PostgreSQL/configuration/build context.
- [x] Add separate core/public Compose projects, explicit lower-isolation single-host and recommended two-host configuration contracts, development mail sink and isolated test configuration; no shared private/public credentials or data volumes.
- [x] Implement application authentication, CSRF/session configuration, organization context and object-level permissions.
- [x] Implement application shell, themes, translation infrastructure, shared components and API error handling.
- [x] Add OpenAPI schema, health checks, structured redacted logs and CI checks/builds for both images; define release manifest/provenance trust policy without production credentials.
- [x] Document local setup and the initial role/permission matrix; define the versioned installer configuration and profile renderer with independent topology, ingress and TLS choices.

**Exit gate:** a fresh checkout starts from documented steps; an authenticated user reaches the shell; unauthorized requests fail; worker smoke job succeeds; CI passes. Test runs cannot send to arbitrary real recipients.

### P1.1 — First implementation slice

- [x] Add independently locked core/public Python packages and a locked React/TypeScript/Vite frontend.
- [x] Implement session login/logout, login CSRF, workspace membership and Owner/Admin settings authorization; revoke workspace access on the next request.
- [x] Implement login, navigation shell, light/dark theme and an editable workspace name; mark unimplemented modules explicitly.
- [x] Add separate development Compose projects, non-root application Dockerfiles, liveness/database readiness and a side-effect-free Celery task.
- [x] Add backend authorization/boundary tests and a browser workflow test; add CI jobs for PostgreSQL, frontend and image builds.

Evidence and limitations: [P1 foundation verification](verification/p1-foundation.md). Checked items describe delivered foundation code; remote CI evidence is linked in the verification record.

### P1.2 — Identity and executable CI coverage

- [x] Add mandatory administrator TOTP enrollment/challenge, encrypted seeds, replay checks, recovery codes and throttling.
- [x] Add private session listing/revocation, audited membership edits, guarded ownership transfer and one-use invitations.
- [x] Extend browser tests through MFA enrollment and add a container-runtime job covering PostgreSQL, Redis task execution and cross-network denial.
- [x] Verify identity slice CI: [run 51476017757](https://github.com/Lipskus/MailLido/actions/runs/51476017757), all four jobs passed.

### P1 final acceptance

- [x] Add mailbox grant boundaries, PL/EN UI infrastructure, shared components and mobile navigation.
- [x] Add auth OpenAPI contracts, generated TypeScript snapshots, runtime session validation and safe exception/worker log formatting.
- [x] Add a strict versioned installer planner/role renderer, release manifest schema and disabled-by-default provenance trust policy.
- [x] Pin development base images by digest and record dependency license metadata.
- [x] Verify the expanded [GitHub CI run 51478782550](https://github.com/Lipskus/MailLido/actions/runs/51478782550): 25 PostgreSQL core tests, 6 public tests, 6 installer tests, 2 browser tests and the container runtime scenario passed.

Scope clarification: P1 supplies development Compose projects plus single-/two-host configuration contracts. Actual deployment across two hosts, VPN/Cloudflare/IPv6 reachability, certificate operations, signed release enforcement and distribution-ready license/source bundles remain mandatory P8 acceptance gates. A renderer is not an installer and a single-host Docker isolation test is not a two-host security test.

Certificate sequence: P1 defines configuration/secret boundaries; P2 supplies the restricted public control transport; P8 implements the private-panel certificate screen and constrained executor, HTTP-01, Cloudflare DNS-01 TXT lifecycle, automatic renewal and recovery. No certificate/provider changes are made by this foundation.

## P2 — Mailboxes and public recipient controls

Dependencies: P1.

- [x] Implement SMTP/IMAP adapters, credential storage, capability reporting and provider/authentication matrix.
- [x] Build mailbox wizard with separate inbound/outbound checks, explicit test-message action and retest after saving.
- [x] Persist last-test timestamps, sync status and meaningful failure reasons.
- [x] Implement the isolated public service/database with opaque handles only; private outbound authenticated provisioning/pull/check, durable opt-out and idempotent reconciliation.
- [x] Implement health checks for public reachability; distinguish optional tracking readiness from unsubscribe readiness.
- [x] Test invalid credentials, certificate failures, timeouts, expired tokens and recovery; verify public-store data allowlist, core-offline opt-out, failed public checks, cursor mismatch and restore reconciliation.
- [ ] Confirm an initial real-provider authentication path without exposing secrets in logs.

**Exit gate:** saved but untested mailboxes never appear ready. Test messages reach only designated accounts. Unsubscribe survives worker delay/restart and prevents a subsequent send. The public zone has no private-data route/credential; public failures block marketing but do not prevent genuine ordinary correspondence.

### P2 progress

Mailbox connection testing and the durable public opt-out/control protocol are implemented. [Evidence, limits and remaining gates](verification/p2-mailboxes-and-recipient-controls.md). P2 remains open; work continues through subsequent offline-capable milestones while designated provider/deployment acceptance is pending.

## P3 — Contacts, audience and languages

Dependencies: P1; integrates with P2 suppression.

- [x] Implement contacts, companies, groups/tags, validated custom fields and standardized language.
- [x] Add CSV import preview, mapping, duplicate policy, row-level errors, resumable processing and export.
- [x] Add contact detail/history, search, server-side filters and bulk actions.
- [x] Implement localized sender identities/signatures and footer variants.
- [x] Define suppression-aware import, contact deletion and retention behavior.

**Exit gate:** repeat imports follow the documented duplicate policy, invalid rows are explained, suppressed addresses stay suppressed after re-import, and language segmentation works.

### P3 progress

The contacts API, import/export and first working UI are implemented. [Evidence and remaining work](verification/p3-contacts.md). Durable chunked import resume/cancel is covered in the current continuation; live release acceptance remains separate.

## P4 — Campaigns and reliable sending

Dependencies: P2 + P3.

- [x] Build audience selection, Tiptap composition, personalization and HTML/plain-text rendering.
- [x] Implement fixed/per-contact language modes, explicit fallback rules and full-message previews.
- [x] Add sequence steps, sending windows, time zones, mailbox limits and preflight validation.
- [x] Implement durable send intents/outbox, atomic claims, attempt ledger, recovery and rate limiting.
- [x] Add test sends, start/pause/resume/cancel and clear recipient-level status.
- [x] Handle known transient/permanent failures and unknown SMTP outcomes separately.
- [x] Add stop conditions for replies, opt-outs, bounces and disabled mailboxes.
- [x] Snapshot approved content and recipient-language resolution.

**Exit gate:** a small controlled campaign sends correct localized content within limits. Duplicate task delivery, worker crashes and Redis restart do not trigger blind duplicate sends. Missing required translations or unavailable unsubscribe service block launch.

### P4 progress

Campaign drafting/composition, snapshot preparation, durable attempts and conservative SMTP outcomes are implemented. [Evidence and remaining gates](verification/p4-sending-foundation.md). Sequence editing, a scoped outbox and interrupted-worker recovery are implemented. Real-provider/release and remaining acceptance gates keep P4 open.

## P5 — Conversations and daily work

Dependencies: P2 + P4.

- [x] Implement incremental IMAP sync, MIME parsing, threading, attachment controls and HTML sanitization.
- [x] Add shared inbox views, assignment, read/unread, plain correspondence/new-message/reply composer and conflict handling; persist purpose and scope-aware preferences, with no automatic unsubscribe/tracking in non-marketing correspondence.
- [x] Implement archive, restore, trash and confirmed permanent deletion with explicit remote-mailbox semantics.
- [x] Stop pending follow-ups on matching replies; distinguish out-of-office messages.
- [x] Build Today with due tasks, unanswered conversations and mailbox/campaign issues.

**Exit gate:** contact → campaign → reply → assigned conversation works end to end. Sync replays do not duplicate messages. Archive/restore behaves predictably and does not silently delete remote mail. Matching replies cancel eligible follow-ups before submission.

### P5 progress

Inbox synchronization, plain correspondence, local archive/deletion and inbound sequence stop conditions are implemented. [Evidence and remaining work](verification/p5-conversations.md).

## P6 — Sales and basic rules

Dependencies: P3 + P5.

- [x] Implement opportunities, stages, owner, value/currency, expected close date and won/lost outcomes.
- [x] Add tasks, persistent in-app reminders and activity history linked to contact and conversation.
- [x] Convert an interested reply into an opportunity without copying contact data.
- [x] Add explicit basic rules for follow-up tasks and campaign stop behavior; expose their effects in history.
- [x] Verify permissions for ownership changes and bulk operations.

**Exit gate:** a team member can take an opportunity from reply to won/lost with an auditable history. Repeated events do not create duplicate deals/tasks unintentionally.

### P6 progress

Opportunities, tasks, explicit follow-up task creation, activity history and Today are implemented. [Evidence and remaining UI/acceptance gaps](verification/p6-sales-and-p7-reports.md).

## P7 — Reports and optional tracking

Dependencies: P4 + P5 + P6; public infrastructure from P2.

- [x] Implement event-based campaign/mailbox reports and sales pipeline summaries.
- [x] Define denominators and time windows for every metric.
- [x] Add optional click/open tracking, capsule-bound HTTPS redirects with destinations kept out of public storage, and health status.
- [x] Distinguish accepted, delivered-with-evidence, bounced, replied and unsubscribed.
- [x] Label open/click data as approximate; expose tracking-disabled state rather than misleading zeroes.
- [x] Add report filters and export.

**Exit gate:** fixture event histories reproduce report totals; duplicate events do not inflate counts; no tracking resources are inserted when tracking is disabled.

### P7 progress

Event-based submission/reply/bounce reports, current pipeline summaries, date/mailbox filters and permission-gated CSV export are implemented. Tracking is off by default; marketing-only opt-in, opaque public capabilities and approximate metrics are implemented. [Metric definitions and remaining gates](verification/p6-sales-and-p7-reports.md).

## P8 — Deployment, recovery and first production release

Dependencies: P0–P7 exit gates.

- [x] Implement single-/two-host role packaging, inspect/wizard/plan/render/apply/doctor, drift detection/resume, stable-release discovery and verified host update planning/application. Draft distribution workflow is implemented; actual published artifact verification remains open.
- [x] Implement and fixture-test private/public ingress profiles: LAN/VPN/NetBird, Cloudflare Tunnel + Access, proxied HTTPS and existing Nginx/aaPanel; verify Compose bind boundaries and authenticated control traffic. Actual external IPv4/IPv6 exposure remains an unchecked deployment gate.
- [x] Implement private-panel certificate management with a constrained executor, Let's Encrypt HTTP-01 and Cloudflare API DNS-01 (including scoped tokens and crash-safe TXT cleanup), supplied PEM/internal-CA/Origin-CA profiles, expiry monitoring and validated certificate replacement; preserve existing services and management access. Live public-CA/DNS issuance remains an unchecked gate.
- [x] Provide guided first-run configuration and a preflight that checks mailboxes and public URLs independently.
- [x] Implement consistent database/attachment/configuration backup and documented key recovery.
- [x] Test disposable-container encrypted restore, migration failure/resume, interrupted configuration recovery, protocol compatibility and opt-out reconciliation; restored sending stays paused.
- [ ] Repeat restore/update acceptance on the designated clean core/public hosts.
- [x] Add retention configuration, storage limits and job/mailbox health diagnostics.
- [x] Map acceptance requirements to executable suites and add automated accessibility/layout evidence for all eight modules; see [offline acceptance](verification/offline-acceptance.md).
- [ ] Complete human accessibility/P0 visual review and real-provider interoperability acceptance.
- [ ] Publish a release with honest feature scope, known limitations and recovery instructions.

**Exit gate:** a clean host can install, complete a controlled campaign/reply/sales workflow, back up, restore and update using documented procedures. No critical acceptance failure remains. Release version is assigned when those gates pass; the planning baseline is not version 1.0.

### P8 progress

Production role bundles, host maintenance/recovery tooling and a draft-only release workflow are implemented for verification. [Current boundaries and remaining acceptance gates](verification/p8-installation-progress.md).

## Post-release queue

The items below are explicitly deferred and require prioritization, not automatic inclusion in the first release:

1. Optional S3-compatible attachment storage and remote S3/SFTP backup destinations.
2. Dedicated Microsoft Graph and Gmail API adapters; broaden OAuth/provider support.
3. POP support where still needed, with documented limitations versus IMAP.
4. S/MIME interoperability using established libraries and a defined certificate-management workflow.
5. More advanced reporting, webhooks and rules based on observed team needs.
6. Optional AI assistance only with explicit data boundaries and an application that remains usable without it.

## Progress recording

For each milestone, record the implementation commit/PR, completed checklist items, acceptance evidence and remaining defects in this file. Keep unfinished items unchecked. Passing unit tests alone does not close an integration or deployment gate.

See [certificate-management.md](certificate-management.md) for the required panel/CLI split and ACME acceptance gates.

**Next action:** perform final human assistive-technology/native-zoom/product review and obtain designated provider/deployment resources for the remaining release gates. Offline continuation CI and representative screenshot review passed; see the evidence below. Real-provider acceptance requires designated test accounts; production deployment and real-recipient campaigns are not authorized by this roadmap.

### Continued implementation after P1

P2–P8 implementation has continued in the same work stream. Latest local additions cover campaign sequence editing, the scoped outbox, global delivery pause/review, interrupted-worker recovery without blind retries, and private-panel certificate management. The executor uses mTLS, fixed enrolled targets, crash-safe owned TXT cleanup, HTTP challenge ownership and staged leaf installation with rollback. Unit/integration tests cover secret redaction, role/recent-auth enforcement and rejection of certificate API clients without mTLS. Live CA/provider and final release gates remain unchecked until actual evidence exists.

Implementation checklist marks above refer to code and fixture verification, not completion of the milestone exit gates. [CI 51498925387](https://github.com/Lipskus/MailLido/actions/runs/51498925387) passed all seven jobs for recipient restrictions, message purpose, storage policy and draft editing. Subsequent first-run guidance and task editing are recorded in the next verification commit. Remaining live-provider, network and release gates stay open.

### Recipient-group continuation

Private Do/To, DW/Cc and UDW/Bcc composition, Reply all and explicit text-only forwarding are implemented with immutable envelope snapshots, per-recipient restrictions and weighted mailbox limits. [Behavior and verification](verification/p5-recipient-groups.md). Full outbound attachments and remaining release acceptance are still open; this does not close P5/P8 production gates.

### Linked task creation continuation

- Conversation and sales details open a source-aware task form. Explicit detachment and a source loading/error gate prevent accidental silent changes to the task link.
- Conversation assignment uses mailbox-eligible members; server-side mailbox/send permission checks remain authoritative.
- GitHub browser coverage verifies persisted conversation/contact/opportunity links, editing and completion. Existing backend tests exercise access denial and idempotent creation.
- Recipient groups checkpoint `0d8334d` passed all seven jobs in [CI 51545450377](https://github.com/Lipskus/MailLido/actions/runs/51545450377), including real Chromium, PostgreSQL, recipient isolation and production packaging.

### Recipient lifecycle and integrated CRM verification

- Contact archive/trash and recipient block/clear now stop pending messages across every envelope role; restoration never revives an old intent. Matched delivery failures also stop other groups containing that recipient.
- Added the synthetic campaign → reply → assigned conversation → task → won opportunity scenario, including IMAP replay, follow-up cancellation, report totals and revoked mailbox access.
- Corrected the task owner selector after the first linked-task browser run exposed a remount during asynchronous loading. Final CI evidence is recorded separately when completed.
- Outbound file uploads/full attachment forwarding, proactive reminders, optional tracking and live deployment/provider acceptance remain unfinished. No production release is declared.

[Continuation evidence, 2026-12-24](verification/continuation-2026-12-24.md): all seven jobs passed for the integrated CRM and recipient lifecycle checkpoint (`747c24d`). Follow-up commits retain the same exact-revision CI requirement. Outbound attachments, proactive reminders, optional tracking and live release acceptance remain open.

### Outbound files, reminders and tracking implementation

Outbound draft files now transfer atomically through the queue to conversation history, with scoped explicit forwarding, bounded MIME and shared storage quotas. Persistent in-app reminders support acknowledgement and snooze. Marketing campaigns support explicit optional open/click tracking with no destination URLs or keys stored on the public service. [Architecture, limits and verification gates](verification/files-reminders-tracking.md). These additions supersede the earlier checkpoint's unimplemented-feature list; final acceptance requires the current GitHub CI result, while real-provider and production release gates remain open.

The three-block implementation checkpoint `55fed76` passed all seven jobs in [CI 51553681486](https://github.com/Lipskus/MailLido/actions/runs/51553681486). Outbound attachments, persistent in-app reminders and optional marketing tracking are implemented and regression-tested; remaining production acceptance gates are unchanged.

### Roadmap closeout continuation

Implemented durable CSV resume/cancel, saved-campaign test sends, separate public HTTPS diagnostics, accurate tracking readiness, stable-release checks and verified update preflight. Added assignment/bulk/DST/broker-restart and module-wide browser checks. [Audit, evidence scope and required external inputs](verification/roadmap-closeout.md); [mail authentication matrix](provider-matrix.md). Final acceptance of this continuation requires its GitHub run.

### Offline acceptance continuation

Automated accessibility scans and PL/EN light/dark screenshot coverage, keyboard focus corrections, exact-role release manifest assembly and a committed-files-only operator archive are implemented. [Evidence index, scope and remaining manual checks](verification/offline-acceptance.md). Automated scans do not replace assistive-technology or final P0 visual acceptance.

The offline acceptance continuation passed all seven jobs in [CI 51562867409](https://github.com/Lipskus/MailLido/actions/runs/51562867409), tested source `c31391d`. Accessibility/keyboard, 25-row contact pagination, initial delivery-status consistency and committed-only operator packaging are covered. The [durable evidence](verification/offline-acceptance.md#final-recorded-result) distinguishes completed checks from remaining live/manual gates.

### First-install feedback

First-owner creation now displays password requirements, offers up to three hidden-input attempts and handles validation/cancellation/database errors without a traceback or partial account. MFA enrollment is optional for every role by the product owner's decision; existing enabled MFA remains enforced. Account security and first-run guidance reflect this policy, with backend role/recovery and browser opt-in/cancellation regression tests. This policy supersedes the historical P1 mandatory-admin-MFA requirement.

The first-install fixes passed all seven jobs in [CI 51566276211](https://github.com/Lipskus/MailLido/actions/runs/51566276211), tested source `a01822f`. Browser coverage confirms password-only login and reauthentication before enrollment, optional setup/cancellation, and enforced verification after enrollment. Backend coverage includes every role, recovery and clean bootstrap failures. No database migration is required; existing MFA devices and user data are retained. Live deployment and manual acceptance gates remain unchanged.

### Product acceptance reopened after first WSL use

The current build is a development preview, not a final product release. Passing CI verifies covered behavior; it does not establish first-run usability or fidelity to approved P0 designs. First user feedback reports an unusable Settings screen and overly sparse initial screens.

- Fix the expired-reauthentication Settings loop: distinguish a step-up authentication requirement from revoked access, retain the current screen and drafts, and reload invitations after successful reauthentication. Preserve server-side protection. Add backend expiration and browser denied-request regression coverage.
- Pending product work: compare implemented screens with approved P0 designs; make the empty workspace actionable with mailbox/contact/campaign onboarding and clear next steps; organize Settings into navigable account, workspace and infrastructure sections instead of a long technical form; review loading, empty, unavailable and error states for every module.
- Do not fill real installations with fabricated contacts, conversations or statistics to disguise empty states. Any future demonstration dataset must be explicit and separate.
- Final acceptance requires user review of these first-run flows as well as the existing live/manual gates. This feedback reopens product polish; previous automated completion checkpoints remain test evidence only.


### P0 interface implementation and explicit first-run demo

The Settings remount loop is fixed and the product-polish implementation is recorded in [product interface acceptance](verification/product-polish.md). This continuation organizes every existing module around the accepted P0 layout direction, adds first-run actions, opt-in inert demo records, responsive section navigation, native detail drawers, a sales board, campaign wizard/status tabs and separated reports/settings. It adds a dedicated empty-installation/demo GitHub browser job in addition to the existing full workflow. Database migrations are required when updating.

Earlier pending product-polish bullets are superseded by that implementation/evidence record. Final user, assistive-technology and live deployment/provider acceptance remain open; no production release is declared by an automated test result.

The interface implementation passed all eight jobs in [CI 51575021296](https://github.com/Lipskus/MailLido/actions/runs/51575021296), tested source `dbc6a5d`. This includes 169 backend tests, four Chromium scenarios and 43 successful accessibility scans. [Evidence and remaining live/manual gates](verification/product-polish.md).


### Cross-module rebuild — b65768c

[34 reference pairs, verification scope, remaining work and WSL update](verification/rebuild-audit.md) · [CI for application source](https://github.com/Lipskus/MailLido/actions/runs/51592985121). Includes full contact and deal records, import repair, delivery events, first-run diagnostics, mailbox signing and off-site archive transfer. Apply migrations before restarting workers. Browser coverage is not visual or production sign-off.

### Contact groups, recipient history and visual QA

Manual membership, scope-specific exclusion rows, campaign filters, dedicated recipient history, earliest time estimate, .ics meeting export, scheduled encrypted snapshots and four additional error states are implemented. Apply contacts 0009 before starting the new application. See the [current visual and functional audit](verification/rebuild-audit.md). Browser evidence now measures all 34 original references. External provider acceptance and visual parity remain open.
