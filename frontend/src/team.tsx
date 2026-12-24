import { t, formatDateTime } from "./i18n";
import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "./api";
import { Button } from "./components/ui/button";

type Member = {
  id: number;
  username: string;
  role: string;
  active: boolean;
  can_export: boolean;
  mailbox_count: number;
  last_login: string | null;
};
type Invite = {
  id: number;
  email: string;
  role: string;
  expires_at: string;
  accepted_at: string | null;
  revoked: boolean;
};
export function Team({ role }: { role: string }) {
  const members = useQuery({
    queryKey: ["team"],
    queryFn: () => api<Member[]>("/team/"),
  });
  const invites = useQuery({
    queryKey: ["invitations"],
    queryFn: () => api<Invite[]>("/team/invitations/"),
  });
  const [link, setLink] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function invite(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setBusy(true);
    setError("");
    try {
      const result = await api<{ token: string }>(
        "/team/invitations/",
        "POST",
        { email: data.get("email"), role: data.get("role") },
      );
      setLink(`${location.origin}/#invite/${result.token}`);
      form.reset();
      await invites.refetch();
    } catch {
      setError(
        t(
          "Nie można utworzyć zaproszenia. Potwierdź tożsamość w sekcji bezpieczeństwa.",
        ),
      );
    } finally {
      setBusy(false);
    }
  }
  async function change(id: number, data: unknown) {
    setError("");
    try {
      await api(`/team/${id}/`, "PATCH", data);
      await members.refetch();
    } catch {
      setError(
        t("Zmiana niedozwolona lub wymagane ponowne potwierdzenie tożsamości."),
      );
    }
  }
  return (
    <section className="team-desk">
      <div className="panel">
        <h2>{t("Zespół")}</h2>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        {members.isError ? (
          <p>{t("Nie można pobrać zespołu.")}</p>
        ) : (
          <ul className="session-list team-directory">
            {members.data?.map((m) => (
              <li key={m.id}>
                <span>
                  <strong>{m.username}</strong> ·{" "}
                  {t(
                    (
                      {
                        owner: "Właściciel",
                        admin: "Administrator",
                        member: "Członek",
                        viewer: "Obserwator",
                      } as Record<string, string>
                    )[m.role] || m.role,
                  )}{" "}
                  · {m.active ? t("Aktywny") : t("Nieaktywny")}
                </span>
                <span className="stage">
                  {t("Skrzynki")}: {m.mailbox_count}
                </span>
                <small>
                  {t("Ostatnie logowanie")}:{" "}
                  {m.last_login ? formatDateTime(m.last_login) : "—"}
                </small>
                {m.role !== "owner" &&
                  (role === "owner" || m.role !== "admin") && (
                    <div className="member-actions">
                      <select
                        aria-label={`${t("Rola")}: ${m.username}`}
                        value={m.role}
                        onChange={(e) =>
                          void change(m.id, { role: e.target.value })
                        }
                      >
                        <option value="member">{t("Członek")}</option>
                        <option value="viewer">{t("Obserwator")}</option>
                        {role === "owner" && (
                          <option value="admin">{t("Administrator")}</option>
                        )}
                      </select>
                      {m.role === "member" && (
                        <label className="checkbox">
                          <input
                            type="checkbox"
                            checked={m.can_export}
                            onChange={(e) =>
                              void change(m.id, {
                                can_export: e.target.checked,
                              })
                            }
                          />
                          {t("Pozwól eksportować dane")}
                        </label>
                      )}
                      <Button
                        variant="outline"
                        onClick={() => void change(m.id, { active: !m.active })}
                      >
                        {m.active ? t("Dezaktywuj") : t("Aktywuj")}
                      </Button>
                      {role === "owner" && m.active && (
                        <Button
                          variant="outline"
                          onClick={async () => {
                            if (
                              !confirm(
                                `${t("Przekazać własność użytkownikowi")} ${m.username}? ${t("Odbiorca otrzyma pełne uprawnienia właściciela.")}`,
                              )
                            )
                              return;
                            try {
                              await api("/team/transfer/", "POST", {
                                member_id: m.id,
                              });
                              location.reload();
                            } catch {
                              setError(
                                t(
                                  "Nie można przekazać własności. Sprawdź aktywność odbiorcy i potwierdź swoją tożsamość.",
                                ),
                              );
                            }
                          }}
                        >
                          {t("Przekaż własność")}
                        </Button>
                      )}
                    </div>
                  )}
              </li>
            ))}
          </ul>
        )}
        {invites.isError && (
          <p role="alert">
            {t(
              "Lista zaproszeń jest niedostępna. Potwierdź tożsamość w sekcji bezpieczeństwa i spróbuj ponownie.",
            )}
          </p>
        )}
      </div>
      <div className="panel">
        <h2>{t("Zaproś osobę")}</h2>
        <p>
          {t(
            "Link jest ważny 48 godzin. Przekaż go odbiorcy bezpiecznym kanałem. MailLido nie wysyła jeszcze zaproszeń e-mailem.",
          )}
        </p>
        <form className="workspace-form" onSubmit={invite}>
          <label>
            {t("E-mail zapraszanej osoby")}
            <input type="email" name="email" required />
          </label>
          <label>
            {t("Rola")}
            <select name="role">
              <option value="member">{t("Członek")}</option>
              <option value="viewer">{t("Obserwator")}</option>
              {role === "owner" && (
                <option value="admin">{t("Administrator")}</option>
              )}
            </select>
          </label>
          <Button disabled={busy}>{t("Utwórz zaproszenie")}</Button>
        </form>
        {link && (
          <label className="invite-link">
            {t("Link zaproszenia — widoczny tylko teraz")}
            <input readOnly value={link} />
            <Button variant="outline" onClick={() => setLink("")}>
              {t("Ukryj link")}
            </Button>
          </label>
        )}
        <ul className="session-list">
          {invites.data?.map((inv) => (
            <li key={inv.id}>
              <span>
                {inv.email} ·{" "}
                {inv.accepted_at
                  ? t("Przyjęte")
                  : inv.revoked
                    ? t("Odwołane")
                    : new Date(inv.expires_at) < new Date()
                      ? t("Wygasłe")
                      : t("Oczekujące")}
              </span>
              {!inv.revoked && !inv.accepted_at && (
                <Button
                  variant="outline"
                  onClick={async () => {
                    try {
                      await api(`/team/invitations/${inv.id}/`, "DELETE");
                      await invites.refetch();
                    } catch {
                      setError(t("Nie można odwołać zaproszenia."));
                    }
                  }}
                >
                  {t("Odwołaj zaproszenie")}
                </Button>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function AcceptInvitation({
  token,
  onDone,
}: {
  token: string;
  onDone: () => void;
}) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function accept(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setBusy(true);
    try {
      await api("/auth/invitations/accept/", "POST", {
        token,
        username: data.get("username"),
        password: data.get("password"),
      });
      location.hash = "today";
      onDone();
    } catch {
      setError(
        t(
          "Nie można przyjąć zaproszenia. Sprawdź ważność linku, nazwę i siłę hasła. Jeśli jesteś zalogowany, najpierw się wyloguj.",
        ),
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="login">
      <section className="login-card">
        <h1>{t("Dołącz do zespołu")}</h1>
        <p>{t("Utwórz konto na podstawie otrzymanego zaproszenia.")}</p>
        <form onSubmit={accept}>
          <label>
            {t("Nazwa użytkownika")}
            <input
              name="username"
              autoComplete="username"
              required
              maxLength={150}
            />
          </label>
          <label>
            {t("Nowe hasło")}
            <input
              type="password"
              name="password"
              autoComplete="new-password"
              required
              minLength={12}
            />
          </label>
          <Button disabled={busy}>{t("Przyjmij zaproszenie")}</Button>
          {error && <p role="alert">{error}</p>}
        </form>
      </section>
    </main>
  );
}
