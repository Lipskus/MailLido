import { useState } from "react";
import {
  useApp,
  B,
  Row,
  Gap,
  Link,
  Heading,
  Box,
  Tag,
  Note,
  Entry,
  Side,
  Table,
  Avatar,
  Person,
  F,
  Field,
  Toggle,
  Tabs,
  SearchBox,
  Routes,
  csv,
  DetailList,
} from "./ui";
import {
  titles,
  initial,
  names,
  firms,
  roles,
  langs,
  times,
  subjects,
  excerpts,
  phases,
  tasks,
  email,
  toggle,
} from "./data";
import {
  Mail as Envelope,
  Star,
  Send,
  Archive,
  Trash2,
  Paperclip,
  Reply,
  Forward,
  ArrowLeft,
  Clock,
} from "lucide-react";
export function Mail() {
  const { m, p, go, id, ask, notify } = useApp(),
    [q, Q] = useState(""),
    [tab, T] = useState(id === 11 || id === 25 ? m.folder : 0),
    [mode, M] = useState(0),
    [selected, S] = useState<number[]>([]),
    [failed, E] = useState(true),
    [scope, Filter] = useState(0),
    [foldersOpen, expand] = useState(false);
  if (
    [26, 37, 45].includes(id) &&
    !m.inbox.includes(m.thread) &&
    !m.archive.includes(m.thread)
  )
    return (
      <>
        <Heading>Rozmowa niedostępna</Heading>
        <B to={11}>Rozmowy</B>
      </>
    );
  const addressKey = id === 38 ? "new" : "forward" + m.thread;
  const to =
      m.values[addressKey + "To"] ??
      (id === 38
        ? m.values["email" + m.person] || (m.demo ? email(m.person) : "")
        : ""),
    topic =
      m.values[addressKey + "Subject"] ??
      (id === 38
        ? m.demo
          ? "Propozycja rozszerzenia współpracy"
          : ""
        : "Fwd: " + subjects[m.thread]);
  const saveField = (k: string, v: string) =>
    p({ values: { ...m.values, [addressKey + k]: v } });
  const j = m.thread,
    plain = id === 38,
    mobile = id === 26;
  const draftKey = plain ? "plain" : mode === 2 ? addressKey : String(j);
  const body = plain
    ? m.plain
    : (m.replies[draftKey] ?? (j === 0 && mode !== 2 ? m.reply : ""));
  const files = m.attachments[draftKey] ?? [];
  const setFiles = (v: string[]) =>
    p({ attachments: { ...m.attachments, [draftKey]: v } });
  const sent = m.history[draftKey] ?? [];
  const send = () => {
    if (
      !body.trim() ||
      ((plain || mode === 2) && !to.includes("@")) ||
      (mobile && failed)
    ) {
      notify("Sprawdź adres, treść lub załącznik");
      return;
    }
    p(
      {
        sent: [
          (plain || mode === 2 ? to : email(j)) +
            " · " +
            (plain || mode === 2 ? topic : subjects[j]) +
            " | " +
            body,
          ...m.sent,
        ],
        values: Object.fromEntries(
          Object.entries(m.values).filter(
            ([k]) =>
              !(plain || mode === 2) ||
              !["To", "Subject", "CC", "BCC"].some(
                (field) => k === addressKey + field,
              ),
          ),
        ),
        ...(plain
          ? { plain: "" }
          : {
              replies: { ...m.replies, [draftKey]: "" },
              history: { ...m.history, [draftKey]: [body, ...sent] },
              stopped: Array.from(new Set([...m.stopped, j])),
            }),
        attachments: { ...m.attachments, [draftKey]: [] },
      },
      "Zapisano w wysłanych · tylko demo",
    );
    M(0);
    if (plain || mobile) go(11);
  };
  const compose = (
    <div className="composer">
      {!plain && (
        <Tabs
          items={["Odpowiedz", "Odpowiedz wszystkim", "Przekaż dalej"]}
          value={mode}
          on={M}
        />
      )}
      {(plain || mode === 2) && (
        <>
          <F label="Do" value={to} change={(v) => saveField("To", v)} />
          <Row>
            <Field label="DW" k={addressKey + "CC"} />
            <Field label="UDW" k={addressKey + "BCC"} />
          </Row>
          <F
            label="Temat"
            value={topic}
            change={(v) => saveField("Subject", v)}
          />
        </>
      )}
      <textarea
        aria-label="Treść wiadomości"
        placeholder="Wpisz odpowiedź…"
        value={body}
        onChange={(e) =>
          p(
            plain
              ? { plain: e.target.value }
              : { replies: { ...m.replies, [draftKey]: e.target.value } },
          )
        }
      />
      {mobile && failed && (
        <Note>
          agenda.pdf · Nie udało się wgrać pliku.{" "}
          <Link
            on={() => {
              E(false);
              setFiles(["agenda.pdf"]);
            }}
          >
            Ponów
          </Link>
        </Note>
      )}
      {files.map((x) => (
        <Entry key={x} title={x}>
          <Link on={() => setFiles(files.filter((f) => f !== x))}>Usuń</Link>
        </Entry>
      ))}
      <Row>
        <label className="attach">
          <Paperclip /> Załącz
          <input
            type="file"
            multiple
            aria-label="Dodaj załącznik"
            onChange={(e) =>
              setFiles([
                ...new Set([
                  ...files,
                  ...Array.from(e.target.files || [], (f) => f.name),
                ]),
              ])
            }
          />
        </label>
        <Gap />
        <small>Szkic lokalny</small>
        <B primary on={send}>
          <Send /> Wyślij
        </B>
      </Row>
    </div>
  );
  const drafts = [...m.inbox, ...m.archive].flatMap((thread) =>
    [0, 2].flatMap((kind) => {
      const key = kind ? "forward" + thread : String(thread);
      const text = m.replies[key] ?? (!kind && thread === 0 ? m.reply : "");
      const count = m.attachments[key]?.length || 0;
      return text ||
        count ||
        (kind && ["To", "Subject", "CC", "BCC"].some((f) => m.values[key + f]))
        ? [{ thread, kind, text, count, key }]
        : [];
    }),
  );
  const standalone = !!(
    m.plain ||
    m.attachments.plain?.length ||
    m.values.newTo ||
    m.values.newSubject ||
    m.values.newCC ||
    m.values.newBCC
  );
  const folders = (
    <div className="stack">
      <B primary add to={38}>
        Nowa rozmowa
      </B>
      {[
        "Odebrane",
        "Oznaczone",
        "Odłożone",
        "Wysłane",
        "Wersje robocze",
        "Archiwum",
        "Kosz",
      ].map((x, k) => (
        <button
          type="button"
          aria-current={(id === 12 ? 6 : tab) === k ? "page" : undefined}
          key={x}
          onClick={() => {
            expand(false);
            p({ openMessage: false });
            if (k === 6) go(12);
            else {
              M(0);
              T(k);
              Filter(0);
              Q("");
              p({ folder: k });
              if (id === 12) go(11);
            }
          }}
        >
          {
            [
              <Envelope />,
              <Star />,
              <Clock />,
              <Send />,
              <Reply />,
              <Archive />,
              <Trash2 />,
            ][k]
          }
          {x}
          <Gap />
          {
            [
              m.inbox.length,
              m.stars.filter((x) => m.inbox.includes(x)).length,
              m.later.filter((x) => m.inbox.includes(x)).length,
              m.sent.length,
              drafts.length + Number(standalone),
              m.archive.length,
              m.trash.length,
            ][k]
          }
        </button>
      ))}
      <Link to={id === 25 ? 11 : 25}>
        {id === 25 ? "Jasny motyw" : "Ciemny motyw"}
      </Link>
    </div>
  );
  const message = (
    <>
      <Row>
        <Avatar i={j} />
        <strong>{m.contactNames[j]}</strong>
        <Gap />
        <small>{times[j]}</small>
      </Row>
      <p>Dzień dobry Panie Adamie,</p>
      <p>{excerpts[j]}</p>
      <p>
        Pozdrawiam,
        <br />
        {m.contactNames[j]}
      </p>
    </>
  );
  if (plain)
    return (
      <>
        <Heading actions={<B to={11}>Zapisz szkic i zamknij</B>}>
          Nowa wiadomość
        </Heading>
        <small>
          Zwykły tekst · bez śledzenia i automatycznej stopki rezygnacji
        </small>
        {compose}
      </>
    );
  if (mobile)
    return (
      <>
        <Row>
          <B to={11}>
            <ArrowLeft /> Rozmowy
          </B>
          <b>Odpowiedź</b>
        </Row>
        <Entry title={names[j]} sub={subjects[j]} />
        {compose}
      </>
    );
  if (id === 12) {
    const remove = (restore: boolean) => {
      const keys = selected.flatMap((k) => [String(k), "forward" + k]);
      const clear = <T,>(record: Record<string, T>) =>
        Object.fromEntries(
          Object.entries(record).filter(([key]) => !keys.includes(key)),
        );
      const keep = (k: number) => !selected.includes(k);
      p(
        {
          trash: m.trash.filter(keep),
          ...(restore
            ? { inbox: [...new Set([...m.inbox, ...selected])] }
            : {
                replies: clear(m.replies),
                history: clear(m.history),
                attachments: clear(m.attachments),
                reply: selected.includes(0) ? "" : m.reply,
                stars: m.stars.filter(keep),
                unread: m.unread.filter(keep),
                later: m.later.filter(keep),
                values: Object.fromEntries(
                  Object.entries(m.values).filter(
                    ([key]) =>
                      !selected.some(
                        (k) =>
                          key.startsWith("task:" + k + ":") ||
                          ["To", "Subject", "CC", "BCC"].some(
                            (field) => key === "forward" + k + field,
                          ),
                      ),
                  ),
                ),
              }),
        },
        restore ? "Przywrócono" : "Usunięto lokalnie",
      );
      S([]);
    };
    return (
      <>
        <Heading
          actions={
            <B disabled={!m.trash.length} on={() => S(m.trash)}>
              Zaznacz cały kosz
            </B>
          }
        >
          Kosz
        </Heading>
        <p>Przywróć rozmowy do odebranych lub usuń lokalne kopie.</p>
        <div className="three">
          {folders}
          <div>
            <Row>
              Wybrano: {selected.length}
              <B disabled={!selected.length} on={() => remove(true)}>
                Przywróć
              </B>
            </Row>
            {!m.trash.length && <p>Kosz jest pusty</p>}
            {m.trash.map((x) => (
              <Entry
                key={x}
                title={
                  <Toggle
                    label={subjects[x]}
                    value={selected.includes(x)}
                    on={() => S(toggle(selected, x))}
                  />
                }
                sub={names[x]}
              >
                {1 + (m.history[String(x)]?.length ?? 0)} wiad.
              </Entry>
            ))}
          </div>
          <Box tone="tint" title="Trwałe usunięcie">
            <p>
              {selected.length} wątków ·{" "}
              {selected.reduce(
                (n, x) => n + 1 + (m.history[String(x)]?.length ?? 0),
                0,
              )}{" "}
              wiadomości
            </p>
            <p>
              Usuniesz lokalne wątki, szkice odpowiedzi i załączniki. Kopie w
              wysłanych pozostaną.
            </p>
            <B on={() => S([])}>Anuluj wybór</B>
            <B
              disabled={!selected.length}
              on={() =>
                ask(
                  "Usunąć trwale?",
                  {},
                  () => remove(false),
                  "Usuń lokalnie",
                  "Tej operacji nie można cofnąć.",
                )
              }
            >
              Usuń trwale
            </B>
          </Box>
        </div>
      </>
    );
  }
  if (id === 45 && m.values.removed)
    return (
      <>
        <Heading>Załącznik usunięty</Heading>
        <B to={37}>Wróć do wątku</B>
      </>
    );
  if (id === 45)
    return (
      <>
        <Heading actions={<B to={37}>Pokaż wiadomość</B>}>
          Załącznik w kwarantannie
        </Heading>
        <Side
          rail={
            <Box tone="tint" title="Działania">
              <B
                primary
                disabled={m.scanned}
                on={() => p({ scanned: true }, "Skan demo zakończony")}
              >
                Ponów skanowanie
              </B>
              <p />
              <B
                on={() =>
                  csv("kwarantanna", [
                    ["Nazwa", "Wynik"],
                    [
                      "oferta.zip",
                      m.scanned ? "Skan demo zakończony" : "Limit czasu",
                    ],
                  ])
                }
              >
                Pobierz raport
              </B>
              <p />
              <B
                disabled={!m.scanned || !!m.values.released}
                on={() =>
                  ask(
                    "Zwolnić z kwarantanny?",
                    {},
                    () =>
                      p(
                        { values: { ...m.values, released: "1" } },
                        "Zwolniono w demo",
                      ),
                    "Zwolnij",
                  )
                }
              >
                Zwolnij z kwarantanny
              </B>
              <p />
              <B
                disabled={!!m.values.removed}
                on={() =>
                  ask(
                    "Usunąć lokalną kopię?",
                    {},
                    () =>
                      p(
                        { values: { ...m.values, removed: "1" } },
                        "Usunięto lokalną kopię",
                      ),
                    "Usuń",
                  )
                }
              >
                Usuń plik
              </B>
              <Entry title="Limit czasu">300 s</Entry>
              <Entry title="Rozmiar">12,4 MB</Entry>
            </Box>
          }
        >
          <Box title="oferta.zip · 12,4 MB">
            <Note ok={m.scanned}>
              {m.scanned
                ? "Kontrola demo zakończona"
                : "Przekroczono czas skanowania. Pobieranie zablokowane."}
            </Note>
            <DetailList
              title="Szczegóły załącznika"
              lines={[
                "Wiadomość|Oferta handlowa",
                "Nadawca|Piotr Grabowski",
                "Skanowanie|300 sekund",
                "Lokalizacja|" +
                  (m.values.released ? "Zwolniono" : "Kwarantanna"),
              ]}
            />
          </Box>
        </Side>
      </>
    );
  const taskPrefix = "task:" + j + ":";
  if (id === 37)
    return (
      <>
        <Link to={11}>← Wróć do rozmów</Link>
        <Heading actions={<B on={() => M(2)}>Przekaż dalej</B>}>
          {subjects[j]}
        </Heading>
        <Side
          rail={
            <Box tone="tint" title="Zadanie do wątku">
              <Field
                k={taskPrefix + "Nazwa"}
                label="Nazwa"
                init="Potwierdzić zakres i harmonogram"
              />
              <Field
                k={taskPrefix + "Termin"}
                label="Termin"
                type="date"
                init={m.day}
              />
              <Field
                k={taskPrefix + "Priorytet"}
                label="Priorytet"
                options={["Wysoki", "Normalny"]}
              />
              <B
                primary
                on={() =>
                  p(
                    {
                      values: Object.fromEntries(
                        Object.entries(m.values).filter(
                          ([key]) => !key.startsWith(taskPrefix),
                        ),
                      ),
                      jobs: [
                        ...m.jobs,
                        m.values[taskPrefix + "Nazwa"] ||
                          "Potwierdzić zakres i harmonogram",
                      ],
                      day: m.values[taskPrefix + "Termin"] || m.day,
                      events: {
                        ...m.events,
                        [m.jobs.length]: {
                          person: j,
                          date: m.values[taskPrefix + "Termin"] || m.day,
                          time: "09:00",
                          description:
                            subjects[j] +
                            " · Priorytet: " +
                            (m.values[taskPrefix + "Priorytet"] || "Wysoki"),
                          owner: m.account,
                          reminder: "15 minut wcześniej",
                        },
                      },
                    },
                    "Dodano zadanie",
                  )
                }
              >
                Zapisz zadanie
              </B>
            </Box>
          }
        >
          {message}
          {j === 0 && !m.values.removed && (
            <B to={45}>
              <Paperclip /> oferta.zip
            </B>
          )}
          {sent.map((s, k) => (
            <pre key={k}>{s}</pre>
          ))}
          {compose}
        </Side>
      </>
    );
  const rows = (
    tab === 5
      ? m.archive
      : tab === 1
        ? m.inbox.filter((x) => m.stars.includes(x))
        : tab === 2
          ? m.inbox.filter((x) => m.later.includes(x))
          : tab === 3 || tab === 4
            ? []
            : m.inbox
  ).filter(
    (x) =>
      (!scope || (scope === 1 ? m.unread.includes(x) : m.stars.includes(x))) &&
      [names[x], firms[x], email(x), subjects[x], excerpts[x]]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  const move = (trash: boolean) => {
    M(0);
    p({ openMessage: false });
    const left = m.inbox.filter((x) => x !== j);
    p(
      {
        inbox: left,
        thread: rows.find((x) => x !== j) ?? left[0] ?? -1,
        ...(trash
          ? { trash: [...new Set([...m.trash, j])] }
          : { archive: [...new Set([...m.archive, j])] }),
      },
      trash ? "Przeniesiono do kosza" : "Zarchiwizowano",
    );
  };
  const deal = m.deals.findIndex((d) => d.person === j);
  return (
    <>
      <Heading
        actions={
          <div className="phone-mail">
            {m.openMessage && rows.includes(j) ? (
              <B
                on={() => {
                  p({ openMessage: false });
                }}
              >
                ← Lista rozmów
              </B>
            ) : (
              <Row>
                <button
                  type="button"
                  aria-expanded={foldersOpen}
                  aria-controls="folders"
                  onClick={() => expand(!foldersOpen)}
                >
                  Foldery
                </button>
                <B primary add to={38}>
                  Nowa rozmowa
                </B>
              </Row>
            )}
          </div>
        }
      >
        Rozmowy
      </Heading>
      <div
        className={
          "four mail-panes" +
          (m.openMessage && rows.includes(j) ? " show-message" : "")
        }
      >
        <div id="folders" className={foldersOpen ? "expanded" : ""}>
          {folders}
        </div>
        <div>
          {tab !== 3 && tab !== 4 && (
            <Tabs
              items={["Wszystkie", "Nieprzeczytane", "★"]}
              value={scope}
              on={Filter}
            />
          )}
          {tab !== 3 && <SearchBox value={q} on={Q} />}
          {tab === 3 ? (
            <DetailList title="Wysłane" lines={m.sent} />
          ) : tab === 4 ? (
            <>
              {standalone && <Link to={38}>Szkic wiadomości</Link>}
              {drafts
                .filter((d) =>
                  (d.text + names[d.thread])
                    .toLowerCase()
                    .includes(q.toLowerCase()),
                )
                .map((d) => (
                  <button
                    className="letter"
                    key={d.key}
                    onClick={() => {
                      const folder = m.archive.includes(d.thread) ? 5 : 0;
                      T(folder);
                      Q("");
                      Filter(0);
                      M(d.kind);
                      expand(false);
                      p({
                        folder,
                        thread: d.thread,
                        person: d.thread,
                        openMessage: true,
                      });
                    }}
                  >
                    <Avatar i={d.thread} />
                    <span>
                      <strong>
                        {d.kind ? "Przekaż" : "Odpowiedź"} · {names[d.thread]}
                      </strong>
                      {d.text.slice(0, 60)}
                      {d.count > 0 && <small>Załączniki: {d.count}</small>}
                    </span>
                  </button>
                ))}
              {!standalone && !drafts.length && <p>Brak szkiców</p>}
            </>
          ) : (
            rows.map((x) => (
              <button
                className={"letter " + (x === j ? "selected" : "")}
                key={x}
                onClick={() => {
                  M(0);
                  expand(false);
                  p({
                    openMessage: true,
                    thread: x,
                    person: x,
                    unread: scope ? m.unread : m.unread.filter((y) => y !== x),
                  });
                }}
              >
                <Avatar i={x} />
                <span>
                  <small className="thread-time">{times[x]}</small>
                  <strong>
                    {m.unread.includes(x) && (
                      <i
                        role="img"
                        aria-label="Nieprzeczytana"
                        className="unread-dot"
                      />
                    )}
                    {names[x]}
                  </strong>
                  <span className="thread-subject">{subjects[x]}</span>
                  <span className="thread-summary">{excerpts[x]}</span>
                </span>
              </button>
            ))
          )}
          {tab !== 3 && tab !== 4 && !rows.length && <p>Brak rozmów</p>}
        </div>
        <div className="reading-pane">
          {rows.includes(j) ? (
            <>
              <h2>
                <Link to={37}>{subjects[j]}</Link>
              </h2>
              <Row>
                <button
                  aria-label="Oznacz gwiazdką"
                  aria-pressed={m.stars.includes(j)}
                  onClick={() => p({ stars: toggle(m.stars, j) })}
                >
                  <Star fill={m.stars.includes(j) ? "currentColor" : "none"} />
                </button>
                <button
                  aria-label="Odłóż"
                  aria-pressed={m.later.includes(j)}
                  onClick={() => p({ later: toggle(m.later, j) })}
                >
                  <Clock />
                </button>
                <Link on={() => p({ unread: toggle(m.unread, j) })}>
                  {m.unread.includes(j)
                    ? "Oznacz jako przeczytane"
                    : "Oznacz jako nieprzeczytane"}
                </Link>
                <Gap />
                {tab === 5 ? (
                  <B
                    on={() => {
                      p({
                        folder: 0,
                        archive: m.archive.filter((x) => x !== j),
                        inbox: [...m.inbox, j],
                      });
                      T(0);
                      p({ openMessage: false });
                    }}
                  >
                    Przywróć
                  </B>
                ) : (
                  <>
                    <B small on={() => move(false)}>
                      Archiwizuj
                    </B>
                    <B small on={() => move(true)}>
                      Do kosza
                    </B>
                  </>
                )}
              </Row>
              <hr />
              {message}
              {sent[0] && <pre>{sent[0]}</pre>}
              {compose}
            </>
          ) : (
            <p>Wybierz rozmowę</p>
          )}
        </div>
        <div>
          {rows.includes(j) && (
            <Box title="Dane kontaktu" tone="tint">
              <div className="thread-contact">
                <Person i={j} />
              </div>
              <p>{m.companies[j]}</p>
              <small>{email(j)}</small>
              {deal >= 0 && (
                <Entry title="Etap">{phases[m.deals[deal].stage]}</Entry>
              )}
              {deal >= 0 && (
                <Entry title="Wartość">
                  {m.deals[deal].amount.toLocaleString("pl-PL")} EUR
                </Entry>
              )}
              <Entry title="Kampania">
                <span>
                  {m.stopped.includes(j) ? "Zatrzymano" : "Partnerzy DACH"}
                </span>
              </Entry>
              <div className="stack">
                {deal >= 0 && (
                  <Link
                    on={() => {
                      p({ deal, person: j });
                      go(14);
                    }}
                  >
                    Otwórz szansę
                  </Link>
                )}
                <Link
                  on={() => {
                    p({ person: j });
                    go(60);
                  }}
                >
                  Nowe zadanie
                </Link>
                <Link to={37}>Wątek</Link>
              </div>
            </Box>
          )}
        </div>
      </div>
    </>
  );
}
