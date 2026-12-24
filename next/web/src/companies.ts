import { type Model, roles } from "./data";
export function organizations(m: Model, i: number): string[] {
  const stored = m.values["orgs" + i];
  const all = [
    m.companies[i],
    ...(stored ? JSON.parse(stored) : i === 0 ? m.affiliations : []),
  ];
  return [...new Set<string>(all.filter((v) => v && v !== "—"))];
}
export const roleKey = (i: number, company: string) =>
  "affiliation:" + i + ":" + company;
export function roleFor(m: Model, i: number, company: string) {
  return (
    m.values[roleKey(i, company)] ??
    (company === m.companies[i] ? roles[i] || "" : "")
  );
}
