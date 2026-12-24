import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import pl from "./locales/pl.json";
import en from "./locales/en.json";
void i18n.use(initReactI18next).init({
  resources: { pl: { translation: pl }, en: { translation: en } },
  lng: localStorage.getItem("maillido-language") || "pl",
  fallbackLng: "pl",
  keySeparator: false,
  interpolation: { escapeValue: false },
  initAsync: false,
});
document.documentElement.lang = i18n.resolvedLanguage || "pl";
i18n.on("languageChanged", (language) => {
  document.documentElement.lang = language;
});
export const t = (key: string): string => String(i18n.t(key));
export default i18n;

export const formatDateTime = (value: string): string =>
  new Date(value).toLocaleString(
    i18n.resolvedLanguage === "en" ? "en-GB" : "pl-PL",
    { dateStyle: "medium", timeStyle: "short" },
  );
