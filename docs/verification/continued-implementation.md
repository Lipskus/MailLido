# Continued implementation after P1

Development continues across P2–P8; P1 is not the stopping point. Existing design assets remain the accepted product direction.

The current change adds explicit purpose selection for individual messages, persistent all-outbound restrictions, manual trash retention and attachment quotas, private service diagnostics, editable draft campaigns with revision conflicts, snapshot previews, and administrator-triggered mailbox test messages. Test messages use the regular sending queue and are limited to the mailbox itself or operator-allowlisted addresses. SMTP 4xx and 5xx rejection codes are distinguished; neither is blindly retried, and uncertain outcomes require review.

Marketing requires the separate recipient service and honors opt-outs. Ordinary correspondence has no injected unsubscribe link or tracking. A global recipient block applies to both purposes and survives contact deletion/reimport. Clearing it requires recent administrator authentication and a reason; this never clears a marketing opt-out or resumes old queued intents. Classification is a declared purpose, not a way to bypass recipient restrictions.

Historical outgoing messages retain their declared purpose; old records without evidence remain unknown. Incoming messages are not automatically classified as marketing or correspondence.

Remaining release gates are tracked in the roadmap and P8 verification record. No actual recipient email, public DNS modification, real-CA issuance, production deployment or release publication has been performed by these tests.

The private first-run checklist separates current scoped SMTP/IMAP tests, confirmed MFA, recent task heartbeats, recipient initialization/pause and operator/database sending switches. It is read-only and never automatically enables sending. Public reachability, certificate trust, a controlled email/reply round trip and backup restoration remain explicit external checks; configuration alone cannot satisfy them.

## Remaining product work

The repository is not a finished production release. The accepted full inbox design still needs reply-all/forward recipient handling and outbound attachments; richer task links/reminders and optional tracking also remain open. Tracking stays disabled instead of inserting unverified resources or storing recipient-bearing redirect destinations in the public service. Real provider accounts, controlled CA/DNS validation, two-host ingress, and first-release provenance require external acceptance. Passing CI for implemented slices does not close these product or deployment gates.

Latest local verification of the follow-up implementation: 96 backend tests passed and two PostgreSQL-only concurrency tests skipped under SQLite; 25 focused contact/certificate/task/setup regressions passed; browser workflow passed with task edit/reopen and first-run evidence. GitHub executes the PostgreSQL-only tests and Docker checks independently.

[GitHub CI 51499823390](https://github.com/Lipskus/MailLido/actions/runs/51499823390) passed all seven jobs for `089386a5c6405992617c765cfa9f3d809b453418`, including PostgreSQL, first-run/task browser flows, isolated containers, mTLS integration, encrypted recovery and certificate gateway reload. A subsequent regression fix handles delayed archive/restore responses and the nested thread response used by task assignment.

[GitHub CI 51500392163](https://github.com/Lipskus/MailLido/actions/runs/51500392163) passed all seven jobs for `4824b6dcad3cc9e072982ad3ffd1174bc2bdb9b1`, including the deliberately delayed archive/restore regression. Private draft persistence is the following implementation slice.
