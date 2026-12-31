import { languageCode, personPayload } from "./directory";
import { useState } from "react";
import { flushSync } from "react-dom";
import {
  B,
  Box,
  Entry,
  F,
  Heading,
  Note,
  Row,
  Side,
  Table,
  Tabs,
  Toggle,
  csv,
  useApp,
} from "./ui";
import { email, toggle } from "./data";
const fields = [
  "Nieprzypisane",
  "Firma",
  "Imię i nazwisko",
  "E-mail",
  "Telefon",
  "Stanowisko",
  "Kraj",
  "Język",
];
function fixture(repair: boolean) {
  return {
    file: "partnerzy.csv",
    step: repair ? 2 : 0,
    skip: [] as number[],
    group: false,
    mapping: [...fields.slice(1, 5), fields[0], fields[0]],
    rows: [
      fields.slice(1, 7),
      ...Array.from({ length: 8 }, (_, i) => [
        "Partner " + (i + 1),
        "Jan Kowalski " + (i + 1),
        i % 4 === 1 ? "brak-adresu" : "partner" + i + "@demo.example",
        "+48 000 000 001",
        "Dyrektor",
        "PL",
      ]),
    ],
  };
}
export function ImportContacts() {
  const { m, p, id, go, notify } = useApp();
  const [error, E] = useState(""),
    [busy, wait] = useState(false);
  const b = m.importBatch ?? fixture(id === 59);
  const update = (change: Partial<typeof b>) =>
    p({ importBatch: { ...b, ...change } });
  const [columns, ...rows] = b.rows;
  async function load(file: File) {
    wait(true);
    E("");
    try {
      if (file.size > 512000 || !/[.](xlsx|csv)$/i.test(file.name))
        throw Error();
      let data: string[][];
      if (file.name.toLowerCase().endsWith(".xlsx")) {
        const { readSheet } = await import("read-excel-file/browser");
        data = (await readSheet(file)).map((row) =>
          row.map((v) => String(v ?? "")),
        );
      } else {
        const papa = await import("papaparse");
        const parsed = papa.default.parse<string[]>(await file.text(), {
          skipEmptyLines: "greedy",
        });
        if (parsed.errors.some((x) => x.type === "Quotes")) throw Error();
        data = parsed.data;
      }
      if (
        data.length < 2 ||
        data.length > 501 ||
        data[0].length > 40 ||
        data.some((row) => row.length !== data[0].length) ||
        JSON.stringify(data).length > 500000
      )
        throw Error();
      const mapping = data[0].map((h) => {
        const key = h.trim().toLowerCase();
        return ["email", "mail", "adres e-mail"].includes(key)
          ? "E-mail"
          : ["name", "nazwa", "kontakt"].includes(key)
            ? "Imię i nazwisko"
            : ["language", "lang"].includes(key)
              ? "Język"
              : key === "company"
                ? "Firma"
                : (fields.find((f) => f.toLowerCase() === key) ?? fields[0]);
      });
      update({ rows: data, file: file.name, mapping, skip: [], step: 0 });
    } catch {
      E(
        "Nie udało się odczytać pliku. Wybierz CSV lub XLSX z nagłówkami i równą liczbą kolumn (do 500 wierszy, 40 kolumn i 500 KB).",
      );
    } finally {
      wait(false);
    }
  }
  const assigned = b.mapping.filter((f) => f !== fields[0]),
    mapped =
      assigned.includes("E-mail") && new Set(assigned).size === assigned.length;
  const seen = new Set(
    m.contactNames.map((_, j) =>
      (m.values["email" + j] || email(j)).toLowerCase(),
    ),
  );
  const records = rows.map((row, i) => {
    const get = (field: string) => row[b.mapping.indexOf(field)]?.trim() || "";
    const address = get("E-mail").toLowerCase(),
      skip = b.skip.includes(i);
    const language = get("Język").toUpperCase() || "PL";
    const reason = skip
      ? "Pominięto"
      : address.length > 254 || !/^[^ @]+@[^ @]+[.][^ @]+$/.test(address)
        ? "Niepoprawny adres"
        : languageCode(language) === null
          ? "Nieobsługiwany język"
          : (get("Imię i nazwisko") || address).length > 160
            ? "Za długa nazwa"
            : seen.has(address)
              ? "Duplikat"
              : "";
    if (!reason) seen.add(address);
    return {
      i,
      row,
      address,
      name: get("Imię i nazwisko") || address,
      company: get("Firma") || "—",
      country: get("Kraj").toUpperCase(),
      language,
      reason,
      skip,
    };
  });
  const issues = records.filter((x) => x.reason && !x.skip),
    valid = records.filter((x) => !x.reason);
  function commit() {
    if (!mapped || busy || !valid.length || issues.length) return;
    const values = { ...m.values },
      start = m.contactNames.length;
    valid.forEach((r, j) => {
      const person = personPayload(r.name, r.address, r.language);
      values["email" + (j + start)] = person.addresses[0];

      values["country" + (j + start)] = r.country;
      values["source" + (j + start)] = JSON.stringify([columns, r.row]);
    });
    p(
      {
        values,
        importBatch: null,
        imported: m.imported + valid.length,
        contactNames: [...m.contactNames, ...valid.map((r) => r.name)],
        companies: [
          ...m.companies.slice(0, start),
          ...valid.map((r) => r.company),
          ...m.companies.slice(start),
        ],
        languages: [...m.languages, ...valid.map((r) => r.language)],
        selected: valid.map((_, j) => start + j),
        query: "",
        ...(b.group ? { groups: [true, false, false] } : {}),
      },
      "Dodano kontakty: " + valid.length,
    );
    go(2);
  }
  const edit = (i: number, address: string, field = "E-mail") => {
    const column = b.mapping.indexOf(field);
    const corrected = rows.map((row, j) =>
      i === j ? row.map((v, k) => (k === column ? address : v)) : row,
    );
    // Finish the layout-effect save before an immediate reload after an input event.
    flushSync(() => update({ rows: [columns, ...corrected] }));
  };
  const repair = id === 59;
  return (
    <>
      <Heading
        actions={
          <B
            disabled={busy}
            on={() => {
              p({ importBatch: null });
              go(2);
            }}
          >
            Anuluj import
          </B>
        }
      >
        {repair ? "Import kontaktów — poprawki" : "Import kontaktów"}
      </Heading>
      {!repair && (
        <Tabs
          items={["1　Plik i mapowanie", "2　Podgląd", "3　Import"]}
          value={b.step}
          on={(step) => {
            if (error || busy) return;
            if (!step || mapped) update({ step });
            else notify("Przypisz adres i usuń powtórzenia pól");
          }}
        />
      )}
      <Side
        rail={
          <Box tone="tint" title="Ustawienia importu">
            <Entry title="Wiersze">{rows.length}</Entry>
            {mapped && (
              <>
                <Entry title="Poprawne">{valid.length}</Entry>
                <Entry title="Do poprawy">{issues.length}</Entry>
                <Entry title="Pominięte">{b.skip.length}</Entry>
              </>
            )}
            <Toggle
              label="Użyj jako listy odbiorców"
              value={b.group}
              on={() => update({ group: !b.group })}
            />
            <p />
            <B
              primary
              disabled={
                busy ||
                !!error ||
                !mapped ||
                ((repair || b.step === 2) && !valid.length && !issues.length) ||
                (repair && !!issues.length)
              }
              on={() => {
                if (!repair && b.step < 2) update({ step: b.step + 1 });
                else if (issues.length) {
                  // The same batch and editable fields stay mounted in repair mode.
                  go(59);
                } else commit();
              }}
            >
              {repair
                ? "Wznów import"
                : b.step === 0
                  ? "Dalej: podgląd"
                  : b.step === 1
                    ? "Dalej: import"
                    : issues.length
                      ? "Popraw błędy"
                      : "Importuj"}
            </B>
            {repair && (
              <>
                <p />
                <B
                  on={() => {
                    update({ step: 0 });
                    go(4);
                  }}
                >
                  Wróć do mapowania
                </B>
              </>
            )}
            <p />
            <B
              on={() =>
                csv("raport", [
                  [...columns, "Wynik"],
                  ...records.map((r) => [...r.row, r.reason || "Gotowy"]),
                ])
              }
            >
              Pobierz raport
            </B>
          </Box>
        }
      >
        {!repair && (
          <Box tone="tint" title={b.file}>
            <input
              aria-label="Wybierz plik"
              disabled={busy}
              type="file"
              accept=".csv,.xlsx"
              onChange={(e) => {
                const f = e.currentTarget.files?.[0];
                if (f) void load(f);
                e.currentTarget.value = "";
              }}
            />{" "}
            {busy ? "Wczytywanie…" : columns.length + " kolumn"}
          </Box>
        )}
        {error && <Note>{error}</Note>}
        {!mapped && (
          <Note>Przypisz E-mail. Każde pole można wybrać tylko raz.</Note>
        )}
        {!repair && !b.step ? (
          <Box title="Mapowanie pól">
            <Table
              head="Kolumna w pliku|Pole w MailLido|Przykład"
              rows={columns.map((c, i) => [
                c,
                <F
                  label={"Kolumna " + (i + 1)}
                  options={fields}
                  value={b.mapping[i]}
                  change={(v) =>
                    update({
                      mapping: b.mapping.map((x, j) => (i === j ? v : x)),
                    })
                  }
                />,
                rows[0][i],
              ])}
            />
          </Box>
        ) : (
          <Table
            head="Wiersz|Kontakt|E-mail|Język|Wynik|Pomiń"
            rows={records.map((r) => [
              r.i + 2,
              b.mapping.includes("Imię i nazwisko") ? (
                <F
                  label={"Kontakt " + (r.i + 2)}
                  value={r.row[b.mapping.indexOf("Imię i nazwisko")]}
                  change={(v) => edit(r.i, v, "Imię i nazwisko")}
                />
              ) : (
                r.name
              ),
              <F
                label={"Adres " + (r.i + 2)}
                value={r.row[b.mapping.indexOf("E-mail")] || ""}
                change={(v) => edit(r.i, v)}
              />,
              b.mapping.includes("Język") ? (
                <F
                  label={"Język " + (r.i + 2)}
                  value={r.row[b.mapping.indexOf("Język")]}
                  change={(v) => edit(r.i, v, "Język")}
                />
              ) : (
                r.language
              ),
              r.reason || "Gotowy",
              <Toggle
                label={"Pomiń " + (r.i + 2)}
                value={r.skip}
                on={() => update({ skip: toggle(b.skip, r.i) })}
              />,
            ])}
          />
        )}
      </Side>
    </>
  );
}
