# Core flows and state contracts

P0 baseline, 2026-12-24. These rules take precedence over illustrative names, dates, counts and incidental copy in PNGs.

## Ordinary correspondence and amended boundaries

See [message-purpose policy](../messaging-policy.md), [isolated public-service design](../security-boundaries.md) and [update design](../releases-and-updates.md). The campaign requirements below apply to marketing, not to all messages stored in MailLido.

Conversations composer adds “Korespondencja” / “Wiadomość marketingowa”. Ordinary correspondence supports plain text, optional normal signature, CRM history and explicit recipients without automatically injected unsubscribe or tracking. A campaign/plain-text format switch cannot bypass marketing controls. Scope-aware preferences replace an ambiguous universal opt-out flag.

## Mailbox setup and readiness

Three steps: **Dane → Połączenie → Testy**. Data: address, display name, owner and mailbox access. Connection: SMTP host/port/TLS/auth plus IMAP host/port/TLS/auth; secret inputs are masked and existing secrets are never returned to the browser. Validate required fields before test.

Test connection performs separate SMTP and IMAP connectivity/authentication checks. It does not send an email. “Wyślij wiadomość testową” is a separate action with an explicitly entered recipient and sender preview. Show testing, success, timeout, TLS/certificate, authentication and unsupported-auth results independently, with timestamps and redacted diagnostic IDs.

“Zapisz jako nieaktywną” always means saved, not ready. “Aktywuj skrzynkę” requires both current tests successful for the current configuration. Editing connection/authentication invalidates prior test readiness. Each saved mailbox has “Testuj połączenie”. Authentication failure pauses affected sending, shows recovery action and does not imply the optional tracking service failed.

Health: untested → testing → ready or degraded. Save/test responses are distinct. Readiness is periodically reassessed; stale or failed required checks trigger preflight. A manually paused campaign does not resume automatically when a test passes.

## Campaign wizard

Exactly four steps: **Odbiorcy → Treść → Harmonogram → Sprawdzenie**.

1. Audience: name, groups/segments, filtered contacts, exclusions and language mode. Show matched, excluded, eligible and unknown-language counts separately. Snapshot enrollment at launch; new segment members are not silently added to a running campaign.
2. Content: sequence steps, subject/body per language, sender identity/signature/footer selection, recipient preview, HTML/plain text, deliberate test send. Variables have typed allowed values and explicit missing-value behavior. Empty required personalization blocks affected recipients.
3. Schedule: sending mailbox, IANA time zone, weekdays/window, start date, shared mailbox daily cap and minimum spacing; required stop conditions; tracking off by default. Delays are resolved into allowed future windows. UI previews the next eligible time and DST behavior.
4. Preflight: revalidate audience, suppression, current mailbox/public unsubscribe health, every required language/sequence variant, variables, limits and schedule. Show blocker count with direct fix links. Launch disabled until resolved, then an explicit final summary with recipient count, sender and start time.

Language options: fixed campaign language or per-contact language. Contact language uses a supported tag, not a custom field. UI locale never changes contact/campaign language. Initial content languages: PL, EN, DE, TR, RU, LT, LV, IT, FR; unknown is explicit. Regional matching may resolve de-DE → de if supported and shown in preview. Unknown or absent translation blocks launch unless user selects an explicit fallback. Resolve the entire subject/body/signature/footer/unsubscribe locale together; do not silently mix languages.

Approved content and resolved language are versioned per send intent. Editing a running campaign creates a draft revision for unsent messages and requires preflight/approval; already accepted messages are immutable. Test messages do not advance enrollments.

Required stop conditions: matching human reply, unsubscribe, permanent bounce, campaign pause/cancel and mailbox disable/failure. Out-of-office is classified separately. Suppression is rechecked immediately before external submission. Pause/cancel cannot recall a message already in flight; disclose that narrow race.

## Send ledger and unknown outcome

Separate queued, submitting, SMTP accepted, known transient failure, permanent failure, cancelled and unknown outcome. “SMTP przyjęło” is not “Dostarczono” or “Przeczytano”.

Unknown outcome opens attempt history with timestamps and evidence. No automatic retry. Operator can record evidence of acceptance, cancel the pending intent, or explicitly authorize a new attempt after a duplicate-risk warning; require reason and audit record. Never label mere connection acceptance as final SMTP message acceptance.

Known retryable failures show next retry and bounded attempt count. Authentication failure blocks mailbox sending and links to retest. Retry actions must remain scoped to eligible rows, never blanket-resend an entire campaign.

## Conversation lifecycle

Inbox → Archive or Trash → Restore. Archive is reversible and retains search/history. Trash retains content until explicit purge; proposed default automatic purge is **off** in the first release. Retention configuration must be explicit, not assumed from the concept.

Use action labels “Archiwizuj”, “Przenieś do kosza”, “Przywróć”, “Usuń trwale z MailLido”. The confirmation specifies selected thread/message count and attachments. Initial operations affect MailLido only, not remote IMAP folders/messages. Purging must retain minimal remote identifiers/tombstones to prevent sync from immediately reimporting the deleted content. Do not remove suppression with contact or message deletion.

Reply, reply-all and forward show exact recipients and sending identity. Attachments have size/type errors before submit. Save drafts; warn on unsaved navigation. Concurrent edits/replies show a conflict banner with reload/review, not silent overwrite. A failed send preserves draft and uses the same uncertain-outcome rules as campaigns.

## Import, groups and suppression

CSV only in the first release. Steps: file → mapping → preview → result. Required email mapping; explicit duplicate policy (update existing non-empty fields or keep existing). Do not clear existing fields from empty CSV cells unless explicitly selected. Normalization and validation must be shared with manual entry; do not strip plus tags or assume provider-specific dot equivalence.

Show valid, invalid, duplicate and suppressed counts. Default skip suppressed rows; import cannot reactivate them. Invalid language may be explicitly mapped to unknown; do not silently guess from country. Preview is a sample; full validation runs before committing each row. Partial completion reports exact created/updated/skipped/failed counts and downloadable row errors. Retrying failed rows must not duplicate successes.

Manual groups have explicit membership; dynamic segments store bounded filter rules. Suppression always overrides campaign eligibility, even if a segment preview includes the contact for CRM work. Contact deletion does not delete independent suppression.

## Public recipient pages

Public GET displays a localized confirmation without login or address disclosure. No authenticated search/navigation. Confirm POST commits opt-out state and its event durably in the isolated public database, then shows “Rezygnacja zapisana. Nie otrzymasz kolejnych wiadomości marketingowych od tego zespołu.” Repeated confirmation is idempotent and shows the same success. Failure to persist shows “Nie udało się zapisać rezygnacji. Spróbuj ponownie.” and never a success tick.

Invalid token shows a generic unavailable-link message without recipient details or a personalized sender contact. Implement provider-compatible one-click POST separately during P2; check current standards there. Tracking disabled does not block unsubscribe or sending. Tracking data is approximate because bots/proxies can trigger it; never promise to identify who read an email.

The private core pulls and reconciles events through an outbound authenticated connection. Before marketing submission it must successfully check current public opt-out state; failed or inconsistent checks pause marketing. Core-side suppression remains authoritative negative state even after a public restore. The public zone has no CRM connection. See the security boundary document for race and compromise limitations.

## Backup and recovery

Owner-only local backup list: queued, running, complete, failed. Do not offer download for incomplete output. Selection → validate manifest/version/files → show restore scope → require reauthentication + typed organization confirmation → enter maintenance → restore → health verification. Retain the prior usable backup. Sending always remains paused after restore until explicit review; this is not an optional checkbox.

Keys are stored/recovered separately through established tooling; never show secrets in screenshots/logs or imply the backup alone contains everything needed. S3/SFTP are deferred, disabled if shown, not selectable fake implementations.

## Shared state copy

| State | Polish copy/action | Behavior |
| --- | --- | --- |
| Initial empty contacts | “Nie ma jeszcze kontaktów” / “Importuj CSV” | Offer manual add too |
| Filter empty | “Brak wyników dla tych filtrów” / “Wyczyść filtry” | Preserve search until cleared |
| Loading | “Wczytywanie…” | Skeleton in stable layout; no false zero totals |
| Fetch failure | “Nie udało się wczytać danych” / “Spróbuj ponownie” | Keep filters and safe previous data marked stale |
| Save failure | “Nie zapisano zmian” | Preserve input; field errors or retry |
| Validation | “Uzupełnij wymagane pola” | Error summary + inline field links |
| Permission denied | “Nie masz dostępu do tego widoku” | No object data; safe return |
| Session expired | “Sesja wygasła. Zaloguj się ponownie” | Preserve unsent draft safely; no auto-send after login |
| Conflict | “Dane zostały zmienione przez inną osobę” | Compare/reload before overwrite |
| Partial import | “Import zakończony z błędami” / “Pobierz błędne wiersze” | Show exact outcome counts |
| Unknown SMTP | “Serwer nie potwierdził wyniku. Nie ponawiamy automatycznie.” | Review evidence; no blind retry |
| Tracking off | “Śledzenie wyłączone” | Metrics unavailable, not zero |
| Disabled action | Explain unmet prerequisite beside control | No tooltip-only explanation |

English translations are required with equivalent meaning in implementation. Avoid hard-coded dates, promises of delivery, or unsupported capabilities from demonstration data.

