# Sales, Today and event report implementation

## P6

Shared opportunities link the existing contact without copying contact data. Explicit conversion from a conversation requires write access to its mailbox. Source conversation identifiers are hidden from viewers without that mailbox grant. Stages are new, qualified, proposal, negotiation, won and lost; loss requires a reason. Value/currency, expected close and active workspace assignees are editable with revision checks and activity history. A record owner is not an authorization bypass.

Tasks support due dates, completion, contact/opportunity/conversation links and assignments. Conversation-linked tasks are scoped to mailbox access. Opportunity creation can explicitly request a follow-up task; both commit atomically, and replaying the same request key does not duplicate either. Changed payloads cannot reuse the key. Viewer mutation is denied. Current UI includes opportunity creation/detail/outcome and task create/edit/assign/complete/reopen, with paginated active/all-task lists. Conversation-linked assignment choices require mailbox send access. Richer link editing, stage customization and bulk actions remain open. Persistent in-app reminders were added in the [files/reminders/tracking continuation](files-reminders-tracking.md).

Today shows the current user's overdue/next-24-hour tasks, accessible active conversations whose latest non-automatic message is inbound, inactive mailboxes and failed/unknown/blocked submissions. Counts and details apply mailbox grants. It is not a promise that an accepted message was delivered.

## P7

Reports use attempts whose start timestamp falls within an inclusive UTC date window (default 30 days, maximum 366). Reply and bounce counts are distinct intent IDs in that cohort, with events before the end of the window. Multiple replies to one message count once. Reply rate denominator is all attempted messages, including failures; an empty denominator yields unavailable, not zero percent. SMTP acceptance, rejection, failure, unknown and submitting remain separate. Delivery is unavailable without evidence.

Unsubscribe count is the current public-opt-out state of distinct contacts in the attempted cohort, explicitly not a historic event count. Pipeline summaries are current shared sales records, independent of date/mailbox filters, grouped by stage and currency; currencies are never added together. Reports and CSV exports apply mailbox scope; exports additionally require the explicit export capability. Optional tracking is off by default. The [tracking continuation](files-reminders-tracking.md) adds marketing-only opt-in, per-intent approximate observations and health status. Untracked cohorts keep opens/clicks unavailable, never misleading zeroes.

Local tests cover idempotent creation/rules, revision conflicts, won/lost validation, assignment, Viewer denial, hidden source conversations/tasks, report scope, duplicate reply events, dates and unavailable delivery/tracking. Browser tests cover creation, won outcome, task completion and report labels. This slice does not close all P6/P7 acceptance gates.

The checkpoint passed all six jobs in [GitHub CI 51488901510](https://github.com/Lipskus/MailLido/actions/runs/51488901510), including the expanded browser workflow and PostgreSQL permission/event tests.

## Linked task creation continuation

Conversation and opportunity details now open the Today task form with an explicit source label. The source must load successfully before submission; unavailable sources display an error and can be explicitly detached. Conversation task owner choices come from that mailbox's eligible assignees. The server independently checks source access and the owner's send grant, infers the linked contact, and retains idempotent creation and revision checks. Successful creation clears the source URL so a later standalone task cannot inherit it accidentally.

The GitHub browser workflow creates a conversation-linked task, checks its persisted conversation/contact IDs, edits its mailbox-eligible owner and completes it. It also creates an opportunity-linked task and checks the persisted opportunity ID before editing/completion/reopening. Existing backend tests cover hidden conversation tasks and assignment without send access. This linked-task checkpoint did not introduce automatic reminders or delivery; persistent in-app reminders were added in the later continuation.

A cross-module backend acceptance scenario now prepares a synthetic correspondence sequence, records SMTP acceptance, ingests/replays the human reply, checks follow-up cancellation, assigns the conversation, converts it to a deal with an idempotent follow-up task, completes the task and records a won outcome. It verifies report totals and grant revocation without copying contacts. The SMTP outcome in this scenario is a test double; the independent TLS transport tests remain responsible for protocol behavior.

The first linked-task browser run (CI 51546545876) exposed a select remount while assignees loaded. The task editor now uses a controlled owner value and disables selection until the eligible list arrives, without replacing the element on query completion. That failed run is retained as diagnostic evidence, not acceptance.
