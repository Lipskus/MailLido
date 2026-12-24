import {
  ArrowRight,
  MessageCircle,
  SquareCheck,
  Megaphone,
  Mail,
  TriangleAlert,
  Send,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { formatDateTime } from "./i18n";
import "./today.css";

export type Overview = {
  changes: {
    action: string;
    created_at: string;
    opportunity_id: string | null;
    opportunity__title: string | null;
    task__title: string | null;
    actor__username: string | null;
  }[];
  due_count: number;
  unanswered_count: number;
  running_count: number;
  mailbox_attention_count: number;
  send_attention_count: number;
  unanswered: {
    id: string;
    subject: string;
    contact__name: string | null;
    contact__company: string | null;
    contact__language: string | null;
    sender: string;
    preview: string;
    received: string;
    unread: boolean;
    assignee__username: string | null;
  }[];
  recent: {
    thread_id: string;
    direction: string;
    received_at: string;
    thread__subject: string;
    thread__contact__name: string | null;
  }[];
  campaign_rows: {
    id: string;
    name: string;
    state: string;
    audience_size: number;
    accepted_count: number;
    intent_count: number;
    next_window: string | null;
    earliest_slot: string | null;
    window_start: number;
    window_end: number;
    timezone: string;
  }[];
};
function initials(value: string) {
  return value
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((v) => v[0])
    .join("")
    .toUpperCase();
}
export function Priorities({ data }: { data: Overview }) {
  const { t } = useTranslation();
  return (
    <div className="priority-stack">
      <div className="pulse-strip">
        {[
          [MessageCircle, "Do odpowiedzi", data.unanswered_count],
          [SquareCheck, "Moje zadania do 24 h", data.due_count],
          [Megaphone, "Aktywne kampanie", data.running_count],
        ].map(([Icon, label, count]) => {
          const Symbol = Icon as typeof MessageCircle;
          return (
            <div key={String(label)}>
              <Symbol aria-hidden="true" />
              <span>
                {t(String(label))}
                <b>{String(count)}</b>
              </span>
            </div>
          );
        })}
      </div>
      <section className="desk-block">
        <div className="desk-cap">
          <h2>{t("Wymagają odpowiedzi")}</h2>
          <a href="#conversations">
            {t("Wszystkie rozmowy")}
            <ArrowRight size={15} />
          </a>
        </div>
        {!data.unanswered.length && (
          <p>{t("Brak rozmów oczekujących na odpowiedź.")}</p>
        )}
        {data.unanswered.slice(0, 6).map((row) => {
          const name = row.contact__name || row.sender || "—";
          return (
            <a
              className="reply-line"
              key={row.id}
              href={"#conversations?thread=" + row.id}
            >
              <span
                className="desk-initials"
                data-unread={row.unread}
                aria-hidden="true"
              >
                {initials(name)}
              </span>
              <span>
                <b>{name}</b>
                <small>{row.contact__company || row.sender}</small>
              </span>
              <span>
                <b>{row.subject || t("Bez tematu")}</b>
                <small>{row.preview}</small>
              </span>
              <em lang="en">{row.contact__language?.toUpperCase() || "—"}</em>
              <time
                dateTime={row.received}
                title={formatDateTime(row.received)}
              >
                {formatDateTime(row.received).slice(-5)}
              </time>
              <span className="assignee" title={row.assignee__username || ""}>
                {initials(row.assignee__username || "—")}
              </span>
            </a>
          );
        })}
      </section>
      <section className="desk-block">
        <div className="desk-cap">
          <h2>
            {t(data.running_count ? "Aktywne kampanie" : "Szkice kampanii")}
          </h2>
          <a href="#campaigns">
            {t("Wszystkie kampanie")}
            <ArrowRight size={15} />
          </a>
        </div>
        {!data.campaign_rows.length && (
          <p>
            {t(
              "Zacznij od szkicu kampanii. Wysyłka wymaga osobnego zatwierdzenia.",
            )}
          </p>
        )}
        {data.campaign_rows.map((c) => (
          <a
            key={c.id}
            className="desk-campaign"
            href={
              "#campaigns?campaign=" + c.id + "&q=" + encodeURIComponent(c.name)
            }
          >
            <Megaphone size={17} />
            <b>
              {c.name}
              {c.state === "running" && (
                <small>
                  {c.next_window
                    ? t("Okno wysyłki") +
                      " · " +
                      c.next_window.slice(0, 16).replace("T", " ")
                    : c.window_start + ":00"}
                  –{c.window_end}:00 · {c.timezone}
                  {c.earliest_slot && (
                    <span>
                      {" "}
                      · {t("Najwcześniej")}:{" "}
                      {c.earliest_slot.slice(0, 16).replace("T", " ")}
                    </span>
                  )}
                  <progress
                    aria-label={t("Przyjęte przez SMTP")}
                    max={Math.max(1, c.intent_count)}
                    value={c.accepted_count}
                  />
                </small>
              )}
            </b>
            <em>{t(c.state === "draft" ? "Szkic" : "Wysyłanie")}</em>
            <span>
              {c.state === "running" ? (
                <span title={t("Przyjęte przez SMTP")}>
                  SMTP · {c.accepted_count}/{c.intent_count}
                </span>
              ) : (
                <>
                  {t("Odbiorcy")}: {c.audience_size}
                </>
              )}
            </span>
            <ArrowRight size={15} />
          </a>
        ))}
      </section>
    </div>
  );
}
export function Updates({ data }: { data: Overview }) {
  const { t } = useTranslation();
  return (
    <>
      {[
        [
          data.mailbox_attention_count,
          "Skrzynki wymagające uwagi",
          "#mailboxes",
        ],
        [data.send_attention_count, "Wysyłki wymagające uwagi", "#campaigns"],
      ].map(
        ([n, label, href]) =>
          Number(n) > 0 && (
            <a className="desk-alert" href={String(href)} key={String(label)}>
              <TriangleAlert size={20} />
              <b>
                {t(String(label))}: {n}
              </b>
              <ArrowRight size={16} />
            </a>
          ),
      )}
      <section className="desk-block">
        <div className="desk-cap">
          <h2>{t("Ostatnia aktywność")}</h2>
        </div>
        {data.changes.map((event, i) => (
          <a
            key={"crm" + i}
            className="desk-event"
            href={
              event.opportunity_id
                ? "#sales?deal=" + event.opportunity_id
                : "#today?agenda=1"
            }
          >
            <SquareCheck size={17} />
            <span>
              <b>
                {t(event.action)} · {event.actor__username}
              </b>
              <small>{event.task__title || event.opportunity__title}</small>
            </span>
            <time title={formatDateTime(event.created_at)}>
              {formatDateTime(event.created_at).slice(-5)}
            </time>
          </a>
        ))}
        {!data.changes.length && !data.recent.length && (
          <p>{t("Brak ostatnich wiadomości.")}</p>
        )}
        {data.recent.map((m, i) => (
          <a
            className="desk-event"
            key={i}
            href={"#conversations?thread=" + m.thread_id}
          >
            {m.direction === "inbound" ? (
              <Mail size={17} />
            ) : (
              <Send size={17} />
            )}
            <span>
              <b>
                {t(m.direction === "inbound" ? "Odebrano" : "Wysłano")} ·{" "}
                {m.thread__contact__name || t("Rozmowy")}
              </b>
              <small>{m.thread__subject || t("Bez tematu")}</small>
            </span>
            <time title={formatDateTime(m.received_at)}>
              {formatDateTime(m.received_at).slice(-5)}
            </time>
          </a>
        ))}
      </section>
    </>
  );
}
