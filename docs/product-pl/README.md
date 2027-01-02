# MailLido po Sekaro — jak ma działać program

29.12.2026 · **F0.2 — specyfikacja przed makietami.** Opisujemy wymagania, nie gotowość kodu. Pierwszy zakres obejmuje pracę bez kampanii, kampanie i utrzymanie. Dodatkowe adaptery mają oddzielny odbiór.

Mały zespół prowadzi w jednym miejscu bazę osób i firm, zwykłą pocztę oraz wielojęzyczne kampanie. Każda rozmowa może skończyć się odpowiedzią, zadaniem, spotkaniem lub sprzedażą. Nie trzeba prowadzić sprzedaży, żeby używać poczty. Nie trzeba uruchamiać kampanii, żeby prowadzić relacje.

**Przykład:** Marta z firmy Port prosi o telefon w piątek. Otwierasz mail. Obok widzisz, że Marta odpowiedziała na drugi krok kampanii, trzeci został zatrzymany, a kolega prowadzi już ofertę. Dopisujesz telefon do tej oferty, wskazujesz kolegę i piątek. Wysyłasz krótkie potwierdzenie. Przechodzisz do następnej rozmowy. W piątek kolega otwiera zadanie i widzi tę samą wiadomość, jeśli ma dostęp do skrzynki. Nikt nie przepisuje nazwiska ani nie zakłada drugiej oferty.

[F1 · Galeria wszystkich widoków](f1/galeria.md) — zaakceptowany kierunek 01–03 i kolejne projekty.

[Spis 67 ekranów i stanów UX](ux-ekrany.md) · [Tabela CSV](ux-ekrany.csv)

## Gdzie czego szukać

|Miejsce w programie i opis|Co tu załatwisz|
|---|---|
|[Start, Dzisiaj, wyszukiwanie i powiadomienia](praca.md)|Wejdziesz do programu i ustalisz, kto na co czeka.|
|[Kontakty i Firmy](crm.md)|Znajdziesz osobę, dodasz adres, połączysz firmy, przygotujesz listę z pliku i sprawdzisz blokady.|
|[Poczta](poczta.md)|Obsłużysz wspólną skrzynkę, odpiszesz prywatnie, uporządkujesz wiadomości.|
|[Kampanie, kolejka i szablony](kampanie.md)|Ułożysz serię wiadomości i sprawdzisz, co dokładnie wyjdzie jutro.|
|[Sprzedaż, zadania i kalendarz](sprzedaz.md)|Przypiszesz kolejne działanie, umówisz spotkanie i rozliczysz ofertę.|
|[Reguły, raporty i integracje](reguly.md)|Zautomatyzujesz rutynę, wyjaśnisz wynik i przekażesz zdarzenia do innych aplikacji.|
|[Ustawienia i obsługa instalacji](ustawienia.md)|Podłączysz pocztę, rozdzielisz uprawnienia, skonfigurujesz domeny, kopie i aktualizacje.|
|[Scenariusze od początku do końca](scenariusze.md)|Sprawdzisz, czy rzeczywiście da się tak pracować, również po błędzie.|

## F0.2 — decyzje po przejściu dnia pracy

Pięć miejsc pracy: Dzisiaj, Poczta, Kontakty i firmy, Kampanie, Sprzedaż i plan. To grupy czynności, nie wymóg scalania list. Z rozmowy wykonaj działania P2 w kontekście, bez utraty filtra, pozycji i szkicu. Pełny widok otwieraj do porównania wielu rekordów lub zmiany reguł. Cztery rodzaje kampanii opisano w [K1–K7](kampanie.md); zastępują wcześniejsze ograniczenie kampanii do marketingu. [Próby 41–59](scenariusze.md) uzupełniają 01–40. Etap oznacza docelowy odbiór funkcji, nie stan wdrożenia.

|Punkt|Decyzja|Rozdział|Próba|Etap|
|---|---|---|---|---|
|01|Ochrona klienta|K3|41|F5|
|02|Kontakt równoległy|K3 K7|42|F5|
|03|Delegowanie|P2 S3|43|F4|
|04|Brak odpowiedzi|P3 A2|44|F4|
|05|Personalizacja|K4 K10|45|F5|
|06|Rezerwa|K6 U1|46|F5|
|07|Szybkie działania|P2|47|F4|
|08|Aktywność firmy|C4|48|F4|
|09|Źródło sprzedaży|S2 R3|49|F6|
|10|Cofnięcie importu|C6|50|F4|
|11|Wklejenie i schemat|C6 K3|51|F5|
|12|Zaproszenia|S4 P3|52|F4|
|13|Materiały|P4 K4|53|F5|
|14|Stan dnia|A2 U1|54|F5|
|15|Strefy|K6 K8|55|F5|
|16|Dni wolne|K6|56|F5|
|17|Własne zestawy|P2 U4|57|F6|
|18|Kalendarze zewnętrzne|S4 R4|58|F8|
|19|Cztery rodzaje kampanii|K1 K5 C8|59|F5|

## Kontrola zakresu

[Audyt F0](audyt-f0.md) zachowuje stan sprzed korekty. Poniżej baza F0.1 z uzupełnieniami F0.2 w rozdziałach.

|Decyzja F0.1|Gdzie|Próby kontrolne|
|---|---|---|
|1. Historia i szkic nie wysyłają. Cel decyduje o kontroli wysyłki.|P3, K5, C8|02, 12, 16, 29|
|2. Odbiorca ma konkretny kontekst i zakres ograniczeń.|C1–C9, K3|06–10, 30–31|
|3. Start od własnej pracy i nieprzydzielonych. Jeden wątek, niezależne zadania i lokalne foldery.|A2, P1–P5, S2–S3|01–02, 11–13, 37, 39|
|4. Sprawdzamy odbiór odpowiedzi i wspólne limity.|U1, K5–K8|17, 23, 32, 38|
|5. Jeden język serii dla odbiorcy. Zatwierdzenie partii nie uruchamia jej.|K2–K7|08, 14–15, 34|
|6. Osobne prawa skrzynek i działań, możliwa akceptacja jednoosobowa. Nie ponawiamy niepewnej próby.|U4, K9, R1–R2|18, 22, 33, 35–36|
|7. Postęp i odpowiedzi mają różne mianowniki.|C6, K3, R3|01, 40|
|8. Podstawowa praca niezależna od adapterów. Ochrona przed pierwszą wysyłką.|[Roadmapa](../roadmap.md)|02, 24–28|

- [Co miało Sekaro, co mamy w MailLido i co zmieniamy](porownanie.md). Tu są też rzeczy, których nie przenosimy.
- [Indeks kodu obu repozytoriów i przeznaczenie 60 dawnych widoków](indeks.md). Symbole A0–U8 wskazują odpowiednie opisy, nie numer planszy.
- [Kolejność realizacji i warunki odbioru](../roadmap.md). Przed makietami rozstrzygamy pytania na końcu scenariuszy.

Czytając opis, rozróżnij **stronę** (samodzielna praca z własnym adresem), **zakładkę** (inne dane tej samej sprawy), **panel** (szybka czynność bez utraty listy) i **stan** (np. brak wyniku). Każda oznaczona sekcja wskazuje miejsce wejścia, dostępne informacje, czynność i skutek. Wspólne reguły błędów i powrotu z A0 obowiązują wszędzie.
