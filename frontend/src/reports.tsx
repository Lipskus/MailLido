import { Sections } from "./interface";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api } from "./api";
type Report = {
  tracking: string;
  tracking_health: string;
  tracked_intents: number;
  opens: number | null;
  clicks: number | null;
  start: string;
  end: string;
  attempts: number;
  accepted: number;
  rejected: number;
  failed: number;
  unknown: number;
  submitting: number;
  replied_intents: number;
  bounced_intents: number;
  reply_rate: number | null;
  currently_unsubscribed_contacts: number;
  recent_events: {
    id: number;
    created_at: string;
    kind: string;
    intent__campaign_id: string;
    intent__campaign__name: string;
    intent__campaign__kind: string;
    intent__contact_id: string;
    intent__contact__name: string;
    intent__step: number;
  }[];
  campaigns: {
    replied: number;
    bounced: number;
    intent__campaign_id: string;
    intent__campaign__name: string;
    attempts: number;
    accepted: number;
    unknown: number;
    failed: number;
  }[];
  mailboxes: {
    name?: string;
    mailbox__name?: string;
    accepted?: number;
    count?: number;
    state?: string;
    [key: string]: unknown;
  }[];
  pipeline: { currency: string; stage: string; count: number; value: string }[];
};
export default function Reports({ canExport }: { canExport: boolean }) {
  const { t } = useTranslation();
  const [section, setSection] = useState("overview");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [mailbox, setMailbox] = useState("");
  const params = new URLSearchParams();
  if (start) params.set("start", start);
  if (end) params.set("end", end);
  if (mailbox) params.set("mailbox", mailbox);
  const reports = useQuery({
    queryKey: ["reports", start, end, mailbox],
    queryFn: () => api<Report>(`/reports/?${params}`),
  });
  const boxes = useQuery({
    queryKey: ["mailboxes"],
    queryFn: () => api<{ id: string; name: string }[]>("/mailboxes/"),
  });
  return (
    <section className="reports-page">
      <Sections
        label="Sekcje raportów"
        value={section}
        onChange={setSection}
        items={[
          { id: "overview", label: "Komunikacja" },
          { id: "mailboxes", label: "Skrzynki" },
          { id: "sales", label: "Sprzedaż" },
        ]}
      />
      <div className="contact-tools">
        <label>
          {t("Od dnia (UTC)")}
          <input
            type="date"
            value={start}
            onChange={(e) => setStart(e.target.value)}
          />
        </label>
        <label>
          {t("Do dnia (UTC)")}
          <input
            type="date"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
          />
        </label>
        <label>
          {t("Skrzynka w raporcie")}
          <select value={mailbox} onChange={(e) => setMailbox(e.target.value)}>
            <option value="">{t("Wszystkie dostępne skrzynki")}</option>
            {boxes.data?.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </label>
        {canExport && (
          <a className="text-button" href={`/api/v1/reports/export/?${params}`}>
            {t("Eksport CSV")}
          </a>
        )}
      </div>
      {reports.isPending && <p role="status">{t("Ładowanie…")}</p>}
      {reports.isError && (
        <p role="alert">
          {t("Nie można pobrać raportu. Sprawdź zakres dat i uprawnienia.")}
        </p>
      )}
      {reports.data && (
        <>
          <p className="security-panel">
            {reports.data.start} — {reports.data.end} UTC.{" "}
            {t(
              "Raport obejmuje wiadomości, których próba wysyłki rozpoczęła się w tym okresie.",
            )}
          </p>
          <div hidden={section !== "overview"}>
            <div className="summary-grid">
              {[
                ["Próby wysyłki", reports.data.attempts],
                ["Przyjęte przez SMTP", reports.data.accepted],
                ["Odpowiedzi na wiadomości", reports.data.replied_intents],
                ["Zwrotki błędów", reports.data.bounced_intents],
                ["Nieznany wynik wysyłki", reports.data.unknown],
                ["Odrzucone", reports.data.rejected],
                ["Błędy przed wysyłką", reports.data.failed],
                ["W trakcie przekazywania", reports.data.submitting],
              ].map(([label, value]) => (
                <article className="panel" key={label}>
                  <p>{t(String(label))}</p>
                  <strong className="metric">{value}</strong>
                </article>
              ))}
            </div>
            <div className="report-detail">
              <section className="panel">
                <h2>{t("Wyniki kampanii")}</h2>
                {reports.data.campaigns?.length ? (
                  <div
                    className="table-scroll"
                    role="region"
                    tabIndex={0}
                    aria-label={t("Wyniki kampanii")}
                  >
                    <table>
                      <thead>
                        <tr>
                          {[
                            "Kampanie",
                            "Liczba prób",
                            "Przyjęte przez SMTP",
                            "Odpowiedzi",
                            "Zwrotki błędów",
                            "Wskaźnik odpowiedzi",
                            "Błędy i odrzucenia",
                            "Wynik nieznany",
                          ].map((label) => (
                            <th key={label}>{t(label)}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {reports.data.campaigns.map((row) => (
                          <tr key={row.intent__campaign_id}>
                            <td>
                              <a
                                className="text-button"
                                href={
                                  "#campaigns?campaign=" +
                                  row.intent__campaign_id +
                                  "&q=" +
                                  encodeURIComponent(row.intent__campaign__name)
                                }
                              >
                                {row.intent__campaign__name}
                              </a>
                            </td>
                            <td>{row.attempts}</td>
                            <td>{row.accepted}</td>
                            <td>{row.replied}</td>
                            <td>{row.bounced}</td>
                            <td>
                              {((100 * row.replied) / row.attempts).toFixed(1)}%
                            </td>
                            <td>{row.failed}</td>
                            <td>{row.unknown}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p>{t("Brak prób wysyłki kampanii w tym okresie.")}</p>
                )}
                <h2>{t("Ostatnie zdarzenia")}</h2>
                {!reports.data.recent_events.length ? (
                  <p>{t("Brak zdarzeń odbiorców w tym okresie.")}</p>
                ) : (
                  <ul className="event-stream">
                    {reports.data.recent_events.map((event) => (
                      <li key={event.id}>
                        <time>
                          {new Date(event.created_at)
                            .toISOString()
                            .slice(0, 16)
                            .replace("T", " ")}{" "}
                          UTC
                        </time>
                        <b>
                          {t(
                            event.kind === "replied"
                              ? "Odpowiedź"
                              : event.kind === "bounced"
                                ? "Zwrotka"
                                : event.kind,
                          )}
                        </b>{" "}
                        ·{" "}
                        <a
                          href={"#contacts?contact=" + event.intent__contact_id}
                        >
                          {event.intent__contact__name || t("Karta kontaktu")}
                        </a>
                        {event.intent__campaign__kind === "campaign" && (
                          <p>
                            <a
                              href={
                                "#campaigns?campaign=" +
                                event.intent__campaign_id +
                                "&q=" +
                                encodeURIComponent(event.intent__campaign__name)
                              }
                            >
                              {event.intent__campaign__name}
                            </a>{" "}
                            · {t("Krok")} {event.intent__step + 1}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
                <h2>{t("Wyniki skrzynek")}</h2>
                {reports.data.mailboxes.map((row, i) => (
                  <div key={i} className="result-line">
                    <b>
                      {boxes.data?.find(
                        (b) => b.id === row.intent__campaign__mailbox_id,
                      )?.name || "—"}
                    </b>
                    <span>{t("outbox." + row.state)}</span>
                    <meter
                      aria-label={t("Liczba prób")}
                      value={row.count}
                      max={Math.max(
                        reports.data?.attempts || 0,
                        row.count ?? 0,
                        1,
                      )}
                    />
                    <strong>{row.count}</strong>
                  </div>
                ))}
                {!reports.data.mailboxes.length && (
                  <p>
                    {t(
                      "Brak prób wysyłki w tym okresie. Przygotuj kampanię i sprawdź gotowość skrzynki.",
                    )}
                  </p>
                )}
              </section>
              <section className="panel security-panel">
                <h2>{t("Jak czytać wyniki")}</h2>
                <p>
                  {t(
                    "Przyjęcie przez SMTP nie potwierdza doręczenia. Brak danych o doręczeniu.",
                  )}
                </p>
                <p>
                  {t("Wskaźnik odpowiedzi")}:{" "}
                  {reports.data.reply_rate === null
                    ? "—"
                    : `${(reports.data.reply_rate * 100).toFixed(1)}%`}
                  .{" "}
                  {t(
                    "Mianownik: wszystkie wiadomości z próbą wysyłki w okresie. Powtórne odpowiedzi na tę samą wiadomość liczymy raz.",
                  )}
                </p>
                <p>
                  {t("Obecnie wypisane kontakty z tego zbioru")}:{" "}
                  {reports.data.currently_unsubscribed_contacts}
                </p>
                <p>
                  {reports.data.tracking === "disabled" ? (
                    t(
                      "Śledzenie wyłączone — otwarcia i kliknięcia nie są zbierane.",
                    )
                  ) : (
                    <>
                      {t("Przybliżone otwarcia / kliknięcia")}:{" "}
                      {reports.data.opens} / {reports.data.clicks}.{" "}
                      {t("Wiadomości ze śledzeniem")}:{" "}
                      {reports.data.tracked_intents}.{" "}
                      {t(
                        "Skanery i ochrona prywatności wpływają na wyniki; to nie dowód przeczytania.",
                      )}{" "}
                      {reports.data.tracking_health !== "current" && (
                        <strong role="status">
                          {t("Dane śledzenia są niepełne lub nieaktualne.")}
                        </strong>
                      )}
                    </>
                  )}
                </p>
              </section>
            </div>
          </div>
          <div
            hidden={section !== "mailboxes"}
            className="panel table-scroll security-panel"
            role="region"
            tabIndex={0}
            aria-label={t("Wyniki skrzynek")}
          >
            <table>
              <caption>{t("Wyniki skrzynek")}</caption>
              <thead>
                <tr>
                  <th>{t("Skrzynka")}</th>
                  <th>{t("Stan wysyłki")}</th>
                  <th>{t("Liczba prób")}</th>
                </tr>
              </thead>
              <tbody>
                {reports.data.mailboxes.map((row, index) => (
                  <tr key={index}>
                    <td>
                      {boxes.data?.find(
                        (box) => box.id === row.intent__campaign__mailbox_id,
                      )?.name || "—"}
                    </td>
                    <td>{t(`outbox.${row.state}`)}</td>
                    <td>{row.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {reports.data.mailboxes.length === 0 && (
              <p className="notice">
                {t(
                  "Brak prób wysyłki w tym okresie. Przygotuj kampanię i sprawdź gotowość skrzynki.",
                )}
              </p>
            )}
          </div>
          <div hidden={section !== "sales"}>
            <div
              className="panel table-scroll security-panel"
              role="region"
              aria-label={t(
                "Bieżący lejek sprzedaży — niezależny od filtra dat",
              )}
              tabIndex={0}
            >
              <table>
                <caption>
                  {t("Bieżący lejek sprzedaży — niezależny od filtra dat")}
                </caption>
                <thead>
                  <tr>
                    <th>{t("Waluta")}</th>
                    <th>{t("Etap sprzedaży")}</th>
                    <th>{t("Liczba szans")}</th>
                    <th>{t("Wartość")}</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.data.pipeline.map((p) => (
                    <tr key={`${p.currency}-${p.stage}`}>
                      <td>{p.currency}</td>
                      <td>{t(`stage.${p.stage}`)}</td>
                      <td>{p.count}</td>
                      <td>{p.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p>{t("Kwoty w różnych walutach nie są sumowane.")}</p>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
