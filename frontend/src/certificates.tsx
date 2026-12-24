import { formatDateTime } from "./i18n";
import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api } from "./api";
type Target = {
  id: string;
  hostname: string;
  method: string;
  zone: string;
  status: string;
  credential_configured: boolean;
  staging: boolean;
  issuer?: string;
  expires_at?: string;
  fingerprint?: string;
};
type Job = {
  id: string;
  target: string;
  action: string;
  status: string;
  error?: string;
};
export default function Certificates() {
  const { t } = useTranslation();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState("");
  const state = useQuery({
    queryKey: ["certificates"],
    queryFn: () =>
      api<{
        configured: boolean;
        available: boolean;
        cleanup_pending: boolean;
        targets: Target[];
        jobs: Job[];
      }>("/certificates/"),
    refetchInterval: 15000,
  });
  async function run(fn: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    try {
      await fn();
      await state.refetch();
    } catch {
      setError(
        t(
          "Operacja certyfikatu nie powiodła się. Sprawdź wykonawcę i potwierdź tożsamość w ustawieniach bezpieczeństwa.",
        ),
      );
    } finally {
      setBusy(false);
    }
  }
  async function request(target: Target, action: string) {
    if (
      action !== "check" &&
      !confirm(t("Zlecić operację certyfikatu dla wybranej domeny?"))
    )
      return;
    await run(() =>
      api("/certificates/jobs/", "POST", {
        request_key: crypto.randomUUID(),
        target: target.id,
        action,
      }),
    );
  }
  async function credential(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const token = String(f.get("token"));
    form.reset();
    await run(() =>
      api("/certificates/credential/", "POST", { target: selected, token }),
    );
  }
  async function install(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const certificate = await (f.get("certificate") as File).text();
    const key = await (f.get("key") as File).text();
    form.reset();
    await run(() =>
      api("/certificates/jobs/", "POST", {
        request_key: crypto.randomUUID(),
        target: selected,
        action: "install",
        certificate,
        key,
      }),
    );
  }
  const target = state.data?.targets.find((t) => t.id === selected);
  return (
    <section className="panel security-panel">
      <h2>{t("Domeny i certyfikaty")}</h2>
      <p>
        {t(
          "Domeny i metody walidacji określa konfigurator instalacji. Panel zleca operacje tylko dla zatwierdzonych domen.",
        )}
      </p>
      {error && <p role="alert">{error}</p>}
      {state.isError && (
        <p role="alert">{t("Wykonawca certyfikatów jest niedostępny.")}</p>
      )}
      {state.data && !state.data.configured && (
        <p>
          {t(
            "Wykonawca certyfikatów nie został jeszcze podłączony. Certyfikaty istniejącego proxy są zarządzane poza MailLido.",
          )}
        </p>
      )}
      {state.data?.cleanup_pending && (
        <p role="alert">
          {t(
            "Trwa sprzątanie rekordów walidacji. Nowe wydawanie certyfikatów jest zablokowane.",
          )}
        </p>
      )}
      {state.data?.targets.map((item) => (
        <article key={item.id} className="message-preview">
          <h3>{item.hostname}</h3>
          <p>
            {item.zone} · {item.method} · {t(`certificate.${item.status}`)}
          </p>
          {item.staging && (
            <p>
              {t(
                "Środowisko testowe urzędu certyfikacji — certyfikat nie jest publicznie zaufany.",
              )}
            </p>
          )}
          {item.expires_at && (
            <p>
              {t("Ważny do")}: {formatDateTime(item.expires_at)}
            </p>
          )}
          {item.issuer && (
            <p>
              {t("Wystawca")}: {item.issuer}
            </p>
          )}
          <div className="member-actions">
            <button
              className="text-button"
              disabled={busy}
              onClick={() => void request(item, "check")}
            >
              {t("Sprawdź certyfikat")}
            </button>
            {["http01", "dns_cloudflare"].includes(item.method) && (
              <>
                <button
                  className="text-button"
                  disabled={busy || state.data?.cleanup_pending}
                  onClick={() => void request(item, "issue")}
                >
                  {t("Wydaj certyfikat")}
                </button>
                <button
                  className="text-button"
                  disabled={busy || state.data?.cleanup_pending}
                  onClick={() => void request(item, "renew")}
                >
                  {t("Sprawdź odnowienie")}
                </button>
              </>
            )}
            <button
              className="text-button"
              onClick={() => setSelected(selected === item.id ? "" : item.id)}
            >
              {t("Konfiguruj certyfikat")}
            </button>
          </div>
        </article>
      ))}
      {target && (
        <div className="mailbox-grid security-panel">
          {target.method === "dns_cloudflare" && (
            <form onSubmit={credential}>
              <h3>{t("Token Cloudflare DNS")}</h3>
              <p>
                {t(
                  "Token trafia wyłącznie do prywatnego wykonawcy. Nie jest zapisywany w bazie CRM ani w publicznej usłudze.",
                )}
              </p>
              <label>
                {t("Nowy token API")}
                <input
                  type="password"
                  name="token"
                  autoComplete="off"
                  required
                  minLength={20}
                  maxLength={200}
                />
              </label>
              <button className="primary inline" disabled={busy}>
                {t("Zapisz token u wykonawcy")}
              </button>
            </form>
          )}
          <form onSubmit={install}>
            <h3>{t("Własny certyfikat PEM")}</h3>
            <label>
              {t("Certyfikat z łańcuchem")}
              <input
                type="file"
                name="certificate"
                accept=".pem,.crt"
                required
              />
            </label>
            <label>
              {t("Klucz prywatny PEM")}
              <input type="file" name="key" accept=".pem,.key" required />
            </label>
            <button className="primary inline" disabled={busy}>
              {t("Sprawdź i zainstaluj parę")}
            </button>
          </form>
        </div>
      )}
      {!!state.data?.jobs.length && (
        <>
          <h3>{t("Operacje certyfikatów")}</h3>
          <ul className="session-list">
            {state.data.jobs.map((job) => (
              <li key={job.id}>
                <span>
                  {job.target} · {t(`certificate.action.${job.action}`)} ·{" "}
                  {t(`certificate.job.${job.status}`)}
                  {job.error ? ` · ${job.error}` : ""}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
