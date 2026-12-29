import { useLayoutEffect, useRef, useState } from "react";
import {
  B,
  Box,
  Entry,
  F,
  Heading,
  Link,
  Note,
  Row,
  Table,
  Tag,
  Toggle,
  useApp,
} from "./ui";
import type { Model } from "./data";

const types = [
  "Tekst",
  "Liczba",
  "Data",
  "Lista wyboru",
  "Tak / Nie",
  "Link URL",
];
const defaults = [0, 1, 0, 1, 3, 2, 4, 5];
const blank = { name: "", kind: "Tekst", options: "", visible: true };
function definition(m: Model, i: number) {
  return {
    name: m.fieldNames[i],
    kind: m.values["fieldType" + i] ?? types[defaults[i] ?? 0],
    options:
      m.values["fieldOptions" + i] ?? (i === 4 ? "Wysoki, Średni, Niski" : ""),
    visible: m.values["hiddenField" + i] !== "1",
  };
}
const split = (s: string) =>
  s
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
export const customKey = (person: number, index: number) =>
  "custom:" + person + ":" + index;
export function customValue(m: Model, person: number, index: number) {
  return m.values[customKey(person, index)] ?? "";
}
function valid(value: string, kind: string, options: string) {
  if (!value) return true;
  if (kind === "Liczba")
    return /^-?\d+(\.\d+)?$/.test(value) && Math.abs(Number(value)) <= 1e15;
  if (kind === "Link URL") {
    try {
      return ["http:", "https:"].includes(new URL(value).protocol);
    } catch {
      return false;
    }
  }
  if (kind === "Data")
    return (
      /^\d{4}-\d{2}-\d{2}$/.test(value) &&
      Number.isFinite(Date.parse(value)) &&
      new Date(value).toISOString().slice(0, 10) === value
    );
  if (kind === "Lista wyboru") return split(options).includes(value);
  if (kind === "Tak / Nie") return ["Tak", "Nie"].includes(value);
  return value.length <= 2000;
}
export function Fields() {
  const { m, p } = useApp();
  const initial = m.fieldNames.length
    ? Math.min(4, m.fieldNames.length - 1)
    : -1;
  const [index, select] = useState(initial),
    [draft, set] = useState(initial < 0 ? blank : definition(m, initial)),
    [filter, show] = useState("Wszystkie pola"),
    [error, fail] = useState("");
  const fields = m.fieldNames.map((name, i) => ({
    ...definition(m, i),
    i,
    used: m.contactNames.flatMap((_, j) =>
      !m.values["merged:" + j] && customValue(m, j, i)
        ? [customValue(m, j, i)]
        : [],
    ),
  }));
  const visible = fields.filter(
    (x) => filter === "Wszystkie pola" || x.kind === filter,
  );
  const focusName = useRef(false);
  useLayoutEffect(() => {
    if (!focusName.current) return;
    focusName.current = false;
    document
      .querySelector<HTMLInputElement>(
        '[data-view="33"] .three > :last-child input',
      )
      ?.focus();
  });
  function edit(i: number) {
    focusName.current = true;
    select(i);
    set(i < 0 ? blank : definition(m, i));
    fail("");
  }
  function save() {
    const name = draft.name.trim(),
      opts = split(draft.options);
    if (
      !name ||
      name.length > 80 ||
      fields.some(
        (x) => x.i !== index && x.name.toLowerCase() === name.toLowerCase(),
      )
    )
      return fail("Podaj unikalną nazwę (1–80 znaków).");
    if (
      draft.kind === "Lista wyboru" &&
      (!opts.length ||
        opts.length > 50 ||
        opts.some((x) => x.length > 80) ||
        new Set(opts.map((x) => x.toLowerCase())).size !== opts.length)
    )
      return fail(
        "Podaj 1–50 różnych opcji do 80 znaków, oddzielonych przecinkiem.",
      );
    if (index < 0 && fields.length >= 50)
      return fail("Limit 50 pól został osiągnięty.");
    if (
      fields[index]?.used.length &&
      (draft.kind !== fields[index].kind ||
        fields[index].used.some(
          (value) => !valid(value, draft.kind, draft.options),
        ))
    )
      return fail("Pole jest używane. Zachowaj typ i używane opcje.");
    const i = index < 0 ? fields.length : index,
      fieldNames = [...m.fieldNames];
    fieldNames[i] = name;
    p(
      {
        fieldNames,
        approved: false,
        values: {
          ...m.values,
          ["fieldType" + i]: draft.kind,
          ["fieldOptions" + i]:
            draft.kind === "Lista wyboru" ? opts.join(", ") : "",
          ["hiddenField" + i]: draft.visible ? "0" : "1",
        },
      },
      "Zapisano pole",
    );
    select(i);
    show("Wszystkie pola");
    set({ ...draft, name });
    fail("");
  }
  return (
    <>
      <Heading
        actions={
          <B primary add on={() => edit(-1)}>
            Dodaj pole własne
          </B>
        }
      >
        Pola własne
      </Heading>
      <p>
        Dodatkowe informacje o kontaktach dopasowane do Twojego procesu
        sprzedaży.
      </p>
      <div className="three">
        <Box title="Typy pól i wykorzystanie">
          {["Wszystkie pola", ...types].map((kind) => (
            <Entry
              key={kind}
              title={
                <Link on={() => show(kind)}>
                  {kind === filter ? <strong>{kind}</strong> : kind}
                </Link>
              }
            >
              {
                fields.filter(
                  (x) => kind === "Wszystkie pola" || x.kind === kind,
                ).length
              }
            </Entry>
          ))}
          <p>Łącznie: {fields.length} / 50</p>
        </Box>
        <div>
          <h2>
            {filter} ({visible.length})
          </h2>
          <Table
            head="Nazwa pola|Typ|Użycie|Widoczność"
            rows={visible.map((x) => [
              <Link on={() => edit(x.i)}>
                {x.i === index ? <strong>{x.name}</strong> : x.name}
              </Link>,
              x.kind,
              x.used.length,
              <Tag warn={!x.visible}>{x.visible ? "Widoczne" : "Ukryte"}</Tag>,
            ])}
          />
          {!visible.length && <p>Brak pól tego typu</p>}
        </div>
        <Box title={index < 0 ? "Dodaj pole" : "Edytuj pole"} tone="tint">
          <F
            label="Nazwa pola"
            value={draft.name}
            change={(name) => set({ ...draft, name })}
          />
          <F
            label="Typ pola"
            options={types}
            value={draft.kind}
            change={(kind) => set({ ...draft, kind })}
          />
          {draft.kind === "Lista wyboru" && (
            <F
              label="Opcje (przecinek)"
              value={draft.options}
              change={(options) => set({ ...draft, options })}
            />
          )}
          <Toggle
            label="Widoczne na karcie kontaktu"
            value={draft.visible}
            on={() => set({ ...draft, visible: !draft.visible })}
          />
          {error && <Note>{error}</Note>}
          <Row>
            <B primary on={save}>
              Zapisz zmiany
            </B>
            <B on={() => edit(index < 0 ? initial : index)}>Anuluj</B>
          </Row>
        </Box>
      </div>
    </>
  );
}
export function PersonFields() {
  const { m, p } = useApp(),
    [draft, set] = useState<Record<number, string> | null>(null),
    [error, fail] = useState("");
  const fields = m.fieldNames
    .map((_, i) => ({
      ...definition(m, i),
      i,
      value: customValue(m, m.person, i),
    }))
    .filter((x) => x.visible);
  if (!fields.length) return null;
  function save() {
    const values = { ...m.values };
    for (const x of fields) {
      const value = (draft?.[x.i] ?? x.value).trim();
      if (!valid(value, x.kind, x.options))
        return fail("Nieprawidłowa wartość: " + x.name);
      values[customKey(m.person, x.i)] = value;
    }
    p({ values, approved: false }, "Zapisano dane kontaktu");
    set(null);
    fail("");
  }
  return (
    <Box
      title="Pola własne"
      action={!draft && <Link on={() => set({})}>Edytuj pola</Link>}
    >
      {draft ? (
        <>
          {fields.map((x) => (
            <F
              key={x.i}
              label={x.name}
              type={x.kind === "Data" ? "date" : "text"}
              options={
                x.kind === "Lista wyboru"
                  ? ["", ...split(x.options)]
                  : x.kind === "Tak / Nie"
                    ? ["", "Tak", "Nie"]
                    : undefined
              }
              value={draft[x.i] ?? x.value}
              change={(v) => set({ ...draft, [x.i]: v })}
            />
          ))}
          {error && <Note>{error}</Note>}
          <Row>
            <B primary on={save}>
              Zapisz pola
            </B>
            <B
              on={() => {
                fail("");
                set(null);
              }}
            >
              Anuluj
            </B>
          </Row>
        </>
      ) : fields.some((x) => x.value) ? (
        fields
          .filter((x) => x.value)
          .map((x) => (
            <Entry key={x.i} title={x.name}>
              {x.value}
            </Entry>
          ))
      ) : (
        <p>Brak wartości</p>
      )}
    </Box>
  );
}
