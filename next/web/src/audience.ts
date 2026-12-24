import type { Model } from "./data";
import { organizations } from "./companies";
export type Rule = {
  field: "Język" | "Kraj" | "Firma" | "Blokada" | "Kontakt";
  value: string;
  negate: boolean;
};
export type Audience = {
  name: string;
  manual: boolean;
  members: number[];
  rules: Rule[][];
};
export function blankAudience(name: string, manual = false): Audience {
  return {
    name,
    manual,
    members: [],
    rules: [[{ field: "Język", value: "PL", negate: false }]],
  };
}
export const examples: Audience[] = [
  {
    ...blankAudience("Niemcy – aktywni"),
    rules: [
      [
        { field: "Kraj", value: "DE", negate: false },
        { field: "Blokada", value: "Nie", negate: false },
      ],
    ],
  },
  { ...blankAudience("Kluczowi klienci", true), members: [0, 1, 3] },
  { ...blankAudience("Szanse sprzedaży", true), members: [0, 1, 2, 3] },
  blankAudience("Polska"),
];
export const country = (m: Model, j: number) =>
  m.values["country" + j] ??
  (m.demo ? ["PL", "DE", "PL", "PL", "IT", "NL", "PL", "DE"][j] : "") ??
  "";
export function members(m: Model, group: Audience | undefined) {
  if (!group) return [];
  const blocked = new Set(
    m.blocks.map((j) => Number(m.values["merged:" + j] ?? j)),
  );
  const manual = new Set(
    group.members.map((j) => Number(m.values["merged:" + j] ?? j)),
  );
  return m.contactNames
    .map((_, j) => j)
    .filter((j) => {
      if (m.values["merged:" + j]) return false;
      if (group.manual) return manual.has(j);
      return group.rules.some(
        (section) =>
          section.length > 0 &&
          section.every((r) => {
            const value = r.value.trim().toLowerCase();
            if (!value) return false;
            const match =
              r.field === "Firma"
                ? organizations(m, j).some((c) => c.toLowerCase() === value)
                : r.field === "Kontakt"
                  ? m.contactNames[j].toLowerCase().includes(value)
                  : r.field === "Kraj"
                    ? country(m, j).toLowerCase() === value
                    : r.field === "Blokada"
                      ? blocked.has(j) === (value === "tak")
                      : m.languages[j].toLowerCase() === value;
            return r.negate ? !match : match;
          }),
      );
    });
}
