import { formatDateTime } from "./i18n";
import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api } from "./api";

type Contact = {
  id: string;
  email: string;
  name: string;
  company: string;
  language: string;
  tags: string[];
  custom: Record<string, string | number | boolean>;
  revision: number;
  suppressed: boolean;
  outbound_blocked: boolean;
};
type Field = {
  key: string;
  label: string;
  kind: string;
  options: string[];
  revision: number;
  usage_count?: number;
};
type History = {
  notes: {
    id: number;
    text: string;
    created_at: string;
    author__username: string | null;
  }[];
  conversations: {
    id: string;
    subject: string;
    state: string;
    updated_at: string;
  }[];
  submissions: {
    id: string;
    subject: string;
    state: string;
    created_at: string;
    campaign_id: string;
    campaign__name: string;
  }[];
  opportunities: {
    id: string;
    title: string;
    stage: string;
    value: string;
    currency: string;
  }[];
  tasks: {
    id: string;
    title: string;
    due_at: string;
    completed_at: string | null;
  }[];
  changes: { action: string; created_at: string }[];
};
const languages = [
  "pl",
  "en",
  "de",
  "tr",
  "ru",
  "lt",
  "lv",
  "it",
  "fr",
  "es",
  "uk",
  "nl",
  "cs",
  "sk",
  "pt",
];
export function ContactRecord({
  id,
  role,
  onClose,
  onSaved,
}: {
  id: string;
  role: string;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState<Contact | null>(null);
  const [tagText, setTagText] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [note, setNote] = useState("");
  const [blockReason, setBlockReason] = useState("");
  const [busy, setBusy] = useState(false);
  const contact = useQuery({
    queryKey: ["contact", id],
    queryFn: () => api<Contact>(`/contacts/${id}/`),
  });
  const history = useQuery({
    queryKey: ["contact-history", id],
    queryFn: () => api<History>(`/contacts/${id}/history/`),
  });
  const fields = useQuery({
    queryKey: ["contact-fields"],
    queryFn: () => api<Field[]>("/contacts/fields/"),
  });
  const [tab, setTab] = useState("activity");
  const feed = history.data
    ? [
        ...history.data.conversations.map((c) => ({
          type: "threads",
          date: c.updated_at,
          label: c.subject || t("Bez tematu"),
          detail: c.state,
          url: "#conversations?thread=" + c.id,
        })),
        ...history.data.submissions.map((c) => ({
          type: "campaigns",
          date: c.created_at,
          label: c.subject,
          detail: c.campaign__name + " · " + c.state,
          url:
            "#campaigns?campaign=" +
            c.campaign_id +
            "&q=" +
            encodeURIComponent(c.campaign__name),
        })),
        ...history.data.notes.map((c) => ({
          type: "notes",
          date: c.created_at,
          label: t("Notatka"),
          detail: c.author__username ?? "",
          url: "#",
        })),
        ...history.data.changes.map((c) => ({
          type: "change",
          date: c.created_at,
          label: t("Zmiana kontaktu"),
          detail: t(c.action),
          url: "#",
        })),
      ]
        .filter((c) => tab === "activity" || tab === c.type)
        .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
    : [];
  const value = draft ?? contact.data;
  async function save(event: FormEvent) {
    event.preventDefault();
    if (!value) return;
    setBusy(true);
    setMessage("");
    try {
      await api(`/contacts/${id}/`, "PATCH", {
        name: value.name,
        company: value.company,
        language: value.language,
        tags:
          tagText === null
            ? value.tags
            : tagText
                .split(",")
                .map((v) => v.trim())
                .filter(Boolean),
        custom: value.custom,
        revision: value.revision,
      });
      await contact.refetch();
      await history.refetch();
      setDraft(null);
      setTagText(null);
      onSaved();
      setMessage(t("Kontakt zapisany."));
    } catch {
      setMessage(
        t("Kontakt został zmieniony lub dane są niepoprawne. Odśwież kartę."),
      );
    } finally {
      setBusy(false);
    }
  }
  async function addNote(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      await api(`/contacts/${id}/history/`, "POST", { text: note });
      setNote("");
      await history.refetch();
    } catch {
      setMessage(t("Nie udało się dodać notatki."));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="panel security-panel record-sheet">
      {value && (
        <div className="record-bar">
          <span className="monogram">
            {(value.name || value.email)
              .split(" ")
              .map((part) => part[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()}
          </span>
          <div>
            <h1>{value.name || value.email}</h1>
            <p>{value.company}</p>
          </div>
          {role !== "viewer" && (
            <>
              <a
                className="primary inline"
                href={"#conversations?compose=" + id}
              >
                {t("Napisz wiadomość")}
              </a>
              <a className="text-button" href={"#today?contact=" + id}>
                {t("Dodaj zadanie")}
              </a>
            </>
          )}
        </div>
      )}
      <div className="member-actions">
        <button className="text-button" onClick={onClose}>
          {t("Zamknij kartę")}
        </button>
        <button
          className="text-button"
          onClick={() => {
            setDraft(null);
            void contact.refetch();
            void history.refetch();
          }}
        >
          {t("Odśwież")}
        </button>
      </div>
      {message && <p role="status">{message}</p>}
      {contact.isError && <p role="alert">{t("Nie można pobrać kontaktu.")}</p>}
      <div className="record-columns">
        <div>
          {value && (
            <form onSubmit={save}>
              <h2>{t("Dane kontaktu")}</h2>
              <p>{value.email}</p>
              <fieldset disabled={role === "viewer" || busy}>
                <div className="mailbox-grid">
                  <label>
                    {t("Nazwa kontaktu")}
                    <input
                      maxLength={160}
                      value={value.name}
                      onChange={(e) =>
                        setDraft({ ...value, name: e.target.value })
                      }
                    />
                  </label>
                  <label>
                    {t("Firma")}
                    <input
                      maxLength={160}
                      value={value.company}
                      onChange={(e) =>
                        setDraft({ ...value, company: e.target.value })
                      }
                    />
                  </label>
                  <label>
                    {t("Preferowany język")}
                    <select
                      value={value.language}
                      onChange={(e) =>
                        setDraft({ ...value, language: e.target.value })
                      }
                    >
                      {languages.map((l) => (
                        <option key={l} value={l}>
                          {l.toUpperCase()}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    {t("Tagi oddzielone przecinkami")}
                    <input
                      value={tagText ?? value.tags.join(", ")}
                      onChange={(e) => setTagText(e.target.value)}
                    />
                  </label>
                </div>
                {fields.data?.map((field) => (
                  <label key={field.key}>
                    {field.label}
                    {field.kind === "choice" ? (
                      <select
                        value={String(value.custom[field.key] ?? "")}
                        onChange={(e) => {
                          const custom = { ...value.custom };
                          if (e.target.value)
                            custom[field.key] = e.target.value;
                          else delete custom[field.key];
                          setDraft({ ...value, custom });
                        }}
                      >
                        <option value="">—</option>
                        {field.options.map((option) => (
                          <option key={option}>{option}</option>
                        ))}
                      </select>
                    ) : field.kind === "boolean" ? (
                      <input
                        type="checkbox"
                        checked={!!value.custom[field.key]}
                        onChange={(e) =>
                          setDraft({
                            ...value,
                            custom: {
                              ...value.custom,
                              [field.key]: e.target.checked,
                            },
                          })
                        }
                      />
                    ) : (
                      <input
                        type={field.kind === "number" ? "number" : "text"}
                        step="any"
                        maxLength={2000}
                        value={String(value.custom[field.key] ?? "")}
                        onChange={(e) => {
                          const custom = { ...value.custom };
                          if (e.target.value === "") delete custom[field.key];
                          else
                            custom[field.key] =
                              field.kind === "number"
                                ? Number(e.target.value)
                                : e.target.value;
                          setDraft({ ...value, custom });
                        }}
                      />
                    )}
                  </label>
                ))}
                {role !== "viewer" && (
                  <button className="primary inline">
                    {t("Zapisz kontakt")}
                  </button>
                )}
              </fieldset>
            </form>
          )}
          {value && (
            <section className="security-panel">
              <h3>{t("Preferencje wysyłki")}</h3>
              <p>
                {t(
                  value.outbound_blocked
                    ? "Wszystkie wiadomości wychodzące są zablokowane."
                    : value.suppressed
                      ? "Kontakt zrezygnował z marketingu. Wysyłaj wyłącznie właściwą korespondencję niereklamową."
                      : "Brak zapisanej rezygnacji nie oznacza zgody na marketing.",
                )}
              </p>
              {["owner", "admin"].includes(role) && (
                <form
                  onSubmit={async (event) => {
                    event.preventDefault();
                    if (
                      !confirm(
                        t(
                          value.outbound_blocked
                            ? "Usunąć blokadę całej wysyłki po sprawdzeniu sytuacji? Rezygnacja z marketingu pozostanie aktywna."
                            : "Zablokować wszystkie wiadomości do tego odbiorcy?",
                        ),
                      )
                    )
                      return;
                    setBusy(true);
                    try {
                      await api(`/contacts/${id}/outbound-block/`, "POST", {
                        blocked: !value.outbound_blocked,
                        note: blockReason,
                      });
                      setBlockReason("");
                      setDraft(null);
                      await contact.refetch();
                      onSaved();
                    } catch {
                      setMessage(
                        t(
                          "Nie można zmienić blokady. Potwierdź tożsamość i podaj uzasadnienie.",
                        ),
                      );
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  <label>
                    {t("Uzasadnienie zmiany blokady")}
                    <textarea
                      minLength={10}
                      maxLength={1000}
                      required
                      value={blockReason}
                      onChange={(event) => setBlockReason(event.target.value)}
                    />
                  </label>
                  <button className="text-button" disabled={busy}>
                    {t(
                      value.outbound_blocked
                        ? "Usuń blokadę całej wysyłki"
                        : "Zablokuj całą wysyłkę",
                    )}
                  </button>
                </form>
              )}
            </section>
          )}
        </div>
        <div>
          <h2>{t("Następne zadanie")}</h2>
          {history.data?.tasks
            .filter((task) => !task.completed_at)
            .slice(0, 3)
            .map((task) => (
              <article key={task.id} className="next-action">
                <strong>{task.title}</strong>
                <p>{formatDateTime(task.due_at)}</p>
              </article>
            ))}
          {history.data &&
            !history.data.tasks.some((task) => !task.completed_at) && (
              <p>{t("Brak otwartych zadań")}</p>
            )}
          <h2>{t("Powiązane szanse sprzedaży")}</h2>
          {history.data?.opportunities.map((deal) => (
            <a
              key={deal.id}
              className="linked-deal"
              href={"#sales?deal=" + deal.id}
            >
              {deal.title} ↗
              <small>
                {deal.stage} · {deal.value} {deal.currency}
              </small>
            </a>
          ))}
          <h3>{t("Notatki zespołu")}</h3>
          {role !== "viewer" && (
            <form onSubmit={addNote}>
              <label>
                {t("Nowa notatka")}
                <textarea
                  required
                  maxLength={10000}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </label>
              <button className="primary inline" disabled={busy}>
                {t("Dodaj notatkę")}
              </button>
            </form>
          )}
          {history.isError && (
            <p role="alert">{t("Nie można pobrać historii kontaktu.")}</p>
          )}
          {history.data?.notes.map((item) => (
            <article key={item.id}>
              <strong>
                {item.author__username ?? t("Usunięty użytkownik")}
              </strong>
              <time>{formatDateTime(item.created_at)}</time>
              <p className="message-text">{item.text}</p>
            </article>
          ))}
        </div>
        <div>
          <div className="member-actions">
            {[
              ["activity", "Aktywność"],
              ["threads", "Rozmowy"],
              ["campaigns", "Kampanie"],
            ].map(([key, label]) => (
              <button
                className="text-button"
                key={key}
                aria-pressed={tab === key}
                onClick={() => setTab(key)}
              >
                {t(label)}
              </button>
            ))}
          </div>
          <p>{t("Wiadomości są widoczne zgodnie z dostępem do skrzynek.")}</p>
          <ul className="event-stream">
            {feed.map((c, i) => (
              <li key={i}>
                <time>{formatDateTime(c.date)}</time>
                {c.url === "#" ? (
                  <b>{c.label}</b>
                ) : (
                  <a href={c.url}>{c.label}</a>
                )}
                <p>{c.detail}</p>
              </li>
            ))}
            {history.data && feed.length === 0 && <li>{t("Brak wpisów")}</li>}
          </ul>
        </div>
      </div>
    </section>
  );
}

type Company = {
  id: string;
  name: string;
  website: string;
  industry: string;
  notes: string;
  revision: number;
  contacts: number;
};
export function Companies({
  role,
  onSelect,
}: {
  role: string;
  onSelect: (id: string) => void;
}) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [offset, setOffset] = useState(0);
  const [editing, setEditing] = useState<Company | null>(null);
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const companies = useQuery({
    queryKey: ["companies", query, offset],
    queryFn: () =>
      api<Company[]>(
        `/companies/?${new URLSearchParams({ q: query, offset: String(offset) })}`,
      ),
  });
  const [companyId, inspectCompany] = useState("");
  const active =
    companies.data?.find((c) => c.id === companyId) ?? companies.data?.[0];
  const related = useQuery({
    queryKey: ["company-context", active?.id],
    enabled: !!active,
    queryFn: () =>
      api<{ deals: History["opportunities"]; tasks: History["tasks"] }>(
        "/companies/" + active!.id + "/",
      ),
  });
  const members = useQuery({
    queryKey: ["company-people", active?.id],
    enabled: !!active,
    queryFn: () =>
      api<{ results: Contact[] }>(`/contacts/?company=${active!.id}&limit=10`),
  });
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setMessage("");
    try {
      await api(
        editing ? `/companies/${editing.id}/` : "/companies/",
        editing ? "PATCH" : "POST",
        {
          name: form.get("name"),
          website: form.get("website"),
          industry: form.get("industry"),
          notes: form.get("notes"),
          ...(editing ? { revision: editing.revision } : {}),
        },
      );
      setEditing(null);
      setAdding(false);
      await companies.refetch();
    } catch {
      setMessage(t("Nie można zapisać firmy. Sprawdź nazwę i odśwież dane."));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="panel security-panel companies-page">
      <h2>{t("Firmy")}</h2>
      {message && <p role="status">{message}</p>}
      <label>
        {t("Szukaj firm")}
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOffset(0);
          }}
        />
      </label>
      {role !== "viewer" && (
        <button
          className="text-button"
          onClick={() => {
            setEditing(null);
            setAdding(true);
          }}
        >
          {t("Dodaj firmę")}
        </button>
      )}
      {(adding || editing) && (
        <form key={editing?.id ?? "new"} onSubmit={save}>
          <label>
            {t("Nazwa firmy")}
            <input
              required
              maxLength={160}
              name="name"
              defaultValue={editing?.name}
            />
          </label>
          <label>
            {t("Strona internetowa")}
            <input type="url" name="website" defaultValue={editing?.website} />
          </label>
          <label>
            {t("Branża")}
            <input
              maxLength={160}
              name="industry"
              defaultValue={editing?.industry}
            />
          </label>
          <label>
            {t("Notatki firmy")}
            <textarea
              maxLength={10000}
              name="notes"
              defaultValue={editing?.notes}
            />
          </label>
          <button className="primary inline" disabled={busy}>
            {t("Zapisz firmę")}
          </button>
          <button
            type="button"
            className="text-button"
            onClick={() => {
              setAdding(false);
              setEditing(null);
            }}
          >
            {t("Anuluj")}
          </button>
        </form>
      )}
      {companies.isError && <p role="alert">{t("Nie można pobrać firm.")}</p>}
      <div className="directory">
        {" "}
        <ul className="session-list">
          {companies.data?.map((company) => (
            <li key={company.id}>
              <span>
                <button
                  aria-pressed={active?.id === company.id}
                  onClick={() => inspectCompany(company.id)}
                >
                  <strong>{company.name}</strong>
                </button>{" "}
                · {company.industry || "—"} · {company.contacts}{" "}
                {t("kontaktów")}
              </span>
              <div className="member-actions">
                <button
                  className="text-button"
                  onClick={() => onSelect(company.id)}
                >
                  {t("Pokaż kontakty firmy")}
                </button>
                {role !== "viewer" && (
                  <>
                    <button
                      className="text-button"
                      onClick={() => {
                        setAdding(false);
                        setEditing(company);
                      }}
                    >
                      {t("Edytuj firmę")}
                    </button>
                    <button
                      className="text-button"
                      disabled={busy || company.contacts > 0}
                      onClick={async () => {
                        if (!confirm(t("Usunąć firmę bez kontaktów?"))) return;
                        setBusy(true);
                        try {
                          await api(`/companies/${company.id}/`, "DELETE");
                          await companies.refetch();
                        } catch {
                          setMessage(t("Nie można usunąć firmy."));
                        } finally {
                          setBusy(false);
                        }
                      }}
                    >
                      {t("Usuń firmę")}
                    </button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
        {active && (
          <aside className="inspector panel">
            <h2>{active.name}</h2>
            <p>{active.website}</p>
            <p>{active.notes}</p>
            <h3>
              {t("Kontakty")} · {active.contacts}
            </h3>
            {members.data?.results.map((person) => (
              <a
                className="text-button"
                key={person.id}
                href={"#contacts?contact=" + person.id}
              >
                {person.name || person.email}
              </a>
            ))}
            {related.isError && (
              <p role="alert">{t("Nie można pobrać firm.")}</p>
            )}
            {related.data && (
              <div className="company-context">
                <h3>{t("Otwarte szanse")}</h3>
                {related.data.deals.map((deal) => (
                  <a
                    className="linked-deal"
                    key={deal.id}
                    href={"#sales?deal=" + deal.id}
                  >
                    {deal.title} ↗
                    <small>
                      {deal.stage} · {deal.value} {deal.currency}
                    </small>
                  </a>
                ))}
                {!related.data.deals.length && <p>{t("Brak wpisów")}</p>}
                <h3>{t("Zadania")}</h3>
                {related.data.tasks.map((task) => (
                  <article className="next-action" key={task.id}>
                    <b>{task.title}</b>
                    <p>{formatDateTime(task.due_at)}</p>
                  </article>
                ))}
                {!related.data.tasks.length && (
                  <p>{t("Brak otwartych zadań")}</p>
                )}
              </div>
            )}
            <button className="text-button" onClick={() => onSelect(active.id)}>
              {t("Pokaż kontakty firmy")} →
            </button>
          </aside>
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
          disabled={(companies.data?.length ?? 0) < 100}
          onClick={() => setOffset(offset + 100)}
        >
          {t("Następna strona")}
        </button>
      </div>
    </section>
  );
}

export function CustomFields({ role }: { role: string }) {
  const { t } = useTranslation();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const fields = useQuery({
    queryKey: ["contact-fields"],
    queryFn: () => api<Field[]>("/contacts/fields/"),
  });

  const [field, edit] = useState<Field>({
    key: "",
    kind: "text",
    label: "",
    revision: 0,
    options: [],
  });
  const [choices, setChoices] = useState("");
  function select(next?: Field) {
    edit(
      next ?? { key: "", kind: "text", label: "", revision: 0, options: [] },
    );
    setChoices(next?.options.join("\n") ?? "");
    setMessage("");
  }
  if (!["owner", "admin"].includes(role)) return null;
  const options =
    field.kind === "choice"
      ? choices
          .split("\n")
          .map((x) => x.trim())
          .filter(Boolean)
      : [];
  const labels: Record<string, string> = {
    text: "Tekst",
    number: "Liczba",
    boolean: "Tak lub nie",
    choice: "Lista wyboru",
  };
  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const result = await api<Field>(
        "/contacts/fields/",
        field.revision ? "PATCH" : "POST",
        {
          key: field.key,
          label: field.label,
          kind: field.kind,
          options,
          ...(field.revision ? { revision: field.revision } : {}),
        },
      );
      await fields.refetch();
      select(result);
      setMessage(t("Zapisano zmiany."));
    } catch {
      await fields.refetch();
      setMessage(
        t(
          "Sprawdź klucz, opcje i wersję pola. Otwórz pole ponownie, jeśli ktoś je zmienił.",
        ),
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <details className="panel security-panel field-library">
      <summary>{t("Własne pola kontaktów")}</summary>
      {fields.isError && (
        <p role="alert">{t("Nie można pobrać pól kontaktów.")}</p>
      )}
      <div className="field-layout">
        <div>
          <div className="record-bar">
            <h2>{t("Pola danych kontaktów")}</h2>
            <button
              className="text-button"
              disabled={busy}
              onClick={() => select()}
            >
              + {t("Dodaj pole")}
            </button>
          </div>
          <ul>
            {fields.data?.map((f) => (
              <li key={f.key}>
                <button
                  className="text-button"
                  aria-pressed={field.key === f.key && !!field.revision}
                  disabled={busy}
                  onClick={() => select(f)}
                >
                  {f.label}
                </button>
                <code>{f.key}</code>
                <span className="stage">{t(labels[f.kind])}</span>
                {f.usage_count !== undefined && (
                  <small>
                    {t("Aktywne kontakty")}: {f.usage_count}
                  </small>
                )}
              </li>
            ))}
          </ul>
        </div>
        <form onSubmit={save}>
          <h2>{t(field.revision ? "Edytuj pole danych" : "Nowe pole")}</h2>
          <label>
            {t("Klucz pola")}
            <input
              required
              readOnly={!!field.revision}
              maxLength={40}
              pattern="[A-Za-z0-9_\-]+"
              value={field.key}
              onChange={(e) => edit({ ...field, key: e.target.value })}
            />
          </label>
          <label>
            {t("Etykieta pola")}
            <input
              required
              maxLength={80}
              value={field.label}
              onChange={(e) => edit({ ...field, label: e.target.value })}
            />
          </label>
          <label>
            {t("Typ pola")}
            <select
              aria-label={t("Typ pola")}
              disabled={!!field.revision}
              value={field.kind}
              onChange={(e) => edit({ ...field, kind: e.target.value })}
            >
              {Object.entries(labels).map(([key, title]) => (
                <option key={key} value={key}>
                  {t(title)}
                </option>
              ))}
            </select>
          </label>
          {field.kind === "choice" && (
            <>
              <label>
                {t("Opcje, każda w osobnym wierszu")}
                <textarea
                  value={choices}
                  required
                  onChange={(e) => setChoices(e.target.value)}
                />
              </label>
              <p>
                {t("Możesz dopisać opcje. Zachowaj dotychczasowe wartości.")}
              </p>
            </>
          )}
          <div className="copy-proof">
            <b>{t("Podgląd pola")}</b>
            <label>
              {field.label || t("Etykieta pola")}
              {field.kind === "choice" ? (
                <select>
                  {options.map((option, i) => (
                    <option key={i}>{option}</option>
                  ))}
                </select>
              ) : (
                <input
                  disabled
                  type={field.kind === "boolean" ? "checkbox" : field.kind}
                />
              )}
            </label>
          </div>
          {message && <p role="status">{message}</p>}
          <button className="primary inline" disabled={busy}>
            {t(field.revision ? "Zapisz pole" : "Utwórz pole")}
          </button>
        </form>
      </div>
    </details>
  );
}
