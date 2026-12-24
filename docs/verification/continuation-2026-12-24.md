# MailLido continuation — 2026-12-24

## Implemented scope

- `0d8334d`: private To/Cc/Bcc composition, saved recipient lists, Reply all, explicit text-only forwarding, weighted recipient limits, additional-recipient replies and targeted delivery-failure restrictions.
- `bc4b390`: source-aware task creation from conversations and sales opportunities; persisted link assertions in the browser workflow.
- `747c24d`: controlled task owner selection, terminal recipient restrictions across envelope roles, and the integrated campaign/reply/task/won-sales acceptance scenario.
- `64ac306`: operator block reviews serialize with queue creation; clearing a restriction cannot revive a pending group committed during an inbound failure report.

No production deployment, external-recipient mailing, live DNS/CA issuance or release publication was performed. Commits use the connected Lipskus identity.

## Verification evidence

[CI 51545450377](https://github.com/Lipskus/MailLido/actions/runs/51545450377) passed all seven jobs for the recipient-group implementation.

The first linked-task browser run [51546545876](https://github.com/Lipskus/MailLido/actions/runs/51546545876) failed when asynchronous options replaced the owner selector during interaction. Its trace and snapshot were inspected. The UI now retains that element, controls the selected owner and disables interaction until eligible assignees are available.

[CI 51547391877](https://github.com/Lipskus/MailLido/actions/runs/51547391877) passed all seven jobs for `747c24d`, including **121 PostgreSQL backend tests**, real Chromium against Django, production packaging/certificate reload, encrypted backup restoration and recipient isolation. The corresponding full local backend run passed **119 tests**, with **2 PostgreSQL-only tests skipped**. The final block-review refinement also passed the 9 targeted local role/restriction scenarios. Every subsequent push triggers the same seven GitHub jobs; a prior successful run never substitutes for exact-revision CI.

The cross-module scenario uses synthetic SMTP acceptance and MIME input. It verifies threading, sync replay, sequence stopping, assignment, idempotent conversion/task creation, won history, report totals and revoked mailbox access. Separate TLS SMTP tests verify transport behavior. Neither substitutes for real-provider acceptance.

## Remaining release boundaries

Outbound attachment uploads/full attachment forwarding, proactive reminders and optional tracking remain unimplemented; tracking stays disabled. Real SMTP/IMAP provider interoperability, public CA/Cloudflare DNS issuance and renewal, two-host/VPN/IPv6 reachability and first-release provenance verification still require designated infrastructure and accounts. No version 1.0 or production-readiness claim follows from this checkpoint.

The working tree must be clean after synchronization with the published commit. Keep application changes, regression tests and their limitations together in the repository; do not copy credentials or production message data into verification artifacts.
