import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api } from "./api";

export function RecipientService() {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const state = useQuery({
    queryKey: ["recipient-service"],
    queryFn: () =>
      api<{
        configured: boolean;
        initialized: boolean;
        paused: boolean;
        tracking_enabled: boolean;
      }>("/recipient-service/"),
  });
  async function check(action: string) {
    setBusy(true);
    setMessage("");
    try {
      const result = await api<{ ready: boolean }>(
        `/recipient-service/${action}/`,
        "POST",
      );
      setMessage(
        t(
          result.ready
            ? "Usługa rezygnacji odpowiada i jest gotowa."
            : "Usługa odpowiada, ale wymaga inicjalizacji lub uzgodnienia danych.",
        ),
      );
      await state.refetch();
    } catch {
      setMessage(
        t("Usługa niedostępna lub wymaga sprawdzenia konfiguracji i danych."),
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="panel security-panel">
      <h2>{t("Publiczna usługa rezygnacji")}</h2>
      <p>
        {t(
          "Marketing wymaga działającej usługi rezygnacji. Zwykła korespondencja działa niezależnie.",
        )}
      </p>
      {state.isError && (
        <p role="alert">{t("Nie można pobrać stanu usługi.")}</p>
      )}
      {state.data && (
        <>
          <p>
            {t(
              !state.data.configured
                ? "Wymagana konfiguracja adresów i certyfikatów przez administratora."
                : !state.data.initialized
                  ? "Oczekuje na pierwszą inicjalizację."
                  : state.data.paused
                    ? "Synchronizacja wstrzymana — wymagana weryfikacja."
                    : "Synchronizacja włączona. Test sprawdzi bieżące połączenie.",
            )}
          </p>
          <p>{t("Śledzenie otwarć i kliknięć: wyłączone.")}</p>
          <div className="member-actions">
            <button
              className="text-button"
              disabled={busy || !state.data.configured}
              onClick={() => void check("test")}
            >
              {t("Testuj usługę rezygnacji")}
            </button>
            {!state.data.initialized && (
              <button
                className="text-button"
                disabled={busy || !state.data.configured}
                onClick={() => void check("initialize")}
              >
                {t("Zainicjalizuj pustą usługę")}
              </button>
            )}
          </div>
        </>
      )}
      {message && <p role="status">{message}</p>}
    </section>
  );
}
