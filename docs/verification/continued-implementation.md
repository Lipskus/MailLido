# Continued implementation after P1

Development continues across P2–P8; P1 is not the stopping point. Existing design assets remain the accepted product direction.

The current change adds explicit purpose selection for individual messages, persistent all-outbound restrictions, manual trash retention and attachment quotas, private service diagnostics, editable draft campaigns with revision conflicts, snapshot previews, and administrator-triggered mailbox test messages. Test messages use the regular sending queue and are limited to the mailbox itself or operator-allowlisted addresses. SMTP 4xx and 5xx rejection codes are distinguished; neither is blindly retried, and uncertain outcomes require review.

Marketing requires the separate recipient service and honors opt-outs. Ordinary correspondence has no injected unsubscribe link or tracking. A global recipient block applies to both purposes and survives contact deletion/reimport. Clearing it requires recent administrator authentication and a reason; this never clears a marketing opt-out or resumes old queued intents. Classification is a declared purpose, not a way to bypass recipient restrictions.

Historical outgoing messages retain their declared purpose; old records without evidence remain unknown. Incoming messages are not automatically classified as marketing or correspondence.

Remaining release gates are tracked in the roadmap and P8 verification record. No actual recipient email, public DNS modification, real-CA issuance, production deployment or release publication has been performed by these tests.

The private first-run checklist separates current scoped SMTP/IMAP tests, confirmed MFA, recent task heartbeats, recipient initialization/pause and operator/database sending switches. It is read-only and never automatically enables sending. Public reachability, certificate trust, a controlled email/reply round trip and backup restoration remain explicit external checks; configuration alone cannot satisfy them.
