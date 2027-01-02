import type { useAppearance } from "./appearance";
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
  const [selected, inspect] = useState<number | null>(null);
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
    <section className="panel audit-list">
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
                <td>
                  <button
                    className="text-button"
                    aria-expanded={selected === e.id}
                    onClick={() => inspect(selected === e.id ? null : e.id)}
                  >
                    {e.action}
                  </button>
                  {selected === e.id && (
                    <dl className="audit-info">
                      <dt>ID</dt>
                      <dd>{e.id}</dd>
                      <dt>UTC</dt>
                      <dd>{new Date(e.created_at).toISOString()}</dd>
                      <dt>{t("Użytkownik")}</dt>
                      <dd>{e.actor__username || t("System")}</dd>
                      <dt>{t("Obiekt")}</dt>
                      <dd>{e.target_id || "—"}</dd>
                    </dl>
                  )}
                </td>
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
const themeNames = {
  light: "Jasny",
  dark: "Ciemny",
  system: "Systemowy",
};
export default function Settings({
  session,
  children,
  appearance,
}: {
  appearance: ReturnType<typeof useAppearance>;
  session: Session;
  children: ReactNode;
}) {
  const { t, i18n } = useTranslation();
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
  const receipts = useQuery({
    queryKey: ["recovery-evidence"],
    enabled: admin && current === "storage",
    queryFn: () =>
      api<{ recovery: Record<string, string | null> }>("/system/diagnostics/"),
    refetchInterval: 60000,
  });
  const quota = useQuery({
    queryKey: ["storage-policy"],
    enabled: admin && current === "general",
    queryFn: () =>
      api<{ attachment_bytes: number; attachment_limit_mb: number }>(
        "/system/storage/",
      ),
  });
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
      <div className="settings-body">
        <Suspense fallback={<p role="status">{t("Ładowanie…")}</p>}>
          {current === "general" && (
            <div className="settings-grid">
              <div>
                {children}
                <section className="panel personal-options">
                  <h2>{t("Preferencje osobiste")}</h2>
                  <label>
                    {t("Język panelu")}
                    <select
                      value={i18n.language}
                      onChange={(e) => {
                        localStorage.setItem(
                          "maillido-language",
                          e.target.value,
                        );
                        void i18n.changeLanguage(e.target.value);
                      }}
                    >
                      <option value="pl">Polski</option>
                      <option value="en">English</option>
                    </select>
                  </label>
                  <fieldset className="theme-options">
                    <legend>{t("Motyw")}</legend>
                    {(["light", "dark", "system"] as const).map((choice) => (
                      <button
                        type="button"
                        className="text-button"
                        key={choice}
                        disabled={appearance.busy}
                        aria-pressed={appearance.theme === choice}
                        onClick={() => void appearance.save(choice)}
                      >
                        {t(themeNames[choice])}
                      </button>
                    ))}
                  </fieldset>
                  <p>{t("Język panelu nie zmienia języka korespondencji.")}</p>
                </section>
                {admin && <CustomFields role={session.role} />}
              </div>
              <div className="panel">
                {admin && (
                  <section className="quota-card">
                    <h2>{t("Magazyn załączników")}</h2>
                    {quota.isError && (
                      <p role="alert">
                        {t("Nie można pobrać danych magazynu.")}
                      </p>
                    )}
                    {quota.data && (
                      <>
                        <p>
                          {(quota.data.attachment_bytes / 1048576).toFixed(1)}{" "}
                          MB / {quota.data.attachment_limit_mb} MB
                        </p>
                        <progress
                          aria-label={t("Magazyn załączników")}
                          value={quota.data.attachment_bytes}
                          max={Math.max(
                            1,
                            quota.data.attachment_limit_mb * 1048576,
                          )}
                        />
                      </>
                    )}
                    <a href="#settings?section=storage">
                      {t("Dane i kopie")} →
                    </a>
                  </section>
                )}
                <h2>{t("Twoja przestrzeń pracy")}</h2>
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
                <h3>{t("Ostatnie operacje części prywatnej")}</h3>
                {receipts.isError && (
                  <p role="alert">{t("Nie można pobrać danych magazynu.")}</p>
                )}
                {receipts.data &&
                  [
                    ["backup", "Szyfrowana kopia"],
                    ["offsite", "Sprawdzony transfer"],
                    ["restore", "Odtworzenie danych"],
                  ].map(([kind, label]) => (
                    <div key={kind} className="result-line">
                      <b>{t(label)}</b>
                      <span>
                        {receipts.data.recovery[kind]
                          ? formatDateTime(receipts.data.recovery[kind]!)
                          : t("Brak potwierdzenia")}
                      </span>
                    </div>
                  ))}
                <p>
                  {t(
                    "Daty dotyczą zakończonych operacji. Nie potwierdzają bieżącej dostępności kopii ani testu odtworzenia na innej maszynie.",
                  )}
                </p>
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
    </div>
  );
}
