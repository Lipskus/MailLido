import { examples as templates } from "./templateData";
import type { JSONContent } from "@tiptap/core";
import { examples } from "./audience";
import { sample } from "./accounts";
export const titles = [
  "Dzisiaj",
  "Kontakty",
  "Anna Nowak",
  "Import kontaktów",
  "Kampanie",
  "Partnerzy DACH",
  "Edytor kampanii",
  "Partnerzy DACH",
  "Partnerzy DACH",
  "Dystrybutorzy PL",
  "Rozmowy",
  "Kosz",
  "Sprzedaż",
  "Oferta dla Northline",
  "Raporty",
  "Skrzynki pocztowe",
  "Dodaj skrzynkę",
  "Profil nadawcy",
  "Zespół i dostęp",
  "Usługi publiczne",
  "Kopie i odtwarzanie",
  "Zaloguj się",
  "Pierwsze uruchomienie",
  "Zrezygnować z wiadomości?",
  "Rozmowy · ciemny motyw",
  "Odpowiedź mobilna",
  "Ustawienia ogólne",
  "Wykluczenia",
  "Dziennik zdarzeń",
  "Firmy",
  "Grupy i segmenty",
  "Kalendarz",
  "Pola własne",
  "Stany interfejsu",
  "Połącz konto",
  "Odłącz konto Microsoft",
  "Współpraca w regionie DACH",
  "Nowa wiadomość",
  "Szablony wiadomości",
  "Scal kontakty",
  "Powiązania z firmami",
  "Zaproszenie do zespołu",
  "Weryfikacja dwuetapowa",
  "Odzyskaj dostęp",
  "Załącznik w kwarantannie",
  "Niepewny wynik SMTP",
  "Przekaż własność",
  "Weryfikacja kopii",
  "Wymień certyfikat TLS",
  "Aktualizacje",
  "Rezygnacja zapisana",
  "Rezygnacja jest już aktywna",
  "Nieprawidłowy link",
  "Nie zapisano decyzji",
  "Potwierdź logowanie",
  "Sesja wygasła",
  "Logowanie wstrzymane",
  "Witaj w MailLido",
  "Import częściowy",
  "Nowe zadanie",
];
export const routes =
  "today contacts person import campaigns audience editor schedule review delivery inbox trash pipeline deal reports mailboxes connect sender team public-services backup login welcome unsubscribe dark-inbox mobile-reply preferences exclusions audit companies segments calendar fields states google microsoft thread compose templates merge affiliation invite mfa recover quarantine smtp owner restore certificates updates unsubscribed already expired-link temporary-error verify expired-session throttled setup import-errors task".split(
    " ",
  );
export const names = [
  "Anna Nowak",
  "Michael Keller",
  "Marta Zielińska",
  "Piotr Grabowski",
  "Elena Rossi",
  "Jan de Vries",
  "Katarzyna Maj",
  "Thomas Berger",
];
export const firms = [
  "Northline",
  "Keller & Partner",
  "Verto",
  "Atlas Trade",
  "Rossi Consulting",
  "Delta Systems",
  "OmniLog",
  "Berger Group",
];
export const roles = [
  "Dyrektor ds. rozwoju",
  "CEO",
  "Marketing Manager",
  "Dyrektor handlowy",
  "CEO",
  "Head of Sales",
  "Key Account Manager",
  "CEO",
];
export const langs = ["PL", "DE", "PL", "PL", "IT", "EN", "PL", "DE"];
export const times = [
  "08:42",
  "08:17",
  "07:56",
  "Wczoraj",
  "Wczoraj",
  "20 sty",
  "20 sty",
  "18 sty",
];
export const subjects = [
  "Re: Oferta – wdrożenie MailLido",
  "Terminy warsztatów",
  "Materiały do kampanii",
  "Propozycja współpracy",
  "Oferta na rynek IT",
  "Pytanie o integrację",
  "Prezentacja produktu",
  "Spotkanie zespołu",
];
export const excerpts = [
  "Dziękuję za zaktualizowaną ofertę MailLido. Warunki są dla nas akceptowalne. Czy możemy ustalić termin wdrożenia na 4 lutego?",
  "Czy 4 lutego pasuje na warsztaty wdrożeniowe?",
  "Przesyłam finalne kreacje do kampanii.",
  "Chciałbym porozmawiać o kolejnym etapie.",
  "Kiedy możemy ustalić termin?",
  "Czy integracja obsługuje synchronizację w obie strony?",
  "Czy możemy przełożyć prezentację na przyszły tydzień?",
  "Potwierdzam udział w spotkaniu zespołu.",
];
export const tasks = [
  "Spotkanie z Northline",
  "Przegląd kampanii Q1",
  "Lunch z partnerem",
  "Finalizacja umowy",
];
export type CampaignState = {
  rich: Record<string, JSONContent>;
  segment: string;
  drafts: Record<string, string>;
  topic: string;
  groups: boolean[];
  days: number[];
  start: string;
  end: string;
  limit: number;
  lang: string;
  tracking: boolean;
  selected: number[];
  extra: Record<string, string>;
};
export const email = (i: number) =>
  ["anna", "michael", "marta", "piotr", "elena", "jan", "katarzyna", "thomas"][
    i % 8
  ] +
  "@" +
  firms[i % 8].toLowerCase().split(" ")[0] +
  ".example";
export const initial = {
  templates,
  editorStep: 0,
  templateStep: 0,
  rich: {} as Record<string, JSONContent>,
  campaignStore: {} as Record<string, CampaignState>,
  pausedNames: ["Targi Hannover"] as string[],
  contactNotes: {} as Record<number, string[]>,
  stars: [0],
  later: [1],
  unread: [0, 1, 2],
  folder: 0,
  openMessage: false,
  events: {} as Record<
    number,
    {
      person?: number;
      date: string;
      time: string;
      owner: string;
      reminder: string;
      description: string;
    }
  >,
  day: "2025-01-21",
  importBatch: null as null | {
    file: string;
    rows: string[][];
    mapping: string[];
    step: number;
    skip: number[];
    group: boolean;
  },
  person: 0,
  thread: 0,
  mail: "hello@maillido.example",
  contactNames: names,
  companies: firms,
  languages: langs,
  selected: [0, 1],
  query: "",
  filter: "",
  owner: "Adam",
  segment: "Niemcy – aktywni",
  audiences: examples,
  days: [0, 1, 2, 3, 4],
  start: "09:00",
  end: "17:00",
  limit: 40,
  tracking: false,
  edge: true,
  paused: false,
  lang: "PL",
  drafts: {
    PL: "Dzień dobry,\n\nz przyjemnością przedstawiamy możliwość współpracy z MailLido w regionie DACH. Wiemy, że {{firma}} aktywnie rozwija sprzedaż.\n\nW skrócie:\n• wsparcie we wdrożeniu i integracji,\n• dedykowany opiekun regionu DACH,\n• elastyczny model współpracy.\n\nPozdrawiam,\nAdam Nowak",
    EN: "Hello {{firma}},\n\nWould you like to discuss distribution in Germany?",
    DE: "",
  } as Record<string, string>,
  topic: "Współpraca w regionie DACH – propozycja dla {{firma}}",
  campaign: "Partnerzy DACH",
  sender: false,
  groups: [true, true, false],
  approved: false,
  inbox: [0, 1, 2, 3, 4, 5],
  trash: [6, 7],
  archive: [] as number[],
  reply:
    "Świetnie, dziękuję za potwierdzenie.\nProponuję 4 lutego o godz. 10:00. Czy termin odpowiada?",
  plain:
    "Dzień dobry Pani Anno,\n\nzgodnie z naszą rozmową przesyłam aktualną propozycję rozszerzenia współpracy.\n\nPozdrawiam,\nAdam Nowak",
  files: [] as string[],
  replies: {} as Record<string, string>,
  attachments: {} as Record<string, string[]>,
  history: {} as Record<string, string[]>,
  sent: [] as string[],
  stopped: [] as number[],
  notes: [] as string[],
  jobs: tasks,
  done: [] as number[],
  deal: 0,
  deals: Array.from({ length: 15 }, (_, i) => ({
    person: i % 8,
    company: firms[i % 8],
    amount: [18000, 24000, 12000][i % 3],
    stage: i === 0 ? 2 : i % 5,
    owner: i % 2 ? "Marta" : "Adam",
    history: [] as string[],
  })),
  accounts: firms
    .slice(0, 5)
    .map((name, i) =>
      sample(
        i === 4 ? "hello@maillido.example" : email(i),
        name,
        i === 4 ? "error" : "ready",
        times[i],
      ),
    ),
  editAccount: -1,
  fixed: false,
  saved: false,
  active: false,
  richSignature: {} as Record<string, JSONContent>,
  signature: {
    PL: "Anna Nowak\nDyrektor ds. rozwoju\nNorthline",
    EN: "Anna Nowak\nSales Director\nNorthline",
    DE: "",
  } as Record<string, string>,
  signed: true,
  users: names.slice(0, 6),
  grants: {} as Record<string, boolean>,
  mfa: false,
  optOuts: [2],
  blocks: [2, 3, 4],
  scanned: false,
  provider: "",
  cert: "DNS-01",
  backup: false,
  demo: true,
  english: false,
  theme: "Jasny",
  navigation: "Polski",
  account: "Adam Nowak",
  access: true,
  imported: 0,
  affiliations: ["Northline", "Keller & Partner", "Verto", "Atlas Trade"],
  primary: 0,
  fieldNames: [
    "Branża",
    "Wielkość firmy",
    "Źródło kontaktu",
    "Budżet roczny",
    "Priorytet",
    "Data ostatniego zakupu",
    "Zgoda na kontakt",
    "Link do strony",
  ],
  log: [] as string[],
  values: {} as Record<string, string>,
};
export type Model = typeof initial;
export type Patch = (p: Partial<Model>, message?: string) => void;
export const toggle = (xs: number[], i: number) =>
  xs.includes(i) ? xs.filter((x) => x !== i) : [...xs, i];

export const phases = [
  "Nowe",
  "Analiza",
  "Oferta",
  "Negocjacje",
  "Wygrane",
  "Przegrane",
];
