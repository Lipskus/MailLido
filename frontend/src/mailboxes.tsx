import { formatDateTime } from "./i18n";
import { Drawer, EmptyState } from "./interface";
import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api } from "./api";
import { MailboxManagement } from "./mailbox-management";

type Connection = {
  host: string;
  port: number;
  tls: string;
  username: string;
  password: string;
};
type Config = {
  name: string;
  email: string;
  smtp: Connection;
  imap: Connection;
};
type Result = {
  protocol?: string;
  status: string;
  code: string;
  checked_at?: string;
};
type Mailbox = {
  id: string;
  name: string;
  email: string;
  active: boolean;
  tests: Result[];
};
const initial = (): Config => ({
  name: "",
  email: "",
  smtp: { host: "", port: 465, tls: "implicit", username: "", password: "" },
  imap: { host: "", port: 993, tls: "implicit", username: "", password: "" },
});

export function Mailboxes({ role }: { role: string }) {
  const { t } = useTranslation();
  const editable = ["owner", "admin"].includes(role);
  const mailboxes = useQuery({
    queryKey: ["mailboxes"],
    queryFn: () => api<Mailbox[]>("/mailboxes/"),
  });
  const [config, setConfig] = useState(initial);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<{
    id: string;
    configuration_version: number;
    daily_limit: number;
  } | null>(null);
  const [managing, setManaging] = useState<string | null>(null);
  async function edit(id: string) {
    setBusy(true);
    setMessage("");
    try {
      const data = await api<
        Config & { configuration_version: number; daily_limit: number }
      >(`/mailboxes/${id}/settings/`);
      setConfig({
        name: data.name,
        email: data.email,
        smtp: { ...initial().smtp, ...data.smtp, password: "" },
        imap: { ...initial().imap, ...data.imap, password: "" },
      });
      setEditing({
        id,
        configuration_version: data.configuration_version,
        daily_limit: data.daily_limit,
      });
      setResults({});
      setOpen(true);
    } catch {
      setMessage(t("Nie udało się pobrać ustawień skrzynki."));
    } finally {
      setBusy(false);
    }
  }
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [results, setResults] = useState<
    Partial<Record<"smtp" | "imap", Result>>
  >({});
  function update(
    protocol: "smtp" | "imap",
    field: keyof Connection,
    value: string | number,
  ) {
    setConfig({
      ...config,
      [protocol]: { ...config[protocol], [field]: value },
    });
    setResults({});
  }
  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      if (editing) {
        await api(`/mailboxes/${editing.id}/settings/`, "PUT", {
          ...config,
          configuration_version: editing.configuration_version,
          daily_limit: editing.daily_limit,
        });
      } else {
        await api("/mailboxes/", "POST", config);
      }
      setEditing(null);
      setConfig(initial());
      setResults({});
      setOpen(false);
      setMessage(t("Skrzynka zapisana. Uruchom oba testy połączenia."));
      await mailboxes.refetch();
    } catch {
      setMessage(
        t("Nie udało się zapisać skrzynki. Sprawdź pola i uprawnienia."),
      );
    } finally {
      setBusy(false);
    }
  }
  async function test(protocol: "smtp" | "imap", id?: string) {
    setBusy(true);
    setMessage("");
    try {
      if (id) {
        await api(`/mailboxes/${id}/test/${protocol}/`, "POST");
        await mailboxes.refetch();
      } else {
        const result = await api<Result>(
          `/mailboxes/draft/test/${protocol}/`,
          "POST",
          config,
        );
        setResults((old) => ({ ...old, [protocol]: result }));
      }
    } catch {
      setMessage(
        t(
          "Test nie został ukończony. Sprawdź konfigurację i spróbuj ponownie.",
        ),
      );
    } finally {
      setBusy(false);
    }
  }
  function status(result?: Result) {
    if (!result) return t("Nie testowano");
    if (result.status === "passed") return t("Połączenie potwierdzone");
    const labels: Record<string, string> = {
      host_not_allowed: "Ten serwer wymaga zgody administratora hosta.",
      timeout: "Serwer nie odpowiedział na czas.",
      certificate_or_tls_failed:
        "Nie udało się zweryfikować certyfikatu lub TLS.",
      authentication_failed: "Serwer odrzucił dane logowania.",
    };
    return t(
      labels[result.code] ||
        "Połączenie lub uwierzytelnienie nie powiodło się.",
    );
  }
  return (
    <section className="mailboxes">
      {message && !open && <p role="status">{message}</p>}
      {mailboxes.isError && (
        <p role="alert">{t("Nie można pobrać skrzynek.")}</p>
      )}
      {mailboxes.isPending && <p role="status">{t("Ładowanie skrzynek…")}</p>}
      {editable && (
        <button
          className="primary inline"
          onClick={() => {
            setOpen(!open);
            setEditing(null);
            setConfig(initial());
            setResults({});
          }}
        >
          {t(open ? "Zamknij formularz" : "Dodaj skrzynkę")}
        </button>
      )}
      {open && (
        <Drawer
          title={t(editing ? "Edytuj skrzynkę" : "Nowa skrzynka")}
          onClose={() => setOpen(false)}
        >
          <form className="panel mailbox-form" onSubmit={save}>
            {message && <p role="alert">{message}</p>}
            <ol className="milestones">
              {[
                ["Nazwa skrzynki", !!config.name && !!config.email],
                ["SMTP", results.smtp?.status === "passed"],
                ["IMAP", results.imap?.status === "passed"],
              ].map(([label, ok]) => (
                <li key={String(label)}>
                  {ok ? "✓ " : ""}
                  {t(String(label))}
                </li>
              ))}
            </ol>
            {editing && (
              <>
                <p>
                  {t(
                    "Puste hasło zachowuje zapisane dane, jeśli serwer i login nie uległy zmianie. Po zapisie ponów oba testy.",
                  )}
                </p>
                <label>
                  {t("Dzienny limit skrzynki")}
                  <input
                    type="number"
                    min={1}
                    max={10000}
                    required
                    value={editing.daily_limit}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        daily_limit: Number(e.target.value),
                      })
                    }
                  />
                </label>
              </>
            )}
            <p>
              {t(
                "Testowanie nie wysyła wiadomości. Dane logowania są szyfrowane po zapisaniu.",
              )}
            </p>
            <div className="mailbox-grid">
              <label>
                {t("Nazwa skrzynki")}
                <input
                  required
                  maxLength={160}
                  value={config.name}
                  onChange={(e) =>
                    setConfig({ ...config, name: e.target.value })
                  }
                />
              </label>
              <label>
                {t("Adres e-mail skrzynki")}
                <input
                  required
                  type="email"
                  value={config.email}
                  onChange={(e) =>
                    setConfig({ ...config, email: e.target.value })
                  }
                />
              </label>
            </div>
            <div className="mailbox-grid">
              {(["smtp", "imap"] as const).map((protocol) => (
                <fieldset key={protocol}>
                  <legend>
                    {protocol.toUpperCase()} —{" "}
                    {t(protocol === "smtp" ? "Wysyłanie" : "Odbieranie")}
                  </legend>
                  <label>
                    {t("Serwer")} {protocol.toUpperCase()}
                    <input
                      required
                      value={config[protocol].host}
                      onChange={(e) => update(protocol, "host", e.target.value)}
                    />
                  </label>
                  <label>
                    {t("Port")} {protocol.toUpperCase()}
                    <input
                      required
                      type="number"
                      min="1"
                      max="65535"
                      value={config[protocol].port}
                      onChange={(e) =>
                        update(protocol, "port", Number(e.target.value))
                      }
                    />
                  </label>
                  <label>
                    TLS {protocol.toUpperCase()}
                    <select
                      value={config[protocol].tls}
                      onChange={(e) => update(protocol, "tls", e.target.value)}
                    >
                      <option value="implicit">TLS</option>
                      <option value="starttls">STARTTLS</option>
                    </select>
                  </label>
                  <label>
                    {t("Login")} {protocol.toUpperCase()}
                    <input
                      required
                      autoComplete="off"
                      value={config[protocol].username}
                      onChange={(e) =>
                        update(protocol, "username", e.target.value)
                      }
                    />
                  </label>
                  <label>
                    {t("Hasło")} {protocol.toUpperCase()}
                    <input
                      required={!editing}
                      type="password"
                      autoComplete="new-password"
                      value={config[protocol].password}
                      onChange={(e) =>
                        update(protocol, "password", e.target.value)
                      }
                    />
                  </label>
                  <button
                    type="button"
                    className="text-button"
                    disabled={
                      busy ||
                      (!!editing &&
                        (!config.smtp.password || !config.imap.password))
                    }
                    onClick={() => void test(protocol)}
                  >
                    {t("Testuj")} {protocol.toUpperCase()}
                  </button>
                  <p role="status">{status(results[protocol])}</p>
                </fieldset>
              ))}
            </div>
            <button className="primary inline" disabled={busy}>
              {t("Zapisz skrzynkę")}
            </button>
          </form>
        </Drawer>
      )}
      {mailboxes.data?.length === 0 && (
        <EmptyState
          title="Brak dostępnych skrzynek"
          description="Dodaj skrzynkę lub poproś administratora o dostęp."
        />
      )}
      {mailboxes.data?.map((mailbox) => (
        <article
          className="panel security-panel connection"
          key={mailbox.id}
          data-ready={mailbox.active}
        >
          <div>
            <h2>{mailbox.name}</h2>
            <p>{mailbox.email}</p>
            {editable && (
              <div className="member-actions">
                <button
                  className="text-button"
                  disabled={busy}
                  onClick={() => void edit(mailbox.id)}
                >
                  {t("Edytuj skrzynkę")}
                </button>
                <button
                  className="text-button"
                  onClick={() =>
                    setManaging(managing === mailbox.id ? null : mailbox.id)
                  }
                >
                  {t("Stopki i dostęp")}
                </button>
              </div>
            )}
            <strong>
              {t(
                mailbox.active
                  ? "Oba połączenia potwierdzone"
                  : "Wymaga sprawdzenia",
              )}
            </strong>
          </div>
          <div className="mailbox-grid">
            {(["smtp", "imap"] as const).map((protocol) => {
              const result = mailbox.tests.find(
                (test) => test.protocol === protocol,
              );
              return (
                <div key={protocol}>
                  <h3>{protocol.toUpperCase()}</h3>
                  <p>{status(result)}</p>
                  {result?.checked_at && (
                    <time dateTime={result.checked_at}>
                      {formatDateTime(result.checked_at)}
                    </time>
                  )}
                  {editable && (
                    <button
                      className="text-button"
                      disabled={busy}
                      onClick={() => void test(protocol, mailbox.id)}
                    >
                      {t("Ponów test")} {protocol.toUpperCase()}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          {managing === mailbox.id && (
            <Drawer
              title={`${mailbox.name} · ${t("Stopki i dostęp")}`}
              onClose={() => setManaging(null)}
            >
              <MailboxManagement key={mailbox.id} id={mailbox.id} />
            </Drawer>
          )}
        </article>
      ))}
    </section>
  );
}
