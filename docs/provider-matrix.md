# Mail transport capability and acceptance matrix

This matrix describes MailLido's implemented adapters, not a promise that a named provider permits a particular authentication method.

| Path | Implemented | Automated evidence | Live-provider status |
| --- | --- | --- | --- |
| SMTP with implicit TLS | Yes, certificate/hostname validation and password login | Loopback TLS authentication, wrong password, certificate refusal, envelope/MIME submission | Designated account required |
| SMTP with STARTTLS | Yes; encryption required before login | Loopback upgrade and refusal scenarios | Designated account required |
| IMAP with implicit TLS / STARTTLS | Yes; read-only incremental UID sync | Loopback login, MIME parsing, UIDVALIDITY/replay and failure tests | Designated account required |
| OAuth/XOAUTH2, Microsoft Graph, Gmail API | No dedicated adapter/token lifecycle in this release scope | None; UI must not claim support | Post-release work |
| POP | Not implemented | None | Not qualified |
| Outbound S/MIME signing | [Operator enrollment](mail-signing.md), SMTP only | backend/tests/test_signing.py: OpenSSL verification and invalid-key refusal | Live client verification pending; no encryption or inbound verification |

Multiple independent mailboxes of the supported SMTP/IMAP type are supported. Password storage is encrypted in the private zone. Host policy must explicitly allow private mail servers; TLS verification cannot be disabled. Saving does not establish readiness: both checks for the current configuration must pass within 24 hours before preparation.

Do not enter OAuth bearer tokens into password fields and call that provider integration. Provider policy, app-password availability, organization restrictions and access methods must be verified for the actual test account before acceptance. No successful Gmail/Microsoft/provider login is asserted by CI.

Acceptance record: tested commit, provider/account class (redacted), permitted authentication method, inbound/outbound test timestamps, explicit test recipient, provider-confirmed receipt, reply sync/replay, certificate/authentication failure result and sanitized logs. Never commit credentials or real message content.
