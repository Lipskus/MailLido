# Product scope

> Historical baseline. Use the [restart roadmap](roadmap.md) and [target architecture](restart/architecture.md) for new work. Existing tests and safety obligations remain in force.

Decision baseline: 2026-12-24. Status: accepted direction; features below are planned, not implemented.

## Purpose

Provide one practical workspace for small teams to manage contacts, send controlled email campaigns, handle replies and progress sales opportunities. Prioritize a reliable self-hosted deployment and clear daily workflows over a large collection of loosely connected features.

MailLido replaces the Sekaro product direction. No legacy data migration, legacy backup compatibility or fork code import is required.

## Primary navigation

| Module | Responsibility | First usable result |
| --- | --- | --- |
| Today | Due tasks, replies needing attention, campaign and mailbox problems | A prioritized daily work list with direct actions |
| Contacts | People, companies, groups, tags, custom fields, language and suppression state | Import and segment contacts without duplicates |
| Campaigns | Audience, localized content, sequence steps, schedule and sending limits | Preview and launch a controlled campaign |
| Conversations | Shared inbox, thread assignment, replies, archive and trash | Process a campaign reply without switching tools |
| Sales | Opportunities, stages, owner, value, tasks and activity history | Convert a reply into a tracked opportunity |
| Reports | Sending, replies, bounces, unsubscribes and sales outcomes | Explain campaign results using traceable events |
| Settings | Users, mailboxes, sender identities, localized footers, public endpoints and backups | Verify installation and account readiness |

## Interface direction

- MailLido is the selected name. The initial logo concept uses an envelope/M mark, emerald accents and dark graphite. Production SVG/PNG assets and a small-size visual review are available in [the brand package](../assets/brand/README.md); see [P0 designs](design/README.md) for screen specifications. Interactive testing remains implementation work.
- A dense desktop workspace, a dark sidebar and light content surfaces; provide a dark theme as well.
- Use consistent typography, tables, filters, drawers and contextual actions across modules.
- Long names, translations, validation messages and narrow viewports must not hide essential controls.
- Design loading, empty, error, permission-denied and partial-success states alongside populated screens.
- Support keyboard navigation and visible focus. Never rely on color alone for status.
- Documentation and code identifiers use English. Plan UI translation infrastructure from the start, with English and Polish first.
- Campaign content languages are independent of UI language. Planned campaign languages: PL, EN, DE, TR, RU, LT, LV, IT and FR.

## Essential product rules

### Ordinary correspondence

Conversations also supports plain, individual non-marketing messages and replies without automatically injected unsubscribe links/headers, marketing footers or tracking. Keep the optional normal signature, thread and CRM history. Campaigns and individual marketing sends use separate policy; text-only or cold outreach is not automatically non-marketing. Preferences distinguish marketing opt-out from all-outbound blocking. See [message purpose policy](messaging-policy.md).

### Mailboxes

Provide a guided connection flow with explicit SMTP and IMAP tests before activation and a persistent **Test connection** action after saving. Show what was tested, when, the last synchronization and actionable errors. Saving credentials is not evidence that a mailbox works.

Distinguish saved, untested, testing, ready and degraded states. Separate outbound, inbound and public-endpoint health. An optional tracking failure must not make SMTP appear broken; a campaign requiring an unavailable capability cannot start.

### Languages and content

Standardize a contact language field rather than requiring users to invent a custom field. Use language tags with an explicit unknown state.

Each campaign chooses a fixed language or per-contact language routing. Preview the actual subject, body, signature, footer and unsubscribe page for sample recipients. Missing translations must either use an explicitly configured fallback or block launch; never silently send a mixed-language message.

Snapshot the selected content version and resolved language per scheduled message. Campaign edits must not silently change messages already approved for sending.

### Inbox lifecycle

Support archive, restore, trash and explicit permanent deletion. Document whether each action affects only MailLido or the remote mailbox. Initial application archive/trash must not silently delete remote mail. Stop follow-ups on a matching reply; classify out-of-office replies separately.

### Sending and recipient preferences

Support mailbox limits, sending windows, time zones, opt-outs, bounce handling and a workspace-wide suppression list. Recheck suppression immediately before a send attempt. Deleting a contact must not unintentionally remove the suppression needed to prevent future contact after re-import.

Tracking is optional and disabled by default. Campaign creation must explain which public features are configured. Open and click metrics are observational signals, not proof that a person read a message.

## Release boundaries

The first production release includes the six core modules, settings, SMTP/IMAP, multilingual campaigns, inbox archive/trash, basic sales workflow and reports, plus installation, backup and restore.

Optional S3-compatible attachment storage, remote S3/SFTP backup destinations, Graph/Gmail provider integrations, POP support and S/MIME are follow-on work, not silent promises of initial feature parity. Their priority and scope must be confirmed before implementation.

AI assistance, hosted SaaS billing, a visual automation builder, mobile native apps, Elasticsearch and Kubernetes are outside the initial release. Basic follow-up and task rules are in scope; an AI provider is not required to operate MailLido.

