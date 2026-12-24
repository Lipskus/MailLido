# Outbound files, reminders and optional tracking

## Private outbound files

The author-owned draft API accepts one file operation at a time with the draft revision. Uploads use bounded base64 JSON (5 MiB per file; 20 files and 7 MiB raw content per draft); private gateways accept at most 8 MiB request bodies. The existing attachment quota counts incoming, draft and queued files together. Source attachments can be copied explicitly only after mailbox read authorization. Each copy has its own private storage object. Uploaded names are reduced to a printable basename.

A database constraint requires exactly one attachment owner: draft, send intent or conversation message. Queuing moves draft files to the immutable intent in the same transaction. SMTP reads bounded bytes, sends ordinary MIME attachments and never exposes Bcc in MIME. Acceptance moves the same stored file to history without resending or copying. Unknown outcomes retain the queued files and remain non-retryable. Missing/unreadable files produce a terminal pre-submission failure. Draft deletion deletes files only after commit. Private downloads use attachment disposition, octet-stream, no-store and mailbox/author scope.

No malware scan is claimed. Sending files remains an explicit author action. Forwarding includes an explicit file picker from the open conversation; files are not silently attached to a text forward.

## Task reminders

A Celery job runs every minute and materializes at most 500 due-task reminders per run, catching up after downtime. The unique task/owner/due-date key prevents duplicate notifications on replay. The private panel polls every 30 seconds and shows a reminder bell on every module. Users can acknowledge or snooze for an hour (API also supports 15 minutes or a day). Completing, moving the due date or reassigning the task hides obsolete reminders. A new owner/due date gets its own reminder. Reopening the same acknowledged task with the same owner and date does not automatically repeat it.

Reads and updates check the current task owner and mailbox visibility. Notifications are in-app only: no automatic emails, browser push subscription or notification permission is required. A closed browser will see persisted reminders when reopened; it cannot receive a foreground panel alert while closed.

## Tracking and public data boundary

Tracking is off by default and requires explicit opt-in on a marketing campaign. Ordinary correspondence rejects opt-in and receives no tracking resources. Preparation provisions independent random capabilities through the existing mTLS control process. Up to 19 HTTPS destination links and one open pixel are generated per message; unsubscribe links are excluded. Links expire after 90 days. Send claims check capability availability and stop before SMTP if the public tracking records are unavailable. Updating an already prepared campaign does not rewrite its snapshot.

The public tracking table contains only a random handle, bearer-token verifier, kind, random encrypted-capsule digest, expiration and first-observed timestamp. It contains no contact IDs, email hashes, email addresses, subjects, bodies, destination URLs or decryption keys. The mapping from handles to send intents stays private.

Click destinations use standard AES-256-GCM via Python cryptography and browser WebCrypto. The random key, nonce and ciphertext travel in the URL fragment, which browsers do not send in HTTP requests. Before redirecting, the browser posts only the fragment's SHA-256 digest; the public service verifies the previously provisioned digest. This binds the destination capsule to that capability without storing its content. The fixed public script validates HTTPS and excludes URL credentials. Failed acknowledgement or invalid capsules do not redirect. A nonce CSP, no-referrer and no-store headers apply. JavaScript is required for tracked clicks.

This is containment of stored data, not an anonymity guarantee. A compromised public process can falsify observations and alter future served JavaScript. The recipient's email and browser necessarily contain the destination link. Do not add analytics, session replay, injected third-party scripts or full URL logging to recipient pages; they would invalidate the stated data boundary.

Observations are first-seen per capability, not exact counts of human activity. Core polls up to 200 capabilities per run, in bounded control batches. Reports count distinct tracked intents with an observed open/click in the attempt cohort; multiple links in one message count as one clicked message. Dates follow the report's UTC cohort/window. Tracking health indicates stale/unavailable data. Untracked cohorts retain null metrics rather than misleading zeroes. Privacy proxies and scanners can create or suppress observations; these metrics are not evidence of reading or delivery.

## Regression and integration gates

- Backend: draft revision and author scope, quota/count/size limits, scoped attachment copying, atomic draft-to-intent-to-history movement, missing-file pre-SMTP failure and unknown-outcome file retention without retry, MIME over real loopback SMTP/TLS, task reminder replay/snooze/ack and mailbox revocation, tracking opt-in and capsule interoperability, unavailable tracking preflight and report scope.
- Public: strict provision allowlist, hidden control routes, valid capability and capsule digest, first-observation deduplication, expiry and no-cache pixels.
- Integration: actual core mTLS client provisions and queries capabilities in the separate public database; the internet-facing process receives only opaque proofs.
- Browser: file upload/save/reopen, persisted task reminder and snooze, marketing opt-in control, exact public WebCrypto redirect script and failed acknowledgement.
- GitHub CI runs these on each push along with generated OpenAPI drift, frontend build, Docker isolation and production packaging/recovery tests.

Live provider acceptance, CA/DNS issuance, two-host network acceptance and release attestations remain separate production gates. These features do not publish a production release or authorize real-recipient sending.

## Accepted implementation checkpoint — 2026-12-24

Commit `55fed76c80aa326d183ce649c923cfb7c516cd25` passed all seven jobs in [GitHub CI 51553681486](https://github.com/Lipskus/MailLido/actions/runs/51553681486): 128 PostgreSQL backend tests, 14 public-service tests, Chromium scenarios, installer checks, container isolation, actual recipient mTLS integration, and production packaging/certificate/recovery fixtures. JUnit and browser artifacts are retained by CI for 14 days.

The first feature run exposed a narrow-screen header overflow, a PostgreSQL test lifecycle error after closing a streaming response, and an unformatted generated migration. The next run exposed an ambiguous accessible name on the campaign purpose selector. The compact header preserves accessible logout, the download test uses a real transactional lifecycle, the migration is formatted and the select has an explicit accessible name. No failing assertions were removed or weakened. Tracking additionally deduplicates equivalent plain-text and HTML-escaped destinations; attachment failures and unknown outcomes have explicit no-retry regressions.

The three implementation blocks are complete within the scope above. In-app reminders are not email/push notifications; tracked links require JavaScript and expire after 90 days; malware scanning and full HTML forwarding remain outside this slice. Passing fixtures does not close live provider, CA/DNS, two-host network or release-signing acceptance.
