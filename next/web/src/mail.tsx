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
    [selected, S] = useState(m.trash.slice(0, 2)),
    [failed, E] = useState(true),
    [scope, Filter] = useState(0);
  const addressKey = id === 38 ? "new" : "forward" + m.thread;
  const to =
      m.values[addressKey + "To"] ??
      (id === 38
        ? m.values["email" + m.person] || (m.demo ? email(m.person) : "")
        : ""),
    topic =
      m.values[addressKey + "Subject"] ??
      (id === 38
        ? "Propozycja rozszerzenia współpracy"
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
        <B
          key={x}
          on={() => {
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
        </B>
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
      <p>
        Dziękuję za zaktualizowaną ofertę MailLido. Warunki są dla nas
        akceptowalne. Czy możemy ustalić termin wdrożenia na 4 lutego?
      </p>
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
      p(
        {
          trash: m.trash.filter((x) => !selected.includes(x)),
          ...(restore ? { inbox: [...m.inbox, ...selected] } : {}),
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
        <p>Rozmowy pozostają w koszu przez 30 dni.</p>
        <div className="three">
          {folders}
          <div>
            <Row>
              Wybrano: {selected.length}
              <B disabled={!selected.length} on={() => remove(true)}>
                Przywróć
              </B>
            </Row>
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
                {(x % 2) + 1} wiad.
              </Entry>
            ))}
          </div>
          <Box tone="tint" title="Trwałe usunięcie">
            <p>
              {selected.length} wątków ·{" "}
              {selected.reduce((n, x) => n + (x % 2) + 1, 0)} wiadomości
            </p>
            <p>
              Odzyskasz {selected.reduce((n, x) => n + ((x % 2) + 1) * 84, 0)}{" "}
              KB. Dotyczy wyłącznie kopii lokalnej.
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
  if (id === 37)
    return (
      <>
        <Link to={11}>← Wróć do rozmów</Link>
        <Heading actions={<B to={38}>Przekaż dalej</B>}>
          Współpraca w regionie DACH
        </Heading>
        <Side
          rail={
            <Box tone="tint" title="Zadanie do wątku">
              <Field label="Nazwa" init="Potwierdzić zakres i harmonogram" />
              <Field label="Termin" type="date" init={m.day} />
              <Field label="Priorytet" options={["Wysoki", "Normalny"]} />
              <B
                primary
                on={() =>
                  p(
                    {
                      jobs: [
                        ...m.jobs,
                        m.values["37Nazwa"] ||
                          "Potwierdzić zakres i harmonogram",
                      ],
                      day: m.values["37Termin"] || m.day,
                      events: {
                        ...m.events,
                        [m.jobs.length]: {
                          person: j,
                          date: m.values["37Termin"] || m.day,
                          time: "09:00",
                          description: subjects[j],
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
          {!m.values.removed && (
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
      (names[x] + subjects[x]).toLowerCase().includes(q.toLowerCase()),
  );
  const move = (trash: boolean) => {
    const left = m.inbox.filter((x) => x !== j);
    p(
      {
        inbox: left,
        thread: left[0] ?? 0,
        ...(trash
          ? { trash: [...new Set([...m.trash, j])] }
          : { archive: [...new Set([...m.archive, j])] }),
      },
      trash ? "Przeniesiono do kosza" : "Zarchiwizowano",
    );
  };
  return (
    <>
      <Heading>Rozmowy</Heading>
      <div className="four">
        <div>{folders}</div>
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
                      p({ folder, thread: d.thread, person: d.thread });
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
                  p({
                    thread: x,
                    person: x,
                    unread: scope ? m.unread : m.unread.filter((y) => y !== x),
                  });
                }}
              >
                <Avatar i={x} />
                <span>
                  <strong>{names[x]}</strong>
                  {subjects[x]}
                  <small>{times[x]}</small>
                </span>
              </button>
            ))
          )}
          {tab !== 3 && tab !== 4 && !rows.length && <p>Brak rozmów</p>}
        </div>
        <div>
          {rows.includes(j) ? (
            <>
              <Row>
                <Link to={37}>{subjects[j]}</Link>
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
              <Person i={j} />
              <p>{firms[j]}</p>
              <small>{email(j)}</small>
              <Entry title="Etap">Negocjacje</Entry>
              <Entry title="Wartość">18 000 EUR</Entry>
              <Entry title="Kampania">
                <span>
                  {m.stopped.includes(j) ? "Zatrzymano" : "Partnerzy DACH"}
                </span>
              </Entry>
              <Routes
                links={{ "Otwórz szansę": 14, "Nowe zadanie": 60, Wątek: 37 }}
              />
            </Box>
          )}
        </div>
      </div>
    </>
  );
}
