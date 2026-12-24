# Installation profiles, configurator and deployment risk analysis

Design decision: 2026-12-24. Status: installation design, not an available installer or tested production deployment. This expands the two-zone architecture to support single-host and multi-host installations without claiming equivalent isolation.

## Recommended model

Provide a **Python CLI configurator** with an interactive wizard and a versioned declarative configuration for unattended use. Separate three independent choices: placement of services, ingress/access method and TLS/certificate ownership. Do not offer a single ambiguous “Cloudflare enabled” toggle.

Recommended production profile: private core on one host, minimal public recipient service on another. An explicitly selected single-host profile remains supported for small installations, with its shared-host risk shown in the plan. More machines are not automatically high availability.

## Topology choices

| Profile | Placement | Suitable use | Residual risk / cost |
| --- | --- | --- | --- |
| Single host | Two Compose projects, separate databases, networks, volumes and secrets on one Docker host | Small deployment or evaluation | Host/kernel/daemon compromise or host loss can affect both zones; no strong host-compromise boundary |
| Two hosts — recommended | Private core stack on A, public stack on B; core initiates authenticated calls to B | Production with meaningful data separation | Two systems to maintain; core/public protocol and opt-out synchronization must be monitored |
| Advanced multi-host | Two zones preserved; explicitly external private/public databases or separate worker hosts | Existing managed infrastructure or measured scaling need | More credentials, TLS links, backups and failure modes; not automatic HA |
| Development | Local services/mail sink, synthetic data and separate test secrets | Local development | Must never be mislabeled as production; public exposure and real recipients disabled |

Separate VMs on one physical host isolate guest kernels but retain hypervisor, administrator and hardware failure dependencies. For stronger separation use separate trust/administration boundaries as appropriate.

### Process count

A baseline full installation is approximately **nine long-running containers**, not two: six core roles and three public roles. The count is a packaging proposal, not a feature requirement.

| Zone | Role | Why |
| --- | --- | --- |
| Core | Gateway/static web server | Serve compiled frontend; route private API; terminate TLS if managed locally |
| Core | Django API | Authentication and CRM operations |
| Core | Celery worker | Imports, synchronization, send jobs |
| Core | Scheduler | One active scheduler enqueuing durable due work |
| Core | PostgreSQL | Private authoritative data |
| Core | Redis | Broker/disposable coordination |
| Public | Gateway | TLS and strict routing for recipient/control endpoints |
| Public | Minimal application | Opt-out confirmation and constrained control protocol |
| Public | Separate PostgreSQL | Opaque handles, durable opt-out state and limited event metadata |

The API, worker and scheduler can reuse one backend image. Number of images differs from number of containers; the release manifest must enumerate all runtime roles, including a separate frontend/gateway artifact if used. Optional cloudflared connectors add processes/containers. A NetBird client may run on the host; installing an entire self-hosted NetBird management stack is not an implicit dependency of MailLido.

A reverse-proxy **function** is needed in the supported HTTP deployment model, but a new proxy container is not mandatory if an existing Nginx/Caddy/Traefik or hosting-panel proxy already performs it. The configurator offers managed gateway or existing gateway. It must not replace aaPanel's Nginx configuration or bind occupied 80/443 ports. Reusing an ingress gateway does not justify giving it database credentials.

## Access and network profiles

| Private panel access | Configuration | Required checks |
| --- | --- | --- |
| LAN / existing VPN | Bind gateway only to the selected internal/VPN address; private DNS | No public address binding or alternate IPv6 ingress; application login remains required |
| NetBird | Use existing management enrollment, named group and narrow HTTPS access policy | Remove/replace broad starter all-to-all policy after testing intended access; no public-host route into CRM subnets |
| Cloudflare Tunnel + Access | Dedicated private-panel tunnel/hostname and deny-by-default Access policy | Tunnel alone is not user authorization; validate Access assertion/audience at trusted ingress and retain app authentication |
| Cloudflare proxied DNS + Access | HTTPS origin, verified certificate, closed origin bypass, application Access policy | Require HTTPS, Full (strict), restricted origin reachability and trusted proxy identity; DNS proxying alone does not hide the panel |
| Combined access | Explicitly model each allowed path, e.g. NetBird direct plus Access fallback | Both paths must enforce intended identity controls; fallback cannot silently bypass a mandatory Access policy |

Cloudflare as DNS-only is distinct from its HTTP reverse proxy and from Tunnel/Access. NetBird is a VPN-based access option, not another application encryption layer that replaces HTTPS.

Public recipient endpoints remain reachable by recipients without VPN, team login, Access prompts or interactive bot challenges. Keep confirmation GET and standards-compatible one-click POST functional. Do not apply a blanket challenge/cache rule to unsubscribe routes. Use appropriate rate/size limits and durable writes. Authentication applies to the separate control interface, not to the public opt-out action.

Use separate hostnames such as private `crm.example.test`, public `links.example.test`, and restricted `control.example.test`. These are examples, not domain registrations. Avoid broad cookie domains, shared session secrets, a public CRM path prefix or wildcard tunnel rules forwarding unknown hostnames to the core.

### Inter-zone control traffic

Default: private core initiates HTTPS to the public service's constrained control endpoint, authenticated using maintained mTLS/service-identity tooling. The endpoint exposes only provisioning, event pull/acknowledgment, opt-out checks and version/health information. It has no CRM read interface.

Choose one explicit control path:

- Direct/restricted HTTPS with mTLS terminating at the public gateway; allow the private host's egress source where stable. Recipient ingress can independently be behind Cloudflare.
- Narrow VPN route to the public control listener, with directional policy allowing core → control only; the public host gains no general access to the private LAN.
- Cloudflare-fronted control using separately configured service authentication and validated Access identity. This is a different adapter: client mTLS at Cloudflare does **not** transparently become the same client TLS connection at the origin. Do not trust unvalidated certificate/identity headers.

Do not force a browser login challenge on background synchronization. Under a single-host profile, generate a deliberately scoped control path and test reachability from the worker namespace; host loopback is not container loopback. Never join both databases and applications to one broad common network merely to make synchronization work.

For a split deployment, Compose service-name DNS and local volumes do not span hosts. Use explicit endpoints, certificate trust and per-host secret references. External PostgreSQL/Redis connections need supported authenticated TLS and network restrictions; the public zone never receives private DSNs.

### Port policy

Only required gateway interfaces are published. PostgreSQL, Redis, worker, scheduler and application backend ports have no general host publication. Public HTTPS is normally 443; 80 is optional for an explicitly selected ACME HTTP challenge or redirect. Tunnel deployments may need no inbound public origin ports. VPN/tunnel client egress requirements are detected/documented from their actual chosen configuration.

Check IPv4 **and IPv6**, Docker's selected firewall backend, host firewall and provider firewall. A green UFW status is not evidence that Docker-published ports are private. Do not disable Docker-managed firewall behavior or assume iptables-specific chains exist when using another supported backend. Never flush the host ruleset. Preserve SSH/admin recovery access.

## TLS and certificates

TLS protects transport; disk/backup encryption and secret encryption are separate controls with separate recovery keys. A custom origin certificate does not hide HTTP contents from a reverse proxy that terminates TLS.

| Mode | Browser-facing connection | Origin / internal connection | Renewal responsibility |
| --- | --- | --- | --- |
| Direct public HTTPS | Publicly trusted ACME or supplied public-CA certificate | Gateway to backend on isolated local network, or verified TLS when remote | Managed ACME timer or certificate owner |
| Private VPN/LAN HTTPS | Public-CA certificate obtained via DNS-01, or internal CA trusted by clients | Verified TLS where traffic crosses hosts | DNS credential owner or internal PKI |
| Cloudflare proxied HTTPS | Cloudflare edge certificate | HTTPS with validated origin certificate; Full (strict) plus HTTPS enforcement | Edge managed by Cloudflare; origin monitored/renewed separately |
| Cloudflare Tunnel | Cloudflare edge certificate and encrypted tunnel | Explicit HTTPS service URL with hostname/CA validation; custom CA pool if needed | Edge and local origin managed independently |
| Existing reverse proxy | Certificate supplied/managed by that proxy | Declared trusted upstream path; verified TLS for remote backend | Existing operator, with configurator expiry/health check |
| Custom PEM certificate | Only where the actual connecting client trusts its issuer | Full chain and matching hostname required | External renewal or controlled replacement hook |

Cloudflare Origin CA is suitable for the Cloudflare-to-origin leg, not as the browser-trusted certificate for direct VPN access. For dual VPN and Cloudflare access, use a certificate trusted on both intended paths or separate listeners/certificates. A private self-signed leaf must not be accepted by disabling verification: configure an appropriate trusted CA and hostname instead.

DNS-01 can obtain a certificate for a private HTTPS endpoint without publishing its web port. Use a narrowly scoped DNS API token, preferably with delegated challenge records when appropriate. HTTP-01 requires public port 80; never open the CRM just to obtain a certificate. Public certificate names may appear in certificate-transparency records; private routing is not hostname secrecy.

For Tunnel HTTPS origins set the expected server name and explicit CA trust when required. Reject `noTLSVerify=true` as a production workaround. HTTP on a same-host isolated backend may be an explicitly recorded local-only option, but is not “TLS all the way” and must never carry an unprotected cross-host hop.

Full (strict) validates certificates on HTTPS requests; configure HTTPS enforcement as well rather than assuming it upgrades every HTTP request. Cloudflare Flexible is not an accepted production profile.

### Certificate lifecycle

The wizard takes certificate, private-key and optional chain/CA file paths; never private-key content in shell arguments, plan output or logs. Validate key/certificate match, chain, hostname/SAN, validity period and file access using maintained libraries/tools. Mount keys read-only into the terminating component; never share private core keys with public containers.

Stage replacement → validate proxy configuration → atomically activate → graceful reload → test actual connection → retain previous valid files for controlled rollback. Failed renewal/replacement must alert and preserve working configuration where still valid. Monitor expiry for manually supplied and Origin CA certificates too. Use ACME staging during tests, and record who renews every certificate. The configurator must not silently install a private root CA into user devices.

## Panel-managed certificate operations

Routine certificate issuance, renewal status and replacement are managed from the private panel; the CLI remains for bootstrap and recovery. Both Let's Encrypt HTTP-01 and automated DNS-01 through Cloudflare are required. DNS-01 is the default for VPN-only CRM. See [certificate management](certificate-management.md) for UI, secret isolation, scoped executor, TXT cleanup and acceptance requirements. This adds an optional management role beyond the baseline runtime count above.

## Configurator contract

Implement one Python CLI with reusable planning/validation logic, not a long sequence of shell commands. Proposed operations are **inspect, wizard, plan, render, apply, doctor, certificate-replace, update, backup and restore**; these names are not runnable commands yet.

1. **Inspect read-only:** OS/architecture, Docker/Compose capability, disk/memory, service ports, addresses/routes, IPv6, DNS, firewall backend, existing proxies/VPN/tunnel clients and storage encryption status. Do not read/export unrelated credentials.
2. **Choose:** single/two/advanced-host placement, current host role, installation ID, domains, access profile per zone, gateway ownership, certificate mode per hop, persistent paths, backup/key recovery and update channel.
3. **Plan:** show every listener, network path, volume, secret reference, DNS/provider change and service affected; distinguish detected state from assumptions and unverified external checks. Display the single-host residual risk.
4. **Render:** produce role-specific Compose, gateway/tunnel snippets, secret-file references, renewal jobs and a versioned installation manifest. Public-host output must never contain a private DSN/key or contact data.
5. **Apply:** execute only the selected installation's reviewed changes, under a lock, with idempotent phases and pre-change backups. Bootstrap missing Docker only as an explicit planned host change; never replace an existing daemon/version silently.
6. **Doctor:** validate service readiness, HTTPS/identity paths, external reachability, private origin denial, public/control separation, token-free logging, version compatibility and opt-out persistence. Mark unavailable vantage points “not verified”, not passed.
7. **Recover:** resume an interrupted phase safely, reconfigure without rebuilding unrelated services, and keep sending paused after restore/uncertain state.

Suggested configuration fields: `schema_version`, `installation_id`, `topology`, `host_role`, `hosts`, `core_ingress`, `public_ingress`, `control_transport`, `tls_by_hop`, `storage`, `backup`, `updates`, and secret-file references. Reject unknown/incompatible combinations. Keep enrollment credentials and private keys outside ordinary configuration. Imported configuration is data, never executable shell.

For multiple hosts, default to generated per-host bundles and local execution on each host. An optional later SSH orchestration adapter must use verified host identities and scoped authorization; no unattended trust-on-first-use or shared root key. Final readiness requires both local reports and a cross-host handshake. An unreachable second host is a partial installation, not success.

Cloudflare/NetBird integration supports two paths: supply existing resources, or explicitly create scoped resources through provider APIs. Show the planned DNS/policy changes and retain rollback identifiers. Do not edit unrelated account-wide policies, remove existing VPN access or silently store account-admin tokens. Account/resource creation is a separate authorized operation.

Recognize existing Nginx/aaPanel and generate a configuration fragment for its operator workflow. Do not overwrite unmanaged files. Maintain managed-file fingerprints and refuse unexpected drift rather than overwriting edits. Uninstall removes only labeled MailLido resources and preserves data by default; never run global Docker prune or delete unrelated volumes.

The CLI manages application storage but must not claim it encrypted an existing disk without evidence. Provisioning full-disk encryption on an existing VPS may require a separate host setup/migration and cannot be a safe automatic checkbox. Report encryption as verified, external responsibility or unknown; store recovery material separately.

## Risk register

Qualitative design assessment, not measured incident probabilities or a completed security audit.

| Risk | Impact before controls | Required control | Residual limitation |
| --- | --- | --- | --- |
| Public container → shared host compromise | Critical confidentiality loss on single host | Two-host option; minimized privileges/mounts; patched runtime | Single-host profile cannot remove shared-kernel risk |
| Accidental CRM port publication | Critical | Explicit interface bindings; IPv4/IPv6 and outside-network checks | Host/provider firewall drift must be monitored |
| VPN broad all-to-all access | High | Narrow groups/directional policy, tested admin recovery | Authorized/compromised peers still need app authorization |
| Cloudflare origin bypass or missing Access | High | Origin restriction, deny-by-default Access, validated trusted identity | Proxy account/policy compromise remains |
| Certificate expiry/mismatch/untrusted CA | High availability/integrity impact | Validated chains/names, renewal ownership, expiry alerts | External certificate owner can miss renewal |
| TLS offload mistaken for end-to-end privacy | High confidentiality expectation error | Show termination points and proxy trust boundary | HTTP reverse proxy can read traffic it terminates |
| Public opt-out blocked by login/bot challenge | High preference/availability impact | Separate public routes and GET/POST tests | Provider-wide outage still possible |
| Public compromise corrupts opt-out events | High integrity/availability impact | Strict protocol, durable state, private suppression wins, incident pause | No guarantee a controlled public host reports honestly |
| External DB or broker exposed | Critical | Separate DSNs, verified TLS, restricted networks, no public ports | More machines mean more configuration dependencies |
| DNS/tunnel/VPN token leakage | High | Scoped credentials, secret files, redacted output, rotation | Provider account compromise requires incident recovery |
| Proxy/firewall change locks out administrator | High | Preview, preserved management access, staged checks and rollback | Independent console access may be required |
| Public and private restore diverge | High | Version/cursor reconciliation; pause sending | Lost unreplicated events require incident review |
| Installer overwrites existing stack | High | Managed files, drift detection, project labels, no global cleanup | Unsupported existing configurations may require operator changes |
| Update/migration fails halfway | High | Verified release, backups, phase journal, compatibility gates | Irreversible migrations require restore, not image-only rollback |
| Extra nodes mistaken for HA | High availability expectation error | Explicit backup/recovery objectives and separate HA design | Initial scheduler/database remain single-instance per role |

## Supported combinations and acceptance

Initial implementation must cover:
- Single-host, managed gateways, private VPN/LAN panel and direct public HTTPS.
- Two-host, NetBird private panel and public service using direct ACME/custom HTTPS.
- Two-host, private Cloudflare Tunnel + Access and independent public Tunnel, with a working authenticated machine control path.
- Existing Nginx/aaPanel gateway integration without unrelated file changes.
- Supplied certificate rotation, DNS-01 private-host renewal and a Cloudflare-origin-certificate profile.
- Advanced external database placement only after explicit compatibility/TLS/backup tests; do not advertise arbitrary distributed HA.

Negative checks: exposed database port, IPv6 origin bypass, public routes requiring login, wrong/expired certificates, missing private CA, spoofed identity headers, broad VPN policy, missing second host, occupied ports, certificate renewal failure, disk exhaustion, interrupted installation, repeated apply, modified managed files and restored mismatched cursors. Use owned test environments; do not scan arbitrary networks.

A supported certificate/VPN/proxy combination needs its own functional interoperability evidence. Mark untouched combinations unverified. P1 establishes schemas/build boundaries/rendering; P2 validates the public control transport; P8 delivers the complete installer and install/update/restore matrix.

## Sources

Official documentation checked 2026-12-24. The proposed deployment choices above are MailLido design decisions, not provider guarantees.

- [Docker packet filtering and firewalls](https://docs.docker.com/engine/network/packet-filtering-firewalls/)
- [Docker published ports](https://docs.docker.com/engine/network/port-publishing/)
- [Cloudflare Full (strict)](https://developers.cloudflare.com/ssl/origin-configuration/ssl-modes/full-strict/)
- [Cloudflare Origin CA](https://developers.cloudflare.com/ssl/origin-configuration/origin-ca/)
- [Cloudflare Tunnel origin parameters](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/configure-tunnels/origin-parameters/)
- [Cloudflare Access identity validation](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/)
- [NetBird least-privilege access](https://docs.netbird.io/use-cases/security/implement-zero-trust)
- [Let's Encrypt challenge types](https://letsencrypt.org/docs/challenge-types/)

