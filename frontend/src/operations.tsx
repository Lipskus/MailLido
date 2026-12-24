import { formatDateTime } from "./i18n";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api } from "./api";
export default function DeliverySettings({ role }: { role: string }) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const state = useQuery({
    queryKey: ["delivery-state"],
    queryFn: () =>
      api<{ enabled_by_operator: boolean; paused: boolean; version: string }>(
        "/system/delivery/",
      ),
  });
  async function change(paused: boolean) {
    if (
      !confirm(
        t(
          paused
            ? "Wstrzymać wysyłkę w całym systemie?"
            : "Włączyć możliwość wysyłki? Kampanie pozostaną wstrzymane do osobnego uruchomienia.",
        ),
      )
    )
      return;
    setBusy(true);
    setError("");
    try {
      await api("/system/delivery/", "POST", { paused });
      await Promise.all([
        state.refetch(),
        queryClient.invalidateQueries({ queryKey: ["setup-checklist"] }),
      ]);
    } catch {
      setError(
        t(
          "Operacja wymaga aktualnego potwierdzenia tożsamości i sprawdzenia nierozstrzygniętych wysyłek.",
        ),
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="panel security-panel">
      <h2>{t("System i wysyłka")}</h2>
      {state.isError && (
        <p role="alert">{t("Nie można pobrać stanu systemu.")}</p>
      )}
      {error && <p role="alert">{error}</p>}
      {state.data && (
        <>
          <p>
            {t("Wersja aplikacji")}: {state.data.version}
          </p>
          <p>
            {t(
              state.data.enabled_by_operator
                ? "Operator dopuścił wysyłkę."
                : "Wysyłka wyłączona w konfiguracji instalacji.",
            )}
          </p>
          <p>
            {t(
              state.data.paused
                ? "Globalna blokada wysyłki jest aktywna."
                : "Globalna blokada wysyłki jest nieaktywna.",
            )}
          </p>
          <p>
            {t(
              "Wstrzymanie nie cofa wiadomości już przekazywanej do SMTP. Po odtworzeniu kopii kampanie wymagają osobnego wznowienia.",
            )}
          </p>
          <button
            className="text-button"
            disabled={busy || state.data.paused}
            onClick={() => void change(true)}
          >
            {t("Wstrzymaj całą wysyłkę")}
          </button>
          {role === "owner" && (
            <button
              className="text-button"
              disabled={
                busy || !state.data.paused || !state.data.enabled_by_operator
              }
              onClick={() => void change(false)}
            >
              {t("Zdejmij globalną blokadę")}
            </button>
          )}
          <p>
            {t(
              "Aktualizacje wykonuje operator hosta z weryfikowanego wydania GitHub. Panel nie ma dostępu do Dockera.",
            )}
          </p>
        </>
      )}
    </section>
  );
}
type Entry = {
  id: string;
  recipient: string;
  recipient_count: number;
  subject: string;
  state: string;
  step: number;
  attempt_id: string | null;
  reviewed: boolean;
  result_code: string;
  created_at: string;
};
export function Outbox({ role }: { role: string }) {
  const { t } = useTranslation();
  const [state, setState] = useState("");
  const [offset, setOffset] = useState(0);
  const [review, setReview] = useState<Entry>();
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const entries = useQuery({
    queryKey: ["outbox", state, offset],
    queryFn: () =>
      api<{ count: number; results: Entry[] }>(
        `/outbox/?state=${state}&offset=${offset}`,
      ),
  });
  async function acknowledge() {
    if (!review) return;
    setBusy(true);
    setError("");
    try {
      await api(`/outbox/attempts/${review.attempt_id}/review/`, "POST", {
        note,
      });
      setReview(undefined);
      setNote("");
      await entries.refetch();
    } catch {
      setError(
        t(
          "Nie można zapisać przeglądu. Potwierdź tożsamość w ustawieniach bezpieczeństwa.",
        ),
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <details className="panel security-panel">
      <summary>{t("Dziennik wysyłki")}</summary>
      <p>
        {t(
          "Nieznany wynik nie jest automatycznie ponawiany. Sprawdź logi dostawcy przed podjęciem dalszych działań.",
        )}
      </p>
      <label>
        {t("Stan wysyłki")}
        <select
          value={state}
          onChange={(e) => {
            setState(e.target.value);
            setOffset(0);
          }}
        >
          <option value="">{t("Wszystkie stany")}</option>
          {[
            "queued",
            "submitting",
            "unknown",
            "accepted",
            "rejected",
            "failed",
            "suppressed",
            "cancelled",
            "blocked",
            "replied",
            "bounced",
          ].map((s) => (
            <option key={s} value={s}>
              {t(`outbox.${s}`)}
            </option>
          ))}
        </select>
      </label>
      {entries.isError && (
        <p role="alert">{t("Nie można pobrać dziennika.")}</p>
      )}
      {error && <p role="alert">{error}</p>}
      <div
        className="table-scroll"
        role="region"
        aria-label={t("Wiadomości dostępnych skrzynek")}
        tabIndex={0}
      >
        <table>
          <caption>
            {t("Wiadomości dostępnych skrzynek")}
            {entries.data ? ` (${entries.data.count})` : ""}
          </caption>
          <thead>
            <tr>
              <th>{t("Odbiorca")}</th>
              <th>{t("Temat")}</th>
              <th>{t("Stan wysyłki")}</th>
              <th>{t("Przegląd")}</th>
            </tr>
          </thead>
          <tbody>
            {entries.data?.results.map((e) => (
              <tr key={e.id}>
                <td>
                  {e.recipient}
                  {e.recipient_count > 1 ? ` (+${e.recipient_count - 1})` : ""}
                </td>
                <td>
                  {e.subject}
                  <br />
                  <small>{formatDateTime(e.created_at)}</small>
                </td>
                <td>
                  {t(`outbox.${e.state}`)}
                  {e.result_code === "smtp_temporary_rejection"
                    ? ` · ${t("Tymczasowe odrzucenie SMTP")}`
                    : e.result_code === "smtp_permanent_rejection"
                      ? ` · ${t("Trwałe odrzucenie SMTP")}`
                      : ""}
                </td>
                <td>
                  {e.reviewed ? (
                    t("Sprawdzono")
                  ) : e.state === "unknown" &&
                    ["owner", "admin"].includes(role) ? (
                    <button
                      className="text-button"
                      onClick={() => setReview(e)}
                    >
                      {t("Zapisz przegląd")}
                    </button>
                  ) : (
                    "—"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="member-actions">
        <button
          className="text-button"
          disabled={!offset}
          onClick={() => setOffset(Math.max(0, offset - 100))}
        >
          {t("Poprzednia strona")}
        </button>
        <button
          className="text-button"
          disabled={!entries.data || offset + 100 >= entries.data.count}
          onClick={() => setOffset(offset + 100)}
        >
          {t("Następna strona")}
        </button>
      </div>
      {review && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void acknowledge();
          }}
        >
          <p>
            {t(
              "Przegląd zachowuje nieznany wynik i nie wysyła wiadomości ponownie.",
            )}
          </p>
          <label>
            {t("Notatka z weryfikacji u dostawcy")}
            <textarea
              minLength={10}
              maxLength={1000}
              required
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </label>
          <button className="primary inline" disabled={busy}>
            {t("Potwierdź przegląd")}
          </button>
        </form>
      )}
    </details>
  );
}
