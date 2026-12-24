import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api } from "./api";
type Setup = {
  mfa_confirmed: boolean;
  verified_mailboxes: number;
  visible_mailboxes: number;
  workers_current: boolean;
  recipient_initialized: boolean;
  recipient_paused: boolean;
  operator_sending_enabled: boolean;
  delivery_paused: boolean;
};
export default function SetupChecklist() {
  const { t } = useTranslation();
  const query = useQuery({
    queryKey: ["setup-checklist"],
    queryFn: () => api<Setup>("/system/setup/"),
    refetchInterval: 30000,
  });
  const data = query.data;
  const status = (ok: boolean) =>
    t(ok ? "Potwierdzone" : "Wymaga konfiguracji");
  return (
    <section className="panel security-panel">
      <h2>{t("Pierwsze uruchomienie")}</h2>
      <p>
        {t(
          "Lista pokazuje lokalne dowody konfiguracji. Nie zastępuje testu na docelowej instalacji.",
        )}
      </p>
      {query.isError && (
        <p role="alert">{t("Nie można pobrać stanu konfiguracji.")}</p>
      )}
      {data && (
        <ol>
          <li>
            {t("Uwierzytelnianie MFA")}:{" "}
            {t(data.mfa_confirmed ? "Potwierdzone" : "Wyłączone (opcjonalne)")}
          </li>
          <li>
            {t("Skrzynki z aktualnym testem SMTP i IMAP")}:{" "}
            {data.verified_mailboxes} / {data.visible_mailboxes}.{" "}
            <a href="#mailboxes">{t("Konfiguruj skrzynki")}</a>
          </li>
          <li>
            {t("Zadania w tle — aktywność w ostatnich 5 minutach")}:{" "}
            {status(data.workers_current)}
          </li>
          <li>
            {t("Usługa rezygnacji z marketingu")}:{" "}
            {status(data.recipient_initialized && !data.recipient_paused)}.{" "}
            {t("Sprawdź połączenie w sekcji usługi publicznej poniżej.")}
          </li>
          <li>
            {t("Zgoda operatora na wysyłkę")}:{" "}
            {status(data.operator_sending_enabled)}.{" "}
            {t("Zmienia ją operator na hoście instalacji.")}
          </li>
          <li>
            {t("Globalna wysyłka")}:{" "}
            {t(data.delivery_paused ? "Wstrzymana" : "Włączona")}.{" "}
            {t("Uruchom ją dopiero po zakończeniu kontroli.")}
          </li>
          <li>
            {t(
              "Kontrola zewnętrzna: certyfikaty, prywatny dostęp do CRM, publiczny link rezygnacji i odtworzenie kopii zapasowej.",
            )}
          </li>
          <li>
            {t(
              "Wyślij wiadomość testową do dozwolonego adresu, odbierz odpowiedź i potwierdź cały przepływ przed uruchomieniem kampanii.",
            )}
          </li>
        </ol>
      )}
    </section>
  );
}
