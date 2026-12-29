# Message purpose and plain correspondence

Decision: 2026-12-24, following product-owner approval of P0 and three implementation requirements.

F0.1 clarification (2026-12-29): manual history entries and drafts never submit. Apply the same marketing preflight from the composer. Subscription records require source, date, scope and withdrawal history; absence of suppression is not enrollment. See [C8](product-pl/crm.md) and [P3](product-pl/poczta.md).

## Two workflows

| Property | Correspondence | Campaign / marketing |
| --- | --- | --- |
| Entry point | Conversations: New message, Reply, Reply all, Forward | Campaigns or individual marketing from the composer |
| Purpose | Individual non-marketing conversation, requested reply or operational communication | Promotional outreach, sequences and newsletters |
| Rendering | Plain text by default; optional email-safe HTML | Plain text or email-safe HTML; same policy in either format |
| Unsubscribe insertion | No automatic unsubscribe block or List-Unsubscribe headers | Required recipient opt-out under product policy |
| Signature | Optional personal/team signature; no mandatory marketing footer | Approved localized identity/footer and opt-out |
| Tracking | Off, no pixels or rewritten links | Optional, disabled by default |
| Audience | Explicit recipients in composer; no segment/bulk enrollment | Explicit audience snapshot and preflight |
| History | Thread, contact timeline, assignment and tasks | Campaign ledger plus conversation history |
| Public-service dependency | None for genuine non-marketing correspondence | Current suppression check required before submission |

Cold email is not automatically non-marketing. Text-only formatting, an individually typed address or absence of a newsletter template does not determine the purpose. MailLido must not label a “cold mail” switch as an exemption from recipient preferences or applicable rules. Classification is explicit and auditable, not inferred by an AI classifier. Applicable country/provider requirements must be assessed for the actual use case.

In Poland, Article 398 of the Electronic Communications Law addresses commercial information including direct marketing and prior consent; merely adding an opt-out is not a substitute for that requirement. This specification is a product boundary, not a declaration that a particular campaign is lawful.

## Composer and persistence

Add a clear purpose control: “Korespondencja” / “Wiadomość marketingowa”. A new manual non-marketing message defaults to Correspondence; an existing campaign draft/enrollment keeps Marketing. Replies to campaign mail may be genuine correspondence, but show the previous marketing context. Purpose is saved with each draft, message and send intent, with actor and timestamp.

Correspondence preview shows “Bez automatycznej stopki rezygnacji · Śledzenie wyłączone”. An optional ordinary signature remains available. Do not edit imported received/sent messages retroactively or remove links from quoted history. Do not inject a footer, pixel, tracking redirect or bulk-unsubscribe header in new correspondence. Preserve multipart/plain-text behavior and explicit recipients. An individual message can be stored in CRM without enrolling anyone in a campaign.

Marketing selected in the composer uses the same server-side eligibility and opt-out enforcement as Campaigns. Changing a campaign to plain text must not disable those controls. Existing campaign enrollments cannot be converted into a mass correspondence job. Server authorization, mailbox limits, audit and uncertain-SMTP handling apply to both workflows.

## Recipient preferences

Replace an ambiguous single “blocked” flag with reason and scope:

- Marketing opt-out: blocks marketing across the workspace, including manual marketing sends; does not by itself prohibit a genuine requested operational reply.
- All outbound blocked: blocks both workflows; only an authorized, audited administrative correction can alter a manual block.
- Permanent delivery failure: blocks further automatic delivery; correction requires address/provider review.
- Temporary transport failure: delivery retry policy, not a preference.

Show the scope in contact and composer views. A marketing opt-out displays a notice in correspondence: “Kontakt zrezygnował z marketingu. Wysyłaj wyłącznie właściwą korespondencję niereklamową.” It does not silently re-enable campaign eligibility. Deleting/reimporting contacts cannot clear preferences. Out-of-office detection and campaign stop rules remain independent.

## Acceptance

1. A plain correspondence message contains only the composed body and selected ordinary signature; no injected unsubscribe/tracking artifacts.
2. Sending/storing/replying to correspondence works with no public service configured.
3. Manual marketing and plain-text campaigns remain blocked by marketing opt-out and missing required opt-out capability.
4. An all-outbound block prevents both workflows.
5. Imported messages retain original content; marketing preference survives deletion/reimport.
6. Purpose changes and relevant administrative overrides are audited; the API cannot bypass checks hidden in the UI.

Sources checked 2026-12-24: [Electronic Communications Law, Article 398](https://isap.sejm.gov.pl/isap.nsf/download.xsp/WDU20240001221/U/D20241221Lj.pdf). The international sending policy remains a deployment/use-case decision.

