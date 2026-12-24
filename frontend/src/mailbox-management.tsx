import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api } from "./api";

type Signature = { language: string; display_name: string; text: string };
type Grant = {
  member_id: number;
  username: string;
  role: string;
  access: string;
};
const languages = [
  "pl",
  "en",
  "de",
  "tr",
  "ru",
  "lt",
  "lv",
  "it",
  "fr",
  "es",
  "uk",
  "nl",
  "cs",
  "sk",
  "pt",
];

export function MailboxManagement({ id }: { id: string }) {
  const { t } = useTranslation();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [testKey, setTestKey] = useState(() => crypto.randomUUID());
  const [editing, setEditing] = useState<Signature[] | null>(null);
  const settings = useQuery({
    queryKey: ["mailbox-settings", id],
    queryFn: () =>
      api<{
        signatures: Signature[];
        email: string;
        draft_usage: { id: string; name: string; languages: string[] }[];
      }>(`/mailboxes/${id}/settings/`),
  });
  const grants = useQuery({
    queryKey: ["mailbox-grants", id],
    queryFn: () => api<Grant[]>(`/mailboxes/${id}/grants/`),
  });
  const [active, choose] = useState(0);
  const signatures = editing ?? settings.data?.signatures ?? [];
  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      await api(`/mailboxes/${id}/signatures/`, "PUT", signatures);
      await settings.refetch();
      setEditing(null);
      setMessage(
        t("Stopki zapisane. Gotowe wiadomości zachowują poprzednią treść."),
      );
    } catch {
      setMessage(t("Nie udało się zapisać ustawień skrzynki."));
    } finally {
      setBusy(false);
    }
  }
  async function change(member: Grant, access: string) {
    setBusy(true);
    setMessage("");
    try {
      await api(`/mailboxes/${id}/grants/`, "POST", {
        member_id: member.member_id,
        access,
      });
      await grants.refetch();
    } catch {
      setMessage(
        t(
          "Nie można zmienić dostępu. Potwierdź tożsamość i zachowaj administratora skrzynki.",
        ),
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="security-panel identities">
      {message && <p role="status">{message}</p>}
      {(settings.isError || grants.isError) && (
        <p role="alert">{t("Nie udało się pobrać ustawień skrzynki.")}</p>
      )}
      <h3>{t("Stopki językowe i nazwa nadawcy")}</h3>
      <p>
        {t(
          "Język wiadomości wybiera odpowiednią stopkę. Zwykła korespondencja pozostaje tekstowa.",
        )}
      </p>
      {!settings.isPending && !settings.isError && (
        <form onSubmit={save}>
          <div className="member-actions signature-nav">
            {signatures.map((s, i) => (
              <button
                type="button"
                className="text-button"
                aria-pressed={i === active}
                key={i}
                onClick={() => choose(i)}
              >
                {s.language.toUpperCase()} ·{" "}
                {s.display_name || settings.data?.email}
              </button>
            ))}
          </div>
          {signatures.map((signature, index) => (
            <fieldset
              key={index}
              className="signature"
              hidden={index !== active}
              disabled={busy}
            >
              <legend>
                {t("Stopka")} {index + 1}
              </legend>
              <label>
                {t("Język stopki")}
                <select
                  value={signature.language}
                  onChange={(event) =>
                    setEditing(
                      signatures.map((s, i) =>
                        i === index
                          ? { ...s, language: event.target.value }
                          : s,
                      ),
                    )
                  }
                >
                  {languages.map((language) => (
                    <option
                      key={language}
                      value={language}
                      disabled={signatures.some(
                        (s, i) => i !== index && s.language === language,
                      )}
                    >
                      {language.toUpperCase()}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {t("Nazwa nadawcy")}
                <input
                  maxLength={160}
                  value={signature.display_name}
                  onChange={(event) =>
                    setEditing(
                      signatures.map((s, i) =>
                        i === index
                          ? { ...s, display_name: event.target.value }
                          : s,
                      ),
                    )
                  }
                />
              </label>
              <label>
                {t("Treść stopki")}
                <textarea
                  rows={4}
                  maxLength={10000}
                  value={signature.text}
                  onChange={(event) =>
                    setEditing(
                      signatures.map((s, i) =>
                        i === index ? { ...s, text: event.target.value } : s,
                      ),
                    )
                  }
                />
              </label>
              <div className="copy-proof">
                <b>
                  {signature.display_name} · {signature.language.toUpperCase()}
                </b>
                <p>{signature.text}</p>
              </div>
              <button
                type="button"
                className="text-button"
                disabled={busy}
                onClick={() => {
                  choose(Math.max(index - 1, 0));
                  setEditing(signatures.filter((_, i) => i !== index));
                }}
              >
                {t("Usuń stopkę")}
              </button>
            </fieldset>
          ))}
          <div className="member-actions">
            <button
              type="button"
              className="text-button"
              disabled={busy || signatures.length >= languages.length}
              onClick={() => {
                choose(signatures.length);
                setEditing([
                  ...signatures,
                  {
                    language:
                      languages.find(
                        (l) => !signatures.some((s) => s.language === l),
                      ) ?? "en",
                    display_name: "",
                    text: "",
                  },
                ]);
              }}
            >
              {t("Dodaj stopkę językową")}
            </button>
            <button className="primary inline" disabled={busy}>
              {t("Zapisz stopki")}
            </button>
          </div>
        </form>
      )}
      {settings.data && (
        <section className="usage">
          <h3>{t("Szkice korzystające ze skrzynki")}</h3>
          <p>
            {t(
              "Zmiana stopki dotyczy nowych wiadomości. Przygotowane wiadomości zachowują zapisaną treść.",
            )}
          </p>
          {settings.data.draft_usage.map((d) => (
            <div key={d.id} className="result-line">
              <a
                href={
                  "#campaigns?campaign=" +
                  d.id +
                  "&q=" +
                  encodeURIComponent(d.name)
                }
              >
                {d.name} ↗
              </a>
              <span className="stage">
                {d.languages.join(" · ").toUpperCase()}
              </span>
            </div>
          ))}
          {!settings.data.draft_usage.length && <p>{t("Brak wpisów")}</p>}
        </section>
      )}
      <h3>{t("Wiadomość testowa")}</h3>
      <p>
        {t(
          "Test jest prawdziwą wiadomością. Wybierz własny adres skrzynki lub odbiorcę wskazanego przez operatora. Obowiązują testy połączeń, limity i wstrzymanie wysyłki.",
        )}
      </p>
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          const recipient = new FormData(event.currentTarget).get("recipient");
          if (!confirm(t("Dodać wiadomość testową do kolejki wysyłki?")))
            return;
          setBusy(true);
          setMessage("");
          try {
            await api(`/mailboxes/${id}/test-message/`, "POST", {
              request_key: testKey,
              recipient,
              language: "en",
            });
            setTestKey(crypto.randomUUID());
            setMessage(
              t(
                "Test w kolejce. Sprawdź dziennik wysyłki i odbiór wiadomości.",
              ),
            );
          } catch {
            setMessage(
              t(
                "Test zablokowany. Sprawdź oba połączenia, adres odbiorcy i potwierdź tożsamość.",
              ),
            );
          } finally {
            setBusy(false);
          }
        }}
      >
        <label>
          {t("Odbiorca testu")}
          <input
            type="email"
            required
            name="recipient"
            key={settings.data?.email}
            defaultValue={settings.data?.email}
          />
        </label>
        <button className="primary inline" disabled={busy}>
          {t("Wyślij wiadomość testową")}
        </button>
      </form>
      <h3>{t("Dostęp do skrzynki")}</h3>
      <p>
        {t("Dostęp do zespołu nie daje automatycznie dostępu do wiadomości.")}
      </p>
      <ul className="session-list">
        {grants.data?.map((member) => (
          <li key={member.member_id}>
            <span>
              {member.username} · {member.role}
            </span>
            <label>
              {t("Uprawnienia skrzynki")}
              <select
                aria-label={`${t("Uprawnienia skrzynki")} ${member.username}`}
                value={member.access}
                disabled={busy}
                onChange={(event) => void change(member, event.target.value)}
              >
                <option value="none">{t("Brak dostępu")}</option>
                <option value="read">{t("Odczyt")}</option>
                {member.role !== "viewer" && (
                  <option value="send">{t("Odczyt i wysyłanie")}</option>
                )}
              </select>
            </label>
          </li>
        ))}
      </ul>
    </section>
  );
}
