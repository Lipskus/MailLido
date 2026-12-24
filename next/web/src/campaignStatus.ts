import type { Model } from "./data";
export const campaigns = [
  "Partnerzy DACH",
  "Modernizacja linii",
  "Nowy cennik Q1",
  "Targi Hannover",
  "Rozszerzenie oferty",
  "Serwis i wsparcie",
  "Zaproszenie na webinar",
];
export const campaignStatus = (m: Model, name: string, i: number) =>
  m.pausedNames.includes(name)
    ? "Wstrzymana"
    : !m.demo || i >= campaigns.length
      ? "Szkic"
      : i === 2 || i === 5
        ? "Zakończona"
        : "Aktywna";
