import { useState } from "react";
import { B, Box, Side, Table, Heading, Link, csv, Tabs, useApp } from "./ui";

const all = "Wszystkie kampanie";
const campaigns = [
  "Partnerzy DACH",
  "Modernizacja linii",
  "Nowy cennik Q1",
  "Targi Hannover",
  "Serwis i wsparcie",
];
const daily = campaigns.flatMap((campaign, k) =>
  Array.from({ length: 30 }, (_, i) => {
    const date = new Date(Date.UTC(2025, 0, i - 8)).toISOString().slice(0, 10);
    const sent = 65 + ((i * 19 + k * 47) % 101) + i * 2;
    const replies = Math.round(sent * (0.045 + ((i + 2 * k) % 9) / 100));
    return {
      campaign,
      date,
      sent,
      replies,
      opens: Math.round(sent * 0.38),
      clicks: Math.round(sent * 0.12),
      leads: Math.floor(replies / 6),
    };
  }),
);
type Day = (typeof daily)[number];
function totals(rows: Day[]) {
  return rows.reduce(
    (a, r) => ({
      sent: a.sent + r.sent,
      opens: a.opens + r.opens,
      clicks: a.clicks + r.clicks,
      replies: a.replies + r.replies,
      leads: a.leads + r.leads,
    }),
    { sent: 0, opens: 0, clicks: 0, replies: 0, leads: 0 },
  );
}
export function Reports() {
  const { m } = useApp();
  const [week, range] = useState(0),
    [campaign, select] = useState(all),
    [day, choose] = useState("");
  const dates = daily.slice(week ? 23 : 0, 30).map((r) => r.date);
  const rows = daily.filter(
    (r) =>
      dates.includes(r.date) && (campaign === all || r.campaign === campaign),
  );
  const points = dates.map((date) => ({
    date,
    ...totals(rows.filter((r) => r.date === date)),
  }));
  const max = Math.max(...points.map((r) => r.replies));
  const visible = rows.filter((r) => !day || r.date === day);
  const sum = totals(visible);
  const fields = (s: ReturnType<typeof totals>) =>
    [
      s.sent,
      m.tracking ? s.opens : "—",
      s.replies,
      m.tracking ? s.clicks : "—",
      s.leads,
    ].map(String);
  const labels = [
    "Wysłane",
    "Otwarcia",
    "Odpowiedzi",
    "Kliknięcia",
    "Pozyskane leady",
  ];
  return (
    <>
      <Heading
        actions={
          <>
            <Tabs
              items={["Ostatnie 30 dni", "7 dni"]}
              value={week}
              on={(i) => {
                range(i);
                choose("");
              }}
            />
            <select
              aria-label="Kampania"
              value={campaign}
              onChange={(e) => select(e.target.value)}
            >
              {[all, ...campaigns].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <B
              primary
              on={() =>
                csv("raport", [
                  ["Data", "Kampania", ...labels],
                  ...visible.map((r) => [r.date, r.campaign, ...fields(r)]),
                ])
              }
            >
              Eksportuj raport
            </B>
          </>
        }
      >
        Raporty
      </Heading>
      {day && <Link on={() => choose("")}>Wyczyść dzień · {day}</Link>}
      <div className="stats">
        {fields(sum).map((value, i) => (
          <div key={i}>
            {labels[i]}
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      <Side
        rail={
          <Box title="Wskaźnik odpowiedzi" tone="tint">
            <h1>{((100 * sum.replies) / sum.sent).toFixed(1)}%</h1>
            {sum.replies} odpowiedzi / {sum.sent} wysłanych
            {!m.tracking && (
              <p>
                Śledzenie wyłączone. Brak danych o otwarciach i kliknięciach.
              </p>
            )}
          </Box>
        }
      >
        <Box title="Odpowiedzi w czasie">
          <div className="chart">
            {points.map((r) => (
              <button
                key={r.date}
                aria-label={r.date + " · " + r.replies + " odpowiedzi"}
                title={r.date + " · " + r.replies}
                aria-pressed={day === r.date}
                onClick={() => choose(day === r.date ? "" : r.date)}
                style={{ height: Math.round((183 * r.replies) / max) }}
              >
                {r.replies}
              </button>
            ))}
          </div>
          <div className="axis">
            <span>{dates[0]}</span>
            <span>{dates.at(-1)}</span>
          </div>
        </Box>
      </Side>
      <h2>Wyniki kampanii</h2>
      <Table
        head={["Kampania", ...labels].join("|")}
        rows={[...new Set(visible.map((r) => r.campaign))].map((x) => [
          <Link on={() => select(x)}>{x}</Link>,
          ...fields(totals(visible.filter((r) => r.campaign === x))),
        ])}
      />
    </>
  );
}
