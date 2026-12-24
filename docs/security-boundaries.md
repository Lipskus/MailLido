# Private core and public recipient service

Decision: 2026-12-24. This replaces the earlier shared-database/schema public-service design. These are implementation requirements, not a claim that the system is already secured or GDPR-certified.

## Deployment boundary

Use **two independently deployable Compose projects, preferably on separate hosts/VMs**, for the recommended production security profile. The configurator also supports an explicitly selected single-host profile with reduced isolation. These are two application zones, not necessarily two containers. See [installation profiles and risk analysis](installation-design.md).

| Zone | Processes and data | Network boundary |
| --- | --- | --- |
| Private core | React panel, Django API, workers, scheduler, private PostgreSQL, Redis, attachments and backups | VPN/private ingress or authenticated Cloudflare Access; origin bypass closed |
| Public recipient service | Minimal Django service, separate minimal PostgreSQL and HTTPS ingress | Public unsubscribe routes only; authenticated control routes require private-core client identity |

Separate Docker networks on one host are the supported lower-isolation profile, not equivalent to the two-host boundary: shared host/kernel/daemon compromise can cross it. Separate VMs still rely on their hypervisor. The public zone has no private network route, private database credentials, SMTP/IMAP credentials, Redis access, attachment mount, private backup or private decryption key.

The core initiates outbound HTTPS to the public control interface to provision opaque tokens and fetch events. The public service never initiates a callback into the core. Authenticate control calls with established mTLS/service-identity tooling; client credentials live only in the private zone. Public ingress cannot list or provision tokens/events. The public process/image contains no CRM models, private migrations, admin site or general-purpose private API.

```mermaid
flowchart TB
  R["Recipient"] -->|HTTPS confirmation| E["Public recipient service"]
  E --> P["Separate minimal database"]
  subgraph Private["Private environment"]
    C["Core API and workers"] --> D["CRM database and attachments"]
    U["Authenticated team"] --> C
  end
  C -->|"Outbound authenticated provision / pull / check"| E
```

Private does not mean air-gapped: mail transports and approved update services still need controlled outbound connectivity. Application login, CSRF/session security and object permissions remain required behind VPN/Cloudflare.

## Public data allowlist

Store only random opaque handles, token verifiers, purpose/locale, opt-out state, event identifiers, limited timestamps, delivery acknowledgments and protocol generation/cursors. The handle-to-contact/workspace mapping exists only in the private database. Do not expose internal sequential primary keys or derive handles from email addresses. Use standard library token generation and verification; no custom cryptographic construction.

Public storage and payloads must exclude email/name/company, message subject/body, campaign title, attachments, phone/address, credentials, private keys, CRM URLs and hashes of email addresses. A global non-personal public branding label is optional; no per-recipient personalization. Reject unknown fields and excessive payload sizes.

Token URLs are bearer capabilities: no token values in access logs, referrers, analytics, exception reports or third-party resources. Use no-store and no-referrer responses. Do not store raw recipient IP/user-agent in the application event database; use bounded transient rate-limit state. Reverse proxy, hosting and Cloudflare logging must also be configured with explicit minimization/retention. A compromised public server can still observe new requests, including source network metadata and submitted tokens.

This is **pseudonymisation**, not guaranteed anonymity: the controller can associate handles with people using the private mapping. Separate storage reduces exposure; it does not automatically remove GDPR obligations or make compromise harmless.

## Durable opt-out and sending gate

1. Before issuing a marketing link, the core provisions its random handle/token verifier in the public store and retains the private mapping. Registration is idempotent and contains no direct identifiers.
2. Public GET displays confirmation only. Confirm/one-click POST durably marks the handle opted out and appends an event in one public-database transaction. Only then show success. Repeat requests are idempotent. Return generic content without revealing whether a recipient exists.
3. A private worker pulls bounded event pages over its outbound authenticated connection. It validates schema/known handle, writes private suppression and cursor atomically, then acknowledges the page. A duplicate page is harmless; unknown handles never create contacts.
4. Immediately before every marketing submission, the worker requires a successful current public check for the relevant handle and reconciles public opt-outs into private suppression. A stale background-sync timestamp alone is insufficient. Core-side suppression always wins, even if public state later says otherwise.
5. If the required public check/database/protocol is unavailable or inconsistent, pause marketing sending. Genuine non-marketing correspondence can continue subject to its own scopes/transport state.
6. A check followed by external SMTP submission has a narrow race: a later opt-out cannot recall an already submitted message. Record timing and stop subsequent attempts; do not promise exactly instantaneous recall.

Public success does not depend on the core being online: the durable public opt-out is authoritative negative state and blocks marketing when the core reconnects. Event retention must not erase unacknowledged decisions. Acknowledgment may compact event history under the retention policy; it must not remove active opt-out state while links/mappings remain valid.

Restores and cursor/generation mismatches require pause and reconciliation, never automatic green status. Restore private and public state with documented reconciliation; private suppression cannot be overwritten by a stale public backup. Loss of unreplicated public decisions is an incident requiring review before marketing resumes.

## Compromise assumptions

| Scenario | Expected containment / remaining risk |
| --- | --- |
| Public database copied | No direct CRM identifiers or message content; handles, timestamps and linkability still exposed |
| Public app/host controlled | No route/credentials to CRM; attacker can observe requests, forge/drop opt-out events and deny service; pause, rotate/reprovision and reconcile |
| Host shared with core | Supported single-host profile, but host-compromise isolation is not claimed; public compromise may cross the common host boundary |
| Core application controlled | It may access decrypted working data; encryption at rest alone does not prevent this |
| Release publisher/workflow compromised | Image provenance alone does not prove code is benign; release controls and recovery remain necessary |

Do not treat a public response as arbitrary instructions: strict schemas, size limits, known protocol versions, no fetched code, no dynamic SQL/URLs from event payloads. Control replies contain no contact data. The core credential presented to the edge grants only edge operations, never access back into the core.

## Encryption, access and operations

- TLS on external and inter-host traffic using maintained implementations; validate peer identity. No custom encryption.
- Encrypt private disks/volumes and backups with established host/backup tooling. Database dump encryption is not a replacement for host isolation.
- Encrypt mailbox/provider secrets at application level with a maintained authenticated-encryption library and separately managed keys. Keep keys out of images, source control, database dumps and the public zone; define rotation and recovery before P2.
- Working contact/message data must be readable by authorized core services for CRM/search; do not claim end-to-end encryption against the core. Protect attachments, exports, logs and backups as well as database rows.
- Use maintained Django password/session protections, secure HttpOnly cookies, CSRF, optional per-user MFA for every role, rate limits and session revocation. Private infrastructure access does not bypass application roles.
- Containers run without unnecessary privilege/capabilities, with resource limits and read-only filesystems where practical. No Docker socket in either web application; no public database ports.
- Redact secrets, tokens and message bodies from logs. Authorize every object, export and attachment. Sanitize email HTML and block remote resources by default.
- Record retention, deletion/export procedures, recovery tests and incident response. Review external processors and log locations; technical separation alone is not full GDPR compliance.

## Optional tracking

Default deployment is unsubscribe-only. Future tracking must be an explicit capability with a separate data review. Never copy personalized destination URLs containing personal data into the public database. Only approved non-personal destination templates may be stored there; otherwise leave links unchanged and do not track them. Pixels/clicks still expose request metadata and are approximate observations. They do not gain access to CRM identities.

## Required boundary tests

P1: separate builds/settings/Compose networks, no public-to-private route or shared volume/secret, API roles/CSRF/session checks and secret-free images/logs.
P2: public schema/payload allowlist, unauthorized control access denied, durable opt-out with core offline, restart/replay/partial acknowledgment, unavailable-public-service sending block, cursor mismatch/restore reconciliation and no recipient disclosure.
P8: isolated-host deployment exercise, encrypted backup/key recovery, incident pause/reprovision procedure and scope-correct export/deletion.

Sources checked 2026-12-24: [GDPR, Recital 26 and Articles 4(5), 25, 32](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng), [Docker security boundaries](https://docs.docker.com/engine/security/). This design is a risk-reduction architecture, not a legal certification or a promise of zero data exposure.

## Certificate and identity-boundary amendment

Follow [certificate management](certificate-management.md) for the VPN-only private panel/public recipient profile, random non-personal handles, panel-driven ACME and isolated certificate execution. Public recipient application/database must never hold DNS API tokens, ACME account secrets or private-core certificate keys. Public gateway holds only its own TLS material. A database-only leak without external context must not reveal a contact mapping; do not promise anonymity against request observation or someone possessing an original email link.


## Optional MFA policy (2026-12-24)

The product owner changed MFA enrollment from mandatory for administrators to optional for every role. Password-only login is available while no confirmed device exists. Starting and cancelling enrollment does not enable MFA; the first successfully verified code does. Existing confirmed devices remain enabled and require a code or one-use recovery code. Recent-authentication checks, CSRF, role boundaries, throttling and session revocation remain enforced. Ownership transfer requires the existing Owner's recent authentication and another active workspace member, without forcing enrollment on the recipient; it revokes the recipient's existing sessions. Operator reset remains audited and revokes sessions/recovery codes. This policy supersedes historical mandatory-enrollment milestone descriptions.
