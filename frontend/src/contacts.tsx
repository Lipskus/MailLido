import { formatDateTime } from "./i18n";
import { Sections, RecordPage, EmptyState } from "./interface";
import { useState, useRef, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api } from "./api";
import { ContactRecord, Companies } from "./contact-records";

type Contact = {
  id: string;
  email: string;
  name: string;
  company: string;
  language: string;
  state: string;
  suppressed: boolean;
  outbound_blocked: boolean;
  restrictions?: { scope: string; at: string; source: string }[];
};
type ImportSession = {
  id: string;
  total: number;
  cursor: number;
  state: string;
  result: { created: number; updated: number; skipped: number };
};
type Preview = {
  rows: (Record<string, unknown> & {
    outcome: string;
    changes?: Record<string, { before: string; after: string }>;
  })[];
  errors: {
    row: number;
    values?: Record<string, string>;
    fields: Record<string, string[]>;
  }[];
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
export function Contacts({
  role,
  canExport,
}: {
  role: string;
  canExport: boolean;
}) {
  const opener = useRef<HTMLElement | null>(null);
  const { t } = useTranslation();
  const writable = role !== "viewer";
  const [query, setQuery] = useState("");
  const [language, setLanguage] = useState("");
  const [state, setState] = useState("active");
  const [offset, setOffset] = useState(0);
  const [selected, setSelected] = useState(
    new URLSearchParams(location.hash.split("?")[1] || "").get("contact") || "",
  );
  const [focused, focusRow] = useState("");
  const [checked, setChecked] = useState<string[]>([]);
  const [hoveredTag, peek] = useState("");
  const [scope, setScope] = useState("");
  const [tag, setTag] = useState("");
  const [company, setCompany] = useState("");
  const [section, setSection] = useState(
    new URLSearchParams(location.hash.split("?")[1] || "").get("section") ||
      "people",
  );
  const [headers, setHeaders] = useState<string[]>([]);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [bulkState, setBulkState] = useState("archived");
  const [bulkLanguage, setBulkLanguage] = useState("pl");
  const [bulkTag, setBulkTag] = useState("");
  const tags = useQuery({
    queryKey: ["contact-tags"],
    queryFn: () => api<{ tags: string[] }>("/contacts/tags/"),
  });

  const [pageIndex, setPageIndex] = useState(0);
  const [targetGroup, target] = useState("");
  const [rule, setRule] = useState("");
  const rules = useQuery({
    queryKey: ["segments"],
    enabled: section === "groups" || checked.length > 0,
    queryFn: () =>
      api<
        {
          id: string;
          name: string;
          language: string;
          company: string;
          tag: string;
          manual: boolean;
        }[]
      >("/contacts/segments/"),
  });
  const activeRule = rules.data?.find((r) => r.id === rule);
  const previewTag = hoveredTag || tags.data?.tags[0] || "";
  const group = useQuery({
    queryKey: ["group-preview", previewTag, rule, pageIndex],
    enabled: section === "groups" && !!(previewTag || rule),
    queryFn: () =>
      api<{ results: Contact[]; count: number }>(
        `/contacts/?${new URLSearchParams({ tag: rule ? "" : previewTag, segment: rule, limit: "10", offset: String(pageIndex * 10) })}`,
      ),
  });
  const [form, setForm] = useState({
    email: "",
    name: "",
    company: "",
    language: "pl",
  });
  const [adding, setAdding] = useState(false);
  const [csv, setCsv] = useState("");
  const [duplicatePolicy, setDuplicatePolicy] = useState("skip");
  const [preview, setPreview] = useState<Preview>();
  const [importKey, setImportKey] = useState(() => crypto.randomUUID());
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const params = new URLSearchParams({
    q: query,
    language,
    state,
    tag,
    company,
    offset: String(offset),
    limit: "25",
    scope: section === "suppression" ? scope : "",
    excluded: section === "suppression" ? "1" : "",
  });
  const contacts = useQuery({
    queryKey: [
      "contacts",
      query,
      language,
      state,
      offset,
      tag,
      company,
      section,
      scope,
    ],
    queryFn: () =>
      api<{ results: Contact[]; count: number }>(`/contacts/?${params}`),
  });
  const imports = useQuery({
    queryKey: ["contact-imports"],
    queryFn: () => api<ImportSession[]>("/contact-imports/"),
    enabled: writable,
  });
  async function continueImport(
    item: ImportSession,
    operation: "advance" | "cancel",
  ) {
    if (
      operation === "cancel" &&
      !confirm(t("Anulować pozostałe wiersze? Zapisane kontakty pozostaną."))
    )
      return;
    await action(async () => {
      await api(`/contact-imports/${item.id}/`, "POST", {
        cursor: item.cursor,
        action: operation,
      });
    });
  }
  async function action(run: () => Promise<unknown>) {
    setBusy(true);
    setMessage("");
    try {
      await run();
      await contacts.refetch();
      await tags.refetch();
    } catch {
      setMessage(t("Operacja nie powiodła się. Sprawdź dane i uprawnienia."));
    } finally {
      if (writable) await imports.refetch();
      setBusy(false);
    }
  }
  async function create(event: FormEvent) {
    event.preventDefault();
    await action(async () => {
      await api("/contacts/", "POST", form);
      setForm({ email: "", name: "", company: "", language: "pl" });
      setAdding(false);
      setMessage(t("Kontakt zapisany."));
    });
  }
  async function repair(row: number, values: Record<string, string>) {
    await action(async () => {
      const data = {
        csv,
        mapping: Object.fromEntries(
          Object.entries(mapping).filter(([, v]) => v),
        ),
        duplicate_policy: duplicatePolicy,
      };
      const fixed = await api<{ csv: string }>(
        "/contacts/import/correct/",
        "POST",
        { ...data, row, values },
      );
      const next = await api<Preview>("/contacts/import/preview/", "POST", {
        ...data,
        csv: fixed.csv,
      });
      setImportKey(crypto.randomUUID());
      setCsv(fixed.csv);
      setPreview(next);
    });
  }
  async function importCsv(apply: boolean) {
    await action(async () => {
      const data = {
        csv,
        mapping: Object.fromEntries(
          Object.entries(mapping).filter(([, v]) => v),
        ),
        duplicate_policy: duplicatePolicy,
        request_key: importKey,
      };
      if (!apply)
        setPreview(
          await api<Preview>("/contacts/import/preview/", "POST", data),
        );
      else {
        const staged = await api<ImportSession>(
          "/contact-imports/",
          "POST",
          data,
        );
        const progressed = await api<ImportSession>(
          `/contact-imports/${staged.id}/`,
          "POST",
          { cursor: staged.cursor, action: "advance" },
        );
        const result = progressed.result;
        setMessage(
          `${t("Dodano")}: ${result.created}; ${t("Zaktualizowano")}: ${result.updated}; ${t("Pominięto")}: ${result.skipped}`,
        );
        setPreview(undefined);
        setCsv("");
        setImportKey(crypto.randomUUID());
      }
    });
  }
  const people = contacts.data?.results ?? [];
  const person = people.find((p) => p.id === focused) ?? people[0];
  const exclusions = useQuery({
    queryKey: ["exclusion-history", person?.id, role],
    enabled: !!person && section === "suppression" && !selected,
    queryFn: () =>
      api<{
        exclusions: {
          scope: string;
          source: string;
          at: string;
          actor?: string;
          note?: string;
        }[];
      }>("/contacts/" + person.id + "/history/"),
  });
  const reasons: Record<string, string> = {
    public_opt_out: "Rezygnacja odbiorcy",
    manual: "Blokada ręczna",
    delivery_failure: "Błąd dostarczenia",
    "recipient.outbound_blocked": "Włączono blokadę",
    "recipient.outbound_block_cleared": "Usunięto blokadę",
  };
  return (
    <section className="contacts-page">
      {message && <p role="status">{message}</p>}
      <Sections
        label="Sekcje kontaktów"
        value={section}
        onChange={(value) => {
          if (value === "suppression" || section === "suppression") {
            setCompany("");
            setTag("");
            setQuery("");
            setState("active");
            setLanguage("");
            setScope("");
            setAdding(false);
          }
          setSelected("");
          setSection(value);
          history.replaceState(null, "", `#contacts?section=${value}`);
          setOffset(0);
          setChecked([]);
        }}
        items={[
          { id: "people", label: "Osoby" },
          { id: "companies", label: "Firmy" },
          { id: "groups", label: "Grupy" },
          { id: "suppression", label: "Wykluczenia" },
          ...(writable ? [{ id: "import", label: "Import CSV / XLSX" }] : []),
        ]}
      />
      {section === "companies" && (
        <Companies
          role={role}
          onSelect={(id) => {
            setCompany(id);
            setOffset(0);
            setChecked([]);
            setSection("people");
          }}
        />
      )}
      {section === "groups" && (
        <section className="panel">
          <h2>{t("Grupy kontaktów")}</h2>
          <p>
            {t(
              "Grupy ręczne zmieniasz na liście kontaktów. Segmenty aktualizują się według reguł.",
            )}
          </p>
          <div className="group-desk">
            <div className="group-list">
              <h3>{t("Grupy ręczne")}</h3>
              {writable && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const el = e.currentTarget;
                    const name = new FormData(el).get("name");
                    void action(async () => {
                      const row = await api<{ id: string }>(
                        "/contacts/segments/",
                        "POST",
                        { name, manual: true },
                      );
                      await rules.refetch();
                      setPageIndex(0);
                      setRule(row.id);
                      el.reset();
                    });
                  }}
                >
                  <label>
                    {t("Nazwa grupy")}
                    <input name="name" required maxLength={80} />
                  </label>
                  <button className="text-button" disabled={busy}>
                    {t("Utwórz grupę")}
                  </button>
                </form>
              )}
              {rules.data
                ?.filter((r) => r.manual)
                .map((r) => (
                  <button
                    key={r.id}
                    className="group-button"
                    aria-pressed={r.id === rule}
                    onClick={() => {
                      setPageIndex(0);
                      setRule(r.id);
                    }}
                  >
                    {r.name} →
                  </button>
                ))}
              <h3>{t("Segmenty")}</h3>
              {rules.data
                ?.filter((r) => !r.manual)
                .map((r) => (
                  <button
                    key={r.id}
                    className="group-button"
                    aria-pressed={rule === r.id}
                    onClick={() => {
                      setPageIndex(0);
                      setRule(r.id);
                    }}
                  >
                    {r.name} →
                  </button>
                ))}
              {writable && (
                <details>
                  <summary>{t("Nowy segment")}</summary>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const el = e.currentTarget;
                      const data = Object.fromEntries(new FormData(el));
                      void action(async () => {
                        const added = await api<{ id: string }>(
                          "/contacts/segments/",
                          "POST",
                          data,
                        );
                        await rules.refetch();
                        setPageIndex(0);
                        setRule(added.id);
                        el.reset();
                      });
                    }}
                  >
                    <label>
                      {t("Nazwa segmentu")}
                      <input name="name" required maxLength={80} />
                    </label>
                    <label>
                      {t("Firma")}
                      <input name="company" maxLength={160} />
                    </label>
                    <label>
                      {t("Język")}
                      <select name="language">
                        <option value="">{t("Wszystkie języki")}</option>
                        {languages.map((l) => (
                          <option key={l}>{l}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      {t("Filtr tagów")}
                      <select name="tag">
                        <option value="">{t("Wszystkie tagi")}</option>
                        {tags.data?.tags.map((tag) => (
                          <option key={tag}>{tag}</option>
                        ))}
                      </select>
                    </label>
                    <button disabled={busy} className="primary">
                      {t("Zapisz segment")}
                    </button>
                  </form>
                </details>
              )}
              <h3>{t("Tagi")}</h3>
              {tags.data?.tags.map((value) => (
                <button
                  className="group-button"
                  key={value}
                  aria-pressed={!rule && value === previewTag}
                  onFocus={() => {
                    setRule("");
                    setPageIndex(0);
                    peek(value);
                  }}
                  onMouseEnter={() => {
                    if (!rule) {
                      peek(value);
                      setPageIndex(0);
                    }
                  }}
                  onClick={() => {
                    setLanguage("");
                    setState("active");
                    setQuery("");
                    setCompany("");
                    setChecked([]);
                    setTag(value);
                    setOffset(0);
                    setSection("people");
                  }}
                >
                  {value}
                  <span>→</span>
                </button>
              ))}
            </div>
            {group.data && (
              <section>
                <h3>
                  {activeRule?.name || previewTag} · {group.data.count}
                </h3>
                {activeRule && (
                  <div className="member-actions">
                    <b>
                      {[
                        activeRule.company,
                        activeRule.language.toUpperCase(),
                        activeRule.tag,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </b>
                    {writable && (
                      <>
                        <a
                          className="text-button"
                          href={"#campaigns?new=1&segment=" + activeRule.id}
                        >
                          {t("Nowa kampania")} →
                        </a>
                        <button
                          disabled={busy}
                          className="text-button"
                          onClick={() => {
                            if (
                              confirm(
                                t(
                                  activeRule.manual
                                    ? "Usunąć grupę bez usuwania kontaktów?"
                                    : "Usunąć segment bez usuwania kontaktów?",
                                ),
                              )
                            )
                              void action(async () => {
                                await api(
                                  "/contacts/segments/" + rule + "/",
                                  "DELETE",
                                );
                                setRule("");
                                setPageIndex(0);
                                await rules.refetch();
                              });
                          }}
                        >
                          {t(activeRule.manual ? "Usuń grupę" : "Usuń segment")}
                        </button>
                      </>
                    )}
                  </div>
                )}
                <ul className="session-list">
                  {group.data.results.map((person) => (
                    <li key={person.id}>
                      <button
                        className="text-button"
                        onClick={(e) => {
                          opener.current = e.currentTarget;
                          setSelected(person.id);
                        }}
                      >
                        {person.name || person.email}
                      </button>
                      <span>{person.company}</span>
                      <span className="stage">
                        {person.language.toUpperCase()}
                      </span>
                      {activeRule?.manual && writable && (
                        <button
                          className="text-button"
                          disabled={busy}
                          onClick={() =>
                            void action(async () => {
                              await api(
                                "/contacts/segments/" + rule + "/members/",
                                "POST",
                                { ids: [person.id], operation: "remove" },
                              );
                              if (
                                group.data?.results.length === 1 &&
                                pageIndex > 0
                              )
                                setPageIndex(pageIndex - 1);
                              else await group.refetch();
                            })
                          }
                        >
                          {t("Usuń z grupy")}
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
                {(group.data.count > 10 || pageIndex > 0) && (
                  <div className="member-actions">
                    <button
                      disabled={!pageIndex}
                      className="text-button"
                      onClick={() => setPageIndex(pageIndex - 1)}
                    >
                      {t("Poprzednia strona")}
                    </button>
                    <button
                      disabled={(pageIndex + 1) * 10 >= group.data.count}
                      className="text-button"
                      onClick={() => setPageIndex(pageIndex + 1)}
                    >
                      {t("Następna strona")}
                    </button>
                  </div>
                )}
              </section>
            )}
          </div>
          {!rules.data?.length && !tags.data?.tags.length && (
            <p>{t("Nie ma jeszcze grup. Dodaj tag do pierwszego kontaktu.")}</p>
          )}
        </section>
      )}
      {selected && (
        <RecordPage
          opener={opener}
          title={t("Karta kontaktu")}
          onClose={() => setSelected("")}
        >
          <ContactRecord
            key={selected}
            id={selected}
            role={role}
            onClose={() => setSelected("")}
            onSaved={() => {
              void contacts.refetch();
              void tags.refetch();
            }}
          />
        </RecordPage>
      )}

      <div hidden={!["people", "suppression"].includes(section)}>
        {company && (
          <button
            className="text-button"
            onClick={() => {
              setCompany("");
              setOffset(0);
            }}
          >
            {t("Wyczyść filtr firmy")}
          </button>
        )}
        {section === "suppression" && (
          <div>
            <h2>{t("Wykluczenia")}</h2>
            <p>
              {t(
                "Wykluczenia pozostają aktywne po usunięciu kontaktu. Otwórz kartę, aby sprawdzić zakres blokady.",
              )}
            </p>
          </div>
        )}
        <div className="contact-tools">
          {section === "suppression" ? (
            <label>
              {t("Zakres blokady")}
              <select
                aria-label={t("Zakres blokady")}
                value={scope}
                onChange={(e) => {
                  setScope(e.target.value);
                  setOffset(0);
                  setChecked([]);
                }}
              >
                <option value="">{t("Wszystkie")}</option>
                <option value="all">{t("Cała wysyłka")}</option>
                <option value="marketing">{t("Marketing")}</option>
              </select>
            </label>
          ) : (
            <label>
              {t("Filtr tagów")}
              <select
                value={tag}
                onChange={(e) => {
                  setTag(e.target.value);
                  setOffset(0);
                  setChecked([]);
                }}
              >
                <option value="">{t("Wszystkie tagi")}</option>
                {tags.data?.tags.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label>
            {t("Szukaj kontaktów")}
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setOffset(0);
                setChecked([]);
              }}
            />
          </label>
          <label>
            {t("Język kontaktu")}
            <select
              value={language}
              onChange={(e) => {
                setLanguage(e.target.value);
                setOffset(0);
                setChecked([]);
              }}
            >
              <option value="">{t("Wszystkie języki")}</option>
              {languages.map((code) => (
                <option key={code} value={code}>
                  {code.toUpperCase()}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t("Widok kontaktów")}
            <select
              value={state}
              onChange={(e) => {
                setState(e.target.value);
                setOffset(0);
                setChecked([]);
              }}
            >
              <option value="active">{t("Aktywne")}</option>
              <option value="archived">{t("Archiwum")}</option>
              <option value="trash">{t("Kosz")}</option>
            </select>
          </label>
          {writable && section !== "suppression" && (
            <button
              className="primary inline"
              onClick={() => setAdding(!adding)}
            >
              {t("Dodaj kontakt")}
            </button>
          )}
          {canExport && (
            <a
              className="text-button"
              href={`/api/v1/contacts/export/?${params}`}
            >
              {t("Eksport CSV")}
            </a>
          )}
        </div>
        {adding && (
          <form className="panel security-panel" onSubmit={create}>
            <h2>{t("Nowy kontakt")}</h2>
            <div className="mailbox-grid">
              <label>
                {t("E-mail kontaktu")}
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </label>
              <label>
                {t("Nazwa kontaktu")}
                <input
                  maxLength={160}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </label>
              <label>
                {t("Firma")}
                <input
                  maxLength={160}
                  value={form.company}
                  onChange={(e) =>
                    setForm({ ...form, company: e.target.value })
                  }
                />
              </label>
              <label>
                {t("Preferowany język")}
                <select
                  value={form.language}
                  onChange={(e) =>
                    setForm({ ...form, language: e.target.value })
                  }
                >
                  {languages.map((code) => (
                    <option key={code} value={code}>
                      {code.toUpperCase()}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <button className="primary inline" disabled={busy}>
              {t("Zapisz kontakt")}
            </button>
          </form>
        )}
        {tags.isError && (
          <div role="alert" className="notice">
            {t("Lista tagów jest niedostępna.")}{" "}
            <button className="text-button" onClick={() => void tags.refetch()}>
              {t("Ponów pobieranie tagów")}
            </button>
          </div>
        )}
        {contacts.isPending && <p role="status">{t("Ładowanie kontaktów…")}</p>}
        {contacts.isError && (
          <div role="alert" className="panel">
            <strong>{t("Nie można pobrać kontaktów.")}</strong>
            {contacts.data && (
              <p>
                {t("Widzisz poprzednie wyniki. Dane mogą być nieaktualne.")}
              </p>
            )}
            <button
              className="text-button"
              disabled={contacts.isFetching}
              onClick={() => void contacts.refetch()}
            >
              {t("Spróbuj ponownie")}
            </button>
          </div>
        )}
        {!contacts.isError &&
          contacts.data?.count === 0 &&
          (section === "suppression" ? (
            <EmptyState
              title="Brak wykluczeń"
              description="Nie znaleziono blokad dla wybranych filtrów."
            >
              <button
                className="text-button"
                onClick={() => {
                  setQuery("");
                  setScope("");
                  setLanguage("");
                  setState("active");
                  setOffset(0);
                }}
              >
                {t("Wyczyść filtry")}
              </button>
            </EmptyState>
          ) : (
            <EmptyState
              title={
                query || language || tag || company
                  ? "Brak wyników wyszukiwania"
                  : "Dodaj pierwszy kontakt"
              }
              description="Dodaj kontakt ręcznie lub zaimportuj CSV. Język kontaktu pomaga dobrać właściwą wersję wiadomości."
            >
              {writable && (
                <button
                  className="primary inline"
                  onClick={() => setAdding(true)}
                >
                  {t("Dodaj kontakt")}
                </button>
              )}
              <button
                className="text-button"
                onClick={() => {
                  setQuery("");
                  setLanguage("");
                  setTag("");
                  setCompany("");
                  setOffset(0);
                }}
              >
                {t("Wyczyść filtry")}
              </button>
            </EmptyState>
          ))}
        <div className="directory">
          <div
            className="table-scroll panel security-panel"
            role="region"
            aria-label={t("Lista kontaktów")}
            tabIndex={0}
          >
            <table className="contacts-table">
              <caption>
                {t("Lista kontaktów")}: {contacts.data?.count ?? 0}
              </caption>
              <thead>
                <tr>
                  {section === "suppression" ? (
                    <>
                      <th>{t("E-mail kontaktu")}</th>
                      <th>{t("Zakres blokady")}</th>
                      <th>{t("Powód")}</th>
                      <th>{t("Data")}</th>
                      <th>{t("Działania")}</th>
                    </>
                  ) : (
                    <>
                      <th>{t("Kontakt")}</th>
                      <th>{t("Firma")}</th>
                      <th>{t("Język")}</th>
                      <th>{t("Preferencje")}</th>
                      <th>{t("Działania")}</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody>
                {contacts.data?.results.map((contact) => (
                  <tr
                    key={contact.id}
                    data-current={contact.id === (selected || person?.id)}
                    onClick={() => focusRow(contact.id)}
                    onFocus={() => focusRow(contact.id)}
                  >
                    {section === "suppression" ? (
                      <>
                        <td>
                          <button
                            className="text-button"
                            aria-pressed={person?.id === contact.id}
                            onClick={() => focusRow(contact.id)}
                          >
                            {contact.email}
                          </button>
                          <br />
                          {contact.name}
                        </td>
                        <td>
                          {contact.restrictions?.map((item) => (
                            <p key={item.scope}>
                              <span className="stage">
                                {t(
                                  item.scope === "all"
                                    ? "Cała wysyłka"
                                    : "Marketing",
                                )}
                              </span>
                            </p>
                          ))}
                        </td>
                        <td>
                          {contact.restrictions?.map((item) => (
                            <p key={item.scope}>
                              {t(reasons[item.source] ?? item.source)}
                            </p>
                          ))}
                        </td>
                        <td>
                          {contact.restrictions?.map((item) => (
                            <p key={item.scope}>{formatDateTime(item.at)}</p>
                          ))}
                        </td>
                        <td>
                          <button
                            className="text-button"
                            onClick={(e) => {
                              opener.current = e.currentTarget;
                              setSelected(contact.id);
                            }}
                          >
                            {t("Otwórz")}
                          </button>
                        </td>
                      </>
                    ) : (
                      <>
                        <td>
                          {writable && (
                            <input
                              type="checkbox"
                              aria-label={`${t("Zaznacz kontakt")} ${contact.email}`}
                              checked={checked.includes(contact.id)}
                              onChange={(e) =>
                                setChecked(
                                  e.target.checked
                                    ? [...checked, contact.id]
                                    : checked.filter((id) => id !== contact.id),
                                )
                              }
                            />
                          )}
                          <button
                            className="text-button"
                            onClick={(e) => {
                              opener.current = e.currentTarget;
                              setSelected(contact.id);
                            }}
                          >
                            <strong>{contact.name || contact.email}</strong>
                          </button>
                          <br />
                          {contact.email}
                        </td>
                        <td>{contact.company || "—"}</td>
                        <td>
                          <span className="stage">
                            {contact.language.toUpperCase()}
                          </span>
                        </td>
                        <td>
                          {t(
                            contact.outbound_blocked
                              ? "Cała wysyłka zablokowana"
                              : contact.suppressed
                                ? "Zrezygnował z wiadomości"
                                : "Brak zapisanej rezygnacji",
                          )}
                        </td>
                        <td>
                          {writable && (
                            <div className="member-actions">
                              {contact.state !== "archived" &&
                                contact.state !== "trash" && (
                                  <button
                                    className="text-button"
                                    disabled={busy}
                                    onClick={() =>
                                      void action(() =>
                                        api(
                                          `/contacts/${contact.id}/`,
                                          "PATCH",
                                          {
                                            state: "archived",
                                          },
                                        ),
                                      )
                                    }
                                  >
                                    {t("Archiwizuj")}
                                  </button>
                                )}
                              {contact.state !== "active" && (
                                <button
                                  className="text-button"
                                  disabled={busy}
                                  onClick={() =>
                                    void action(() =>
                                      api(`/contacts/${contact.id}/`, "PATCH", {
                                        state: "active",
                                      }),
                                    )
                                  }
                                >
                                  {t("Przywróć")}
                                </button>
                              )}
                              {contact.state !== "trash" ? (
                                <button
                                  className="text-button"
                                  disabled={busy}
                                  onClick={() =>
                                    void action(() =>
                                      api(`/contacts/${contact.id}/`, "PATCH", {
                                        state: "trash",
                                      }),
                                    )
                                  }
                                >
                                  {t("Do kosza")}
                                </button>
                              ) : (
                                <button
                                  className="text-button"
                                  disabled={busy}
                                  onClick={() => {
                                    if (
                                      confirm(
                                        t(
                                          "Usunąć kontakt? Zapisana rezygnacja pozostanie aktywna.",
                                        ),
                                      )
                                    )
                                      void action(() =>
                                        api(
                                          `/contacts/${contact.id}/`,
                                          "DELETE",
                                        ),
                                      );
                                  }}
                                >
                                  {t("Usuń trwale")}
                                </button>
                              )}
                            </div>
                          )}
                        </td>
                      </>
                    )}
                  </tr>
                ))}
                {contacts.data?.count === 0 && (
                  <tr>
                    <td colSpan={5}>{t("Brak kontaktów w tym widoku.")}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {person && (
            <aside className="panel inspector">
              <span className="monogram">
                {(person.name || person.email).slice(0, 2).toUpperCase()}
              </span>
              <h2>{person.name || person.email}</h2>
              <p>{person.company}</p>
              <dl>
                <dt>{t("E-mail kontaktu")}</dt>
                <dd>{person.email}</dd>
                <dt>{t("Język")}</dt>
                <dd>{person.language.toUpperCase()}</dd>
                <dt>{t("Preferencje")}</dt>
                <dd>
                  {t(
                    person.outbound_blocked
                      ? "Cała wysyłka zablokowana"
                      : person.suppressed
                        ? "Zrezygnował z wiadomości"
                        : "Brak zapisanej rezygnacji",
                  )}
                </dd>
              </dl>
              {section === "suppression" && (
                <div className="exclusion-history">
                  <h3>{t("Historia wykluczeń")}</h3>
                  {exclusions.isError && (
                    <p role="alert">
                      {t("Nie można pobrać historii kontaktu.")}
                    </p>
                  )}
                  <ul className="event-stream">
                    {exclusions.data?.exclusions.map((item, i) => (
                      <li key={i}>
                        <b>{t(reasons[item.source] ?? item.source)}</b>
                        <p>{formatDateTime(item.at)}</p>
                        {item.scope !== "history" && (
                          <span className="stage">
                            {t(
                              item.scope === "all"
                                ? "Cała wysyłka"
                                : "Marketing",
                            )}
                          </span>
                        )}
                        {item.actor && <p>{item.actor}</p>}
                        {item.note && <p>{item.note}</p>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <button
                className="text-button"
                onClick={(e) => {
                  opener.current = e.currentTarget;
                  setSelected(person.id);
                }}
              >
                {t("Karta kontaktu")} →
              </button>
              {writable && section !== "suppression" && (
                <button
                  className="text-button"
                  onClick={() =>
                    setChecked(
                      checked.length === people.length
                        ? []
                        : people.map((p) => p.id),
                    )
                  }
                >
                  {t("Zaznacz stronę")} · {checked.length}/{people.length}
                </button>
              )}
            </aside>
          )}
        </div>
        <div className="member-actions">
          <button
            className="text-button"
            disabled={!offset}
            onClick={() => {
              setChecked([]);
              setOffset(Math.max(0, offset - 25));
            }}
          >
            {t("Poprzednia strona")}
          </button>
          <button
            className="text-button"
            disabled={offset + 25 >= (contacts.data?.count ?? 0)}
            onClick={() => {
              setChecked([]);
              setOffset(offset + 25);
            }}
          >
            {t("Następna strona")}
          </button>
        </div>
        {writable && checked.length > 0 && (
          <section className="panel security-panel">
            <h3>
              {t("Zaznaczone kontakty")}: {checked.length}
            </h3>
            <p>
              {t(
                "Zmiany dotyczą wyłącznie zaznaczonych rekordów. Archiwizacja i kosz zatrzymują oczekujące wysyłki.",
              )}
            </p>
            <div className="contact-tools">
              {state === "active" && rules.data?.some((r) => r.manual) && (
                <>
                  <label>
                    {t("Grupa ręczna")}
                    <select
                      aria-label={t("Grupa ręczna")}
                      value={targetGroup}
                      onChange={(e) => target(e.target.value)}
                    >
                      <option value="">—</option>
                      {rules.data
                        .filter((r) => r.manual)
                        .map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.name}
                          </option>
                        ))}
                    </select>
                  </label>
                  <button
                    disabled={
                      busy ||
                      !rules.data.some((r) => r.manual && r.id === targetGroup)
                    }
                    className="text-button"
                    onClick={() =>
                      void action(async () => {
                        await api(
                          "/contacts/segments/" + targetGroup + "/members/",
                          "POST",
                          { operation: "add", ids: checked },
                        );
                        setChecked([]);
                        setMessage(t("Dodano kontakty do grupy."));
                      })
                    }
                  >
                    {t("Dodaj do grupy")}
                  </button>
                </>
              )}
              <label>
                {t("Stan zaznaczonych")}
                <select
                  value={bulkState}
                  onChange={(e) => setBulkState(e.target.value)}
                >
                  <option value="active">{t("Aktywne")}</option>
                  <option value="archived">{t("Archiwum")}</option>
                  <option value="trash">{t("Kosz")}</option>
                </select>
              </label>
              <button
                className="text-button"
                disabled={busy}
                onClick={() => {
                  if (confirm(t("Zmienić stan zaznaczonych kontaktów?")))
                    void action(async () => {
                      await api("/contacts/bulk/", "POST", {
                        ids: checked,
                        state: bulkState,
                      });
                      setChecked([]);
                    });
                }}
              >
                {t("Zmień stan zaznaczonych")}
              </button>
              <label>
                {t("Język zaznaczonych")}
                <select
                  value={bulkLanguage}
                  onChange={(e) => setBulkLanguage(e.target.value)}
                >
                  {languages.map((l) => (
                    <option key={l} value={l}>
                      {l.toUpperCase()}
                    </option>
                  ))}
                </select>
              </label>
              <button
                className="text-button"
                disabled={busy}
                onClick={() =>
                  void action(() =>
                    api("/contacts/bulk/", "POST", {
                      ids: checked,
                      language: bulkLanguage,
                    }),
                  )
                }
              >
                {t("Zmień język zaznaczonych")}
              </button>
              <label>
                {t("Tag zaznaczonych")}
                <input
                  maxLength={40}
                  value={bulkTag}
                  onChange={(e) => setBulkTag(e.target.value)}
                />
              </label>
              <button
                className="text-button"
                disabled={busy || !bulkTag.trim()}
                onClick={() =>
                  void action(() =>
                    api("/contacts/bulk/", "POST", {
                      ids: checked,
                      add_tag: bulkTag,
                    }),
                  )
                }
              >
                {t("Dodaj tag")}
              </button>
              <button
                className="text-button"
                disabled={busy || !bulkTag.trim()}
                onClick={() =>
                  void action(() =>
                    api("/contacts/bulk/", "POST", {
                      ids: checked,
                      remove_tag: bulkTag,
                    }),
                  )
                }
              >
                {t("Usuń tag")}
              </button>
            </div>
          </section>
        )}
      </div>
      <div className="import-grid" hidden={section !== "import"}>
        {writable && (
          <section
            className="panel security-panel"
            aria-label={t("Niedokończone importy")}
          >
            <h2>{t("Duplikaty")}</h2>
            <p>
              {t(
                "Dopasowanie po adresie e-mail. Tagi, pola własne i blokady pozostają bez zmian.",
              )}
            </p>
            {preview && (
              <dl>
                {Object.entries({
                  created: "Dodano",
                  updated: "Zaktualizowano",
                  skipped: "Pominięto",
                }).map(([key, label]) => (
                  <div className="result-line" key={key}>
                    <dt>{t(label)}</dt>
                    <dd>
                      {preview.rows.filter((r) => r.outcome === key).length}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
            <h2>{t("Niedokończone importy")}</h2>
            <p>
              {t(
                "Import zapisuje do 100 wierszy na krok. Możesz wrócić po zamknięciu przeglądarki. Anulowanie nie cofa zapisanych kontaktów.",
              )}
            </p>
            {imports.isError && (
              <p role="alert">{t("Nie można pobrać importów.")}</p>
            )}
            {imports.data?.length === 0 && (
              <p>{t("Brak niedokończonych importów.")}</p>
            )}
            {imports.data?.map((item) => (
              <article key={item.id}>
                <p>
                  {t("Zapisane wiersze")}: {item.cursor} / {item.total}
                </p>
                <div className="member-actions">
                  <button
                    className="text-button"
                    disabled={busy}
                    onClick={() => void continueImport(item, "advance")}
                  >
                    {t("Kontynuuj import")}
                  </button>
                  <button
                    className="text-button"
                    disabled={busy}
                    onClick={() => void continueImport(item, "cancel")}
                  >
                    {t("Anuluj pozostałe wiersze")}
                  </button>
                </div>
              </article>
            ))}
          </section>
        )}
        {writable && (
          <details className="panel security-panel" open>
            <summary>{t("Import kontaktów z CSV / XLSX")}</summary>
            <ol className="milestones">
              {[
                "Plik CSV / XLSX",
                "Mapowanie kolumn",
                "Podgląd",
                "Import CSV / XLSX",
              ].map((label, i) => (
                <li
                  key={label}
                  aria-current={
                    i === (preview ? 2 : headers.length ? 1 : 0)
                      ? "step"
                      : undefined
                  }
                >
                  {i + 1}. {t(label)}
                </li>
              ))}
            </ol>
            <fieldset disabled={busy}>
              <p>
                {t(
                  "Kolumny: email, name, company, language. Maksymalnie 1000 wierszy. Najpierw sprawdź podgląd.",
                )}
              </p>
              <label>
                {t("Plik CSV / XLSX")}
                <input
                  type="file"
                  accept=".csv,.xlsx,text/csv"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setCsv("");
                    setHeaders([]);
                    setPreview(undefined);
                    setMapping({});
                    if (file.size > 500000) {
                      setMessage(t("Plik jest zbyt duży."));
                      return;
                    }
                    void action(async () => {
                      setPreview(undefined);
                      setHeaders([]);
                      setMapping({});
                      setImportKey(crypto.randomUUID());
                      const form = new FormData();
                      form.append("file", file);
                      const text = file.name.toLowerCase().endsWith(".xlsx")
                        ? (
                            await api<{ csv: string }>(
                              "/contacts/import/xlsx/",
                              "POST",
                              form,
                            )
                          ).csv
                        : await file.text();
                      const result = await api<{ headers: string[] }>(
                        "/contacts/import/columns/",
                        "POST",
                        { csv: text },
                      );
                      setCsv(text);
                      setHeaders(result.headers);
                      setMapping(
                        Object.fromEntries(
                          ["email", "name", "company", "language"].map(
                            (key) => [
                              key,
                              result.headers.find(
                                (h) => h.toLowerCase() === key,
                              ) ?? "",
                            ],
                          ),
                        ),
                      );
                    });
                  }}
                />
              </label>
              {headers.length > 0 && (
                <fieldset>
                  <legend>{t("Mapowanie kolumn CSV")}</legend>
                  {["email", "name", "company", "language"].map((key) => (
                    <label key={key}>
                      {t("Kolumna")}: {key}
                      <select
                        value={mapping[key] ?? ""}
                        onChange={(e) => {
                          setMapping({ ...mapping, [key]: e.target.value });
                          setPreview(undefined);
                          setImportKey(crypto.randomUUID());
                        }}
                      >
                        <option value="">{t("Pomiń kolumnę")}</option>
                        {headers.map((header) => (
                          <option key={header} value={header}>
                            {header}
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                </fieldset>
              )}
              <label>
                {t("Duplikaty")}
                <select
                  value={duplicatePolicy}
                  onChange={(e) => {
                    setDuplicatePolicy(e.target.value);
                    setPreview(undefined);
                    setImportKey(crypto.randomUUID());
                  }}
                >
                  <option value="skip">{t("Pomiń istniejące")}</option>
                  <option value="merge">
                    {t("Uzupełnij tylko puste pola")}
                  </option>
                  <option value="update">{t("Aktualizuj istniejące")}</option>
                </select>
              </label>
              <button
                className="text-button"
                disabled={busy || !csv}
                onClick={() => void importCsv(false)}
              >
                {t("Sprawdź import")}
              </button>
              {preview && (
                <div>
                  <p>
                    {t("Poprawne wiersze")}: {preview.rows.length}; {t("Błędy")}
                    : {preview.errors.length}
                  </p>
                  <div
                    className="table-scroll"
                    role="region"
                    aria-label={t("Podgląd")}
                    tabIndex={0}
                  >
                    <table>
                      <thead>
                        <tr>
                          {[
                            "E-mail kontaktu",
                            "Nazwa kontaktu",
                            "Firma",
                            "Język",
                            "Działania",
                          ].map((k) => (
                            <th key={k}>{t(k)}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {preview.rows.slice(0, 20).map((row, i) => (
                          <tr key={i}>
                            {["email", "name", "company", "language"].map(
                              (k) => (
                                <td key={k}>{String(row[k] ?? "—")}</td>
                              ),
                            )}
                            <td>
                              <b>
                                {t(
                                  row.outcome === "created"
                                    ? "Nowy kontakt"
                                    : row.outcome === "updated"
                                      ? "Aktualizacja"
                                      : "Pominięto",
                                )}
                              </b>
                              {Object.entries(row.changes ?? {}).map(
                                ([key, change]) => (
                                  <div key={key}>
                                    {key}: {change.before || "—"} →{" "}
                                    {change.after || "—"}
                                  </div>
                                ),
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <ul>
                    {preview.errors.slice(0, 20).map((error) => (
                      <li key={error.row + JSON.stringify(error.values)}>
                        {t("Wiersz")} {error.row}:{" "}
                        {Object.entries(error.fields)
                          .map(
                            ([field, reasons]) =>
                              field + ": " + reasons.join(", "),
                          )
                          .join(" · ")}
                        {error.values &&
                          Object.keys(error.values).length > 0 && (
                            <form
                              className="row-repair"
                              onSubmit={(e) => {
                                e.preventDefault();
                                const values = Object.fromEntries(
                                  Array.from(
                                    new FormData(e.currentTarget),
                                    ([key, value]) => [key, String(value)],
                                  ),
                                );
                                void repair(error.row, values);
                              }}
                            >
                              {Object.keys(error.fields)
                                .filter((key) => key in error.values!)
                                .map((key) => (
                                  <label key={key}>
                                    {t("Wiersz")} {error.row} · {key}
                                    <input
                                      name={key}
                                      required
                                      maxLength={2048}
                                      defaultValue={error.values![key]}
                                    />
                                  </label>
                                ))}
                              <button disabled={busy} className="text-button">
                                {t("Popraw i sprawdź")}
                              </button>
                            </form>
                          )}
                      </li>
                    ))}
                  </ul>
                  <button
                    className="primary inline"
                    disabled={
                      busy || !!preview.errors.length || !preview.rows.length
                    }
                    onClick={() => void importCsv(true)}
                  >
                    {t("Zatwierdź import")}
                  </button>
                </div>
              )}
            </fieldset>
          </details>
        )}
      </div>
    </section>
  );
}
