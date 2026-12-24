import { formatDateTime } from "./i18n";
import { t } from "./i18n";
import { useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { QRCodeSVG } from "qrcode.react";
import { api } from "./api";
import { Button } from "./components/ui/button";

export function MFA({
  enrolled,
  onDone,
  onLogout,
  embedded = false,
}: {
  enrolled: boolean;
  embedded?: boolean;
  onDone: () => void;
  onLogout: () => Promise<void>;
}) {
  const [setup, setSetup] = useState<{ secret: string; uri: string } | null>(
    null,
  );
  const [token, setToken] = useState("");
  const [recovery, setRecovery] = useState(false);
  const [codes, setCodes] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function start() {
    setBusy(true);
    setError("");
    try {
      setSetup(await api("/auth/mfa/enroll/", "POST", {}));
    } catch {
      setError(t("Nie można rozpocząć konfiguracji. Zaloguj się ponownie."));
    } finally {
      setBusy(false);
    }
  }
  async function verify(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await api<{ recovery_codes: string[] }>(
        "/auth/mfa/verify/",
        "POST",
        { token, recovery },
      );
      setSetup(null);
      setToken("");
      if (result.recovery_codes.length) setCodes(result.recovery_codes);
      else onDone();
    } catch {
      setError(
        t(
          "Kod jest nieprawidłowy, wykorzystany lub chwilowo zablokowany. Poczekaj i spróbuj ponownie.",
        ),
      );
    } finally {
      setBusy(false);
    }
  }
  const Container = embedded ? "section" : "main";
  const Heading = embedded ? "h2" : "h1";
  return (
    <Container className={embedded ? "panel security-panel" : "login"}>
      <section className="login-card mfa-card">
        <Heading>
          {codes.length
            ? t("Zapisz kody odzyskiwania")
            : t("Weryfikacja dwuetapowa")}
        </Heading>
        {codes.length ? (
          <>
            <p>
              {t(
                "Każdy kod można użyć tylko raz. Zapisz je w menedżerze haseł — nie pokażemy ich ponownie.",
              )}
            </p>
            <ul className="recovery-codes">
              {codes.map((code) => (
                <li key={code}>
                  <code>{code}</code>
                </li>
              ))}
            </ul>
            <Button
              onClick={() => {
                setCodes([]);
                onDone();
              }}
            >
              {t("Kody zapisane — przejdź dalej")}
            </Button>
          </>
        ) : (
          <>
            <p>
              {enrolled
                ? t(
                    "Podaj kod z aplikacji uwierzytelniającej lub kod odzyskiwania.",
                  )
                : t(
                    "2FA jest opcjonalne. Ochrona zostanie włączona po potwierdzeniu pierwszego kodu.",
                  )}
            </p>
            {!enrolled && !setup && (
              <Button disabled={busy} onClick={start}>
                {t("Skonfiguruj MFA")}
              </Button>
            )}
            {setup && (
              <div className="mfa-setup">
                <QRCodeSVG
                  value={setup.uri}
                  size={180}
                  title={t("Kod QR konfiguracji MFA")}
                />
                <label>
                  {t("Klucz konfiguracji")}
                  <input readOnly value={setup.secret} autoComplete="off" />
                </label>
                <p>
                  {t(
                    "Możesz zeskanować kod lub przepisać klucz. Nie udostępniaj go innym.",
                  )}
                </p>
              </div>
            )}
            {(enrolled || setup) && (
              <form onSubmit={verify}>
                <label>
                  {recovery ? t("Kod odzyskiwania") : t("Kod jednorazowy")}
                  <input
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    autoComplete="one-time-code"
                    inputMode={recovery ? "text" : "numeric"}
                    required
                    maxLength={128}
                  />
                </label>
                {enrolled && (
                  <label className="checkbox">
                    <input
                      type="checkbox"
                      checked={recovery}
                      onChange={(e) => setRecovery(e.target.checked)}
                    />
                    {t("Użyj kodu odzyskiwania")}
                  </label>
                )}
                <Button disabled={busy}>{t("Potwierdź kod")}</Button>
              </form>
            )}
          </>
        )}
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <Button variant="ghost" onClick={() => void onLogout()}>
          {t(
            embedded
              ? codes.length
                ? "Wróć do ustawień"
                : "Anuluj konfigurację"
              : "Wróć do logowania",
          )}
        </Button>
      </section>
    </Container>
  );
}

export function SecuritySettings({ enrolled }: { enrolled: boolean }) {
  const queryClient = useQueryClient();
  const [setup, setSetup] = useState(false);
  const sessions = useQuery({
    queryKey: ["sessions"],
    queryFn: () =>
      api<{ id: number; created_at: string; current: boolean }[]>(
        "/security/sessions/",
      ),
  });
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  async function reauthenticate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setBusy(true);
    try {
      await api("/auth/reauthenticate/", "POST", {
        password: data.get("password"),
        token: data.get("token") || "",
      });
      setStatus(t("Tożsamość potwierdzona na 5 minut."));
      await queryClient.invalidateQueries({ queryKey: ["invitations"] });
      form.reset();
    } catch {
      setStatus(
        t(
          enrolled
            ? "Nie udało się potwierdzić tożsamości. Sprawdź hasło i nowy kod."
            : "Nie udało się potwierdzić tożsamości. Sprawdź hasło.",
        ),
      );
    } finally {
      setBusy(false);
    }
  }
  if (setup)
    return (
      <MFA
        embedded
        enrolled={false}
        onDone={() => location.reload()}
        onLogout={async () => {
          setSetup(false);
        }}
      />
    );
  return (
    <section className="panel security-panel">
      <div className="section-heading">
        <h2>{t("Bezpieczeństwo konta")}</h2>
        {!enrolled && (
          <Button onClick={() => setSetup(true)}>{t("Włącz MFA")}</Button>
        )}
      </div>
      <p>
        {t(
          enrolled
            ? "2FA jest włączone."
            : "2FA jest wyłączone — konfiguracja jest opcjonalna.",
        )}
      </p>
      <p>
        {t(
          "Operacje dotyczące zespołu i sesji wymagają niedawnego potwierdzenia tożsamości.",
        )}
      </p>
      <form onSubmit={reauthenticate} className="workspace-form">
        <label>
          {t("Aktualne hasło")}
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            required
          />
        </label>
        {enrolled && (
          <label>
            {t("Nowy kod MFA")}
            <input
              name="token"
              autoComplete="one-time-code"
              inputMode="numeric"
              required
            />
          </label>
        )}
        <Button disabled={busy}>{t("Potwierdź tożsamość")}</Button>
      </form>
      <p role="status">{status}</p>
      <h2>{t("Twoje sesje")}</h2>
      {sessions.isError ? (
        <p role="alert">{t("Nie można pobrać sesji.")}</p>
      ) : (
        <ul className="session-list">
          {sessions.data?.map((s) => (
            <li key={s.id}>
              <span>
                {formatDateTime(s.created_at)}{" "}
                {s.current ? t("— bieżąca sesja") : ""}
              </span>
              <Button
                variant="outline"
                onClick={async () => {
                  try {
                    await api(`/security/sessions/${s.id}/`, "DELETE");
                    if (s.current) location.reload();
                    else await sessions.refetch();
                  } catch {
                    setStatus(
                      t("Potwierdź tożsamość przed zakończeniem sesji."),
                    );
                  }
                }}
              >
                {t("Zakończ sesję")}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
