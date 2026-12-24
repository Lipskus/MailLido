# P2 implementation evidence

Date: 2026-12-24. P2 is in progress; this is not production acceptance.

## Implemented

- Mailbox creation, encrypted configuration, separate SMTP/IMAP checks before and after saving, and versioned results. Saving never marks a mailbox ready; both current configuration checks must pass. Changing configuration invalidates old checks. A concurrent old check cannot mark a new configuration ready.
- Standard-library SMTP/IMAP adapters for implicit TLS and STARTTLS with certificate validation. DNS answers are validated before connecting to a pinned resolved address; private destinations require an operator-managed hostname allowlist. No insecure TLS switch or plaintext password mode.
- PL/EN mailbox screen with independent test results, timestamps and explicit errors. Mailbox object access remains grant-based.
- Public recipient GET confirmation and durable POST opt-out, including the RFC 8058 form body. Public storage contains opaque handles/verifiers, locale, expiry and event cursors only. GET does not opt out. Repeated confirmation/provisioning never clears suppression.
- Separate control listener with mandatory client certificates. Public recipient routes never mount the control API. The dedicated client CA must issue certificates only to authorized core clients; a general-purpose/public CA is not suitable.
- Outbound core mTLS client, strict response contracts, atomic suppression/cursor reconciliation, acknowledgments after commit and current public pre-send checks. Unknown handles, protocol/cursor changes or unavailable public service pause marketing. Suppression remains sticky across restored public state.
- Encryption-key rotation includes mailbox credentials and private recipient link tokens.

## Automated verification

Python tests cover configuration invalidation/races, DNS destination restrictions, real loopback SMTP and IMAP authentication over TLS/STARTTLS, wrong passwords and untrusted certificates. Public tests start the real Gunicorn mTLS listener and verify that a missing client certificate cannot be replaced with forged headers. Functional tests also cover expired links, duplicate opt-outs, event order, unknown payload fields, stale generations and acknowledgment failure after a committed suppression.

These tests run in the existing GitHub Actions jobs on push/PR. The first remote run [51481834116](https://github.com/Lipskus/MailLido/actions/runs/51481834116) passed all five jobs for dbb2155. Local TLS fixtures use temporary test certificates and only loopback sockets. No real-recipient messages were sent.

## Remaining P2 gates

- The [implemented capability matrix](../provider-matrix.md) is available; designated account acceptance remains open. OAuth-specific adapters remain separately scoped; current SMTP/IMAP tests use TLS password authentication. Test messages, configuration editing and grant management are implemented.
- Production acceptance of scheduled synchronization, private-panel readiness, recovery and control-listener packaging. The independent CI job exercises real core-to-public mTLS provisioning/reconciliation, recipient confirmation, duplicate pages and control outage using isolated temporary databases/processes. Its remote run [51483343093](https://github.com/Lipskus/MailLido/actions/runs/51483343093) passed.
- Designated real-provider credentials/account acceptance. No such credentials are available in this workspace; proceed with other implementation work while this acceptance remains open.
- Production two-host networking, certificate lifecycle and restore drills remain P8. Never interpret local fixtures or same-host CI as those deployment checks.

The public service does not store raw recipient tokens, IP addresses, user agents or contact identity. Hosting/proxy request metadata still requires a separate retention policy. The control client does not inherit outbound proxy environment variables, follow redirects or disable TLS verification.
