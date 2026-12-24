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

Source: [011d288](https://github.com/Lipskus/MailLido/commit/011d288583dc3721c5bc7da62620c5b36a412f52), [GitHub Actions](https://github.com/Lipskus/MailLido/actions/runs/51598737409). The product test exercises the eight primary routes in both themes at 320, 390, 768, 1024, 1440, 1672 and 1920 CSS pixels. Secondary captures use selected desktop or mobile viewports. The full-size PNGs and accessibility results are in the product-ui-evidence artifact during its retention period.


The following pairs show the original P0 reference on the left and a Playwright Chromium capture on the right. Screens are fitted to common cells, not stretched or pixel matched. The captures exercise demo data, not real providers. Matching a numbered view is not a claim that all its states and workflows have passed.

| References | Implementation and limitations |
|---|---|
| [01–06](screens-1-6.jpg) | Today, contacts with selection summary, three-column contact detail, mixed CSV preview, campaign selection and audience. Active campaigns show message progress, the configured window and an earliest slot based on remaining quota, UTC rollover, mailbox configuration, permissions and follow-up delay. It does not reserve quota or predict live network checks. CSV and single-sheet XLSX share mapping, duplicate preview and blank-only merge. Selection is page-scoped. The capture uses CSV. Saved segment rules filter the audience; selected addresses are a snapshot. |
| [07–12](screens-7-12.jpg) | Language-specific draft preview, three local send windows with UTC offsets, read-only server review, campaign inspector with revision, language and schedule, three-pane conversation and trash. Draft checks do not replace server preflight. The delivery page links recipient steps to recorded SMTP attempts, replies and failures. SMTP acceptance does not prove delivery. The trash fixture exercises moving a thread, checking the local deletion scope, cancelling and restoring. No permanent deletion is performed in this capture. |
| [13–18](screens-13-18.jpg) | Four active sales stages, separate won/lost lanes, totals per currency on the current page, deal path, mailbox results and up to 50 campaigns ranked by attempts, connection status, three-step setup with separate SMTP and IMAP results and troubleshooting and text footer preview. The signature editor lists affected drafts. OpenSSL checks the outbound S/MIME fixture separately; no external provider login or client trust is claimed. |
| [19–24](screens-19-24.jpg) | Team and invite split with mailbox grant counts and last login, recipient service and certificate controls, storage with recorded backup, transfer and recovery dates, login (including a wrong-password test), initial setup and isolated public opt-out. No live backup evidence or external ingress test. The public browser test renders Django responses on an intercepted test origin; Django tests separately exercise GET/POST and event idempotence. |
| [25–30](screens-25-30.jpg) | Dark reader, mobile inline reply, personal language and theme, attachment quota, exclusions, server-filtered audit history and company contacts. A real software keyboard and accessibility tools still need manual verification. |
| [31–34](screens-31-34.jpg) | Manual groups, tags and saved rule segments, monthly agenda with date and owner filters, meeting location and duration, versioned field definitions with append-only choices and admin-only usage counts, filtered empty list. CI also interrupts the contacts request and retries. The browser suite also captures denied, stale and partial-data states. |

## Implementation checkpoint

- Contacts and deals now have full pages with scoped activity and linked next actions. Start a message from a contact without placing their address in the URL. Company details include accessible tasks and deals. Exclusion history distinguishes source and privileged details. Mapped import values can be repaired and revalidated before applying.
- Today uses recorded activity and progress, including mailbox checks. Reports expose recent recipient events. Connection results age out after 24 hours. The first-run view separates service readiness from setup steps, and login explains recovery.
- [S/MIME](../mail-signing.md) is per mailbox, separate from translated text footers. The operator imports a PKCS#12 file. Tests check failure handling, rotation, signed text and attachments. Configure trusted certificates separately.
- [Recovery operations](../../installer/README.md) include a scheduled transfer option for the latest encrypted archive to a mounted destination. A successful copy is not a restore. Recovery dates are operator evidence, not continuous integrity checks.

- Manual group membership is explicit, independent of contact tags and dynamic rules, and validated atomically. The browser test assigns and removes a member. Campaigns can filter by group, mailbox, creator and language. The delivery page can be searched without losing list context.
- Scheduled encrypted archive creation is separate from offsite transfer. See [operator instructions](../../installer/README.md#scheduled-encrypted-snapshots). A core snapshot deliberately leaves delivery paused.

## Visual evidence

[Per-screen counts](p0-measurements.md)

[Measurement job](https://github.com/Lipskus/MailLido/actions/runs/51598737409) uses the same application code as the sheets. Its product-ui-evidence includes p0-differences.json and one red difference mask per screen. A pixel is highlighted if any RGB channel differs by more than 32 levels. Counts include content, dates, rasterization and antialiasing. The mobile reference is resampled to the phone viewport for diagnostics only. A passed job verifies dimensions and workflows; it does not certify a match.

## Remaining acceptance work

Desktop comparisons use 1672 × 941 CSS pixels (1671 × 941 for initial setup); mobile reply uses 390 × 844, not the reference image's physical resolution. Live dates, fixture data, typography and control placement differ. This is not visual sign-off.

| P0 | Visible difference in the current browser fixtures |
|---|---|
| 01–04 | Today shows drafts and a taller planner; the contact table uses persistent filters and a selection inspector. Contact editing is inline. The import preview does not match P0 row density. |
| 05–10 | Drafts do not populate all status tabs. The wizard has different control heights and button positions. The dedicated recipient view shows draft steps; it lacks the live attempt examples in P0. |
| 11–15 | The inbox has a top filter row. Trash is a confirmation dialog. Won/lost lanes sit below the board; the sample reports have no live campaign activity. |
| 16–21 | Mailbox setup and sender editing fill the desktop workspace while retaining modal focus. Team and infrastructure cards have different widths and diagnostic content. |
| 22–26 | Login accepts a username, not necessarily an email. First run includes operator and demo controls. Public opt-out is minimal. Mobile reply retains the app navigation. |
| 27–34 | Exclusions have separate source, scope and date columns. The group editor uses a sidebar instead of P0's central rule builder. Agenda and custom fields show different fixture counts. The final pair covers one of several required error/empty states. |

- Contacts: interrupted import scenarios and the full visual state matrix.
- Campaigns and inbox: restricted-role end-to-end comparison and attachments with a real mobile keyboard.
- Sales and reporting: external calendar invitations and live delivery evidence. Meetings export to .ics with UTC boundaries; no attendee email or RSVP processing.
- Administration: Gmail API and Microsoft Graph consent/refresh, DE/RU interface coverage, live ingress and provider checks.

### Updating a WSL development install

Preserve the existing secrets and volumes. From the repository root:

```sh
git pull --ff-only
./secrets/manage.sh build api worker scheduler web
./secrets/manage.sh run --rm api python manage.py migrate
./secrets/manage.sh up -d
```

This includes contacts 0007 (segments), contacts 0008 (choice fields and revisions), contacts 0009 (manual group membership), mailboxes 0004 (signing) and sales 0003 (task duration and location). Existing demo workspaces are not reseeded. New demo workspaces get two sample field definitions. The XLSX reader accepts one visible sheet, a header and up to 1,000 contiguous data rows, up to 100 columns, and a file up to 500,000 bytes. It reads raw values, does not interpret Excel date formatting, and rejects formulas and hidden rows. Review the preview before applying.
