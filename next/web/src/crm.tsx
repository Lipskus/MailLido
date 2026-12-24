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
  Mail,
  CalendarDays,
  Flag,
  Megaphone,
  CheckCircle,
  ArrowRight,
} from "lucide-react";
export function CRM() {
  const { m, p, id, go, ask, notify } = useApp(),
    [tab, T] = useState(0),
    [input, setInput] = useState(""),
    [choice, C] = useState(""),
    [sub, S] = useState(""),
    [matches, M] = useState(false);
  const q = id === 2 ? m.query : input,
    Q = (v: string) => (id === 2 ? p({ query: v }) : setInput(v));
  const i = m.person,
    n = m.contactNames[i],
    f = m.companies[i],
    ids = m.contactNames.map((_, j) => j).filter((j) => !m.merged || j !== 7);
  const notes = m.contactNotes[i] ?? [],
    [org, G] = useState("Wszystkie"),
    [blocked, Z] = useState("Wszystkie"),
    [country, K] = useState("Dowolny");
  const filtered = ids.filter(
    (j) =>
      (m.contactNames[j] + m.companies[j])
        .toLowerCase()
        .includes(q.toLowerCase()) &&
      (org === "Wszystkie" || m.companies[j] === org) &&
      (country === "Dowolny" || langs[j] === country) &&
      (blocked === "Wszystkie" ||
        m.blocks.includes(j) === (blocked === "Zablokowane")) &&
      (!choice || m.languages[j] === choice) &&
      (!sub || j % 2 === Number(sub)),
  );
  const act = m.selected.filter((j) => filtered.includes(j));
  const add = () =>
    ask(
      "Dodaj kontakt",
      { "Imię i nazwisko": "", Firma: "", Język: "PL" },
      (r) => {
        p(
          {
            contactNames: [...m.contactNames, r["Imię i nazwisko"]],
            companies: [...m.companies, r.Firma],
            languages: [...m.languages, r.Język],
            person: m.contactNames.length,
          },
          "Dodano kontakt",
        );
        go(3);
      },
    );
  const openThread = (j: number) => {
    p({ thread: j });
    go(11);
  };
  if (id === 1)
    return (
      <>
        {!m.demo && (
          <Note>
            Pracujesz w pustej przestrzeni. <Link to={58}>Pierwsze kroki</Link>
          </Note>
        )}
        <div className="brief">
          <div>
            <b>Wtorek, 21 stycznia</b>
            <h1>Poranny briefing</h1>
          </div>
          {["Odpowiedzi", "Zadania", "Kampanie"].map((x, j) => (
            <button key={x} onClick={() => go([11, 32, 5][j])}>
              <span>
                {[<Mail />, <CalendarDays />, <Megaphone />][j]} {x}
                <strong>
                  {m.demo ? [8, m.jobs.length + 1 - m.done.length, 3][j] : 0}{" "}
                  <small>{["+33%", "+25%", "+50%"][j]}</small>
                </strong>
              </span>
              <svg viewBox="0 0 90 35" aria-hidden>
                <path
                  d="M1 30 Q15 32 24 25 T42 17 T59 12 T78 7 L87 2 V35H1"
                  fill="#dcf0d1"
                  stroke="none"
                />
                <path
                  d="M1 30 Q15 32 24 25 T42 17 T59 12 T78 7 L87 2"
                  stroke="#369834"
                  fill="none"
                  strokeWidth="3"
                />
              </svg>
            </button>
          ))}
        </div>
        {m.demo ? (
          <div className="two">
            <Box
              title="Ważna poczta"
              action={<Link to={11}>Zobacz wszystko →</Link>}
            >
              {m.inbox.slice(0, 4).map((j, k) => (
                <button
                  className="letter"
                  key={j}
                  onClick={() => openThread(j)}
                >
                  <Avatar i={j} />
                  <span>
                    <b>{names[j]}</b> — {firms[j]}
                    <strong>{subjects[j]}</strong>
                    <small>
                      {
                        [
                          "Dziękuję za zaktualizowaną ofertę. Omówimy…",
                          "Czy 4 lutego pasuje na warsztaty wdrożeniowe?",
                          "Przesyłam finalne kreacje do kampanii.",
                          "Chciałbym porozmawiać o kolejnym etapie.",
                          "Kiedy możemy ustalić termin?",
                        ][k]
                      }
                    </small>
                  </span>
                  <span>
                    {times[j]}
                    <br />
                    {k < 2 && <Flag color="#bc3a30" />}
                  </span>
                </button>
              ))}
            </Box>
            <div>
              <Box
                title="Dzisiejszy plan"
                action={<Link to={32}>Zobacz kalendarz →</Link>}
              >
                {m.jobs.slice(0, 5).map((t, j) => (
                  <div className="event" key={j}>
                    <b>{["09:30", "11:00", "13:00", "15:00", "16:00"][j]}</b>
                    <Link to={32}>{t}</Link>
                    <Gap />
                    {m.done.includes(j) && <CheckCircle />}
                  </div>
                ))}
              </Box>
              <Box
                title="Aktywna kampania"
                action={<Link to={5}>Zobacz kampanie →</Link>}
              >
                <Entry
                  title="Wprowadzenie MailLido"
                  sub="B2B · aktywna od 12 stycznia"
                >
                  <h2>68%</h2>
                </Entry>
                <Row>
                  <progress value={68} max={100} />
                  <Link to={10}>2 720 / 4 000</Link>
                </Row>
              </Box>
              {!m.edge && (
                <Note>
                  Wysyłka wstrzymana · <Link to={20}>Sprawdź usługę</Link>
                </Note>
              )}
            </div>
          </div>
        ) : (
          <B to={58}>Skonfiguruj przestrzeń</B>
        )}
      </>
    );
  const crmNav = (
    <Routes
      links={{
        Kontakty: 2,
        Firmy: 30,
        Segmenty: 31,
        "Pola własne": 33,
        Wykluczenia: 28,
      }}
    />
  );
  if (id === 30) {
    const company = m.companies[tab],
      related = ids.filter((j) => m.companies[j] === company),
      first = related[0];
    return (
      <>
        <Link to={2}>← Kontakty</Link>
        <Heading
          actions={
            <>
              <B
                on={() =>
                  ask("Edytuj firmę", { Nazwa: company }, (r) =>
                    p(
                      {
                        companies: m.companies.map((x) =>
                          x === company ? r.Nazwa : x,
                        ),
                      },
                      "Zapisano firmę",
                    ),
                  )
                }
              >
                Edytuj firmę
              </B>
              <B
                primary
                disabled={!related.length}
                on={() => {
                  p({ person: first });
                  go(38);
                }}
              >
                Nowa wiadomość
              </B>
            </>
          }
        >
          {company}
        </Heading>
        <Row>
          <F
            label="Firma"
            value={company}
            options={[...new Set(m.companies)]}
            change={(v) => T(m.companies.indexOf(v))}
          />
          <B
            add
            on={() =>
              ask("Dodaj firmę", { Nazwa: "" }, (r) => {
                p({ companies: [...m.companies, r.Nazwa] });
                T(m.companies.length);
              })
            }
          >
            Dodaj firmę
          </B>
        </Row>
        <Side
          rail={
            <Box
              title={"Powiązane kontakty (" + related.length + ")"}
              tone="tint"
            >
              {related.map((j) => (
                <Entry key={j} title={<Person i={j} />} sub={roles[j]}>
                  <Link
                    on={() => {
                      p({ person: j });
                      go(38);
                    }}
                  >
                    Napisz
                  </Link>
                </Entry>
              ))}
              <B
                on={() =>
                  ask("Powiąż kontakt", { "Imię i nazwisko": "" }, (r) => {
                    const k = m.contactNames.indexOf(r["Imię i nazwisko"]);
                    if (k < 0) return notify("Nie znaleziono kontaktu");
                    p(
                      {
                        companies: m.companies.map((v, j) =>
                          j === k ? company : v,
                        ),
                      },
                      "Powiązano kontakt",
                    );
                  })
                }
              >
                Powiąż kontakt
              </B>
            </Box>
          }
        >
          <div className="two">
            <DetailList
              title="Dane firmy"
              lines={[
                "Nazwa|" + company,
                "Kontakty|" + related.length,
                "Adres|" + (first === undefined ? "—" : email(first)),
              ]}
            />
            <DetailList
              title="Wskaźniki współpracy"
              lines={[
                "Rozmowy|" + related.filter((j) => m.inbox.includes(j)).length,
                "Rezygnacje|" +
                  related.filter((j) => m.blocks.includes(j)).length,
                "Notatki|" +
                  related.flatMap((j) => m.contactNotes[j] || []).length,
              ]}
            />
          </div>
          <Tabs
            items={["Aktywność", "Szanse", "Notatki"]}
            value={Number(sub)}
            on={(v) => S(String(v))}
          />
          {sub === "1" ? (
            <B
              disabled={!related.length}
              on={() => {
                p({ person: first });
                go(14);
              }}
            >
              Otwórz szansę
            </B>
          ) : sub === "2" ? (
            <DetailList
              title="Notatki"
              lines={related.flatMap((j) => m.contactNotes[j] || [])}
            />
          ) : (
            related.map((j) => (
              <Entry
                key={j}
                title={subjects[j] || "Kontakt"}
                sub={m.contactNames[j]}
              >
                <Link on={() => openThread(j)}>Otwórz</Link>
              </Entry>
            ))
          )}
        </Side>
      </>
    );
  }
  if (id === 2)
    return (
      <>
        <Heading
          actions={
            <>
              <B add on={add}>
                Dodaj kontakt
              </B>
              <B primary to={4}>
                Importuj kontakty
              </B>
            </>
          }
        >
          {titles[id - 1]}
        </Heading>
        <Side
          rail={
            <>
              <Box tone="tint" title="Zapisane segmenty">
                {[
                  "Kluczowi klienci",
                  "Szanse sprzedaży",
                  "Niemcy – aktywni",
                  "Nowe kontakty",
                ].map((s, j) => (
                  <Entry
                    key={s}
                    title={
                      <Link
                        on={() => {
                          C(j === 2 ? "DE" : "");
                          S(j === 2 ? "" : String(j % 2));
                          Q("");
                        }}
                      >
                        {s}
                      </Link>
                    }
                  >
                    {j === 2 ? 2 : 4}
                  </Entry>
                ))}
                <p />
                <B to={31} primary add>
                  Utwórz segment
                </B>
              </Box>
              {crmNav}
            </>
          }
        >
          <Row>
            <SearchBox value={q} on={Q} />
            <F
              label="Właściciel"
              options={["Wszyscy", "Adam", "Marta"]}
              value={sub === "" ? "Wszyscy" : sub === "0" ? "Adam" : "Marta"}
              change={(v) => S(v === "Wszyscy" ? "" : v === "Adam" ? "0" : "1")}
            />
            <F
              label="Język"
              value={choice || "Dowolny"}
              change={(v) => C(v === "Dowolny" ? "" : v)}
              options={["Dowolny", "PL", "EN", "DE", "IT"]}
            />
            <F
              label="Firma"
              options={["Wszystkie", ...new Set(m.companies)]}
              value={org}
              change={G}
            />
            <F
              label="Kraj"
              options={["Dowolny", ...new Set(langs)]}
              value={country}
              change={K}
            />
            <F
              label="Blokady"
              options={["Wszystkie", "Zablokowane", "Aktywne"]}
              value={blocked}
              change={Z}
            />
            <Link
              on={() => {
                G("Wszystkie");
                K("Dowolny");
                Z("Wszystkie");
                C("");
                Q("");
                S("");
              }}
            >
              Wyczyść filtry
            </Link>
          </Row>
          <>
            <Table
              head="Wybór|Kontakt|Firma|Stanowisko|Kraj|Język|Właściciel|Aktywność"
              rows={filtered.map((j) => [
                <input
                  aria-label={"Wybierz " + m.contactNames[j]}
                  type="checkbox"
                  checked={act.includes(j)}
                  onChange={() => p({ selected: toggle(m.selected, j) })}
                />,
                <Person i={j} />,
                m.companies[j],
                roles[j] || "—",
                langs[j] || "—",
                m.languages[j],
                j % 2 ? "Marta" : "Adam",
                times[j] || "Teraz",
              ])}
            />
            <Row>
              <b>Wybrane: {act.length}</b>
              <Link
                on={() =>
                  p({
                    selected: act.length === filtered.length ? [] : filtered,
                  })
                }
              >
                Zaznacz wszystkie ({filtered.length})
              </Link>
              <B
                disabled={!act.length}
                on={() => {
                  p({ person: act[0] });
                  go(38);
                }}
              >
                Napisz do pierwszej osoby
              </B>
              <B
                disabled={!act.length}
                on={() => {
                  p({ selected: act });
                  go(6);
                }}
              >
                Dodaj do kampanii
              </B>
              <B
                disabled={!act.length}
                on={() =>
                  ask("Przypisz język", { Język: "PL" }, (r) =>
                    p(
                      {
                        languages: m.languages.map((l, j) =>
                          act.includes(j) ? r.Język : l,
                        ),
                      },
                      "Zmieniono język",
                    ),
                  )
                }
              >
                Zmień język
              </B>
              <B
                on={() =>
                  csv(
                    "kontakty",
                    filtered.map((j) => [
                      m.contactNames[j],
                      m.companies[j],
                      m.languages[j],
                    ]),
                  )
                }
              >
                Eksportuj
              </B>
            </Row>
          </>
        </Side>
      </>
    );
  if (id === 3)
    return (
      <>
        <Heading
          actions={
            <>
              <B
                on={() =>
                  ask(
                    "Edytuj kontakt",
                    { Osoba: n, Firma: f, Język: m.languages[i] },
                    (r) =>
                      p(
                        {
                          contactNames: m.contactNames.map((v, j) =>
                            i === j ? r.Osoba : v,
                          ),
                          companies: m.companies.map((v, j) =>
                            i === j ? r.Firma : v,
                          ),
                          languages: m.languages.map((v, j) =>
                            i === j ? r.Język : v,
                          ),
                        },
                        "Zapisano",
                      ),
                  )
                }
              >
                Edytuj kontakt
              </B>
              <B to={40}>Scal</B>
            </>
          }
        >
          <Link to={2}>← Wróć do kontaktów</Link>
        </Heading>
        <div className="three">
          <div>
            <Row>
              <Avatar i={i} big={i === 0} />
              <div>
                <h2>{n}</h2>
                {f}
                <small>{roles[i]}</small>
              </div>
            </Row>
            <Entry title={f}>
              <Link to={41}>Firmy</Link>
            </Entry>
            <Box title="Dane kontaktowe">
              <p>{m.values["email" + i] || email(i)}</p>
              <Link
                on={() =>
                  ask("Zmień główny adres", { Adres: email(i) }, (r) =>
                    p(
                      { values: { ...m.values, ["email" + i]: r.Adres } },
                      "Zmieniono adres",
                    ),
                  )
                }
              >
                Zmień adres
              </Link>
              <Entry title="Język">{m.languages[i]}</Entry>
              <Entry title="Opiekun">Adam</Entry>
              <Entry title="Status">
                <Tag>Aktywny</Tag>
              </Entry>
            </Box>
          </div>
          <div>
            <Tabs
              items={["Oś czasu", "Wiadomości", "Zadania", "Notatki"]}
              value={tab}
              on={T}
            />
            {tab === 0 ? (
              <DetailList
                title="Aktywność"
                lines={[
                  ...notes,
                  "Odpowiedź na ofertę|Dzisiaj, 08:42",
                  "Rozmowa handlowa|Wczoraj, 15:30",
                  "Wysłano ofertę|20 sty, 10:14",
                  "Zadanie zakończone|19 sty, 10:00",
                  "Dodano do kampanii|15 sty, 09:00",
                ]}
              />
            ) : tab === 1 ? (
              <B on={() => openThread(i)}>Otwórz rozmowę</B>
            ) : tab === 2 ? (
              <B to={32}>Plan dnia</B>
            ) : (
              <DetailList title="Notatki" lines={notes} />
            )}
            <p />
            <B
              add
              on={() =>
                ask("Nowa notatka", { Treść: "" }, (r) =>
                  p(
                    {
                      contactNotes: {
                        ...m.contactNotes,
                        [i]: [r.Treść, ...notes],
                      },
                    },
                    "Dodano notatkę",
                  ),
                )
              }
            >
              Dodaj notatkę
            </B>
          </div>
          <aside>
            <Box title="Szansa sprzedażowa" tone="tint">
              <h1>18 000 EUR</h1>
              <Entry title="Etap">Negocjacje</Entry>
              <Entry title="Prawdopodobieństwo">70%</Entry>
              <Link to={14}>Otwórz szansę →</Link>
            </Box>
            <Box tone="tint" title="Najbliższe zadanie">
              <p>{m.jobs[0]}</p>
              <B primary to={60}>
                Dodaj zadanie
              </B>
            </Box>
            <p />
            <B to={38}>Napisz wiadomość · {m.languages[i]}</B>
          </aside>
        </div>
      </>
    );
  if (id === 4 || id === 59)
    return (
      <>
        <Heading actions={<B to={2}>Anuluj import</B>}>
          {titles[id - 1]}
        </Heading>
        {id === 4 ? (
          <>
            <Tabs
              items={["1　Plik i mapowanie", "2　Podgląd", "3　Import"]}
              value={tab}
              on={T}
            />
            <Side
              rail={
                <Box tone="tint" title="Ustawienia importu">
                  <Field
                    label="Duplikaty"
                    options={[
                      "Pytaj przed scaleniem",
                      "Pomiń",
                      "Uzupełnij puste",
                    ]}
                  />
                  <Toggle
                    label="Dodaj do segmentu"
                    value={matches}
                    on={() => M(!matches)}
                  />
                </Box>
              }
            >
              <Box tone="tint" title={q || "partnerzy.csv"}>
                <input
                  aria-label="Wybierz plik"
                  type="file"
                  accept=".csv,.xlsx"
                  onChange={(e) => Q(e.target.files?.[0]?.name || "")}
                />{" "}
                Demo · podgląd na przykładowych danych
              </Box>
              {tab === 0 ? (
                <Table
                  head="Kolumna w pliku|Przykład|Pole w MailLido"
                  rows={[
                    "Firma",
                    "Imię i nazwisko",
                    "E-mail",
                    "Telefon",
                    "Stanowisko",
                    "Kraj",
                  ].map((l, j) => [
                    l,
                    [f, n, email(i), "+48 000 000 001", roles[i], "PL"][j],
                    <Field
                      label={l}
                      init={j < 4 ? l : "Nieprzypisane"}
                      options={[
                        "Nieprzypisane",
                        "Firma",
                        "Imię i nazwisko",
                        "E-mail",
                        "Telefon",
                        "Stanowisko",
                        "Kraj",
                      ]}
                    />,
                  ])}
                />
              ) : (
                <Table
                  head="Osoba|Firma"
                  rows={ids.map((j) => [names[j], firms[j]])}
                />
              )}
              <B primary on={() => (tab < 2 ? T(tab + 1) : go(59))}>
                {["Dalej: podgląd", "Dalej: import", "Rozpocznij import"][tab]}
              </B>
            </Side>
          </>
        ) : (
          <>
            <Note>
              1 236 poprawnych wierszy · 12 do poprawy. Symulacja importu.
            </Note>
            <Table
              head="Wiersz|Błąd|Poprawne dane"
              rows={Array.from({ length: 12 }, (_, j) => [
                7 + j * 9,
                "Nieprawidłowy adres",
                <Field
                  label={"Adres " + (j + 1)}
                  init={"kontakt" + j + "@demo.example"}
                />,
              ])}
            />
            <Row>
              <B
                on={() =>
                  csv(
                    "bledy",
                    Array.from({ length: 12 }, (_, j) => [
                      String(7 + j * 9),
                      "Nieprawidłowy adres",
                    ]),
                  )
                }
              >
                Pobierz błędy
              </B>
              <B
                primary
                on={() => {
                  p({ imported: 1248 }, "Zaimportowano 1 248 wierszy demo");
                  go(2);
                }}
              >
                Wznów import
              </B>
            </Row>
          </>
        )}
      </>
    );
  if (id === 31)
    return (
      <>
        <Heading
          actions={
            <B primary to={6}>
              Utwórz kampanię
            </B>
          }
        >
          Grupy i segmenty
        </Heading>
        <div className="three">
          <Box title="Segmenty">
            {[
              "Niemcy – aktywni",
              "Kluczowi klienci",
              "Nowe kontakty",
              "Polska",
            ].map((s, j) => (
              <Entry
                key={s}
                title={
                  <Link
                    on={() =>
                      p({ segment: s, segmentCountry: j === 0 ? "DE" : "PL" })
                    }
                  >
                    {s}
                  </Link>
                }
              />
            ))}
          </Box>
          <Box title={m.segment}>
            <F
              label="Kraj jest równy"
              value={m.segmentCountry}
              options={["DE", "PL", "IT", "EN"]}
              change={(v) => p({ segmentCountry: v })}
            />
            <Toggle
              label="I · aktywność w ostatnich 90 dniach"
              value={matches}
              on={() => M(!matches)}
            />
            <Box tone="tint" title="LUB">
              <Field
                label="Otwarcia"
                options={["Bez warunku", "Co najmniej raz"]}
              />
              <Field
                label="Kliknięcia"
                options={["Bez warunku", "Co najmniej raz"]}
              />
            </Box>
            <p />
            <B
              primary
              on={() =>
                ask("Zapisz segment", { Nazwa: m.segment }, (r) =>
                  p(
                    {
                      segment: r.Nazwa,
                      selected: ids.filter(
                        (j) => m.languages[j] === m.segmentCountry,
                      ),
                    },
                    "Zapisano segment",
                  ),
                )
              }
            >
              Zapisz segment
            </B>
          </Box>
          <Box tone="tint" title="Podgląd kontaktów">
            {ids
              .filter(
                (j) =>
                  m.languages[j] === m.segmentCountry && (!matches || j < 5),
              )
              .map((j) => (
                <Entry key={j} title={<Person i={j} />} />
              ))}
          </Box>
        </div>
      </>
    );
  if (id === 40)
    return (
      <>
        <Heading>Scal kontakty</Heading>
        <Note>
          Historia i wykluczenia pozostaną zachowane. Symulacja duplikatu
          wybranej osoby.
        </Note>
        <Table
          head="Pole|Rekord A|Rekord B|Po scaleniu"
          rows={["Osoba", "Firma", "Adres"].map((l, j) => {
            const a = [n, f, email(i)][j],
              b = [n, f + " Sp. z o.o.", "kontakt@demo.example"][j];
            return [
              l,
              a,
              b,
              <Field label={l} options={a === b ? [a] : [a, b]} />,
            ];
          })}
        />
        <B
          primary
          on={() =>
            ask(
              "Potwierdź scalenie",
              {},
              () => {
                p(
                  {
                    companies: m.companies.map((x, j) =>
                      j === i ? m.values["40Firma"] || x : x,
                    ),
                    values: {
                      ...m.values,
                      ["email" + i]: m.values["40Adres"] || email(i),
                    },
                  },
                  "Scalono duplikat",
                );
                go(3);
              },
              "Scal",
            )
          }
        >
          Scal kontakty
        </B>
      </>
    );
  if (id === 41)
    return (
      <>
        <Heading
          actions={
            <B
              add
              on={() =>
                ask("Dodaj firmę", { Firma: "" }, (r) =>
                  p({ affiliations: [...m.affiliations, r.Firma] }),
                )
              }
            >
              Dodaj powiązanie
            </B>
          }
        >
          Powiązania z firmami
        </Heading>
        <Person i={i} />
        <Table
          head="Firma|Rola|Główna"
          rows={m.affiliations.map((x, j) => [
            x,
            roles[j],
            <input
              aria-label={x}
              type="radio"
              checked={m.primary === j}
              onChange={() =>
                p({
                  primary: j,
                  companies: m.companies.map((y, k) => (k === i ? x : y)),
                })
              }
            />,
          ])}
        />
        <B to={3}>Wróć do kontaktu</B>
      </>
    );
  if (id === 33)
    return (
      <>
        <Heading
          actions={
            <B
              add
              on={() =>
                ask("Dodaj pole", { Nazwa: "" }, (r) =>
                  p({ fieldNames: [...m.fieldNames, r.Nazwa] }, "Dodano pole"),
                )
              }
            >
              Dodaj pole
            </B>
          }
        >
          Pola własne
        </Heading>
        <Side
          rail={
            <Box tone="tint" title="Edytuj pole">
              <F
                label="Nazwa"
                value={m.fieldNames[tab]}
                change={(v) =>
                  p({
                    fieldNames: m.fieldNames.map((x, j) => (tab === j ? v : x)),
                  })
                }
              />
              <Field
                label="Typ pola"
                options={["Lista wyboru", "Tekst", "Liczba", "Data"]}
              />
              <Field label="Opcje" init="Wysoki, Średni, Niski" />
              <B primary on={() => notify("Zapisano zmiany")}>
                Zapisz zmiany
              </B>
            </Box>
          }
        >
          <Table
            head="Pole|Użycie|Akcja"
            rows={m.fieldNames.map((x, j) => [
              x,
              284 - j * 13,
              <Link on={() => T(j)}>Edytuj</Link>,
            ])}
          />
        </Side>
      </>
    );
  return (
    <>
      <Heading
        actions={
          <B
            add
            on={() =>
              ask("Nowe wykluczenie", { "Numer kontaktu 1–8": "" }, (r) => {
                const j = Number(Object.values(r)[0]) - 1;
                if (j >= 0 && j < 8 && !m.blocks.includes(j))
                  p({ blocks: [...m.blocks, j] }, "Dodano blokadę");
                else notify("Niepoprawna lub zablokowana osoba");
              })
            }
          >
            Dodaj wykluczenie
          </B>
        }
      >
        Wykluczenia
      </Heading>
      <SearchBox value={q} on={Q} />
      <Table
        head="Adres|Powód|Źródło|Akcja"
        rows={m.blocks
          .filter((j) => email(j).includes(q))
          .map((j) => [
            email(j),
            j < 3 ? "Rezygnacja" : "Blokada ręczna",
            j < 3 ? "Odbiorca" : "Adam",
            j < 3 ? (
              <Tag>Stała</Tag>
            ) : (
              <B
                on={() =>
                  ask(
                    "Usunąć blokadę ręczną?",
                    {},
                    () =>
                      p(
                        { blocks: m.blocks.filter((x) => x !== j) },
                        "Usunięto blokadę",
                      ),
                    "Usuń",
                    email(j),
                  )
                }
              >
                Usuń blokadę
              </B>
            ),
          ])}
      />
    </>
  );
}
