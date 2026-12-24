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
        tracking_health: string;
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
          action === "public-test"
            ? "Publiczny adres HTTPS odpowiada z sieci CRM. Dostęp z Internetu wymaga osobnego sprawdzenia."
            : result.ready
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
          <p>
            {t(
              state.data.tracking_enabled
                ? "Tracking włączony w wybranych kampaniach."
                : "Śledzenie otwarć i kliknięć: wyłączone.",
            )}
          </p>
          <p>
            {t("Stan obserwacji trackingu")}:{" "}
            {t(
              state.data.tracking_health === "current"
                ? "Aktualne"
                : state.data.tracking_health === "stale_or_unavailable"
                  ? "Nieaktualne lub niedostępne"
                  : "Brak aktywnych obserwacji",
            )}
          </p>
          <div className="member-actions">
            <button
              className="text-button"
              disabled={busy || !state.data.configured}
              onClick={() => void check("public-test")}
            >
              {t("Testuj publiczny adres HTTPS")}
            </button>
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
