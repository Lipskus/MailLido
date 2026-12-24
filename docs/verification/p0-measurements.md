# P0 comparison — Chromium

[Source run](https://github.com/Lipskus/MailLido/actions/runs/51598737409) · [Screen pairs and limitations](rebuild-audit.md)

The last column counts pixels with a difference greater than 32 in any RGB channel. It is not a design completion score. Screen 26 uses a resized reference (889 × 1769 → 390 × 844). All other captures match reference dimensions. Text, state, fixture data and dates differ. Exact differences include minor color shifts.

Relative to [the first measurement](https://github.com/Lipskus/MailLido/actions/runs/51598123043), the above-threshold fraction changed from 84.50% to 18.27% for trash, 24.89% to 13.42% for mailbox setup, and 24.92% to 11.76% for sender footers. Backdrop color affects the entire image; these deltas do not measure workflow completeness.

| Reference | Actual viewport | Changed pixels (any) | Above threshold |
|---|---:|---:|---:|
| 01-today.png | 1672 × 941 | 1,550,450 | 16.12% |
| 02-contacts.png | 1672 × 941 | 1,554,626 | 14.19% |
| 03-contact-detail.png | 1672 × 941 | 1,549,668 | 13.26% |
| 04-contact-import.png | 1672 × 941 | 1,543,208 | 13.42% |
| 05-campaigns.png | 1672 × 941 | 1,560,707 | 11.98% |
| 06-campaign-audience.png | 1672 × 941 | 1,536,621 | 14.91% |
| 07-campaign-editor.png | 1672 × 941 | 1,537,109 | 11.96% |
| 08-campaign-schedule.png | 1672 × 941 | 1,557,978 | 12.90% |
| 09-campaign-preflight.png | 1672 × 941 | 1,554,141 | 15.84% |
| 10-campaign-detail.png | 1672 × 941 | 1,462,228 | 11.69% |
| 11-conversations.png | 1672 × 941 | 1,549,277 | 14.03% |
| 12-conversations-trash.png | 1672 × 941 | 1,571,107 | 18.27% |
| 13-sales.png | 1672 × 941 | 1,553,545 | 11.55% |
| 14-deal-detail.png | 1672 × 941 | 1,526,594 | 12.02% |
| 15-reports.png | 1672 × 941 | 1,558,723 | 13.04% |
| 16-settings-mailboxes.png | 1672 × 941 | 1,446,498 | 11.05% |
| 17-mailbox-wizard.png | 1672 × 941 | 1,538,652 | 13.42% |
| 18-sender-footers.png | 1672 × 941 | 1,534,442 | 11.76% |
| 19-team.png | 1672 × 941 | 1,552,825 | 11.35% |
| 20-public-services.png | 1672 × 941 | 1,498,021 | 11.04% |
| 21-backups.png | 1672 × 941 | 1,552,265 | 17.32% |
| 22-login.png | 1672 × 941 | 1,569,053 | 5.86% |
| 23-onboarding.png | 1671 × 941 | 1,530,924 | 16.42% |
| 24-unsubscribe.png | 1672 × 941 | 1,571,648 | 4.36% |
| 25-dark-inbox.png | 1672 × 941 | 1,573,330 | 18.18% |
| 26-mobile-conversation.png | 390 × 844 | 329,138 | 17.33% |
| 27-general-settings.png | 1672 × 941 | 1,544,797 | 12.36% |
| 28-suppression.png | 1672 × 941 | 1,543,069 | 13.23% |
| 29-audit.png | 1672 × 941 | 1,555,072 | 10.79% |
| 30-companies.png | 1672 × 941 | 1,543,741 | 13.08% |
| 31-groups.png | 1672 × 941 | 1,549,909 | 12.99% |
| 32-tasks.png | 1672 × 941 | 1,559,347 | 12.63% |
| 33-custom-fields.png | 1672 × 941 | 1,501,481 | 10.68% |
| 34-interface-states.png | 1672 × 941 | 1,554,185 | 12.29% |
