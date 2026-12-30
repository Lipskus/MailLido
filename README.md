# MailLido

MailLido is a self-hosted email outreach and lightweight CRM application for teams.

**Work in progress.** The [F2 browser prototype](docs/product-pl/f2.md) and F3 CRM foundations are under active development. See the [product specification in Polish](docs/product-pl/README.md), [screen comparisons](docs/product-pl/f2-pomiary.md), and [scenario coverage](docs/product-pl/f2-proby.md). The prototype uses example records. It remains separate from the operational application and the [earlier study](next/web/README.md).

Start with the [active roadmap](docs/roadmap.md), [capability comparison](docs/product-pl/porownanie.md), [acceptance journeys](docs/product-pl/scenariusze.md) and [technical assessment](docs/restart/assessment.md).

For the current code see [local development](docs/development.md) and [historical milestones](docs/roadmap-p0-p8.md).

The core workflow is **contacts → campaigns → conversations → sales**. The workspace combines multilingual campaigns, shared inboxes, follow-up tasks and reporting.

## Documentation

- [Automatic GitHub CI](docs/ci.md): backend, browser, container and installer checks.

- [P0 screen gallery and design specification](docs/design/README.md): 34 PNG concepts, routes, flows, roles and responsive rules.
- [Production brand assets](assets/brand/README.md): outlined SVG logos, transparent PNGs, app icons and favicon.

- [Product scope](docs/product.md): modules, user experience and release boundaries.
- [Earlier architecture](docs/architecture.md): engineering baseline and historical decisions.
- [Implementation roadmap](docs/roadmap.md): ordered milestones, dependencies and acceptance gates.
- [Testing and release acceptance](docs/acceptance.md): required evidence before release.

Additional implementation decisions:

- [Correspondence and marketing policy](docs/messaging-policy.md).
- [Private core / public service isolation](docs/security-boundaries.md).
- [GitHub Releases, GHCR and controlled updates](docs/releases-and-updates.md).
- [Installation profiles, configurator and risk analysis](docs/installation-design.md).
- [Panel-managed certificates, HTTP-01 and Cloudflare DNS-01](docs/certificate-management.md).

## Previous engineering baseline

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

MailLido is a new application, not an upgrade package for Sekaro. There is no requirement to migrate legacy data or restore legacy backups. Application code is developed independently; established libraries remain part of the stack.

The admin workspace and main API are intended for private access. A separate restricted public service handles unsubscribe links. Tracking remains disabled.

## License

See [LICENSE](LICENSE). The existing repository license is MPL-2.0.

