# F2 · zakres kontroli 01–59

[Scenariusze](scenariusze.md) · [Testy](../../next/web/tests/f2-scenarios.spec.ts) · [Roadmapa](../roadmap.md)

Każda próba dotyczy części scenariusza na osobnym stanie. Numer nie oznacza odbioru całego przebiegu. Po przejściu asercji CI zapisuje zrzut i adres końcowy w evidence/scenarios. Oprócz poniższych luk dla wszystkich prób pozostają dwie niezależne sesje serwerowe, reguły dostępu i porównanie wizualne. Dodatkowy test f2-pair.spec.ts sprawdza dwa okna zadania 43.

### Powrót do każdego wyniku

Po zaliczeniu podstawowych kroków 01–59 test odświeża stronę, sprawdza adres, numer widoku, jego widoczność i błędy JS. W artefakcie porównaj np. `06.png` oraz `06-reload.png`. Scenariusze 06, 09, 16, 18–20, 22, 25, 30, 33, 50, 52 i 58 sprawdzają też wybrane skutki po odświeżeniu. Nie oczekujemy powrotu krótkich powiadomień. To ta sama karta przeglądarki, nie nowa sesja.

### Dodatkowe przebiegi poza podstawową tabelą

- [02a/b, 03, 48](../../next/web/tests/f2-workspace.spec.ts): rozpocznij na 60; po rejestracji pomiń skrzynkę. Firma bez osoby, telefon i zadanie, dopisanie adresu. W A odpowiedź wygasza wyłącznie kontrolę. W B zaproszenie wymaga osobnego kroku. Po przełączeniu na właściciela sprawdź wynik bez poczty.
- [01, 34, 40](../../next/web/tests/f2-ledger.spec.ts): 0 → 80 → 200 udziałów, 350 listów, osobny szkic oraz przejście od liczb do decyzji o poleceniu.
- [Równoległa praca](../../next/web/tests/f2-concurrent.spec.ts): drugie okno w tym samym profilu przeglądarki. Nie jest to dowód autoryzacji serwerowej.

- [55 i 59](../../next/web/tests/f2-variants.spec.ts): dwie chwile UTC i luka wiosenna, adresy w osobnych kopiach, niedostępna kontrola, zakres zapisu i jego wycofanie. Weryfikacja oryginałów dotyczy tylko odbiornika w przeglądarce.

- [14, 15 i 28](../../next/web/tests/f2-content.spec.ts): ponowienie próbki po zmianie wersji, kopia sprzed zmiany oraz niezależne ponowienie po przywróceniu Microsoft Graph.

- [37, 39, 42–44](../../next/web/tests/f2-followup.spec.ts): automat i kontrola po 72 h, jeden alert, niezależne anulowanie telefonu, odczyt archiwalnego listu, rezerwacja przy drugim adresie.

- [51–52](../../next/web/tests/f2-revisions.spec.ts): naprawa wklejonej tabeli i powrót do jednej partii, późna zgoda a zmiana spotkania.

- [23, 32](../../next/web/tests/f2-accounts.spec.ts): oddzielna skrzynka, język podpisu i przerwa w odbiorze odpowiedzi na Reply-To.

- [02 i 08](../../next/web/tests/f2-directory.spec.ts): korekta firmy bez powielenia i stały skład grupy po filtrze DE.

- [13 i 53](../../next/web/tests/f2-archive.spec.ts): pojedynczy list po ponownym pobraniu historii, wątek po nowej odpowiedzi, starsza wersja wysłanego załącznika.

- [20 i 24](../../next/web/tests/f2-alerts.spec.ts): odłożenie alertu i zachowany termin, brak selektora oraz osobne wartości TXT.

- [10, 38, 41, 56](../../next/web/tests/f2-series.spec.ts) — rozdzielenie pauz, doba, ochrona klienta i nieznany rok. Stan po odświeżeniu dotyczy tej samej karty.

- [30, 38, 40, 54](../../next/web/tests/f2-shared-scope.spec.ts) — różnica pracodawcy, podgląd obciążenia i odbioru oraz osobne uprawnienie do raportu. Dwie karty w tym samym profilu. Dane ograniczane przed wysłaniem widoku przez BroadcastChannel. Nie zastępuje autoryzacji w API.
- [03, 04, 66](../../next/web/tests/f2-access-flow.spec.ts) — pusta organizacja, błąd kodu i powrót do szkicu.

|Nr|Próba UI|Poza tą próbą m.in.|
|---|---|---|
|01|Import, wyjątek, [pięć decyzji](../../next/web/tests/f2-five-replies.spec.ts), 350 listów w osobnej próbie|całość w dwóch niezależnych sesjach|
|02|[Firma bez osoby i oba warianty bez Portu](../../next/web/tests/f2-workspace.spec.ts)|oddzielne prawa serwerowe|
|03|Hasło, pusta baza i pominięcie skrzynki|trwała instalacja|
|04|Kod zapasowy i odwołanie dostępu karty|drugie urządzenie|
|05|DE strona 3, karta w osobnej zakładce, firma, wątek, powrót do zaznaczenia|treść z serwera i uprawnienia|
|06|[Osobna historia trzech adresów](../../next/web/tests/f2-recipient-context.spec.ts)|trwałe relacje z wieloma firmami|
|07|Wznowienie i korekta [07/50](../../next/web/tests/f2-import-ledger.spec.ts)|trwałość po stronie serwera|
|08|[Filtry, próbka i zamrożenie składu](../../next/web/tests/f2-context.spec.ts)|faktyczne członkostwo po kwalifikacji|
|09|Scalanie z blokadą i [konflikt etykiety](../../next/web/tests/f2-concurrent.spec.ts)|współbieżne scalanie w API|
|10|Archiwizacja, przywrócenie, wznowienie jednej z dwóch serii, odmowa po STOP|trwała kolejka|
|11|[Dwa szkice i pierwsza odpowiedź w dwóch kartach](../../next/web/tests/f2-concurrent.spec.ts)|kolizja zapisu w API|
|12|Szkic przekazania|drugie urządzenie|
|13|[Usunięty list, import historii i nowa odpowiedź](../../next/web/tests/f2-archive.spec.ts)|historia dostawcy|
|14|[Brak wersji IT, wykluczenie i wersja PL w trzech krokach](../../next/web/tests/f2-language-account.spec.ts)|weryfikacja rzeczywistych kopii wysyłkowych|
|15|Treść indywidualna, [porównanie i kopiowanie wersji](../../next/web/tests/f2-template-history.spec.ts)|współbieżny zapis i rzeczywista wysłana kopia|
|16|Potwierdzenie rezygnacji|surowy MIME oraz śledzenie|
|17|Pierwszeństwo kampanii|kolejność w czasie|
|18|[Rozliczanie osobnych prób i zachowanie szkicu](../../next/web/tests/f2-attempts.spec.ts)|restart pracownika na serwerze|
|19|[Utrata i wznowienie w PLN bez zmian EUR](../../next/web/tests/f2-money-alert.spec.ts)|współbieżna edycja na serwerze|
|20|[Odroczenie, północ i powrót do oryginału](../../next/web/tests/f2-money-alert.spec.ts)|wykonanie alertu przez pracownika|
|21|Pauza reguły|zdarzenie z kolejki|
|22|Odwołanie klucza|utrata dostępu do plików i API|
|23|[Ponowny test, podpis DE, osobne limity i historia](../../next/web/tests/f2-accounts.spec.ts)|rzeczywisty IMAP|
|24|Nieudane odnowienie|dziennik dostawcy DNS|
|25|Oczekująca decyzja|rozdzielone bazy|
|26|Wybór pary, blokada i plan naprawy|realne odtworzenie pary baz|
|27|Wąski ekran, motyw i [formularz zadania DE](../../next/web/tests/f2-task-locale.spec.ts)|pełne tłumaczenie i zoom 200%|
|28|[Niezależne wznowienie kolejek](../../next/web/tests/f2-content.spec.ts)|rzeczywisty Microsoft Graph|
|29|List zewnętrzny i potwierdzenie przez Ewę|rzeczywisty IMAP|
|30|Zmiana pracodawcy|zatrzymanie wyłącznie powiązanych plików|
|31|Scalenie i osobny [stary link biura](../../next/web/tests/f2-eml.spec.ts)|trwały rejestr tożsamości|
|32|[Awaria odbioru na oddzielnym Reply-To](../../next/web/tests/f2-accounts.spec.ts)|rzeczywisty odbiór|
|33|Próba po odświeżeniu i drugi szkic|restart serwera|
|34|[Start bazowy i oddzielny szkic +20](../../next/web/tests/f2-ledger.spec.ts)|trwała kolejka|
|35|[Cofnięcie delegacji przed i po przygotowaniu CSV](../../next/web/tests/f2-concurrent.spec.ts)|wygaszenie zasobu po stronie serwera|
|36|[Propozycja powiązania telefonu przy późnej klasyfikacji](../../next/web/tests/f2-late-rule.spec.ts)|dwa niezależne konta i trwałość zdarzenia|
|37|Przypomnienie i telefon|zegar poniedziałek–wtorek|
|38|Obciążenie konta i zmiana doby w Warszawie|wspólny licznik w dwóch sesjach|
|39|[Odczyt starego wątku bez zadań](../../next/web/tests/f2-followup.spec.ts)|historia serwerowa|
|40|Zakres odpowiedzi, ograniczenie i odwołanie w dwóch kartach|egzekwowanie praw w API|
|41|Otwarta szansa i osobny klient chroniony, odmowa wyjątku po STOP|kwalifikacja serwerowa|
|42|[Rezerwacja drugiego adresu](../../next/web/tests/f2-followup.spec.ts)|równoległa rezerwacja w API|
|43|[Przekazanie w dwóch kartach](../../next/web/tests/f2-pair.spec.ts) i [anulowanie](../../next/web/tests/f2-followup.spec.ts)|dwie sesje serwerowe|
|44|Automat i odpowiedź|czas od przyjęcia|
|45|Personalizacja|renderowanie surowych listów|
|46|Rezerwa ręczna|rzeczywista kolejka|
|47|[Sześć decyzji na stronie 3](../../next/web/tests/f2-quick.spec.ts), powrót i szkic bez wysyłki|równoległa zmiana praw, rzeczywiste pliki i wiele zakresów sprzeciwu|
|48|[Telefon centrali w pustej organizacji](../../next/web/tests/f2-workspace.spec.ts)|trwały zapis w API|
|49|Kopie oferty i korekta źródła|rzeczywisty transport i historia zdarzeń|
|50|Cofnięcie z zachowaniem telefonu, rozmowy i STOP|trwałe rekordy Django|
|51|[Wybór nagłówków, zmiana kolejności, szkic z partii](../../next/web/tests/f2-columns.spec.ts)|trwały import i przypisanie odbiorców w API|
|52|[Dodatkowy uczestnik, wersje ICS, odmowa i spóźniona zgoda](../../next/web/tests/f2-meeting-update.spec.ts)|rzeczywisty transport iCalendar|
|53|[Wycofanie i zachowanie wysłanej kopii](../../next/web/tests/f2-archive.spec.ts)|uprawnienia dostawcy|
|54|Stan odbioru i ograniczony widok jednej skrzynki|dwie sesje serwerowe|
|55|Brak strefy, [zmiana czasu, UTC i filtr kolejki](../../next/web/tests/f2-queue-time.spec.ts)|trwały planista|
|56|Kalendarz regionu i terminy uczestników DE/PL|rzeczywisty planista|
|57|[Nazwa, kolejność i wykonanie częściowe](../../next/web/tests/f2-bundle.spec.ts)|współbieżne egzekwowanie praw w API|
|58|[Dwa kalendarze, zajętość, konflikt, powtórzenie i odłączenie](../../next/web/tests/f2-provider-sync.spec.ts)|rzeczywiste integracje i zaproszenia|
|59|Cztery rodzaje, [EML PL/DE, STOP i zmiana skrzynki](../../next/web/tests/f2-eml.spec.ts)|rzeczywisty odbiornik SMTP i ponowny import|
