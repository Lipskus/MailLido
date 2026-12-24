import { formatDateTime } from "./i18n";
import { lazy, Suspense, useEffect, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api, type Session } from "./api";
import { Sections } from "./interface";
import { Team } from "./team";
import { SecuritySettings } from "./security";
import SetupChecklist from "./setup-checklist";
import DeliverySettings from "./operations";
import { RecipientService } from "./recipient-service";
import { CustomFields } from "./contact-records";
const Storage = lazy(() => import("./storage"));
const Certificates = lazy(() => import("./certificates"));
const Mailboxes = lazy(() =>
  import("./mailboxes").then((m) => ({ default: m.Mailboxes })),
);

function Audit() {
  const { t } = useTranslation();
  const [offset, setOffset] = useState(0);
  const [filter, setFilter] = useState("");
  const query = useQuery({
    queryKey: ["audit", filter, offset],
    queryFn: () =>
      api<
        {
          id: number;
          actor__username: string | null;
          action: string;
          target_id: string;
          created_at: string;
        }[]
      >(`/security/audit/?q=${encodeURIComponent(filter)}&offset=${offset}`),
  });
  return (
    <section className="panel">
      <h2>{t("Dziennik zdarzeń")}</h2>
      <p>{t("Ostatnie zdarzenia bezpieczeństwa i zmian w przestrzeni.")}</p>
      <label>
        {t("Filtr zdarzeń")}
        <input
          type="search"
          value={filter}
          maxLength={160}
          onChange={(e) => {
            setFilter(e.target.value);
            setOffset(0);
          }}
        />
      </label>
      {query.isError && <p role="alert">{t("Nie można pobrać dziennika.")}</p>}
      {query.isPending && <p role="status">{t("Ładowanie…")}</p>}
      <div
        className="table-scroll"
        role="region"
        aria-label={t("Dziennik zdarzeń")}
        tabIndex={0}
      >
        <table>
          <thead>
            <tr>
              <th>{t("Data")}</th>
              <th>{t("Użytkownik")}</th>
              <th>{t("Zdarzenie")}</th>
              <th>{t("Obiekt")}</th>
            </tr>
          </thead>
          <tbody>
            {query.data?.map((e) => (
              <tr key={e.id}>
                <td>{formatDateTime(e.created_at)}</td>
                <td>{e.actor__username || t("System")}</td>
                <td>{e.action}</td>
                <td>{e.target_id || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="member-actions">
        <button
          className="text-button"
          disabled={!offset}
          onClick={() => setOffset(offset - 100)}
        >
          {t("Poprzednia strona")}
        </button>
        <span>{offset / 100 + 1}</span>
        <button
          className="text-button"
          disabled={query.data?.length !== 100}
          onClick={() => setOffset(offset + 100)}
        >
          {t("Następna strona")}
        </button>
      </div>
    </section>
  );
}
const selection = () =>
  new URLSearchParams(location.hash.split("?")[1] || "").get("section") ||
  "general";
export default function Settings({
  session,
  children,
}: {
  session: Session;
  children: ReactNode;
}) {
  const { t } = useTranslation();
  const [section, setSection] = useState(selection);
  useEffect(() => {
    const change = () => setSection(selection());
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  const admin = ["owner", "admin"].includes(session.role);
  const items = [
    { id: "general", label: "Ogólne" },
    { id: "security", label: "Bezpieczeństwo konta" },
    ...(admin
      ? [
          { id: "setup", label: "Pierwsze uruchomienie" },
          { id: "mailboxes", label: "Skrzynki i nadawcy" },
          { id: "team", label: "Zespół" },
          { id: "public", label: "Usługi publiczne" },
          { id: "storage", label: "Dane i kopie" },
          { id: "audit", label: "Dziennik zdarzeń" },
        ]
      : []),
  ];
  const current = items.some((item) => item.id === section)
    ? section
    : "general";
  return (
    <div className="settings-page">
      <Sections
        label="Sekcje ustawień"
        value={current}
        items={items}
        onChange={(id) => {
          setSection(id);
          history.replaceState(null, "", `#settings?section=${id}`);
        }}
      />
      <Suspense fallback={<p role="status">{t("Ładowanie…")}</p>}>
        {current === "general" && (
          <div className="settings-grid">
            <div>
              {children}
              {admin && <CustomFields role={session.role} />}
            </div>
            <div className="panel">
              <h2>{t("Twoja przestrzeń pracy")}</h2>
              <p>
                {t(
                  "Zacznij od skrzynki i kontaktów. Ustawienia bezpieczeństwa, zespołu i usług są dostępne w osobnych sekcjach.",
                )}
              </p>
              <div className="quick-links">
                <a href="#settings?section=security">
                  {t("Bezpieczeństwo konta")}
                </a>
                {admin && (
                  <>
                    <a href="#settings?section=setup">
                      {t("Pierwsze uruchomienie")}
                    </a>
                    <a href="#settings?section=mailboxes">
                      {t("Skrzynki i nadawcy")}
                    </a>
                    <a href="#settings?section=team">{t("Zespół")}</a>
                  </>
                )}
              </div>
              <p>
                {t(
                  "Język interfejsu i motyw zmienisz na górnym pasku. Język korespondencji ustawiasz oddzielnie.",
                )}
              </p>
            </div>
          </div>
        )}
        {current === "security" && (
          <SecuritySettings enrolled={session.mfa_enrolled} />
        )}
        {current === "setup" && <SetupChecklist />}
        {current === "mailboxes" && <Mailboxes role={session.role} />}
        {current === "team" && <Team role={session.role} />}
        {current === "public" && (
          <div className="service-desk">
            <RecipientService />
            <Certificates />
            <DeliverySettings role={session.role} />
          </div>
        )}
        {current === "storage" && (
          <div className="storage-desk">
            <section className="panel">
              <h2>{t("Kopie zapasowe")}</h2>
              <p>
                {t(
                  "Kopie i odtwarzanie uruchamia administrator na hoście. Panel nie ma dostępu do Dockera ani kluczy kopii.",
                )}
              </p>
              <p>
                {t(
                  "Przed aktualizacją wykonaj szyfrowaną kopię części prywatnej i publicznej. Procedura znajduje się w dokumentacji instalacji.",
                )}
              </p>
            </section>
            <Storage role={session.role} />
          </div>
        )}
        {current === "audit" && <Audit />}
      </Suspense>
    </div>
  );
}
