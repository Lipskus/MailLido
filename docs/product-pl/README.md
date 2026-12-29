# MailLido po Sekaro — jak ma działać program

29.12.2026 · **F0.1 — specyfikacja przed makietami.** Opisujemy wymagania, nie gotowość kodu. Pierwszy zakres obejmuje pracę bez kampanii, kampanie i utrzymanie. Dodatkowe adaptery mają oddzielny odbiór.

Mały zespół prowadzi w jednym miejscu bazę osób i firm, zwykłą pocztę oraz wielojęzyczne kampanie. Każda rozmowa może skończyć się odpowiedzią, zadaniem, spotkaniem lub sprzedażą. Nie trzeba prowadzić sprzedaży, żeby używać poczty. Nie trzeba uruchamiać kampanii, żeby prowadzić relacje.

**Przykład:** Marta z firmy Port prosi o telefon w piątek. Otwierasz mail. Obok widzisz, że Marta odpowiedziała na drugi krok kampanii, trzeci został zatrzymany, a kolega prowadzi już ofertę. Dopisujesz telefon do tej oferty, wskazujesz kolegę i piątek. Wysyłasz krótkie potwierdzenie. Przechodzisz do następnej rozmowy. W piątek kolega otwiera zadanie i widzi tę samą wiadomość, jeśli ma dostęp do skrzynki. Nikt nie przepisuje nazwiska ani nie zakłada drugiej oferty.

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

## Kontrola zakresu

[Audyt F0](audyt-f0.md) zachowuje stan sprzed korekty. Obowiązują poniższe decyzje i szczegóły w rozdziałach.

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
