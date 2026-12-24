// Static B+C design catalogue. No service or application state.
const { chromium } = require("../../../frontend/node_modules/playwright");
const fs = require("node:fs");
const {
  icon: I,
  css,
  names,
  companies,
  av,
  btn,
  tag,
  tabs,
  panel: P,
  row: R,
  grid: G,
  person,
  items,
  nav,
  search,
  profile,
  screen,
} = require("../r1/render.cjs");
const style =
  css +
  `
body.B{background:#f7f9f9;color:#172b2b;font:16px/1.45 Arial;--g:#00664f;--p:#e3f5ed;--l:#d9e5e1;font-variant-numeric:tabular-nums}
.B nav{height:68px;gap:12px;font-size:15px}.B nav .on{background:#ffffff17;border-color:#88e7bd}
.B main{padding:24px 38px}.B h1{font-size:32px}.panel{border-radius:12px}.item{padding:13px 19px}.cap{padding:18px 19px}
.panel+.panel,.panel+.notice,.notice+.panel,.notice+.notice,.grid+.panel,.panel+.grid,.grid+.grid,.grid+.notice,.notice+.grid{margin-top:16px}
.grid>.panel,.grid>.grid,.grid>.notice{margin-top:0!important}
td{padding:5px 12px;height:53px}th{height:46px}.item b{font-size:15px}.item small{display:block;margin-top:4px}
.notice{display:flex;align-items:center;gap:15px;padding:17px 20px;background:#fff4db;color:#784818;border-radius:10px;border:1px solid #f5dfb3}
.good{background:#e2f5ec;color:#075840;border-color:#c4e8d9}
.notice svg{flex:none}.notice small{color:inherit;display:block;margin-top:3px}.mobile .notice{padding:10px 18px}
.field{background:white;border:1px solid #cad8d5;border-radius:7px;padding:11px 13px;margin-top:6px;color:#203e38;min-height:45px;display:flex;align-items:center;justify-content:space-between}
label{display:block;font-size:14px;color:#546464}.fields{display:grid;gap:18px;padding:22px;grid-template-columns:repeat(2,minmax(0,1fr))}
.accent{font-size:31px;font-weight:700;letter-spacing:-1px}.kpi{height:102px;display:flex;align-items:center;gap:18px;padding:18px 22px}
.kpi svg,.item svg{color:var(--g)}.kpi small{display:block}.kpi .grow{align-self:center}
progress{accent-color:var(--g);width:100%;height:11px}
button{height:42px}.tools{min-height:48px}.tabs b{padding:9px 0 12px}
.dark{background:#101a1d;color:#eff7f5;height:100vh;--l:#344749;--g:#80ebc6;--p:#22453d}.dark .panel{background:#19272c}.dark .tint,.dark .tools{background:#203437}.dark .item{border-color:#324246}.dark small,.dark .muted,.dark .sub,.dark .tabs b{color:#b6c9cb}.dark .tabs b.on{color:#76dcb6}.dark .tag{background:#d6efe7}.dark .primary{background:#007657;border-color:#007657}
.auth{display:grid;grid-template-columns:46% 54%;height:100vh;background:white}
.art{background:url(harbour.png) center/cover;padding:68px;color:white}.art img{width:225px}
.auth article,.public article{width:475px;margin:auto}.auth button,.public button{justify-content:center;width:100%;height:49px}
.auth label,.public label{margin:20px 0}.auth p,.public p{margin:16px 0 24px;line-height:1.6;color:#506463}
.public{height:100vh;display:grid;background:#eaf4f0}.public article{width:540px;padding:44px;border-radius:18px;background:white}.public img{width:146px;margin-bottom:36px}
.board .pad{padding:12px}.board .cap{padding:12px}.board .panel+.panel{margin-top:10px}.board .pad br{display:none}.board .pad .row{margin-top:12px}.mobile{background:white;height:100vh}.mobile .copy{font-size:15px}.mobile .pad{padding:16px}.mobile h2{font-size:18px}
`;
const views = [];
const add = (id, title, html, w = 1680, h = 1050) =>
  views.push({ id, title, html, w, h });
const split = (s) => s.split("|"),
  map = (s, f) => items(split(s), f);
const pad = (s) => '<div class="pad">' + s + "</div>",
  text = (a, b = "") =>
    '<div class="grow"><b>' +
    a +
    "</b>" +
    (b ? "<small>" + b + "</small>" : "") +
    "</div>";
const button = (t, n = "", p = "") => btn(n, t, p),
  primary = (t, n) => button(t, n, "primary");
const line = (a, b = "", c = "", n = "") =>
  R((n ? I(n, 19) : "") + text(a, b) + c, "item");
const stack = (...v) => "<div>" + v.join("") + "</div>";
const list = (t, s, ic = "CircleDot", c = "") =>
  P(
    t,
    map(s, (x) => {
      let [a, b, d] = x.split("~");
      return line(a, b, d ? "<a>" + d + "</a>" : "", ic);
    }),
    "",
    c,
  );
const side = (t, s) => list(t, s, "ChevronRight", "tint");
const note = (t, s = "", ok = false) =>
  '<div class="notice ' +
  (ok ? "good" : "") +
  '">' +
  I(ok ? "CircleCheck" : "TriangleAlert", 22) +
  text(t, s) +
  "</div>";
const field = (x) => {
  let [a, b] = x.split("~");
  return (
    "<label>" +
    a +
    '<div class="field">' +
    b +
    (b.endsWith(" ↓") ? "" : "") +
    "</div></label>"
  );
};
const fields = (t, s) =>
  P(t, '<div class="fields">' + map(s, field) + "</div>");
const stats = (s) =>
  G(
    "repeat(" + split(s).length + ",1fr)",
    ...split(s).map((x, i) => {
      let [a, b, c] = x.split("~");
      return (
        '<div class="panel kpi">' +
        I(["Layers", "Users", "Activity", "Clock", "Target"][i], 25) +
        '<div class="grow"><small>' +
        a +
        '</small><b class="accent">' +
        b +
        "</b></div>" +
        tag(c, i === 3 ? "gold" : "") +
        "</div>"
      );
    }),
  );
const table = (cols, rows) =>
  '<div class="panel"><table><tr>' +
  map(cols, (x) => "<th>" + x + "</th>") +
  "</tr>" +
  items(
    rows,
    (r) =>
      "<tr>" +
      map(
        r,
        (x) =>
          "<td>" +
          (x.startsWith("@")
            ? tag(x.slice(1))
            : x.startsWith("!")
              ? tag(x.slice(1), "gold")
              : x.startsWith(">")
                ? "<a>" + x.slice(1) + "</a>"
                : x) +
          "</td>",
      ) +
      "</tr>",
  ) +
  "</table></div>";
const actions = (s) =>
  R(map(s, (x, i) => (i === split(s).length - 1 ? primary(x) : button(x))));
const bar = (k) =>
  '<nav><img src="../../../assets/brand/maillido-logo-dark.svg">' +
  items(
    nav,
    (n, i) =>
      (i === 6 ? '<div class="grow"></div>' : "") +
      R(
        I(
          [
            "House",
            "Users",
            "Megaphone",
            "MessagesSquare",
            "BriefcaseBusiness",
            "ChartNoAxesCombined",
            "Settings",
          ][i],
          20,
        ) + n,
        i === k ? "on" : "",
      ),
  ) +
  I("Search") +
  profile +
  "</nav>";
const page = (id, k, title, sub, act, content) =>
  add(
    id,
    title,
    bar(k) +
      '<main><div class="line title"><div><h1>' +
      title +
      '</h1><p class="muted">' +
      sub +
      "</p></div>" +
      actions(act) +
      "</div>" +
      content +
      "</main>",
  );
const duo = (a, b) => G("minmax(0,1fr) 365px", stack(a), stack(b));
const crm = (t) =>
  tabs("Osoby|Firmy|Grupy i segmenty|Pola własne|Wykluczenia", t);
const wizard = (k) =>
  tabs("1　Odbiorcy|2　Treść|3　Harmonogram|4　Sprawdzenie", k);
const base = (k) =>
  screen("B", k).split('<body class="B">')[1].split("</body>")[0];
const anna = "anna@northline.example",
  box = "hello@maillido.example";
const people = (n = 6) =>
  names
    .slice(0, n)
    .map(
      (x, i) =>
        R(av(i) + "<b>" + x + "</b>") +
        "|" +
        companies[i] +
        "|" +
        ["PL", "DE", "DE", "PL"][i % 4],
    );
const timeline = list(
  "Historia kontaktu",
  "Odpowiedź od Anny Nowak~Dzisiaj, 10:24 · Współpraca w regionie DACH~Otwórz|Dodano notatkę~Wczoraj, 16:10 · Priorytet: dystrybutorzy w Berlinie|Wysłano ofertę~17 sty, 12:30 · Adam Dąbrowski~Zobacz|Utworzono szansę sprzedaży~16 sty, 09:45 · Northline · 18 000 EUR|Kontakt z importu~12 sty, 14:05 · partnerzy.csv",
  "Clock",
);
const related = side(
  "Następne działania",
  "Spotkanie z Anną~Czwartek, 11:00 · 20 min~Agenda|Partnerzy DACH~Sekwencja zatrzymana~Otwórz|Oferta dla Northline~18 000 EUR · Negocjacje~Szansa",
);
const alert = note(
  "Synchronizacja skrzynki sales@maillido.example zatrzymana",
  "Ostatni odbiór 09:42 · Sprawdź połączenie IMAP →",
);
add(
  "01",
  "Dzisiaj",
  base(0)
    .replace("<main>", '<main style="padding-bottom:10px">')
    .replace("</main>", alert + "</main>"),
);
add(
  "02",
  "Kontakty",
  base(1)
    .replace(
      "<table>",
      R(
        I("SquareCheck") +
          '<b>10 zaznaczonych</b><a class="grow">Zaznacz wszystkie 1 248 wyników</a>Przypisz język　 Dodaj do grupy　 Eksportuj',
        "item selected",
      ) + "<table>",
    )
    .replaceAll(I("Square", 15), I("SquareCheck", 15)),
);
page(
  "03",
  1,
  "Anna Nowak",
  "Kontakty  /  Northline  /  Dyrektorka sprzedaży",
  "Scal|Edytuj|Napisz po polsku",
  G(
    "365px 1fr 360px",
    stack(
      P(
        "Dane kontaktowe",
        R(person(0, "Northline · Szczecin"), "pad") +
          line(anna, "Główny adres", tag("PL")) +
          line("a.nowak@northline.example", "Służbowy", "<a>Ustaw główny</a>") +
          line("+48 000 000 001", "Telefon") +
          line("Adam Dąbrowski", "Opiekun") +
          line("Northline", "Od 2024 · Firma główna", "<a>+ Firma</a>"),
      ),
      side("Grupy i tagi", "Partnerzy DACH~Członkostwo ręczne|Dystrybucja~Tag"),
    ),
    stack(
      tabs("Oś czasu|Notatki|Wiadomości|Pliki"),
      timeline,
      P(
        "Nowa notatka",
        pad(
          "Omówić warunki wyłączności w Berlinie.<br><br>" +
            button("Dodaj notatkę", "Plus"),
        ),
      ),
    ),
    related,
  ),
);
page(
  "04",
  1,
  "Import kontaktów",
  "Kontakty  /  partnerzy.csv  ·  UTF-8  ·  1 248 wierszy",
  "Anuluj|Zapisz i zamknij|Sprawdź dane",
  wizard(0)
    .replace("Odbiorcy", "Mapowanie")
    .replace("Treść", "Walidacja")
    .replace("Harmonogram", "Import")
    .replace("Sprawdzenie", "Wynik") +
    duo(
      table("Kolumna w pliku|Przykład|Pole w MailLido|Stan", [
        "full_name|Anna Nowak|Imię i nazwisko ↓|@Dopasowano",
        "email|" + anna + "|Adres e-mail ↓|@Wymagane",
        "company|Northline|Firma ↓|@Dopasowano",
        "locale|pl-PL|Język ↓|!Sprawdź format",
        "country|Polska|Kraj ↓|@Dopasowano",
        "owner|Adam|Opiekun ↓|@Dopasowano",
        "region|Zachód|+ Utwórz pole ↓|!Wybierz typ",
        "notes|Kontakt z targów|Notatki ↓|@Dopasowano",
      ]) +
        note(
          "2 kolumny wymagają decyzji",
          "Plik źródłowy pozostanie dostępny do korekty.",
        ),
      side(
        "Zasady importu",
        "Duplikaty~Pytaj przed połączeniem~Zmień|Nieznany język~Pozostaw bez przypisania|Grupa docelowa~Partnerzy DACH~Zmień|Puste wartości~Nie nadpisuj danych",
      ) +
        list(
          "Formaty",
          "CSV lub XLSX~Pierwszy wiersz zawiera nagłówki",
          "FileSpreadsheet",
        ),
    ),
);
const campaignNames = [
  "Partnerzy DACH",
  "Dystrybutorzy PL",
  "Nordic B2B",
  "Integracje IT",
  "Targi w Berlinie",
  "Nowi partnerzy",
  "Rynek austriacki",
  "Spotkania wiosenne",
  "Branża morska",
];
const filters = (s) => R(map(s, (x) => button(x, "ChevronDown"))) + "<br>";
page(
  "05",
  2,
  "Kampanie",
  "9 kampanii · 3 aktywne · 2 wymagają uwagi",
  "Szablony|Nowa kampania",
  tabs("Wszystkie 9|Aktywne 3|Szkice 2|Wstrzymane 2|Zakończone 2") +
    filters("Nadawca|Język|Autor|Status|Więcej filtrów") +
    duo(
      table(
        "Kampania|Status|Języki|Postęp|Odpowiedzi|Dalej",
        campaignNames.map(
          (x, i) =>
            "<b>" +
            x +
            "</b>|" +
            [
              "Szkic",
              "@Aktywna",
              "@Aktywna",
              "@Aktywna",
              "!Wstrzymana",
              "!Wstrzymana",
              "Szkic",
              "Zakończona",
              "Zakończona",
            ][i] +
            "|" +
            ["PL · DE · EN", "PL", "EN"][i % 3] +
            '|<progress value="' +
            [0, 72, 45, 24, 51, 38, 0, 100, 100][i] +
            '" max="100"></progress>|' +
            [0, 15, 8, 3, 4, 7, 0, 22, 39][i] +
            "|>" +
            [
              "Edytuj",
              "Pauza",
              "Pauza",
              "Pauza",
              "Sprawdź",
              "Sprawdź",
              "Edytuj",
              "Raport",
              "Raport",
            ][i],
        ),
      ),
      side(
        "Partnerzy DACH",
        "148 odbiorców~PL · DE · EN|Nadawca~" +
          box +
          "|Autor~Adam Dąbrowski|Ostatnia zmiana~Dzisiaj, 10:15~Klonuj",
      ) + note("Brak tłumaczenia DE", "Uzupełnij treść kroku 2 →"),
    ),
);
const flow = (id, k, t, a, b) =>
  page(
    id,
    2,
    "Partnerzy DACH",
    "Kampanie  /  Szkic  /  " + t,
    "Zapisz szkic|" +
      ["Dalej: treść", "", "Dalej: sprawdzenie", "Sprawdź ponownie"][k],
    wizard(k) + duo(a, b),
  );
flow(
  "06",
  0,
  "Odbiorcy",
  fields(
    "Źródła odbiorców",
    "Grupa ręczna~Partnerzy handlowi ↓|Segment~Region DACH ↓|Dodaj osoby~+ Wybierz kontakty|Brak tłumaczenia~Wyklucz z wysyłki ↓",
  ) +
    table(
      "Osoba|Firma|Język|Wynik",
      people().map(
        (x, i) =>
          x +
          "|" +
          [
            "@Uwzględniono",
            "@Uwzględniono",
            "!Duplikat",
            "!Rezygnacja",
            "@Uwzględniono",
            "!Brak wersji",
          ][i],
      ),
    ),
  side(
    "148 adresów do wysyłki",
    "Źródła~172 wpisy~Edytuj|12 duplikatów~Identyczny adres|8 wykluczeń~Rezygnacje i blokady|4 bez tłumaczenia~Brak wersji językowej~Pokaż",
  ) + note("24 wpisy pominięte", "Sprawdź listę przed zatwierdzeniem."),
);
add(
  "07",
  "Edytor kampanii",
  base(2)
    .replace("Treść wiadomości", "Treść wiadomości · HTML / Tekst")
    .replace("Po 3 dniach", "Po 3 dniach · Brak DE"),
);
flow(
  "08",
  2,
  "Harmonogram",
  fields(
    "Okno wysyłki",
    "Strefa czasowa~Europe/Warsaw ↓|Dni robocze~Pon　Wt　Śr　Czw　Pt|Od~09:00|Do~16:30|Limit skrzynki~40 wiadomości / dzień|Odstęp~Od 5 do 9 minut",
  ) +
    list(
      "Reguły zatrzymania",
      "Po odpowiedzi~Zatrzymaj kolejne kroki~Włączone|Po rezygnacji~Natychmiastowa blokada~Wymagane|Śledzenie otwarć i kliknięć~Nie dodawaj pikseli ani linków śledzących~Wyłączone|Przerwy~Pomiń święta i dni wolne~Edytuj",
      "Clock",
    ),
  side(
    "Najbliższe terminy",
    "Środa · 09:00~Pierwszy kontakt|Poniedziałek · 09:00~Przypomnienie po weekendzie|Zmiana czasu~09:00 CET = 08:00 UTC przed zmianą; 09:00 CEST = 07:00 UTC po zmianie",
  ) +
    note(
      "Limit współdzielony",
      "Dwie inne kampanie korzystają z tej skrzynki.",
    ),
);
flow(
  "09",
  3,
  "Kontrola",
  note(
    "Nie można uruchomić kampanii",
    "Usuń dwie blokady, a następnie sprawdź kampanię ponownie.",
  ) +
    list(
      "Wymaga poprawy",
      "Brak treści DE~Krok 2 · 42 odbiorców~Uzupełnij tłumaczenie|Niepotwierdzony adres zwrotny~Tożsamość: Partnerzy~Sprawdź adres",
      "CircleAlert",
    ) +
    list(
      "Sprawdzone",
      "Odbiorcy~148 unikalnych adresów · 24 pominięte~Pokaż|Harmonogram~Poniedziałek – piątek, 09:00–16:30|Rezygnacja~Usługa publiczna dostępna|Limit~40 wiadomości dziennie",
      "CircleCheck",
    ),
  side(
    "Wersja 04",
    "Nadawca~" +
      box +
      "|Śledzenie~Wyłączone|Zatwierdzenie~Wymagane po zmianie treści lub odbiorców",
  ) +
    P(
      "Uruchomienie",
      pad(
        '<small>Przycisk będzie dostępny po poprawieniu błędów.</small><br><br><div style="opacity:.45">' +
          button("Zatwierdź i zaplanuj", "Lock") +
          "</div>",
      ),
    ),
);
const delivery = table(
  "Odbiorca|Firma|Język|Krok|Stan|Szczegóły",
  people(8).map(
    (x, i) =>
      x +
      "|" +
      (1 + (i % 3)) +
      "|" +
      [
        "@Odpowiedź",
        "!Wynik nieznany",
        "@Przyjęto SMTP",
        "!Odbicie",
        "@Przyjęto SMTP",
        "W kolejce",
        "@Odpowiedź",
        "Zatrzymano",
      ][i] +
      "|>Otwórz →",
  ),
);
page(
  "10",
  2,
  "Dystrybutorzy PL",
  "Kampanie  /  Aktywna  /  Ostatnia synchronizacja 10:28",
  "Eksportuj|Wstrzymaj",
  tabs("Przegląd|Odbiorcy|Treść|Historia", 1) +
    stats(
      "Odbiorcy~200~100%|Przyjęte SMTP~144~72%|Odpowiedzi~15~10,4%|Niepewne~1~Sprawdź",
    ) +
    duo(
      delivery,
      side(
        "Michael Keller",
        "Krok 2~Przypomnienie|Ostatnia próba~10:17 · Timeout po DATA|Stan~Wynik nieznany~Sprawdź",
      ) + note("Brak potwierdzenia", "Automatyczne ponowienie zablokowane."),
    ),
);
const inbox = base(3)
  .replace("Odpowiedz</b>", "Odpowiedz ↓</b>")
  .replace("Szkic zapisany", "Szkic zapisany · Dodaj plik")
  .replace("Utwórz szansę", "Utwórz szansę");
add("11", "Rozmowy", inbox);
page(
  "12",
  3,
  "Kosz",
  "Rozmowy  /  " + box,
  "Anuluj|Przywróć wybrane",
  tabs("Odebrane|Wysłane|Szkice|Archiwum|Kosz", 4) +
    duo(
      table(
        "Wątek|Wiadomości|Usunięto|Rozmiar|Akcja",
        names
          .slice(0, 8)
          .map(
            (x, i) =>
              (i < 2 ? "☑ " : "☐ ") +
              x +
              "|" +
              (i + 1) +
              "|" +
              (20 - i) +
              " sty|" +
              (i + 1) +
              " MB|>Przywróć",
          ),
      ),
      side(
        "Zaznaczono 2 wątki",
        "3 wiadomości~3 MB|Usuwanie lokalne~Nie zmienia skrzynki na serwerze",
      ) +
        P(
          "Trwałe usunięcie",
          pad(
            "Tej operacji nie można cofnąć.<br><br>" +
              button("Potwierdź usunięcie", "Trash2"),
          ),
        ),
    ),
);
const phases = ["Nowe", "Kwalifikacja", "Oferta", "Negocjacje", "Wygrane"];
page(
  "13",
  4,
  "Sprzedaż",
  "Lejek handlowy  /  15 szans  ·  210 000 EUR",
  "Konfiguruj etapy|Dodaj szansę",
  tabs("Tablica|Lista|Zadania|Kalendarz") +
    '<div class="board">' +
    filters("Wszystkie zespoły|Opiekun|Waluta") +
    G(
      "repeat(5,1fr)",
      ...phases.map((x, i) =>
        stack(
          R('<h2 class="grow">' + x + "</h2>" + tag(3) + I("Ellipsis")) +
            '<p class="muted">42 000 EUR</p><br>' +
            items([0, 1, 2], (j) =>
              P(
                companies[(i * 3 + j + 3) % 12],
                pad(
                  "<h2>" +
                    [18000, 14000, 10000][j].toLocaleString("pl") +
                    " EUR</h2><br>" +
                    R(av((i * 3 + j + 3) % 12) + names[(i * 3 + j + 3) % 12]) +
                    "<br>" +
                    R(
                      I("CalendarDays") +
                        [
                          "Spotkanie · 11:00",
                          "Oferta · jutro",
                          "Telefon · pt.",
                        ][j],
                    ),
                ),
                I("MoreHorizontal"),
                i === 4 ? "tint" : "",
              ),
            ),
        ),
      ),
    ),
);
page(
  "14",
  4,
  "Oferta dla Northline",
  "Sprzedaż  /  Negocjacje  /  Adam Dąbrowski",
  "Oznacz jako przegraną|Oznacz jako wygraną",
  tabs(phases.join("|"), 3) +
    duo(
      fields(
        "Warunki",
        "Wartość~18 000 EUR|Termin decyzji~31 stycznia|Osoba kontaktowa~Anna Nowak ↓|Źródło~Współpraca w regionie DACH ↗",
      ) + timeline,
      related +
        list(
          "Zmiany etapu",
          "Negocjacje~Dzisiaj, 10:25|Oferta~17 sty, 12:30|Kwalifikacja~16 sty, 15:00",
          "History",
        ),
    ),
);
const chart = P(
  "Wiadomości przyjęte przez SMTP",
  pad(
    '<div style="height:225px;display:flex;gap:13px;align-items:end">' +
      items(
        [
          12, 27, 36, 25, 40, 0, 0, 29, 35, 22, 38, 34, 0, 0, 33, 24, 16, 20,
          32, 0, 0,
        ],
        (x, i) =>
          '<div style="text-align:center;flex:1"><small>' +
          x +
          '</small><div style="border-radius:5px 5px 0 0;background:' +
          (i === 4 ? "#004f40" : "#39b48b") +
          ";height:" +
          4.3 * x +
          'px"></div><small>' +
          (i + 1) +
          "</small></div>",
      ) +
      "</div>",
  ),
  "Styczeń · dzień miesiąca",
);
page(
  "15",
  5,
  "Raporty",
  "1–21 stycznia  ·  Europe/Warsaw  ·  Dane z 10:28",
  "Zakres dat|Eksportuj CSV",
  tabs("Przegląd|Kampanie|Skrzynki|Sprzedaż") +
    stats(
      "Przyjęte SMTP~423~21 dni|Odpowiedzi~42~9,9%|Odbicia~6~1,4%|Otwarcia~—~Wyłączone",
    ) +
    duo(
      chart +
        table("Kampania|Przyjęte|Odpowiedzi|Odsetek|Zdarzenia", [
          "Dystrybutorzy PL|144|15|10,4%|>Pokaż",
          "Nordic B2B|165|18|10,9%|>Pokaż",
          "Integracje IT|114|9|7,9%|>Pokaż",
        ]),
      side(
        "Sprzedaż",
        "Wygrane · EUR~42 000 EUR|Wygrane · PLN~26 000 PLN|Otwarte szanse~12~Pokaż",
      ) +
        list(
          "Jak liczymy?",
          "Odpowiedzi~42 odpowiedzi / 423 przyjęte wiadomości|Otwarcia~Brak pomiaru nie oznacza zera.",
          "Info",
        ),
    ),
);
const settings = [
  "Ogólne",
  "Skrzynki",
  "Nadawcy",
  "Zespół",
  "Usługi publiczne",
  "Kopie zapasowe",
  "Dziennik zdarzeń",
  "Aktualizacje",
];
const set = (id, k, title, acts, body) =>
  page(
    id,
    6,
    title,
    "Ustawienia  /  " + settings[k],
    acts,
    G(
      "238px minmax(0,1fr)",
      P(
        "Ustawienia",
        items(settings, (x, i) =>
          R(
            I(
              [
                "Settings",
                "Mail",
                "Signature",
                "Users",
                "Globe",
                "Database",
                "History",
                "Download",
              ][i],
            ) + x,
            "item " + (k === i ? "selected" : ""),
          ),
        ),
      ),
      stack(body),
    ),
  );
const mb = table(
  "Skrzynka|Logowanie|Odbiór|Wysyłka|Uprawnienia|Akcja",
  [
    "hello|@Poprawne|@10:28|@Gotowa|Odczyt i wysyłka|>Testuj",
    "sales|@Poprawne|!Błąd IMAP|Wstrzymana|Odczyt i wysyłka|>Testuj",
    "team|Nie sprawdzono|—|Nieaktywna|Odczyt|>Testuj",
    "office|@Poprawne|@10:25|Wstrzymana|Odczyt|>Testuj",
  ].map((x) => x.replace("|", "@maillido.example|")),
);
set(
  "16",
  1,
  "Skrzynki pocztowe",
  "Synchronizuj|Dodaj skrzynkę",
  stats("Połączone~3~z 4|Gotowe do wysyłki~1~SMTP|Błędy odbioru~1~IMAP") +
    mb +
    note(
      "sales@maillido.example · Ostatnia udana synchronizacja 09:42",
      "Popraw dane serwera IMAP i ponów test. Sam zapis ustawień nie aktywuje wysyłki.",
    ) +
    list(
      "Ostatnie testy",
      "hello · 10:28~SMTP oraz IMAP poprawne~Szczegóły|sales · 10:22~Odrzucono logowanie IMAP~Popraw",
      "Activity",
    ),
);
set(
  "17",
  1,
  "Dodaj skrzynkę",
  "Anuluj|Zapisz jako nieaktywną|Testuj połączenie",
  tabs("SMTP / IMAP|Google Workspace|Microsoft 365") +
    duo(
      fields(
        "Tożsamość",
        "Nazwa nadawcy~MailLido Team|Adres~sales@maillido.example",
      ) +
        fields(
          "Poczta wychodząca · SMTP",
          "Serwer~smtp.maillido.example|Port i zabezpieczenie~587 · STARTTLS ↓|Login~sales@maillido.example|Hasło~••••••••••••",
        ) +
        fields(
          "Poczta przychodząca · IMAP",
          "Serwer~imap.maillido.example|Port i zabezpieczenie~993 · TLS ↓|Login~sales@maillido.example|Hasło~••••••••••••",
        ),
      side(
        "Test przed zapisem",
        "SMTP~Połączono · 180 ms~Ponów|IMAP~Błąd logowania · 10:22~Ponów",
      ) +
        note(
          "IMAP odrzucił hasło",
          "Sprawdź login i hasło aplikacji. Następnie ponów test.",
        ) +
        list(
          "Aktywacja",
          "Wysyłka wyłączona~Wymaga poprawnych testów i osobnego włączenia.",
          "Lock",
        ),
    ),
);
const tools = R(
  items(["Bold", "Italic", "Link", "List", "Paperclip"], (x) => I(x)) +
    '<div class="grow"></div><a>Wstaw zmienną</a>',
  "tools",
);
set(
  "18",
  2,
  "Profil nadawcy",
  "Zapisz szkic|Opublikuj wersję",
  fields("Tożsamość", "Nadawca~MailLido Team ↓|Adres odpowiedzi~" + box) +
    tabs("PL · domyślny|EN|DE · dziedziczy|FR · brak|+ Język") +
    G(
      "1fr 1fr",
      P(
        "Stopka · Polska",
        tools +
          pad(
            "Pozdrawiam,<br><b>{{ nadawca }}</b><br>Partnerstwa · MailLido<br><br>" +
              tag("Wersja 3"),
          ),
      ),
      P(
        "Podgląd",
        pad(
          "Pozdrawiam,<br><b>MailLido Team</b><br>Partnerstwa · MailLido<br><br><a>" +
            box +
            "</a>",
        ),
        "Anna Nowak",
        "tint",
      ),
    ) +
    list(
      "Użycie i podpis",
      "3 kampanie~Publikacja nie zmienia zatwierdzonych wersji~Pokaż|Podpis S/MIME~Certyfikat ważny do 18 marca~Zarządzaj",
      "ShieldCheck",
    ),
);
set(
  "19",
  3,
  "Zespół i dostęp",
  "Role|Zaproś osobę",
  table("Osoba|Rola|Status|Odczyt|Wysyłka|Akcja", [
    "Adam Dąbrowski|Właściciel|@Aktywny|4 skrzynki|1 skrzynka|>Przekaż rolę",
    "Marta Lis|Administrator|@Aktywna|2 skrzynki|1 skrzynka|>Edytuj",
    "Jan Kowal|Użytkownik|@Aktywny|hello|Brak|>Edytuj",
    "Ola Kot|Obserwator|!Wygasło|Brak|Brak|>Zaproś ponownie",
    "Lidia Maj|Użytkownik|Oczekuje|Brak|Brak|>Cofnij",
  ]) +
    duo(
      fields(
        "Jan Kowal · Uprawnienia",
        "Rola~Użytkownik ↓|Zespół~Sprzedaż ↓|Odczyt~hello ↓|Wysyłka~Brak ↓",
      ),
      side(
        "Dostęp",
        "Odbierz dostęp~Unieważnij sesje i uprawnienia~Sprawdź|Skrzynki~Rola zespołowa nie nadaje dostępu.",
      ),
    ),
);
set(
  "20",
  4,
  "Usługi publiczne",
  "Certyfikaty|Uruchom test",
  stats(
    "Domena publiczna~200 OK~HTTPS|Połączenie prywatne~mTLS~Aktywne|Śledzenie~Wył.~Opcjonalne",
  ) +
    duo(
      list(
        "Kontrola usług",
        "Rezygnacja~preferences.example · Test potwierdzenia 10:20~Działa|Pobieranie zdarzeń~Ostatnia synchronizacja 10:27~Działa|Śledzenie~Usługa niedostępna · Nie dołączaj pikseli~Wyłączone|Baza publiczna~Oddzielna instancja · Brak adresów e-mail~Szczegóły",
        "Globe",
      ) +
        fields(
          "Dostęp do panelu",
          "Sieć prywatna~NetBird ↓|Proxy~Cloudflare Tunnel ↓",
        ),
      side(
        "Certyfikat TLS",
        "Let’s Encrypt~Ważny jeszcze 14 dni|Weryfikacja~DNS-01 · Cloudflare~Zmień",
      ) +
        note(
          "Odnowienie nieudane",
          "Sprawdź uprawnienia tokena DNS. Aktualny certyfikat pozostaje aktywny.",
        ),
    ),
);
set(
  "21",
  5,
  "Kopie i odtwarzanie",
  "Zweryfikuj|Zaplanuj kopię",
  stats(
    "Ostatnia kopia~02:00~Dziś|Transfer~02:14~Zakończony|Próba odtworzenia~14 sty~12 min",
  ) +
    table("Data|Zakres|Rozmiar|Szyfrowanie|Transfer|Kontrola", [
      "21 sty 02:00|CRM|1,8 GB|@Tak|@Zakończony|>Zweryfikuj",
      "21 sty 02:00|Publiczna|12 MB|@Tak|@Zakończony|>Zweryfikuj",
      "20 sty 02:00|CRM|1,7 GB|@Tak|@Zakończony|>Raport",
      "20 sty 02:00|Publiczna|11 MB|@Tak|!Błąd|>Dziennik",
    ]) +
    fields(
      "Harmonogram",
      "Częstotliwość~Codziennie · 02:00|Retencja~30 dni|Cel~Magazyn poza serwerem|Po odtworzeniu~Wysyłka wstrzymana",
    ) +
    note(
      "Odtwarzanie wykonuje administrator na serwerze",
      "W panelu można sprawdzić kopię i zobaczyć skutki odtworzenia.",
    ),
);
const logo = '<img src="../../../assets/brand/maillido-logo-dark.svg">';
function auth(id, t, desc, body, action, link = "Wróć do logowania") {
  add(
    id,
    t,
    '<div class="auth"><div class="art">' +
      logo +
      '</div><article><div class="eyebrow" style="margin-left:0">Panel prywatny</div><h1>' +
      t +
      "</h1><p>" +
      desc +
      "</p>" +
      body +
      "<br>" +
      primary(action) +
      "<br><a>" +
      link +
      "</a></article></div>",
  );
}
auth(
  "22",
  "Zaloguj się",
  "Otwórz prywatny panel zespołu.",
  field("Adres e-mail~adam@maillido.example") +
    field("Hasło~••••••••••••　　 " + I("Eye")) +
    R(I("Square") + "Zapamiętaj to urządzenie"),
  "Zaloguj się",
  "Nie pamiętasz hasła?",
);
auth(
  "23",
  "Pierwsze uruchomienie",
  "Utwórz konto właściciela. Wysyłka pozostanie wyłączona do czasu sprawdzenia skrzynki.",
  field("Adres e-mail~adam@maillido.example") +
    field("Hasło · minimum 12 znaków~••••••••••••••") +
    field("Powtórz hasło~••••••••••••••") +
    line(
      "Pusta przestrzeń",
      "Rozpocznij od własnych danych",
      I("CircleCheck"),
      "Database",
    ) +
    line(
      "Oddzielne demo",
      "Przykładowe kontakty bez wysyłki",
      I("Circle"),
      "LayoutDashboard",
    ),
  "Utwórz przestrzeń",
  "Konfiguracja 2FA jest opcjonalna",
);
function opt(id, t, d, a) {
  add(
    id,
    t,
    '<div class="public"><article>' +
      logo.replace("dark", "light") +
      "<br>" +
      I("Mail", 32) +
      "<br><br><h1>" +
      t +
      "</h1><p>" +
      d +
      "</p>" +
      (a ? primary(a) : "Możesz zamknąć tę kartę.") +
      "</article></div>",
    1280,
    840,
  );
}
opt(
  "24",
  "Zrezygnować z wiadomości?",
  "Potwierdź, że nie chcesz już otrzymywać wiadomości z tej listy. Jeśli zmienisz zdanie, po prostu zamknij tę kartę.",
  "Potwierdzam rezygnację",
);
add(
  "25",
  "Rozmowy · ciemny motyw",
  '<div class="dark">' +
    inbox
      .replace("Szkic zapisany · Dodaj plik", "Szkic zapisany")
      .replace(
        "Dzień dobry,",
        "<small>Obrazy zewnętrzne zablokowane · Pokaż tekst</small><br>Dzień dobry,",
      ) +
    "</div>",
);
add(
  "26",
  "Odpowiedź mobilna",
  '<div class="mobile">' +
    R(
      I("ArrowLeft") +
        '<b class="grow">Rozmowy</b>' +
        I("UserRound") +
        I("Ellipsis"),
      "cap",
    ) +
    pad(
      "<h2>Re: Współpraca w regionie DACH</h2><br>" +
        R(person(0, anna)) +
        "<br>Czy możemy spotkać się w czwartek o 11:00?",
    ) +
    R(I("Reply") + "Odpowiedz　" + I("ChevronDown"), "item") +
    tools +
    pad("Dzień dobry Pani Anno,<br><br>czwartek o 11:00 mi odpowiada.") +
    note("agenda.pdf · Błąd", "Ponów przesyłanie →") +
    R(
      I("Paperclip") +
        '<small class="grow">Zapisano</small>' +
        primary("Wyślij", "Send"),
      "item",
    ) +
    '<div style="background:#e2e7ec;text-align:center;padding:7px">' +
    map(
      "QWERTYUIOP|ASDFGHJKL|⇧ZXCVBNM⌫",
      (x) =>
        items(
          [...x],
          (l) =>
            '<span style="display:inline-block;background:white;margin:3px;width:30px;padding:10px 0;border-radius:5px">' +
            l +
            "</span>",
        ) + "<br>",
    ) +
    R('123　 😊 <span class="grow panel pad">Spacja</span> Wróć') +
    "<br>━━━</div></div>",
  390,
  844,
);
set(
  "27",
  0,
  "Ustawienia ogólne",
  "Anuluj|Zapisz zmiany",
  tabs("Mój profil|Organizacja|Bezpieczeństwo|Limity") +
    duo(
      fields(
        "Mój profil",
        "Imię i nazwisko~Adam Dąbrowski|Adres~adam@maillido.example|Język interfejsu~Polski ↓|Strefa czasowa~Europe/Warsaw ↓|Wygląd~Systemowy ↓|Format czasu~24 godziny ↓",
      ) +
        list(
          "Bezpieczeństwo",
          "Uwierzytelnianie 2FA~Opcjonalne · Wyłączone~Skonfiguruj|Sesje~2 urządzenia~Zarządzaj|Hasło~Zmieniono 12 stycznia~Zmień",
          "Shield",
        ),
      side(
        "Organizacja",
        "Język domyślny~Polski|Strefa czasowa~Europe/Warsaw|Przestrzeń~3,6 GB z 20 GB|Limit wysyłki~40 na skrzynkę dziennie",
      ),
    ),
);
page(
  "28",
  1,
  "Wykluczenia",
  "Kontakty  /  Ograniczenia wysyłki",
  "Eksportuj|Dodaj blokadę",
  crm(4) +
    filters("Źródło", "") +
    duo(
      table(
        "Adres|Źródło|Od|Zakres|Akcja",
        names
          .slice(0, 8)
          .map(
            (n, i) =>
              n.split(" ")[0].toLowerCase() +
              "@firma.example|" +
              ["!Rezygnacja", "Ręcznie", "Odbicie"][i % 3] +
              "|" +
              (21 - i) +
              " sty|Kampanie|>" +
              (i % 3 === 1 ? "Sprawdź usunięcie" : "Szczegóły"),
          ),
      ),
      side(
        "anna@firma.example",
        "Rezygnacja~21 sty, 09:42 · Strona publiczna|Blokada ręczna~19 sty, 17:10 · Adam",
      ) +
        note(
          "Dwie aktywne blokady",
          "Usunięcie blokady ręcznej nie cofnie rezygnacji odbiorcy.",
        ),
    ),
);
set(
  "29",
  6,
  "Dziennik zdarzeń",
  "Eksportuj widoczny zakres",
  filters("Ostatnie 7 dni|Osoba|Obiekt|Wynik") +
    table(
      "Czas|Osoba|Operacja|Obiekt|Wynik|Szczegóły",
      split(
        "Zmiana profilu|Test IMAP|Pobranie zdarzeń|Edycja treści|Import CSV|Cofnięcie roli|Transfer kopii|Test SMTP|Logowanie",
      ).map(
        (s, i) =>
          "21 sty " +
          (10 - Math.floor(i / 3)) +
          ":" +
          (58 - i * 4) +
          "|" +
          ["Adam", "Marta", "System"][i % 3] +
          "|" +
          s +
          "|" +
          [
            "Profil",
            "sales",
            "Publiczne",
            "Partnerzy",
            "Kontakty",
            "Zespół",
            "CRM",
            "hello",
            "Panel",
          ][i] +
          "|" +
          (i === 1 ? "!Błąd" : "@OK") +
          "|>Otwórz",
      ),
    ) +
    note(
      "Zakres administratora",
      "Hasła, tokeny i treść wiadomości są ukryte również w eksporcie.",
      true,
    ),
);
page(
  "30",
  1,
  "Firmy",
  "Kontakty  /  842 firmy",
  "Importuj|Dodaj firmę",
  crm(1) +
    R(search + button("Opiekun", "Filter")) +
    "<br>" +
    duo(
      table(
        "Firma|Kraj|Osoby|Opiekun|Otwarte szanse|Profil",
        companies
          .slice(0, 10)
          .map(
            (x, i) =>
              "<b>" +
              x +
              "</b>|" +
              ["PL", "DE", "AT"][i % 3] +
              "|" +
              (i + 2) +
              "|" +
              ["Adam", "Marta"][i % 2] +
              "|" +
              ((i % 3) + 1) +
              "|>Otwórz",
          ),
      ),
      side(
        "Northline",
        "Szczecin · Polska~northline.example|Anna Nowak~Dyrektorka sprzedaży~Profil|Piotr Kowal~Dyrektor finansowy|Otwarta oferta~18 000 EUR|Spotkanie~Czwartek, 11:00",
      ) + note("Wspólny adres", "Wybierz osobę przed rozpoczęciem rozmowy."),
    ),
);
page(
  "31",
  1,
  "Grupy i segmenty",
  "Kontakty  /  Segment dynamiczny  /  Partnerzy DACH",
  "Zapisz|Utwórz kampanię",
  crm(2) +
    G(
      "290px 1fr 390px",
      side(
        "Listy",
        "Partnerzy DACH~Segment · 148|Do kontaktu~Segment · 24|Klienci PL~Grupa ręczna · 86|Dystrybucja~Tag · 216",
      ),
      stack(
        P(
          "Spełnij wszystkie warunki",
          line("Kraj", "Należy do", tag("DE　AT　CH")) +
            line("Adres e-mail", "Jest dostępny", tag("Tak")) +
            pad(
              P(
                "Dowolny z warunków",
                line("Tag", "Zawiera", tag("Dystrybucja")) +
                  line("Grupa", "Należy do", tag("Partnerzy")),
                "LUB",
              ) +
                "<br>" +
                actions("Dodaj grupę|Dodaj warunek"),
            ),
        ),
        note(
          "148 pasujących osób",
          "Liczba adresów po wykluczeniach może być mniejsza.",
          true,
        ),
      ),
      P(
        "Podgląd na żywo",
        items(names.slice(1, 8), (n, i) =>
          R(person(i + 1, companies[i + 1]), "item"),
        ),
        "148 osób",
      ),
    ),
);
const calendar = P(
  "Styczeń",
  pad(
    G(
      "repeat(7,1fr)",
      ...split("Pn|Wt|Śr|Cz|Pt|So|Nd").map((x) => "<b>" + x + "</b>"),
      ...Array.from(
        { length: 33 },
        (_, i) =>
          '<div style="height:78px;padding:9px;border-top:1px solid #dde6e4;background:' +
          (i === 22 ? "#cceedd" : "white") +
          '">' +
          (i < 2 ? "" : i - 1) +
          "<br>" +
          (i % 4 === 2 ? tag(i === 22 ? "5 zadań" : "2 wpisy") : "") +
          "</div>",
      ),
    ),
  ),
  "←　 Dziś　 →",
);
page(
  "32",
  4,
  "Kalendarz",
  "Sprzedaż  /  Wtorek, 21 stycznia",
  "Pobierz ICS|Nowe zadanie",
  tabs("Dzień|Miesiąc|Zaległe 2|Wykonane", 1) +
    G(
      "1fr 440px",
      calendar,
      stack(
        list(
          "Plan · Adam",
          "09:00 · Wysyłka~Nordic B2B|10:30 · Zadanie~Rozmowa z Anną Nowak~Otwórz|11:00 · Zadanie~Oferta dla Keller GmbH|12:30 · Spotkanie~Demo dla Baltic Labs|14:00 · Zadanie~Sprawdź tłumaczenie|15:00 · Zadanie~Zamknij ofertę|16:30 · Zadanie~Podsumowanie tygodnia",
          "Clock",
        ),
        note(
          "Przypomnienie 15 min wcześniej",
          "Pobranie ICS nie wysyła zaproszenia.",
        ),
      ),
    ),
);
page(
  "33",
  1,
  "Pola własne",
  "Kontakty  /  Definicje danych",
  "Zmień kolejność|Dodaj pole",
  crm(3) +
    duo(
      table("Nazwa|Typ|Domyślnie|Przykład|Użycie|Edycja", [
        "Region|Lista|—|Zachód|145|>Edytuj",
        "Branża|Lista|—|Transport|98|>Edytuj",
        "Data spotkania|Data|—|23 sty|54|>Edytuj",
        "Wartość|Liczba|0|1200|26|>Edytuj",
        "Partner|Tak / Nie|Nie|Tak|68|>Edytuj",
        "Uwagi|Tekst|—|Po targach|28|>Edytuj",
      ]),
      side(
        "Region",
        "Typ~Lista jednokrotnego wyboru|Opcje~Północ · Południe · Wschód · Zachód~Edytuj|Wykorzystanie~145 osób i 2 segmenty",
      ) + note("Pole jest używane", "Zmiana typu i usunięcie są zablokowane."),
    ),
);
page(
  "34",
  0,
  "Stany interfejsu",
  "Przegląd komunikatów · przykłady niezależnych sytuacji",
  "Wróć do projektu",
  G(
    "repeat(3,1fr)",
    ...split(
      "Ładowanie~Pobieramy kontakty…~Poczekaj|Pusta baza~Zacznij od dodania pierwszej osoby.~Dodaj kontakt|Brak wyników~Żaden kontakt nie spełnia filtrów.~Wyczyść filtry|Niepełne dane~Dwie skrzynki nie odpowiedziały.~Pokaż szczegóły|Nieaktualne dane~Ostatnia synchronizacja 09:42.~Odśwież|Błąd pola~Hasło wymaga co najmniej 12 znaków.~Popraw hasło|Brak dostępu~Nie masz dostępu do tej skrzynki.~Wróć do listy|Brak sieci~Szkic pozostaje na tym urządzeniu.~Połącz ponownie|Konflikt~Marta zapisała nowszą wersję.~Porównaj zmiany|Błąd zapisu~Nie udało się zapisać kontaktu.~Spróbuj ponownie|Import częściowy~12 wierszy wymaga poprawy.~Pobierz błędy|Sesja wygasła~Zaloguj się, aby kontynuować.~Zaloguj się",
    ).map((x) => {
      let [a, b, c] = x.split("~");
      return P(a, pad(b + "<br><br><a>" + c + " →</a>"));
    }),
  ),
);
const review = (id, k, t, sub, act, heading, body, tips) =>
  page(id, k, t, sub, act, duo(P(heading, body), side("Szczegóły", tips)));
set(
  "35",
  1,
  "Połącz konto",
  "Anuluj|Przejdź do Google",
  tabs("SMTP / IMAP|Google Workspace|Microsoft 365", 1) +
    duo(
      list(
        "Zakres dostępu",
        "Tożsamość~Sprawdź adres konta po powrocie od dostawcy|Odczyt poczty~Synchronizacja folderów i odpowiedzi|Wysyłanie~Wymaga osobnej aktywacji skrzynki",
        "ShieldCheck",
      ) +
        note(
          "Autoryzacja poza MailLido",
          "Hasło podajesz bezpośrednio u dostawcy.",
        ),
      side(
        "Po powrocie",
        "Potwierdź adres~Unikaj połączenia niewłaściwego konta.|Sprawdź dostęp~Przetestuj odbiór i wysyłkę.",
      ),
    ),
);
set(
  "36",
  1,
  "Odłącz konto Microsoft",
  "Zachowaj połączenie|Odłącz konto",
  note(
    "Zatrzymasz synchronizację i wysyłkę",
    "Dwie kampanie wymagają przypisania innego nadawcy.",
  ) +
    list(
      "Skutki odłączenia",
      "office@maillido.example~Usunięcie lokalnego tokena dostępu|Zapisane wiadomości~Pozostaną dostępne uprawnionym osobom|Dostawca~Sprawdź również zgodę po stronie Microsoft",
      "Unplug",
    ) +
    fields(
      "Potwierdzenie",
      "Wpisz nazwę skrzynki~office@maillido.example|Weryfikacja~Potwierdź tożsamość →",
    ),
);
page(
  "37",
  3,
  "Współpraca w regionie DACH",
  "Rozmowy  /  Anna Nowak  /  3 wiadomości",
  "Archiwizuj|Utwórz zadanie|Odpowiedz",
  duo(
    P(
      "Adam Dąbrowski · 17 sty, 12:30",
      pad("Czy Northline planuje rozszerzyć sprzedaż na rynek niemiecki?"),
      "Pokaż",
    ) +
      P(
        "Anna Nowak · 20 sty, 16:15",
        pad("Tak, szukamy partnerów na terenie Berlina."),
        "Pokaż",
      ) +
      P(
        "Anna Nowak · dzisiaj, 10:24",
        pad(
          "Dzień dobry,<br><br>czy możemy spotkać się w czwartek o 11:00?<br><br>Pozdrawiam, Anna<br><br>" +
            button("agenda.pdf · 142 KB", "Paperclip"),
        ) + R(actions("Przekaż|Odpowiedz wszystkim|Odpowiedz"), "item"),
        "Usuń wiadomość",
      ),
    related +
      side(
        "Zarządzaj wątkiem",
        "Przypisano do Adama~Zmień opiekuna|Przenieś do kosza~Wszystkie 3 wiadomości",
      ),
  ),
);
page(
  "38",
  3,
  "Nowa wiadomość",
  "Rozmowy  /  Szkic zapisany o 10:26",
  "Zamknij|Wyślij",
  duo(
    P(
      "Zwykły tekst",
      line("Od", box, "<a>Zmień</a>") +
        line("Do", anna, "<a>DW　UDW</a>") +
        line("Temat", "Spotkanie w czwartek") +
        pad(
          '<div class="copy">Dzień dobry Pani Anno,<br><br>potwierdzam spotkanie w czwartek o 11:00. W załączniku przesyłam agendę.<br><br>Pozdrawiam,<br>Adam Dąbrowski</div><br><br>' +
            button("agenda.pdf · 142 KB", "Paperclip"),
        ) +
        R(
          I("Paperclip") + " Dodaj plik　 " + I("Signature") + " Stopka: brak",
          "tools",
        ),
    ),
    side(
      "Korespondencja",
      "Jeden odbiorca~Anna Nowak · Northline|Śledzenie~Wyłączone|Link rezygnacji~Nie jest dodawany|Sekwencja~Brak automatycznych wiadomości",
    ),
  ),
);
page(
  "39",
  2,
  "Szablony wiadomości",
  "Kampanie  /  Biblioteka",
  "Importuj|Nowy szablon",
  tabs("Wszystkie|Moje|Udostępnione|Archiwalne") +
    duo(
      table(
        "Szablon|Wersja|Języki|Autor|Stan|Akcja",
        campaignNames
          .slice(0, 7)
          .map(
            (x, i) =>
              x +
              "|v" +
              (i + 1) +
              "|PL · EN · DE|Adam|" +
              (i === 2 ? "!Szkic" : "@Opublikowano") +
              "|>Użyj kopii",
          ),
      ),
      side(
        "Partnerzy DACH",
        "Wersja 1~Opublikowano 10 stycznia|Zmienne~Firma, nadawca|Historia~Utwórz wersję 2",
      ) +
        P(
          "Podgląd · PL",
          pad(
            "Dzień dobry,<br><br>czy Northline planuje w tym roku rozszerzyć sprzedaż na rynek niemiecki?",
          ),
        ),
    ),
);
page(
  "40",
  1,
  "Scal kontakty",
  "Kontakty  /  Podgląd zmian",
  "Anuluj|Potwierdź scalenie",
  note(
    "Rezygnacja zostaje zachowana",
    "Scalenie nie zmienia adresatów historycznych wiadomości.",
  ) +
    duo(
      table("Pole|Rekord A|Rekord B|Po scaleniu", [
        "Osoba|Anna Nowak|A. Nowak|@Anna Nowak",
        "Adres|" + anna + "|a.nowak@northline.example|Oba adresy",
        "Firma|Northline|Baltic Labs|Obie firmy",
        "Język|PL|EN|PL ↓",
        "Blokada|Brak|Rezygnacja|!Rezygnacja",
        "Notatki|3|2|5 notatek",
      ]),
      side(
        "Wynik",
        "Osoba główna~Anna Nowak|Zachowaj adresy~Główny: " +
          anna +
          "|Historia~6 rozmów i 2 szanse|Konflikty~Wybrano język polski",
      ),
    ),
);
page(
  "41",
  1,
  "Powiązania z firmami",
  "Kontakty  /  Anna Nowak",
  "Anuluj|Zapisz powiązanie",
  duo(
    fields(
      "Nowe powiązanie",
      "Firma~Baltic Labs ↓|Stanowisko~Doradczyni|Od~21 stycznia|Do~Bezterminowo|Adres~a.nowak@baltic.example|Główna firma~Nie ↓",
    ) +
      table("Firma|Rola|Status|Adres", [
        "Northline|Dyrektorka|@Główna|" + anna,
        "Baltic Labs|Doradczyni|Dodatkowa|a.nowak@baltic.example",
      ]),
    side(
      "Wybór adresu",
      "Kampanie~Używają wybranego adresu osoby.|Historia~Wcześniejsze wiadomości zachowują adresy.",
    ),
  ),
);
auth(
  "42",
  "Zaproszenie do zespołu",
  "Marta zaprasza Cię do zespołu Sprzedaż. Zaproszenie jest ważne przez 48 godzin.",
  field("Adres~jan@maillido.example") +
    field("Ustaw hasło~••••••••••••••") +
    field("Powtórz hasło~••••••••••••••"),
  "Przyjmij zaproszenie",
);
auth(
  "43",
  "Weryfikacja dwuetapowa",
  "Opcjonalnie połącz aplikację uwierzytelniającą. Wpisz w niej klucz konfiguracji, a następnie przepisz kod.",
  field("Klucz konfiguracji~••••　••••　••••　••••　 Pokaż") +
    field("Kod z aplikacji~2　4　8　3　5　1"),
  "Sprawdź i włącz 2FA",
  "Pomiń na razie",
);
auth(
  "44",
  "Odzyskaj dostęp",
  "Jeśli istnieje konto dla tego adresu, otrzymasz instrukcję zmiany hasła.",
  field("Adres e-mail~adam@maillido.example"),
  "Wyślij instrukcję",
);
review(
  "45",
  3,
  "Załącznik w kwarantannie",
  "Rozmowy  /  Pliki  /  oferta.zip",
  "Wróć do rozmowy|Ponów kontrolę",
  "oferta.zip · 4,8 MB",
  pad(note("Pobieranie zablokowane", "Nie udało się sprawdzić archiwum.")) +
    line("Kontrola typu", "Archiwum ZIP") +
    line("Weryfikacja zawartości", "Nieukończona · 10:25") +
    line("Dostęp", "Zablokowany do czasu zakończenia kontroli"),
  "Wiadomość~Oferta handlowa|Nadawca~Michael Keller|Dalsze kroki~Poproś o inny format pliku.",
);
review(
  "46",
  2,
  "Niepewny wynik SMTP",
  "Dystrybutorzy PL  /  Michael Keller  /  Krok 2",
  "Wróć|Zapisz wynik weryfikacji",
  "Próba #0184",
  pad(
    note(
      "Serwer nie potwierdził przyjęcia",
      "Automatyczne ponowienie grozi duplikatem.",
    ),
  ) +
    line("10:17:01", "Nawiązano połączenie TLS") +
    line("10:17:02", "Przekazano treść wiadomości") +
    line("10:17:32", "Przekroczono czas oczekiwania na odpowiedź") +
    pad(
      field("Wynik kontroli u dostawcy~Nierozstrzygnięty ↓") +
        "<br>" +
        field("Notatka~Oczekiwanie na logi serwera."),
    ),
  "Odbiorca~Michael Keller|Próba~Jedna · brak ponowień|Kolejne kroki~Wstrzymane",
);
set(
  "47",
  3,
  "Przekaż własność",
  "Anuluj|Potwierdź tożsamość",
  note(
    "Zmiana właściciela organizacji",
    "Po przekazaniu otrzymasz rolę administratora.",
  ) +
    fields(
      "Przekazanie",
      "Obecny właściciel~Adam Dąbrowski|Nowy właściciel~Marta Lis ↓|Potwierdź adres~marta@maillido.example|Hasło~••••••••••••••",
    ) +
    list(
      "Przed zmianą",
      "Dostęp do organizacji~Marta jest aktywnym administratorem|Historia~Zmiana zostanie zapisana w dzienniku",
      "ShieldCheck",
    ),
);
set(
  "48",
  5,
  "Weryfikacja kopii",
  "Pobierz raport|Powtórz test",
  tabs("CRM|Baza publiczna", 1) +
    list(
      "Próba odtworzenia · 14 stycznia",
      "02:30 · Weryfikacja archiwum~Suma kontrolna zgodna~OK|02:32 · Odszyfrowanie~Izolowany serwer testowy~OK|02:35 · Odtworzenie bazy~Bez danych kontaktowych~OK|02:39 · Kontrola rezygnacji~Zgodne identyfikatory zdarzeń~OK|02:42 · Zakończenie~Wysyłka pozostała wyłączona~12 min",
      "CircleCheck",
    ) +
    note(
      "Kopia z 21 stycznia nie była jeszcze odtwarzana",
      "Udany transfer nie zastępuje próby odtworzenia.",
    ),
);
set(
  "49",
  4,
  "Wymień certyfikat TLS",
  "Zachowaj bieżący|Sprawdź konfigurację",
  tabs("Let’s Encrypt · HTTP-01|Let’s Encrypt · DNS-01|Własny certyfikat", 1) +
    duo(
      fields(
        "DNS-01",
        "Domena~preferences.example|Dostawca~Cloudflare ↓|Token API~••••••••••••|Strefa~example ↓",
      ) +
        list(
          "Kolejność operacji",
          "Rekord TXT~Utwórz wpis w _acme-challenge i usuń go po kontroli.|Weryfikacja~Sprawdź łańcuch i nazwę hosta przed przełączeniem.|Wycofanie~Wróć do poprzedniego certyfikatu po błędzie.",
          "Shield",
        ),
      side(
        "Bieżący certyfikat",
        "Aktywny~Pozostało 14 dni|Odnowienie~Błąd autoryzacji DNS~Popraw",
      ),
    ),
);
set(
  "50",
  7,
  "Aktualizacje",
  "Dziennik|Sprawdź wydanie",
  note(
    "Aktualizacja zatrzymana",
    "Nie można potwierdzić pochodzenia obrazu. Poprzednia wersja pozostaje aktywna.",
  ) +
    list(
      "GitHub Releases · kanał stabilny",
      "Manifest wydania~Pobrano metadane~OK|Suma obrazu~Zgodna z manifestem~OK|Podpis wydania~Brak zaufanego podpisu~Błąd|Kopia przed aktualizacją~Nie rozpoczęto|Przełączenie wersji~Zablokowane",
      "Package",
    ) +
    P(
      "Działania administratora",
      pad(
        "Sprawdź zaufane klucze i wersję manifestu na serwerze. Panel nie uruchamia poleceń hosta.",
      ),
    ),
);
opt(
  "51",
  "Rezygnacja zapisana",
  "Nie otrzymasz kolejnych wiadomości z tej listy.",
);
opt(
  "52",
  "Rezygnacja jest już aktywna",
  "Ta decyzja została wcześniej zapisana. Nie musisz nic więcej robić.",
);
opt(
  "53",
  "Nieprawidłowy link",
  "Ten link jest nieprawidłowy lub wygasł. Użyj linku z ostatniej wiadomości.",
);
opt(
  "54",
  "Nie zapisano decyzji",
  "Usługa jest chwilowo niedostępna. Spróbuj ponownie za kilka minut.",
  "Spróbuj ponownie",
);
auth(
  "55",
  "Potwierdź logowanie",
  "Wpisz sześciocyfrowy kod z aplikacji uwierzytelniającej.",
  field("Kod jednorazowy~3　4　9　–　–　–"),
  "Zweryfikuj",
  "Użyj kodu odzyskiwania",
);
auth(
  "56",
  "Sesja wygasła",
  "Zaloguj się ponownie, aby wrócić do edycji kampanii.",
  field("Adres~adam@maillido.example") + field("Hasło~••••••••••••"),
  "Wróć do edycji",
);
auth(
  "57",
  "Logowanie wstrzymane",
  "Nie udało się zalogować.",
  note("Zbyt wiele prób", "Spróbuj ponownie za 5 minut."),
  "Odzyskaj dostęp",
);
page(
  "58",
  0,
  "Witaj w MailLido",
  "Pierwsze kroki  /  Pusta przestrzeń",
  "Otwórz demo|Połącz skrzynkę",
  note(
    "Wysyłka jest wyłączona",
    "Możesz importować kontakty, pisać szkice i tworzyć szablony.",
  ) +
    duo(
      list(
        "Konfiguracja · 1 z 4",
        "Konto właściciela~Adam Dąbrowski~Gotowe|Połącz skrzynkę~Przetestuj osobno SMTP i IMAP~Rozpocznij|Dodaj nadawcę~Ustaw adres odpowiedzi i stopkę~Ustaw|Dodaj kontakty~Wpisz dane lub wybierz CSV / XLSX~Importuj",
        "Circle",
      ),
      side(
        "Opcjonalnie",
        "Włącz 2FA~Dodatkowa ochrona konta|Uruchom demo~Osobne dane bez prawdziwej wysyłki",
      ),
    ),
);
page(
  "59",
  1,
  "Import częściowy",
  "Kontakty  /  partnerzy.csv",
  "Pobierz błędy|Wznów import",
  stats(
    "Wiersze~1 248~CSV|Dodane~1 200~OK|Pominięte~36~Duplikaty|Błędne~12~Popraw",
  ) +
    duo(
      table("Wiersz|Dane z pliku|Przyczyna|Korekta", [
        "15|ania@|Niepełny adres|>Popraw",
        "36|DACH|Język nieznany|>Wybierz",
        "148|—|Brak adresu|>Uzupełnij",
        "181|DEU|Format języka|>Wybierz",
        "203|01.17|Niepoprawna data|>Popraw",
      ]),
      side(
        "Wznawianie",
        "Tylko błędne wiersze~Nie importuj ponownie 1 200 zapisanych kontaktów.|Plik wynikowy~Zawiera pierwotne wartości kolumn.",
      ),
    ),
);
page(
  "60",
  4,
  "Nowe zadanie",
  "Sprzedaż  /  Kalendarz  /  Anna Nowak",
  "Anuluj|Zapisz zadanie",
  duo(
    fields(
      "Szczegóły zadania",
      "Tytuł~Prześlij warunki współpracy|Osoba odpowiedzialna~Adam Dąbrowski ↓|Termin~23 stycznia|Godzina~10:30 · Europe/Warsaw|Przypomnienie~15 minut wcześniej ↓|Kanał~Powiadomienie w panelu ↓",
    ) +
      P(
        "Opis",
        pad("Dołącz warunki dystrybucji w Berlinie oraz aktualny cennik."),
      ),
    related,
  ),
);
require("./output.cjs")({ views, style, chromium });
