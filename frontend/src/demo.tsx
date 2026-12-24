import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api } from "./api";
export function useDemo() {
  return useQuery({
    queryKey: ["demo"],
    queryFn: () =>
      api<{ active: boolean; available: boolean; empty: boolean }>(
        "/system/demo/",
      ),
  });
}
export function DemoLoader() {
  const { t } = useTranslation();
  const demo = useDemo();
  const client = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (!demo.data?.available || !demo.data.empty || demo.data.active)
    return null;
  return (
    <section className="demo-loader">
      <div>
        <h3>{t("Poznaj MailLido na przykładach")}</h3>
        <p>
          {t(
            "Dodaj fikcyjne kontakty, rozmowy, szkice kampanii i zadania. Wysyłka pozostanie wyłączona.",
          )}
        </p>
      </div>
      <button
        className="text-button"
        disabled={busy}
        onClick={async () => {
          if (!confirm(t("Dodać oznaczone dane demo do pustej przestrzeni?")))
            return;
          setBusy(true);
          setError("");
          try {
            await api("/system/demo/", "POST", { confirm: true });
            await client.invalidateQueries();
          } catch {
            setError(
              t(
                "Nie można dodać demo. Potwierdź tożsamość w ustawieniach bezpieczeństwa. Demo wymaga pustej instalacji testowej z wyłączoną wysyłką.",
              ),
            );
          } finally {
            setBusy(false);
          }
        }}
      >
        {t(busy ? "Ładowanie…" : "Dodaj dane demo")}
      </button>
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
