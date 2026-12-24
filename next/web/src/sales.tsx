import { today, agenda, nextTask, localDate } from "./agenda";
import { Reports } from "./reports";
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
    day = Number(m.day.slice(-2)),
    month = Number(m.day.slice(5, 7)) - 1,
    year = Number(m.day.slice(0, 4)),
    defaultTitle =
      m.demo && m.companies[m.person]
        ? "Przygotować ofertę dla " + m.companies[m.person]
        : "",
    owners = m.demo ? ["Adam", "Marta"] : m.users,
    [q, Q] = useState(""),
    [owner, O] = useState("Wszyscy");
  const cleanTask = () =>
    Object.fromEntries(
      Object.entries(m.values).filter(([k]) => !k.startsWith("60")),
    );
  if (id === 60)
    return (
      <>
        <Heading
          actions={
            <B
              on={() => {
                p({ values: cleanTask() });
                go(32);
              }}
            >
              Anuluj
            </B>
          }
        >
          Nowe zadanie
        </Heading>
        <Side
          rail={
            <Box title="Powiązania" tone="tint">
              {m.contactNames[m.person] ? (
                <Person i={m.person} />
              ) : (
                <p>Bez kontaktu</p>
              )}
              {m.deals.some((x) => x.person === m.person) && (
                <Entry title={m.companies[m.person]}>
                  <Link
                    on={() => {
                      p({
                        deal: m.deals.findIndex((x) => x.person === m.person),
                      });
                      go(14);
                    }}
                  >
                    Szansa
                  </Link>
                </Entry>
              )}
              <Field
                label="Przypomnienie"
                options={["15 minut wcześniej", "1 godzinę wcześniej", "Brak"]}
              />
            </Box>
          }
        >
          <Field label="Tytuł" init={defaultTitle} />
          <Field label="Opis" type="area" />
          <Field label="Wykonawca" options={owners} />
          <div className="formgrid">
            <Field label="Termin" type="date" init={m.day} />
            <Field label="Godzina" type="time" init="11:00" />
          </div>
          <B
            primary
            on={() => {
              const date = m.values["60Termin"] ?? m.day,
                time = m.values["60Godzina"] ?? "11:00";
              if (
                !date ||
                !time ||
                !(m.values["60Tytuł"] ?? defaultTitle).trim()
              )
                return notify("Podaj tytuł, termin i godzinę");
              p(
                {
                  day: date,
                  events: {
                    ...m.events,
                    [m.jobs.length]: {
                      person: m.contactNames[m.person] ? m.person : undefined,
                      date,
                      time,
                      owner: m.values["60Wykonawca"] || owners[0],
                      description: m.values["60Opis"] || "",
                      reminder:
                        m.values["60Przypomnienie"] || "15 minut wcześniej",
                    },
                  },
                  values: cleanTask(),
                  jobs: [
                    ...m.jobs,
                    (m.values["60Tytuł"] ?? defaultTitle).trim(),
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
    const date = new Date(year, month, 1),
      len = new Date(year, month + 1, 0).getDate(),
      iso = (d: number) => localDate(new Date(year, month, d)),
      jobs = agenda(m),
      visibleJobs = jobs.filter((x) => x.date === m.day && x.done === !!tab);
    function select(day: string) {
      T(0);
      p({ day });
    }
    return (
      <>
        <Heading
          actions={
            <>
              <B
                on={() => {
                  select(localDate(new Date(year, month - 1, 1)));
                }}
              >
                ←
              </B>
              <B on={() => select(today(m))}>Dziś</B>
              <B on={() => select(localDate(new Date(year, month + 1, 1)))}>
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
              {!visibleJobs.length && (
                <p>
                  {tab ? "Brak ukończonych zadań" : "Brak zadań na ten dzień"}
                </p>
              )}
              {visibleJobs.map(({ title, i, time, event }) => (
                <Entry
                  key={i}
                  title={
                    <Toggle
                      label={title}
                      value={!!tab}
                      on={() => p({ done: toggle(m.done, i) })}
                    />
                  }
                  sub={[time, event?.owner, event?.reminder, event?.description]
                    .filter(Boolean)
                    .join(" · ")}
                />
              ))}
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
                  select(iso(i + 1));
                }}
              >
                {i + 1}
                {jobs
                  .filter((x) => x.date === iso(i + 1) && !x.done)
                  .map((x) => (
                    <Tag key={x.i}>{x.title}</Tag>
                  ))}
              </button>
            ))}
          </div>
        </Side>
      </>
    );
  }
  if (id === 15) return <Reports />;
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
            <p>{nextTask(m, deal.person)}</p>
            <B
              primary
              on={() => {
                p({ person: deal.person, day: today(m) });
                go(60);
              }}
            >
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
