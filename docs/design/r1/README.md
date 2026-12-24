# R1 · MailLido desktop directions

**For review.** Each column uses the same example records, task counts and message at 1680 × 1050. Click any image to inspect it at native size. These are static studies, not accepted browser baselines or an interactive implementation.

| A · Sidebar | B · Top navigation | C · Workspace |
|---|---|---|
| [![Today A](A-today.png)](A-today.png) | [![Today B](B-today.png)](B-today.png) | [![Today C](C-today.png)](C-today.png) |
| [![Contacts A](A-contacts.png)](A-contacts.png) | [![Contacts B](B-contacts.png)](B-contacts.png) | [![Contacts C](C-contacts.png)](C-contacts.png) |
| [![Campaign A](A-campaign.png)](A-campaign.png) | [![Campaign B](B-campaign.png)](B-campaign.png) | [![Campaign C](C-campaign.png)](C-campaign.png) |
| [![Inbox A](A-inbox.png)](A-inbox.png) | [![Inbox B](B-inbox.png)](B-inbox.png) | [![Inbox C](C-inbox.png)](C-inbox.png) |

- **A:** persistent labels and left-to-right editing. Closest to P0, at the cost of 224 px of width.
- **B:** full-width work area, persistent right-hand context and a compact global menu. Prefer this for reviewing a message alongside CRM history. Plan an overflow menu at narrow widths.
- **C:** module rail plus saved views and folders. Twelve rows in Contacts versus ten. More room for writing, but the contact inspector needs a toggle and the icons need accessible labels.

Compare finding a saved group, checking a variable against a recipient and replying without losing deal context. Decide on the shell separately from where to put sequence steps and contact details.

Original exploration boards: [A](sketches/A.png), [B](sketches/B.png), [C](sketches/C.png). Use the individual renders for typography, examples and brand. The exploratory boards contain approximate lettering and marks.

To regenerate the individual studies after installing the existing frontend dependencies with npm ci, run `CHROMIUM=/path/to/chromium node docs/design/r1/render.cjs` from the repository root. Fonts and browser builds affect the output. No backend is involved. See the [acceptance contract](../../restart/experience.md).
