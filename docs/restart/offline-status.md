> Historical design evidence. The [current workflow proposal](../product-pl/README.md) takes precedence for future screens.

# Offline work register · 24 December 2026

Owner: MailLido engineering. No deployment or sign-off. The browser workspace is a session-scoped demo; its messages and files never go to an SMTP server or the private API.

| Gate | Reviewable work | Still open |
|---|---|---|
| R1 | 02–03, 07, 11, 25–26. Inline campaign and signature formatting with literal HTML preview; independent reply and forwarding drafts. Review side by side or overlay. | Typography, density, inbox columns and controls differ. Review desktop, mobile keyboard and zoom. |
| R2 | 60 routes. Chromium dimensions and captures, reference mapping, revision and disposition in manifest.json. | See [register](../../next/web/REVIEW.md). No approved baselines. Finish localized content, interaction variants and role journeys. |
| R3 | Test-only Django URL configuration and [v2 contract](../api/directory.yaml); generated client types, session/permission and replay tests. Existing public service tested independently. | Production schema, identities, audit, new public/private integration and recovery are not accepted. |
| R4 | Private person, addresses, explicit primary, scoped page/export, merge preview and commit in test settings. | Connect only after UI review. Finish role journeys, field visibility semantics and durable client checkpoints for live import. |
| R5 | Browser drafts and folder recovery; backend individual MIME privacy checks. | Reconcile demo with persisted drafts, attachment bytes/quarantine, IMAP and unknown-outcome recovery. |
| R6 | Due-work selection, deferred backlog and broker failure tests in the existing worker. | Measure query cost under sustained volume, stress competing workers and reconcile captured delivery. |
| R7 | Screen 15 daily drill-down and filtered CSV use common synthetic rows. Separately, v1 reports group by UTC attempt date, filter by permitted campaign and preserve unknown tracking. | Demo leads are synthetic. Pipeline is workspace-wide, not campaign-filtered. No live event integration. Pilot, signed upgrade, rollback and independent restore on clean hosts pending. |
| R8 | Main navigation, browser and route search titles in PL/EN/DE/RU; campaign language independent. [Provider matrix](../provider-matrix.md). | Translate forms and messages. OAuth screens simulate consent only. Provider pairs, revocation, invitations, storage, integrations and experiments remain open. |

## Reproduce

From next/web run npm ci, npx playwright install chromium, npm run build, npm test and node review.mjs. Open evidence/index.html. The prototype workflow publishes prototype-browser-review with the tested SHA in evidence/manifest.json. The overlay compares the browser with the original quadrant at equal width, not a rescaled full scroll. Artwork may contain generated text; review actual content separately.

From backend run uv run pytest and uv run ruff check .; Foundation checks also runs PostgreSQL, schema drift checks and sandbox packaging tests. For the initial isolated changes see [foundation](https://github.com/Lipskus/MailLido/actions/runs/51652012801) and [prototype](https://github.com/Lipskus/MailLido/actions/runs/51652012738) at dff8333. See the checks attached to each later revision for its own results.

## Import and layout follow-up

The browser recognizes the v2 language codes through the generated Create type and allows invalid mapped names and language codes to be repaired. The four default campaign steps have a regression test for visible footer actions at 1672 × 941, including hit testing. This does not certify arbitrary content sizes.

The isolated POST /api/v2/people/import/ accepts 1–50 mapped rows, not spreadsheet binaries. Keep a UUID per source row across retries. A response lists saved, invalid or conflict in request order. Resend invalid rows after correction. Retrying a saved key with changed fields produces a conflict; do not generate a fresh UUID on timeout. Keys are per actor; changing them can create duplicate people. A revoked member cannot continue. This protocol is tested separately from browser file parsing.

The tests-backend CI artifact contains directory.json for 500 synthetic records, ten batches, ten list reads and ten matching export reads. Peak RSS refers to the entire Linux pytest process, including preceding tests. Times are observations, not production throughput or service targets.

Screen 40 now previews two actual fixture records, remembers the selected primary address and retains notes and company associations. The demo excludes a merged person from campaign preparation if any source was stopped or blocked. The v2 test contract retains restrictions per identity; its behavior must be reconciled with the product policy before connecting dispatch. No provider, host or live account is involved in verification screens 43 and 55.

## Mailbox and scheduler follow-up

Views 16–18 now keep separate account settings and temporary edits. The demo simulates authentication without network calls and retains a boolean credential indicator, never the entered password. On an empty workspace both protocols start untested. Sender signatures support per-language formatting and fallback, not certificate enrollment or encrypted mail.

Under directory.settings, POST /api/v2/mailboxes/{id}/activation/ requires active and configuration_version. Only an authorized administrator with send access may enable a mailbox. Both saved tests for this revision must have passed within 24 hours. Successful tests alone do not enable a paused mailbox. An unsuccessful retest disables it. The existing v1 interface retains automatic activation after two recent tests. Both paths use the same mailbox model; never expose both as interchangeable controls in a deployment.

Dispatch now filters eligible windows, revisions, daily quotas and follow-up cutoffs in the database, then ranks by mailbox and age. The minute-based rotation covers a stable set of 102 eligible mailboxes with a 100-message cap in the regression fixture. Only the worker makes the final locked delivery decision. Query work still depends on backlog and number of distinct mailboxes.

## CRM follow-up

Views 02, 06, 30, 31, 40 and 41 now share company links, primary role selection, manual lists and dynamic filters. The country field is independent from language. Groups of rules are ORed, conditions within a group are ANDed. Campaign exclusions apply after selection. The browser remains an independent demo.

The private v2 contract accepts typed custom values, tags and country on person creation. PUT affiliations with the current revision, stable operation key and full company list. Conflicting roles now stop both merge preview and commit. Private audiences support create/list and scope both list and export through the audience query parameter. They are separate from v1 segments. See the later sections on revisioned definitions and conflict handling. Live binding remains gated.

## Recipient language and public listener

The private preparation and preview paths now resolve one language for the entire sequence. A missing step requires an explicit fallback covering every step. The localized link label and public confirmation use that same locale. Supported preference translations: pl, en, de, ru, tr, lt, lv, it, fr, es, uk, nl, cs, sk, pt. This is separate from application UI translation. Upgrade the public listener first: older listeners reject provisioning beyond pl/en. Existing stored links retain their original locale.

The public service renders its own server-side HTML and inline vector mark, without a CRM bundle. The prototype workflow runs tests/render_preferences.py using the public-service lockfile and loads those synthetic responses with original headers in Chromium. See evidence/public for 320 and 1672 px captures in PL, EN, DE and RU. Rendering checks cover all 15 languages. Public service tests exercise real GET and POST handlers, repeated confirmation and one-click behavior. No live DNS or mailbox provider is involved.

## Today and agenda

The browser demo anchors Today at 2025-01-21. Empty workspaces use the local date and actual owner. The briefing counts unread inbox threads, open tasks due that day and active campaigns using the list rules. Calendar navigation persists the selected date into the creation form. Contact and thread tasks carry a person reference. Completion changes the plan and day counters; reminders are labels in this prototype, not background notifications.

## Custom fields and merge decisions

The independent browser stores contact values by stable field index; renaming a definition preserves the values. A used type cannot be changed and an in-use option cannot be removed. Hidden fields retain data and participate in conflict resolution. Date and URL checks are browser-only refinements, not new private server kinds.

The private v2 merge endpoint accepts an optional custom_choices map of field key to source or target. Both preview and commit require the exact set of conflicting keys. Unilateral values are preserved. No arbitrary replacement values are accepted. Conflict resolution for affiliation roles and the browser-to-API adapter are still outstanding.

The private v2 fields collection shares the single-workspace definition registry with v1. Only active v2 people are counted for v2 administrators. Other members do not receive counts. POST creates a definition. PATCH requires key, label, kind, current revision and the full option set for choices; existing options and type are immutable. PUT /api/v2/people/{id}/custom/ replaces the complete custom map using the current person revision and a UUID operation key. Send an empty map to clear values. The client must preserve hidden values. A stale revision or changed replay returns 409. Definition visibility is a browser preference only.

## Template revisions

The prototype stores per-language template entries and immutable revisions within the current session. A revision has a subject, plain body, optional editor document and date. Applying it replaces one language and step after confirmation and clears approval. Shared folders are samples. No claim is made about durable server-side version storage or concurrent collaborative editing.

## Public failure recovery

Invalid links use the first browser locale without exposing a stored preference. A database error returns 503 with a read-only retry (GET) to check durable state before another confirmation. The decision and outgoing event roll back together when event creation fails. The browser test matrix includes confirm, saved, already saved, invalid and unavailable in all 15 languages at phone and desktop widths.

## Thread recovery and removal

Views 01/03/11/12/25/37/60 now select the right conversation folder and task contact. Thread task inputs are scoped to a conversation. Trash starts with no selection. Restoring preserves the reply draft. Confirming removal clears the selected local reply, forward, attachment metadata, thread history, task draft and flags. Already sent copies, saved tasks, CRM records and recipient restrictions remain separate. This does not erase provider mail, enforce a retention period or delete sample source code. Empty workspaces no longer show demo alerts.

## Audience lifecycle

Use PUT /api/v2/audiences/{identifier}/ with the full name, revision, members and rules; send an empty array for the unused source. DELETE takes the current revision in the query string. Both are owner-scoped, including for workspace admins. Merging a person updates affected manual memberships and advances their revision. A stale write returns 409. Deleting a group never deletes its contacts. Browser campaign drafts follow renamed groups; removal detaches that source and invalidates approval.
