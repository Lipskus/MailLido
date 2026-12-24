# Product interface acceptance

This pass implements the accepted P0 visual direction across the existing product workflows. It is not a declaration of production-provider or target-host acceptance.

## Implemented surfaces

| P0 references | Implemented experience |
| --- | --- |
| 01 Today | Two-column conversations/tasks, real summary counts, recent campaigns, linked actions and explicit first-run checklist. |
| 02–04, 30–33 Contacts | People, companies, tag-based groups, exclusions and CSV import sections; searchable/paged table, bulk actions, contact drawer and timeline. Custom fields live in Settings. |
| 05–10 Campaigns | Server-filtered status navigation, compact rows, four-step audience/content/schedule/summary editor, language variants, preview, test, launch/pause and scoped outbox. |
| 11–12 Conversations | Joined list/reader workspace, mobile list/detail switch, composing, drafts, reply/forward, files, archive/trash and linked CRM actions. |
| 13–14 Sales | Six-stage pipeline, table alternative, editable opportunity drawer and linked tasks. |
| 15 Reports | Communication, mailbox and sales sections, bounded responsive metric grid, accessible scrollable tables and explicit tracking limitations. |
| 16–19, 27 Settings | Mailbox creation/edit and sender/access drawers; General, Security, Setup, Mailboxes/senders, Team, Public services, Data/backups and Audit navigation. Validated timezone/currency defaults apply to new UI drafts/opportunities. |
| 20–26, 28–29, 34 Shared | Existing private authentication/public recipient boundaries retained; optional MFA, permission-aware screens, locale/theme controls, global search, explicit empty/error/loading states and mobile navigation. |

The generated PNGs are visual references; implemented fields and security requirements follow the written product architecture. Groups currently use existing contact tags, pipeline stages are the existing fixed stages, and backup execution stays host-local. This pass does not introduce a dynamic segmentation engine, custom pipeline administration or browser-triggered backup execution. It does not claim pixel equivalence with every concept.

## First-run and demonstration data

No sample records are inserted automatically. An owner can explicitly load the synthetic dataset on an empty development installation with sending disabled, either through Today/Setup or `seed_demo --owner USER --confirm`. Existing business records are never overwritten. Demo creates twelve blocked contacts, five companies, six received conversations, eight tasks/opportunities and three draft campaigns. Its mailbox is inactive, delivery is paused and no send intents are created. An application-wide badge identifies the dataset. See [development setup](../development.md).

Updating an existing installation requires `manage.py migrate`: migrations 0005 and 0006 add the demo marker and workspace defaults. Existing credentials, MFA devices, contacts and volumes remain intact.

## Verification

The existing GitHub browser scenario exercises persisted changes, optional MFA, settings reauthentication, mailbox tests and visible save failures, CSV continuation, campaigns, conversations/files, CRM tasks and reports. A separate `product-ui` job starts from an empty database, opts into demo, visits all eight modules in light/dark at 320/390/768/1024/1440/1920 CSS pixels and captures desktop/mobile PNGs. It also visits every Settings section, runs axe accessibility checks, verifies dialog keyboard/focus behavior and checks the mobile conversation switch.

Backend regressions verify demo context/role/confirmation guards and idempotency, campaign status filtering, recipient exclusions and validated workspace preferences. Existing PostgreSQL, public-service, installer, container isolation, public recovery, recipient integration and production packaging checks remain enabled.

Actual Chromium screenshots from CI were inspected for all eight module families, first run and Settings, including narrow light/dark views. Findings corrected during this pass: header overflow at 320px, dialog focus restoration, hidden modal save errors, repeated card headings, redundant campaign dividers, uneven report columns, insufficient action spacing and locale-inconsistent timestamps. Automated accessibility is not a substitute for a screen-reader/native-zoom review.

The implemented source `dbc6a5d515a35a7b6652ae8ca6c9c2ba5d307028` passed all **eight jobs** in [CI 51575021296](https://github.com/Lipskus/MailLido/actions/runs/51575021296). Results: **169 PostgreSQL backend tests, 14 public-service tests, 28 installer tests and four Chromium scenarios**. The browser scenarios produced **43 axe scans with zero violations and zero inconclusive checks**, plus 76 PNGs (34 workflow and 42 product/first-run/settings captures).

[Durable accessibility results and screenshot inventory](product-accessibility-results.json) are committed. The [workflow artifact](https://github.com/Lipskus/MailLido/actions/runs/51575021296/artifacts/17764045439) and [product artifact](https://github.com/Lipskus/MailLido/actions/runs/51575021296/artifacts/17763421727) contain HTML reports and PNGs; GitHub retains them for fourteen days. Test sources remain in the repository.

The complete workflow was adapted to navigate to Security before revoking a session after recovery-code login. Mobile section selectors have explicit accessible names. No behavioral assertions or server-side authorization checks were removed to make the run pass.

## Remaining release gates

The interface implementation does not close live SMTP/IMAP provider acceptance, designated-host ingress/update/recovery, real CA/DNS lifecycle or final user review. These remain tracked in the roadmap. Ordinary correspondence still does not require marketing unsubscribe infrastructure; SMTP acceptance still does not assert recipient delivery. Demo never fabricates delivery statistics.
