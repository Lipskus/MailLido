# Testing and release acceptance

Status: planned gates for the first production release. No application test results are claimed by this document. P0 static asset evidence is recorded in [design/review.md](design/review.md).

Use pytest for backend/domain/integration behavior and Playwright for browser workflows. Run integration tests against PostgreSQL and Redis, not database substitutes that hide locking differences. Add focused frontend checks where they protect component behavior.

Default CI uses a mail sink or simulated providers. External-provider checks use designated test accounts and recipients. Tests must never send to imported real contacts by accident.

## Required acceptance matrix

| Area | Evidence required | Milestone |
| --- | --- | --- |
| Authentication/permissions | Anonymous access denied; role and object boundaries enforced on reads, writes and exports | P1 |
| Public/private boundary | Only designated public routes reachable; restricted DB role cannot read private mailbox/message data | P2 |
| Mailbox setup | Bad credentials, TLS failure and timeout show distinct results; save does not imply tested; retest updates status | P2 |
| Opt-out | Durable confirmation, idempotent repeated requests, suppression honored during delayed event processing and re-import | P2/P3 |
| Contacts/import | Mapping preview, duplicate policy, malformed rows, cancellation/retry and export correctness | P3 |
| Languages | Correct subject/body/footer for each selected language; explicit unknown/missing-variant fallback behavior | P4 |
| Sending reliability | Duplicate task delivery, concurrent workers, crash before/after submission, broker loss and scheduler restart | P4 |
| Unknown outcomes | Ambiguous SMTP acceptance is visible and not blindly retried; operator action records duplicate risk | P4 |
| Scheduling | Limits, pause/cancel, time zones, daylight-saving changes and due-message recovery | P4 |
| Inbox | Incremental sync replay, UIDVALIDITY changes, threading, malformed MIME and concurrent replies | P5 |
| Message safety | Sanitized HTML, blocked remote images by default, safe attachment responses and secret-free logs | P5 |
| Archive/deletion | Archive/restore/trash/permanent deletion follow documented local/remote semantics and retention | P5 |
| Sales | Reply-to-opportunity workflow, permissions, stage history and idempotent rule effects | P6 |
| Reports | Known event fixtures reconcile totals; duplicate events do not inflate metrics; disabled tracking is explicit | P7 |
| UI | Long names/translations, narrow layouts, zoom, keyboard/focus, dark mode and error/empty/loading states | P0–P8 |
| Operations | Clean install, public URL failure, worker outage, backup, clean-host restore and migration/update recovery | P8 |

## End-to-end release scenario

1. Install on a clean host and create the administrator and a second user.
2. Configure private workspace access and the public recipient endpoint.
3. Add a test mailbox; run inbound/outbound checks and a deliberate test send.
4. Import a small designated audience with at least two languages, an unknown language and a suppressed address.
5. Preview all language paths; confirm unresolved required content blocks launch.
6. Launch a controlled sequence; pause/resume it and verify mailbox limits.
7. Receive a reply and an opt-out; confirm eligible follow-ups stop.
8. Assign the conversation, reply, archive and restore it, then create an opportunity and task.
9. Verify campaign and sales reports against the underlying event history.
10. Back up, restore on a separate clean instance and verify files, configuration, permissions and suppression.
11. Confirm restored scheduling starts paused until reviewed, avoiding accidental resend after recovery.
12. Exercise the supported update and recovery path.

## Release evidence

Store actual results with the tested commit, environment, commands/scenarios, pass/fail outcome and known limitations. Include provider-specific checks and restore evidence. Redact secrets and personal message content from logs and screenshots.

Release requires relevant CI checks, browser workflow evidence and a successful recovery exercise. Documentation-only changes require link/consistency checks, not a fabricated application test run.

