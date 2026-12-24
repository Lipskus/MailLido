# P0 review and evidence

Date: 2026-12-24. Status: product owner accepted the P0 visual direction, then supplied correspondence, isolation and update requirements. This is not application release evidence.

## Delivered

- 34 native PNG concepts: 33 views including dark/mobile variants, plus one shared-state board.
- Core module coverage, settings and public/authentication surfaces mapped in screens.md, with secondary forms and states explicitly described.
- 11 standalone SVG masters with outlined lettering, transparent PNG lockups, standalone marks, app/maskable icons and multi-size ICO.
- Written navigation, component, responsive, permissions and critical workflow contracts.
- Source scripts for reproducible logo exports and asset validation; original licensed Manrope source font and OFL.

## Visual review

Every retained PNG was visually inspected. Revised the campaign wizard to four steps; corrected inactive-mailbox resume controls; separated save from activation and SMTP from IMAP health; made suppression/restore-pause safeguards non-optional; removed authenticated chrome from login and public unsubscribe; replaced an empty German footer's fake preview; clarified optional tracking and server-side storage.

Reviewed the production vector at full lockup size and favicon 16/32/48 px in brand-preview.png. The river/inlet negative space is simplified at favicon size. SVGs contain vector paths rather than bitmap logos or external font dependencies. The screenshot logo remains an approximate concept; production masters supersede it.

## Static verification

Run from the repository root:

```sh
python tools/design/check_assets.py
```

The check decodes all 34 mockup PNGs, records actual dimensions/checksums, validates SVG XML and absence of embedded raster/external references, checks transparent lockup PNGs and ICO sizes, and checks relative Markdown file links. LICENSE is preserved from the remote base tree and is not rewritten by this package.

These checks do not prove keyboard behavior, accessible focus, responsive CSS, data correctness in an application, email rendering or SMTP/IMAP functionality.

## Illustration limitations and implementation decisions

Generated PNGs are visual references, not synchronized data fixtures or pixel-perfect component exports. Some incidental examples differ across screens; use the explicit contracts in screens.md and flows.md.

- Settings concepts explore both horizontal tabs and a side section list. Implement one shared navigation system using the canonical section names and responsive selector defined in design-system.md.
- The groups concept illustrates a country filter. Language is a separate standard field and must be selectable independently; never infer campaign language from country.
- Some mock dates are historical demo dates. Build deterministic current-context fixtures for browser tests rather than copying these dates.
- The campaign attempt sidebar's connection acceptance is not final message acceptance. Use “Połączono z serwerem” until a final SMTP acceptance is known; uncertain outcomes remain unresolved without blind retry.
- Suppression event actors must distinguish recipient/system/member. Demonstration initials next to unsubscribe records are not a specification that a team member initiated recipient opt-out.
- State-board partial import is a warning/partial outcome despite successful rows; implementation must not style it as complete success.
- Extra data-field category labels are illustrative. No new integration, automation builder, permission override, subscription plan or XLSX import is added to first-release scope.
- Surface colors and text sizes in PNGs are approximate. Tokens and minimum sizes in design-system.md are authoritative.

## Remaining gates

The product owner accepted the gallery; proceed to P1 with the amendments recorded in screens.md. P1 must validate long Polish/German text, 320/390/768/1024/1440/1920 layouts, 200% zoom, keyboard/focus, dark mode and error behavior in real browser components. P2–P8 must supply integration, permission, delivery, recovery and release evidence from the roadmap.

P0 visual direction is accepted and amended specifications are recorded; implementation and final interactive acceptance remain unchecked. No deployments, real-recipient sends or data migration were performed.


## Token contrast calculation

Computed from specified sRGB token values; not sampled from generated PNGs. All six body-text pairs exceed 4.5:1. This is a limited static check, not a WCAG conformance claim.

| Pair | Foreground | Background | Ratio |
| --- | --- | --- | --- |
| Light text | #172822 | #FFFFFF | 15.41:1 |
| Light muted | #52665C | #FFFFFF | 6.15:1 |
| Light button | #FFFFFF | #087552 | 5.71:1 |
| Dark text | #F1F6F3 | #182229 | 14.79:1 |
| Dark muted | #B3C4BC | #182229 | 8.88:1 |
| Dark button | #10231B | #63DDB4 | 9.80:1 |
