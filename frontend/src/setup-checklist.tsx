import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import {
  CheckCircle2,
  Circle,
  ArrowRight,
  Mail,
  Users,
  Send,
} from "lucide-react";
import { api } from "./api";
import { DemoLoader, useDemo } from "./demo";
type Setup = {
  mfa_confirmed: boolean;
  verified_mailboxes: number;
  has_contacts: boolean;
  has_campaigns: boolean;
  visible_mailboxes: number;
  workers_current: boolean;
  recipient_initialized: boolean;
  recipient_paused: boolean;
  operator_sending_enabled: boolean;
  delivery_paused: boolean;
};
export default function SetupChecklist({
  compact = false,
}: {
  compact?: boolean;
}) {
  const { t } = useTranslation();
  const query = useQuery({
    queryKey: ["setup-checklist"],
    queryFn: () => api<Setup>("/system/setup/"),
    refetchInterval: 30000,
  });
  const data = query.data;
  const demo = useDemo();
  if (
    compact &&
    (demo.data?.active ||
      (data &&
        data.verified_mailboxes > 0 &&
        data.has_contacts &&
        data.has_campaigns))
  )
    return null;
  const steps = [
    {
      title: "Podłącz pierwszą skrzynkę",
      description: "Dodaj konto i sprawdź osobno połączenie SMTP oraz IMAP.",
      href: "#mailboxes",
      done: !!data?.verified_mailboxes,
      icon: Mail,
    },
    {
      title: "Przygotuj kontakty",
      description:
        "Dodaj osoby lub zaimportuj CSV. Ustaw język każdego kontaktu.",
      href: "#contacts",
      done: data?.has_contacts,
      icon: Users,
    },
    {
      title: "Przygotuj pierwszą kampanię",
      description:
        "Zapisz szkic, sprawdź treść i odbiorców. Uruchomienie wymaga osobnego potwierdzenia.",
      href: "#campaigns?new=1",
      done: data?.has_campaigns,
      icon: Send,
    },
  ];
  const readiness =
    data &&
    data.operator_sending_enabled &&
    !data.delivery_paused &&
    data.workers_current &&
    data.verified_mailboxes > 0;
  return (
    <section
      className={`panel onboarding ${compact ? "onboarding-compact" : ""}`}
    >
      <div className="section-heading">
        <div>
          <h2>{t("Pierwsze uruchomienie")}</h2>
          <p>{t("Przygotuj MailLido do pierwszej wysyłki.")}</p>
        </div>
        {compact && (
          <a className="text-button" href="#settings?section=setup">
            {t("Pełna konfiguracja")}
            <ArrowRight size={16} />
          </a>
        )}
      </div>
      {query.isError && (
        <p role="alert">{t("Nie można pobrać stanu konfiguracji.")}</p>
      )}
      {data && (
        <div className="setup-banner" data-ready={!!readiness}>
          <div>
            <strong>
              {t(
                !data.operator_sending_enabled || data.delivery_paused
                  ? "Wysyłka wyłączona"
                  : readiness
                    ? "Podstawowe testy zaliczone"
                    : "Wymaga konfiguracji",
              )}
            </strong>
            <p>
              {t("Gotowość korespondencji")} ·{" "}
              {steps.filter((s) => s.done).length}/{steps.length}
            </p>
          </div>
          <button
            type="button"
            className="text-button"
            disabled={query.isFetching}
            onClick={() => void query.refetch()}
          >
            {t("Odśwież stan")}
          </button>
        </div>
      )}
      <div className="setup-steps">
        <h3>{t("Lista gotowości")}</h3>
        {steps.map(({ title, description, href, done, icon: Icon }, index) => (
          <a className="setup-step" href={href} key={title}>
            <span className="setup-number">
              {done ? <CheckCircle2 size={20} /> : index + 1}
            </span>
            <div>
              <h3>
                <Icon size={18} />
                {t(title)}
              </h3>
              <p>{t(description)}</p>
            </div>
            <span className="setup-link">
              {t(done ? "Sprawdź" : "Konfiguruj")}
            </span>
          </a>
        ))}
      </div>
      {data && (
        <div className="readiness-grid">
          <section>
            <h3>{t("Gotowość korespondencji")}</h3>
            <ul className="readiness-list">
              {[
                [
                  "Skrzynki z aktualnym testem SMTP i IMAP",
                  data.verified_mailboxes > 0,
                ],
                [
                  "Zadania w tle — aktywność w ostatnich 5 minutach",
                  data.workers_current,
                ],
                ["Zgoda operatora na wysyłkę", data.operator_sending_enabled],
                ["Globalna wysyłka", !data.delivery_paused],
              ].map(([label, ok]) => (
                <li key={String(label)}>
                  {ok ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                  <span>
                    {t(String(label))}
                    <small>
                      {t(ok ? "Potwierdzone" : "Wymaga konfiguracji")}
                    </small>
                  </span>
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h3>{t("Marketing i bezpieczeństwo")}</h3>
            <p>
              {t(
                "Zwykła korespondencja nie wymaga publicznej usługi rezygnacji. Marketing wymaga jej poprawnej konfiguracji.",
              )}
            </p>
            <p>
              {t("Usługa rezygnacji z marketingu")}:{" "}
              {t(
                data.recipient_initialized && !data.recipient_paused
                  ? "Potwierdzone"
                  : "Wymaga konfiguracji",
              )}
            </p>
            <p>
              {t("Uwierzytelnianie MFA")}:{" "}
              {t(
                data.mfa_confirmed ? "Potwierdzone" : "Wyłączone (opcjonalne)",
              )}
            </p>
            <a className="text-button" href="#settings?section=public">
              {t("Usługi publiczne")}
              <ArrowRight size={16} />
            </a>
          </section>
        </div>
      )}
      {!compact && (
        <p className="notice">
          {t(
            "Kontrola zewnętrzna: certyfikaty, prywatny dostęp do CRM, publiczny link rezygnacji i odtworzenie kopii zapasowej.",
          )}
        </p>
      )}
      <DemoLoader />
    </section>
  );
}
