# MailLido

MailLido is a self-hosted email outreach and lightweight CRM application for teams.

**Status:** P1 foundation accepted. Development implementations now include mailbox connection testing, isolated recipient controls, contacts/imports and campaign composition/submission. P2–P4 acceptance remains open and subsequent milestones are in progress. This is not a production release; see the roadmap and verification records.

Start with [local development](docs/development.md) and [verification evidence](docs/verification/p1-foundation.md).

The core workflow is **contacts → campaigns → conversations → sales**. The planned workspace combines multilingual campaigns, shared inboxes, follow-up tasks and reporting.

## Documentation

- [Automatic GitHub CI](docs/ci.md): backend, browser, container and installer checks.

- [P0 screen gallery and design specification](docs/design/README.md): 34 PNG concepts, routes, flows, roles and responsive rules.
- [Production brand assets](assets/brand/README.md): outlined SVG logos, transparent PNGs, app icons and favicon.

- [Product scope](docs/product.md): modules, user experience and release boundaries.
- [Architecture and technology decisions](docs/architecture.md): accepted stack, service boundaries and reliability requirements.
- [Implementation roadmap](docs/roadmap.md): ordered milestones, dependencies and acceptance gates.
- [Testing and release acceptance](docs/acceptance.md): required evidence before release.

Additional implementation decisions:

- [Correspondence and marketing policy](docs/messaging-policy.md).
- [Private core / public service isolation](docs/security-boundaries.md).
- [GitHub Releases, GHCR and controlled updates](docs/releases-and-updates.md).
- [Installation profiles, configurator and risk analysis](docs/installation-design.md).
- [Panel-managed certificates, HTTP-01 and Cloudflare DNS-01](docs/certificate-management.md).

## Accepted technology stack

| Area | Technology |
| --- | --- |
| Frontend | React, TypeScript, Vite |
| UI | Tailwind CSS, shadcn/ui |
| Server state and tables | TanStack Query, TanStack Table |
| Backend and API | Django, Django REST Framework |
| Database | PostgreSQL |
| Background jobs | Celery, Redis |
| Message editor | Tiptap |
| Attachments | Local volume initially; optional S3-compatible storage |
| Deployment | Docker Compose |
| Testing | pytest, Playwright |

MailLido is a new application, not an upgrade package for Sekaro. There is no requirement to migrate legacy data or restore legacy backups. Application code will be developed independently; established libraries remain part of the stack.

The admin workspace and main API are intended for private access. A separate restricted public service will handle unsubscribe links and optional tracking.

## License

See [LICENSE](LICENSE). The existing repository license is MPL-2.0.

