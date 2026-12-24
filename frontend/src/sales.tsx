import { Priorities, Updates, type Overview } from "./today";
import { Pencil, Square, SquareCheck } from "lucide-react";
import SetupChecklist from "./setup-checklist";
import { RecordPage } from "./interface";
import { useState, useRef, type FormEvent } from "react";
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
  source_thread_id?: string | null;
  contact_name?: string;
  owner_name?: string;
  company?: string;
  created_at?: string;
  next_tasks?: {
    id: string;
    title: string;
    due_at: string;
    owner__username: string;
    location: string;
    duration_minutes: number;
  }[];
  history?: {
    action: string;
    created_at: string;
    actor__username: string | null;
    task__title: string | null;
    changes: Record<
      string,
      string | number | { before: string; after: string }
    >;
  }[];
};
type Task = {
  duration_minutes: number;
  location: string;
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
function exportMeeting(task: Task) {
  const utc = (time: number) =>
    new Date(time)
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "");
  const escape = (value: string) =>
    value
      .replace(/\\/g, "\\\\")
      .replace(/\r\n|\r|\n/g, "\\n")
      .replace(/[,;]/g, "\\$&");
  const encoder = new TextEncoder();
  function fold(line: string) {
    let size = 0,
      result = "";
    for (const ch of line) {
      const length = encoder.encode(ch).length;
      if (size + length > 75) {
        result += "\r\n ";
        size = 1;
      }
      result += ch;
      size += length;
    }
    return result;
  }
  const start = Date.parse(task.due_at);
  const calendar = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//MailLido//Agenda//EN",
    "BEGIN:VEVENT",
    "UID:" + task.id + "@maillido.invalid",
    "SEQUENCE:" + task.revision,
    "DTSTAMP:" + utc(Date.now()),
    "DTSTART:" + utc(start),
    "DTEND:" + utc(start + task.duration_minutes * 60000),
    "SUMMARY:" + escape(task.title),
    "LOCATION:" + escape(task.location),
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ]
    .map(fold)
    .join("\r\n");
  const url = URL.createObjectURL(
    new Blob([calendar], { type: "text/calendar;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "MailLido.ics";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
}
const stages = {
  new: "Nowa",
  qualified: "Zakwalifikowana",
  proposal: "Oferta",
  negotiation: "Negocjacje",
  won: "Wygrana",
  lost: "Przegrana",
};
function totals(rows: Deal[], locale: string) {
  const amounts = new Map<string, number>();
  for (const d of rows)
    amounts.set(
      d.currency,
      (amounts.get(d.currency) ?? 0) + Math.round(Number(d.value) * 100),
    );
  return (
    Array.from(
      amounts,
      ([code, cents]) =>
        (cents / 100).toLocaleString(locale, { maximumFractionDigits: 2 }) +
        " " +
        code,
    ).join(" · ") || "—"
  );
}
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
  const opener = useRef<HTMLElement | null>(null);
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
  const [target, setTarget] = useState(() =>
    new URLSearchParams(location.hash.split("?")[1]).get("deal"),
  );
  const [chosen, setSelected] = useState<Deal>();
  const linkedDeal = useQuery({
    queryKey: ["linked-deal", target],
    enabled: !!target && !chosen,
    queryFn: () =>
      api<Deal>("/sales/opportunities/" + encodeURIComponent(target!) + "/"),
  });
  const selected = chosen ?? (target ? linkedDeal.data : undefined);
  function closeDeal() {
    setSelected(undefined);
    if (target) {
      setTarget(null);
      history.replaceState(null, "", "#sales");
    }
  }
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
    <section className="sales-page">
      {target && linkedDeal.isError && (
        <p role="alert">{t("Nie można pobrać szansy.")}</p>
      )}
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
                <section className="pipeline-stage" key={key} data-stage={key}>
                  <h2>
                    {t(label)}{" "}
                    <span className="count-badge">{rows.length}</span>
                  </h2>
                  <p className="stage-value">{totals(rows, i18n.language)}</p>
                  {rows.map((d) => (
                    <button
                      className="deal-card"
                      key={d.id}
                      onClick={(e) => {
                        opener.current = e.currentTarget;
                        setSelected(d);
                      }}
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
                      onClick={(e) => {
                        opener.current = e.currentTarget;
                        setSelected(d);
                      }}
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
        <RecordPage opener={opener} title={selected.title} onClose={closeDeal}>
          {error && <p role="alert">{error}</p>}
          <section className="panel deal-sheet">
            <button className="text-button" onClick={closeDeal}>
              ← {t("Sprzedaż")}
            </button>
            <div className="record-bar">
              <div>
                <h1>{selected.title}</h1>
                <p>{detail.data?.company}</p>
              </div>
              <strong>{totals([selected], i18n.language)}</strong>
              <span>{detail.data?.owner_name}</span>
              <span className="stage">
                {t(stages[selected.stage as keyof typeof stages])}
              </span>
            </div>
            <ol className="milestones">
              {Object.entries(stages)
                .filter(
                  ([key]) =>
                    key !== (selected.stage === "lost" ? "won" : "lost"),
                )
                .map(([key, label]) => (
                  <li
                    aria-current={key === selected.stage ? "step" : undefined}
                    key={key}
                  >
                    {t(label)}
                  </li>
                ))}
            </ol>
            <div className="deal-body">
              <div className="paper">
                <h2>{t("Historia szansy")}</h2>
                {detail.isError && (
                  <p role="alert">{t("Nie można pobrać szansy.")}</p>
                )}
                <ul className="event-stream">
                  {detail.data?.history?.map((h, i) => (
                    <li key={i}>
                      <time>
                        {new Date(h.created_at).toLocaleString(i18n.language)}
                      </time>
                      <b>{t(h.action)}</b>
                      <p>
                        {h.actor__username} {h.task__title}
                      </p>
                      {Object.entries(h.changes).map(([k, v]) => (
                        <small key={k}>
                          {t(
                            (
                              {
                                stage: "Etap sprzedaży",
                                value: "Wartość szansy",
                                owner_id: "Opiekun szansy",
                                title: "Nazwa szansy",
                                currency: "Waluta",
                                expected_close: "Planowane zamknięcie",
                                lost_reason: "Powód przegranej",
                                delay_days: "Dni",
                                due_at: "Termin zadania",
                                completed_at: "Zakończono",
                              } as Record<string, string>
                            )[k] || k,
                          )}
                          :{" "}
                          {typeof v === "object"
                            ? v.before + " → " + v.after
                            : String(v)}
                        </small>
                      ))}
                    </li>
                  ))}
                  {detail.data?.created_at &&
                    !detail.data.history?.some(
                      (h) => h.action === "opportunity.created",
                    ) && (
                      <li>
                        <time>
                          {new Date(detail.data.created_at).toLocaleString(
                            i18n.language,
                          )}
                        </time>
                        <b>{t("opportunity.created")}</b>
                      </li>
                    )}
                </ul>
                <h2>{t("Zadania")}</h2>
                {detail.data?.next_tasks?.map((task) => (
                  <article className="next-action" key={task.id}>
                    <b>{task.title}</b>
                    <p>
                      {new Date(task.due_at).toLocaleString(i18n.language)} ·{" "}
                      {task.owner__username}
                    </p>
                    {task.location}{" "}
                    {task.duration_minutes > 0 &&
                      task.duration_minutes + " min"}
                  </article>
                ))}
                {detail.data?.next_tasks?.length === 0 && (
                  <p>{t("Brak otwartych zadań")}</p>
                )}
                {role !== "viewer" && (
                  <a
                    className="text-button"
                    href={`#today?opportunity=${selected.id}`}
                  >
                    {t("Utwórz zadanie dla szansy")}
                  </a>
                )}
              </div>
              <div className="paper">
                <h2>{t("Szczegóły szansy")}</h2>
                <strong>{detail.data?.contact_name}</strong>
                {selected.contact_id && (
                  <a
                    className="text-button"
                    href={"#contacts?contact=" + selected.contact_id}
                  >
                    {t("Karta kontaktu")} →
                  </a>
                )}

                {detail.data?.source_thread_id && (
                  <a
                    className="text-button"
                    href={
                      "#conversations?thread=" + detail.data.source_thread_id
                    }
                  >
                    {t("Rozmowy")} →
                  </a>
                )}
                {role !== "viewer" && (
                  <form
                    key={`${selected.id}-${selected.revision}`}
                    onSubmit={save}
                  >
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
                        <select
                          name="currency"
                          defaultValue={selected.currency}
                        >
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
              </div>
            </div>{" "}
          </section>
        </RecordPage>
      )}
    </section>
  );
}

export function Today({ role }: { role: string }) {
  const { t, i18n } = useTranslation();
  const [linked, setLinked] = useState(() => {
    const params = new URLSearchParams(location.hash.split("?")[1] || "");
    return params.get("thread")
      ? { kind: "thread", id: params.get("thread")! }
      : params.get("opportunity")
        ? { kind: "opportunity", id: params.get("opportunity")! }
        : params.get("contact")
          ? { kind: "contact", id: params.get("contact")! }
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
      if (linked!.kind === "contact") {
        const person = await api<{ name: string; email: string }>(
          "/contacts/" + encodeURIComponent(linked!.id) + "/",
        );
        return { title: person.name || person.email, members: null };
      }
      const deal = await api<Deal>(`/sales/opportunities/${linked!.id}/`);
      return { title: deal.title, members: null };
    },
  });
  const [agenda, expand] = useState(location.hash === "#today?agenda=1");
  const [month, setMonth] = useState(() => new Date());
  const monthStart = new Date(month.getFullYear(), month.getMonth(), 1);
  const monthEnd = new Date(month.getFullYear(), month.getMonth() + 1, 1);
  const keyDay = (d: Date) =>
    [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, "0"),
      String(d.getDate()).padStart(2, "0"),
    ].join("-");
  const [ownerFilter, owner] = useState("");
  const [dateFilter, date] = useState("");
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
  const taskParams = new URLSearchParams({
    offset: String(taskOffset),
    completed: includeCompleted ? "all" : "open",
  });
  if (agenda && ownerFilter) taskParams.set("owner", ownerFilter);
  if (agenda && dateFilter) {
    const day = new Date(dateFilter + "T00:00:00");
    if (Number.isFinite(day.getTime())) {
      taskParams.set("after", day.toISOString());
      day.setDate(day.getDate() + 1);
      taskParams.set("before", day.toISOString());
    }
  }
  const calendar = useQuery({
    queryKey: [
      "calendar",
      monthStart.toISOString(),
      ownerFilter,
      includeCompleted,
    ],
    enabled: agenda,
    queryFn: async () => {
      const params = new URLSearchParams({
        after: monthStart.toISOString(),
        before: monthEnd.toISOString(),
        completed: includeCompleted ? "all" : "open",
      });
      if (ownerFilter) params.set("owner", ownerFilter);
      const days: Record<string, number> = {};
      for (let offset = 0; offset < 1000000; offset += 100) {
        params.set("offset", String(offset));
        const page = await api<{ count: number; results: Task[] }>(
          `/tasks/?${params}`,
        );
        for (const task of page.results) {
          const day = keyDay(new Date(task.due_at));
          days[day] = (days[day] || 0) + 1;
        }
        if (offset + 100 >= page.count) break;
      }
      return days;
    },
  });
  const tasks = useQuery({
    queryKey: ["tasks", taskParams.toString()],
    queryFn: () =>
      api<{ count: number; results: Task[] }>(`/tasks/?${taskParams}`),
  });
  async function run(fn: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    try {
      await fn();
      await Promise.all([
        overview.refetch(),
        tasks.refetch(),
        agenda && calendar.refetch(),
      ]);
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
              [linked.kind + "_id"]: linked.id,
            }
          : {}),
        title: f.get("title"),
        ...(f.get("owner") ? { owner_id: Number(f.get("owner")) } : {}),
        duration_minutes: Number(f.get("duration")),
        location: String(f.get("location") || ""),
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
        duration_minutes: Number(f.get("duration")),
        location: String(f.get("location") || ""),
        due_at: new Date(String(f.get("due"))).toISOString(),
      });
      setEditing(undefined);
    });
  }
  return (
    <section className="today-page" data-agenda={agenda}>
      {["owner", "admin"].includes(role) && <SetupChecklist compact />}
      {error && <p role="alert">{error}</p>}
      {overview.isError && (
        <p role="alert">{t("Nie można pobrać podsumowania.")}</p>
      )}
      {overview.isPending && <p role="status">{t("Ładowanie…")}</p>}
      {!agenda && overview.data && <Priorities data={overview.data} />}
      <div className="priority-stack">
        <section className="desk-block planner">
          <div className="desk-cap">
            <h2>{t("Plan zespołu")}</h2>
            <button
              className="text-button"
              aria-expanded={agenda}
              onClick={() => {
                setTaskOffset(0);
                history.replaceState(
                  null,
                  "",
                  agenda ? "#today" : "#today?agenda=1",
                );
                expand(!agenda);
              }}
            >
              {t(agenda ? "Dzisiaj" : "Zadania")} →
            </button>
            <strong>{tasks.data?.count}</strong>
          </div>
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
          {agenda && (
            <div className="contact-tools">
              <label>
                {t("Opiekun zadania")}
                <select
                  value={ownerFilter}
                  onChange={(e) => {
                    setTaskOffset(0);
                    owner(e.target.value);
                  }}
                >
                  <option value="">{t("Wszystkie")}</option>
                  {assignees.data?.results.map((u) => (
                    <option key={u.user_id} value={u.user_id}>
                      {u.user__username}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {t("Data")}
                <input
                  type="date"
                  value={dateFilter}
                  onChange={(e) => {
                    setTaskOffset(0);
                    date(e.target.value);
                  }}
                />
              </label>
              <button
                className="text-button"
                onClick={() => {
                  setTaskOffset(0);
                  date("");
                  owner("");
                }}
              >
                {t("Wyczyść filtry")}
              </button>
            </div>
          )}
          {tasks.isError && <p role="alert">{t("Nie można pobrać zadań.")}</p>}
          <ul
            className="session-list"
            tabIndex={0}
            aria-label={t("Plan zespołu")}
          >
            {tasks.data?.results.map((task) => (
              <li key={task.id} className="plan-row">
                <time
                  title={new Date(task.due_at).toLocaleString(i18n.language)}
                >
                  {new Date(task.due_at).toLocaleTimeString(i18n.language, {
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: false,
                  })}
                </time>
                <strong>
                  {task.title}
                  {task.duration_minutes > 0 && (
                    <small> · {task.duration_minutes} min</small>
                  )}
                  {task.location && <small> · {task.location}</small>}
                  {agenda && (
                    <small>
                      {" "}
                      ·{" "}
                      {
                        assignees.data?.results.find(
                          (u) => u.user_id === task.owner_id,
                        )?.user__username
                      }
                      {task.duration_minutes > 0 && (
                        <button
                          className="text-button"
                          onClick={() => exportMeeting(task)}
                        >
                          {t("Pobierz .ics")}
                        </button>
                      )}
                      {task.thread_id && (
                        <a href={"#conversations?thread=" + task.thread_id}>
                          {" "}
                          · {t("Rozmowy")} →
                        </a>
                      )}
                      {task.contact_id && (
                        <a href={"#contacts?contact=" + task.contact_id}>
                          {" "}
                          · {t("Karta kontaktu")} →
                        </a>
                      )}
                    </small>
                  )}
                  {task.completed_at && " ✓"}
                </strong>
                <small>
                  {new Date(task.due_at).toLocaleDateString(i18n.language, {
                    day: "numeric",
                    month: "short",
                  })}
                </small>
                {role !== "viewer" && (
                  <>
                    <button
                      aria-label={t("Edytuj zadanie")}
                      title={t("Edytuj zadanie")}
                      onClick={() => setEditing(task)}
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      className="plan-check"
                      aria-label={t(
                        task.completed_at
                          ? "Otwórz ponownie"
                          : "Zakończ zadanie",
                      )}
                      title={t(
                        task.completed_at
                          ? "Otwórz ponownie"
                          : "Zakończ zadanie",
                      )}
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
                      {task.completed_at ? (
                        <SquareCheck size={17} />
                      ) : (
                        <Square size={17} />
                      )}
                    </button>
                  </>
                )}
              </li>
            ))}
          </ul>
          {(taskOffset > 0 || (tasks.data?.count ?? 0) > 100) && (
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
          )}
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
              <div className="mailbox-grid">
                <label>
                  {t("Czas spotkania (min)")}
                  <input
                    type="number"
                    name="duration"
                    min="0"
                    max="1440"
                    defaultValue={editing.duration_minutes}
                  />
                </label>
                <label>
                  {t("Miejsce")}
                  <input
                    name="location"
                    maxLength={200}
                    defaultValue={editing.location}
                  />
                </label>
              </div>
              <label>
                {t("Opiekun zadania")}
                <select
                  name="owner"
                  value={editing.owner_id}
                  onChange={(e) =>
                    setEditing({ ...editing, owner_id: Number(e.target.value) })
                  }
                  disabled={
                    busy ||
                    (editing.thread_id ? !eligible.data : !assignees.data)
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
                <p role="alert">
                  {t("Nie można pobrać opiekunów tej rozmowy.")}
                </p>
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
                        {t(
                          "Nie można otworzyć źródła zadania. Sprawdź dostęp.",
                        )}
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
                  <input
                    type="datetime-local"
                    name="due"
                    required
                    defaultValue={dateFilter ? dateFilter + "T09:00" : ""}
                  />
                </label>
                <div className="mailbox-grid">
                  <label>
                    {t("Czas spotkania (min)")}
                    <input
                      type="number"
                      name="duration"
                      min="0"
                      max="1440"
                      defaultValue={0}
                    />
                  </label>
                  <label>
                    {t("Miejsce")}
                    <input name="location" maxLength={200} defaultValue={""} />
                  </label>
                </div>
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
        {agenda ? (
          <section className="desk-block month">
            <div className="desk-cap">
              <button
                aria-label={t("Poprzedni miesiąc")}
                onClick={() =>
                  setMonth(
                    new Date(month.getFullYear(), month.getMonth() - 1, 1),
                  )
                }
              >
                ‹
              </button>
              <h2>
                {month.toLocaleDateString(i18n.language, {
                  month: "long",
                  year: "numeric",
                })}
              </h2>
              <button
                aria-label={t("Następny miesiąc")}
                onClick={() => setMonth(monthEnd)}
              >
                ›
              </button>
            </div>
            <div className="days">
              {Array.from({ length: 7 }, (_, i) => (
                <b key={i}>
                  {new Date(2024, 0, i + 1).toLocaleDateString(i18n.language, {
                    weekday: "short",
                  })}
                </b>
              ))}
              {Array.from({ length: (monthStart.getDay() + 6) % 7 }, (_, i) => (
                <span key={"pad" + i} />
              ))}
              {Array.from(
                {
                  length: new Date(
                    month.getFullYear(),
                    month.getMonth() + 1,
                    0,
                  ).getDate(),
                },
                (_, i) => {
                  const k = keyDay(
                    new Date(month.getFullYear(), month.getMonth(), i + 1),
                  );
                  return (
                    <button
                      key={k}
                      aria-label={k + " · " + (calendar.data?.[k] ?? 0)}
                      aria-pressed={dateFilter === k}
                      onClick={() => {
                        setTaskOffset(0);
                        date(dateFilter === k ? "" : k);
                      }}
                    >
                      {i + 1}
                      <small>{calendar.data?.[k] || ""}</small>
                    </button>
                  );
                },
              )}
            </div>
            {calendar.isError && (
              <p role="alert">{t("Nie można pobrać zadań.")}</p>
            )}
          </section>
        ) : (
          overview.data && <Updates data={overview.data} />
        )}
      </div>
    </section>
  );
}
