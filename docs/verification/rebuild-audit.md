# MailLido: product audit and rebuild decision

Baseline: MailLido 55b70c8, tested implementation dbc6a5d; Sekaro 842acda. This supersedes the earlier broad assessment in product-polish.md. Reviewed the 34 reference images as a gallery, the written inventory, implementation and available Chromium evidence. A gallery review is not a pixel comparison. Secondary states not captured remain unverified. Sekaro comparison is source-based, not a live-provider test.

## Decision

Keep Django, PostgreSQL, the separate recipient service and existing authorization, queue, recovery and integration tests. Rebuild the work surfaces by workflow, starting with Today. A CSS reskin cannot reconstruct missing data or operations. Do not import the fork. There is no justification to discard independently tested transport and isolation code to change a layout. Do not label this a replacement for Sekaro yet.

## Concrete regressions

| Sekaro evidence | MailLido gap | Acceptance needed |
|---|---|---|
| app/contact_import.py, app/routers/crm.py | CSV alone, no equivalent merge preview | Import XLSX, preview duplicates and merge without losing history or exclusions |
| frontend/src/redesign/ScheduleCalendar.jsx | Tasks nested inside Today; no equivalent calendar/meeting workflow | Calendar, owners, meeting details and linked history |
| app/routers/gmail_oauth.py and office365_oauth.py | SMTP/IMAP credentials are not Gmail API/Graph adapters | Multiple independent accounts, consent, refresh, disconnect and failure isolation |
| app/mail_identity.py and app/sender.py | Language signatures do not sign MIME | Test signing and certificate expiry per sender |
| app/backup_remote.py, app/backup_schedule.py | Host recovery exists; no comparable destination manager | Separate operator-controlled scheduled transfer, recovery test and safe read-only panel status |
| README and UI locales | PL/EN only versus four UI locales | Verify DE/RU interface parity separately from message variants |

## Screen audit and next acceptance tests

| P0 | Observed gap at baseline | Required work or evidence |
|---|---|---|
| 01 | Subject-only queue, team list, four oversized counters | Rebuilt first: two independent columns, scoped participants, excerpt, status, agenda, activity, draft fallback. Still needs per-campaign next eligible send/progress and broader activity beyond mail. |
| 02 | Large filters and table, no selection inspector | Compact rows, selection context and explicit bulk scope |
| 03 | Form drawer instead of timeline-led record | Identity, timeline and related entities visible together |
| 04 | Inline mapping | Show stages, row-level remediation and resumable results |
| 05 | Vertical campaign cards | Compact table, filters and selected campaign context |
| 06 | Checkbox selection | Segment selector and included/excluded breakdown |
| 07 | Sequential form | Sequence rail, language switch and live recipient preview |
| 08 | Window and limits | Timezone-aware next runs and DST examples |
| 09 | Summary separated from server checks | Blocker list with direct repair links before approval |
| 10 | Actions spread across cards/outbox | Dedicated detail with recipients, activity and revision state |
| 11, 25 | Two panes and separate composer | Three panes with contact context and inline reply, both themes |
| 12 | Archive/trash actions | Verify exact message vs thread scope, attachment impact and restore |
| 13 | Six equal columns | Separate terminal outcomes, current-stage totals by currency |
| 14 | Edit drawer | Deal history, stage path and next action together |
| 15 | Metric tiles and tables | Campaign breakdown, event context and honest unavailable metrics |
| 16 | Large mailbox cards | Dense connection list and selected mailbox inspector |
| 17 | Single long form | Identity, separate protocol checks and final review, errors retained |
| 18 | Combined access and footer dialog | Sender/language navigator, preview and usage impact |
| 19 | Stacked team and invite form | Member table with grant summary and adjacent invitation |
| 20 | Technical panels stacked | Domain, service and certificate status together, scoped diagnostics |
| 21 | Backup explanatory text | Host-local execution retained; show actual backup/restore evidence without browser keys |
| 22 | Login implemented | Compare actual password, recovery and failure captures with reference |
| 23 | Three shortcuts disappear when a mailbox exists | Persistent readiness based on verified prerequisites, never a mailbox count alone |
| 24 | Isolated endpoint | Review confirmation, already processed and outage visually without exposing identity |
| 26 | Mobile list/detail switch | Verify reply, files and navigation with software keyboard |
| 27 | General form and shortcut cards | Real user preferences and storage summary alongside workspace settings |
| 28 | Filtered contacts | Dedicated exclusion reasons, source and scoped override history |
| 29 | Client-side event filter | Server-filtered audit surface with details and pagination |
| 30 | Company form/list | Linked people and deal inspector |
| 31 | Tags presented as groups | Explicit manual groups and rule-based segments, membership preview |
| 32 | Embedded task editor | Independent agenda, owner/date filters and linked source details |
| 33 | Collapsed definitions | Field usage, options, safe edits and preview |
| 34 | Ad hoc notices and boundaries | Capture loading, empty, filtered-empty, denied, offline, stale and partial states |

## Verification rule

For each screen: test its data and permission boundary, capture deterministic fixtures, compare against the approved hierarchy at the same viewport, check text/controls at narrow and wide widths, and document remaining differences. A screenshot generated by CI is evidence to inspect, not automatic design approval. Do not derive a golden baseline from an unapproved implementation. Production gates remain separate.

## First implementation review

[Reference above, Chromium below](today-comparison.jpg) — [CI evidence for 245dbb6](https://github.com/Lipskus/MailLido/actions/runs/51579877275). Images are scaled to a common width from different viewports. This checks information hierarchy, not pixel parity. At 1440 × 900, the reply queue and plan now appear together and the first campaign and activity rows are visible. At 390 px, the preview is stacked below the contact; compact rows omit the company and assignee. The desktop plan still consumes more height than the reference. The header, task controls, alert detail, campaign progress and cross-module activity remain different. Demo contains drafts, not live sending campaigns.

Next, exercise a complete contact → conversation → reply → follow-up flow. Verify each step with a restricted mailbox account and an owner, including an empty workspace. Then cover audience → campaign → preflight → delivery status. Fix verified setup and error recovery alongside these flows. A screen with the right labels but no working transition fails acceptance.

## Cross-module rebuild — browser review

Source: [a743366](https://github.com/Lipskus/MailLido/commit/a743366ad9cbe835719e12b16e568bab1d0f5a13), [GitHub Actions](https://github.com/Lipskus/MailLido/actions/runs/51583208801). The product test exercises the eight primary routes in both themes at 320, 390, 768, 1024, 1440 and 1920 CSS pixels. Secondary captures use selected desktop or mobile viewports. The full-size PNGs and accessibility results are in the product-ui-evidence artifact during its retention period.


The following pairs show the original P0 reference on the left and a Playwright Chromium capture on the right. Screens are fitted to common cells, not stretched or pixel matched. The captures exercise demo data, not real providers. Matching a numbered view is not a claim that all its states and workflows have passed.

| References | Implementation and limitations |
|---|---|
| [01–06](screens-1-6.jpg) | Today, contacts with selection summary, three-column contact detail, mixed CSV preview, campaign selection and audience. Active campaigns show SMTP acceptance per message and a configured window, not a prediction of the next send. Import is CSV only. Selection is page-scoped. |
| [07–12](screens-7-12.jpg) | Language-specific draft preview, local schedule checks, review, campaign inspector with revision, language and schedule, three-pane conversation and trash. Draft checks do not replace server preflight. The campaign inspector lacks a full recipient timeline. The trash fixture is empty, not a deletion confirmation. |
| [13–18](screens-13-18.jpg) | Four active sales stages, separate won/lost lanes, totals per currency on the current page, deal path, mailbox results and up to 50 campaigns ranked by attempts, connection status, simultaneous SMTP/IMAP forms and text footer preview. No real provider login or signed mail is claimed. |
| [19–24](screens-19-24.jpg) | Team and invite split, recipient service and certificate controls, storage and host-only backup guidance, login, initial setup and isolated public opt-out. No live backup evidence or external ingress test. The public browser test renders Django responses on an intercepted test origin; Django tests separately exercise GET/POST and event idempotence. |
| [25–30](screens-25-30.jpg) | Dark reader, mobile inline reply, workspace settings, exclusions, server-filtered audit history and company contacts. A real software keyboard and accessibility tools still need manual verification. |
| [31–34](screens-31-34.jpg) | Tag-based group preview and selection, expanded team agenda with owner and local-day filters, field definitions and a filtered empty list. Saved rule segments, meeting calendar, field usage counts, denied/offline and stale-state comparisons remain open. |

Keep the baseline gap table above as a checklist, not a completion report. In particular, do not infer support for XLSX merge, OAuth providers, S/MIME or remote backup scheduling from these UI changes.
