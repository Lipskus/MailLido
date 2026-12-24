import { Trash2 } from "lucide-react";
import { formatDateTime } from "./i18n";
import { useEffect, useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api } from "./api";
import { Outbox } from "./operations";

type Thread = {
  contact_id: string | null;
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
  to_recipients: string[];
  cc_recipients: string[];
  text: string;
  html: string;
  automatic: boolean;
  received_at: string;
  attachment_warning: boolean;
  attachments: { id: string; name: string; size: number }[];
};
type SavedDraft = {
  attachments: { id: string; name: string; size: number }[];
  extra_to: string[];
  cc: string[];
  bcc: string[];
  id: string;
  revision: number;
  mailbox_id: string;
  thread_id: string | null;
  thread_revision: number | null;
  recipient: string;
  subject: string;
  text: string;
  purpose: string;
  language: string;
};
type Detail = {
  thread: Thread;
  messages: Message[];
  remote_policy: string;
  message_count: number;
  attachment_count: number;
  latest_inbound_sender: string;
  latest_inbound_to: string[];
  latest_inbound_cc: string[];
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
  const [removal, askRemoval] = useState<{
    id: string;
    revision: number;
    message?: Message;
  }>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [composing, setComposing] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [savedDraft, setSavedDraft] = useState<SavedDraft>();
  const [draftOffset, setDraftOffset] = useState(0);
  const drafts = useQuery({
    queryKey: ["composer-drafts", draftOffset],
    queryFn: () =>
      api<{ count: number; results: SavedDraft[] }>(
        `/drafts/?offset=${draftOffset}`,
      ),
    enabled: role !== "viewer",
  });
  useEffect(() => {
    if (!composing || !dirty) return;
    const unload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    const navigate = (e: MouseEvent) => {
      const link = (e.target as Element).closest?.("a[href]");
      if (link && !confirm(t("Masz niezapisany szkic. Opuścić formularz?"))) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", unload);
    document.addEventListener("click", navigate, true);
    return () => {
      window.removeEventListener("beforeunload", unload);
      document.removeEventListener("click", navigate, true);
    };
  }, [composing, dirty, t]);
  const [draft, setDraft] = useState({
    mailbox_id: "",
    purpose: "correspondence",
    recipient: "",
    extra_to: "",
    cc: "",
    bcc: "",
    subject: "",
    text: "",
    language: "pl",
  });
  const [replyThread, setReplyThread] = useState<Thread>();
  const [requestKey, setRequestKey] = useState<string>(() =>
    crypto.randomUUID(),
  );
  const threads = useQuery({
    queryKey: ["threads", state, offset, query, assigned],
    queryFn: () =>
      api<{ count: number; results: Thread[] }>(
        `/conversations/?${new URLSearchParams({ state, offset: String(offset), q: query, assigned })}`,
      ),
  });
  const mailboxes = useQuery({
    queryKey: ["mailboxes"],
    queryFn: () =>
      api<{ id: string; name: string; email: string }[]>("/mailboxes/"),
  });
  const [composeContact, clearContact] = useState(() =>
    role === "viewer"
      ? null
      : new URLSearchParams(location.hash.split("?")[1]).get("compose"),
  );
  const person = useQuery({
    queryKey: ["compose-contact", composeContact],
    enabled: !!composeContact,
    queryFn: () =>
      api<{ email: string; language: string }>(
        "/contacts/" + encodeURIComponent(composeContact!) + "/",
      ),
  });
  useEffect(() => {
    const contact = person.data,
      boxes = mailboxes.data;
    if (!composeContact || !contact || !boxes || composing) return;
    setDraft((d) => ({
      ...d,
      recipient: contact.email,
      language: contact.language,
      mailbox_id: boxes[0]?.id ?? "",
    }));
    setComposing(true);
    clearContact(null);
  }, [person.data, composeContact, mailboxes.data, composing]);
  const [initialPreview, previewed] = useState(!composeContact);
  useEffect(() => {
    if (!initialPreview || !threads.data) return;
    previewed(false);
    if (
      !selected &&
      window.matchMedia("(min-width: 1024px)").matches &&
      threads.data.results.length
    )
      setSelected(threads.data.results[0].id);
  }, [threads.data, selected, initialPreview]);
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
  function compose(reply = false, all = false, forwarded?: Message) {
    clearContact(null);
    if (
      composing &&
      dirty &&
      !confirm(t("Masz niezapisany szkic. Opuścić formularz?"))
    )
      return;
    setSavedDraft(undefined);
    setDirty(false);
    const thread = reply ? detail.data?.thread : undefined;
    setReplyThread(thread);
    setRequestKey(crypto.randomUUID());
    const ownAddress = mailboxes.data
      ?.find((m) => m.id === detail.data?.thread.mailbox_id)
      ?.email.toLowerCase();
    const sender = detail.data?.latest_inbound_sender.toLowerCase();
    const seen = new Set([ownAddress, sender]);
    const unique = (addresses: string[]) =>
      addresses.filter((a) => {
        const address = a.toLowerCase();
        if (seen.has(address)) return false;
        seen.add(address);
        return true;
      });
    const extraTo = all ? unique(detail.data?.latest_inbound_to || []) : [];
    const cc = all ? unique(detail.data?.latest_inbound_cc || []) : [];
    setDraft({
      extra_to: extraTo.join(", "),
      cc: cc.join(", "),
      bcc: "",
      mailbox_id:
        (forwarded ? detail.data?.thread.mailbox_id : undefined) ||
        thread?.mailbox_id ||
        mailboxes.data?.[0]?.id ||
        "",
      purpose:
        forwarded?.purpose === "marketing" ? "marketing" : "correspondence",
      recipient: reply ? detail.data?.latest_inbound_sender || "" : "",
      subject: forwarded
        ? `Fwd: ${detail.data?.thread.subject || ""}`
        : thread
          ? `Re: ${thread.subject}`
          : "",
      text: forwarded
        ? `

--- ${t("Przekazana wiadomość")} ---
${forwarded.sender}
${forwarded.received_at}

${forwarded.text}`
        : "",
      language: "pl",
    });
    setComposing(true);
    if (forwarded) {
      setDirty(true);
      setMessage(
        t(
          "Przekazujesz wyłącznie tekst. Załączniki nie są dołączane automatycznie.",
        ),
      );
    }
  }
  function payload() {
    const addresses = (value: string) =>
      value
        .split(",")
        .map((a) => a.trim())
        .filter(Boolean);
    return {
      ...draft,
      extra_to: addresses(draft.extra_to),
      cc: addresses(draft.cc),
      bcc: addresses(draft.bcc),
    };
  }
  async function persistDraft() {
    const id = savedDraft?.id || requestKey;
    const result = await api<SavedDraft>(`/drafts/${id}/`, "PUT", {
      ...payload(),
      revision: savedDraft?.revision || 0,
      thread_id: replyThread?.id || null,
      thread_revision: replyThread?.revision || null,
    });
    setSavedDraft(result);
    setDirty(false);
    await queryClient.invalidateQueries({ queryKey: ["composer-drafts"] });
    return result;
  }
  async function changeFile(values: Record<string, unknown>) {
    await action(async () => {
      const saved = !savedDraft || dirty ? await persistDraft() : savedDraft;
      const result = await api<SavedDraft>(
        `/drafts/${saved.id}/files/`,
        "POST",
        { revision: saved.revision, ...values },
      );
      setSavedDraft(result);
      setDirty(false);
      await queryClient.invalidateQueries({ queryKey: ["composer-drafts"] });
    });
  }
  async function uploadFile(file?: File) {
    if (!file) return;
    if (!file.size || file.size > 5 * 1024 * 1024) {
      setMessage(t("Plik musi mieć od 1 bajta do 5 MiB."));
      return;
    }
    setBusy(true);
    try {
      const data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result).split(",")[1]);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      await changeFile({ name: file.name, data });
    } catch {
      setMessage(t("Operacja nie powiodła się lub wątek został zmieniony"));
    } finally {
      setBusy(false);
    }
  }
  async function openDraft(item: SavedDraft) {
    if (
      composing &&
      dirty &&
      !confirm(t("Masz niezapisany szkic. Opuścić formularz?"))
    )
      return;
    await action(async () => {
      const fresh = await api<SavedDraft>(`/drafts/${item.id}/`);
      let thread: Thread | undefined;
      if (fresh.thread_id) {
        const detail = await api<Detail>(`/conversations/${fresh.thread_id}/`);
        thread = { ...detail.thread, revision: fresh.thread_revision! };
      }
      setSavedDraft(fresh);
      setDraft({
        mailbox_id: fresh.mailbox_id,
        recipient: fresh.recipient,
        extra_to: fresh.extra_to.join(", "),
        cc: fresh.cc.join(", "),
        bcc: fresh.bcc.join(", "),
        subject: fresh.subject,
        text: fresh.text,
        purpose: fresh.purpose,
        language: fresh.language,
      });
      setReplyThread(thread);
      setRequestKey(fresh.id);
      setDirty(false);
      setComposing(true);
    });
  }
  async function send(event: FormEvent) {
    event.preventDefault();
    await action(async () => {
      const saved = savedDraft
        ? dirty
          ? await persistDraft()
          : savedDraft
        : undefined;
      await api("/correspondence/", "POST", {
        ...payload(),
        ...(saved
          ? { draft_id: saved.id, draft_revision: saved.revision }
          : {}),
        request_key: requestKey,
        ...(replyThread
          ? { thread_id: replyThread.id, revision: replyThread.revision }
          : {}),
      });
      setComposing(false);
      setDirty(false);
      setSavedDraft(undefined);
      await queryClient.invalidateQueries({ queryKey: ["composer-drafts"] });
      setMessage(
        t(
          "Wiadomość w kolejce. Przyjęcie przez SMTP nie oznacza potwierdzonego doręczenia.",
        ),
      );
    });
  }
  useEffect(() => {
    if (composing)
      document
        .querySelector(".composer-fields")
        ?.scrollIntoView({ block: "nearest" });
  }, [composing, replyThread]);
  const editor = composing && (
    <form
      className="panel security-panel"
      onSubmit={send}
      onChange={() => {
        setDirty(true);
        if (!savedDraft) setRequestKey(crypto.randomUUID());
      }}
    >
      <fieldset disabled={busy} className="composer-fields">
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
                if (!savedDraft) setRequestKey(crypto.randomUUID());
              }}
            />
          </label>
        </div>
        <details
          open={!replyThread || !!(draft.extra_to || draft.cc || draft.bcc)}
        >
          <summary>
            {t("Dodatkowi odbiorcy Do")} · {t("DW")} · {t("UDW")}
          </summary>{" "}
          <div className="mailbox-grid">
            <label>
              {t("Dodatkowi odbiorcy Do")}
              <input
                type="email"
                multiple
                value={draft.extra_to}
                onChange={(e) =>
                  setDraft({ ...draft, extra_to: e.target.value })
                }
              />
            </label>
            <label>
              {t("DW")}
              <input
                type="email"
                multiple
                value={draft.cc}
                onChange={(e) => setDraft({ ...draft, cc: e.target.value })}
              />
            </label>
            <label>
              {t("UDW")}
              <input
                type="email"
                multiple
                value={draft.bcc}
                onChange={(e) => setDraft({ ...draft, bcc: e.target.value })}
              />
            </label>
          </div>
          <p>
            {t(
              "Oddziel adresy przecinkami. Maksymalnie 20 unikalnych odbiorców. Limit skrzynki liczy każdy adres, również UDW.",
            )}
          </p>
        </details>
        {draft.purpose === "marketing" &&
          (draft.extra_to || draft.cc || draft.bcc) && (
            <p role="alert">
              {t(
                "Marketing do wielu odbiorców wysyłaj jako kampanię z osobnymi preferencjami.",
              )}
            </p>
          )}
        <label>
          {t("Temat wiadomości")}
          <input
            required
            maxLength={200}
            value={draft.subject}
            onChange={(e) => {
              setDraft({ ...draft, subject: e.target.value });
              if (!savedDraft) setRequestKey(crypto.randomUUID());
            }}
          />
        </label>
        <label>
          {t("Treść wiadomości")}
          <textarea
            required
            rows={replyThread ? 4 : 8}
            value={draft.text}
            onChange={(e) => {
              setDraft({ ...draft, text: e.target.value });
              if (!savedDraft) setRequestKey(crypto.randomUUID());
            }}
          />
        </label>
        <label>
          {t("Dodaj załącznik")}
          <input
            type="file"
            onChange={(e) => {
              e.stopPropagation();
              const file = e.target.files?.[0];
              e.target.value = "";
              void uploadFile(file);
            }}
          />
        </label>
        <p>
          {t(
            "Do 20 plików, 5 MiB na plik i 7 MiB łącznie. Pliki nie są skanowane antywirusowo.",
          )}
        </p>
        <ul>
          {savedDraft?.attachments?.map((file) => (
            <li key={file.id}>
              <a href={`/api/v1/attachments/${file.id}/`}>
                {file.name} ({file.size} B)
              </a>{" "}
              <button
                type="button"
                className="text-button"
                onClick={() => void changeFile({ remove_id: file.id })}
              >
                {t("Usuń załącznik")}
              </button>
            </li>
          ))}
        </ul>
        {detail.data?.messages.some(
          (message) => message.attachments.length,
        ) && (
          <details>
            <summary>{t("Dodaj plik z otwartej rozmowy")}</summary>
            {detail.data.messages
              .flatMap((message) => message.attachments)
              .map((file) => (
                <button
                  key={file.id}
                  type="button"
                  className="text-button"
                  onClick={() => void changeFile({ source_id: file.id })}
                >
                  {file.name}
                </button>
              ))}
          </details>
        )}

        <div className="member-actions">
          <button
            type="button"
            className="text-button"
            disabled={busy || !draft.mailbox_id}
            onClick={() =>
              void action(async () => {
                await persistDraft();
                setMessage(t("Szkic wiadomości zapisany."));
              })
            }
          >
            {t("Zapisz szkic wiadomości")}
          </button>
          <button
            className="primary inline"
            disabled={busy || detail.isFetching}
          >
            {t("Wyślij wiadomość")}
          </button>
          <button
            type="button"
            className="text-button"
            onClick={() => {
              if (
                !dirty ||
                confirm(t("Masz niezapisany szkic. Opuścić formularz?"))
              ) {
                setComposing(false);
                setDirty(false);
              }
            }}
          >
            {t("Zamknij formularz")}
          </button>
        </div>
      </fieldset>
    </form>
  );
  return (
    <section className="inbox-page">
      {person.isError && <p role="alert">{t("Nie można pobrać kontaktu.")}</p>}
      {message && <p role="status">{message}</p>}
      {state === "trash" && (
        <p className="notice">
          {t("Usunięcie z MailLido nie usuwa wiadomości z serwera poczty.")}
        </p>
      )}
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
      {role !== "viewer" && (
        <details className="panel security-panel">
          <summary>
            {t("Moje szkice wiadomości")} ({drafts.data?.count ?? 0})
          </summary>
          <p>
            {t(
              "Szkice są prywatne dla autora i wymagają dostępu do skrzynki. Zapis nie wysyła wiadomości.",
            )}
          </p>
          {drafts.isError && (
            <p role="alert">{t("Nie można pobrać szkiców.")}</p>
          )}
          <ul className="session-list">
            {drafts.data?.results.map((item) => (
              <li key={item.id}>
                <button
                  className="text-button"
                  disabled={busy}
                  onClick={() => void openDraft(item)}
                >
                  {item.subject || t("Bez tematu")}
                </button>
                <button
                  className="text-button"
                  disabled={busy}
                  onClick={() => {
                    if (confirm(t("Usunąć ten szkic wiadomości?")))
                      void action(async () => {
                        await api(`/drafts/${item.id}/`, "DELETE", {
                          revision: item.revision,
                        });
                        if (savedDraft?.id === item.id) {
                          setSavedDraft(undefined);
                          setComposing(false);
                          setDirty(false);
                        }
                        await drafts.refetch();
                      });
                  }}
                >
                  {t("Usuń szkic")}
                </button>
              </li>
            ))}
          </ul>
          <div className="member-actions">
            <button
              className="text-button"
              disabled={!draftOffset}
              onClick={() => setDraftOffset(Math.max(0, draftOffset - 100))}
            >
              {t("Poprzednia strona")}
            </button>
            <button
              className="text-button"
              disabled={!drafts.data || draftOffset + 100 >= drafts.data.count}
              onClick={() => setDraftOffset(draftOffset + 100)}
            >
              {t("Następna strona")}
            </button>
          </div>
        </details>
      )}
      {(!replyThread || replyThread.id !== selected) && editor}
      <p className="security-panel">
        {t(
          "Archiwum i kosz dotyczą MailLido. Wiadomości na serwerze pocztowym pozostają bez zmian.",
        )}
      </p>
      {threads.isError && <p role="alert">{t("Nie można pobrać rozmów.")}</p>}
      <div className={`inbox-grid ${selected ? "has-selection" : ""}`}>
        <div className="panel thread-list">
          <h2>{t("Wątki")}</h2>
          {threads.data?.results.length === 0 && (
            <p>{t("Brak rozmów w tym widoku.")}</p>
          )}
          {threads.data?.results.map((thread) => (
            <button
              className="thread-item"
              data-unread={thread.unread}
              key={thread.id}
              aria-pressed={selected === thread.id}
              onClick={() => {
                setSelected(thread.id);
                setMessageOffset(0);
              }}
            >
              <strong>{thread.subject || t("Bez tematu")}</strong>
              <span>
                {formatDateTime(thread.updated_at)}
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
          {selected && (
            <button
              className="text-button inbox-back"
              onClick={() => setSelected("")}
            >
              {t("Wróć do listy rozmów")}
            </button>
          )}
          {!selected && <p>{t("Wybierz rozmowę, aby zobaczyć wiadomości.")}</p>}
          {detail.isError && selected && (
            <p role="alert">{t("Nie można otworzyć rozmowy.")}</p>
          )}
          {detail.data && selected && (
            <>
              <h2>{detail.data.thread.subject}</h2>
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
                  <button
                    className="text-button"
                    disabled={busy || detail.isFetching || state !== "active"}
                    onClick={() => compose(true)}
                  >
                    {t("Odpowiedz")}
                  </button>
                  <button
                    className="text-button"
                    disabled={
                      busy ||
                      detail.isFetching ||
                      state !== "active" ||
                      !detail.data.latest_inbound_sender ||
                      !mailboxes.data
                    }
                    onClick={() => compose(true, true)}
                  >
                    {t("Odpowiedz wszystkim")}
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
                        onClick={() =>
                          askRemoval({
                            id: selected,
                            revision: detail.data!.thread.revision,
                          })
                        }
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
                  <p>
                    {t("Do")}: {item.to_recipients.join(", ")}
                    {item.cc_recipients.length
                      ? ` · ${t("DW")}: ${item.cc_recipients.join(", ")}`
                      : ""}
                  </p>
                  {role !== "viewer" && (
                    <button
                      className="text-button"
                      disabled={busy || !item.text}
                      onClick={() => compose(false, false, item)}
                    >
                      {t("Przekaż tekst")}
                    </button>
                  )}
                  {(role === "owner" || role === "admin") && (
                    <button
                      className="text-button"
                      disabled={busy || detail.isFetching}
                      onClick={() =>
                        askRemoval({
                          id: selected,
                          revision: detail.data!.thread.revision,
                          message: item,
                        })
                      }
                    >
                      {t("Usuń wiadomość")}
                    </button>
                  )}
                  <p>
                    <time dateTime={item.received_at}>
                      {formatDateTime(item.received_at)}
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
          {replyThread?.id === selected && editor}
        </div>
        {selected && detail.data && (
          <aside className="inspector thread-context">
            <h2>{t("Kontakt")}</h2>
            <b>{detail.data.latest_inbound_sender || "—"}</b>
            {detail.data.thread.contact_id && (
              <a
                className="text-button"
                href={"#contacts?contact=" + detail.data.thread.contact_id}
              >
                {t("Karta kontaktu")} →
              </a>
            )}
            <dl>
              <dt>{t("Skrzynka")}</dt>
              <dd>
                {mailboxes.data?.find(
                  (b) => b.id === detail.data?.thread.mailbox_id,
                )?.name || "—"}
              </dd>
              <dt>{t("Wiadomości")}</dt>
              <dd>{detail.data.message_count}</dd>
            </dl>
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
            {role !== "viewer" && (
              <>
                {" "}
                <a className="text-button" href={`#sales?thread=${selected}`}>
                  {t("Utwórz szansę sprzedaży")}
                </a>
                <a className="text-button" href={`#today?thread=${selected}`}>
                  {t("Utwórz zadanie z rozmowy")}
                </a>
              </>
            )}
          </aside>
        )}
      </div>
      {removal && detail.data && (
        <dialog
          className="confirm-removal"
          aria-labelledby="remove-title"
          ref={(el) => {
            if (el && !el.open) el.showModal();
          }}
          onCancel={() => askRemoval(undefined)}
        >
          <h2 id="remove-title">
            <Trash2 size={24} aria-hidden="true" />
            {t(
              removal.message
                ? "Usunąć tę wiadomość z MailLido?"
                : "Trwale usunąć rozmowę z MailLido?",
            )}
          </h2>
          <p>{detail.data.thread.subject}</p>
          <p>
            {t("Wiadomości")}: {removal.message ? 1 : detail.data.message_count}{" "}
            · {t("Załączniki")}:{" "}
            {removal.message
              ? removal.message.attachments.length
              : detail.data.attachment_count}
          </p>
          <p>
            {t(
              "Usuwasz lokalną kopię wraz z załącznikami. Nie można tego cofnąć.",
            )}
          </p>
          <div className="member-actions">
            <button
              className="text-button"
              autoFocus
              onClick={() => askRemoval(undefined)}
            >
              {t("Anuluj")}
            </button>
            <button
              className="primary inline"
              disabled={
                busy ||
                selected !== removal.id ||
                removal.revision !== detail.data.thread.revision
              }
              onClick={() => {
                const item = removal.message;
                askRemoval(undefined);
                if (item)
                  void action(() =>
                    api(`/messages/${item.id}/`, "DELETE", {
                      revision: removal.revision,
                    }),
                  );
                else void change({}, true);
              }}
            >
              {t("Usuń trwale")}
            </button>
          </div>
        </dialog>
      )}
      <Outbox role={role} />
    </section>
  );
}
