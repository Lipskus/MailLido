# Screen inventory and implementation contract

P0, 2026-12-24. The package includes **34 PNG concepts: 33 screen views (including dark/mobile variants) and one shared-state board**. The table maps the whole initial release surface to these visual references. Routes are proposed frontend routes, not implemented endpoints.

Shared layout/state rules: [design system](design-system.md). State transitions: [flows](flows.md). Permissions: [roles](roles.md). A screenshot is not an implemented feature or an approved test fixture.

| ID / PNG | Screen | Proposed route | Layout and primary actions | Scope / gate |
| --- | --- | --- | --- | --- |
| [01-today](mockups/01-today.png) | Today / Dzisiaj | `/today` | Priority queue: due tasks, unanswered threads, paused campaigns and mailbox issues. Resolve item or open source record; never show fake zeroes on load. | All signed-in users; mailbox alerts scoped. |
| [02-contacts](mockups/02-contacts.png) | Contacts / Kontakty | `/contacts` | Search/filter by owner, language, company, group and suppression. Table selection, bulk tag/assign, import/export, add contact. | Shared CRM; export grant required. |
| [03-contact-detail](mockups/03-contact-detail.png) | Contact detail | `/contacts/:id` | Identity + standard language/suppression, timeline, company, deals and tasks. Edit in drawer; add note/task or open permitted conversation. | Member+ writes; protected message timeline. |
| [04-contact-import](mockups/04-contact-import.png) | CSV import | `/contacts/import` | File, mapping, preview, result. Required email; duplicate policy; row errors and counts. No sending from import. | Member+; suppression immutable here. |
| [05-campaigns](mockups/05-campaigns.png) | Campaign list | `/campaigns` | Status tabs and mailbox/owner/language filters. Create, clone draft, inspect, pause or resume after readiness check. | Mailbox grant; Viewer read only. |
| [06-campaign-audience](mockups/06-campaign-audience.png) | Campaign: audience | `/campaigns/:id/edit/audience` | Name, selected segment/groups, matched/excluded/eligible counts, fixed or per-contact language, explicit fallback. | Member+ and sending-mailbox grant. |
| [07-campaign-editor](mockups/07-campaign-editor.png) | Campaign: content | `/campaigns/:id/edit/content` | Sequence rail, language tabs, subject/body, sender/footer, variable insertion, exact-recipient preview, explicit test send. | Save draft despite blockers; launch requires all variants. |
| [08-campaign-schedule](mockups/08-campaign-schedule.png) | Campaign: schedule | `/campaigns/:id/edit/schedule` | Mailbox, time zone, windows, limits, next eligible time, stop conditions and optional tracking. | Required reply/opt-out stop conditions not toggleable. |
| [09-campaign-preflight](mockups/09-campaign-preflight.png) | Campaign: preflight | `/campaigns/:id/edit/preflight` | Checklist with fix links; full localized preview; sender/audience/schedule summary; launch disabled for blockers. | Server revalidates immediately before approval. |
| [10-campaign-detail](mockups/10-campaign-detail.png) | Campaign recipient ledger | `/campaigns/:id` | Overview, recipients, content and history tabs. Attempt detail, pause/cancel and unknown-outcome reconciliation. | Never retry uncertain submission automatically. |
| [11-conversations](mockups/11-conversations.png) | Shared inbox | `/conversations/:id?` | Folders/list + thread/composer + contact context. Assignment, unread, reply/all/forward, archive, trash, create deal/task. | Mailbox grant; remote images blocked by default. |
| [12-conversations-trash](mockups/12-conversations-trash.png) | Trash and permanent deletion | `/conversations?folder=trash` | Trash list with restore; explicit local permanent deletion confirmation and selected object count. | Purge Owner/Admin with mailbox grant. |
| [13-sales](mockups/13-sales.png) | Sales board | `/sales` | Pipeline stage columns with count/value, owner/currency filters, list alternative, add opportunity. | Shared CRM; no summing unlike currencies. |
| [14-deal-detail](mockups/14-deal-detail.png) | Opportunity detail | `/sales/:id` | Value/currency, stage, owner, expected close, linked people/company, tasks, notes/history. Won/lost with reason. | Member+ writes; keyboard stage menu. |
| [15-reports](mockups/15-reports.png) | Reports | `/reports/:tab?` | Campaign/mailbox/sales tabs, period/filter, traceable metrics and export. Disabled tracking unavailable, not zero. | Read scoped events; export grant. |
| [16-settings-mailboxes](mockups/16-settings-mailboxes.png) | Mailbox settings | `/settings/mailboxes` | List separate SMTP/IMAP status, last test, sync; detail/log; persistent retest and edit action. | Owner/Admin config; content grants separate. |
| [17-mailbox-wizard](mockups/17-mailbox-wizard.png) | Mailbox connection wizard | `/settings/mailboxes/new` | Data → Connection → Tests, independent results, explicit test message, save inactive versus activation. | Owner/Admin; sanitized errors, no secret echo. |
| [18-sender-footers](mockups/18-sender-footers.png) | Senders and localized footers | `/settings/senders` | Sender identities, reply address, language variants, draft/publish, missing-translation preview and usage. | Owner/Admin; immutable published content snapshots. |
| [19-team](mockups/19-team.png) | Team and invitation drawer | `/settings/team` | Members/role/mailbox grants and invitation status; invite/resend/revoke/deactivate; ownership transfer separate. | See roles.md; last owner protected. |
| [20-public-services](mockups/20-public-services.png) | Public services | `/settings/public` | Public base URL, HTTPS/reachability, unsubscribe persistence check, independent tracking setting and health. | Owner/Admin; private panel stays private. |
| [21-backups](mockups/21-backups.png) | Backups and restore preview | `/settings/backups` | Local backup history, schedule/retention, storage, validate restore selection; separate destructive confirmation. | Owner only; sending stays paused after recovery. |
| [22-login](mockups/22-login.png) | Login | `/login` | Centered public form, email/password/show-password, submit, recovery link; no authenticated shell. | Generic login error; loading/rate-limit/session-expired states. |
| [23-onboarding](mockups/23-onboarding.png) | First-run readiness | `/setup` | Owner account, mailbox tests, sender/footer, public unsubscribe checklist. Sending disabled until ready. | Owner/Admin; configuration does not automatically send. |
| [24-unsubscribe](mockups/24-unsubscribe.png) | Recipient opt-out | `public /u/:token` | Minimal localized confirmation, success/repeat/failure/invalid states; no login or recipient address disclosure. | Public; durable suppression required for success. |
| [25-dark-inbox](mockups/25-dark-inbox.png) | Inbox: dark theme | `/conversations/:id` | Same interaction model as 11; distinct surfaces, readable metadata and remote-image warning. | Theme variant, not another feature. |
| [26-mobile-conversation](mockups/26-mobile-conversation.png) | Conversation: mobile | `/conversations/:id` | Single thread, back to list, collapsible context, reply composer, safe bottom navigation. | Responsive variant; 320 px minimum target. |
| [27-general-settings](mockups/27-general-settings.png) | Workspace and personal settings | `/settings/general` | Workspace name/timezone/currency; personal UI language/theme/date format; storage overview. | Workspace changes Owner/Admin; own preferences all users. |
| [28-suppression](mockups/28-suppression.png) | Suppression list | `/contacts/suppression` | Search reason/source/date; add exclusion; event detail. Deleting CRM contact does not remove exclusion. | Member+ add; no normal unsubscribe override. |
| [29-audit](mockups/29-audit.png) | Audit log | `/settings/audit` | Immutable events with actor/action/object/result/date filters; selected before/after details; redacted export. | Owner/Admin read; Owner export. |
| [30-companies](mockups/30-companies.png) | Companies and company detail | `/contacts/companies/:id?` | Searchable company list with domain/owner/contact/deal counts; drawer links contacts, opportunities, tasks and notes. | Shared CRM; Member+ writes. |
| [31-groups](mockups/31-groups.png) | Groups and dynamic segments | `/contacts/groups/:id?` | Manual group membership or bounded AND/OR filter editor, count/preview, save; sending suppression always applies. | Member+; language and country are distinct fields. |
| [32-tasks](mockups/32-tasks.png) | Tasks and task editor | `/today/tasks` | Today/overdue/upcoming/completed lists; owner/contact/deal filters; title/due date/timezone/assignee/link/note drawer. | Shared tasks; Member+ writes. |
| [33-custom-fields](mockups/33-custom-fields.png) | Custom data fields | `/settings/general/fields` | Typed field definitions/options/defaults/usage and preview. Standard language/email locked; in-use deletion blocked. | Owner/Admin; custom flags never override suppression. |
| [34-interface-states](mockups/34-interface-states.png) | Shared interface states | `No route: specification board` | Loading, empty database, empty filter, fetch error, permission denied and partial import components. | Apply across all route families. |

## Reused screens and secondary states

These are deliberately specified as variants of shared templates, not invented as additional navigation modules. The PNG column identifies the visual parent; a separate image for every modal/state is not claimed.

| Surface | Parent PNG | Required fields/actions and state differences |
| --- | --- | --- |
| Add/edit contact | 03 | Name, email, company, owner, language (unknown allowed), tags, custom fields; duplicate email conflict links existing contact; save/cancel |
| Add/edit company | 30 | Name, domain, owner, notes; explicit association of contacts; deletion confirms linked records stay independent |
| Manual group | 31 | Name/description, add/remove selected members; deleting group never deletes contacts |
| Tag management | 33 | Label/color, usage count, rename/archive; referenced tags cannot be silently removed from segment rules |
| Import upload/result | 04, 34 | CSV file/encoding/delimiter preview; mapping; full job progress; final created/updated/skipped/failed counts; retry failed rows only |
| Export job | 02, 15 | Confirm filtered/selected scope and columns; queued/ready/expired/failed; authorized download rechecks permission |
| Campaign create/clone | 06 | New name; clone content/settings into a draft only, no copying completed send attempts/enrollment execution state |
| Sequence step edit | 07 | Initial/follow-up, delay, localized content, reorder/remove; no implicit new send for completed step |
| Test-message dialog | 07, 17 | Designated recipient and sender, selected language/sample variables; states sending/accepted/failed/unknown; not a bulk send |
| Campaign ready/launch | 09 | No blockers; confirmed eligible count, mailbox, language distribution, start/timezone; explicit launch; preserve request result after timeout |
| Campaign pause/cancel/revision | 10 | Reason and in-flight warning; resume runs preflight; running-content edit creates new revision for unsent items |
| Unknown send resolution | 10 | Evidence/history, acceptance/cancel/new-attempt choices, reason, duplicate-risk acknowledgment; audited |
| Inbox archive | 11 | Same list/detail layout; Restore returns to inbox; preserve mailbox and assignment scope |
| Single-message trash | 11, 12 | Message-level overflow; do not silently trash whole thread; precise confirmation and attachment count |
| New message/reply-all/forward | 11 | From/To/Cc/Bcc, subject/body/files, draft; excluded marketing recipient warning/block follows send policy; exact recipients before submit |
| Opportunity create/edit | 14 | Title, company/contact, owner, value/currency, stage, close date; won/lost reason; no duplicate from repeated conversion |
| Sales list and pipeline setup | 13, 33 | Table alternative; Owner/Admin stage rename/order/archive; in-use stage requires reassignment; won/lost terminal types retained |
| Mailbox data/connection steps | 17 | Identity/access then separate SMTP/IMAP hosts/ports/TLS/auth fields; inline validation; password/OAuth capability matrix closed in P2 |
| Mailbox edit/remove | 16 | Re-test changed config; remove pauses associated campaigns, stops sync; historical messages retained unless separately purged |
| Sender create and complete footer | 18 | Display name, verified configured mailbox/reply address, signature + footer per language; publish immutable version; usage impact preview |
| Role change/owner transfer | 19 | Before/after capability summary, mailbox grants, active new owner, reauthentication; no last-owner deletion |
| Profile/password/session settings | 27 | Own name, UI locale/theme; password change and session revocation with reauthentication; no shared mailbox secrets |
| Password reset request | 22 | Email only; generic success regardless account existence; retry/rate limit; self-hosted mail recovery prerequisite explained |
| Password reset form | 22 | New password/confirmation, expired-used-invalid token states; no automatic privileged login |
| Invitation acceptance | 22 | Team name, invited email read-only, own display name/password; expired/revoked link state; no arbitrary role selection |
| Search results/notifications | 02, 01 | Permission-scoped grouped results with type and source links; empty/error/loading; unread marker does not imply unfinished task |
| Reports mailbox/sales tabs | 15 | Same filters and result layout; mailbox accepted/reply/bounce counts; sales won/lost/value by currency, no misleading currency aggregation |
| Restore validation/confirmation | 21 | Manifest/version/files preview, reauthentication, typed organization confirmation, maintenance/progress/error; always restart paused |
| Public unsubscribe success/error | 24 | Same minimal card; idempotent success only after durable write, generic invalid link, persistence failure retry; no search/login |
| 403/404/session expiry/offline | 34, 22 | Safe navigation; generic missing/forbidden object details; preserve unsent input where authorized; never auto-send on reconnect |

## Report definitions

Campaign reporting uses a selected enrollment cohort with first SMTP acceptance in the chosen period, evaluated through the displayed “as of” timestamp. Show unique enrollments accepted, with human reply, with bounce and with opt-out. Reply rate = unique replied enrollments / unique accepted enrollments; zero denominator displays an em dash. Follow-up attempts are a separate count. If displaying event-time activity instead, label it separately and do not mix it into cohort denominators.

Demo report: accepted 60 + 40 = 100; replied 8 + 4 = 12; bounced 2 + 1 = 3; opted out 1 + 1 = 2. Rates 13.3%, 10%, total 12%. Accepted means SMTP acceptance, never guaranteed inbox delivery. Pipeline totals are computed per selected currency without implicit conversion. Values/dates/names across different PNGs are independent demonstration fixtures.

## Form and data boundaries

Manual CRM email and language fields are validated server-side. Contact language and country remain separate. Custom marketing-related flags are descriptive fields, not proof of permission or an override of authoritative unsubscribe/suppression. Rich content preview must render the same approved language/body/footer as the send pipeline. Model/API limits, provider support and quotas are closed in their implementation milestones, not inferred from illustrative screenshots.



## Accepted P0 amendments

The product owner accepted the visual direction and added three requirements on 2026-12-24. Existing PNGs remain layout references; the following written behavior supersedes conflicting incidental copy.

| View | Amendment |
| --- | --- |
| 11 / 25 / 26 Conversations | Purpose control, plain-text correspondence, optional ordinary signature, no automatic unsubscribe/tracking for non-marketing messages; persist CRM history |
| 03 / 28 Contact / suppression | Display preference reason and scope: marketing-only versus all outbound |
| 08 / 09 Campaigns | Marketing policy unchanged by plain-text formatting; public current-state check required |
| 20 Public services | Separate public deployment/database, outbound private sync/check status, last reconciled event and protocol version; no private data exported |
| 23 Setup | Ordinary correspondence readiness is separate from marketing readiness; public unsubscribe required only for marketing capability |
| 21 Backups | Separate core/public backup state and reconciliation before resuming marketing |
| 27 General / System | Core/public versions, release channel/check, notes and compatibility/update plan; host-local apply, no web Docker socket |

See [messaging policy](../messaging-policy.md), [security boundaries](../security-boundaries.md) and [release/update design](../releases-and-updates.md).

