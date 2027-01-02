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
  signing_expires: string | null;
  signing_status: string;
  tests: Result[];
  sync: { folder: string; status: string; checked_at: string | null }[];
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
    refetchInterval: 60000,
    queryFn: () => api<Mailbox[]>("/mailboxes/"),
  });
  const [config, setConfig] = useState(initial);
  const [stage, setStage] = useState(0);
  const [open, setOpen] = useState(
    () => editable && location.hash === "#mailboxes?new=1",
  );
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
  function fresh(result: Result) {
    return (
      result.status === "passed" &&
      !!result.checked_at &&
      Date.parse(result.checked_at) >= Date.now() - 86400000
    );
  }
  function ready(mailbox: Mailbox) {
    return (
      mailbox.active &&
      ["smtp", "imap"].every((protocol) =>
        mailbox.tests.some((r) => r.protocol === protocol && fresh(r)),
      )
    );
  }
  function status(result?: Result) {
    if (result?.checked_at && result.status === "passed" && !fresh(result))
      return t("Test wygasł. Ponów połączenie.");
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
            setStage(0);
            setMessage("");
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
          title={t(editing ? "Edytuj skrzynkę" : "Dodaj skrzynkę pocztową")}
          onClose={() => {
            if (!busy) setOpen(false);
          }}
        >
          <form
            className="panel mailbox-form"
            onSubmit={(e) => {
              if (!editing && stage < 2) {
                e.preventDefault();
                setStage(stage + 1);
              } else void save(e);
            }}
          >
            {message && <p role="alert">{message}</p>}
            {!editing && (
              <ol className="milestones">
                {["Skrzynka pocztowa", "Połączenie", "Testy"].map(
                  (title, index) => (
                    <li
                      key={title}
                      aria-current={index === stage ? "step" : undefined}
                    >
                      <button
                        disabled={busy || index > stage}
                        type="button"
                        onClick={() => setStage(index)}
                      >
                        {index < stage ? "✓" : index + 1} · {t(title)}
                      </button>
                    </li>
                  ),
                )}
              </ol>
            )}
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
            <div className="mailbox-grid" hidden={!editing && stage !== 0}>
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
            <div className="mailbox-grid" hidden={!editing && stage !== 1}>
              {(["smtp", "imap"] as const).map((protocol) => (
                <fieldset
                  disabled={busy || (!editing && stage !== 1)}
                  key={protocol}
                >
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
                  {editing && (
                    <>
                      {" "}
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
                    </>
                  )}{" "}
                </fieldset>
              ))}
            </div>
            {!editing && stage === 2 && (
              <div className="test-summary">
                <div>
                  <span className="stage">{t("Skrzynka pocztowa")}</span>
                  <h3>{config.name}</h3>
                  <p>{config.email}</p>
                  <h3>{t("Wyniki testów połączenia")}</h3>
                  {(["smtp", "imap"] as const).map((protocol) => (
                    <div className="result-line" key={protocol}>
                      <div>
                        <b>
                          {protocol.toUpperCase()} · {config[protocol].host}:
                          {config[protocol].port}
                        </b>
                        <p
                          role="status"
                          data-result={results[protocol]?.status}
                        >
                          {status(results[protocol])}
                        </p>
                      </div>
                      <button
                        type="button"
                        className="text-button"
                        disabled={busy}
                        onClick={() => void test(protocol)}
                      >
                        {t("Testuj")} {protocol.toUpperCase()}
                      </button>
                    </div>
                  ))}
                </div>
                <aside>
                  <h3>{t("Rozwiązywanie problemów")}</h3>
                  <p>
                    {t(
                      "Sprawdź adres serwera, port i tryb TLS. Jeśli dostawca wymaga hasła aplikacji, użyj go zamiast zwykłego hasła.",
                    )}
                  </p>
                  <p>
                    {t("Po zapisie ponów oba testy, aby aktywować skrzynkę.")}
                  </p>
                </aside>
              </div>
            )}
            {!editing && stage === 2 && (
              <p className="notice">
                {t(
                  "Zapis nie uruchamia wysyłki. Po ponownym teście SMTP i IMAP możesz aktywować skrzynkę.",
                )}
              </p>
            )}
            <div className="wizard-actions">
              {!editing && stage > 0 && (
                <button
                  type="button"
                  disabled={busy}
                  className="text-button"
                  onClick={() => {
                    setStage(stage - 1);
                    setMessage("");
                  }}
                >
                  {t("Wstecz")}
                </button>
              )}
              <button className="primary inline" disabled={busy}>
                {t(editing || stage === 2 ? "Zapisz skrzynkę" : "Dalej")}
              </button>
            </div>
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
          data-ready={ready(mailbox)}
        >
          <div>
            <h2>{mailbox.name}</h2>
            <p>{mailbox.email}</p>
            <small className="signing-state">
              S/MIME ·{" "}
              {t(
                mailbox.signing_status === "configured"
                  ? "Podpis skonfigurowany"
                  : mailbox.signing_status === "invalid"
                    ? "Sprawdź certyfikat"
                    : "Wyłączone",
              )}
              {mailbox.signing_expires &&
                " · " + formatDateTime(mailbox.signing_expires)}
            </small>
            {mailbox.sync?.map((s) => (
              <small key={s.folder}>
                {s.folder} ·{" "}
                {t(s.status === "synchronized" ? "Zsynchronizowano" : s.status)}{" "}
                · {s.checked_at ? formatDateTime(s.checked_at) : "—"}
              </small>
            ))}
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
                ready(mailbox)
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
