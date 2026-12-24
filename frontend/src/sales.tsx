import SetupChecklist from "./setup-checklist";
import { Drawer } from "./interface";
import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api } from "./api";

type Deal = {
  id: string;
  title: string;
  contact_id: string;
  owner_id: number;
  stage: string;
  value: string;
  currency: string;
  expected_close: string | null;
  lost_reason: string;
  revision: number;
  history?: { action: string; created_at: string; changes: unknown }[];
};
type Task = {
  owner_id: number;
  thread_id: string | null;
  contact_id: string | null;
  opportunity_id: string | null;
  id: string;
  title: string;
  due_at: string;
  completed_at: string | null;
  revision: number;
};
const stages = {
  new: "Nowa",
  qualified: "Zakwalifikowana",
  proposal: "Oferta",
  negotiation: "Negocjacje",
  won: "Wygrana",
  lost: "Przegrana",
};
const currencies = [
  "EUR",
  "PLN",
  "USD",
  "GBP",
  "CHF",
  "CZK",
  "SEK",
  "NOK",
  "DKK",
  "CAD",
  "AUD",
  "JPY",
];
export default function Sales({ role }: { role: string }) {
  const { t, i18n } = useTranslation();
  const source = new URLSearchParams(location.hash.split("?")[1] || "").get(
    "thread",
  );
  const preferences = useQuery({
    queryKey: ["workspace-preferences"],
    queryFn: () => api<{ currency: string }>("/workspace/"),
  });
  const [view, setView] = useState("board");
  const [stage, setStage] = useState("");
  const [offset, setOffset] = useState(0);
  const [adding, setAdding] = useState(!!source);
  const [selected, setSelected] = useState<Deal>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [key, setKey] = useState(() => crypto.randomUUID());
  const deals = useQuery({
    queryKey: ["sales", stage, offset],
    queryFn: () =>
      api<{ count: number; results: Deal[] }>(
        `/sales/opportunities/?stage=${stage}&offset=${offset}`,
      ),
  });
  const contacts = useQuery({
    queryKey: ["sales-contacts"],
    queryFn: () =>
      api<{ results: { id: string; name: string; email: string }[] }>(
        "/contacts/?state=active",
      ),
    enabled: adding && !source,
  });
  const assignees = useQuery({
    queryKey: ["assignees"],
    queryFn: () =>
      api<{ results: { user_id: number; user__username: string }[] }>(
        "/sales/assignees/",
      ),
  });
  const detail = useQuery({
    queryKey: ["deal", selected?.id, selected?.revision],
    queryFn: () => api<Deal>(`/sales/opportunities/${selected!.id}/`),
    enabled: !!selected,
  });
  async function run(fn: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    try {
      await fn();
      await deals.refetch();
    } catch {
      setError(
        t(
          "Nie można zapisać zmiany. Sprawdź dane, uprawnienia i aktualność widoku.",
        ),
      );
    } finally {
      setBusy(false);
    }
  }
  async function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    await run(async () => {
      await api("/sales/opportunities/", "POST", {
        request_key: key,
        title: f.get("title"),
        ...(source
          ? { source_thread_id: source }
          : { contact_id: f.get("contact") }),
        ...(f.get("owner") ? { owner_id: Number(f.get("owner")) } : {}),
        value: f.get("value"),
        currency: f.get("currency"),
        expected_close: f.get("expected") || null,
        ...(f.get("followup")
          ? { follow_up_days: Number(f.get("followup")) }
          : {}),
      });
      setAdding(false);
      setKey(crypto.randomUUID());
    });
  }
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    await run(async () => {
      const result = await api<Deal>(
        `/sales/opportunities/${selected!.id}/`,
        "PATCH",
        {
          revision: selected!.revision,
          title: f.get("title"),
          stage: f.get("stage"),
          owner_id: Number(f.get("owner")),
          value: f.get("value"),
          currency: f.get("currency"),
          expected_close: f.get("expected") || null,
          lost_reason: f.get("reason"),
        },
      );
      setSelected(result);
    });
  }
  return (
    <section>
      {error && <p role="alert">{error}</p>}
      <div className="contact-tools">
        <div className="segmented">
          <button
            type="button"
            className="text-button"
            aria-pressed={view === "board"}
            onClick={() => setView("board")}
          >
            {t("Tablica")}
          </button>
          <button
            type="button"
            className="text-button"
            aria-pressed={view === "list"}
            onClick={() => setView("list")}
          >
            {t("Lista")}
          </button>
        </div>
        <label>
          {t("Etap sprzedaży")}
          <select
            value={stage}
            onChange={(e) => {
              setStage(e.target.value);
              setOffset(0);
            }}
          >
            <option value="">{t("Wszystkie etapy")}</option>
            {Object.entries(stages).map(([v, label]) => (
              <option key={v} value={v}>
                {t(label)}
              </option>
            ))}
          </select>
        </label>
        {role !== "viewer" && (
          <button className="primary inline" onClick={() => setAdding(!adding)}>
            {t("Dodaj szansę")}
          </button>
        )}
      </div>
      {adding && (
        <form
          className="panel security-panel"
          onSubmit={create}
          onChange={() => setKey(crypto.randomUUID())}
        >
          <h2>{t("Nowa szansa sprzedaży")}</h2>
          <label>
            {t("Nazwa szansy")}
            <input name="title" required maxLength={160} />
          </label>
          {source ? (
            <p>{t("Kontakt zostanie powiązany z wybraną rozmową.")}</p>
          ) : (
            <label>
              {t("Kontakt szansy")}
              <select name="contact" required>
                <option value="">{t("Wybierz kontakt")}</option>
                {contacts.data?.results.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name || c.email}
                  </option>
                ))}
              </select>
            </label>
          )}
          <div className="mailbox-grid">
            <label>
              {t("Opiekun szansy")}
              <select name="owner">
                <option value="">{t("Przypisz do mnie")}</option>
                {assignees.data?.results.map((m) => (
                  <option key={m.user_id} value={m.user_id}>
                    {m.user__username}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t("Wartość szansy")}
              <input
                name="value"
                type="number"
                min="0"
                max="999999999999.99"
                step="0.01"
                defaultValue="0"
                required
              />
            </label>
            <label>
              {t("Waluta")}
              <select
                name="currency"
                defaultValue={preferences.data?.currency || "EUR"}
              >
                {currencies.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label>
              {t("Planowane zamknięcie")}
              <input name="expected" type="date" />
            </label>
            <label>
              {t("Zadanie kontrolne za dni (opcjonalne)")}
              <input name="followup" type="number" min="1" max="365" />
            </label>
          </div>
          <button className="primary inline" disabled={busy}>
            {t("Zapisz szansę")}
          </button>
        </form>
      )}
      {deals.isError && <p role="alert">{t("Nie można pobrać szans.")}</p>}
      {deals.isPending && <p role="status">{t("Ładowanie…")}</p>}
      {view === "board" && (
        <div
          className="pipeline-board"
          role="region"
          aria-label={t("Tablica sprzedaży")}
          tabIndex={0}
        >
          {Object.entries(stages)
            .filter(([key]) => !stage || key === stage)
            .map(([key, label]) => {
              const rows =
                deals.data?.results.filter((d) => d.stage === key) || [];
              return (
                <section className="pipeline-stage" key={key}>
                  <h2>
                    {t(label)}{" "}
                    <span className="count-badge">{rows.length}</span>
                  </h2>
                  {rows.map((d) => (
                    <button
                      className="deal-card"
                      key={d.id}
                      onClick={() => setSelected(d)}
                    >
                      <strong>{d.title}</strong>
                      <span>
                        {Number(d.value).toLocaleString(i18n.language)}{" "}
                        {d.currency}
                      </span>
                      <small>{d.expected_close || t("Bez terminu")}</small>
                    </button>
                  ))}
                  {!rows.length && (
                    <p className="stage-empty">
                      {t("Brak szans w tym etapie")}
                    </p>
                  )}
                </section>
              );
            })}
        </div>
      )}
      {view === "list" && (
        <div
          className="panel table-scroll security-panel"
          role="region"
          aria-label={t("Szanse sprzedaży")}
          tabIndex={0}
        >
          <table>
            <caption>
              {t("Szanse sprzedaży")}
              {deals.data ? ` (${deals.data.count})` : ""}
            </caption>
            <thead>
              <tr>
                <th>{t("Nazwa")}</th>
                <th>{t("Etap sprzedaży")}</th>
                <th>{t("Wartość")}</th>
                <th>{t("Planowane zamknięcie")}</th>
              </tr>
            </thead>
            <tbody>
              {deals.data?.results.map((d) => (
                <tr key={d.id}>
                  <td>
                    <button
                      className="text-button"
                      onClick={() => setSelected(d)}
                    >
                      {d.title}
                    </button>
                  </td>
                  <td>
                    {t(stages[d.stage as keyof typeof stages] || d.stage)}
                  </td>
                  <td>
                    {d.value} {d.currency}
                  </td>
                  <td>{d.expected_close || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {deals.data?.count === 0 && (
            <p>{t("Nie ma jeszcze szans sprzedaży.")}</p>
          )}
        </div>
      )}
      <div className="member-actions">
        <button
          className="text-button"
          disabled={!offset}
          onClick={() => setOffset(Math.max(0, offset - 100))}
        >
          {t("Poprzednia strona")}
        </button>
        <button
          className="text-button"
          disabled={!deals.data || offset + 100 >= deals.data.count}
          onClick={() => setOffset(offset + 100)}
        >
          {t("Następna strona")}
        </button>
      </div>
      {selected && (
        <Drawer title={selected.title} onClose={() => setSelected(undefined)}>
          {error && <p role="alert">{error}</p>}
          <section className="panel">
            {role !== "viewer" && (
              <a
                className="text-button"
                href={`#today?opportunity=${selected.id}`}
              >
                {t("Utwórz zadanie dla szansy")}
              </a>
            )}
            {role !== "viewer" && (
              <form key={`${selected.id}-${selected.revision}`} onSubmit={save}>
                <label>
                  {t("Nazwa szansy")}
                  <input
                    name="title"
                    defaultValue={selected.title}
                    required
                    maxLength={160}
                  />
                </label>
                <div className="mailbox-grid">
                  <label>
                    {t("Zmień etap")}
                    <select name="stage" defaultValue={selected.stage}>
                      {Object.entries(stages).map(([v, label]) => (
                        <option value={v} key={v}>
                          {t(label)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    {t("Opiekun szansy")}
                    <select name="owner" defaultValue={selected.owner_id}>
                      {assignees.data?.results.map((m) => (
                        <option key={m.user_id} value={m.user_id}>
                          {m.user__username}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    {t("Wartość szansy")}
                    <input
                      name="value"
                      type="number"
                      min="0"
                      step="0.01"
                      defaultValue={selected.value}
                      required
                    />
                  </label>
                  <label>
                    {t("Waluta")}
                    <select name="currency" defaultValue={selected.currency}>
                      {currencies.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    {t("Planowane zamknięcie")}
                    <input
                      name="expected"
                      type="date"
                      defaultValue={selected.expected_close || ""}
                    />
                  </label>
                </div>
                <label>
                  {t("Powód przegranej")}
                  <input
                    name="reason"
                    maxLength={500}
                    defaultValue={selected.lost_reason}
                  />
                </label>
                <button className="primary inline" disabled={busy}>
                  {t("Zapisz zmiany szansy")}
                </button>
              </form>
            )}
            <h3>{t("Historia szansy")}</h3>
            <ul className="session-list">
              {detail.data?.history?.map((h, i) => (
                <li key={i}>
                  <span>{t(h.action)}</span>
                  <time>
                    {new Date(h.created_at).toLocaleString(i18n.language)}
                  </time>
                </li>
              ))}
            </ul>
            <button
              className="text-button"
              onClick={() => setSelected(undefined)}
            >
              {t("Zamknij szczegóły")}
            </button>
          </section>
        </Drawer>
      )}
    </section>
  );
}

type Overview = {
  due_count: number;
  tasks: Task[];
  unanswered_count: number;
  unanswered: { id: string; subject: string }[];
  mailbox_attention_count: number;
  send_attention_count: number;
};
export function Today({ role }: { role: string }) {
  const { t, i18n } = useTranslation();
  const [linked, setLinked] = useState(() => {
    const params = new URLSearchParams(location.hash.split("?")[1] || "");
    return params.get("thread")
      ? { kind: "thread", id: params.get("thread")! }
      : params.get("opportunity")
        ? { kind: "opportunity", id: params.get("opportunity")! }
        : null;
  });
  const source = useQuery({
    queryKey: ["task-source", linked?.kind, linked?.id],
    enabled: !!linked,
    queryFn: async () => {
      if (linked!.kind === "thread") {
        const detail = await api<{
          thread: { subject: string; mailbox_id: string };
        }>(`/conversations/${linked!.id}/`);
        const members = await api<{ id: number; username: string }[]>(
          `/mailboxes/${detail.thread.mailbox_id}/assignees/`,
        );
        return {
          title: detail.thread.subject,
          members: members.map((m) => ({
            user_id: m.id,
            user__username: m.username,
          })),
        };
      }
      const deal = await api<Deal>(`/sales/opportunities/${linked!.id}/`);
      return { title: deal.title, members: null };
    },
  });
  const campaigns = useQuery({
    queryKey: ["today-campaigns"],
    queryFn: () =>
      api<{
        results: {
          id: string;
          name: string;
          state: string;
          audience_count: number;
        }[];
      }>("/campaigns/"),
  });
  const [taskOffset, setTaskOffset] = useState(0);
  const [includeCompleted, setIncludeCompleted] = useState(false);
  const [editing, setEditing] = useState<Task>();
  const assignees = useQuery({
    queryKey: ["assignees"],
    queryFn: () =>
      api<{ results: { user_id: number; user__username: string }[] }>(
        "/sales/assignees/",
      ),
  });
  const eligible = useQuery({
    queryKey: ["task-assignees", editing?.thread_id],
    queryFn: async () => {
      const thread = await api<{ thread: { mailbox_id: string } }>(
        `/conversations/${editing!.thread_id}/`,
      );
      return api<{ id: number; username: string }[]>(
        `/mailboxes/${thread.thread.mailbox_id}/assignees/`,
      );
    },
    enabled: !!editing?.thread_id,
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [key, setKey] = useState(() => crypto.randomUUID());
  const overview = useQuery({
    queryKey: ["today"],
    queryFn: () => api<Overview>("/today/"),
  });
  const tasks = useQuery({
    queryKey: ["tasks", taskOffset, includeCompleted],
    queryFn: () =>
      api<{ count: number; results: Task[] }>(
        `/tasks/?offset=${taskOffset}&completed=${includeCompleted ? "all" : "open"}`,
      ),
  });
  async function run(fn: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    try {
      await fn();
      await Promise.all([overview.refetch(), tasks.refetch()]);
    } catch {
      setError(
        t(
          "Nie można zapisać zmiany. Sprawdź dane, uprawnienia i aktualność widoku.",
        ),
      );
    } finally {
      setBusy(false);
    }
  }
  async function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget,
      f = new FormData(form);
    await run(async () => {
      await api("/tasks/", "POST", {
        request_key: key,
        ...(linked
          ? {
              [linked.kind === "thread" ? "thread_id" : "opportunity_id"]:
                linked.id,
            }
          : {}),
        title: f.get("title"),
        ...(f.get("owner") ? { owner_id: Number(f.get("owner")) } : {}),
        due_at: new Date(String(f.get("due"))).toISOString(),
      });
      form.reset();
      setLinked(null);
      history.replaceState(null, "", "#today");
      setKey(crypto.randomUUID());
    });
  }
  async function saveTask(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    await run(async () => {
      await api(`/tasks/${editing!.id}/`, "PATCH", {
        revision: editing!.revision,
        title: f.get("title"),
        owner_id: Number(f.get("owner")),
        due_at: new Date(String(f.get("due"))).toISOString(),
      });
      setEditing(undefined);
    });
  }
  return (
    <section className="today-page">
      {["owner", "admin"].includes(role) && <SetupChecklist compact />}
      {error && <p role="alert">{error}</p>}
      {overview.isError && (
        <p role="alert">{t("Nie można pobrać podsumowania.")}</p>
      )}
      {overview.data && (
        <>
          <div className="summary-grid">
            {[
              [
                "Moje zadania: zaległe i najbliższe 24 godziny",
                overview.data.due_count,
              ],
              ["Rozmowy bez odpowiedzi", overview.data.unanswered_count],
              [
                "Skrzynki wymagające uwagi",
                overview.data.mailbox_attention_count,
              ],
              ["Wysyłki wymagające uwagi", overview.data.send_attention_count],
            ].map(([label, count]) => (
              <article className="panel" key={label}>
                <p>{t(String(label))}</p>
                <strong className="metric">{count}</strong>
              </article>
            ))}
          </div>
          <div className="today-left">
            <section className="panel security-panel today-conversations">
              <h2>{t("Rozmowy bez odpowiedzi")}</h2>
              {overview.data.unanswered.length === 0 && (
                <p>{t("Brak rozmów oczekujących na odpowiedź.")}</p>
              )}
              <ul className="session-list">
                {overview.data.unanswered.map((th) => (
                  <li key={th.id}>
                    <a href={`#conversations?thread=${th.id}`}>
                      {th.subject || t("Bez tematu")}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
            <section className="panel today-campaigns">
              <div className="section-heading">
                <h2>{t("Ostatnie kampanie")}</h2>
                <a className="text-button" href="#campaigns">
                  {t("Wszystkie kampanie")}
                </a>
              </div>
              {campaigns.isPending && <p role="status">{t("Ładowanie…")}</p>}
              {campaigns.isError && (
                <p role="alert">{t("Nie można pobrać kampanii.")}</p>
              )}
              {campaigns.data?.results.length === 0 && (
                <p>
                  {t(
                    "Zacznij od szkicu kampanii. Wysyłka wymaga osobnego zatwierdzenia.",
                  )}
                </p>
              )}
              <ul className="session-list">
                {campaigns.data?.results.slice(0, 5).map((c) => (
                  <li key={c.id}>
                    <a href={`#campaigns?q=${encodeURIComponent(c.name)}`}>
                      <strong>{c.name}</strong>
                      <small>
                        {t(
                          (
                            {
                              draft: "Szkic",
                              prepared: "Przygotowana",
                              running: "Wysyłanie",
                              paused: "Wstrzymana",
                              completed: "Zakończona",
                              cancelled: "Anulowana",
                            } as Record<string, string>
                          )[c.state] || c.state,
                        )}{" "}
                        · {t("Odbiorcy")}: {c.audience_count}
                      </small>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </>
      )}
      <section className="panel security-panel today-tasks">
        <h2>{t("Zadania zespołu")}</h2>
        <p>{t("Lista jest podzielona na strony po 100 dostępnych zadań.")}</p>
        <label className="checkbox">
          <input
            type="checkbox"
            checked={includeCompleted}
            onChange={(e) => {
              setIncludeCompleted(e.target.checked);
              setTaskOffset(0);
            }}
          />
          {t("Pokaż również zakończone zadania")}
        </label>
        {tasks.isError && <p role="alert">{t("Nie można pobrać zadań.")}</p>}
        <ul className="session-list">
          {tasks.data?.results.map((task) => (
            <li key={task.id}>
              <span>
                <strong>{task.title}</strong>{" "}
                {task.completed_at && <span>{t("Zakończone")}</span>}
                <br />
                <time>
                  {new Date(task.due_at).toLocaleString(i18n.language)}
                </time>
              </span>
              {role !== "viewer" && (
                <div className="member-actions">
                  <button
                    className="text-button"
                    onClick={() => setEditing(task)}
                  >
                    {t("Edytuj zadanie")}
                  </button>
                  <button
                    className="text-button"
                    disabled={busy}
                    onClick={() =>
                      void run(() =>
                        api(`/tasks/${task.id}/`, "PATCH", {
                          revision: task.revision,
                          completed: !task.completed_at,
                        }),
                      )
                    }
                  >
                    {t(
                      task.completed_at ? "Otwórz ponownie" : "Zakończ zadanie",
                    )}
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
        <div className="member-actions">
          <button
            className="text-button"
            disabled={!taskOffset}
            onClick={() => setTaskOffset(Math.max(0, taskOffset - 100))}
          >
            {t("Poprzednia strona")}
          </button>
          <button
            className="text-button"
            disabled={!tasks.data || taskOffset + 100 >= tasks.data.count}
            onClick={() => setTaskOffset(taskOffset + 100)}
          >
            {t("Następna strona")}
          </button>
        </div>
        {editing && role !== "viewer" && (
          <form
            className="workspace-form"
            key={`${editing.id}-${editing.revision}`}
            onSubmit={saveTask}
          >
            <h3>{t("Edytuj zadanie")}</h3>
            <label>
              {t("Nazwa zadania")}
              <input
                name="title"
                required
                maxLength={200}
                defaultValue={editing.title}
              />
            </label>
            <label>
              {t("Termin zadania")}
              <input
                name="due"
                type="datetime-local"
                required
                defaultValue={new Date(
                  new Date(editing.due_at).getTime() -
                    new Date(editing.due_at).getTimezoneOffset() * 60000,
                )
                  .toISOString()
                  .slice(0, 16)}
              />
            </label>
            <label>
              {t("Opiekun zadania")}
              <select
                name="owner"
                value={editing.owner_id}
                onChange={(e) =>
                  setEditing({ ...editing, owner_id: Number(e.target.value) })
                }
                disabled={
                  busy || (editing.thread_id ? !eligible.data : !assignees.data)
                }
                required
              >
                {(editing.thread_id
                  ? eligible.data?.map((m) => ({
                      user_id: m.id,
                      user__username: m.username,
                    }))
                  : assignees.data?.results
                )?.map((m) => (
                  <option value={m.user_id} key={m.user_id}>
                    {m.user__username}
                  </option>
                ))}
              </select>
            </label>
            {eligible.isError && editing.thread_id && (
              <p role="alert">{t("Nie można pobrać opiekunów tej rozmowy.")}</p>
            )}
            <button
              className="primary inline"
              disabled={busy || (!!editing.thread_id && !eligible.data)}
            >
              {t("Zapisz zadanie")}
            </button>
            <button
              type="button"
              className="text-button"
              onClick={() => setEditing(undefined)}
            >
              {t("Anuluj")}
            </button>
          </form>
        )}
        {tasks.data?.count === 0 && <p>{t("Brak otwartych zadań.")}</p>}
        {role !== "viewer" && (
          <details className="task-create" open={linked ? true : undefined}>
            <summary>{t("Nowe zadanie")}</summary>
            <form
              className="workspace-form"
              onSubmit={create}
              onChange={() => setKey(crypto.randomUUID())}
            >
              {linked && (
                <section>
                  <p>
                    {t("Zadanie powiązane z")}:{" "}
                    {source.data?.title || t("Ładowanie…")}
                  </p>
                  {source.isError && (
                    <p role="alert">
                      {t("Nie można otworzyć źródła zadania. Sprawdź dostęp.")}
                    </p>
                  )}
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => {
                      setLinked(null);
                      setKey(crypto.randomUUID());
                      history.replaceState(null, "", "#today");
                    }}
                  >
                    {t("Usuń powiązanie przed utworzeniem")}
                  </button>
                </section>
              )}
              <label>
                {t("Nazwa zadania")}
                <input name="title" maxLength={200} required />
              </label>
              <label>
                {t("Termin zadania")}
                <input type="datetime-local" name="due" required />
              </label>
              <label>
                {t("Opiekun nowego zadania")}
                <select
                  name="owner"
                  key={`${linked?.kind}-${linked?.id}`}
                  disabled={!!linked && !source.data}
                >
                  <option value="">{t("Przypisz do mnie")}</option>
                  {(linked?.kind === "thread"
                    ? source.data?.members
                    : assignees.data?.results
                  )?.map((m) => (
                    <option key={m.user_id} value={m.user_id}>
                      {m.user__username}
                    </option>
                  ))}
                </select>
              </label>
              <button
                className="primary inline"
                disabled={busy || (!!linked && !source.data)}
              >
                {t("Dodaj zadanie")}
              </button>
            </form>
          </details>
        )}
      </section>
    </section>
  );
}
