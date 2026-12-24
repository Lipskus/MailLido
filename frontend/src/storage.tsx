import { formatDateTime } from "./i18n";
import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api } from "./api";
type Policy = {
  trash_days: number;
  attachment_limit_mb: number;
  attachment_bytes: number;
  threads_eligible: number;
  contacts_eligible: number;
  automatic_cleanup: boolean;
};
type Health = {
  heartbeats: {
    component: string;
    status: string;
    checked_at: string | null;
  }[];
  mailbox_sync: {
    mailbox_id: string;
    folder: string;
    status: string;
    checked_at: string | null;
  }[];
  uncertain_submissions: number;
};
export default function Storage({ role }: { role: string }) {
  const { t } = useTranslation();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const policy = useQuery({
    queryKey: ["storage-policy"],
    queryFn: () => api<Policy>("/system/storage/"),
  });
  const health = useQuery({
    queryKey: ["system-diagnostics"],
    queryFn: () => api<Health>("/system/diagnostics/"),
    refetchInterval: 30000,
  });
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setMessage("");
    try {
      await api("/system/storage/", "PUT", {
        trash_days: Number(data.get("days")),
        attachment_limit_mb: Number(data.get("quota")),
      });
      await policy.refetch();
      setMessage(t("Polityka zapisana. Żadne dane nie zostały usunięte."));
    } catch {
      setMessage(
        t(
          "Nie można zapisać polityki. Potwierdź tożsamość i sprawdź wartości.",
        ),
      );
    } finally {
      setBusy(false);
    }
  }
  async function cleanup() {
    if (
      !confirm(
        t(
          "Trwale usunąć kwalifikujące się rekordy z kosza? Dotyczy tylko dostępnych skrzynek i wspólnych kontaktów.",
        ),
      )
    )
      return;
    setBusy(true);
    setMessage("");
    try {
      const result = await api<{
        threads_deleted: number;
        contacts_deleted: number;
        blocked: number;
      }>("/system/storage/cleanup/", "POST", { confirm: true });
      setMessage(
        `${t("Usunięte rozmowy")}: ${result.threads_deleted}; ${t("Usunięte kontakty")}: ${result.contacts_deleted}; ${t("Zachowane powiązane rekordy")}: ${result.blocked}`,
      );
      await policy.refetch();
    } catch {
      setMessage(t("Nie można wykonać czyszczenia. Potwierdź tożsamość."));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="panel security-panel">
      <h2>{t("Przechowywanie i diagnostyka")}</h2>
      <p>
        {t(
          "Czyszczenie kosza zachowuje identyfikatory odbiorców, blokady wysyłki, rezygnacje i historię audytu. Nie jest pełnym usunięciem danych osobowych.",
        )}
      </p>
      {message && <p role="status">{message}</p>}
      {policy.isError && (
        <p role="alert">{t("Nie można pobrać polityki przechowywania.")}</p>
      )}
      {policy.data && (
        <>
          <p>
            {t("Załączniki w bazie")}:{" "}
            {(policy.data.attachment_bytes / 1024 / 1024).toFixed(1)} MB /{" "}
            {policy.data.attachment_limit_mb} MB
          </p>
          <p>
            {t(
              "Limit dotyczy nowych załączników. Treść wiadomości pozostaje dostępna, a pominięte pliki są oznaczone.",
            )}
          </p>
          {role === "owner" && (
            <form
              key={`${policy.data.trash_days}-${policy.data.attachment_limit_mb}`}
              onSubmit={save}
            >
              <label>
                {t("Minimalny czas w koszu (dni; 0 wyłącza czyszczenie)")}
                <input
                  type="number"
                  required
                  min={0}
                  max={3650}
                  name="days"
                  defaultValue={policy.data.trash_days}
                />
              </label>
              <label>
                {t("Limit załączników (MB)")}
                <input
                  type="number"
                  required
                  min={1}
                  max={1048576}
                  name="quota"
                  defaultValue={policy.data.attachment_limit_mb}
                />
              </label>
              <button className="primary inline" disabled={busy}>
                {t("Zapisz politykę")}
              </button>
            </form>
          )}
          <p>
            {t(
              "Czyszczenie uruchamiasz ręcznie. Minimum to 7 dni; aktywne rekordy, rezygnacje i historia audytu są zachowywane.",
            )}
          </p>
          <p>
            {t("Kandydaci do czyszczenia")}: {policy.data.threads_eligible}{" "}
            {t("rozmów")}, {policy.data.contacts_eligible} {t("kontaktów")}
          </p>
          <p>
            {t(
              "Jedna operacja obejmuje do 100 rozmów i 100 kontaktów. Powiązane rekordy mogą blokować usunięcie.",
            )}
          </p>
          <div className="member-actions">
            <button
              className="text-button"
              onClick={() => void policy.refetch()}
            >
              {t("Odśwież podgląd")}
            </button>
            <button
              className="text-button"
              disabled={
                busy ||
                !policy.data.trash_days ||
                !(policy.data.threads_eligible + policy.data.contacts_eligible)
              }
              onClick={() => void cleanup()}
            >
              {t("Wyczyść kwalifikujący się kosz")}
            </button>
          </div>
        </>
      )}
      <h3>{t("Procesy w tle")}</h3>
      <p>
        {t(
          "Ostatnie wykonanie zadania potwierdza pracę procesu, nie poprawność zewnętrznego dostawcy.",
        )}
      </p>
      {health.isError && (
        <p role="alert">{t("Nie można pobrać diagnostyki.")}</p>
      )}
      <ul className="session-list">
        {health.data?.heartbeats.map((item) => (
          <li key={item.component}>
            <span>
              {t(
                item.component === "dispatch"
                  ? "Kolejka wysyłek"
                  : item.component === "mailbox-sync"
                    ? "Planowanie synchronizacji skrzynek"
                    : "Synchronizacja rezygnacji",
              )}
            </span>
            <span>
              {t(
                item.status === "current"
                  ? "Aktualny sygnał"
                  : item.status === "stale"
                    ? "Opóźniony sygnał"
                    : "Brak sygnału",
              )}
              {item.checked_at && ` · ${formatDateTime(item.checked_at)}`}
            </span>
          </li>
        ))}
      </ul>
      <p>
        {t("Nierozstrzygnięte wysyłki")}:{" "}
        {health.data?.uncertain_submissions ?? "—"}
      </p>
    </section>
  );
}
