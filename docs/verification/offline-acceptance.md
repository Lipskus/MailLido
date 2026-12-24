# Offline acceptance continuation

This continuation closes checks that do not require designated deployment hosts. It does not claim provider interoperability, public-CA acceptance, a production release or complete WCAG conformance.

## Browser evidence

The existing authenticated Chromium workflow now scans login plus all eight modules using axe-core WCAG A/AA rules, without suppressed violations. Module scans cover Polish/light at desktop width and English/dark at mobile width. Each module retains desktop and mobile PNGs for both variants (32 screenshots), and each scan attaches its full JSON result to the browser report, including inconclusive checks. Evidence contains synthetic fixtures only and expires with the 14-day CI artifact retention.

The workflow also checks 320, 640 and 1024 CSS-pixel reflow, language metadata, the keyboard skip link, mobile navigation focus on opening, return to either menu trigger on Escape and reminder panel focus/return. Reflow viewport checks are not a claim of testing operating-system magnification or every browser's zoom implementation. Human review with assistive technology, native zoom and P0 visual comparison remains necessary. Reference: [Playwright accessibility testing](https://playwright.dev/docs/accessibility-testing).

Implemented corrections: translate the workspace breadcrumb, update the document language with the interface language, identify navigation controlled by both menu buttons, move focus into opened navigation/reminders and return it on Escape, and provide visible focus for selects, textareas, disclosures and editors.

## Distribution rehearsal

Installer tests assemble an exact-version manifest from four independent immutable image references, reject cross-role artifact substitution, mutable tags, missing artifacts and branch/prerelease version labels. The operator packager uses `git archive HEAD`: local credentials, bytecode caches and other untracked files cannot enter the archive. Its real-archive test checks essential installation/recovery/certificate documents and the disabled trust policy. The package includes the full committed documentation and brand files; the separate source archive remains available in the draft release workflow.

This exercises manifest assembly and archive contents, not GHCR publication, GitHub OIDC attestation issuance or installation from a real published release. No release tag is created and publisher trust stays disabled.

## Acceptance evidence index

| Requirement | Executable coverage | Remaining external/manual check |
| --- | --- | --- |
| Authentication, sessions, MFA and grants | `backend/tests/test_identity.py`, `test_identity_concurrency.py`, `test_access.py`, `test_mailbox_scope.py`; Chromium login/recovery | Final role walkthrough |
| Public/private containment and opt-out | `tests/container_smoke.py`, `tests/recipient_e2e.py`, `backend/tests/test_recipient_control.py` | Two-host external IPv4/IPv6, VPN/Cloudflare ingress |
| SMTP/IMAP, MIME, replies | `backend/tests/test_mailbox_tls.py`, `test_mailbox_connections.py`, `test_conversations.py`, `test_group_transport.py` | Designated real provider and recipient |
| Imports, contacts and suppression | `backend/tests/test_contacts.py`, `test_import_sessions.py`; Chromium resume/cancel | Representative operator CSV review |
| Language, sending and unknown outcomes | `backend/tests/test_campaign_delivery.py`; Chromium saved-campaign test | Localized real-provider receipt |
| Files, reminders and sales | `backend/tests/test_outbound_files.py`, `test_reminders.py`, `test_sales.py`; Chromium workflow | Operator product acceptance |
| Reports and tracking | `backend/tests/test_reports.py`, public-service tests, Chromium capsule flow | Recipient-client image/proxy behavior remains approximate |
| Accessibility and responsive UI | `frontend/tests/shell.spec.ts`, `accessibility.ts`; attached JSON/PNG | Screen reader, native zoom and approved P0 visual review |
| Backup, restore and update | `tests/production_smoke.py`, `installer/test_maintenance.py`, `test_production.py` | Clean designated hosts, actual release upgrade |
| Certificates | `tests/certificate_smoke.py`, `backend/tests/test_certificate_agent.py`, `installer/test_certificates.py` | Public CA staging renewal and delegated DNS lifecycle |
| Distribution | `installer/test_build_release.py`, `test_notices.py`; draft workflow | First real artifact attestations and dependency notice review |

## Verification status

The preceding `b3fef13` documentation checkpoint passed all seven jobs in [CI 51559335346](https://github.com/Lipskus/MailLido/actions/runs/51559335346). The completed continuation passed all seven jobs for `c31391dcac110377453a7a1803ac700d57bed568` in [CI 51562867409](https://github.com/Lipskus/MailLido/actions/runs/51562867409). Local installer checks: 28 passed. The local Chromium launcher has no installed browser binary and the browser download is unavailable; browser execution is delegated to the existing GitHub runner, not recorded as locally passed.

## Findings from the first browser run

[CI 51560889341](https://github.com/Lipskus/MailLido/actions/runs/51560889341) identified a keyboard-inaccessible horizontal report table. All table scrolling regions now have explicit focus and accessible names; the report regression also presses ArrowRight and checks movement. Review of actual screenshots additionally found a mobile filter select overlapping its adjacent action, omitted team translations, poorly aligned checkboxes, excessive contact page length and an inconsistent initial delivery status. Fixes constrain toolbar controls, use existing/new translations, align checkboxes and show 25 contacts per page with a wider identity column. The bounded API page-size parameter retains the old default for existing clients; pagination tests check no missing/duplicate rows and reject invalid sizes.

The initial setup checklist used a different fallback from the delivery API when no pause record existed. Both now report the same explicit pause state and separate operator enablement; six combinations cover absent/present pause records and both operator settings. Reading status does not create a pause record or change sending policy. A successful pause/resume invalidates the setup checklist cache.

Screenshot capture now waits for module-specific loading text to disappear and resets scroll position. This avoids treating a loading placeholder or previous scroll offset as the module's completed layout. Fixed bottom navigation remains visible in full-page captures at its viewport position; this is not evidence that the rest of the page is inaccessible while scrolling.

The follow-up `6e1436f` passed all seven jobs in [CI 51562035456](https://github.com/Lipskus/MailLido/actions/runs/51562035456): 147 PostgreSQL backend tests, 14 public tests, 28 installer tests and 3 Chromium scenarios. All 17 axe results had zero violations and zero inconclusive checks in the rendered states. Subsequent screenshot review found that campaign data could still arrive after the screenshot despite the lazy-module placeholder disappearing; the final follow-up adds an explicit campaign loading state and waits for known persisted records before capturing module evidence. This follow-up passed all seven jobs in CI 51562867409.

## Final recorded result

- Tested source: `c31391dcac110377453a7a1803ac700d57bed568`; [all seven jobs successful](https://github.com/Lipskus/MailLido/actions/runs/51562867409).
- 147 PostgreSQL backend tests, 14 public-service tests, 28 installer tests and 3 Chromium scenarios passed. Container isolation, mTLS recipient integration, encrypted core/public recovery and constrained certificate deployment/reload also passed.
- [Persistent accessibility summary](offline-accessibility-results.json): 17 scans, zero detected violations and zero inconclusive checks. The [browser artifact](https://github.com/Lipskus/MailLido/actions/runs/51562867409/artifacts/17758324040) contains full reports and 32 module PNGs plus two workspace captures; artifact retention is 14 days.
- Representative desktop/mobile screenshots from all eight modules were inspected; the final campaign capture was rechecked after explicit data readiness. This review does not assert pixel-equivalence with all P0 concepts or replace screen-reader/native-zoom/product-owner acceptance.
- Remaining gates are the live-provider test, designated-host ingress/recovery/update, public CA/DNS lifecycle, real release provenance/notices review and final human acceptance. No new product feature was silently added from the post-release queue.
