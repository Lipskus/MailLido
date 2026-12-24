> Historical plan, superseded by the [active roadmap](roadmap.md). Old visual gates are not active.

# MailLido restart — active roadmap

> [Current visual review: original B + C image boards](design/generator/README.md). Previous HTML studies document coverage only. Visual acceptance is pending.

24 December 2026 · R0 documented · **R1/R2 in progress** · No replacement build approved.

Read the [comparison](restart/assessment.md), [technical decisions](restart/architecture.md) and [screen contract](restart/experience.md) together. The [P0–P8 record](roadmap-p0-p8.md) describes the old checkout. Its completed items are evidence, not credit toward new gates.

Goal: a team can import the right people, send a reviewed message, handle replies and follow through to a sale without losing context or exposing the private workspace. Start with an empty installation. No legacy data migration. Keep the current build runnable and isolated until the replacement is accepted.

The [independent demo](../next/web/README.md) covers 60 routes. The owner approved the generator art as the target, not the browser implementation. See [open differences](../next/web/REVIEW.md). Live integration remains gated. See the [offline work register](restart/offline-status.md) for isolated R3–R8 changes and outstanding checks.

## R0 — Decide what to keep (documented)

Compare both source trees and the approved art. Map every capability to a replacement, deliberate deferral or evidence gap. Record UI and backend failure modes, trust boundaries and stack alternatives. The linked documents are the output. No browser sign-off, performance benchmark or production assurance follows from a source review.

## R1 — Prove the layout system (in review)

Selected: B top navigation and contextual panels with C density and saved views. Use the [approved generator boards](design/generator/README.md) including corrections 16 and 17. Track browser implementation separately in the [review register](../next/web/REVIEW.md).

1. Start an independent next/web workspace with its own lockfile, routes, typed synthetic fixtures, Storybook and GitHub checks. No legacy stylesheet imports, live credentials or outbound mail. Load the approved brand and fonts locally.
2. Build the shell, typography, spacing, focus and action conventions. Implement a directory with record details (02–03), campaign editor with preview (07) and inbox with reply (11, 25–26). Use real interactions: select and return, edit a translation and switch language, attach and recover a draft.
3. Compare these surfaces side by side with P0 at the reference sizes and narrow widths. Try long translated labels, keyboard navigation, zoom and dark mode. Publish the screenshots and differences. If an action clips or moves out of reach, correct the shared pattern before multiplying it.

Exit: design review accepts all three workflows, including responsive behavior. No expansion based solely on a green build.

## R2 — Complete the interactive product before integration

Build the remaining [34-item inventory and additional frames](restart/experience.md) using the same mock API. Work in journey order: sign-in and first run → settings and mailbox repair → CRM and import → campaign creation and review → delivery and exclusions → conversations and sales → agenda and reporting → administration, recovery and public pages. Include all state variants and PL/EN. Make the demo reset independent from an empty installation.

Exit: a reviewer can complete every scripted journey without a backend, including failures and recovery. Commit a manifest mapping each view to fixtures, actions, reference, browser capture, viewport, review outcome and commit. No pending or rejected rows. Freeze approved browser baselines only after review. No live integration until this gate passes.

## R3 — Establish private and public foundations

Create fresh schemas, deployment identities and a versioned API. Validate generated types against R2 fixtures. Implement bootstrap with actionable errors, session security, optional MFA, recovery, grants and audit. Define address identity, restrictions and delivery records before importing contacts. Stand up isolated public preferences and a private pull consumer on separate networks.

Exit: run permission and object-scope tests, prove public isolation from CRM, check logs for fixture secrets, replay duplicate and out-of-order events and simulate loss of the public store. Marketing stays paused until reconciliation. Test both installation layouts.

## R4 — Replace CRM fixtures

Deliver people, addresses, companies, affiliations, fields, tags, manual groups, segments, language, imports, export and merge preview. Resolve ownership and activity visibility across linked records. Preserve the selected list when drilling into a person.

Exit: interrupt and resume a mixed CSV/XLSX import, repair invalid rows, merge two people with a blocked address, verify exclusions and envelope history, then compare scoped export with the visible selection. Repeat under a restricted role. Publish sizes, elapsed time and memory for a representative dataset.

## R5 — Make individual mail dependable

Deliver SMTP/IMAP test before save and retest, explicit activation, signatures and signing, synchronization, plain composer, drafts, attachments, reply/forward, archive, trash, restore and reminders. Integrate Today using actual tasks and sync state. Keep bulk sending out of this path.

Exit: inspect captured MIME in a local sink, including Bcc privacy and absence of automatic tracking and unsubscribe in individual mail. Exercise a failed inbound test after outbound success, revoked access, duplicate sync, quarantined files, restart mid-send and a reply from a second mailbox. An unknown outcome requires review.

## R6 — Integrate campaigns and recipient controls

Implement versioned templates, localized steps and signatures, audience snapshots, preview, approval, schedule, capacity and delivery ledger. Enforce policy server-side. Connect public opt-out, bounce handling, optional tracking and reply stops. Show the exact reason for each excluded or deferred recipient.

Exit: test stale approval, overlapping schedules, daylight-saving changes, many deferred recipients ahead of ready work, simultaneous workers, broker loss, edge outage and an opt-out before dispatch. Reconcile the ledger against captured messages. No automatic replay of an uncertain SMTP result. Prove tracking off with actual rendered mail.

## R7 — Operate a controlled pilot

Finish pipeline, agenda, reminders, dashboards, reporting and administrative controls. Ship the installer for WSL, one host and split hosts, VPN/private access, Cloudflare, custom TLS and ACME HTTP/DNS. Exercise encrypted backup, offsite verification, independent restore, release verification and rollback. Keep privileged changes outside the web process.

Exit: trace report totals to permitted events. Rehearse upgrade failure and restore on clean hosts with sending paused. Record exact build, topology, recovery times and data loss window. A sandbox rehearsal does not close a live DNS, provider or target-host check. Pilot with controlled addresses only after operator approval.

## R8 — Resolve remaining Sekaro parity

Deliver DE/RU interface coverage. Qualify Gmail and Microsoft separately with two accounts, consent, revocation and resynchronization. Review calendar invitations, automation and integration scopes, experiments and remote storage adapters individually. Each requires a testable outcome or an explicitly accepted deferral with owner and impact. No unsupported option appears as working in the UI.

Exit: revisit every comparison row against the pilot. Publish a tested support matrix and a dated list of exclusions. Unresolved core gaps, untested advertised providers or missing translations block replacement.

## R9 — Release decision

Run a fresh install without demo data and a separate demo walkthrough. Recheck every affected view against the approved manifest. Confirm real provider delivery and replies, certificate renewal, isolation, restore, signed release provenance, upgrade and rollback on supported topologies. Publish operator instructions, known limits and reproducible evidence tied to the release candidate.

Exit: product owner accepts the flows and differences; operator accepts recovery and security evidence. No unresolved data exposure, duplicate sending, lost suppression, inaccessible primary action or unrecoverable upgrade. Keep the previous checkout and backups available; retirement is a separate decision.

## How work is accepted

- Each change names its stage, affected screens, owner, commands, results and remaining risks. A stage progresses from planned to in review to accepted only with linked evidence. Blocked checks name the missing environment; skipped is not passed.
- From R1, GitHub runs type checks, component tests, keyboard and browser journeys, visual comparisons and accessibility checks. From R3, add schema drift, permission, PostgreSQL, worker and isolation tests. Keep existing baseline checks. Publish failure traces and image diffs without personal data. Changes to shared components rerun all consumers.
- Replace fixtures one journey at a time behind the same contract. Repeat the browser journey with real services and compare to the same approved baseline. Never silently fall back to fixtures. Roll back by returning to the last accepted build, not by rewriting screenshots.
- Estimate later stages after measuring R1 and R2. Do not count generated screens, test totals or elapsed time as product acceptance.
