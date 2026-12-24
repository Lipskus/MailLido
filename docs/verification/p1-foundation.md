# P1 foundation verification

Date: 2026-12-24. Scope: the first P1 implementation slice, not production acceptance.

## Local evidence

- Private backend: 13 pytest cases passed, covering anonymous denial, CSRF before login and on writes, all four workspace roles, membership revocation, lack of superuser bypass, logout, login throttling, generic database failure and request-log field allowlisting.
- Worker: included in the 13 cases; real Celery worker with in-memory broker executes the side-effect-free smoke task. Redis transport is not tested locally.
- Public package: 6 pytest cases passed; no core package in its environment, no auth apps, private/unimplemented recipient routes return 404, database readiness succeeds.
- Django system checks, migration drift check and generated DRF OpenAPI validation passed.
- TypeScript check and Vite production build passed.
- Python Ruff formatting/lint passed after formatting corrections.
- Playwright: 1 real-browser test passed against the running Django API: login, workspace rename, dark theme, logout, mobile menu/Escape and no page overflow at 320, 390, 768, 1024, 1440 and 1920 CSS px. Desktop/mobile screenshots inspected.
- The first browser run exposed a missing development CSRF trusted origin; fixed with explicit localhost/127.0.0.1:5173 origins in development only.
- System Chromium wrapper was unavailable; the test passed using the existing /tmp/chromium binary. The API and browser were run in one execution namespace.
- Existing design assets and relative documentation links passed their checker.

## Not yet verified

Docker is not installed in the execution environment. Container images, Compose startup and network isolation have not been tested locally. CI defines PostgreSQL tests and independent container builds; its existence alone is not evidence that it passed. Real two-host networking, Redis, SMTP/IMAP, production HTTPS, MFA, ACME and restore tests remain open. Local backend tests use SQLite.

## Known scope limits

The shell follows P0 colors, sidebar width and typography but does not implement business views or the final mobile bottom navigation. Authentication is a foundation, not a finished production identity system. Public database has no recipient schema yet. Production release trust, dependency license inventory, image digest pins and installer rendering remain P1/P8 gates.


## P1.2 identity and CI expansion

The previous GitHub run [51474577474](https://github.com/Lipskus/MailLido/actions/runs/51474577474) passed all three jobs for c930aee: core/public tests on PostgreSQL, both Docker builds, frontend build and browser test.

New local evidence: 20 core tests and 6 public tests pass; the browser test now enrolls mandatory administrator TOTP using a real authenticator code and displays recovery codes before entering the shell. Identity tests cover pre-MFA denial, encrypted seed storage, OTP/recovery replay rejection, throttling, expired pending authentication, session revocation, invitations and owner protection. Container runtime/Redis/network tests are now in GitHub CI; results for this revision are pending.

MFA uses PyOTP and cryptography Fernet/MultiFernet, not custom cryptography. Separate CORE_ENCRYPTION_KEYS is mandatory in production and development Compose; local test/dev_settings use explicitly non-production material. Retain encryption keys outside database backups. Invitations currently return a one-time token for manual delivery; automatic invitation email waits for P2.
