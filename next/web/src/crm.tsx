import { agenda, today, nextTask } from "./agenda";
import { campaigns, campaignStatus } from "./campaignStatus";
import { country as countryOf, members } from "./audience";
import { Segments } from "./segments";
import { Affiliations } from "./affiliations";
import { organizations, roleFor, roleKey } from "./companies";
import { Merge, primary, linked, original } from "./merge";
import { ImportContacts } from "./importer";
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
    [segmentFilter, selectSegment] = useState("");
  const q = id === 2 ? m.query : input,
    Q = (v: string) => (id === 2 ? p({ query: v }) : setInput(v));
  const i = m.person,
    n = m.contactNames[i],
    f = m.companies[i],
    ids = m.contactNames
      .map((_, j) => j)
      .filter((j) => !m.values["merged:" + j]);
  const address = (j: number) => (id === 28 ? original(m, j) : primary(m, j));
  const notes = m.contactNotes[i] ?? [],
    [org, G] = useState("Wszystkie"),
    [blocked, Z] = useState("Wszystkie"),
    [country, K] = useState("Dowolny");
  const selectedGroup = m.audiences.find((g) => g.name === segmentFilter);
  const groupIds = members(m, selectedGroup);
  const filtered = ids.filter(
    (j) =>
      (!selectedGroup || groupIds.includes(j)) &&
      (m.contactNames[j] + m.companies[j])
        .toLowerCase()
        .includes(q.toLowerCase()) &&
      (org === "Wszystkie" || m.companies[j] === org) &&
      (country === "Dowolny" || countryOf(m, j) === country) &&
      (blocked === "Wszystkie" ||
        linked(m, j).some((k) => m.blocks.includes(k)) ===
          (blocked === "Zablokowane")) &&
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
            companies: [
              ...m.companies.slice(0, m.contactNames.length),
              r.Firma,
              ...m.companies.slice(m.contactNames.length),
            ],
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
  if (id === 1) {
    const date = today(m),
      plan = agenda(m).filter((x) => x.date === date && !x.done),
      active = campaigns.filter(
        (name, i) => campaignStatus(m, name, i) === "Aktywna",
      );
    const calendar = () => {
      p({ day: date });
      go(32);
    };
    const schedule = (
      <Box
        title="Dzisiejszy plan"
        action={<Link on={calendar}>Zobacz kalendarz →</Link>}
      >
        {!plan.length && <p>Brak zadań na dziś</p>}
        {plan.slice(0, 5).map((x) => (
          <div className="event" key={x.i}>
            <b>{x.time}</b>
            <Link on={calendar}>{x.title}</Link>
            <Gap />
            <button
              className="link"
              aria-label={"Ukończ: " + x.title}
              onClick={() => p({ done: toggle(m.done, x.i) })}
            >
              <CheckCircle />
            </button>
          </div>
        ))}
      </Box>
    );
    return (
      <>
        {!m.demo && (
          <Note>
            Pracujesz w pustej przestrzeni. <Link to={58}>Pierwsze kroki</Link>
          </Note>
        )}
        <div className="brief">
          <div>
            <b>
              {new Date(date + "T12:00").toLocaleDateString("pl", {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}
            </b>
            <h1>Poranny briefing</h1>
          </div>
          {["Odpowiedzi", "Zadania", "Kampanie"].map((x, j) => (
            <button
              key={x}
              onClick={() => (j === 1 ? calendar() : go([11, 32, 5][j]))}
            >
              <span>
                {[<Mail />, <CalendarDays />, <Megaphone />][j]} {x}
                <strong>
                  {
                    [
                      m.inbox.filter((k) => m.unread.includes(k)).length,
                      plan.length,
                      active.length,
                    ][j]
                  }
                </strong>
              </span>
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
                      {[
                        "Dziękuję za zaktualizowaną ofertę. Omówimy…",
                        "Czy 4 lutego pasuje na warsztaty wdrożeniowe?",
                        "Przesyłam finalne kreacje do kampanii.",
                        "Chciałbym porozmawiać o kolejnym etapie.",
                        "Kiedy możemy ustalić termin?",
                      ][j] ?? subjects[j]}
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
              {schedule}
              <Box
                title="Aktywne kampanie"
                action={<Link to={5}>Zobacz kampanie →</Link>}
              >
                {active.length ? (
                  active.slice(0, 3).map((name) => (
                    <Entry key={name} title={name}>
                      <Tag>Aktywna</Tag>
                    </Entry>
                  ))
                ) : (
                  <p>Brak aktywnych kampanii</p>
                )}
              </Box>
              {!m.edge && (
                <Note>
                  Wysyłka wstrzymana · <Link to={20}>Sprawdź usługę</Link>
                </Note>
              )}
            </div>
          </div>
        ) : (
          <div className="two">
            {schedule}
            <div>
              <B to={58}>Skonfiguruj przestrzeń</B>
            </div>
          </div>
        )}
      </>
    );
  }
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
    const all = [
      ...new Set(
        [...m.companies, ...ids.flatMap((j) => organizations(m, j))].filter(
          (x) => x && x !== "—",
        ),
      ),
    ];
    const company = all[tab] || all[0] || "",
      related = ids.filter((j) => organizations(m, j).includes(company)),
      first = related[0];
    return (
      <>
        <Link to={2}>← Kontakty</Link>
        <Heading
          actions={
            <>
              <B
                on={() =>
                  ask("Edytuj firmę", { Nazwa: company }, (r) => {
                    const name = r.Nazwa.trim();
                    if (
                      !name ||
                      name.length > 160 ||
                      all.some(
                        (x) =>
                          x !== company &&
                          x.toLowerCase() === name.toLowerCase(),
                      )
                    )
                      return notify("Nieprawidłowa lub zajęta nazwa");
                    const rename = (v: string) => (v === company ? name : v);
                    const values = { ...m.values };
                    for (const j of related) {
                      values["orgs" + j] = JSON.stringify(
                        organizations(m, j).map(rename),
                      );
                      delete values[roleKey(j, company)];
                      values[roleKey(j, name)] = roleFor(m, j, company);
                    }
                    p(
                      {
                        values,
                        companies: m.companies.map(rename),
                        affiliations: m.affiliations.map(rename),
                      },
                      "Zapisano firmę",
                    );
                  })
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
            options={all}
            change={(v) => T(all.indexOf(v))}
          />
          <B
            add
            on={() =>
              ask("Dodaj firmę", { Nazwa: "" }, (r) => {
                const name = r.Nazwa.trim();
                if (
                  !name ||
                  name.length > 160 ||
                  all.some((x) => x.toLowerCase() === name.toLowerCase())
                )
                  return notify("Nieprawidłowa lub zajęta nazwa");
                p({ companies: [...m.companies, name] });
                T(
                  [
                    ...new Set(
                      [...m.companies, name].filter((x) => x && x !== "—"),
                    ),
                  ].indexOf(name),
                );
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
                <Entry
                  key={j}
                  title={<Person i={j} />}
                  sub={roleFor(m, j, company)}
                >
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
                    const found = ids.filter(
                      (j) => m.contactNames[j] === r["Imię i nazwisko"],
                    );
                    if (found.length !== 1)
                      return notify(
                        "Wybierz jednoznaczny kontakt z listy kontaktów.",
                      );
                    const k = found[0],
                      orgs = organizations(m, k);
                    if (orgs.includes(company) || orgs.length >= 50)
                      return notify("Nie można dodać powiązania.");
                    p(
                      {
                        values: {
                          ...m.values,
                          ["orgs" + k]: JSON.stringify([...orgs, company]),
                        },
                        companies: m.companies.map((v, j) =>
                          j === k && !orgs.length ? company : v,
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
                "Adres|" + (first === undefined ? "—" : address(first)),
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
                {m.audiences.map((group) => (
                  <Entry
                    key={group.name}
                    title={
                      <Link
                        on={() => {
                          selectSegment(group.name);
                          C("");
                          S("");
                          Q("");
                          G("Wszystkie");
                          K("Dowolny");
                          Z("Wszystkie");
                        }}
                      >
                        {group.name}
                      </Link>
                    }
                  >
                    {members(m, group).length}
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
          {selectedGroup && (
            <Link on={() => selectSegment("")}>{selectedGroup.name} ×</Link>
          )}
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
              options={[
                "Dowolny",
                ...new Set(ids.map((j) => countryOf(m, j)).filter(Boolean)),
              ]}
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
                selectSegment("");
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
                countryOf(m, j) || "—",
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
                <small>{roleFor(m, i, f)}</small>
              </div>
            </Row>
            <Entry title={f}>
              <Link to={41}>Firmy</Link>
            </Entry>
            <Box title="Dane kontaktowe">
              <p>{address(i)}</p>
              {linked(m, i)
                .filter((j) => original(m, j) !== address(i))
                .map((j) => (
                  <small key={j}>{original(m, j)}</small>
                ))}
              {linked(m, i).length === 1 &&
                !m.blocks.includes(i) &&
                !m.stopped.includes(i) && (
                  <Link
                    on={() =>
                      ask("Zmień główny adres", { Adres: address(i) }, (r) =>
                        p(
                          { values: { ...m.values, ["email" + i]: r.Adres } },
                          "Zmieniono adres",
                        ),
                      )
                    }
                  >
                    Zmień adres
                  </Link>
                )}
              <Entry title="Język">{m.languages[i]}</Entry>
              <Entry title="Opiekun">Adam</Entry>
              <Entry title="Status">
                {linked(m, i).some(
                  (k) => m.blocks.includes(k) || m.stopped.includes(k),
                ) ? (
                  <Tag warn>Wstrzymano</Tag>
                ) : (
                  <Tag>Aktywny</Tag>
                )}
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
              <Box title="Zadania kontaktu">
                {agenda(m)
                  .filter(
                    (x) =>
                      x.person !== undefined && linked(m, i).includes(x.person),
                  )
                  .map((x) => (
                    <Entry
                      key={x.i}
                      title={x.title}
                      sub={[x.date, x.time].join(" · ")}
                    >
                      <Link
                        on={() => {
                          p({ day: x.date });
                          go(32);
                        }}
                      >
                        {x.done ? "Ukończone" : "Plan dnia"}
                      </Link>
                    </Entry>
                  ))}
                <B
                  on={() => {
                    p({ day: today(m) });
                    go(32);
                  }}
                >
                  Kalendarz
                </B>
              </Box>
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
              <p>{nextTask(m, i)}</p>
              <B
                primary
                on={() => {
                  p({ day: today(m) });
                  go(60);
                }}
              >
                Dodaj zadanie
              </B>
            </Box>
            <p />
            <B to={38}>Napisz wiadomość · {m.languages[i]}</B>
          </aside>
        </div>
      </>
    );
  if (id === 4 || id === 59) return <ImportContacts />;
  if (id === 31) return <Segments />;
  if (id === 40) return <Merge />;
  if (id === 41) return <Affiliations />;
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
                k={"fieldType" + tab}
                options={["Lista wyboru", "Tekst", "Liczba", "Data"]}
              />
              <Field
                k={"fieldOptions" + tab}
                label="Opcje"
                init="Wysoki, Średni, Niski"
              />
              <B primary on={() => notify("Zapisano zmiany")}>
                Zapisz zmiany
              </B>
            </Box>
          }
        >
          <Table
            head="Pole|Typ|Użycie|Akcja"
            rows={m.fieldNames.map((x, j) => [
              x,
              m.values["fieldType" + j] || "Lista wyboru",
              Math.max(0, 284 - j * 13),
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
              ask(
                "Nowe wykluczenie",
                { ["Numer kontaktu 1–" + m.contactNames.length]: "" },
                (r) => {
                  const j = Number(Object.values(r)[0]) - 1;
                  if (
                    Number.isInteger(j) &&
                    j >= 0 &&
                    j < m.contactNames.length &&
                    !m.blocks.includes(j)
                  )
                    p({ blocks: [...m.blocks, j] }, "Dodano blokadę");
                  else notify("Niepoprawna lub zablokowana osoba");
                },
              )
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
          .filter((j) => address(j).includes(q))
          .map((j) => [
            address(j),
            m.optOuts.includes(j) ? "Rezygnacja" : "Blokada ręczna",
            m.optOuts.includes(j) ? "Odbiorca" : "Adam",
            m.optOuts.includes(j) ? (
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
                    address(j),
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
