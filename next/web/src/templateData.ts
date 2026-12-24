import type { JSONContent } from "@tiptap/core";
export type Revision = {
  topic: string;
  text: string;
  doc?: JSONContent;
  date: string;
};
export type Template = {
  name: string;
  lang: string;
  category: string;
  folder: number;
  versions: Revision[];
};
export const examples: Template[] = [
  [
    "Propozycja współpracy",
    "PL",
    "Sprzedaż",
    "Propozycja dla {{firma}}",
    "Dzień dobry {{imię}},\n\nCzy możemy omówić współpracę z {{firma}} w przyszłym tygodniu?",
    "0",
  ],
  [
    "Oferta dla partnera",
    "EN",
    "Sprzedaż",
    "Working with {{firma}}",
    "Hello {{imię}},\n\nWould you be available for a short call next week?",
    "0",
  ],
  [
    "Podziękowanie za spotkanie",
    "PL",
    "Obsługa klienta",
    "Dziękuję za rozmowę",
    "W załączeniu przesyłam ustalenia z naszego spotkania.",
    "0",
  ],
  [
    "Zaproszenie na webinar",
    "DE",
    "Marketing",
    "Einladung zum Webinar",
    "Guten Tag {{imię}},\n\nwir laden Sie zu unserem Webinar ein.",
    "0",
  ],
  [
    "Przypomnienie o terminie",
    "PL",
    "Obsługa klienta",
    "Przypomnienie dla {{firma}}",
    "Przypominam o jutrzejszym spotkaniu.",
    "0",
  ],
  [
    "Onboarding",
    "EN",
    "Obsługa klienta",
    "Getting started",
    "Welcome to MailLido, {{imię}}!",
    "1",
  ],
  [
    "Aktualizacja produktu",
    "PL",
    "Produkt",
    "Nowa wersja produktu",
    "Dzień dobry,\n\nwprowadziliśmy nowe funkcje.",
    "1",
  ],
  [
    "Powitanie",
    "PL",
    "Obsługa klienta",
    "Witaj w zespole",
    "Witaj {{imię}},\n\nmiło Cię poznać.",
    "2",
  ],
].map(([name, lang, category, topic, text, folder]) => ({
  name,
  lang,
  category,
  folder: Number(folder),
  versions: [{ topic, text, date: "2025-01-20" }],
}));
