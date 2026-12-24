import { customKey, customValue } from "./fields";
import { organizations, roleFor, roleKey } from "./companies";
import { useState } from "react";
import {
  B,
  Heading,
  Box,
  Side,
  Row,
  Entry,
  Table,
  Avatar,
  Tag,
  Note,
  F,
  useApp,
} from "./ui";
import { email, type Model } from "./data";

export const original = (m: Model, j: number) =>
  m.values["email" + j] || email(j);
export function linked(m: Model, i: number) {
  return [
    i,
    ...m.contactNames
      .map((_, j) => j)
      .filter((j) => m.values["merged:" + j] === String(i)),
  ];
}
export function primary(m: Model, i: number) {
  return original(m, Number(m.values["primary:" + i] ?? i));
}
export function Merge() {
  const { m, p, go, ask } = useApp();
  const target = m.person;
  const available = m.contactNames
    .map((_, i) => i)
    .filter((i) => i !== target && !m.values["merged:" + i]);
  const [source, select] = useState(available[0]);
  const [choices, set] = useState<Record<string, string>>({});
  if (
    !m.contactNames[target] ||
    !available.length ||
    m.values["merged:" + target]
  )
    return (
      <>
        <Heading>Scal kontakty</Heading>
        <Note>Wybierz dwa aktywne rekordy.</Note>
        <B to={2}>Kontakty</B>
      </>
    );
  const group = [...linked(m, target), ...linked(m, source)];
  const field = (i: number) => [
    m.contactNames[i],
    m.companies[i],
    m.languages[i],
    primary(m, i),
  ];
  const left = field(target),
    right = field(source);
  const labels = ["Osoba", "Firma", "Język", "Adres główny"];
  const result = labels.map((key, i) => choices[key] ?? left[i]);
  const label = (i: number) =>
    m.contactNames[i] + " · " + original(m, i) + " · " + (i + 1);
  const addresses = [...new Set(group.map((i) => original(m, i)))];
  const restricted = group.filter(
    (i) => m.blocks.includes(i) || m.stopped.includes(i),
  );
  const companies = [
    ...new Set([target, source].flatMap((i) => organizations(m, i))),
  ];
  const conflicts = companies.filter(
    (c) =>
      organizations(m, target).includes(c) &&
      organizations(m, source).includes(c) &&
      roleFor(m, target, c) &&
      roleFor(m, source, c) &&
      roleFor(m, target, c) !== roleFor(m, source, c),
  );
  const custom = m.fieldNames
    .map((name, i) => ({
      name,
      i,
      a: customValue(m, target, i),
      b: customValue(m, source, i),
      key: customKey(target, i),
    }))
    .filter((x) => x.a || x.b);
  const unresolved = custom.some(
    (x) => x.a && x.b && x.a !== x.b && !choices[x.key],
  );
  const save = () => {
    if (unresolved) return;
    const replace = (xs: string[], value: string) =>
      xs.map((x, j) => (j === target ? value : x));
    const values = {
      ...m.values,
      ["primary:" + target]: String(
        group.find((i) => original(m, i) === result[3]),
      ),
    };
    for (const x of custom) values[x.key] = choices[x.key] || x.a || x.b;
    for (const c of companies)
      values[roleKey(target, c)] =
        roleFor(m, target, c) || roleFor(m, source, c);
    values["orgs" + target] = JSON.stringify([
      ...new Set([result[1], ...companies]),
    ]);
    for (const key of group)
      if (key !== target) values["merged:" + key] = String(target);
    p(
      {
        values,
        approved: false,
        contactNames: replace(m.contactNames, result[0]),
        companies: replace(m.companies, result[1]),
        languages: replace(m.languages, result[2]),
        contactNotes: {
          ...m.contactNotes,
          [target]: [
            ...(m.contactNotes[target] || []),
            ...(m.contactNotes[source] || []),
          ],
        },
        selected: [
          ...new Set(m.selected.map((j) => (group.includes(j) ? target : j))),
        ],
      },
      "Scalono kontakty",
    );
    go(3);
  };
  return (
    <>
      <Heading actions={<B to={3}>Anuluj</B>}>Scal kontakty</Heading>
      <p>
        Porównaj oba kontakty i wybierz dane, które mają zostać na głównej
        karcie.
      </p>
      <Side
        rail={
          <Box title="Co się zmieni?" tone="tint">
            <Entry title="Zachowane adresy">{addresses.length}</Entry>
            {group.map((j) => (
              <Entry key={j} title={original(m, j)}>
                <Tag warn={restricted.includes(j)}>
                  {m.optOuts.includes(j)
                    ? "Rezygnacja"
                    : m.blocks.includes(j)
                      ? "Blokada"
                      : m.stopped.includes(j)
                        ? "Odpowiedź"
                        : "Aktywny"}
                </Tag>
              </Entry>
            ))}
            <p>
              Notatki i powiązania firm zostaną połączone. Wątki zachowają
              pierwotnych odbiorców.
            </p>
            {!!restricted.length && (
              <Note>
                Wysyłka kampanii do scalonego kontaktu będzie wstrzymana.
              </Note>
            )}
            {conflicts.length > 0 && (
              <Note>Uzgodnij role przed scaleniem: {conflicts.join(", ")}</Note>
            )}
            {companies.length > 50 && (
              <Note>Limit 50 powiązań został przekroczony.</Note>
            )}
            {unresolved && (
              <Note>Wybierz wartości pól własnych przed scaleniem.</Note>
            )}
            <B
              disabled={
                unresolved || !!conflicts.length || companies.length > 50
              }
              primary
              on={() =>
                ask(
                  "Potwierdź scalenie",
                  {},
                  save,
                  "Scal",
                  right[0] + " → " + left[0] + " · " + result[3],
                )
              }
            >
              Scal kontakty
            </B>
          </Box>
        }
      >
        <div className="merge-cards">
          {[left, right, result].map((record, k) => (
            <Box
              key={k}
              title={["Rekord A", "Rekord B", "Po scaleniu"][k]}
              tone={k === 2 ? "tint" : ""}
            >
              <Row>
                <Avatar i={k === 1 ? source : target} />
                <strong>{record[0]}</strong>
              </Row>
              <small>{record[3]}</small>
              <p>{record[1]}</p>
            </Box>
          ))}
        </div>
        <F
          label="Kontakt do połączenia"
          options={available.map(label)}
          value={label(source)}
          change={(v) => {
            select(available.find((j) => label(j) === v)!);
            set({});
          }}
        />
        <Table
          head="Pole|Rekord A|Rekord B|Po scaleniu"
          rows={labels.map((key, i) => [
            key,
            left[i],
            right[i],
            <F
              label={key}
              value={result[i]}
              options={i === 3 ? addresses : [...new Set([left[i], right[i]])]}
              change={(v) => set({ ...choices, [key]: v })}
            />,
          ])}
        />
        {custom.length > 0 && (
          <Table
            head="Pole własne|Rekord A|Rekord B|Po scaleniu"
            rows={custom.map((x) => [
              x.name,
              x.a,
              x.b,
              x.a && x.b && x.a !== x.b ? (
                <F
                  label={x.name}
                  value={choices[x.key] ?? ""}
                  options={["", x.a, x.b]}
                  change={(value) => set({ ...choices, [x.key]: value })}
                />
              ) : (
                x.a || x.b
              ),
            ])}
          />
        )}
      </Side>
    </>
  );
}
