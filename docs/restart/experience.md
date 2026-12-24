> Historical design evidence. The [current workflow proposal](../product-pl/README.md) takes precedence for future screens.

# Experience contract and prototype acceptance

> [Current visual review: original B + C image boards](../design/generator/README.md). Previous HTML studies document coverage only. Generator artwork approved; browser acceptance is pending.

[Roadmap](../roadmap.md) · [P0 gallery](../design/README.md) · [Detailed route inventory](../design/screens.md) · [Role matrix](../design/roles.md)

The approved emerald and graphite direction and MailLido mark survive the restart. The old implementation is not the visual baseline. The first deliverable is a coherent product on fixtures, not a dashboard plus links to placeholders. No backend integration until the complete prototype review.

## One shell, four work patterns

The [B + C generator artwork](../design/generator/README.md) supersedes the P0 desktop rail: use a 68 px emerald top bar, compact data rows, local views and a contextual inspector. P0 still defines workflow coverage. Review the new 1680 × 1050 desktop frames at native size; compare earlier art separately.

- Daily navigation: Today, Contacts, Campaigns, Conversations, Sales, Reports. Settings stays at the bottom. Mailboxes have one canonical home under Settings, linked from Today and campaign errors. Global search, notifications and profile are scoped. Public and signed-out views share no authenticated shell.
- Legacy desktop reference: the [P0 measurements](../design/design-system.md): 232 px rail, 64 px header, 24 px content gutter, 14/20 body, 44 px minimum data rows, Inter, tabular numbers. Density comes from meaningful columns and grouped actions, not 11 px text. Use the same command placement and spacing in every module. One settings section rail on wide screens, one section picker on narrow screens. No duplicate navigation.
- Directory = toolbar, results, selected-record summary and contextual bulk bar. Record = identity, timeline and linked objects. Editor = explicit stages, working area, live preview/checks, persistent navigation. Reader = list, content, context. Use dialogs for short decisions; route full editors and destructive recovery previews. Preserve selection, search, page, scroll and focus on return. No hidden duplicate forms.
- At 1024 px collapse context before shrinking text; at 768 use one primary pane with back navigation. At 390 and 320 stack actions without page overflow. Keep reply text, attachment list and submit reachable with the software keyboard open. Horizontal scrolling belongs only to a labeled, keyboard-accessible grid if required. Keyboard equivalents for drag, menus and hover actions.
- Implement one token source, typed props, semantic states and encapsulated CSS. Import order must not change layout. Prohibit route styles targeting siblings or the shell, utility overrides of private component internals and global files added to fix one screenshot. Use a common field/error summary, selection toolbar, confirmation, status, inspector, timeline, stepper, metric and retry panel. Every component has long-text, focus, disabled, high-density and dark stories.

## Required coverage

Numbers identify original art, not page counts. Split compound boards into individual test cases. For missing variants create new reference frames and record decisions, never silently reinterpret a mockup. Each row must have a route/action, fixture, browser proof and reviewer disposition before R2 exits.

| ID | Surface and acceptance interaction |
|---|---|
| 01 | Today: prioritized unanswered threads, due work, active progress, service incidents. Open source and return without losing context. Separate empty and paused. |
| 02 | Contacts: saved segments, owner, language, organization, block filters; compare select-page and select-all-matching counts. Export the filtered scope. |
| 03 | Person: switch primary address, affiliations, notes, merge preview, related task/deal, message in selected language. Restricted roles cannot infer hidden mail. |
| 04 | Import: CSV/XLSX mapping, duplicate conflicts, correction preserving unmapped data, partial failure, resume, cancel and result file. |
| 05 | Campaigns: clone, filter by sender/language/author/status, select, inspect and open. Show pause and next safe action. |
| 06 | Audience: manual list, segment and explicit inclusions; deduplicate addresses, explain every exclusion and language fallback. |
| 07 | Editor: steps, variables, translations, footers, text/HTML and preview by recipient. Incomplete drafts save; testing is a separate action. |
| 08 | Schedule: timezone, allowed days, local hours, pacing, daily cap, pauses, reply stops and optional tracking. Show DST examples. |
| 09 | Review: list fixable blockers linking to the exact field. Changing recipients or content invalidates previous approval. |
| 10 | Delivery: overview, recipients, content and history. Select a step, inspect a failure or uncertain result; never offer a blind resend. |
| 11 | Inbox: search, assignment, unread, reply all, forward, attachments, draft recovery, archive and conversion to task or deal. |
| 12 | Trash: distinguish thread vs message counts, storage impact, restore, cancel and confirm local purge. No hidden server deletion. |
| 13 | Pipeline: board and list, filters, keyboard stage changes, grouped totals per currency, terminal outcomes. |
| 14 | Deal: stage history, owner, value, contacts, due tasks, source conversation, win/loss and reason. |
| 15 | Reports: range, denominators, unavailable metrics, event drill-down, scoped export and per-currency sales. |
| 16 | Mailboxes: separate authentication, inbound sync, outbound readiness, grant, paused and unknown states; retest from list. |
| 17 | Setup: identity, connection, tests. Simulate SMTP success with IMAP failure, change credentials, retest and save inactive without accidental send. |
| 18 | Sender: identity selection, reply address, per-language footer, inherited vs missing, preview, usage, publish and S/MIME expiry. |
| 19 | Team: invite, expire, revoke, assign mailbox read/send, remove access, transfer ownership with reauthentication. |
| 20 | Public services: edge vs origin health, confirmation test, tracking off/unavailable, mTLS, certificate enrollment, renewal failure and rollback. |
| 21 | Recovery: snapshot, transfer and drill times; retention, schedule, verification and restore impact. Host-only destructive commands must not look executable in the UI. |
| 22 | Auth: login, reveal password, generic failure, throttling, invitation, recovery, optional MFA enrollment, verification, session expiry and reauth. |
| 23 | First run: bootstrap, start empty or isolated demo, setup checklist, what remains possible while sending is disabled. No fabricated success. |
| 24 | Public opt-out: no private shell, confirm, repeated confirmation, invalid/expired and temporary failure. Never reveal an address. |
| 25 | Dark conversation: same keyboard path and information hierarchy as 11, including remote image blocking and plain fallback. |
| 26 | Mobile reply: back, context, compose, failed upload, retry, keyboard and safe area. Hardware review separate from emulation. |
| 27 | General: profile vs organization defaults, UI language, timezone, theme, optional security and quota. No remount loop. |
| 28 | Exclusions: source, time, reason, overlapping restrictions, add, reviewed removal of manual block, immutable recipient opt-out. |
| 29 | Audit: actor, period, object, outcome, redacted detail and restricted export. |
| 30 | Companies: search, affiliations, owners, address ambiguity, deals, tasks and notes; no private mailbox leak. |
| 31 | Groups: manual membership, independent tags, nested bounded rules, count, live preview, save and campaign hand-off. |
| 32 | Agenda: day/month, overdue/completed, owner, task vs meeting vs scheduled mail, reminders, ICS download, linked history. |
| 33 | Fields: types, options, defaults, examples and usage; prevent destructive retyping or deletion of in-use values. |
| 34 | State library: first load, empty install, empty filter, partial data, stale data, field error, denied, offline, conflict, retry and partial import. |

Additional frames required before sign-off: provider consent/disconnect, thread and plain composer, template library, merge and affiliation, invitation/MFA/recovery, file quarantine, ambiguous SMTP review, ownership transfer, backup verification, certificate replacement and update failure. Reuse the four patterns rather than adding navigation destinations.

## Fixtures and review protocol

1. Reproducible fixtures: freeze time, locale, timezone, fonts, animations and browser build. Seed named participants and companies in PL/EN/DE/RU, unknown language, duplicate address, long values, mixed currencies and permissions. Use separate empty, active, degraded and restricted scenarios. Include accepted, replied, bounced, suppressed, scheduled and unknown attempts without contacting real recipients. Reset without deleting any user installation. No provider keys or live routes in the prototype build.
2. Exercise full journeys: empty → connect → failure → retest; import → fix → group → translated preview → blocked review → correction → approval → reply → stopped follow-up → deal → task → report; individual text → attachment → save → reopen → reply; lost permissions during editing; public repeat opt-out; degraded edge → marketing blocked while private inbox remains usable. Verify Back, refresh, Escape, keyboard-only completion and unsaved edits.
3. Compare P0 and prototype at matching geometry: 1672 × 941 desktop, 1671 × 941 onboarding, separate mobile art at 889 × 1769 with a documented viewport/DPR mapping. Do not stretch mobile art to pass a test. Check 320, 390, 768, 1024, 1440 and 1920 CSS px. Include 200% zoom, light/dark and long translations. Inspect every pair at readable scale. Exact image identity with a generative PNG and live dates is not a meaningful runtime condition.
4. Record per-screen reference, viewport, fixture, role, expected actions, screenshot, geometry assertions, deviations, reviewer and commit. Distinguish **unreviewed**, **changes required**, **approved with named exception** and **approved**. All restart rows begin unreviewed. A feature cannot pass if its visible buttons are inert.
5. Only after explicit visual approval freeze browser goldens in a pinned environment. Assert layout and essential controls, no clipping or unintended scroll, matching tab order, dialogs returning focus, and no serious/critical accessibility violations. Require zero unexplained golden changes: default zero differing pixels for deterministic snapshots; any specific mask/tolerance requires a rationale, owner and review. Never mask text overflow, missing actions or layout. CI publishes reference, actual and diff; it cannot rewrite its own baseline. Re-run and review every affected route when a shared component changes.
