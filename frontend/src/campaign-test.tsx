import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api } from "./api";

export function CampaignTest({ id }: { id: string }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [recipient, setRecipient] = useState("");
  const [language, setLanguage] = useState("");
  const [step, setStep] = useState(0);
  const [key, setKey] = useState(() => crypto.randomUUID());
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const draft = useQuery({
    queryKey: ["campaign-test", id],
    enabled: open,
    queryFn: () =>
      api<{
        revision: number;
        variants: Record<string, unknown>;
        steps: { variants: Record<string, unknown> }[];
      }>(`/campaigns/${id}/draft/`),
  });
  const variants =
    step === 0 ? draft.data?.variants : draft.data?.steps[step - 1]?.variants;
  const languages = Object.keys(variants ?? {});
  const selectedLanguage = languages.includes(language)
    ? language
    : (languages[0] ?? "");
  return (
    <details
      className="security-panel"
      onToggle={(e) => setOpen(e.currentTarget.open)}
    >
      <summary>{t("Test zapisanej kampanii")}</summary>
      <p>
        {t(
          "Tylko adres tej skrzynki lub odbiorca testowy wskazany przez operatora. Powstanie osobna kampania [TEST], bez uruchamiania oryginalnej. Test zachowuje rezygnację i ustawienie trackingu oraz pojawia się w raportach.",
        )}
      </p>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (
            !draft.data ||
            !confirm(t("Zakolejkować tę wiadomość na wskazany adres testowy?"))
          )
            return;
          setBusy(true);
          setMessage("");
          try {
            await api(`/campaigns/${id}/test/`, "POST", {
              request_key: key,
              revision: draft.data.revision,
              recipient,
              language: selectedLanguage,
              step,
            });
            setMessage(
              t("Test zakolejkowany. Wynik sprawdzisz w kolejce wysyłki."),
            );
            setKey(crypto.randomUUID());
          } catch {
            setMessage(
              t(
                "Test zablokowany. Sprawdź adres testowy, uprawnienia, zapis kampanii i gotowość skrzynki.",
              ),
            );
          } finally {
            setBusy(false);
          }
        }}
      >
        <fieldset disabled={busy || !draft.data || draft.isFetching}>
          <label>
            {t("Adres odbiorcy testu kampanii")}
            <input
              type="email"
              required
              value={recipient}
              onChange={(e) => {
                setRecipient(e.target.value);
                setKey(crypto.randomUUID());
              }}
            />
          </label>
          <label>
            {t("Wariant języka testu")}
            <select
              aria-label={t("Wariant języka testu")}
              value={selectedLanguage}
              onChange={(e) => {
                setLanguage(e.target.value);
                setKey(crypto.randomUUID());
              }}
            >
              {languages.map((code) => (
                <option key={code}>{code}</option>
              ))}
            </select>
          </label>
          <label>
            {t("Krok sekwencji testu")}
            <select
              aria-label={t("Krok sekwencji testu")}
              value={step}
              onChange={(e) => {
                setStep(Number(e.target.value));
                setKey(crypto.randomUUID());
              }}
            >
              {Array.from(
                { length: (draft.data?.steps.length ?? 0) + 1 },
                (_, n) => (
                  <option key={n} value={n}>
                    {n + 1}
                  </option>
                ),
              )}
            </select>
          </label>
          <button className="text-button" disabled={!selectedLanguage}>
            {t("Wyślij test kampanii")}
          </button>
        </fieldset>
      </form>
      {draft.isError && <p role="alert">{t("Nie można pobrać kampanii.")}</p>}
      {message && <p role="status">{message}</p>}
    </details>
  );
}
