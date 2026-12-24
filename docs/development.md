# Local development

Status: P1 foundation. Do not expose this development configuration to the internet or enter production mailbox/DNS credentials. Sending and recipient opt-out are not implemented. See [remaining P1 gates](roadmap.md#remaining-p1-exit-work).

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

Backend tests default to isolated SQLite. CI requests PostgreSQL with TEST_POSTGRES=1 and separate service job databases. The worker test starts an actual Celery worker using an in-memory broker; it does not verify Redis delivery.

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

Public service is built only from public-service/, with no core models/auth/admin. Its only routes are liveness and database readiness. It returns 404 for recipient actions until P2; never pretend an opt-out succeeded. Its database schema is empty at this stage.

Frontend only stores theme preference locally; session cookies are HttpOnly and CSRF tokens stay in memory. All module screens except workspace settings are explicitly unavailable. MFA, full role lifecycle, mailbox scope, localization, responsive mobile navigation matching P0 and production certificate management remain open.

Schema generation currently covers DRF session/workspace endpoints; Django auth endpoints need an explicit OpenAPI extension in the next slice. Request logs allowlist random request ID, method and status, excluding paths/query strings/identity. Structured error/worker observability is not complete; production logging must be reviewed before deployment.

## Sources for version and license decisions

- [Django supported releases](https://www.djangoproject.com/download/)
- [Vite runtime requirements](https://vite.dev/guide/)
- [Redis license choices](https://redis.io/legal/licenses/)

Checked 2026-12-24. Package versions are recorded by the locks, not inferred from these links.
