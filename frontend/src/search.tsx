import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Search } from "lucide-react";
import { api } from "./api";
export default function GlobalSearch() {
  const { t } = useTranslation();
  const [value, setValue] = useState("");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setQuery(value.trim()), 250);
    return () => clearTimeout(timer);
  }, [value]);
  const results = useQuery({
    queryKey: ["global-search", query],
    enabled: query.length >= 2,
    queryFn: async () => {
      const encoded = encodeURIComponent(query);
      const [contacts, campaigns, threads] = await Promise.all([
        api<{ results: { id: string; name: string; email: string }[] }>(
          `/contacts/?q=${encoded}&limit=5`,
        ),
        api<{ results: { id: string; name: string }[] }>(
          `/campaigns/?q=${encoded}`,
        ),
        api<{ results: { id: string; subject: string }[] }>(
          `/conversations/?q=${encoded}`,
        ),
      ]);
      return [
        ...contacts.results.map((c) => ({
          id: c.id,
          label: c.name || c.email,
          kind: "Kontakty",
          href: `#contacts?contact=${c.id}`,
        })),
        ...campaigns.results
          .slice(0, 5)
          .map((c) => ({
            id: c.id,
            label: c.name,
            kind: "Kampanie",
            href: `#campaigns?q=${encodeURIComponent(c.name)}`,
          })),
        ...threads.results
          .slice(0, 5)
          .map((c) => ({
            id: c.id,
            label: c.subject,
            kind: "Rozmowy",
            href: `#conversations?thread=${c.id}`,
          })),
      ];
    },
  });
  return (
    <div
      className="global-search"
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <Search size={18} aria-hidden="true" />
      <input
        type="search"
        aria-label={t("Szukaj w MailLido")}
        placeholder={t("Szukaj kontaktów, kampanii i rozmów…")}
        value={value}
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          setValue(e.target.value);
          setOpen(true);
        }}
      />
      {open && query.length >= 2 && (
        <div className="search-results" aria-label={t("Wyniki wyszukiwania")}>
          {results.isPending && <p role="status">{t("Ładowanie…")}</p>}
          {results.isError && (
            <p role="alert">{t("Nie można pobrać wyników wyszukiwania.")}</p>
          )}
          {results.data?.length === 0 && (
            <p>{t("Brak wyników wyszukiwania")}</p>
          )}
          {results.data?.map((item) => (
            <a
              key={`${item.kind}-${item.id}`}
              href={item.href}
              onClick={() => setOpen(false)}
            >
              <small>{t(item.kind)}</small>
              <strong>{item.label || t("Bez tematu")}</strong>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
