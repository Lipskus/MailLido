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
const phases = [
  "Nowe",
  "Analiza",
  "Oferta",
  "Negocjacje",
  "Wygrane",
  "Przegrane",
];
export function Sales() {
  const { m, p, id, go, ask, notify } = useApp(),
    [tab, T] = useState(0),
    [day, D] = useState(Number(m.day.slice(-2))),
    [month, M] = useState(
      (Number(m.day.slice(0, 4)) - 2025) * 12 + Number(m.day.slice(5, 7)) - 1,
    ),
    [q, Q] = useState(""),
    [owner, O] = useState("Wszyscy");
  if (id === 60)
    return (
      <>
        <Heading actions={<B to={32}>Anuluj</B>}>Nowe zadanie</Heading>
        <Side
          rail={
            <Box title="Powiązania" tone="tint">
              <Person i={m.person} />
              <Entry title={m.companies[m.person]}>
                <Link to={14}>Szansa</Link>
              </Entry>
              <Field
                label="Przypomnienie"
                options={["15 minut wcześniej", "1 godzinę wcześniej", "Brak"]}
              />
            </Box>
          }
        >
          <Field label="Tytuł" init="Przygotować ofertę dla Northline" />
          <Field label="Opis" type="area" />
          <Field label="Wykonawca" options={["Adam", "Marta"]} />
          <div className="formgrid">
            <Field label="Termin" type="date" init={m.day} />
            <Field label="Godzina" type="time" init="11:00" />
          </div>
          <B
            primary
            on={() => {
              const date = m.values["60Termin"] ?? m.day,
                time = m.values["60Godzina"] ?? "11:00";
              if (!date || !time || !(m.values["60Tytuł"] ?? "default").trim())
                return notify("Podaj tytuł, termin i godzinę");
              p(
                {
                  day: date,
                  events: {
                    ...m.events,
                    [m.jobs.length]: {
                      date,
                      time,
                      owner: m.values["60Wykonawca"] || "Adam",
                      description: m.values["60Opis"] || "",
                      reminder:
                        m.values["60Przypomnienie"] || "15 minut wcześniej",
                    },
                  },
                  values: Object.fromEntries(
                    Object.entries(m.values).filter(
                      ([k]) => !k.startsWith("60"),
                    ),
                  ),
                  jobs: [
                    ...m.jobs,
                    m.values["60Tytuł"] || "Przygotować ofertę dla Northline",
                  ],
                },
                "Dodano zadanie",
              );
              go(32);
            }}
          >
            Utwórz zadanie
          </B>
        </Side>
      </>
    );
  if (id === 32) {
    const date = new Date(2025, month, 1),
      len = new Date(2025, month + 1, 0).getDate();
    const iso = (d: number) =>
      [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(d).padStart(2, "0"),
      ].join("-");
    return (
      <>
        <Heading
          actions={
            <>
              <B
                on={() => {
                  M(month - 1);
                  D(1);
                }}
              >
                ←
              </B>
              <B
                on={() => {
                  M(0);
                  D(21);
                }}
              >
                Dziś
              </B>
              <B
                on={() => {
                  M(month + 1);
                  D(1);
                }}
              >
                →
              </B>
              <B primary add to={60}>
                Dodaj wydarzenie
              </B>
            </>
          }
        >
          Kalendarz ·{" "}
          {date.toLocaleDateString("pl", { month: "long", year: "numeric" })}
        </Heading>
        <Side
          rail={
            <Box title={"Plan dnia · " + day}>
              <Tabs items={["Plan", "Ukończone"]} value={tab} on={T} />
              {m.jobs.map((t, i) => {
                const event = m.events[i];
                return (
                  (event?.date ?? "2025-01-21") === iso(day) &&
                  (!tab || m.done.includes(i)) && (
                    <Entry
                      key={i}
                      title={
                        <Toggle
                          label={t}
                          value={m.done.includes(i)}
                          on={() => p({ done: toggle(m.done, i) })}
                        />
                      }
                      sub={
                        event
                          ? [
                              event.time,
                              event.owner,
                              event.reminder,
                              event.description,
                            ]
                              .filter(Boolean)
                              .join(" · ")
                          : ["09:00", "11:00", "13:00", "15:00"][i] || "11:00"
                      }
                    />
                  )
                );
              })}
              <p />
              <Link to={14}>Powiązana szansa →</Link>
            </Box>
          }
        >
          <div className="calendar">
            {["Pn", "Wt", "Śr", "Czw", "Pt", "So", "Nd"].map((x) => (
              <b key={x}>{x}</b>
            ))}
            {Array.from({ length: (date.getDay() + 6) % 7 }, (_, i) => (
              <span key={"a" + i} />
            ))}
            {Array.from({ length: len }, (_, i) => (
              <button
                key={i}
                className={day === i + 1 ? "selected" : ""}
                onClick={() => {
                  D(i + 1);
                  p({ day: iso(i + 1) });
                }}
              >
                {i + 1}
                {m.jobs.map(
                  (job, k) =>
                    (m.events[k]?.date ?? "2025-01-21") === iso(i + 1) &&
                    !m.done.includes(k) && <Tag key={k}>{job}</Tag>,
                )}
              </button>
            ))}
          </div>
        </Side>
      </>
    );
  }
  if (id === 15) {
    const values = [
      46, 69, 80, 57, 85, 62, 120, 93, 110, 130, 142, 87, 112, 144, 152, 115,
      127, 169, 185,
    ].slice(tab ? 12 : 0);
    return (
      <>
        <Heading
          actions={
            <>
              <Tabs items={["Ostatnie 30 dni", "7 dni"]} value={tab} on={T} />
              <B
                primary
                on={() =>
                  csv(
                    "raport",
                    values.map((v, i) => [String(i + 1), String(v)]),
                  )
                }
              >
                Eksportuj raport
              </B>
            </>
          }
        >
          Raporty
        </Heading>
        <div className="stats">
          {[
            "Wysłane",
            "Otwarcia",
            "Odpowiedzi",
            "Kliknięcia",
            "Pozyskane leady",
          ].map((x, i) => (
            <div key={x}>
              {x}
              <strong>
                {
                  [
                    tab ? "9 100" : "18 240",
                    m.tracking ? "5 982" : "—",
                    values.reduce((a, b) => a + b),
                    m.tracking ? "2 466" : "—",
                    tab ? 87 : 248,
                  ][i]
                }
              </strong>
            </div>
          ))}
        </div>
        <Side
          rail={
            <>
              <Box title="Wskaźnik odpowiedzi" tone="tint">
                <h1>
                  {(
                    (100 * values.reduce((a, b) => a + b)) /
                    (tab ? 9100 : 18240)
                  ).toFixed(1)}
                  %
                </h1>
                Odpowiedzi / wysłane
              </Box>
              <Box tone="tint" title="Wartość wg waluty">
                <Entry title="EUR">184 000</Entry>
                <Entry title="PLN">138 000</Entry>
              </Box>
            </>
          }
        >
          <Box title="Odpowiedzi w czasie">
            <div className="chart">
              {values.map((x, i) => (
                <button
                  key={i}
                  onClick={() => go(10)}
                  style={{ height: x + 40 }}
                >
                  {x}
                </button>
              ))}
            </div>
          </Box>
        </Side>
        <Table
          head="Kampania|Wiadomości|Odpowiedzi|Szczegóły"
          rows={[
            "Partnerzy DACH",
            "Dystrybutorzy PL",
            "Modernizacja linii",
          ].map((x, i) => [
            x,
            4500 - i * 500,
            420 - i * 40,
            <Link to={10}>Otwórz</Link>,
          ])}
        />
      </>
    );
  }
  const deal = m.deals[m.deal];
  const euro = (n: number) => n.toLocaleString("pl-PL") + " EUR";
  const change = (stage: number, reason = "") => {
    const event = phases[stage] + (reason ? " · " + reason : "");
    p(
      {
        deals: m.deals.map((d, k) =>
          k === m.deal ? { ...d, stage, history: [event, ...d.history] } : d,
        ),
      },
      "Zmieniono etap: " + event,
    );
  };
  function transition(stage: number) {
    if (stage === deal.stage) return;
    if (stage >= 4)
      ask(
        "Zamknij szansę · " + phases[stage],
        { Powód: "" },
        (r) => change(stage, r.Powód),
        "Potwierdź",
      );
    else change(stage);
  }
  if (id === 14)
    return (
      <>
        <Link to={13}>← Wróć do sprzedaży</Link>
        <Heading
          actions={
            <B
              primary
              disabled={deal.stage >= 4}
              on={() => transition(tab === 2 ? 5 : 4)}
            >
              Zamknij szansę
            </B>
          }
        >
          Oferta dla {deal.company}
        </Heading>
        <Tabs items={phases} value={deal.stage} on={transition} />
        <div className="three">
          <Box title="Szczegóły szansy" tone="tint">
            <Entry title="Wartość">{euro(deal.amount)}</Entry>
            <Entry title="Właściciel">{deal.owner}</Entry>
            <Entry title="Etap">{phases[deal.stage]}</Entry>
            {m.contactNames[deal.person] && <Person i={deal.person} />}
          </Box>
          <div>
            <Tabs
              items={["Aktywność", "Notatki", "Przegrana"]}
              value={tab}
              on={T}
            />
            {tab === 2 ? (
              <Note>Zamknij szansę, aby zapisać powód przegranej.</Note>
            ) : (
              <DetailList
                title="Historia"
                lines={
                  tab
                    ? (m.contactNotes[m.person] ?? [])
                    : [
                        ...deal.history,
                        "Odpowiedź na ofertę|Dzisiaj 08:42",
                        "Rozmowa handlowa|Wczoraj 15:30",
                        "Wysłano ofertę|20 stycznia",
                      ]
                }
              />
            )}
            <B to={37}>Źródłowa rozmowa</B>
          </div>
          <Box title="Następne zadanie" tone="tint">
            <p>{m.jobs[0]}</p>
            <B primary to={60}>
              Dodaj zadanie
            </B>
          </Box>
        </div>
      </>
    );
  const visible = m.deals
    .map((d, k) => ({ ...d, k }))
    .filter(
      (d) =>
        d.company.toLowerCase().includes(q.toLowerCase()) &&
        (owner === "Wszyscy" || d.owner === owner),
    );
  const sum = (stage: number) =>
    euro(
      visible
        .filter((d) => (stage === -1 ? d.stage < 4 : d.stage === stage))
        .reduce((n, d) => n + d.amount, 0),
    );
  const openDeal = (k: number) => {
    p({ deal: k, person: m.deals[k].person });
    go(14);
  };
  const create = (stage: number) =>
    ask("Nowa szansa", { Firma: "", Wartość: "18000" }, (r) => {
      const amount = Number(r.Wartość);
      if (!Number.isFinite(amount) || amount <= 0 || !r.Firma.trim())
        return notify("Podaj firmę i dodatnią wartość");
      p(
        {
          deals: [
            ...m.deals,
            {
              amount,
              company: r.Firma.trim(),
              stage,
              person: Math.max(0, m.companies.indexOf(r.Firma)),
              owner: owner === "Wszyscy" ? "Adam" : owner,
              history: ["Dodano szansę"],
            },
          ],
        },
        "Dodano szansę",
      );
      Q("");
    });
  return (
    <>
      <Heading
        actions={
          <>
            <div className="pipelineMetrics">
              {["Aktywne szanse", "Wartość szans", "Propozycje", "Wygrane"].map(
                (title, i) => (
                  <div key={title}>
                    <small>{title}</small>
                    <strong>
                      {i === 0
                        ? visible.filter((d) => d.stage < 4).length
                        : sum([-1, -1, 2, 4][i])}
                    </strong>
                  </div>
                ),
              )}
            </div>
            <B add primary on={() => create(0)}>
              Nowa szansa
            </B>
          </>
        }
      >
        Sprzedaż
      </Heading>
      <Row>
        <SearchBox value={q} on={Q} />
        <F
          label="Właściciel"
          value={owner}
          options={["Wszyscy", "Adam", "Marta"]}
          change={O}
        />
        <B to={32}>Kalendarz</B>
        <B on={() => T(tab ? 0 : 1)}>{tab ? "Tablica" : "Lista"}</B>
      </Row>
      {tab ? (
        <Table
          head="Firma|Właściciel|Etap|Wartość"
          rows={visible.map((d) => [
            <Link on={() => openDeal(d.k)}>{d.company}</Link>,
            d.owner,
            phases[d.stage],
            euro(d.amount),
          ])}
        />
      ) : (
        <div className="board">
          {phases.map((x, j) => {
            const lane = visible.filter((d) => d.stage === j);
            if (j === 5 && !lane.length) return null;
            return (
              <div key={x} className="lane">
                <h2>
                  {x} <small>({lane.length})</small>
                </h2>
                <strong>{sum(j)}</strong>
                {lane.map((d) => (
                  <div key={d.k} className="card">
                    <Link on={() => openDeal(d.k)}>
                      <Avatar i={d.person} />
                      {d.company}
                    </Link>
                    <small>
                      {d.owner} · {m.contactNames[d.person]}
                    </small>
                    <strong>{euro(d.amount)}</strong>
                  </div>
                ))}
                {j < 4 && <Link on={() => create(j)}>+ Dodaj szansę</Link>}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
