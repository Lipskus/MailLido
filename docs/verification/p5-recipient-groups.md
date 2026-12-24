# Recipient groups, Reply all and text forwarding

Ordinary correspondence accepts one primary To address plus additional To, Cc and Bcc addresses, with at most 20 unique addresses across all roles. Case-insensitive duplicates and header injection are rejected. Multi-recipient marketing must use campaigns so each recipient retains an individual opt-out capability and preference check.

The private send intent snapshots all envelope recipients, roles and identity keys. Queue creation and the final claim check every recipient for active contact state and all-outbound restrictions. The mailbox daily cap counts envelope recipients, including Bcc and failed or uncertain attempts. Each shared message has one durable attempt and Message-ID; reports count message attempts, while the outbox shows the recipient count. SMTP acceptance is not evidence of delivery.

For shared messages, SMTP checks every RCPT response before DATA. If any recipient is rejected, the client resets the transaction and sends no message body to any recipient. Once DATA begins, a lost connection remains unknown and is never automatically retried. Bcc addresses are carried only in the SMTP envelope and private CRM records, not MIME headers. Private drafts retain all recipient roles and revision checks.

Incoming To/Cc headers are retained separately. Reply all uses the latest non-automatic incoming message, independently of message pagination, deduplicates addresses and excludes the sending mailbox. Bcc recipients are never inferred for Reply all. Replies from additional recipients join the existing conversation and record a reply event. A matching delivery failure blocks the failed identity, without blocking successful co-recipients.

Forward text creates a new, editable ordinary-message draft, with the original sender, time and text. A known marketing message retains its marketing purpose. This action explicitly does not forward attachments or HTML-only content; the latter cannot use the text-forward action. The later [outbound-file continuation](files-reminders-tracking.md) adds uploads and an explicit source attachment picker; text forwarding still does not silently attach files.

Tests cover ordinary/marketing boundaries, duplicate addresses, Bcc secrecy, recipient-wide blocking, weighted limits, additional-recipient replies and DSNs. Both a protocol double and actual loopback TLS SMTP fixtures exercise envelope rejection before DATA, DATA rejection and uncertain connection loss. Browser coverage exercises Reply all, additional To/Cc/Bcc draft persistence, self-address exclusion and text forwarding. No external recipients are used.

## Recipient restriction lifecycle

Archiving/trashing a contact (including a bulk change), applying an outbound block or ingesting a matched delivery failure stops all still-queued messages that include that identity in To, Cc or Bcc. Clearing a block or restoring the contact never revives those intents. A worker also terminally cancels a queued message if an envelope contact is missing or inactive. Already-claimed SMTP submissions cannot be recalled; these changes do not claim otherwise.

The production PostgreSQL update includes the primary contact and JSON envelope identity membership. The SQLite development fallback uses bounded UUID pages. Regression tests exercise all three additional-recipient roles through individual archive, bulk trash and block/clear, preserving unrelated queued mail. Delivery failure coverage verifies cancellation of another queued group with the failed recipient in Bcc.

Operator block/clear changes serialize with queue creation using the workspace lock before the contact lock. Clearing an existing block also stops any pending group committed during a concurrent inbound failure report; it is not an implicit retry action. Regression cases model such a pending row for each recipient role. Bulk contact locks use stable primary-key order, matching group claims.
