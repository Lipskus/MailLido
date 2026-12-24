import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api } from "./api";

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
      await api("/mailboxes/", "POST", config);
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
      {message && <p role="status">{message}</p>}
      {mailboxes.isError && (
        <p role="alert">{t("Nie można pobrać skrzynek.")}</p>
      )}
      {mailboxes.isPending && <p role="status">{t("Ładowanie skrzynek…")}</p>}
      {editable && (
        <button className="primary inline" onClick={() => setOpen(!open)}>
          {t(open ? "Zamknij formularz" : "Dodaj skrzynkę")}
        </button>
      )}
      {open && (
        <form className="panel mailbox-form" onSubmit={save}>
          <h2>{t("Nowa skrzynka")}</h2>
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
                onChange={(e) => setConfig({ ...config, name: e.target.value })}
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
                    required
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
                  disabled={busy}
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
      )}
      {mailboxes.data?.length === 0 && (
        <div className="panel security-panel">
          <h2>{t("Brak dostępnych skrzynek")}</h2>
          <p>{t("Dodaj skrzynkę lub poproś administratora o dostęp.")}</p>
        </div>
      )}
      {mailboxes.data?.map((mailbox) => (
        <article className="panel security-panel" key={mailbox.id}>
          <h2>{mailbox.name}</h2>
          <p>{mailbox.email}</p>
          <strong>
            {t(
              mailbox.active
                ? "Oba połączenia potwierdzone"
                : "Wymaga sprawdzenia",
            )}
          </strong>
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
                      {new Date(result.checked_at).toLocaleString()}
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
        </article>
      ))}
    </section>
  );
}
