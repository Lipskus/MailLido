import { members } from "./audience";
import { linked, primary, original } from "./merge";
import { RichEditor } from "./rich";
import { RichPreview, Signature } from "./editor";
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
  type CampaignState,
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
import { Send, Clock, Plus } from "lucide-react";
import { campaigns, campaignStatus } from "./campaignStatus";
export function Campaigns() {
  const { id, m, p, go, ask, notify } = useApp(),
    [q, Q] = useState(""),
    [tab, T] = useState(0),
    [show, S] = useState(false),
    [index, J] = useState(0);
  const languages = Object.keys(m.drafts),
    step = id - 6,
    update = (x: Partial<typeof m>) => p({ ...x, approved: false });
  const address = (i: number) => primary(m, i).trim().toLowerCase();
  const dedup = new Set<string>();
  const localKey = (k: string) =>
    /^[12][A-Z]{2}$/.test(k) ||
    k.startsWith("8Odstęp") ||
    k.startsWith("8Strefa") ||
    k.startsWith("subject:");
  const capture = (v: typeof m): CampaignState => ({
    drafts: v.drafts,
    rich: v.rich ?? {},
    segment: v.segment,
    topic: v.topic,
    groups: v.groups,
    days: v.days,
    start: v.start,
    end: v.end,
    limit: v.limit,
    lang: v.lang,
    tracking: v.tracking,
    selected: v.selected,
    extra: Object.fromEntries(
      Object.entries(v.values).filter(([k]) => localKey(k)),
    ),
  });
  const store = { ...m.campaignStore, [m.campaign]: capture(m) };
  const all = Array.from(
    new Set([
      ...(m.demo ? campaigns : []),
      ...Object.keys(store).filter(Boolean),
    ]),
  );
  function choose(name: string, source?: string, route = 6) {
    name = name.trim();
    if (!name || (source !== undefined && all.includes(name)))
      return notify("Wpisz unikalną nazwę kampanii");
    const draft =
      source === ""
        ? {
            ...capture(initial),
            topic: "",
            segment: m.segment,
            drafts: { PL: "", EN: "", DE: "" },
            selected: [],
            groups: [true, false, false],
          }
        : Object.hasOwn(store, source ?? name)
          ? store[source ?? name]
          : capture(initial);
    const { extra, ...fields } = draft;
    if (source !== undefined || m.campaign !== name)
      update({
        ...fields,
        rich: fields.rich ?? {},
        tracking: m.edge && fields.tracking,
        campaign: name,
        campaignStore: { ...store, [name]: draft },
        values: {
          ...Object.fromEntries(
            Object.entries(m.values).filter(([k]) => !localKey(k)),
          ),
          ...extra,
        },
      });
    go(route);
  }
  const [author, Author] = useState("Wszyscy"),
    [segment, Segment] = useState("Wszystkie");
  const segments = [m.segment, "Produkcja PL", "Klienci"];
  const statuses = [
    "Wszystkie",
    "Aktywna",
    "Wstrzymana",
    "Zakończona",
    "Szkic",
  ];
  const visible = all
    .map((name, i) => ({
      name,
      i,
      who: i % 2 ? "Marta" : "Adam",
      group: segments[i % 3],
      status: campaignStatus(m, name, i),
    }))
    .filter(
      (x) =>
        x.name.toLowerCase().includes(q.toLowerCase()) &&
        (!tab || x.status === statuses[tab]) &&
        (author === "Wszyscy" || author === x.who) &&
        (segment === "Wszystkie" || segment === x.group),
    );
  const segmentIds = members(
    m,
    m.audiences.find((g) => g.name === m.segment),
  );
  const importedIds = m.contactNames
    .map((_, j) => j)
    .filter((j) => m.values["source" + j] && !m.values["merged:" + j]);
  const candidates = m.contactNames
    .map((_, i) => i)
    .filter((i) => !m.values["merged:" + i])
    .filter(
      (i) =>
        (m.groups[0] && m.selected.includes(i)) ||
        (m.groups[1] && segmentIds.includes(i)) ||
        (m.groups[2] && importedIds.includes(i)),
    );
  const unique = candidates.filter((i) => {
    const key = address(i);
    if (dedup.has(key)) return false;
    dedup.add(key);
    return true;
  });
  function exclusions(ids: number[]) {
    const blocked = new Set(
      ids.map((i) => original(m, i).trim().toLowerCase()),
    );
    for (const i of candidates)
      if (linked(m, i).some((j) => ids.includes(j))) blocked.add(address(i));
    return blocked;
  }
  const blocks = exclusions(m.blocks),
    stops = exclusions(m.stopped);
  const recipients = unique.filter(
    (i) => !blocks.has(address(i)) && !stops.has(address(i)),
  );
  const missing = languages.filter((l) => !m.drafts[l].trim()),
    ready =
      !missing.length &&
      m.sender &&
      m.edge &&
      !!recipients.length &&
      m.days.length > 0 &&
      !!m.start &&
      !!m.end &&
      m.start < m.end &&
      Number(m.values["8Odstęp (min)"] ?? 5) > 0 &&
      m.limit > 0 &&
      !!m.topic.trim();
  const subjectKey = "subject:" + tab + ":" + m.lang;
  const subject = m.values[subjectKey] ?? m.topic;
  const docKey = String(id === 7 ? tab : 0) + ":" + m.lang;
  const body =
    id === 7 && tab ? m.values[tab + m.lang] || "" : m.drafts[m.lang];
  const resolve = (v: string) =>
    v.replace(/{{(firma|imię)}}/g, (_, key) =>
      key === "firma"
        ? (m.companies[index] ?? "")
        : (m.contactNames[index] || "").split(" ")[0],
    );
  const preview = resolve(body);
  if (id === 5)
    return (
      <>
        <Heading
          actions={
            <>
              <B to={39}>Szablony</B>
              <B
                on={() =>
                  csv(
                    "kampanie",
                    visible.map((x) => [x.name, x.group, x.who, x.status]),
                  )
                }
              >
                Eksportuj raport
              </B>
              <B
                primary
                add
                on={() =>
                  ask(
                    "Utwórz kampanię",
                    { Nazwa: "" },
                    (r) => {
                      choose(r.Nazwa, "");
                    },
                    "Utwórz",
                  )
                }
              >
                Utwórz kampanię
              </B>
            </>
          }
        >
          Zarządzanie kampaniami
        </Heading>
        <Row>
          <SearchBox value={q} on={Q} />
          <F
            label="Status"
            value={statuses[tab]}
            options={statuses}
            change={(v) => T(statuses.indexOf(v))}
          />
          <F
            label="Właściciel"
            value={author}
            options={["Wszyscy", "Adam", "Marta"]}
            change={Author}
          />
          <F
            label="Segment"
            value={segment}
            options={["Wszystkie", ...new Set(segments)]}
            change={Segment}
          />
          <B
            on={() => {
              T(0);
              Author("Wszyscy");
              Segment("Wszystkie");
              Q("");
            }}
          >
            Wyczyść filtry
          </B>
        </Row>
        <Table
          head="Kampania|Segment|Status|Postęp|Wysyłki|Odpowiedzi|Utworzona|Akcje"
          rows={visible.map(({ name, i, status, group }) => [
            <Link on={() => choose(name)}>
              <Send />
              {name}
            </Link>,
            group,
            <Tag warn={status === "Wstrzymana"}>{status}</Tag>,
            <progress
              max={100}
              value={
                !m.demo || i >= campaigns.length
                  ? 0
                  : [68, 100, 100, 34, 68, 100, 44][i]
              }
            />,
            !m.demo || i >= campaigns.length ? 0 : 2720 + i * 351,
            !m.demo || i >= campaigns.length ? 0 : 187 - i * 22,
            !m.demo || i >= campaigns.length ? "Dziś" : 21 - i + " sty",
            <Row>
              <Link on={() => choose(name, undefined, 10)}>Wyniki</Link>
              {["Aktywna", "Wstrzymana"].includes(status) && (
                <Link
                  on={() =>
                    p({
                      pausedNames:
                        status === "Wstrzymana"
                          ? m.pausedNames.filter((x) => x !== name)
                          : [...m.pausedNames, name],
                    })
                  }
                >
                  {status === "Wstrzymana" ? "Wznów" : "Pauza"}
                </Link>
              )}
              <Link
                on={() =>
                  ask(
                    "Klonuj kampanię",
                    { Nazwa: name + " · kopia" },
                    (r) => choose(r.Nazwa, name),
                    "Klonuj",
                  )
                }
              >
                Klonuj
              </Link>
            </Row>,
          ])}
        />
      </>
    );
  if (id === 10)
    return (
      <>
        <Heading actions={<B to={5}>Szczegóły kampanii</B>}>
          {m.campaign}
        </Heading>
        <div className="stats">
          {["144 / 200", "72%", "6", "28", "11"].map((x, i) => (
            <div key={x}>
              {
                [
                  "Przyjęto SMTP",
                  "Postęp",
                  "Odbicia",
                  "Otwarcia",
                  "Kliknięcia",
                ][i]
              }
              <strong>{x}</strong>
            </div>
          ))}
        </div>
        <Tabs
          items={["Rejestr doręczeń", "Treść", "Historia"]}
          value={tab}
          on={T}
        />
        {tab === 0 ? (
          <>
            <SearchBox value={q} on={Q} />
            <Table
              head="Odbiorca|E-mail|Wynik SMTP|Szczegóły|Data"
              rows={names.flatMap((x, j) =>
                x.toLowerCase().includes(q.toLowerCase())
                  ? [
                      [
                        <Person i={j} />,
                        email(j),
                        j === 2 ? (
                          <Link to={46}>
                            {m.values.result || "Wynik niejednoznaczny"}
                          </Link>
                        ) : (
                          <Tag>Przyjęto</Tag>
                        ),
                        j === 2 ? "Timeout" : "250 OK",
                        "22 sty 10:0" + j,
                      ],
                    ]
                  : [],
              )}
            />
          </>
        ) : tab === 1 ? (
          <pre>{preview}</pre>
        ) : (
          <DetailList
            title="Historia"
            lines={["Wysłano partię|10:00", ...m.log]}
          />
        )}
      </>
    );
  if (id === 39)
    return (
      <>
        <Heading
          actions={
            <B
              add
              on={() =>
                ask("Nowy szablon", { Nazwa: "", Treść: "" }, (r) =>
                  p(
                    {
                      values: {
                        ...m.values,
                        template: r.Nazwa,
                        content: r.Treść,
                      },
                    },
                    "Dodano szablon",
                  ),
                )
              }
            >
              Nowy szablon
            </B>
          }
        >
          Szablony wiadomości
        </Heading>
        <Tabs
          items={["Moje szablony", "Szablony zespołu", "Biblioteka MailLido"]}
          value={tab}
          on={T}
        />
        <Side
          rail={
            <Box tone="tint" title="Podgląd szablonu">
              <h3>{m.values.template || campaigns[index]}</h3>
              <pre>{m.values.content || initial.drafts.PL}</pre>
              <B
                primary
                on={() => {
                  update({
                    topic: m.values.template || campaigns[index],
                    rich: Object.fromEntries(
                      Object.entries(m.rich).filter(
                        ([key]) => key !== "0:" + m.lang,
                      ),
                    ),
                    drafts: {
                      ...m.drafts,
                      [m.lang]: m.values.content || initial.drafts.PL,
                    },
                  });
                  go(7);
                }}
              >
                Użyj szablonu
              </B>
            </Box>
          }
        >
          <SearchBox value={q} on={Q} />
          <Table
            head="Nazwa|Język|Wersja|Zmodyfikowano"
            rows={campaigns.flatMap((x, j) =>
              x.toLowerCase().includes(q.toLowerCase()) &&
              (tab === 0 || j % 2 === tab - 1)
                ? [
                    [
                      <Link on={() => J(j)}>{x}</Link>,
                      langs[j],
                      "v" + (j + 1) + ".0",
                      times[j],
                    ],
                  ]
                : [],
            )}
          />
        </Side>
      </>
    );
  if (id === 46)
    return (
      <>
        <Heading actions={<B to={10}>Wróć do rejestru</B>}>
          Niepewny wynik SMTP
        </Heading>
        <Side
          rail={
            <Box title="Ręczna weryfikacja" tone="tint">
              <Field
                label="Wynik"
                options={[
                  "Do ręcznej analizy",
                  "Potwierdzono przyjęcie",
                  "Odrzucono",
                ]}
              />
              <Field label="Ustalenia" type="area" />
              <B
                primary
                on={() => {
                  p(
                    {
                      values: {
                        ...m.values,
                        result: m.values["46Wynik"] || "Do ręcznej analizy",
                      },
                    },
                    "Zapisano weryfikację",
                  );
                  go(10);
                }}
              >
                Zapisz wynik weryfikacji
              </B>
            </Box>
          }
        >
          <DetailList
            title="Szczegóły wysyłki"
            lines={[
              "Temat|Harmonogram spotkania",
              "Odbiorca|" + email(2),
              "Serwer|smtp.example",
              "ID próby|SMTP-784921",
            ]}
          />
          <DetailList
            title="Przebieg próby"
            lines={[
              "10:17 · Połączenie TLS|SMTP 220",
              "10:17 · Przekazano treść|SMTP 354",
            ]}
          />
          <Note>10:18 · Brak potwierdzenia. Nie ponowiono automatycznie.</Note>
        </Side>
      </>
    );
  const stepNames = ["Odbiorcy", "Treść", "Harmonogram", "Sprawdzenie"];
  return (
    <>
      <Link to={5}>Kampanie / {m.campaign}</Link>
      <Heading>
        {m.campaign} / {stepNames[step]}
      </Heading>
      <div className="steps">
        {stepNames.map((x, j) => (
          <button
            key={x}
            onClick={() => go(j + 6)}
            aria-current={j === step ? "step" : undefined}
          >
            <b>{j < step ? "✓" : j + 1}</b>
            {x}
          </button>
        ))}
      </div>
      <p>
        {
          [
            "Wybierz źródła odbiorców i sprawdź wykluczenia przed wysyłką.",
            "Przygotuj treść wiadomości w wybranych wersjach językowych.",
            "Ustaw dni i godziny wysyłki, strefę czasową oraz limity.",
            "Zweryfikuj ustawienia i usuń blokady przed zaplanowaniem.",
          ][step]
        }
      </p>
      {step === 0 && (
        <Side
          rail={
            <Box
              tone="tint"
              title={"Podgląd odbiorców (" + recipients.length + ")"}
            >
              {recipients.map((j) => (
                <Entry key={j} title={m.companies[j]} sub={m.contactNames[j]}>
                  {m.languages[j]}
                </Entry>
              ))}
              <Link to={2}>Wybierz kontakty →</Link>
            </Box>
          }
        >
          <Box
            title="Źródła odbiorców"
            action={<Link to={31}>Grupy i segmenty</Link>}
          >
            {[
              "Wybrane kontakty",
              "Segment · " + (m.segment || "Nie wybrano"),
              "Zaimportowane kontakty",
            ].map((x, j) => (
              <Entry
                key={j}
                title={
                  <Toggle
                    label={x}
                    value={m.groups[j]}
                    on={() =>
                      update({
                        groups: m.groups.map((v, k) => (k === j ? !v : v)),
                      })
                    }
                  />
                }
              >
                {[m.selected.length, segmentIds.length, importedIds.length][j]}
              </Entry>
            ))}
          </Box>
          <Box title="Wykluczenia">
            <Entry title="Unikalne adresy przed wykluczeniami">
              {unique.length}
            </Entry>
            <Entry title="Rezygnacje i blokady">
              {unique.filter((x) => blocks.has(address(x))).length}
              <Link to={28}>Zobacz listę</Link>
            </Entry>
            <Entry title="Odpowiedzi · zatrzymano">
              {
                unique.filter(
                  (x) => !blocks.has(address(x)) && stops.has(address(x)),
                ).length
              }
            </Entry>
            <Entry title="Odbiorcy po wykluczeniach">
              <h2>{recipients.length}</h2>
            </Entry>
          </Box>
        </Side>
      )}
      {step === 1 && (
        <div className="three">
          <Box title="Sekwencja">
            {["Pierwsza wiadomość", "Po 3 dniach", "Po 7 dniach"].map(
              (s, j) => (
                <Entry
                  key={s}
                  title={
                    <Link on={() => T(j)}>
                      {j + 1} · {s}
                    </Link>
                  }
                >
                  {tab === j && <Tag>Edycja</Tag>}
                </Entry>
              ),
            )}
            <p />
            <B to={39}>Szablony</B>
          </Box>
          <div>
            <Tabs
              items={languages}
              value={languages.indexOf(m.lang)}
              on={(j) => p({ lang: languages[j] })}
            />
            <F
              label="Temat"
              value={subject}
              change={(topic) =>
                update({
                  values: { ...m.values, [subjectKey]: topic },
                  ...(m.lang === "PL" && !tab ? { topic } : {}),
                })
              }
            />
            <RichEditor
              key={m.campaign + ":" + docKey}
              text={body}
              doc={m.rich[docKey]}
              change={(v, doc) =>
                update({
                  rich: { ...m.rich, [docKey]: doc },
                  ...(tab
                    ? { values: { ...m.values, [tab + m.lang]: v } }
                    : { drafts: { ...m.drafts, [m.lang]: v } }),
                })
              }
            />
            <B
              on={() =>
                ask(
                  "Podgląd wiadomości",
                  {},
                  () => {},
                  "Zamknij podgląd",
                  preview + "\n" + (m.signature[m.lang] || m.signature.PL),
                )
              }
            >
              Podgląd
            </B>
            <B
              disabled={!preview.trim()}
              on={() =>
                p(
                  { sent: ["Test · " + subject + " | " + preview, ...m.sent] },
                  "Test zapisano w wysłanych · bez wysyłki",
                )
              }
            >
              Wyślij test
            </B>
          </div>
          <Box tone="tint" title="Podgląd odbiorcy">
            <F
              label="Osoba"
              options={m.contactNames}
              value={m.contactNames[index]}
              change={(v) => J(m.contactNames.indexOf(v))}
            />
            <Entry title="Firma">{m.companies[index]}</Entry>
            <h3>{subject.replaceAll("{{firma}}", m.companies[index])}</h3>
            <pre tabIndex={0} role="region" aria-label="Podgląd treści">
              {m.rich[docKey] ? (
                <RichPreview doc={m.rich[docKey]} resolve={resolve} />
              ) : (
                preview
              )}
            </pre>
            <pre>
              <Signature m={m} lang={m.lang} />
            </pre>
          </Box>
        </div>
      )}
      {step === 2 && (
        <Side
          rail={
            <Box tone="tint" title="Ustawienia wysyłki">
              <Field
                label="Strefa czasowa"
                options={["Europe/Warsaw", "Europe/Berlin", "UTC"]}
              />
              <F
                label="Limit dzienny"
                type="number"
                value={String(m.limit)}
                change={(v) => update({ limit: Number(v) })}
              />
              <Field label="Odstęp (min)" init="5" type="number" />
              <Toggle
                label="Śledzenie otwarć i kliknięć"
                value={m.tracking}
                on={() =>
                  m.edge
                    ? update({ tracking: !m.tracking })
                    : notify("Usługa niedostępna")
                }
              />
            </Box>
          }
        >
          <Box title="Dni wysyłki">
            <Row>
              {["Pon", "Wt", "Śr", "Czw", "Pt", "Sob", "Ndz"].map((x, j) => (
                <Toggle
                  key={x}
                  label={x}
                  value={m.days.includes(j)}
                  on={() => update({ days: toggle(m.days, j) })}
                />
              ))}
            </Row>
          </Box>
          <Box title="Godziny wysyłki">
            <Row>
              <F
                label="Od"
                type="time"
                value={m.start}
                change={(start) => update({ start })}
              />
              <F
                label="Do"
                type="time"
                value={m.end}
                change={(end) => update({ end })}
              />
            </Row>
            {m.days
              .slice()
              .sort()
              .map((j) => (
                <Entry
                  key={j}
                  title={["Pon", "Wt", "Śr", "Czw", "Pt", "Sob", "Ndz"][j]}
                >
                  <div className="timebar">
                    <span
                      style={{
                        marginLeft:
                          (Number(m.start.slice(0, 2)) / 24) * 100 + "%",
                        width:
                          (Math.max(
                            1,
                            Number(m.end.slice(0, 2)) -
                              Number(m.start.slice(0, 2)),
                          ) /
                            24) *
                            100 +
                          "%",
                      }}
                    >
                      {m.start} – {m.end}
                    </span>
                  </div>
                </Entry>
              ))}
          </Box>
        </Side>
      )}
      {step === 3 && (
        <Side
          rail={
            <Box title="Podsumowanie kampanii" tone="tint">
              <Entry title="Odbiorcy">{recipients.length}</Entry>
              <Entry title="Kampania">{m.campaign}</Entry>
              <Entry title="Języki">{languages.join(", ")}</Entry>
              <Entry title="Limit">{m.limit}</Entry>
              <Entry title="Śledzenie">{m.tracking ? "Tak" : "Nie"}</Entry>
              <Note ok={ready}>
                {ready
                  ? "Gotowa do zatwierdzenia"
                  : "Usuń blokady przed uruchomieniem"}
              </Note>
              <B
                primary
                disabled={!ready || m.approved}
                on={() =>
                  ask(
                    "Zaplanować kampanię demo?",
                    {},
                    () =>
                      p(
                        { approved: true },
                        "Zaplanowano bez rzeczywistej wysyłki",
                      ),
                    "Zaplanuj",
                  )
                }
              >
                {m.approved ? "Zaplanowano" : "Zatwierdź i zaplanuj"}
              </B>
            </Box>
          }
        >
          <Box title="Wynik sprawdzenia">
            {(!m.start ||
              !m.end ||
              m.start >= m.end ||
              !m.days.length ||
              m.limit < 1 ||
              Number(m.values["8Odstęp (min)"] ?? 5) <= 0) && (
              <Note>
                Popraw godziny, dni, odstęp i limit.{" "}
                <Link to={8}>Popraw harmonogram</Link>
              </Note>
            )}
            {missing.map((l) => (
              <Entry key={l} title={"Brak języka " + l}>
                <Link
                  on={() => {
                    p({ lang: l });
                    go(7);
                  }}
                >
                  Dodaj wersję {l}
                </Link>
              </Entry>
            ))}
            {!m.sender && (
              <Entry title="Brak adresu nadawcy">
                <Link to={18}>Ustaw nadawcę</Link>
              </Entry>
            )}
            {!m.edge && <Link to={20}>Przywróć usługę publiczną</Link>}
            <Entry title={"Odbiorcy: " + recipients.length}>
              <Link to={6}>Sprawdź</Link>
            </Entry>
            <Entry title={m.topic || "Brak tematu"}>
              <Link to={7}>Edytuj treść</Link>
            </Entry>
            <Entry
              title={m.start + " – " + m.end + " · " + m.days.length + " dni"}
            >
              <Link to={8}>Harmonogram</Link>
            </Entry>
          </Box>
        </Side>
      )}
      <div className="footer">
        <B on={() => notify("Szkic zapisany w tej karcie")}>Zapisz szkic</B>
        <Gap />
        <B to={id - 1}>← Wstecz</B>
        {id < 9 ? (
          <B primary to={id + 1}>
            Dalej: {stepNames[step + 1]} →
          </B>
        ) : (
          <B on={() => notify(ready ? "Gotowa" : "Wymaga poprawy")}>
            Sprawdź ponownie
          </B>
        )}
      </div>
    </>
  );
}
