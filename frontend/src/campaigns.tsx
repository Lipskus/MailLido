import { EmptyState, Sections, RecordPage } from "./interface";
import { CampaignTest } from "./campaign-test";
import { useState, useRef, useEffect, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api } from "./api";
import { Outbox } from "./operations";
import { Composer } from "./composer";

type Variant = { subject: string; text: string; html?: string };
type Campaign = {
  id: string;
  name: string;
  purpose: string;
  state: string;
  audience_count: number;
  mailbox_name: string;
  languages: string[];
  creator: string;
  statuses: Record<string, number>;
};
type Preview = {
  step: number;
  delay_days: number;
  recipient: string;
  language: string;
  subject: string;
  text: string;
  html: string;
  unsubscribe_required: boolean;
  prepared?: boolean;
  state?: string;
  thread_id?: string | null;
  created_at?: string;
  attempt?: {
    state: string;
    started_at: string;
    finished_at: string | null;
  } | null;
  events?: { kind: string; at: string }[];
};
function validZone(zone: string) {
  try {
    new Intl.DateTimeFormat("en", { timeZone: zone });
    return true;
  } catch {
    return false;
  }
}
const codes = [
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
export default function Campaigns({ role }: { role: string }) {
  const { t } = useTranslation();
  const preferences = useQuery({
    queryKey: ["workspace-preferences"],
    queryFn: () => api<{ timezone: string }>("/workspace/"),
  });
  const [open, setOpen] = useState(
    role !== "viewer" &&
      new URLSearchParams(location.hash.split("?")[1]).get("new") === "1",
  );
  const [inspected, inspect] = useState(
    new URLSearchParams(location.hash.split("?")[1] || "").get("campaign") ||
      "",
  );
  const [wizardStep, setWizardStep] = useState(0);
  const [campaignOffset, setCampaignOffset] = useState(0);
  const [stateFilter, setStateFilter] = useState("");
  const [campaignSearch, setCampaignSearch] = useState(
    new URLSearchParams(location.hash.split("?")[1] || "").get("q") || "",
  );
  const [editing, setEditing] = useState<{
    id: string;
    revision: number;
  } | null>(null);
  const [segment, setSegment] = useState(() => {
    const id = new URLSearchParams(location.hash.split("?")[1]).get("segment");
    return id ? "rule:" + id : "";
  });
  const segments = useQuery({
    queryKey: ["segments"],
    enabled: open,
    queryFn: () =>
      api<{ id: string; name: string; manual: boolean }[]>(
        "/contacts/segments/",
      ),
  });
  const tags = useQuery({
    queryKey: ["contact-tags"],
    queryFn: () => api<{ tags: string[] }>("/contacts/tags/"),
    enabled: open,
  });
  const [audienceQuery, setAudienceQuery] = useState("");
  const [audienceOffset, setAudienceOffset] = useState(0);

  const [name, setName] = useState("");
  const [tracking, setTracking] = useState(false);
  const [purpose, setPurpose] = useState("correspondence");
  const [mailbox, setMailbox] = useState("");
  const [audience, setAudience] = useState<string[]>([]);
  const [languageMode, setLanguageMode] = useState("contact");
  const [language, setLanguage] = useState("pl");
  const [fixedLanguage, setFixedLanguage] = useState("pl");
  const [fallback, setFallback] = useState("");
  const [variants, setVariants] = useState<Record<string, Variant>>({
    pl: { subject: "", text: "" },
  });
  const [steps, setSteps] = useState<
    { key: string; delay_days: number; variants: Record<string, Variant> }[]
  >([]);
  const [limit, setLimit] = useState(20);
  const [zoneOverride, setZone] = useState<string>();
  const zone = zoneOverride ?? preferences.data?.timezone ?? "Europe/Warsaw";
  const [start, setStart] = useState(9);
  const [end, setEnd] = useState(17);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [preview, setPreview] = useState<Preview[]>([]);
  const [boxFilter, filterBox] = useState("");
  const [langFilter, filterLang] = useState("");
  const [creator, filterCreator] = useState("");
  function clearFilters() {
    setCampaignSearch("");
    setCampaignOffset(0);
    filterBox("");
    filterLang("");
    filterCreator("");
    setStateFilter("");
  }
  const campaigns = useQuery({
    refetchInterval: !open && inspected ? 30000 : false,
    queryKey: [
      "campaigns",
      campaignOffset,
      campaignSearch,
      stateFilter,
      boxFilter,
      langFilter,
      creator,
    ],
    queryFn: () =>
      api<{ count: number; results: Campaign[] }>(
        `/campaigns/?offset=${campaignOffset}&state=${stateFilter}&q=${encodeURIComponent(campaignSearch)}&${new URLSearchParams({ mailbox: boxFilter, language: langFilter, creator })}`,
      ),
  });
  const mailboxes = useQuery({
    queryKey: ["mailboxes"],
    queryFn: () =>
      api<{ id: string; name: string; active: boolean }[]>("/mailboxes/"),
  });
  const contacts = useQuery({
    queryKey: ["campaign-audience", audienceQuery, audienceOffset, segment],
    queryFn: () =>
      api<{
        results: {
          id: string;
          email: string;
          name: string;
          language: string;
          suppressed: boolean;
          outbound_blocked: boolean;
        }[];
        count: number;
      }>(
        `/contacts/?${new URLSearchParams({ q: audienceQuery, tag: segment.startsWith("tag:") ? segment.slice(4) : "", segment: segment.startsWith("rule:") ? segment.slice(5) : "", offset: String(audienceOffset) })}`,
      ),
  });
  const variant = variants[language] || { subject: "", text: "" };
  function updateVariant(value: Partial<Variant>) {
    setVariants((current) => ({
      ...current,
      [language]: {
        ...current[language],
        subject: current[language]?.subject || "",
        text: current[language]?.text || "",
        ...value,
      },
    }));
  }
  async function action(run: () => Promise<unknown>) {
    setBusy(true);
    setMessage("");
    try {
      await run();
      await campaigns.refetch();
    } catch {
      setMessage(
        t(
          "Operacja zablokowana. Sprawdź tłumaczenia, testy skrzynki i usługę rezygnacji.",
        ),
      );
    } finally {
      setBusy(false);
    }
  }
  const payload = {
    ...(editing ? { revision: editing.revision } : {}),
    name,
    purpose,
    tracking_enabled: purpose === "marketing" && tracking,
    mailbox_id: mailbox,
    contact_ids: audience,
    language_mode: languageMode,
    fixed_language: fixedLanguage,
    fallback_language: fallback,
    variants,
    steps: steps.map(({ delay_days, variants }) => ({
      delay_days,
      variants,
    })),
    timezone: zone,
    window_start: start,
    window_end: end,
    daily_limit: limit,
  };
  const serialized = JSON.stringify(payload);
  const [report, setReport] = useState<{
    eligible: number;
    excluded: number;
    blockers: string[];
    windows: string[];
    sample: {
      subject: string;
      text: string;
      language: string;
      email: string;
    } | null;
  }>();
  const [invalid, setInvalid] = useState(false);
  useEffect(() => {
    setReport(undefined);
    setInvalid(false);
    if (
      !open ||
      !mailbox ||
      !audience.length ||
      !name.trim() ||
      !variant.subject.trim() ||
      !variant.text.trim()
    )
      return;
    let stale = false;
    const timer = window.setTimeout(() => {
      api<NonNullable<typeof report>>(
        "/campaigns/review/",
        "POST",
        JSON.parse(serialized),
      )
        .then((result) => {
          if (!stale) setReport(result);
        })
        .catch(() => {
          if (!stale) setInvalid(true);
        });
    }, 350);
    return () => {
      stale = true;
      window.clearTimeout(timer);
    };
  }, [open, serialized, language]);
  const problems: Record<string, [string, number]> = {
    signing: ["Sprawdź certyfikat", 0],
    mailbox: ["Ponów testy SMTP i IMAP", 0],
    variants: ["Sprawdź wersje językowe i pola personalizacji", 1],
    public: ["Sprawdź usługę rezygnacji", 3],
    inactive: ["Nieaktywni odbiorcy", 0],
    audience: ["Brak dostępnych odbiorców", 0],
    paused: ["Wysyłka jest wstrzymana", 3],
  };
  async function save(event: FormEvent) {
    event.preventDefault();
    await action(async () => {
      await api(
        editing ? `/campaigns/${editing.id}/draft/` : "/campaigns/",
        editing ? "PUT" : "POST",
        payload,
      );
      if (!editing) clearFilters();
      setOpen(false);
      setEditing(null);
      setMessage(
        t("Szkic kampanii zapisany. Sprawdź podgląd przed przygotowaniem."),
      );
    });
  }
  async function edit(campaign: Campaign) {
    await action(async () => {
      const data = await api<{
        id: string;
        revision: number;
        name: string;
        purpose: string;
        tracking_enabled: boolean;
        mailbox_id: string;
        contact_ids: string[];
        language_mode: string;
        fixed_language: string;
        fallback_language: string;
        variants: Record<string, Variant>;
        steps: { delay_days: number; variants: Record<string, Variant> }[];
        timezone: string;
        window_start: number;
        window_end: number;
        daily_limit: number;
      }>(`/campaigns/${campaign.id}/draft/`);
      setWizardStep(0);
      setSegment("");
      setAudienceOffset(0);
      setAudienceQuery("");
      setEditing({ id: data.id, revision: data.revision });
      setName(data.name);
      setPurpose(data.purpose);
      setTracking(data.tracking_enabled);
      setMailbox(data.mailbox_id);
      setAudience(data.contact_ids);
      setLanguageMode(data.language_mode);
      setFixedLanguage(data.fixed_language);
      setFallback(data.fallback_language);
      setVariants(data.variants);
      setLanguage(Object.keys(data.variants)[0] ?? "en");
      setSteps(
        data.steps.map((step) => ({ ...step, key: crypto.randomUUID() })),
      );
      setZone(data.timezone);
      setStart(data.window_start);
      setEnd(data.window_end);
      setLimit(data.daily_limit);
      setOpen(true);
      setPreview([]);
    });
  }
  function newDraft() {
    setSegment("");
    setAudienceOffset(0);
    setAudienceQuery("");
    setWizardStep(0);
    setEditing(null);
    setName("");
    setPurpose("correspondence");
    setTracking(false);
    setMailbox("");
    setAudience([]);
    setLanguageMode("contact");
    setFixedLanguage("pl");
    setFallback("");
    setVariants({ pl: { subject: "", text: "" } });
    setLanguage("pl");
    setSteps([]);
    setLimit(20);
    setZone(preferences.data?.timezone || "Europe/Warsaw");
    setStart(9);
    setEnd(17);
    setOpen(true);
  }
  async function transition(campaign: Campaign, operation: string) {
    if (
      ["start", "resume"].includes(operation) &&
      !confirm(t("Uruchomić wysyłkę do wybranych odbiorców?"))
    )
      return;
    await action(() => api(`/campaigns/${campaign.id}/${operation}/`, "POST"));
  }
  const stateNames: Record<string, string> = {
    completed: "Zakończona",
    replied: "Zatrzymane po odpowiedzi",
    bounced: "Zatrzymane po zwrocie",
    blocked: "Zablokowane",
    draft: "Szkic",
    prepared: "Przygotowana",
    running: "Wysyłanie",
    paused: "Wstrzymana",
    cancelled: "Anulowana",
    queued: "W kolejce",
    accepted: "Przyjęte przez SMTP",
    rejected: "Odrzucone",
    unknown: "Wynik nieznany",
    failed: "Nieudane",
    suppressed: "Zablokowane preferencją",
    submitting: "Przekazywane do SMTP",
  };
  const current =
    campaigns.data?.results.find((c) => c.id === inspected) ??
    campaigns.data?.results[0];
  const snapshot = useQuery({
    queryKey: ["campaign-detail", current?.id, current?.state],
    enabled: !!current && !open,
    queryFn: () =>
      api<{
        revision: number;
        timezone: string;
        window_start: number;
        window_end: number;
        daily_limit: number;
        mailbox_id: string;
        variants: Record<string, Variant>;
        steps: { delay_days: number }[];
        tracking_enabled: boolean;
      }>(`/campaigns/${current!.id}/draft/`),
  });
  const [detailId, setDetail] = useState(inspected);
  const showPeople = !!detailId && detailId === current?.id;
  const opener = useRef<HTMLElement | null>(null);
  const [picked, pick] = useState("");
  const [filter, filterBy] = useState("");
  function closeDetail() {
    setDetail("");
    pick("");
    filterBy("");
  }

  const recipients = useQuery({
    queryKey: [
      "campaign-people",
      current?.id,
      current?.state,
      snapshot.data?.revision,
    ],
    refetchInterval: showPeople && current?.state === "running" ? 30000 : false,
    enabled: !!current && showPeople && !open,
    queryFn: () =>
      api<{ messages: Preview[] }>(`/campaigns/${current!.id}/preview/`),
  });
  const messages = recipients.data?.messages ?? [];
  const visible = messages.filter((m) =>
    m.recipient.toLowerCase().includes(filter.trim().toLowerCase()),
  );
  const messageKey = (m: Preview) => m.recipient + ":" + m.step;
  const chosen = visible.find((m) => messageKey(m) === picked) ?? visible[0];
  const box = mailboxes.data?.find((b) => b.id === mailbox);
  const checks: [string, boolean, number][] = [
    ["Nazwa kampanii", !!name.trim(), 0],
    ["Skrzynka", !!box?.active, 0],
    ["Wybrani odbiorcy", audience.length > 0, 0],
    [
      "Treść wiadomości",
      Object.values(variants).every(
        (v) => !!v.text.trim() && !!v.subject.trim(),
      ),
      1,
    ],
    [
      "Harmonogram",
      start < end &&
        start >= 0 &&
        end <= 24 &&
        !!zone.trim() &&
        limit > 0 &&
        limit <= 500 &&
        validZone(zone),
      2,
    ],
  ];
  return (
    <section className="campaign-page">
      {showPeople && current && !open && (
        <RecordPage opener={opener} title={current.name} onClose={closeDetail}>
          <div className="delivery-title">
            <div>
              <button className="text-button" onClick={closeDetail}>
                ← {t("Kampanie")}
              </button>
              <h1>
                {current.name}{" "}
                <span className="stage">
                  {t(stateNames[current.state] || current.state)}
                </span>
              </h1>
            </div>
            {role !== "viewer" && (
              <div className="member-actions">
                {current.state === "draft" && (
                  <button
                    className="text-button"
                    disabled={busy}
                    onClick={() => void edit(current)}
                  >
                    {t("Edytuj szkic")}
                  </button>
                )}
                {["running", "paused"].includes(current.state) && (
                  <button
                    className="text-button"
                    disabled={busy}
                    onClick={() =>
                      void transition(
                        current,
                        current.state === "running" ? "pause" : "resume",
                      )
                    }
                  >
                    {t(current.state === "running" ? "Wstrzymaj" : "Wznów")}
                  </button>
                )}
              </div>
            )}
          </div>
          {message && <p role="status">{message}</p>}
          <div className="delivery-stats panel">
            <div>
              {t("Odbiorcy")}
              <strong>{current.audience_count}</strong>
            </div>
            {["accepted", "queued", "rejected", "unknown"].map((key) => (
              <div key={key}>
                {t(stateNames[key])}
                <strong>
                  {current.state === "draft"
                    ? "—"
                    : (current.statuses[key] ?? 0)}
                </strong>
              </div>
            ))}
          </div>
          <div className="delivery-grid">
            <section className="panel">
              <div className="delivery-title">
                <h2>{t("Odbiorcy i kroki")}</h2>
                <input
                  type="search"
                  value={filter}
                  aria-label={t("Szukaj odbiorcy")}
                  placeholder={t("Szukaj odbiorcy")}
                  onChange={(e) => filterBy(e.target.value)}
                />
              </div>
              {recipients.isPending && <p role="status">{t("Ładowanie…")}</p>}
              {recipients.isError && (
                <p role="alert">
                  {t("Sprawdź wersje językowe i pola personalizacji")}
                </p>
              )}
              {recipients.isSuccess && !visible.length && (
                <p>{t("Brak wyników wyszukiwania")}</p>
              )}
              <div className="recipient-steps">
                {visible.map((m) => (
                  <button
                    key={messageKey(m)}
                    aria-pressed={chosen === m}
                    onClick={() => pick(messageKey(m))}
                  >
                    <strong>{m.recipient}</strong>
                    <span>{m.language.toUpperCase()}</span>
                    <span>
                      {t("Krok")} {m.step + 1}
                    </span>
                    <span className="stage">
                      {t(stateNames[m.state ?? "draft"] || m.state || "Szkic")}
                    </span>
                  </button>
                ))}
              </div>
            </section>
            <aside className="panel delivery-history">
              <h2>{t("Historia prób wysyłki")}</h2>
              {chosen &&
                [chosen].map((m) => (
                  <div key={messageKey(m)}>
                    <h3>{m.recipient}</h3>
                    {!m.prepared && <p>{t("Szkic")}</p>}
                    {m.prepared && (
                      <ul className="event-stream">
                        {m.created_at && (
                          <li>
                            {t("Przygotowana")} ·{" "}
                            {new Date(m.created_at).toLocaleString()}
                          </li>
                        )}
                        {m.attempt && (
                          <li>
                            {t(stateNames[m.attempt.state] || m.attempt.state)}{" "}
                            ·{" "}
                            {new Date(
                              m.attempt.finished_at ?? m.attempt.started_at,
                            ).toLocaleString()}
                          </li>
                        )}
                        {m.events?.map((e, i) => (
                          <li key={i}>
                            {t(
                              e.kind === "replied"
                                ? "Odpowiedź"
                                : e.kind === "bounced"
                                  ? "Zwrotka"
                                  : e.kind,
                            )}{" "}
                            · {new Date(e.at).toLocaleString()}
                          </li>
                        ))}
                      </ul>
                    )}
                    {m.thread_id && (
                      <a
                        className="text-button"
                        href={"#conversations?thread=" + m.thread_id}
                      >
                        {t("Rozmowy")} →
                      </a>
                    )}
                    <b>{m.subject}</b>
                    <p>{m.text}</p>
                  </div>
                ))}
            </aside>
          </div>
        </RecordPage>
      )}
      <Sections
        label="Stan kampanii"
        value={stateFilter}
        onChange={(value) => {
          setStateFilter(value);
          setCampaignOffset(0);
        }}
        items={[
          { id: "", label: "Wszystkie" },
          { id: "draft", label: "Szkice" },
          { id: "prepared", label: "Przygotowane" },
          { id: "running", label: "Wysyłanie" },
          { id: "paused", label: "Wstrzymane" },
          { id: "completed", label: "Zakończone" },
          { id: "cancelled", label: "Anulowane" },
        ]}
      />
      {message && <p role="status">{message}</p>}
      {role !== "viewer" && (
        <button
          className="primary inline"
          onClick={() => (open ? setOpen(false) : newDraft())}
        >
          {t(open ? "Zamknij formularz" : "Nowa kampania")}
        </button>
      )}
      {open && (
        <form
          className="panel security-panel campaign-editor"
          onSubmit={save}
          onInvalid={(e) => {
            const group = (e.target as HTMLElement).closest(".wizard-body");
            if (group) {
              const groups = Array.from(
                e.currentTarget.querySelectorAll(".wizard-body"),
              );
              setWizardStep(groups.indexOf(group));
            }
          }}
        >
          <h2>{t(editing ? "Edycja szkicu" : "Nowa kampania")}</h2>
          <nav className="wizard-nav" aria-label={t("Etapy kampanii")}>
            {[
              "Odbiorcy i język",
              "Treść wiadomości",
              "Harmonogram",
              "Podsumowanie",
            ].map((label, index) => (
              <button
                type="button"
                key={label}
                aria-current={wizardStep === index ? "step" : undefined}
                onClick={() => setWizardStep(index)}
              >
                <span>{index + 1}</span>
                {t(label)}
              </button>
            ))}
          </nav>
          <div className="wizard-split">
            <div>
              <div hidden={wizardStep !== 0} className="wizard-body">
                {" "}
                <div className="mailbox-grid">
                  <label>
                    {t("Nazwa kampanii")}
                    <input
                      required
                      maxLength={160}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </label>
                  <label>
                    {t("Skrzynka nadawcza")}
                    <select
                      required
                      value={mailbox}
                      onChange={(e) => setMailbox(e.target.value)}
                    >
                      <option value="">{t("Wybierz skrzynkę")}</option>
                      {mailboxes.data?.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name}
                          {item.active ? "" : ` — ${t("Wymaga sprawdzenia")}`}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    {t("Cel wiadomości")}
                    <select
                      aria-label={t("Cel wiadomości")}
                      value={purpose}
                      onChange={(e) => setPurpose(e.target.value)}
                    >
                      <option value="correspondence">
                        {t("Zwykła korespondencja — sam tekst")}
                      </option>
                      <option value="marketing">
                        {t("Marketing — z rezygnacją")}
                      </option>
                    </select>
                  </label>
                  {purpose === "marketing" && (
                    <label>
                      <input
                        type="checkbox"
                        checked={tracking}
                        onChange={(e) => setTracking(e.target.checked)}
                      />
                      {t("Śledź otwarcia i kliknięcia (opcjonalne)")}
                      <small>
                        {t(
                          "Wyniki przybliżone. Linki HTTPS wygasają po 90 dniach i wymagają JavaScript. Rezygnacja nie jest śledzona.",
                        )}
                      </small>
                    </label>
                  )}
                  <label>
                    {t("Dobór języka")}
                    <select
                      value={languageMode}
                      onChange={(e) => setLanguageMode(e.target.value)}
                    >
                      <option value="contact">{t("Według kontaktu")}</option>
                      <option value="fixed">{t("Jeden język kampanii")}</option>
                    </select>
                  </label>
                  {languageMode === "fixed" && (
                    <label>
                      {t("Język kampanii")}
                      <select
                        value={fixedLanguage}
                        onChange={(e) => setFixedLanguage(e.target.value)}
                      >
                        {codes.map((code) => (
                          <option key={code}>{code}</option>
                        ))}
                      </select>
                    </label>
                  )}
                  <label>
                    {t("Brakujące tłumaczenie")}
                    <select
                      value={fallback}
                      onChange={(e) => setFallback(e.target.value)}
                    >
                      <option value="">{t("Zablokuj przygotowanie")}</option>
                      {codes.map((code) => (
                        <option key={code}>{code}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <fieldset>
                  <legend>{t("Odbiorcy")}</legend>
                  <label>
                    {t("Grupy kontaktów")}
                    <select
                      value={segment}
                      onChange={(e) => {
                        setSegment(e.target.value);
                        setAudienceOffset(0);
                      }}
                    >
                      <option value="">{t("Wszystkie tagi")}</option>
                      {segments.data?.map((r) => (
                        <option key={r.id} value={"rule:" + r.id}>
                          {t(r.manual ? "Grupa ręczna" : "Segment")} · {r.name}
                        </option>
                      ))}
                      {tags.data?.tags.map((tag) => (
                        <option key={tag} value={"tag:" + tag}>
                          {tag}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    type="button"
                    className="text-button"
                    onClick={() =>
                      setAudience((old) =>
                        Array.from(
                          new Set([
                            ...old,
                            ...(contacts.data?.results ?? [])
                              .filter(
                                (c) =>
                                  !c.outbound_blocked &&
                                  !(purpose === "marketing" && c.suppressed),
                              )
                              .map((c) => c.id),
                          ]),
                        ).slice(0, 200),
                      )
                    }
                  >
                    {t("Zaznacz dostępnych na stronie")}
                  </button>
                  <p>
                    {t("Wybrani odbiorcy")}: {audience.length} / 200
                  </p>
                  <label>
                    {t("Szukaj odbiorców kampanii")}
                    <input
                      value={audienceQuery}
                      onChange={(event) => {
                        setAudienceQuery(event.target.value);
                        setAudienceOffset(0);
                      }}
                    />
                  </label>
                  <div className="member-actions">
                    <button
                      type="button"
                      className="text-button"
                      disabled={!audienceOffset}
                      onClick={() =>
                        setAudienceOffset(Math.max(0, audienceOffset - 100))
                      }
                    >
                      {t("Poprzednia strona")}
                    </button>
                    <button
                      type="button"
                      className="text-button"
                      disabled={
                        audienceOffset + 100 >= (contacts.data?.count ?? 0)
                      }
                      onClick={() => setAudienceOffset(audienceOffset + 100)}
                    >
                      {t("Następna strona")}
                    </button>
                  </div>
                  <div className="audience-list">
                    {contacts.data?.results.map((contact) => (
                      <label className="checkbox" key={contact.id}>
                        <input
                          type="checkbox"
                          checked={audience.includes(contact.id)}
                          disabled={
                            !audience.includes(contact.id) &&
                            audience.length >= 200
                          }
                          onChange={(e) =>
                            setAudience((old) =>
                              e.target.checked
                                ? [...old, contact.id]
                                : old.filter((id) => id !== contact.id),
                            )
                          }
                        />
                        {contact.name
                          ? `${contact.name} (${contact.email})`
                          : contact.email}{" "}
                        · {contact.language.toUpperCase()}
                        {contact.outbound_blocked
                          ? " · " + t("Cała wysyłka zablokowana")
                          : contact.suppressed && purpose === "marketing"
                            ? ` · ${t("Zrezygnował z wiadomości")}`
                            : ""}
                      </label>
                    ))}
                  </div>
                </fieldset>
              </div>
              <div hidden={wizardStep !== 1} className="wizard-body">
                {" "}
                <div className="member-actions">
                  {Object.keys(variants).map((code) => (
                    <button
                      type="button"
                      className="text-button"
                      aria-pressed={language === code}
                      key={code}
                      onClick={() => setLanguage(code)}
                    >
                      {code.toUpperCase()}
                    </button>
                  ))}
                  <label>
                    {t("Edytowany wariant")}
                    <select
                      value={language}
                      onChange={(e) => {
                        setLanguage(e.target.value);
                        setVariants((old) => ({
                          ...old,
                          [e.target.value]: old[e.target.value] || {
                            subject: "",
                            text: "",
                          },
                        }));
                      }}
                    >
                      {codes.map((code) => (
                        <option key={code}>{code}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <label>
                  {t("Temat wiadomości")}
                  <input
                    required
                    maxLength={200}
                    value={variant.subject}
                    onChange={(e) => updateVariant({ subject: e.target.value })}
                  />
                </label>
                <p>
                  {t("Personalizacja: {{name}}, {{company}}, {{email}}.", {
                    interpolation: { skipOnVariables: true },
                  })}
                </p>
                {purpose === "marketing" ? (
                  <Composer
                    key={language}
                    initial={variant.html || ""}
                    onChange={(text, html) => updateVariant({ text, html })}
                  />
                ) : (
                  <label>
                    {t("Treść wiadomości")}
                    <textarea
                      required
                      rows={8}
                      value={variant.text}
                      onChange={(e) =>
                        updateVariant({ text: e.target.value, html: "" })
                      }
                    />
                  </label>
                )}
                <fieldset>
                  <legend>{t("Kolejne wiadomości sekwencji")}</legend>
                  <p>
                    {t(
                      "Opóźnienie liczymy od przyjęcia poprzedniej wiadomości przez SMTP. Odpowiedź odbiorcy lub zwrotka zatrzymuje dalsze kroki.",
                    )}
                  </p>
                  {steps.map((step, index) => {
                    const current = step.variants[language] || {
                      subject: "",
                      text: "",
                    };
                    const change = (v: Partial<Variant>) =>
                      setSteps((old) =>
                        old.map((item) =>
                          item.key === step.key
                            ? {
                                ...item,
                                variants: {
                                  ...item.variants,
                                  [language]: { ...current, ...v },
                                },
                              }
                            : item,
                        ),
                      );
                    return (
                      <section className="message-preview" key={step.key}>
                        <h3>
                          {t("Krok")} {index + 2} · {language.toUpperCase()}
                        </h3>
                        <label>
                          {t("Opóźnienie w dniach")}
                          <input
                            type="number"
                            min="1"
                            max="30"
                            required
                            value={step.delay_days}
                            onChange={(e) =>
                              setSteps((old) =>
                                old.map((item) =>
                                  item.key === step.key
                                    ? {
                                        ...item,
                                        delay_days: Number(e.target.value),
                                      }
                                    : item,
                                ),
                              )
                            }
                          />
                        </label>
                        <label>
                          {t("Temat kolejnej wiadomości")}
                          <input
                            required
                            maxLength={200}
                            value={current.subject}
                            onChange={(e) =>
                              change({ subject: e.target.value })
                            }
                          />
                        </label>
                        {purpose === "marketing" ? (
                          <Composer
                            key={`${step.key}-${language}`}
                            initial={current.html || ""}
                            onChange={(text, html) => change({ text, html })}
                          />
                        ) : (
                          <label>
                            {t("Treść kolejnej wiadomości")}
                            <textarea
                              required
                              rows={5}
                              value={current.text}
                              onChange={(e) =>
                                change({ text: e.target.value, html: "" })
                              }
                            />
                          </label>
                        )}
                        <button
                          type="button"
                          className="text-button"
                          onClick={() =>
                            setSteps((old) =>
                              old.filter((item) => item.key !== step.key),
                            )
                          }
                        >
                          {t("Usuń krok")}
                        </button>
                      </section>
                    );
                  })}
                  <button
                    type="button"
                    className="text-button"
                    disabled={steps.length >= 5}
                    onClick={() =>
                      setSteps((old) => [
                        ...old,
                        {
                          key: crypto.randomUUID(),
                          delay_days: 3,
                          variants: { [language]: { subject: "", text: "" } },
                        },
                      ])
                    }
                  >
                    {t("Dodaj kolejny krok")}
                  </button>
                </fieldset>
              </div>
              <div hidden={wizardStep !== 2} className="wizard-body">
                {" "}
                <div className="mailbox-grid">
                  <label>
                    {t("Limit dzienny")}
                    <input
                      type="number"
                      min="1"
                      max="500"
                      value={limit}
                      onChange={(e) => setLimit(Number(e.target.value))}
                    />
                  </label>
                  <label>
                    {t("Strefa czasowa")}
                    <input
                      required
                      value={zone}
                      onChange={(e) => setZone(e.target.value)}
                    />
                  </label>
                  <label>
                    {t("Od godziny")}
                    <input
                      type="number"
                      min="0"
                      max="23"
                      value={start}
                      onChange={(e) => setStart(Number(e.target.value))}
                    />
                  </label>
                  <label>
                    {t("Do godziny")}
                    <input
                      type="number"
                      min="1"
                      max="24"
                      value={end}
                      onChange={(e) => setEnd(Number(e.target.value))}
                    />
                  </label>
                </div>
                {report && (
                  <div className="window-list">
                    <h3>{t("Okna wysyłki")}</h3>
                    <p>
                      {t(
                        "Czas lokalny kampanii. Limity i blokady mogą przesunąć wysyłkę.",
                      )}
                    </p>
                    {report.windows.map((v) => (
                      <div key={v} className="result-line">
                        <b>{v.slice(0, 10)}</b>
                        <span>
                          {v.slice(11, 16)} – {end}:00
                        </span>
                        <span>UTC{v.slice(-6)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>{" "}
              <div hidden={wizardStep !== 3} className="campaign-review">
                <h3>{t("Podsumowanie szkicu")}</h3>
                <dl>
                  <dt>{t("Nazwa kampanii")}</dt>
                  <dd>{name || "—"}</dd>
                  <dt>{t("Wybrani odbiorcy")}</dt>
                  <dd>{audience.length}</dd>
                  <dt>{t("Warianty językowe")}</dt>
                  <dd>{Object.keys(variants).join(", ").toUpperCase()}</dd>
                  <dt>{t("Limit dzienny")}</dt>
                  <dd>
                    {limit} · {zone} · {start}:00–{end}:00
                  </dd>
                </dl>
                <p className="notice">
                  {t(
                    "Zapisanie szkicu nie uruchamia wysyłki. Przed uruchomieniem sprawdź podgląd i gotowość skrzynki.",
                  )}
                </p>
              </div>
            </div>
            <aside className="inspector">
              <h3>{name || t("Nowa kampania")}</h3>
              <p>
                {box?.name || "—"} · {t("Wybrani odbiorcy")}: {audience.length}
              </p>
              {wizardStep === 1 && (
                <section className="copy-proof">
                  <b>
                    {language.toUpperCase()} ·{" "}
                    {variant.subject || t("Bez tematu")}
                  </b>
                  <p>{variant.text}</p>
                  {report?.sample && (
                    <div className="rendered-sample">
                      <small>
                        {report.sample.email} ·{" "}
                        {report.sample.language.toUpperCase()}
                      </small>
                      <h3>{report.sample.subject}</h3>
                      <p>{report.sample.text}</p>
                    </div>
                  )}
                </section>
              )}
              {wizardStep === 2 && (
                <p>
                  {zone} · {start}:00–{end}:00 · {limit}
                </p>
              )}
              {invalid && (
                <p role="alert">
                  {t("Nie można sprawdzić szkicu. Sprawdź pola i uprawnienia.")}
                </p>
              )}
              {report && (
                <div className="server-review">
                  <div className="result-line">
                    <b>{t("Dostępni odbiorcy")}</b>
                    <strong>{report.eligible}</strong>
                  </div>
                  <div className="result-line">
                    <b>{t("Wykluczenia")}</b>
                    <strong>{report.excluded}</strong>
                  </div>
                  {wizardStep === 3 &&
                    report.blockers.map((code) => {
                      const [label, index] = problems[code] ?? [code, 0];
                      const href =
                        code === "mailbox" || code === "signing"
                          ? "#mailboxes"
                          : code === "public" || code === "paused"
                            ? "#settings?section=public"
                            : "";
                      return href ? (
                        <a
                          key={code}
                          href={href}
                          target="_blank"
                          rel="noopener"
                          className="check-line"
                        >
                          {t(label)} ↗
                        </a>
                      ) : (
                        <button
                          key={code}
                          type="button"
                          className="check-line"
                          onClick={() => setWizardStep(index)}
                        >
                          {t(label)} →
                        </button>
                      );
                    })}
                </div>
              )}
              {checks.map(([label, ok, step]) => (
                <button
                  key={label}
                  type="button"
                  className="check-line"
                  onClick={() => setWizardStep(step)}
                >
                  <span>{t(label)}</span>
                  <b>{ok ? "✓" : t("Wymaga sprawdzenia")}</b>
                </button>
              ))}
              <a
                className="text-button"
                href="#mailboxes"
                target="_blank"
                rel="noopener"
              >
                {t("Konfiguruj skrzynki")}
              </a>
            </aside>
          </div>
          <div className="wizard-actions">
            <button
              type="button"
              className="text-button"
              disabled={wizardStep === 0}
              onClick={() => setWizardStep(wizardStep - 1)}
            >
              {t("Wstecz")}
            </button>
            {wizardStep < 3 && (
              <button
                type="button"
                className="primary inline"
                onClick={() => setWizardStep(wizardStep + 1)}
              >
                {t("Dalej")}
              </button>
            )}
          </div>
          <button
            className="primary inline"
            disabled={
              busy ||
              !audience.length ||
              !name.trim() ||
              !mailbox ||
              !variant.subject.trim() ||
              !variant.text.trim()
            }
          >
            {t("Zapisz szkic kampanii")}
          </button>
        </form>
      )}
      <div hidden={open} className="campaign-browser">
        {campaigns.isPending && <p role="status">{t("Ładowanie kampanii…")}</p>}
        {campaigns.isError && (
          <p role="alert">{t("Nie można pobrać kampanii.")}</p>
        )}
        <div className="campaign-filters">
          <label>
            {t("Szukaj kampanii")}
            <input
              type="search"
              value={campaignSearch}
              onChange={(e) => {
                setCampaignSearch(e.target.value);
                setCampaignOffset(0);
              }}
            />
          </label>
          <label>
            {t("Język")}
            <select
              aria-label={t("Filtr języka kampanii")}
              value={langFilter}
              onChange={(e) => {
                filterLang(e.target.value);
                setCampaignOffset(0);
              }}
            >
              <option value="">{t("Wszystkie")}</option>
              {[
                "pl",
                "en",
                "de",
                "fr",
                "it",
                "es",
                "tr",
                "ru",
                "lt",
                "lv",
                "uk",
                "nl",
                "cs",
                "sk",
                "pt",
              ].map((l) => (
                <option value={l} key={l}>
                  {l.toUpperCase()}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t("Skrzynka")}
            <select
              aria-label={t("Filtr skrzynki")}
              value={boxFilter}
              onChange={(e) => {
                filterBox(e.target.value);
                setCampaignOffset(0);
              }}
            >
              <option value="">{t("Wszystkie")}</option>
              {mailboxes.data?.map((m) => (
                <option value={m.id} key={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t("Autor kampanii")}
            <input
              type="search"
              value={creator}
              onChange={(e) => {
                filterCreator(e.target.value);
                setCampaignOffset(0);
              }}
            />
          </label>
          <button className="text-button" onClick={clearFilters}>
            {t("Wyczyść filtry")}
          </button>
        </div>
        {campaigns.data?.count === 0 && (
          <EmptyState
            title={
              campaignSearch ||
              creator ||
              boxFilter ||
              langFilter ||
              stateFilter
                ? "Brak wyników wyszukiwania"
                : "Nie masz jeszcze kampanii"
            }
            description="Podłącz skrzynkę, dodaj kontakty i przygotuj pierwszy szkic. Zapisanie szkicu nie uruchamia wysyłki."
          >
            <a className="text-button" href="#mailboxes">
              {t("Konfiguruj skrzynki")}
            </a>
          </EmptyState>
        )}
        <div className="campaign-directory">
          <div>
            <div className="campaign-head">
              <b>{t("Kampanie")}</b>
              <b>
                {t("Stan kampanii")} · {t("Odbiorcy")}
              </b>
              <b>{t("Język")}</b>
              <b>{t("Skrzynka")}</b>
              <b>{t("Autor kampanii")}</b>
              <b>{t("Działania")}</b>
            </div>
            {campaigns.data?.results.map((campaign) => (
              <article
                data-active={current?.id === campaign.id}
                className="panel security-panel campaign-row"
                key={campaign.id}
              >
                <h2>
                  <button
                    aria-pressed={current?.id === campaign.id}
                    onClick={() => {
                      inspect(campaign.id);
                      closeDetail();
                    }}
                  >
                    {campaign.name}
                  </button>
                </h2>
                {["owner", "admin"].includes(role) &&
                  campaign.state === "draft" && (
                    <CampaignTest id={campaign.id} />
                  )}
                <p>
                  {t(stateNames[campaign.state] || campaign.state)} ·{" "}
                  {t("Odbiorcy")}: {campaign.audience_count}
                </p>
                <div className="row-meta">
                  <span>{campaign.languages.join(", ").toUpperCase()}</span>
                  <span>{campaign.mailbox_name}</span>
                  <span>{campaign.creator}</span>
                  <button
                    className="text-button"
                    onClick={(e) => {
                      opener.current = e.currentTarget;
                      inspect(campaign.id);
                      setDetail(campaign.id);
                    }}
                  >
                    {t("Otwórz")}
                  </button>
                </div>
                <div className="member-actions campaign-statuses">
                  {Object.entries(campaign.statuses).map(([state, count]) => (
                    <span className="stage" key={state}>
                      {t(stateNames[state] || state)}: {count}
                    </span>
                  ))}
                </div>
                <div className="member-actions">
                  <button
                    className="text-button"
                    disabled={busy}
                    onClick={() =>
                      void action(async () => {
                        const result = await api<{ messages: Preview[] }>(
                          `/campaigns/${campaign.id}/preview/`,
                        );
                        setPreview(result.messages);
                      })
                    }
                  >
                    {t("Podgląd wiadomości")}
                  </button>
                  {role !== "viewer" && (
                    <>
                      {campaign.state === "draft" && (
                        <button
                          className="text-button"
                          disabled={busy}
                          onClick={() => void edit(campaign)}
                        >
                          {t("Edytuj szkic")}
                        </button>
                      )}
                      {campaign.state === "draft" && (
                        <button
                          className="text-button"
                          disabled={busy}
                          onClick={() => void transition(campaign, "prepare")}
                        >
                          {t("Przygotuj wysyłkę")}
                        </button>
                      )}
                      {campaign.state === "prepared" && (
                        <button
                          className="primary inline"
                          disabled={busy}
                          onClick={() => void transition(campaign, "start")}
                        >
                          {t("Uruchom wysyłkę")}
                        </button>
                      )}
                      {campaign.state === "running" && (
                        <button
                          className="text-button"
                          disabled={busy}
                          onClick={() => void transition(campaign, "pause")}
                        >
                          {t("Wstrzymaj")}
                        </button>
                      )}
                      {campaign.state === "paused" && (
                        <button
                          className="text-button"
                          disabled={busy}
                          onClick={() => void transition(campaign, "resume")}
                        >
                          {t("Wznów")}
                        </button>
                      )}
                      {!["cancelled", "completed"].includes(campaign.state) && (
                        <button
                          className="text-button"
                          disabled={busy}
                          onClick={() => void transition(campaign, "cancel")}
                        >
                          {t("Anuluj kampanię")}
                        </button>
                      )}
                    </>
                  )}
                </div>
              </article>
            ))}
          </div>
          {current && (
            <aside className="panel inspector">
              <span className="stage">
                {t(stateNames[current.state] || current.state)}
              </span>
              <h2>{current.name}</h2>
              <dl>
                <dt>{t("Odbiorcy")}</dt>
                <dd>{current.audience_count}</dd>
                <dt>{t("Rodzaj wiadomości")}</dt>
                <dd>
                  {t(
                    current.purpose === "marketing"
                      ? "Marketing"
                      : "Zwykła korespondencja",
                  )}
                </dd>
              </dl>
              {snapshot.data && (
                <dl className="campaign-info">
                  <dt>{t("Skrzynka nadawcza")}</dt>
                  <dd>
                    {mailboxes.data?.find(
                      (m) => m.id === snapshot.data.mailbox_id,
                    )?.name || "—"}
                  </dd>
                  <dt>{t("Warianty językowe")}</dt>
                  <dd>
                    {Object.keys(snapshot.data.variants)
                      .join(", ")
                      .toUpperCase()}
                  </dd>
                  <dt>{t("Harmonogram")}</dt>
                  <dd>
                    {snapshot.data.window_start}:00–{snapshot.data.window_end}
                    :00 · {snapshot.data.timezone}
                  </dd>
                  <dt>{t("Limit dzienny")}</dt>
                  <dd>{snapshot.data.daily_limit}</dd>
                  <dt>{t("Wersja")}</dt>
                  <dd>{snapshot.data.revision}</dd>
                  <dt>{t("Wiadomości")}</dt>
                  <dd>{1 + snapshot.data.steps.length}</dd>
                </dl>
              )}
              <button
                className="text-button"
                onClick={(e) => {
                  opener.current = e.currentTarget;
                  setDetail(current.id);
                }}
              >
                {t("Odbiorcy i kroki")} →
              </button>
              {Object.entries(current.statuses).map(([key, n]) => (
                <p key={key}>
                  {t(stateNames[key] || key)} · {n}
                </p>
              ))}
              {current.state === "draft" && role !== "viewer" && (
                <button
                  className="text-button"
                  disabled={busy}
                  onClick={() => void edit(current)}
                >
                  {t("Edycja szkicu")} →
                </button>
              )}
            </aside>
          )}
        </div>
        <div className="member-actions">
          <button
            className="text-button"
            disabled={!campaignOffset}
            onClick={() => setCampaignOffset(Math.max(0, campaignOffset - 100))}
          >
            {t("Poprzednia strona")}
          </button>
          <button
            className="text-button"
            disabled={
              !campaigns.data || campaignOffset + 100 >= campaigns.data.count
            }
            onClick={() => setCampaignOffset(campaignOffset + 100)}
          >
            {t("Następna strona")}
          </button>
        </div>
        {preview.length > 0 && (
          <section className="panel security-panel">
            <h2>{t("Podgląd wiadomości")}</h2>
            <button className="text-button" onClick={() => setPreview([])}>
              {t("Zamknij podgląd")}
            </button>
            {preview.map((item) => (
              <article
                className="message-preview"
                key={`${item.recipient}-${item.step}`}
              >
                <p>
                  {item.recipient} · {item.language.toUpperCase()} · {t("Krok")}{" "}
                  {item.step + 1}{" "}
                  {item.delay_days
                    ? `· ${item.delay_days} ${t("dni po poprzedniej wiadomości")}`
                    : ""}
                </p>
                <h3>{item.subject}</h3>
                <pre>{item.text}</pre>
                {item.unsubscribe_required && !item.prepared && (
                  <p>
                    {t(
                      "Link rezygnacji zostanie dodany podczas przygotowania.",
                    )}
                  </p>
                )}
                {item.html && (
                  <iframe
                    title={`${t("Podgląd HTML")} ${item.recipient}`}
                    sandbox=""
                    referrerPolicy="no-referrer"
                    srcDoc={`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'"><style>body{font-family:system-ui;overflow-wrap:anywhere}</style>${item.html}`}
                  />
                )}
              </article>
            ))}
          </section>
        )}
        <Outbox role={role} />
      </div>
    </section>
  );
}
