# Offline work register · 24 December 2026

Owner: MailLido engineering. No deployment or sign-off. The browser workspace is a session-scoped demo; its messages and files never go to an SMTP server or the private API.

| Gate | Reviewable work | Still open |
|---|---|---|
| R1 | 02–03, 07, 11, 25–26. Selection-based text marks and literal HTML preview; independent reply and forwarding drafts. Review side by side or overlay. | Editor uses markers, not inline WYSIWYG. Typography, density, inbox columns and controls differ. Review desktop, mobile keyboard and zoom. |
| R2 | 60 routes. Chromium dimensions and captures, reference mapping, revision and disposition in manifest.json. | See [register](../../next/web/REVIEW.md). No approved baselines. Finish localized content, interaction variants and role journeys. |
| R3 | Test-only Django URL configuration and [v2 contract](../api/directory.yaml); generated client types, session/permission and replay tests. Existing public service tested independently. | Production schema, identities, audit, new public/private integration and recovery are not accepted. |
| R4 | Private person, addresses, explicit primary, scoped page/export, merge preview and commit in test settings. | Connect only after UI review. Complete affiliations, custom fields, segments, resumable import and performance evidence. |
| R5 | Browser drafts and folder recovery; backend individual MIME privacy checks. | Reconcile demo with persisted drafts, attachment bytes/quarantine, IMAP and unknown-outcome recovery. |
| R6 | Due-work selection, deferred backlog and broker failure tests in the existing worker. | Bound queue scanning, verify fairness beyond one mailbox batch, stress competing workers and reconcile captured delivery. |
| R7 | Screen 15 daily drill-down and filtered CSV use common synthetic rows. Separately, v1 reports group by UTC attempt date, filter by permitted campaign and preserve unknown tracking. | Demo leads are synthetic. Pipeline is workspace-wide, not campaign-filtered. No live event integration. Pilot, signed upgrade, rollback and independent restore on clean hosts pending. |
| R8 | Main navigation, browser and route search titles in PL/EN/DE/RU; campaign language independent. [Provider matrix](../provider-matrix.md). | Translate forms and messages. OAuth screens simulate consent only. Provider pairs, revocation, invitations, storage, integrations and experiments remain open. |

## Reproduce

From next/web run npm ci, npx playwright install chromium, npm run build, npm test and node review.mjs. Open evidence/index.html. The prototype workflow publishes prototype-browser-review with the tested SHA in evidence/manifest.json. The overlay compares the browser with the original quadrant at equal width, not a rescaled full scroll. Artwork may contain generated text; review actual content separately.

From backend run uv run pytest and uv run ruff check .; Foundation checks also runs PostgreSQL, schema drift checks and sandbox packaging tests. For the initial isolated changes see [foundation](https://github.com/Lipskus/MailLido/actions/runs/51652012801) and [prototype](https://github.com/Lipskus/MailLido/actions/runs/51652012738) at dff8333. See the checks attached to each later revision for its own results.
