# Roadmap implementation audit — 2026-12-24

This audit separates implemented behavior from live release acceptance. Earlier milestone snapshots remain historical evidence; their old “not implemented” lists are superseded here. The implementation checkpoint `51f9ddf3aeb9bc744feaf514c0a3e30562f0720a` passed all seven jobs in [CI 51557562249](https://github.com/Lipskus/MailLido/actions/runs/51557562249). The follow-up public-restore and campaign-test browser scenarios passed all seven jobs for `119653b53f81260076ace46d9522ac4728d11ca2` in [CI 51558678860](https://github.com/Lipskus/MailLido/actions/runs/51558678860).

## Remaining implementation addressed

| Area | Implemented continuation | Verification |
| --- | --- | --- |
| Contacts | Author-owned durable import sessions, 100-row atomic chunks, replay-safe cursor, reload/resume and cancellation | Interruption rolls back the whole chunk; old cursors never advance twice; other users/viewers cannot resume; cancellation retains completed rows and clears staged payload |
| Campaigns | Explicit saved language/sequence-step test to mailbox-self or operator allowlist; separate `[TEST]` campaign | Revision binding, recent administrator authentication, mailbox send grant, immutable outbox/idempotency, original campaign stays draft |
| Public services | Separate public HTTPS readiness action and accurate scoped tracking health | Bounded response, certificate validation, no redirects/proxy inheritance, invalid/HTML responses rejected; stale observations never reported current |
| Sending | Terminal no-retry policy, readable reply/bounce stop states, daylight-saving scheduling coverage | Warsaw spring gap/autumn repeated hour; accepted intent is never claimed twice |
| Sales/contacts | Assignment and bulk operation regression gates | Reassignment rechecks active membership and mailbox permission; failed bulk change rolls back every row and audit entry |
| Host updater | Stable-release metadata check, one-hour CLI cache, verified update plan, scratch/backup capacity check, pre-download before stopping services | Draft/prerelease/untrusted URL exclusion, low-space refusal, registry failure leaves running phase untouched, migration resume keeps sending paused |
| Release packaging | Source archive and dependency notice archives added to the draft workflow and attested alongside operator tools | Notice collector handles scoped packages/fonts and explicitly flags missing notice text; CI retains its evidence |
| Browser/runtime | Import resume/cancel across page reload; module-wide narrow layouts and keyboard skip link; actual broker/worker/scheduler restart and encrypted public restore | Extended Chromium and Docker jobs; synthetic accepted ledger survives restart and duplicate task replay; public restore retains opt-out/events/tracking and rotates its generation |

## Defined limits

Imports still accept at most 1,000 rows / 500,000 text characters per file, with at most ten unfinished sessions per author. Every row is validated before staging. Each advance commits up to 100 rows; cancellation is not a rollback of prior chunks. Payload rows are private, retained while pending and removed on completion/cancellation. The older atomic import endpoint remains compatible.

Campaign tests use an explicitly selected saved variant and step. They create one separate `[TEST]` campaign, personalize to the designated test contact and preserve the original purpose, unsubscribe and tracking settings. No real audience contact is silently substituted into a test message. The original campaign is not started. Test submissions are deliberately visible in the outbox and reports; they are not excluded from counters. Failed or unknown attempts remain terminal and are never automatically resent.

The public HTTPS probe is from the core host. It does not prove public Internet access, Cloudflare bypass, IPv6 isolation, or the absence of a login challenge on every recipient route. It is independent of authenticated control readiness and of tracking observations. Deployment acceptance must test recipient links from outside the private network.

The update checker returns metadata, not trusted software. Applying still requires enabled, reviewed publisher trust plus successful manifest/image attestations. The update plan requires room for uncompressed scratch/archive/encrypted backup and a 1 GiB margin. Docker image pulls occur before stopping services; storage/network conditions can still change, so failures remain paused and journaled. Encryption keys and executor state need their documented separate recovery copies.

Dependency notices are collected from installed packages and retain missing-text review flags. CI's development inventory includes build tools; release archives use each Python runtime image and the locked frontend installation. Container OS package obligations/SBOMs and flagged missing notices require review before distribution. No tag, image, draft or production release is published by this continuation.

## Release blockers that cannot be replaced with local fixtures

| Gate | Required input/environment | Concrete acceptance |
| --- | --- | --- |
| Real mail provider | Designated SMTP/IMAP test account and controlled recipient, credentials installed on the test host | Authenticate both directions, send localized test, receive reply, replay sync, verify provider-side receipt and limits |
| Two-host access | Two designated disposable hosts, private/public domains and operator-managed VPN/Cloudflare configuration | Public recipient route without login; private CRM/control denied externally over IPv4/IPv6; actual mTLS between hosts |
| Public CA and DNS | Delegated test domains, scoped DNS token or public HTTP-01 endpoint, accepted CA terms | Staging issue/renew, interruption/TXT cleanup, custom-cert replacement and management recovery; then approved production issuance |
| First release trust | Reviewed tag, GHCR/attestation permissions and complete build artifacts | Verify every image and manifest plus operator/source/notices attestations; inspect notice-review flags; only then enable trust |
| Final product acceptance | Running candidate and the accepted P0 screen contracts | Review actual screenshots/keyboard/zoom behavior and designated-provider end-to-end scenario; approve final release scope |

No production-ready or version-1.0 claim is made while these gates remain open. Post-release Graph/Gmail adapters, POP, S/MIME, remote backup stores and AI remain separately scoped, not silently included in this milestone.

## Public database restore scenario

The production-packaging job creates synthetic opted-out preferences, an event cursor and a tracking observation, then makes an age-encrypted public backup. It removes only the disposable public Compose volumes, restores into a clean database with the same installation/release/keys, and restarts the public processes. Assertions verify retained opt-out/event relationships, sequence and acknowledgement values, tracking observations and a changed generation, including the real mTLS status response. This proves the packaged single-runner recovery path, not a two-host production restore.

## Offline acceptance follow-up

[Offline acceptance](offline-acceptance.md) records the completed accessibility/layout and release-package rehearsal, 17 successful automated scans, corrected keyboard/status/mobile issues and [CI 51562867409](https://github.com/Lipskus/MailLido/actions/runs/51562867409), all seven jobs passed. The live/manual release gates above remain open.
