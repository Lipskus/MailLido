# MailLido — aktualna roadmapa produktu

24.12.2026 · **F0: przegląd tekstu.** Następny krok po decyzjach produktowych: nowe makiety. Ten dokument zastępuje wymóg odtwarzania poprzednich 60 pozycji 1:1. Nie zmienia działającego kodu, nie zatwierdza wydania ani wdrożenia.

[Specyfikacja PL](product-pl/README.md) · [Bilans Sekaro](product-pl/porownanie.md) · [Scenariusze 01–28](product-pl/scenariusze.md) · [Indeks kodu](product-pl/indeks.md)

## Kolejność i warunki przejścia

|Etap|Co ma powstać|Co musi dać się sprawdzić przed przejściem dalej|
|---|---|---|
|F0 · teraz|Tekst A0–U8, pochodzenie funkcji, różnice, zakres i decyzje|Przejść 01 i 02 bez patrzenia na UI. Rozstrzygnąć pięć propozycji pod scenariuszami i zapisać zmiany. Tekst gotowy do oceny, brak akceptacji.|
|F1 · dopiero po F0|Nowe makiety PNG z generatora: najpierw skrzynka ze sprawą, karta osoby i firmy, centrum kampanii, plan oraz oferta na tych samych danych|Wskazać skąd przyszła sprawa, kto odpowiada, kiedy i do kogo wyjdzie list. Potem uzupełnić pozostałe miejsca A–U oraz stany. Ocenić gęstość, nie mnożyć pustych stron.|
|F2 · działający prototyp|Jeden wspólny zestaw przykładowych rekordów, adresy konkretnych obiektów, powroty, role, stany błędów|Przejść 01–28 w zakresie UI; symulacje wyraźnie oznaczone. Powiązać wymaganie → nowa makieta → ekran → test → wynik. Porównać w przeglądarce z nowymi zatwierdzonymi PNG.|
|F3 · trwałe podstawy|A0–A3, U4–U6: organizacja, prawa, dziennik, tożsamość osoby i adresu, granica CRM/publiczna, blokady, historia zmian|03–05, 22, 25. Dwie sesje, utrata prawa w trakcie, odtworzenie i ponowienie zdarzeń. Bez otwierania produkcyjnej wysyłki.|
|F4 · praca bez kampanii|C1–C9, P1–P5, S1–S4, U1–U3. SMTP/IMAP, skrzynka wspólna, pliki, sprzedaż i przypomnienia|02, 05–13, 19–20, 23. Tydzień pracy również bez usługi publicznej, trwałe dane po restarcie i rzeczywisty odbiornik testowy.|
|F5 · kampanie|K1–K10, R3, U5–U6. Wersje, skład, języki, testy, wieloskrzynkowa kolejka, kontrola odpowiedzi i rezygnacji|01, 08, 10, 14–19, 25. Dwa równoległe procesy, awaria przy wysyłce, zgodność podglądu z listem i wyników z dowodami.|
|F6 · praca zespołu|R1–R4, pełny zakres raportów, reguły i decyzje, API i webhooki, lokalizacje, podpisy i diagnostyka|21–23, 27–28. Reguła nie powiela skutku, raporty zgadzają się z historią, żadnego wycieku pomiędzy skrzynkami.|
|F7 · utrzymanie|U5–U8. Instalator, prywatny i rozdzielony wariant, certyfikaty, kopie, aktualizacja oraz powrót|24–26. Próby na czystych hostach, odtworzenie osobno i razem, zachowanie dawnych linków. Bez utraty rezygnacji i powtórek wysyłki.|
|F8 · zgodność i wydanie|Google, Microsoft, opcjonalne AI, weryfikacja adresów, n8n i MCP. Rozliczenie każdej różnicy z Sekaro.|28, ponownie 01–27; przy każdej pozycji dowód działania albo jawne odroczenie z konsekwencją. Dopiero po testach dostawców i serwerów decyzja o wydaniu.|

## Zasady odbioru

- W F1/F2 wzorzec stanowią dopiero nowe zaakceptowane obrazy. Dla każdej strony sprawdzić także stan pusty, dużo danych, błąd, konflikt, oczekiwanie, brak prawa, klawiaturę, telefon i powiększenie. Warianty nie są odrębnymi modułami. Uwagi zapisujemy z przykładem, właścicielem i wynikiem ponownej próby.
- Od F3 wymagane testy na GitHubie dla właściwego commita: reguły danych, uprawnienia, integracja z PostgreSQL, przebiegi w przeglądarce, ponowienia i regresje. Przegląd wyglądu i użyteczności jest osobnym warunkiem. Zielony test wymiarów nie wystarcza.
- Bez docelowych serwerów: dokumentacja, projekt, prototyp, symulatory, lokalna poczta testowa, testy awarii, odtwarzanie w izolacji. Osobne dowody z uprawnionych środowisk dla dostawców, DNS, certyfikatów, tuneli i odtworzenia na docelowych hostach. Brak danych do testu oznacza „niesprawdzone”.
- Nie rozpoczynamy od przepisywania działających elementów. Zachowujemy [kierunek techniczny](restart/architecture.md) i sprawdzamy przydatność kodu MailLido dla każdego przebiegu. Bez kopiowania forka, migracji z Sekaro i kasowania starych środowisk.

## Ślad decyzji

[Poprzedni R0–R9](roadmap-r0-r9.md) · [stan prób offline](restart/offline-status.md) · [P0–P8](roadmap-p0-p8.md) · [dotychczasowe różnice wizualne](../next/web/REVIEW.md). Dawne etapy nie są automatycznie zaliczone w nowym planie.
