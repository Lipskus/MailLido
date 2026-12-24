# P4 campaign and sending implementation

Date: 2026-12-24. P4 remains in progress. The initial outbox slice passed all six jobs in [GitHub CI 51484805749](https://github.com/Lipskus/MailLido/actions/runs/51484805749).

Implemented: language variants with explicit fallback, fixed/per-contact resolution, private audience selection, plain correspondence and sanitized multipart marketing content, Tiptap editing, previews, immutable per-recipient snapshots, explicit preparation/start/pause/resume/cancel, sending windows/time zones and a shared mailbox daily cap. Marketing snapshots contain a provisioned unsubscribe capability and RFC 8058 headers. Ordinary correspondence has neither injected unsubscribe nor tracking.

A durable attempt is committed before SMTP. Duplicate tasks cannot claim a second attempt. SMTP acceptance is labelled accepted, never delivered. A connection lost during submission is unknown and receives no automatic retry. A worker killed after claiming is conservatively recovered to unknown after the stale-attempt window; recovery never automatically requeues that submission. Known failures also remain terminal in this slice.

Tests use actual local TLS SMTP fixtures for accepted/rejected/connection-loss outcomes, and fake transports for outbox policy/claim tests. PostgreSQL CI adds a simultaneous two-worker claim test. HTML sanitization rejects active content, external images and unsafe URLs; personalization is escaped in HTML. No test sends to real recipients.

The default mailbox cap is 20 attempts per UTC day; campaign limits may lower but cannot raise it. Attempt accounting includes failed/unknown submissions to avoid unsafe over-sending. Claims lock delivery control, campaign, mailbox, contact and intent in that order. Pause/cancel cannot recall a message already in flight.

Sequences now support up to five delayed follow-ups through the API. Human replies and identified delivery-status bounces cancel queued steps; out-of-office replies do not. Sender identity and mailbox configuration version are frozen at preparation. Changing the mailbox blocks submission of an older snapshot.

Sequence editing, allowed-address test messages, prepared snapshot previews, interrupted-outcome review and mailbox limit configuration are implemented. Campaign lists support scoped search and stable pagination. The initial-release retry policy is intentionally terminal for known failures and unknown outcomes; a new deliberate submission is a separate action, never an automatic retry. Real provider acceptance remains open. Saved-campaign variant/step tests are implemented in the current continuation. The business UI is implemented incrementally; it is not the final P0 layout/feature acceptance.

Public service readiness/initialization APIs and a periodic reconciliation task are present. They require operator-provided mTLS material and origins. Initialization refuses existing mappings/nonempty public history; generation recovery remains an explicit incident procedure, not automatic trust.
