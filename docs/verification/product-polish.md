# Product interface acceptance

Work in progress against the accepted P0 gallery; this document is not a release declaration.

The implementation uses the P0 tokens, sidebar, compact work surfaces and responsive section navigation. This pass replaces the long Settings page with General, Security, Setup, Mailboxes/senders, Team, Public services, Data/backups and Audit. Backup execution stays host-local as required by the security architecture; the panel must not pretend to execute it.

Today has a two-column conversation/task layout and actionable first-run steps. Contacts separate people, companies, tag-based groups, exclusions and CSV import; record details open in a keyboard-accessible native dialog. Sales offers a pipeline board and table alternative. Campaign editing follows audience/language, content, schedule and summary. Conversations use separate list/detail views on narrow screens. Reports separate communication and sales. Optional synthetic demo records make the existing workflows explorable without real delivery.

Verification includes the existing full browser workflow and a separate `product-ui` GitHub job starting from an empty database. That job opts into demo data, checks all eight modules in light/dark at 320/390/768/1024/1440/1920 CSS pixels, captures desktop/mobile PNGs, checks accessibility and reviews all Settings sections. Generated PNG concepts are layout references, not pixel-identical exports. Final screenshot review and exact-source CI results are recorded after the run.

Known architecture decisions retained: SMTP acceptance is not delivery; there are no fake sent-message statistics in demo; public services remain separated; MFA enrollment is optional; ordinary correspondence does not require the marketing unsubscribe service. Native dialogs handle focus containment and Escape.
