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
  state: string;
  suppressed: boolean;
};
type Preview = {
  rows: Record<string, unknown>[];
  errors: { row: number; fields: Record<string, string[]> }[];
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
  const { t } = useTranslation();
  const writable = role !== "viewer";
  const [query, setQuery] = useState("");
  const [language, setLanguage] = useState("");
  const [state, setState] = useState("active");
  const [offset, setOffset] = useState(0);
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
    offset: String(offset),
  });
  const contacts = useQuery({
    queryKey: ["contacts", query, language, state, offset],
    queryFn: () =>
      api<{ results: Contact[]; count: number }>(`/contacts/?${params}`),
  });
  async function action(run: () => Promise<unknown>) {
    setBusy(true);
    setMessage("");
    try {
      await run();
      await contacts.refetch();
    } catch {
      setMessage(t("Operacja nie powiodła się. Sprawdź dane i uprawnienia."));
    } finally {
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
  async function importCsv(apply: boolean) {
    await action(async () => {
      const data = {
        csv,
        duplicate_policy: duplicatePolicy,
        request_key: importKey,
      };
      if (!apply)
        setPreview(
          await api<Preview>("/contacts/import/preview/", "POST", data),
        );
      else {
        const result = await api<{
          created: number;
          updated: number;
          skipped: number;
        }>("/contacts/import/apply/", "POST", data);
        setMessage(
          `${t("Dodano")}: ${result.created}; ${t("Zaktualizowano")}: ${result.updated}; ${t("Pominięto")}: ${result.skipped}`,
        );
        setPreview(undefined);
        setCsv("");
        setImportKey(crypto.randomUUID());
      }
    });
  }
  return (
    <section>
      {message && <p role="status">{message}</p>}
      <div className="contact-tools">
        <label>
          {t("Szukaj kontaktów")}
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOffset(0);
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
            }}
          >
            <option value="active">{t("Aktywne")}</option>
            <option value="archived">{t("Archiwum")}</option>
            <option value="trash">{t("Kosz")}</option>
          </select>
        </label>
        {writable && (
          <button className="primary inline" onClick={() => setAdding(!adding)}>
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
                onChange={(e) => setForm({ ...form, company: e.target.value })}
              />
            </label>
            <label>
              {t("Preferowany język")}
              <select
                value={form.language}
                onChange={(e) => setForm({ ...form, language: e.target.value })}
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
      {contacts.isPending && <p role="status">{t("Ładowanie kontaktów…")}</p>}
      {contacts.isError && (
        <p role="alert">{t("Nie można pobrać kontaktów.")}</p>
      )}
      <div className="table-scroll panel security-panel">
        <table>
          <caption>
            {t("Lista kontaktów")}: {contacts.data?.count ?? 0}
          </caption>
          <thead>
            <tr>
              <th>{t("Kontakt")}</th>
              <th>{t("Firma")}</th>
              <th>{t("Język")}</th>
              <th>{t("Preferencje")}</th>
              <th>{t("Działania")}</th>
            </tr>
          </thead>
          <tbody>
            {contacts.data?.results.map((contact) => (
              <tr key={contact.id}>
                <td>
                  <strong>{contact.name || contact.email}</strong>
                  <br />
                  {contact.email}
                </td>
                <td>{contact.company || "—"}</td>
                <td>{contact.language.toUpperCase()}</td>
                <td>
                  {t(
                    contact.suppressed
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
                                api(`/contacts/${contact.id}/`, "PATCH", {
                                  state: "archived",
                                }),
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
                                api(`/contacts/${contact.id}/`, "DELETE"),
                              );
                          }}
                        >
                          {t("Usuń trwale")}
                        </button>
                      )}
                    </div>
                  )}
                </td>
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
          disabled={offset + 100 >= (contacts.data?.count ?? 0)}
          onClick={() => setOffset(offset + 100)}
        >
          {t("Następna strona")}
        </button>
      </div>
      {writable && (
        <details className="panel security-panel">
          <summary>{t("Import kontaktów z CSV")}</summary>
          <p>
            {t(
              "Kolumny: email, name, company, language. Maksymalnie 1000 wierszy. Najpierw sprawdź podgląd.",
            )}
          </p>
          <label>
            {t("Plik CSV")}
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (file) {
                  if (file.size > 500000) {
                    setMessage(t("Plik jest zbyt duży."));
                    return;
                  }
                  setCsv(await file.text());
                  setPreview(undefined);
                  setImportKey(crypto.randomUUID());
                }
              }}
            />
          </label>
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
                {t("Poprawne wiersze")}: {preview.rows.length}; {t("Błędy")}:{" "}
                {preview.errors.length}
              </p>
              <ul>
                {preview.errors.slice(0, 20).map((error) => (
                  <li key={error.row}>
                    {t("Wiersz")} {error.row}:{" "}
                    {Object.keys(error.fields).join(", ")}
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
        </details>
      )}
    </section>
  );
}
