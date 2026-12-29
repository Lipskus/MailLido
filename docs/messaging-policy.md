# Message purpose and plain correspondence

Decision: 2026-12-24, following product-owner approval of P0 and three implementation requirements.

F0.1 clarification (2026-12-29): manual history entries and drafts never submit. Apply the same marketing preflight from the composer. Subscription records require source, date, scope and withdrawal history; absence of suppression is not enrollment. See [C8](product-pl/crm.md) and [P3](product-pl/poczta.md).

## F0.2 — four campaign types, two purposes (2026-12-29)

Campaigns are a delivery workflow. Save the selected type separately from purpose, rendering, tracking and subscription state. Use [K5](product-pl/kampanie.md) and [acceptance case 59](product-pl/scenariusze.md) for all entry points.

| Type | Purpose and eligibility | Default message |
| --- | --- | --- |
| Correspondence | Non-marketing, explicit recipients and a documented operational reason. No subscription or public service required. | Separate plain messages, optional signature, no tracking or opt-out artifacts. Only case-specific reminders conditional on no reply. |
| Cold mailing | Marketing outreach, no newsletter subscription required or created. Verify applicable contact policy, monitored replies, suppression and opt-out readiness. | Plain text body, no HTML alternative, no pixel or rewritten links, ordinary localized sender identity and short text opt-out. Attachments allowed. |
| Marketing | Same marketing protections, no list enrollment implied. | Text or HTML, localized opt-out, measurement off by default. |
| Newsletter | Marketing plus active address and list-specific enrollment at submission. | Text or HTML, localized opt-out, measurement off by default. |

A list withdrawal ends that enrollment. A general marketing objection applies across marketing types and channels in the workspace. Do not relabel an issue to bypass a withdrawal. Human replies stop dependent steps, not independent future newsletter issues. Unknown required eligibility holds delivery. Changing a draft type requires a fresh review; never convert approved work in place.

## Purpose rules

| Property | Correspondence | Marketing purpose |
| --- | --- | --- |
| Entry point | Conversations: New message, Reply, Reply all, Forward; operational campaigns | Promotional campaigns or individual marketing from the composer |
| Purpose | Individual non-marketing conversation, requested reply or operational communication | Promotional outreach, marketing sequences and newsletters |
| Rendering | Plain text by default; optional email-safe HTML | Plain text or email-safe HTML; same policy in either format |
| Unsubscribe insertion | No automatic unsubscribe block or List-Unsubscribe headers | Required recipient opt-out under product policy |
| Signature | Optional personal/team signature; no mandatory marketing footer | Approved localized identity/footer and opt-out |
| Tracking | Off, no pixels or rewritten links | Optional, disabled by default |
| Audience | Explicit composer recipients or individually justified, frozen operational recipients | Explicit audience snapshot and preflight |
| History | Thread, contact timeline, assignment and tasks | Campaign ledger plus conversation history |
| Public-service dependency | None for genuine non-marketing correspondence | Current suppression check required before submission |

Cold email is not automatically non-marketing. Text-only formatting, an individually typed address or absence of a newsletter template does not determine the purpose. MailLido must not label a “cold mail” switch as an exemption from recipient preferences or applicable rules. Classification is explicit and auditable, not inferred by an AI classifier. Applicable country/provider requirements must be assessed for the actual use case.

In Poland, Article 398 of the Electronic Communications Law addresses commercial information including direct marketing and prior consent; merely adding an opt-out is not a substitute for that requirement. This specification is a product boundary, not a declaration that a particular campaign is lawful.

## Composer and persistence

Add a clear purpose control: “Korespondencja” / “Wiadomość marketingowa”. A new manual non-marketing message defaults to Correspondence; an existing draft/enrollment keeps its recorded purpose. Replies to campaign mail may be genuine correspondence, but show the previous marketing context. Purpose is saved with each draft, message and send intent, with actor and timestamp.

Correspondence preview shows “Bez automatycznej stopki rezygnacji · Śledzenie wyłączone”. An optional ordinary signature remains available. Do not edit imported received/sent messages retroactively or remove links from quoted history. Do not inject a footer, pixel, tracking redirect or bulk-unsubscribe header in new correspondence. Preserve multipart/plain-text behavior and explicit recipients. An individual message can be stored in CRM without enrolling anyone in a campaign.

Marketing selected in the composer uses the same server-side eligibility and opt-out enforcement as Campaigns. Changing a campaign to plain text must not disable those controls. Existing marketing enrollments cannot be converted into a mass correspondence job. Server authorization, mailbox limits, audit and uncertain-SMTP handling apply to both workflows.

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
3. Manual marketing and plain-text promotional campaigns remain blocked by marketing opt-out and missing required opt-out capability.
4. An all-outbound block prevents both workflows.
5. Imported messages retain original content; marketing preference survives deletion/reimport.
6. Purpose changes and relevant administrative overrides are audited; the API cannot bypass checks hidden in the UI.

Sources checked 2026-12-24: [Electronic Communications Law, Article 398](https://isap.sejm.gov.pl/isap.nsf/download.xsp/WDU20240001221/U/D20241221Lj.pdf). The international sending policy remains a deployment/use-case decision.

