# P3 contacts implementation

Date: 2026-12-24. P3 is in progress, not accepted as complete.

Implemented: private contacts with normalized email identities, standard language codes, names/company text, tags and typed custom field definitions; search/language/state filters; archive/trash/restore and permanent contact deletion; CSV preview, explicit column mapping in the API, duplicate policy, row validation and idempotent application; CSV export with spreadsheet formula neutralization. The UI supports creation, filters, state actions and imports using standard headers. Mapping controls and typed custom-field editing are now implemented in the UI.

Imports are bounded to 1000 rows and 500000 text characters; invalid rows block the whole apply operation, avoiding hidden partial success. An idempotency key and payload digest make retries return the existing result. The original endpoint remains atomic. The current [continuation](roadmap-closeout.md) adds author-owned resumable 100-row chunks with cancellation, retaining the 1,000-row file limit. Export refuses more than 10000 rows rather than silently truncating; use filters for larger datasets.

A minimal recipient identity survives contact deletion so existing suppression cannot be erased by re-importing the same case-normalized address. This is retained personal data in the private zone, not anonymized deletion. Explicit trash retention cleanup is implemented; complete legal erasure requires a separate identity/suppression retention decision. The UI reports recorded opt-out state; absence of an opt-out is not a claim of consent.

Tests cover preview-before-write, invalid rows, duplicate updates/retries, typed custom fields, viewer denial, archival state preservation, formula-safe export and suppression after delete/re-import. The browser test creates a contact, archives/restores it and applies a CSV import. [GitHub run 51483343093](https://github.com/Lipskus/MailLido/actions/runs/51483343093) passed all six jobs after fixing the browser-test formatting gate.

Continued implementation adds company records with revision checks and linked contact renames, contact editing/history and shared notes, scoped mailbox history, tags/filtering/bulk state/language/tag edits, CSV column mapping and custom-field controls. Language signatures and sender names are managed per mailbox and snapshotted for prepared messages. GitHub CI 51496390974 verified records/mapping/assignment; CI 51498925387 verified retention-aware cleanup and persistent all-outbound restrictions.
