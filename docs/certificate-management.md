# Panel-managed certificates and private/public identity separation

Status: implementation in progress, 2026-12-24. Private panel, constrained mTLS executor, HTTP-01/DNS-01 adapters, custom PEM deployment and host enrollment are implemented; live CA/provider and packaged executor acceptance remain open. Complements [installation design](installation-design.md) and [security boundaries](security-boundaries.md).

## Operator experience

Routine certificate management belongs in the private panel: **Ustawienia → Bezpieczeństwo i domeny → Certyfikaty**. The installation CLI remains responsible for bootstrap, service enrollment and emergency recovery; routine issuance and renewal must not require terminal use.

Show a separate row for each zone, hostname, TLS termination point and certificate owner. Display issuer, SANs, expiry, validation method, last renewal, next attempt, deployed fingerprint, deployment health and sanitized errors. Distinguish the Cloudflare edge certificate from the origin certificate and externally managed proxy certificates.

Administrator actions: add domain, select method, check configuration, preview changes, issue/install, retry, replace credential/certificate and inspect history. Require administrator role, recent authentication/MFA and CSRF protection. Secrets are write-only/masked; never provide private-key or API-token downloads. Do not retain secrets in browser storage, analytics or audit payloads.

| Choice | Validation | Intended use |
| --- | --- | --- |
| Let's Encrypt HTTP-01 | Public port 80 serves the ACME challenge path | Public gateway with reachable challenge route |
| Let's Encrypt DNS-01 / Cloudflare API | Create temporary TXT, wait for propagation, validate, remove owned TXT | Default for private VPN-only CRM; also supported for public service |
| Supplied certificate | Validate uploaded PEM certificate, key and chain | Custom CA or external certificate lifecycle |
| Existing gateway owner | Read-only status and documented external renewal | Existing Nginx, Caddy, Traefik or hosting panel |

For HTTP-01 expose only the required challenge route; never expose the CRM as a side effect. Reject wildcard requests with HTTP-01. For DNS-01 keep the private HTTPS listener VPN-only; no public A/AAAA route to the CRM is required. Public certificate hostnames can appear in certificate-transparency logs.

Use maintained ACME tooling, Certbot with a narrowly scoped, journaled Cloudflare API hook. Do not implement ACME or cryptographic primitives ourselves. Pin and test actual supported versions during implementation.

## Cloudflare DNS lifecycle

Use a dedicated API token limited to DNS editing in the required zone, not the Global API Key. A zone-wide DNS token can affect more than challenge TXT records: application allowlisting is not provider-enforced record-level permission. Prefer a separate delegated validation zone where supported by the selected adapter and tested end to end; do not assume CNAME following is automatic in every ACME plugin.

The certificate worker must:

1. Validate configured hostname/zone ownership, credential scope and certificate target against the installation allowlist.
2. Persist a job ID and create the required TXT value at the ACME challenge name.
3. Wait for configured propagation and check DNS visibility before requesting validation; report timeout without rapid repeated issuance.
4. Keep simultaneous TXT values for other active challenges intact.
5. Clean up only the record/value created by this job, after success or failure. Journal cleanup retries after crashes; never delete all TXT values at a challenge name.
6. Validate the returned certificate and deploy it using staged replacement, graceful reload and a real connection check.

Use locks per certificate/challenge, bounded retries, ACME staging for integration tests and CA-directed retry timing. Renew automatically before expiry using maintained client scheduling; do not hardcode a certificate lifetime or assume an open browser session. Alert on renewal or deployment failure, credential expiry and cleanup failure. A newly issued certificate is not “installed” until the actual endpoint serves it.

## Execution boundary and bootstrap

The Django web process must not receive root, a Docker socket, arbitrary shell execution or unrestricted proxy configuration writes. Panel actions create typed, audited jobs for an enrolled certificate executor using an allowlist of domains, destinations and operations. No arbitrary commands, URLs or filesystem paths from a browser request.

Keep DNS API credentials and ACME account secrets in a dedicated protected secret store accessible to the certificate executor, outside the public recipient app/database and ordinary CRM records. Panel entry uses an authenticated encrypted secret-ingestion path; the API must not log or persist the raw value in job payloads. Scope each enrollment to one installation and zone. The executor has narrowly defined file-install/reload privileges, not a generic host-management API.

For two-host deployments, private management initiates authenticated delivery to a constrained public certificate deployment endpoint. This is separate from recipient routes and provides no route back into CRM. Public gateway receives only its own leaf key/certificate, not the private gateway key, DNS token or ACME account key. Certificate keys never enter the public application database. Baseline container counts in the installation design exclude this optional isolated management role.

If private management is offline, show missed renewal/deployment alerts when available; the public gateway continues with its currently valid certificate. Document expiry recovery. An externally managed public gateway can renew independently using its own isolated certificate owner.

Initial trusted HTTPS must exist before entering DNS tokens in the panel. Bootstrap via CLI-provisioned DNS-01, a trusted existing proxy or an internal CA trusted by the administrator. Do not require sending credentials through untrusted HTTP or bypassing certificate errors. Keep CLI recovery available if a certificate expires or the panel is unavailable. Reuse shared validation/planning logic between UI and CLI.

## Required private/public profile

The requested default is private CRM reachable only over LAN/VPN/NetBird, with application authentication, and a separate public recipient interface. Cloudflare Access remains an optional alternative profile, not a requirement for the VPN-only setup.

Public persistent data must contain only opaque randomly generated handles/verifiers, opt-out state and the minimal protocol metadata already allowlisted in the security design. Use standard secure random generation, at least 128 bits of entropy, and separate handles by purpose; never derive public identifiers from emails, names, sequential CRM IDs or an encoded personal payload. Token/verifier handling uses maintained libraries.

Only the private database maps handles to contacts. Public pages, APIs and errors never echo names, email addresses, CRM IDs or message content. Do not share session cookies, volumes, backup locations, secrets or private database credentials across zones. Minimize linkability and retention; logs must not record full token URLs, query strings or request bodies. Apply the same review to gateway, CDN and observability providers.

A public database leak alone must not supply a contact mapping. This is **pseudonymisation**, not a guarantee of anonymity: someone with the original email can associate its link, and a compromised live server can observe request IPs/timing and interfere with opt-outs. The public TLS endpoint necessarily holds its own TLS material. No claim that an entire host contains literally nothing but random IDs is valid. Two-host isolation remains recommended; single-host Docker isolation cannot contain every host compromise.

## Acceptance evidence

- HTTP-01 issuance/renewal with only the challenge route reachable; occupied port, challenge failure and wildcard rejection.
- DNS-01 issuance/renewal while private panel ports remain unreachable publicly; scoped Cloudflare token and record cleanup on success/failure/crash.
- Concurrent challenge values preserved; wrong zone, revoked token and slow propagation handled without destructive DNS changes.
- UI permissions, CSRF, recent authentication, secret redaction, domain/path allowlists and rejected arbitrary jobs.
- Scheduler works without an open panel; deployment failure keeps the last valid certificate; expired-panel CLI recovery documented.
- Two-host delivery contains only public-zone certificate material; public app cannot access DNS/ACME/private-zone secrets.
- Public DB/export/log fixtures contain no contact mapping or direct personal identifiers; external IPv4/IPv6 reachability checks confirm private ingress is hidden.
- End-to-end issuance and installation evidence must be recorded before this feature is marked complete.

## Sources

Official references checked 2026-12-24:

- [Let's Encrypt challenge types](https://letsencrypt.org/docs/challenge-types/)
- [Certbot Cloudflare DNS plugin and token permissions](https://certbot-dns-cloudflare.readthedocs.io/en/stable/)
