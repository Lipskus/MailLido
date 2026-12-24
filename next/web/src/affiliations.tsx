import { useState } from "react";
import { organizations, roleFor, roleKey } from "./companies";
import {
  useApp,
  B,
  Box,
  Heading,
  Avatar,
  Row,
  Table,
  Tag,
  Note,
  Link,
} from "./ui";
import { primary } from "./merge";

export function Affiliations() {
  const { m, p, go, ask, notify } = useApp();
  const i = m.person;
  const [rows, set] = useState(() =>
    organizations(m, i).map((name) => ({ name, role: roleFor(m, i, name) })),
  );
  const [main, choose] = useState(m.companies[i]);
  const [dirty, mark] = useState(false);
  function save() {
    const values = {
      ...m.values,
      ["orgs" + i]: JSON.stringify(rows.map((r) => r.name)),
    };
    for (const old of organizations(m, i)) delete values[roleKey(i, old)];
    for (const row of rows) values[roleKey(i, row.name)] = row.role;
    p(
      {
        values,
        companies: m.companies.map((v, j) => (j === i ? main : v)),
        approved: false,
      },
      "Zapisano powiązania",
    );
    mark(false);
  }
  return (
    <>
      <Heading
        actions={
          <>
            <B
              add
              on={() =>
                ask("Dodaj powiązanie", { Firma: "", Rola: "" }, (data) => {
                  const name = data.Firma.trim(),
                    role = data.Rola.trim();
                  if (!name || name.length > 160 || !role || role.length > 160)
                    return notify("Podaj firmę i rolę do 160 znaków.");
                  if (
                    rows.some(
                      (r) => r.name.toLowerCase() === name.toLowerCase(),
                    )
                  )
                    return notify("Firma jest już powiązana");
                  set([...rows, { name, role }]);
                  if (!rows.length) choose(name);
                  mark(true);
                })
              }
              disabled={rows.length >= 50}
            >
              Dodaj powiązanie
            </B>
            <B
              primary
              disabled={!dirty || !rows.some((r) => r.name === main)}
              on={save}
            >
              Zapisz zmiany
            </B>
          </>
        }
      >
        Powiązania z firmami
      </Heading>
      <p>
        Określ rolę kontaktu w każdej firmie i wybierz, której nazwy używać w
        kampaniach.
      </p>
      <div className="two">
        <Box>
          <Row>
            <Avatar i={i} big={!i} />
            <div>
              <h2>{m.contactNames[i]}</h2>
              <p>{primary(m, i)}</p>
            </div>
          </Row>
        </Box>
        <Box tone="tint" title="Firma główna">
          <h2>{main || "—"}</h2>
          <p>{rows.find((r) => r.name === main)?.role || "Brak roli"}</p>
        </Box>
      </div>
      <h2>Powiązane firmy ({rows.length})</h2>
      <Table
        head="Firma|Rola w firmie|Główna|Akcje"
        rows={rows.map((r, j) => [
          <strong>{r.name}</strong>,
          <input
            aria-label={"Rola · " + r.name}
            value={r.role}
            maxLength={160}
            onChange={(e) => {
              set(
                rows.map((x, k) =>
                  k === j ? { ...x, role: e.target.value } : x,
                ),
              );
              mark(true);
            }}
          />,
          <input
            type="radio"
            name="main-company"
            aria-label={r.name}
            checked={main === r.name}
            onChange={() => {
              choose(r.name);
              mark(true);
            }}
          />,
          r.name === main ? (
            <Tag>Główna</Tag>
          ) : (
            <Link
              on={() => {
                set(rows.filter((x) => x !== r));
                mark(true);
              }}
            >
              Odłącz
            </Link>
          ),
        ])}
      />
      {!rows.length && <Note>Dodaj pierwszą firmę.</Note>}
      <Row>
        <B
          on={() =>
            dirty
              ? ask("Odrzucić niezapisane zmiany?", {}, () => go(3), "Odrzuć")
              : go(3)
          }
        >
          Wróć do kontaktu
        </B>
        {dirty && <Tag warn>Niezapisane zmiany</Tag>}
      </Row>
    </>
  );
}
