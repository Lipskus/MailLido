import type { components } from "./generated/directory";
type Create = components["schemas"]["Create"];
const accepted = {
  pl: true,
  en: true,
  de: true,
  tr: true,
  ru: true,
  lt: true,
  lv: true,
  it: true,
  fr: true,
  es: true,
  uk: true,
  nl: true,
  cs: true,
  sk: true,
  pt: true,
} satisfies Record<Exclude<Create["language"], "">, boolean>;

export function languageCode(input: string): Create["language"] | null {
  const code = input.trim().toLowerCase();
  if (!code) return "";
  return Object.hasOwn(accepted, code) ? (code as keyof typeof accepted) : null;
}
export function personPayload(
  name: string,
  address: string,
  language: string,
): Pick<Create, "name" | "addresses" | "language"> {
  const normalized = languageCode(language);
  if (normalized === null) throw new RangeError("Invalid contact language");
  return {
    name: name.trim(),
    addresses: [address.trim().toLowerCase()],
    language: normalized,
  };
}
