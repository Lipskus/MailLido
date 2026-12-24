# Testing and release acceptance

> Historical baseline. Use the [restart roadmap](roadmap.md) and [target architecture](restart/architecture.md) for new work. Existing tests and safety obligations remain in force.

Status: required gates for the first production release. Fixture and CI evidence is recorded in the [continuation verification](verification/continuation-2026-12-24.md); it does not close the live-provider or deployment gates below. P0 static asset evidence is recorded in [design/review.md](design/review.md).

Use pytest for backend/domain/integration behavior and Playwright for browser workflows. Run integration tests against PostgreSQL and Redis, not database substitutes that hide locking differences. Add focused frontend checks where they protect component behavior.

Default CI uses a mail sink or simulated providers. External-provider checks use designated test accounts and recipients. Tests must never send to imported real contacts by accident.

## Required acceptance matrix

| Area | Evidence required | Milestone |
| --- | --- | --- |
| Authentication/permissions | Anonymous access denied; role and object boundaries enforced on reads, writes and exports | P1 |
| Public/private boundary | Separate deployments/databases; no public-to-private route/credential; public data allowlist and protected control endpoints | P1/P2 |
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

## Additional gates from the approved P0 amendments

| Area | Evidence required | Milestone |
| --- | --- | --- |
| Ordinary correspondence | Plain text body/signature preserved; no injected unsubscribe/header/pixel; public-service absence does not block legitimate correspondence | P2/P5 |
| Purpose and preference scope | Individual marketing and campaigns honor opt-out; all-outbound blocks affect both modes; UI/API agree | P3/P5 |
| Isolated opt-out | Core offline during public confirmation; durable public state, replay-safe private reconciliation; failed current checks pause marketing | P2 |
| Public compromise containment | Public image/config/DB/log fixtures contain no private identity/content/credentials; no private route; malformed control payloads rejected | P1/P2 |
| Recovery consistency | Public/private restore or cursor-generation mismatch pauses marketing; private suppression never cleared by stale public state | P2/P8 |
| Update trust and recovery | Manifest/image provenance and identity checked; mismatch rejected; interrupted update, incompatible schema and core/public version mismatch recover safely | P8 |

## Installer and certificate acceptance

The [installation matrix](installation-design.md#supported-combinations-and-acceptance) is part of the P8 gate. Verify single-host and two-host deployments, explicit profile risk labels, protected private ingress, recipient access without login challenges, custom/renewed certificates, IPv4/IPv6 port exposure, existing-proxy preservation and interrupted/repeated apply. An unsupported or untested provider/certificate combination must not display readiness as passed.

Host encryption status must be based on evidence or labeled external/unknown; the installer must not reformat an existing disk to satisfy a checkbox. Changes to DNS, Access, VPN policies and existing gateways must be scoped to the concrete installation plan and preserve administrative recovery access.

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

## Panel-managed ACME gate

P8 must satisfy the [certificate acceptance scenarios](certificate-management.md#acceptance-evidence), including HTTP-01, Cloudflare DNS-01 without public CRM exposure, automatic renewal, scoped secret storage, crash-safe TXT cleanup, constrained certificate deployment and panel-independent recovery. Documentation is not evidence that these flows run.


## Implementation audit and external handoff

The [roadmap closeout record](verification/roadmap-closeout.md) maps remaining implementation work to tests and lists the concrete provider/host/domain/release inputs needed for live acceptance. CLI release discovery does not confer trust, a public probe from the CRM is not an external-network test, and cancelled imports retain completed chunks.

The [offline acceptance evidence index](verification/offline-acceptance.md) maps each requirement to executable suites and identifies the remaining live/manual checks. Full axe scan JSON and 32 module screenshots are retained with each browser CI artifact.
