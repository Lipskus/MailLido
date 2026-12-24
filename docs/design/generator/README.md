> Historical design evidence. The [current workflow proposal](../../product-pl/README.md) takes precedence for future screens.

# MailLido · B + C visual proposals

Review the **original image-generator output** below. No HTML renderer, compositing or retouching was used for these PNGs. Each numbered board contains four proposed screens in reading order, not four native-size browser screenshots. Board 16 replaces the signed-out treatment in earlier mixed boards. The [earlier browser studies](../bc/README.md) remain a workflow inventory only. The owner approved the visual direction. Browser implementation approval remains separate.

[Signed-out correction](16.png) · [Interaction requirements](../../restart/experience.md) · [Architecture](../../restart/architecture.md)

| Board | View IDs | Contents |
|---|---|---|
| [1](01.png) | 1–4 | Today, contact directory, person and import |
| [2](02.png) | 5–8 | Campaigns, audience, editor and schedule |
| [3](03.png) | 9–12 | Campaign review, delivery, inbox and trash |
| [4](04.png) | 13–16 | Pipeline, deal, reporting and mailboxes |
| [5](05.png) | 17–20 | Mailbox setup, sender, team and public services |
| [6](06.png) | 21–24 | Backup, sign-in, onboarding and unsubscribe |
| [7](07.png) | 25–28 | Dark inbox, mobile reply, settings and exclusions |
| [8](08.png) | 29–32 | Audit, companies, segments and calendar |
| [9](09.png) | 33–36 | Custom fields, states and provider connections |
| [10](10.png) | 37–40 | Thread, composer, templates and merge |
| [11](11.png) | 41–44 | Affiliations, invitation, MFA and recovery |
| [12](12.png) | 45–48 | Quarantine, SMTP review, ownership and restore |
| [13](13.png) | 49–52 | TLS, updates and unsubscribe confirmation |
| [14](14.png) | 53–56 | Public errors, verification and session expiry |
| [15](15.png) | 57–60 | Throttling, empty workspace, import repair and task |
| [16](16.png) | 22, 23, 24, 51 | Sign-in, owner setup, opt-out and confirmation without application chrome |
| [17](17.png) | 20, 21, 47, 48 | Corrected isolation, host restore, organization owner transfer and public-only backup drill |

## Review notes

- Use the compact horizontal shell, ruled lists, editorial headings and adjacent context. Never derive permissions, actual numbers, Polish copy or contractual behavior from generated pixels. Use the [brand masters](../../../assets/brand/README.md) in production.
- 02–04: use one filtered audience count. SMTP acceptance is not delivery. Do not show healthy IMAP totals when a mailbox has failed. A saved configuration is not an activation.
- 05–06: the private service initiates the pull. The public service cannot reach CRM or store private segments. A diagram pointing into the private zone is incorrect. No indexing control or public CRM forms. Restore stays host-controlled. Keep the inactive mailbox save option.
- 07–11: omit desktop navigation on phones and all authenticated chrome on signed-out and public routes. Show only scopes actually requested. Plain individual correspondence has neither tracking nor an automatic unsubscribe footer. Preserve historical addresses and restrictions when merging.
- 12–15: keep uncertain deliveries on hold. Keep recovery material private, avoid revealing account existence, and do not infer a successful update from a downloaded archive.

## Signed-out reference

![Standalone access and recipient pages](16.png)

## Administrative corrections

Use this board for content hierarchy, not its alternate typography. The arrow means the private side initiates requests. Do not allow download of quarantined files. The owner transfer concerns the organization, not a single contact. Demo mode never enables real sending.

![Administration](17.png)

## Gallery

### 1. Today, contact directory, person and import

![Today, contact directory, person and import](01.png)

### 2. Campaigns, audience, editor and schedule

![Campaigns, audience, editor and schedule](02.png)

### 3. Campaign review, delivery, inbox and trash

![Campaign review, delivery, inbox and trash](03.png)

### 4. Pipeline, deal, reporting and mailboxes

![Pipeline, deal, reporting and mailboxes](04.png)

### 5. Mailbox setup, sender, team and public services

![Mailbox setup, sender, team and public services](05.png)

### 6. Backup, sign-in, onboarding and unsubscribe

![Backup, sign-in, onboarding and unsubscribe](06.png)

### 7. Dark inbox, mobile reply, settings and exclusions

![Dark inbox, mobile reply, settings and exclusions](07.png)

### 8. Audit, companies, segments and calendar

![Audit, companies, segments and calendar](08.png)

### 9. Custom fields, states and provider connections

![Custom fields, states and provider connections](09.png)

### 10. Thread, composer, templates and merge

![Thread, composer, templates and merge](10.png)

### 11. Affiliations, invitation, MFA and recovery

![Affiliations, invitation, MFA and recovery](11.png)

### 12. Quarantine, SMTP review, ownership and restore

![Quarantine, SMTP review, ownership and restore](12.png)

### 13. TLS, updates and unsubscribe confirmation

![TLS, updates and unsubscribe confirmation](13.png)

### 14. Public errors, verification and session expiry

![Public errors, verification and session expiry](14.png)

### 15. Throttling, empty workspace, import repair and task

![Throttling, empty workspace, import repair and task](15.png)
