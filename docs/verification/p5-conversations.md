# P5 conversations implementation

The inbox/sequence checkpoint passed all six jobs in [GitHub CI 51487998955](https://github.com/Lipskus/MailLido/actions/runs/51487998955), including 64 PostgreSQL backend tests. The earlier failed test closed a streaming response outside the test-client lifecycle; the regression now consumes the attachment body through the client.

Implemented: incremental read-only IMAP UID synchronization, UIDVALIDITY reset, bounded MIME literals, private attachment storage, sanitized HTML, mailbox-scoped threads, duplicate suppression, revision conflicts, read/unread, archive/trash/restore, local message/thread deletion, new plain correspondence and replies through the durable outbox. Remote mailbox messages are never expunged. Local tombstones prevent deleted content being re-imported. Ordinary messages have no injected unsubscribe or tracking.

Only Owner/Admin with explicit mailbox send access may permanently delete messages. Export requires Owner/Admin or an explicit Member export grant; Viewer export is denied. Deactivating a member removes mailbox grants. Reactivation does not restore access silently.

Matched human replies and delivery-status bounces stop queued sequence steps. Automatic replies do not. SMTP acceptance projects into conversation history without resending; periodic recovery repairs missing projections. Outbound request keys are idempotent and reject changed payloads.

Tests cover MIME sanitization, private attachment authorization, read-only IMAP commands, replay/UIDVALIDITY, local deletion and tombstones, revision conflicts, idempotent correspondence, replies/autoresponders/bounces and sequence delays. Browser CI exercises inbox read/archive/restore and a blocked reply through an unverified mailbox. All mail fixtures are synthetic.

Assignment, pagination, outbox review/recovery, storage quota/retention and Today are implemented. [Outbound attachments and explicit attachment forwarding](files-reminders-tracking.md) are implemented. Remaining: real-provider interoperability, full HTML-content forwarding, attachment malware integration and complete provider-backed contact-to-sale acceptance. These are not accepted as production-ready. Two-host recovery and certificate operations remain P8 gates.


Continued work adds conversation assignment restricted to active members with mailbox send permission, mine/unassigned/search filters, deterministic list paging and latest-message paging with access to older messages. Reply recipient selection uses the latest non-automatic inbound sender independently of the displayed page. Local tests verify scope, assignment rejection and page disjointness; the browser assigns the fixture conversation and filters it to the current user.

A delayed archive/restore response regression verifies that filters and mutation buttons wait for current thread data. Conversation mutations invalidate list/detail queries instead of refetching a cleared selection; this prevents stale revision submissions and empty-selection detail requests.

Private author-owned composer drafts now support partial text, save/reopen/delete and optimistic revisions. Mailbox access is rechecked on every read/write. Sending an unchanged saved draft consumes it atomically with the durable queue request; retrying the same request returns the existing intent. Failed preflight leaves the draft intact. Unsaved navigation warns, and composer fields are disabled during persistence. Drafts are stored in the private database, never browser local storage or the public service.

[Recipient groups and text forwarding](p5-recipient-groups.md) add To/Cc/Bcc, Reply all and private draft persistence for all recipient roles.
