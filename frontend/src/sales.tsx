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
  const { t } = useTranslation();
  const source = new URLSearchParams(location.hash.split("?")[1] || "").get(
    "thread",
  );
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
              <select name="currency">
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
      <div className="panel table-scroll security-panel">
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
                <td>{t(stages[d.stage as keyof typeof stages] || d.stage)}</td>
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
        <section className="panel security-panel">
          <h2>{selected.title}</h2>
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
                <time>{new Date(h.created_at).toLocaleString()}</time>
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
  const { t } = useTranslation();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [key, setKey] = useState(() => crypto.randomUUID());
  const overview = useQuery({
    queryKey: ["today"],
    queryFn: () => api<Overview>("/today/"),
  });
  const tasks = useQuery({
    queryKey: ["tasks"],
    queryFn: () => api<{ count: number; results: Task[] }>("/tasks/"),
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
        title: f.get("title"),
        due_at: new Date(String(f.get("due"))).toISOString(),
      });
      form.reset();
      setKey(crypto.randomUUID());
    });
  }
  return (
    <section>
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
          <section className="panel security-panel">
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
        </>
      )}
      <section className="panel security-panel">
        <h2>{t("Zadania zespołu")}</h2>
        <p>
          {t("Lista pokazuje do 100 najbliższych zadań dostępnych dla Ciebie.")}
        </p>
        {tasks.isError && <p role="alert">{t("Nie można pobrać zadań.")}</p>}
        <ul className="session-list">
          {tasks.data?.results.map((task) => (
            <li key={task.id}>
              <span>
                <strong>{task.title}</strong>
                <br />
                <time>{new Date(task.due_at).toLocaleString()}</time>
              </span>
              {role !== "viewer" && (
                <button
                  className="text-button"
                  disabled={busy}
                  onClick={() =>
                    void run(() =>
                      api(`/tasks/${task.id}/`, "PATCH", {
                        revision: task.revision,
                        completed: true,
                      }),
                    )
                  }
                >
                  {t("Zakończ zadanie")}
                </button>
              )}
            </li>
          ))}
        </ul>
        {tasks.data?.count === 0 && <p>{t("Brak otwartych zadań.")}</p>}
        {role !== "viewer" && (
          <form
            className="workspace-form"
            onSubmit={create}
            onChange={() => setKey(crypto.randomUUID())}
          >
            <label>
              {t("Nazwa zadania")}
              <input name="title" maxLength={200} required />
            </label>
            <label>
              {t("Termin zadania")}
              <input type="datetime-local" name="due" required />
            </label>
            <button className="primary inline" disabled={busy}>
              {t("Dodaj zadanie")}
            </button>
          </form>
        )}
      </section>
    </section>
  );
}
