# Local development

Status: integrated development build with the P0 interface pass. Do not expose this development configuration to the internet or enter production mailbox/DNS credentials. CRM, campaigns, conversations, attachments, reminders and optional tracking are implemented; live-provider and target-host acceptance remain open. See [product verification](verification/product-polish.md) and the [roadmap](roadmap.md).

## Requirements

Python 3.12, uv 0.13.15 and Node.js 24. Dependencies are resolved in backend/uv.lock, public-service/uv.lock and frontend/package-lock.json. Django 5.2.20 is the selected supported LTS patch (extended support through April 2028); use frozen locks for repeatable installs. PostgreSQL/Redis development packaging is in [deploy](../deploy/README.md).

## Local private UI with SQLite

This explicit local-only profile is useful when Docker is unavailable. It is not PostgreSQL/Redis interoperability evidence. From the repository root:

```sh
uv sync --directory backend --frozen
export MAILLIDO_ENV=development
export DJANGO_SETTINGS_MODULE=config.dev_settings
export CORE_SECRET_KEY="$(python3 -c 'import secrets; print(secrets.token_urlsafe(64))')"
uv run --directory backend manage.py migrate
uv run --directory backend manage.py createsuperuser
uv run --directory backend manage.py bootstrap_workspace YOUR_USERNAME --name "Your team"
uv run --directory backend manage.py runserver 127.0.0.1:8000 --noreload
```

In another terminal:

```sh
cd frontend
npm ci
npm run dev
```

Open http://127.0.0.1:5173. Vite proxies /api to the private API on loopback. Enter the username/password you created. A Django superuser receives no implicit workspace grant; bootstrap creates the first Owner membership. The initial command refuses to overwrite an existing workspace. No Django admin route is exposed.

Production settings require a supplied secret and database password, secure cookies and HTTPS. Trusted proxy headers must only be enabled behind a proxy that overwrites them. Do not use the development settings, SQLite, local cache or synthetic browser account in production. API throttle currently uses the direct peer address plus account key; proxy-aware rate limits remain part of ingress work.

## Tests

```sh
uv run --directory backend pytest -q
uv run --directory public-service pytest -q
uv run --directory backend ruff check .
uv run --directory public-service ruff check .
npm --prefix frontend run build
```

Backend tests default to isolated SQLite. CI requests PostgreSQL with TEST_POSTGRES=1 and separate service job databases. The unit worker test uses an in-memory broker; the separate GitHub container job verifies a real Redis-backed task and Docker network boundaries. See [CI](ci.md).

For browser integration, use an isolated development database and the environment above:

```sh
uv run --directory backend manage.py seed_browser_test
# Keep the private API running in another terminal.
cd frontend
npx playwright install chromium
npm run test:e2e
```

The synthetic browser account is restricted to config.dev_settings. The test changes the synthetic workspace name and logs out; never run it against a real workspace. PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH can select an existing local Chromium installation.

## Current boundaries

Public service is built only from public-service/, with no core models/auth/admin. Its recipient listener exposes health and confirmation routes. Control routes are available only in the dedicated mTLS process; see the P2 verification record.

Frontend stores only theme/language preferences locally; session cookies are HttpOnly and CSRF tokens stay in memory. Today, Contacts, Campaigns, Conversations, Sales, Reports, Mailboxes and the sectioned Settings screens are implemented. Empty workspaces show first-run actions; demonstration data is an explicit opt-in described below. MFA enrollment is optional for every role, including Owner/Admin. Users enter the workspace after password login unless they have confirmed an MFA device; once enabled, verification is required on subsequent login. Invitations are manually delivered one-time links, not automatic email. The mailbox grant model grants no implicit access to owners/admins; SMTP/IMAP protocol adapters are exercised with isolated fixtures; live-provider acceptance remains separate.

Schema and generated TypeScript snapshots are committed under docs/api/openapi.yaml and frontend/src/generated/api.ts. CI regenerates both and fails on drift. Session responses also undergo runtime validation. Safe logs omit paths, query strings, message text, arguments and exception strings; this deliberately sacrifices exception detail to avoid leaking private data.

## MFA and key recovery

Production requires CORE_ENCRYPTION_KEYS, a comma-separated Fernet key ring, independent of CORE_SECRET_KEY. Back up these keys securely outside database backups. To rotate, configure new key first followed by old key(s), run `python manage.py rotate_encrypted_secrets`, verify access, then retire old keys only when recovery requirements allow. The command rotates MFA seeds, recipient-link tokens and mailbox configurations. Retain the old key ring until recovery has been verified.

An operator with private host access can run `python manage.py reset_mfa USER --confirm-username USER`. This invalidates sessions/recovery codes and records an audit event; optional enrollment can be restarted in account security settings. It does not retrieve the old secret. Protect host access accordingly.

The read-only installer planner and role bundle renderer are documented in [installer](../installer/README.md). They do not configure networking, deploy services or obtain certificates.

## Sources for version and license decisions

- [Django supported releases](https://www.djangoproject.com/download/)
- [Vite runtime requirements](https://vite.dev/guide/)
- [Redis license choices](https://redis.io/legal/licenses/)

Checked 2026-12-24. Package versions are recorded by the locks, not inferred from these links.

## First-owner password errors

`python manage.py bootstrap_owner --username YOUR_USERNAME --workspace "Your team"` creates the initial user and Owner membership together. It displays the configured password requirements before asking for hidden input (currently at least 12 characters plus the configured Django validators). Invalid passwords and mismatched confirmation can be corrected in the same command, up to three attempts. Cancellation, exhausted retries and database failure roll back creation; existing workspaces are never overwritten. Expected validation and cancellation errors produce a short command error, not a Python traceback. Database error details are not printed. Run interactively with `docker compose exec` or `run` without `-T`; the command refuses password entry when it would be echoed.

## Optional demonstration workspace

Demo records are available only in `MAILLIDO_ENV=development` with `CORE_SENDING_ENABLED=0`, in an empty workspace, to its owner. After migrations, use **Today → Add demo data** (recent password verification may be required), or:

```sh
./secrets/manage.sh exec api python manage.py seed_demo --owner adam --confirm
```

This creates 12 fictional contacts, five companies, six inbound conversations, eight opportunities/tasks and three draft campaigns. All addresses end in `.example.test`; the mailbox is inactive, contacts are blocked for outbound delivery, no send intents are created and delivery stays paused. The interface labels the installation as demonstration data. Running the command again is idempotent. It refuses to mix samples into existing business data and never changes the owner's credentials. Use a separate installation for a clean real-data workspace; there is no automatic bulk deletion of demo-linked business records.

This update adds database migrations for the demo marker and workspace defaults. On an existing WSL installation, build the images, run `./secrets/manage.sh run --rm api python manage.py migrate`, then start the services. Preserve existing secrets and volumes.
