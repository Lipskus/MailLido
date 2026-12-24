# MailLido · R1 / R2 browser prototype

This independent React / TypeScript workspace is for review, not a production release. It uses synthetic data in sessionStorage. Never enter real credentials, provider tokens or private data. No API, real SMTP or other infrastructure is connected. Reload preserves edits in the same tab; closing the tab starts a new session. Use the account menu to reset the demo. From the empty workspace, open first steps and select Włącz demo. The account menu then offers Wróć do swojej przestrzeni. The demo and owner workspace use separate snapshots.

## Run from the repository root with Node 24

```sh
cd next/web
npm ci
npm run dev -- --host 127.0.0.1 --port 5174
```

Open http://127.0.0.1:5174/today. The bottom right button or search icon opens the numbered route directory. For a direct entry use /login, /welcome, /setup or /unsubscribe. Use browser Back to return from standalone pages. MFA demo code: 123456. In the mailbox exercise enter a nonempty fake IMAP password and retest. Nothing leaves this browser.

## Check

Install Python 3 to construct the synthetic XLSX test fixture.

```sh
npm run build
npx playwright install chromium
npm test
node review.mjs
npm run build-storybook
```

Open evidence/index.html after running the review script to compare each generated quadrant with its browser capture. Set CHROMIUM to a local executable to override the Playwright browser. Actions uploads the dist directory, failure traces and all full-page captures in evidence. Serve dist with a history fallback; do not open index.html over file://.

[Design boards](../../docs/design/generator/README.md) · [Acceptance criteria](../../docs/restart/experience.md) · [Review register](REVIEW.md)

This is a demo of an interface, not an authentication boundary. Attachment controls keep file names only. Contact import reads the first sheet of a local XLSX or a UTF-8 CSV with a header (up to 500 rows and 40 columns). Use synthetic data: mapped and unmapped columns persist in this tab. The sample batch can be replaced. Correct invalid addresses, skip duplicate rows, and download the reconciliation CSV. OAuth, DNS, signing, updates, scans, verification and restore use simulated data. No operation on this build changes a host or sends a message. Views share fixtures and some controls update only a local display. The separate legacy frontend is unchanged.
