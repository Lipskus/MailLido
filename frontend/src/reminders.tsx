import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Bell } from "lucide-react";
import { api } from "./api";

export function Reminders() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const query = useQuery({
    queryKey: ["reminders"],
    queryFn: () =>
      api<{
        count: number;
        results: {
          id: number;
          task_id: string;
          title: string;
          due_at: string;
        }[];
      }>("/reminders/"),
    refetchInterval: 30000,
  });
  async function change(id: number, minutes: number) {
    setBusy(true);
    setError(false);
    try {
      await api(`/reminders/${id}/`, "POST", { snooze_minutes: minutes });
      await query.refetch();
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="reminder-anchor">
      <button
        className="icon-button"
        aria-label={`${t("Przypomnienia")}: ${query.data?.count ?? "—"}`}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <Bell size={19} />
        <span aria-live="polite">{query.data?.count || ""}</span>
      </button>
      {open && (
        <section
          className="panel reminder-panel"
          aria-label={t("Przypomnienia")}
        >
          <h2>{t("Przypomnienia")}</h2>
          <p>
            {t(
              "Zadania po terminie. Odświeżanie co 30 sekund przy otwartym panelu aplikacji.",
            )}
          </p>
          {(query.isError || error) && (
            <p role="alert">{t("Nie można pobrać lub zmienić przypomnień.")}</p>
          )}
          {query.data?.count === 0 && <p>{t("Brak nowych przypomnień.")}</p>}
          {query.data?.results.map((item) => (
            <article key={item.id}>
              <strong>{item.title}</strong>
              <p>{new Date(item.due_at).toLocaleString()}</p>
              <button
                disabled={busy}
                className="text-button"
                onClick={() => void change(item.id, 0)}
              >
                {t("Oznacz jako przeczytane")}
              </button>
              <button
                disabled={busy}
                className="text-button"
                onClick={() => void change(item.id, 60)}
              >
                {t("Przypomnij za godzinę")}
              </button>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
