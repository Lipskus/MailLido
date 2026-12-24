import { useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api } from "./api";
import { Outbox } from "./operations";

type Thread = {
  id: string;
  subject: string;
  mailbox_id: string;
  state: string;
  unread: boolean;
  revision: number;
  updated_at: string;
  assignee_id: number | null;
};
type Message = {
  id: string;
  direction: string;
  purpose: string;
  sender: string;
  recipients: string[];
  text: string;
  html: string;
  automatic: boolean;
  received_at: string;
  attachment_warning: boolean;
  attachments: { id: string; name: string; size: number }[];
};
type Detail = {
  thread: Thread;
  messages: Message[];
  remote_policy: string;
  message_count: number;
  latest_inbound_sender: string;
};
export default function Conversations({ role }: { role: string }) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [state, setState] = useState("active");
  const [offset, setOffset] = useState(0);
  const [messageOffset, setMessageOffset] = useState(0);
  const [query, setQuery] = useState("");
  const [assigned, setAssigned] = useState("all");
  const [selected, setSelected] = useState(
    () =>
      new URLSearchParams(location.hash.split("?")[1] || "").get("thread") ||
      "",
  );
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [composing, setComposing] = useState(false);
  const [draft, setDraft] = useState({
    mailbox_id: "",
    purpose: "correspondence",
    recipient: "",
    subject: "",
    text: "",
    language: "pl",
  });
  const [replyThread, setReplyThread] = useState<Thread>();
  const [requestKey, setRequestKey] = useState(() => crypto.randomUUID());
  const threads = useQuery({
    queryKey: ["threads", state, offset, query, assigned],
    queryFn: () =>
      api<{ count: number; results: Thread[] }>(
        `/conversations/?${new URLSearchParams({ state, offset: String(offset), q: query, assigned })}`,
      ),
  });
  const detail = useQuery({
    queryKey: ["thread", selected, messageOffset],
    enabled: !!selected,
    queryFn: () =>
      api<Detail>(`/conversations/${selected}/?offset=${messageOffset}`),
  });
  const assignees = useQuery({
    queryKey: ["thread-assignees", detail.data?.thread.mailbox_id],
    enabled: !!detail.data?.thread.mailbox_id,
    queryFn: () =>
      api<{ id: number; username: string }[]>(
        `/mailboxes/${detail.data!.thread.mailbox_id}/assignees/`,
      ),
  });
  const recipientPreference = useQuery({
    queryKey: ["recipient-preference", draft.recipient],
    enabled: composing && draft.recipient.includes("@"),
    queryFn: () =>
      api<{
        results: {
          email: string;
          suppressed: boolean;
          outbound_blocked: boolean;
        }[];
      }>(`/contacts/?${new URLSearchParams({ q: draft.recipient })}`),
  });
  const preference = recipientPreference.data?.results.find(
    (contact) => contact.email === draft.recipient.trim().toLowerCase(),
  );
  const mailboxes = useQuery({
    queryKey: ["mailboxes"],
    queryFn: () => api<{ id: string; name: string }[]>("/mailboxes/"),
  });
  async function action(run: () => Promise<unknown>) {
    setBusy(true);
    setMessage("");
    try {
      await run();
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["threads"] }),
        queryClient.invalidateQueries({ queryKey: ["thread"] }),
      ]);
    } catch {
      setMessage(
        t(
          "Operacja nie powiodła się lub wątek został zmieniony. Odśwież widok.",
        ),
      );
    } finally {
      setBusy(false);
    }
  }
  async function change(values: Record<string, unknown>, remove = false) {
    if (!detail.data) return;
    await action(async () => {
      await api(`/conversations/${selected}/`, remove ? "DELETE" : "PATCH", {
        revision: detail.data!.thread.revision,
        ...values,
      });
      if (remove || values.state) setSelected("");
    });
  }
  function compose(reply = false) {
    const thread = reply ? detail.data?.thread : undefined;
    setReplyThread(thread);
    setRequestKey(crypto.randomUUID());
    setDraft({
      mailbox_id: thread?.mailbox_id || mailboxes.data?.[0]?.id || "",
      purpose: "correspondence",
      recipient: reply ? detail.data?.latest_inbound_sender || "" : "",
      subject: thread ? `Re: ${thread.subject}` : "",
      text: "",
      language: "pl",
    });
    setComposing(true);
  }
  async function send(event: FormEvent) {
    event.preventDefault();
    await action(async () => {
      await api("/correspondence/", "POST", {
        ...draft,
        request_key: requestKey,
        ...(replyThread
          ? { thread_id: replyThread.id, revision: replyThread.revision }
          : {}),
      });
      setComposing(false);
      setMessage(
        t(
          "Wiadomość w kolejce. Przyjęcie przez SMTP nie oznacza potwierdzonego doręczenia.",
        ),
      );
    });
  }
  return (
    <section>
      {message && <p role="status">{message}</p>}
      <div className="contact-tools">
        <label>
          {t("Szukaj rozmów")}
          <input
            maxLength={160}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOffset(0);
            }}
          />
        </label>
        <label>
          {t("Przypisanie")}
          <select
            value={assigned}
            disabled={busy || detail.isFetching}
            onChange={(e) => {
              setAssigned(e.target.value);
              setOffset(0);
            }}
          >
            <option value="all">{t("Wszystkie")}</option>
            <option value="me">{t("Przypisane do mnie")}</option>
            <option value="none">{t("Nieprzypisane")}</option>
          </select>
        </label>
        <label>
          {t("Widok rozmów")}
          <select
            value={state}
            disabled={busy || detail.isFetching}
            onChange={(e) => {
              setState(e.target.value);
              setOffset(0);
              setMessageOffset(0);
              setSelected("");
            }}
          >
            <option value="active">{t("Aktywne")}</option>
            <option value="archived">{t("Archiwum")}</option>
            <option value="trash">{t("Kosz")}</option>
          </select>
        </label>
        {role !== "viewer" && (
          <button className="primary inline" onClick={() => compose()}>
            {t("Nowa wiadomość")}
          </button>
        )}
        <button
          className="text-button"
          onClick={() =>
            void action(async () => {
              await threads.refetch();
            })
          }
        >
          {t("Odśwież")}
        </button>
      </div>
      {composing && (
        <form className="panel security-panel" onSubmit={send}>
          <h2>{t(replyThread ? "Odpowiedź" : "Nowa wiadomość")}</h2>
          <label>
            {t("Cel wiadomości")}
            <select
              value={draft.purpose}
              onChange={(event) =>
                setDraft({ ...draft, purpose: event.target.value })
              }
            >
              <option value="correspondence">{t("Korespondencja")}</option>
              <option value="marketing">{t("Wiadomość marketingowa")}</option>
            </select>
          </label>
          <p>
            {t(
              draft.purpose === "marketing"
                ? "Wiadomość marketingowa wymaga aktywnej usługi rezygnacji i respektuje preferencje odbiorcy."
                : "Zwykły tekst, bez automatycznej rezygnacji i śledzenia.",
            )}
          </p>
          {preference?.outbound_blocked && (
            <p role="alert">
              {t("Wszystkie wiadomości wychodzące są zablokowane.")}
            </p>
          )}
          {preference?.suppressed && (
            <p role="status">
              {t(
                "Kontakt zrezygnował z marketingu. Wysyłaj wyłącznie właściwą korespondencję niereklamową.",
              )}
            </p>
          )}
          <div className="mailbox-grid">
            <label>
              {t("Skrzynka nadawcza")}
              <select
                required
                disabled={!!replyThread}
                value={draft.mailbox_id}
                onChange={(e) =>
                  setDraft({ ...draft, mailbox_id: e.target.value })
                }
              >
                <option value="">{t("Wybierz skrzynkę")}</option>
                {mailboxes.data?.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t("Odbiorca wiadomości")}
              <input
                type="email"
                required
                value={draft.recipient}
                onChange={(e) => {
                  setDraft({ ...draft, recipient: e.target.value });
                  setRequestKey(crypto.randomUUID());
                }}
              />
            </label>
          </div>
          <label>
            {t("Temat wiadomości")}
            <input
              required
              maxLength={200}
              value={draft.subject}
              onChange={(e) => {
                setDraft({ ...draft, subject: e.target.value });
                setRequestKey(crypto.randomUUID());
              }}
            />
          </label>
          <label>
            {t("Treść wiadomości")}
            <textarea
              required
              rows={8}
              value={draft.text}
              onChange={(e) => {
                setDraft({ ...draft, text: e.target.value });
                setRequestKey(crypto.randomUUID());
              }}
            />
          </label>
          <div className="member-actions">
            <button
              className="primary inline"
              disabled={busy || detail.isFetching}
            >
              {t("Wyślij wiadomość")}
            </button>
            <button
              type="button"
              className="text-button"
              onClick={() => setComposing(false)}
            >
              {t("Zamknij formularz")}
            </button>
          </div>
        </form>
      )}
      <p className="security-panel">
        {t(
          "Archiwum i kosz dotyczą MailLido. Wiadomości na serwerze pocztowym pozostają bez zmian.",
        )}
      </p>
      {threads.isError && <p role="alert">{t("Nie można pobrać rozmów.")}</p>}
      <div className="inbox-grid">
        <div className="panel thread-list">
          <h2>{t("Wątki")}</h2>
          {threads.data?.results.length === 0 && (
            <p>{t("Brak rozmów w tym widoku.")}</p>
          )}
          {threads.data?.results.map((thread) => (
            <button
              className="thread-item"
              key={thread.id}
              aria-pressed={selected === thread.id}
              onClick={() => {
                setSelected(thread.id);
                setMessageOffset(0);
              }}
            >
              <strong>{thread.subject || t("Bez tematu")}</strong>
              <span>
                {new Date(thread.updated_at).toLocaleString()}
                {thread.unread ? ` · ${t("Nieprzeczytane")}` : ""}
              </span>
            </button>
          ))}
          <div className="member-actions">
            <button
              className="text-button"
              disabled={offset === 0}
              onClick={() => setOffset(Math.max(0, offset - 100))}
            >
              {t("Poprzednia strona")}
            </button>
            <span>{threads.data?.count ?? 0}</span>
            <button
              className="text-button"
              disabled={offset + 100 >= (threads.data?.count ?? 0)}
              onClick={() => setOffset(offset + 100)}
            >
              {t("Następna strona")}
            </button>
          </div>
        </div>
        <div className="panel thread-reader">
          {!selected && <p>{t("Wybierz rozmowę, aby zobaczyć wiadomości.")}</p>}
          {detail.isError && selected && (
            <p role="alert">{t("Nie można otworzyć rozmowy.")}</p>
          )}
          {detail.data && selected && (
            <>
              <h2>{detail.data.thread.subject}</h2>
              <label>
                {t("Osoba odpowiedzialna za rozmowę")}
                <select
                  disabled={busy || detail.isFetching || role === "viewer"}
                  value={detail.data.thread.assignee_id ?? ""}
                  onChange={(event) =>
                    void change({
                      assignee_id: event.target.value
                        ? Number(event.target.value)
                        : null,
                    })
                  }
                >
                  <option value="">{t("Nieprzypisane")}</option>
                  {assignees.data?.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.username}
                    </option>
                  ))}
                </select>
              </label>
              <div className="member-actions">
                <button
                  className="text-button"
                  disabled={messageOffset + 200 >= detail.data.message_count}
                  onClick={() => setMessageOffset(messageOffset + 200)}
                >
                  {t("Starsze wiadomości")}
                </button>
                <button
                  className="text-button"
                  disabled={messageOffset === 0}
                  onClick={() =>
                    setMessageOffset(Math.max(0, messageOffset - 200))
                  }
                >
                  {t("Nowsze wiadomości")}
                </button>
              </div>
              {role !== "viewer" && (
                <div className="member-actions">
                  <a className="text-button" href={`#sales?thread=${selected}`}>
                    {t("Utwórz szansę sprzedaży")}
                  </a>
                  <button
                    className="text-button"
                    disabled={busy || detail.isFetching || state !== "active"}
                    onClick={() => compose(true)}
                  >
                    {t("Odpowiedz")}
                  </button>
                  <button
                    className="text-button"
                    disabled={busy || detail.isFetching}
                    onClick={() =>
                      void change({ unread: !detail.data!.thread.unread })
                    }
                  >
                    {t(
                      detail.data.thread.unread
                        ? "Oznacz jako przeczytane"
                        : "Oznacz jako nieprzeczytane",
                    )}
                  </button>
                  {state === "active" ? (
                    <button
                      className="text-button"
                      disabled={busy || detail.isFetching}
                      onClick={() => void change({ state: "archived" })}
                    >
                      {t("Archiwizuj")}
                    </button>
                  ) : (
                    <button
                      className="text-button"
                      disabled={busy || detail.isFetching}
                      onClick={() => void change({ state: "active" })}
                    >
                      {t("Przywróć")}
                    </button>
                  )}
                  {state !== "trash" ? (
                    <button
                      className="text-button"
                      disabled={busy || detail.isFetching}
                      onClick={() => void change({ state: "trash" })}
                    >
                      {t("Do kosza")}
                    </button>
                  ) : (
                    (role === "owner" || role === "admin") && (
                      <button
                        className="text-button"
                        disabled={busy || detail.isFetching}
                        onClick={() => {
                          if (confirm(t("Trwale usunąć rozmowę z MailLido?")))
                            void change({}, true);
                        }}
                      >
                        {t("Usuń trwale")}
                      </button>
                    )
                  )}
                </div>
              )}
              {detail.data.messages.map((item) => (
                <article key={item.id} className="message-preview">
                  {item.direction === "outbound" && (
                    <p>
                      {t(
                        item.purpose === "marketing"
                          ? "Wiadomość marketingowa"
                          : item.purpose === "correspondence"
                            ? "Korespondencja"
                            : "Cel nieokreślony",
                      )}
                    </p>
                  )}
                  <strong>{item.sender}</strong>
                  {(role === "owner" || role === "admin") && (
                    <button
                      className="text-button"
                      disabled={busy || detail.isFetching}
                      onClick={() => {
                        if (confirm(t("Usunąć tę wiadomość z MailLido?")))
                          void action(() =>
                            api(`/messages/${item.id}/`, "DELETE", {
                              revision: detail.data!.thread.revision,
                            }),
                          );
                      }}
                    >
                      {t("Usuń wiadomość")}
                    </button>
                  )}
                  <p>
                    <time dateTime={item.received_at}>
                      {new Date(item.received_at).toLocaleString()}
                    </time>{" "}
                    · {t(item.direction === "inbound" ? "Odebrana" : "Wysłana")}
                    {item.automatic ? ` · ${t("Odpowiedź automatyczna")}` : ""}
                  </p>
                  {item.text ? (
                    <pre>{item.text}</pre>
                  ) : (
                    <iframe
                      title={`${t("Podgląd HTML")} ${item.id}`}
                      sandbox=""
                      referrerPolicy="no-referrer"
                      srcDoc={`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'"><style>body{font-family:system-ui;overflow-wrap:anywhere}</style>${item.html}`}
                    />
                  )}
                  {item.attachment_warning && (
                    <p>
                      {t(
                        "Część załączników pominięto z powodu limitów lub nieobsługiwanego formatu.",
                      )}
                    </p>
                  )}
                  <ul>
                    {item.attachments.map((a) => (
                      <li key={a.id}>
                        <a
                          className="text-button"
                          href={`/api/v1/attachments/${a.id}/`}
                        >
                          {a.name} · {Math.ceil(a.size / 1024)} KB
                        </a>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </>
          )}
        </div>
      </div>
      <Outbox role={role} />
    </section>
  );
}
