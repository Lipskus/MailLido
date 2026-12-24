# Automatic GitHub CI

`.github/workflows/ci.yml` runs on every push and pull request. CI uses disposable fixtures, read-only repository permissions and no production credentials. Actions and base images are pinned to immutable revisions; package installations use committed locks.

| Job | Required checks |
| --- | --- |
| python (backend) | Ruff, PostgreSQL authorization/session/MFA/invitation tests, concurrent one-use MFA consumption, encrypted-secret rotation/recovery, mailbox grant boundaries, release contract, Docker build |
| python (public-service) | Ruff, PostgreSQL readiness and private-package/route exclusion tests, independent Docker build |
| product-ui | Empty installation, explicit inert demo, all eight modules/light-dark/responsive widths, Settings sections, axe scans, dialog focus and mobile conversation navigation |
| frontend | OpenAPI validation, generated TypeScript drift, formatting, PL/EN key parity, TypeScript/Vite build, real Chromium workflow against Django |
| containers | Separate Compose stacks/databases, real Redis task, public-to-private DB denial, loopback-only ports, discard-only SMTP fixture |
| recipient-integration | Actual core mTLS client, separate public processes/database, durable recipient confirmation, reconciliation/replay and public outage sending gate |
| production-packaging | Production Docker topology, TLS/mTLS, encrypted database/attachment recovery, certificate executor challenge lifecycle and verified gateway certificate reload |
| installer | Strict config validation, private access/secret separation, topology and role-rendering tests |

Browser tests cover password-only first login, optional MFA enrollment/cancellation, recovery-code login after enrollment, workspace edits, language/theme changes, mobile navigation, session revocation and malformed API responses. Layout checks use widths 320–1920 CSS pixels. Test identities belong only to an isolated development database. The seed command refuses production settings.

The PostgreSQL concurrency test deliberately skips local SQLite; it must run on GitHub. Image builds alone do not satisfy runtime acceptance. Container cleanup is limited to the two disposable Compose projects, never a global Docker prune.

Branch protection is a separate repository setting and has not been configured by this change. A passing run records that revision only; it is not proof of production readiness. Add regression tests with each P2–P8 feature, including failure/restart paths, rather than treating P1 as the final test suite.

## Verified baseline

- [51474577474](https://github.com/Lipskus/MailLido/actions/runs/51474577474): first foundation, three successful jobs.
- [51476017757](https://github.com/Lipskus/MailLido/actions/runs/51476017757): identity and actual Docker isolation/Redis, four successful jobs.
- [51478782550](https://github.com/Lipskus/MailLido/actions/runs/51478782550): expanded suite, all five jobs successful; see [verification](verification/p1-foundation.md).

- [51496390974](https://github.com/Lipskus/MailLido/actions/runs/51496390974): all seven jobs passed, including company/contact records, conversation assignment, configuration-transition recovery and packaged certificate reload. Later commits require their own passing run.

Regression coverage now includes marketing versus ordinary correspondence, persistent all-outbound restrictions, draft revision conflicts, prepared content snapshots, attachment quotas, retention permissions and scoped service diagnostics. Browser coverage includes contact records, CSV mapping, mailbox settings, campaign editing, conversation assignment and sales/tasks.

- [51498925387](https://github.com/Lipskus/MailLido/actions/runs/51498925387): all seven jobs passed for `e676dbfd610fa141b84f4895af7c42c3a30ef482`, covering recipient restrictions, individual message purpose, storage policy, draft editing and certificate inspection.

CI retains JUnit backend/public-service results and browser HTML reports/screenshots for 14 days. Failed browser runs retain traces for diagnosis. These artifacts contain only isolated test fixtures, not production credentials or customer messages; never point this workflow at a production installation.

- [51547391877](https://github.com/Lipskus/MailLido/actions/runs/51547391877): all seven jobs passed for `747c24d`, including 121 PostgreSQL backend tests and the extended browser task workflow. [Continuation record](verification/continuation-2026-12-24.md) documents the diagnosed selector failure, recipient lifecycle corrections and remaining release boundaries.

- [51553681486](https://github.com/Lipskus/MailLido/actions/runs/51553681486): all seven jobs passed for `55fed76c80aa326d183ce649c923cfb7c516cd25`, including 128 PostgreSQL backend tests, 14 public-service tests and the expanded Chromium attachment/reminder/tracking scenarios. [Feature scope and diagnosed regressions](verification/files-reminders-tracking.md).

- [51557562249](https://github.com/Lipskus/MailLido/actions/runs/51557562249): all seven jobs passed for `51f9ddf3aeb9bc744feaf514c0a3e30562f0720a`, covering resumable imports, campaign test API, public readiness, update preflight, module layout/keyboard checks and Redis/worker/scheduler restart. Public encrypted restore is covered by the follow-up continuation.

- [51558678860](https://github.com/Lipskus/MailLido/actions/runs/51558678860): all seven jobs passed for `119653b53f81260076ace46d9522ac4728d11ca2`. The production-packaging log confirms encrypted core/public restore, retained opt-out/tracking, rotated public generation and delivery paused. Chromium also verifies a blocked campaign test leaves the original campaign in draft.

- [51562867409](https://github.com/Lipskus/MailLido/actions/runs/51562867409): all seven jobs passed for `c31391dcac110377453a7a1803ac700d57bed568`, including 147 backend, 14 public-service, 28 installer tests and 3 Chromium scenarios. The browser workflow includes 17 successful axe scans and 32 module screenshots. [Offline acceptance findings and durable results](verification/offline-acceptance.md).

- [51575021296](https://github.com/Lipskus/MailLido/actions/runs/51575021296): all eight jobs passed for `dbc6a5d515a35a7b6652ae8ca6c9c2ba5d307028`, including 169 backend, 14 public-service and 28 installer tests; three workflow scenarios plus the separate empty-installation/demo scenario; 43 axe scans with zero violations/inconclusive checks and 76 PNG captures. [Product interface verification](verification/product-polish.md).
