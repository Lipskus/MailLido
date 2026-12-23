# MailLido interface system

P0 design baseline, 2026-12-24. PNGs show visual intent; this document defines implementation measurements. They are not browser screenshots or accessibility test evidence.

## Shell and navigation

Primary order: **Today / Dzisiaj → Contacts / Kontakty → Campaigns / Kampanie → Conversations / Rozmowy → Sales / Sprzedaż → Reports / Raporty**. Settings / Ustawienia stays at the bottom. Never introduce a second CRM, inbox or campaign navigation tree.

Desktop sidebar: 232 px; top bar: 64 px; content gutter: 24 px; page heading followed by description, toolbar, main work area. Search is permission-filtered and spans contacts, companies, campaigns and conversations. No search, avatar or authenticated navigation on login, recovery, invitation acceptance or public pages.

Contacts secondary navigation: Contacts, Companies, Groups, Suppression. Settings sections: General, Mailboxes, Senders and footers, Team, Public services, Backups, Audit log. Prefer one shared secondary navigation component: top tabs on wide settings editors, section selector on narrow screens. Some PNGs explore a left section list; do not implement two different navigation systems. General contains workspace preferences, profile and data-field configuration.

## Tokens

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| canvas | #F7F9F8 | #10171C | Workspace background |
| surface | #FFFFFF | #182229 | Forms, tables, panels |
| surface-subtle | #EFF4F1 | #202D34 | Hover, secondary panels |
| text | #172822 | #F1F6F3 | Body, headings |
| muted | #52665C | #B3C4BC | Secondary copy |
| border | #CFDAD3 | #42554B | Structural boundaries |
| input-border | #71857A | #8FA79B | Interactive boundaries |
| action | #087552 | #63DDB4 | Primary action |
| on-action | #FFFFFF | #10231B | Button text |
| focus | #1268B3 | #82BFFF | Focus ring |
| danger | #B42332 | #FF9AA4 | Error/destructive text |
| warning | #8C5300 | #F4C46A | Warnings |
| brand | #159978 | #22B892 | Logo, decorative accents |

Brand emerald is not automatically suitable for small white button text. Use the darker action token. Status requires icon + text, never only a colored dot. Accent colors in generated concepts are approximate; these tokens are canonical.

UI typeface: Inter (bundled with OFL attribution when implemented), system sans fallback. Logo lettering: Manrope Bold converted to outlines. Body 14/20 px desktop, form labels 14/20 medium, page headings 26/32 semibold, section headings 18/26, metadata minimum 12/18. Mobile body and text inputs 16/24. Use tabular numerals for money and counts; do not use all caps for paragraphs.

Spacing scale: 4, 8, 12, 16, 24, 32, 48 px. Radius: inputs/buttons 6, panels 8, status pill 999. Border 1 px. Shadows only for floating menus/drawers; no gradients or decorative background blobs in implementation.

## Components and behavior

| Component | Contract |
| --- | --- |
| Table | Default row minimum 44 px; comfortable option 52 px; variable height for wrapped content; server-side sort/filter/pagination; 25 rows by default |
| Selection | Header selects visible page only; explicit separate action to select all matching records with count; bulk action confirms scope |
| Toolbar | Search + filters + primary CTA; wrap into rows; never squeeze primary action out of view |
| Buttons | 36 px desktop visual height in 44 px target; mobile minimum 44 px target; label destructive action explicitly |
| Inputs | Labels above fields, required marker explained; helper/error below; preserve entered values after validation error |
| Drawer | 480–640 px desktop; title and close; independent body scrolling; sticky action footer; full-screen under 768 px |
| Dialog | 480 px ordinary, 640 px destructive preview; focus trap, Escape when safe, return focus to trigger |
| Toast | Success for reversible short actions; durable errors remain inline; undo for archive/trash only when action is still reversible |
| Status | Text + icon; saved, pending, partial, failed and ready distinct; timestamps are part of health results |
| Empty state | Differentiate no data from no matching filters; one relevant CTA, no fake metrics |
| Pagination | Preserve filters and selection scope in URL; changing filter clears stale bulk selection with notice |
| Rich text | Limited email-safe controls, HTML/plain-text preview, validated variables, separate sender/footer blocks |
| Destructive confirmation | Object name/count, effect, local/remote semantics, cancel default; no vague OK |
| Long-running job | Durable job ID, progress/count when known, cancel only if supported, row errors downloadable; no fake percentage |

## Responsive contract

| Width | Layout |
| --- | --- |
| ≥1440 | Full sidebar; list/detail/context where each has usable width |
| 1024–1439 | Sidebar collapsible to 72 px rail; conversation context in drawer; campaign validation folded into side panel |
| 768–1023 | Navigation drawer; two columns only when each ≥320 px; forms usually one column |
| 320–767 | Single task at a time; full-screen detail/editor; bottom nav Today, Contacts, Conversations, More; More opens Campaigns, Sales, Reports, Settings |

Tables on mobile show key identity/status/owner in stacked rows with detail access; advanced columns may use a labeled horizontal scroll region, never force the entire page sideways. Sales switches to stage selector + list; drag-and-drop has a Move to stage action. Conversation list and conversation detail are separate screens, with context in a collapsible sheet. Campaign steps become a compact “Step 2 of 4” header. Save and primary action stay visible without covering the focused field or virtual keyboard.

Titles wrap; email addresses use overflow-wrap:anywhere; table text may truncate only when full value is reachable by keyboard/tap via detail, not hover alone. Do not truncate primary action labels. Use min-width:0 in flex/grid children, avoid fixed content heights. At 200% zoom use the corresponding narrow layout. Test Polish, German and long no-space strings. Do not hard-code copy or pixel positions from PNGs.

## Accessibility implementation gates

Target WCAG 2.2 AA: semantic headings/landmarks, labeled controls, visible keyboard focus, sufficient contrast, error summaries linking to fields, live announcements for async status, reduced motion, non-drag alternatives, no color-only meaning. Readable message HTML must remain inside a sanitized container. Respect dark mode for app chrome without inverting email content blindly.

P0 checks only supplied token contrast and static images. Keyboard, screen reader, zoom, touch targets, responsive overflow and real component contrast require P1/P8 browser evidence.

