# Initial roles and access model

P0 decision for P1 implementation. One organization per installation. Role and mailbox grants are independent. “Owner” of a record is an assignment, not a bypass of authorization.

| Capability | Owner | Admin | Member | Viewer |
| --- | --- | --- | --- | --- |
| Read shared contacts, companies, groups, sales | Yes | Yes | Yes | Yes |
| Create/edit contacts, companies, deals, tasks | Yes | Yes | Yes | No |
| Import contacts | Yes | Yes | Yes | No |
| Bulk export contacts/reports | Yes | Yes | Only with explicit export grant | No |
| Read mailbox content/attachments/search results | Only granted mailboxes | Only granted mailboxes | Only granted mailboxes | Only granted mailboxes |
| Reply, compose, archive/trash | Granted mailboxes | Granted mailboxes | Granted mailboxes | No |
| Campaign draft/start/pause | Granted sending mailbox | Granted sending mailbox | Granted sending mailbox | No |
| View campaign recipient ledger | Granted mailbox | Granted mailbox | Granted mailbox | Granted mailbox, read only |
| Configure mailbox and assign access | Yes | Yes | No | No |
| Add suppression | Yes | Yes | Yes | No |
| Remove manual suppression after review | Yes | Yes | No | No |
| Override recipient unsubscribe | No normal UI action | No normal UI action | No | No |
| Permanently purge local messages | Yes, granted mailbox | Yes, granted mailbox | No | No |
| Change workspace/public services/footers | Yes | Yes | No | No |
| Invite Member/Viewer, manage their mailbox grants | Yes | Yes | No | No |
| Grant Admin, transfer ownership | Yes | No | No | No |
| Backup create/download/restore; organization audit export | Yes | No | No | No |
| Own profile, theme and UI language | Yes | Yes | Yes | Yes |

Owner/Admin can administer mailbox access but do not silently receive message-content access: self-grant is explicit and audited. Reports, notifications, search, attachments, export jobs and counts apply the same scope as normal reads. Shared contact timelines hide inaccessible message bodies and subjects; no hidden-data leakage in previews.

There must always be one active owner. Ownership transfer requires a selected active user and reauthentication; the old owner becomes Admin after confirmation. Owner cannot remove/demote the last owner through a role dropdown. Admin cannot change Owner/Admin memberships or self-promote. Deactivation revokes sessions and mailbox grants; historical actor names remain attributable.

Invitations have pending/expired/accepted/revoked states. Sending an invitation is an explicit action; resend is rate-limited. Never display tokens in audit logs. Access changes take effect on the server immediately; open tabs handle a subsequent 403 without retaining inaccessible cached content.

Permanent local deletion requires object-level permission and a confirmation. It does not remove independent suppression records, send-attempt evidence or the minimal audit trail required by the configured retention policy. No remote IMAP deletion is implied.

Unauthorized controls are hidden for unavailable capabilities; disabled controls explain unmet prerequisites, not authorization. 403 pages say “Nie masz dostępu do tego widoku” and offer return/navigation without revealing object details. Every write and export needs backend checks; frontend visibility is not enforcement.

