# F2 · zakres kontroli 01–59

[Scenariusze](scenariusze.md) · [Testy](../../next/web/tests/f2-scenarios.spec.ts) · [Roadmapa](../roadmap.md)

Każda próba dotyczy części scenariusza na osobnym stanie. Numer nie oznacza odbioru całego przebiegu. Po przejściu asercji CI zapisuje zrzut i adres końcowy w evidence/scenarios. Dwa profile Vite wymieniają dane próbne przez proces lokalny. Dwie karty jednego profilu używają kanału przeglądarki. W obu przypadkach pozostaje osobna kontrola uprawnień serwera F3 i zgodności wizualnej. Instalacja v1 ma jedną organizację zgodnie z [modelem](../../backend/accounts/models.py). Dodatkowy test f2-pair.spec.ts sprawdza dwa okna zadania 43.

### Powrót do każdego wyniku

[Zestawienie po odświeżeniu 01–59](f2-powroty.md) łączy każdą próbę z końcowym ekranem i asercją. Test dodatkowo sprawdza adres, numer widoku, jego widoczność i błędy JS. W artefakcie porównaj np. `06.png` oraz `06-reload.png`. Nie oczekujemy powrotu krótkich powiadomień. To ta sama karta przeglądarki.

### Dodatkowe przebiegi poza podstawową tabelą

- [Zmiana etykiety, zakresu i podgląd](../../next/web/tests/f2-field-save.spec.ts) · [wybór języka rezygnacji](../../next/web/tests/f2-opt-out-language.spec.ts) · [spotkanie w dwóch miesiącach](../../next/web/tests/f2-calendar-month.spec.ts).

- [67 tras w dwóch szerokościach](../../next/web/tests/f2-viewport-extremes.spec.ts) · [gęstość według profilu](../../next/web/tests/f2-density-profile.spec.ts) · [zakres wyboru i notatka w agendzie](../../next/web/tests/f2-agenda-scope.spec.ts).
- [Filtr archiwum i sprzeciw](../../next/web/tests/f2-block-filter.spec.ts) · [szczegóły jednej kopii](../../next/web/tests/f2-transfer-info.spec.ts) · [terminy regionu bez święta](../../next/web/tests/f2-region-time.spec.ts).

- [Ochrona profilu](../../next/web/tests/f2-profile-controls.spec.ts) obejmuje odwołanie urządzenia, kod zapasowy w symulacji i skróty. [Trzy sesje w testowym API v2](../../backend/tests/test_directory_ownership.py) obejmują zmianę właściciela, odmowę i wycofanie.
- [Powrót w wąskim oknie](../../next/web/tests/narrow-return.ts) po każdym scenariuszu sprawdza widoczne wejście klawiaturą przy 360 × 800, następnie adres, numer widoku i szerokość dokumentu przy 1920 × 1080.

- [Dwa profile](../../next/web/tests/f2-independent.spec.ts) przechodzą import, kwalifikację, wyjątek, podgląd wersji i liczby od 0/200 do 5/200. W drugim teście sprawdzają 40 → 38 → 40 miejsc, stan po odłączeniu odbioru oraz zmianę zakresu raportu z pięciu wierszy na jeden i odebranie dostępu. Trzeci test dotyczy odpowiedzi na starszy stan wątku.
- [Stany po interakcji](../../next/web/tests/f2-reference-states.spec.ts) pokazują ostrzeżenie o podobnej firmie, przywracanie rozmowy, konflikt terminu i formularze dostępu. [Widoki robocze](../../next/web/tests/f2-workspace-details.spec.ts) sprawdzają szkice, mapowanie, zgodność partii z kolejką i filtry kwalifikacji.
- [Szkice na drugim profilu](../../next/web/tests/f2-draft-devices.spec.ts) obejmują kwarantannę, dwa rodzaje szkicu, konkurencyjny zapis i wybór wersji. [Instrukcja Vite](f2.md).

- [02a/b, 03, 48](../../next/web/tests/f2-workspace.spec.ts): rozpocznij na 60; po rejestracji pomiń skrzynkę. Firma bez osoby, telefon i zadanie, dopisanie adresu. W A odpowiedź wygasza wyłącznie kontrolę. W B zaproszenie wymaga osobnego kroku. Po przełączeniu na właściciela sprawdź wynik bez poczty.
- [01, 34, 40](../../next/web/tests/f2-ledger.spec.ts): 0 → 80 → 200 udziałów, 350 listów, osobny szkic oraz przejście od liczb do decyzji o poleceniu.
- [Równoległa praca](../../next/web/tests/f2-concurrent.spec.ts): drugie okno w tym samym profilu przeglądarki. Nie jest to dowód autoryzacji serwerowej.

- [55 i 59](../../next/web/tests/f2-variants.spec.ts): dwie chwile UTC i luka wiosenna, adresy w osobnych kopiach, niedostępna kontrola, zakres zapisu i jego wycofanie. Odrębna próba 59 przekazuje wygenerowane pliki EML do lokalnego odbiornika SMTP.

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

Każdy numer prowadzi do początku próby podstawowej. Linki w środku wiersza prowadzą do dodatkowych testów. Ostatnia kolumna obejmuje też prace serwerowe z późniejszych etapów.

|Nr|Próba UI|Poza tą próbą m.in.|
|---|---|---|
|[01](../../next/web/tests/f2-scenarios.spec.ts#L97)|[Import i kwalifikacja, 4 próbki PL/DE, 5 decyzji, cennik, telefon Ewy i 350 listów](../../next/web/tests/f2-independent.spec.ts) · [ponowienie próbki](../../next/web/tests/f2-ledger.spec.ts)|pełny ciąg na kontach serwerowych i powtórny import po sprzeciwie|
|[02](../../next/web/tests/f2-scenarios.spec.ts#L134)|[Firma bez osoby i oba warianty bez Portu](../../next/web/tests/f2-workspace.spec.ts) · [Osoba z telefonem bez adresu w v2](../../backend/tests/test_directory_boundary.py)|formularz bez adresu w CRM v1 oraz izolacja dwóch instalacji|
|[03](../../next/web/tests/f2-scenarios.spec.ts#L165)|Hasło, pusta baza i pominięcie skrzynki · [wariant](../../next/web/tests/f2-access-flow.spec.ts) · [bootstrap właściciela, poprawa hasła i anulowanie](../../backend/tests/test_identity.py)|przejście na nowym hoście instalacyjnym|
|[04](../../next/web/tests/f2-scenarios.spec.ts#L188)|Kod zapasowy i odwołanie dostępu karty · [wariant](../../next/web/tests/f2-auth-edge.spec.ts), [kolejny test](../../next/web/tests/f2-concurrent.spec.ts) · [Jednorazowy kod, dwie sesje Django i szkic](../../backend/tests/test_drafts.py)|[Ponowne otwarcie edytora w Chromium](../../frontend/tests/zz-recovery.spec.js) sprawdzono oddzielnie od 2FA, bez fizycznych urządzeń|
|[05](../../next/web/tests/f2-scenarios.spec.ts#L217)|DE strona 3, karta w osobnej zakładce, firma, wątek, powrót do zaznaczenia · [wariant](../../next/web/tests/f2-directory-filters.spec.ts) · [Otwarty wątek i odebranie uprawnienia](../../frontend/tests/zz-directory.spec.js) · [powrót z edytora odpowiedzi](../../next/web/tests/f2-desk-details.spec.ts) · [dodatkowy adres](../../next/web/tests/f2-secondary-address.spec.ts)|zapis filtra z frazą w CRM v1|
|[06](../../next/web/tests/f2-scenarios.spec.ts#L254)|[Osobna historia trzech adresów](../../next/web/tests/f2-recipient-context.spec.ts) · [Django, wydzielony katalog v2](../../backend/tests/test_directory_boundary.py)|podłączenie wielu adresów do CRM v1 i poczty|
|[07](../../next/web/tests/f2-scenarios.spec.ts#L273)|Wznowienie i korekta [07/50](../../next/web/tests/f2-import-ledger.spec.ts) · [Import ponowiony po korekcie w Django v2](../../backend/tests/test_directory_v2.py)|podłączenie całej ścieżki F2 do serwera|
|[08](../../next/web/tests/f2-scenarios.spec.ts#L297)|[Filtry, próbka i zamrożenie składu](../../next/web/tests/f2-context.spec.ts) · [grupa ręczna i zaznaczenia spoza filtra](../../next/web/tests/f2-desk-details.spec.ts) · [Nowe osoby i zamrożony skład](../../next/web/tests/f2-segment-delta.spec.ts)|faktyczne członkostwo po kwalifikacji|
|[09](../../next/web/tests/f2-scenarios.spec.ts#L328)|Osiem osobnych par, scalanie z blokadą i [konflikt etykiety](../../next/web/tests/f2-concurrent.spec.ts) · [Django, wydzielony katalog v2](../../backend/tests/test_directory_boundary.py) · [konflikt w trakcie scalania](../../next/web/tests/f2-merge-review.spec.ts)|połączenie widoku F2 z trwałym zapisem|
|[10](../../next/web/tests/f2-scenarios.spec.ts#L351)|Archiwizacja, przywrócenie, wznowienie jednej z dwóch serii, odmowa po STOP · [wariant](../../next/web/tests/f2-series.spec.ts)|trwała kolejka|
|[11](../../next/web/tests/f2-scenarios.spec.ts#L373)|[Dwa szkice i pierwsza odpowiedź w dwóch kartach](../../next/web/tests/f2-concurrent.spec.ts) · [Konflikt wersji szkicu w Django v1](../../backend/tests/test_drafts.py) · [dwa profile i cofnięcie prawa odpowiedzi](../../next/web/tests/f2-independent.spec.ts) · [nieaktywne konto i drugi nadawca](../../next/web/tests/f2-offline-sender.spec.ts)|stan rzeczywistego transportu i konflikt dwóch kont pocztowych|
|[12](../../next/web/tests/f2-scenarios.spec.ts#L394)|Szkic przekazania · [wariant](../../next/web/tests/f2-copy-variants.spec.ts), [dwa profile i konflikt](../../next/web/tests/f2-draft-devices.spec.ts)|fizyczne urządzenia i trwałość po restarcie|
|[13](../../next/web/tests/f2-scenarios.spec.ts#L421)|[Usunięty list, import historii i nowa odpowiedź](../../next/web/tests/f2-archive.spec.ts)|historia dostawcy|
|[14](../../next/web/tests/f2-scenarios.spec.ts#L447)|[Brak wersji IT, wykluczenie i wersja PL w trzech krokach](../../next/web/tests/f2-language-account.spec.ts)|weryfikacja rzeczywistych kopii wysyłkowych|
|[15](../../next/web/tests/f2-scenarios.spec.ts#L468)|Treść indywidualna, [porównanie i kopiowanie wersji](../../next/web/tests/f2-template-history.spec.ts)|współbieżny zapis i rzeczywista wysłana kopia|
|[16](../../next/web/tests/f2-scenarios.spec.ts#L489)|Potwierdzenie rezygnacji · [wariant](../../next/web/tests/f2-copy-variants.spec.ts) · [GET bez skutku, powtórzenie POST](../../tests/recipient_e2e.py)|spójność rzeczywistej kopii wiadomości z decyzją o śledzeniu|
|[17](../../next/web/tests/f2-scenarios.spec.ts#L516)|[Limit godzinowy po zmianie priorytetu](../../next/web/tests/f2-desk-details.spec.ts), podział limitu i zachowanie pauzy odbiorcy · [wariant](../../next/web/tests/f2-queue.spec.ts) · [termin odbiorcy po zmianie priorytetu](../../next/web/tests/f2-workspace-details.spec.ts)|przebieg rzeczywistej kolejki w czasie|
|[18](../../next/web/tests/f2-scenarios.spec.ts#L540)|[Rozliczanie osobnych prób i zachowanie szkicu](../../next/web/tests/f2-attempts.spec.ts) · [cztery decyzje, ponowienie i izolacja](../../next/web/tests/f2-desk-details.spec.ts)|restart pracownika na serwerze|
|[19](../../next/web/tests/f2-scenarios.spec.ts#L566)|[Utrata i wznowienie w PLN bez zmian EUR](../../next/web/tests/f2-money-alert.spec.ts) · [Utrata i wznowienie w EUR, prognoza, waluty i trzy strony](../../next/web/tests/f2-desk-details.spec.ts) · [Zamknięcie i wcześniejsza prognoza](../../next/web/tests/f2-deal-close.spec.ts)|współbieżna edycja na serwerze|
|[20](../../next/web/tests/f2-scenarios.spec.ts#L587)|[Odroczenie, północ i powrót do oryginału](../../next/web/tests/f2-money-alert.spec.ts)|wykonanie alertu przez pracownika|
|[21](../../next/web/tests/f2-scenarios.spec.ts#L609)|Pauza, wznowienie i przetworzenie zdarzenia dwukrotnie · [wariant](../../next/web/tests/f2-other-routes.spec.ts)|zdarzenie z kolejki|
|[22](../../next/web/tests/f2-scenarios.spec.ts#L635)|Odwołanie klucza i dostępu karty · [wariant](../../next/web/tests/f2-audit-scope.spec.ts), [kolejny test](../../next/web/tests/f2-concurrent.spec.ts) · [Odebranie skrzynki w API i pliku](../../backend/tests/test_conversations.py) · [odświeżenie karty](../../frontend/tests/zz-directory.spec.js) · [lokalny wykonawca, 60 ograniczonych tras i profil](../../next/web/tests/f2-keyboard-routes.spec.ts) · [filtr, zakres i wygaśnięcie](../../next/web/tests/f2-key-expiry.spec.ts) · [filtry audytu](../../next/web/tests/f2-domain-audit.spec.ts) · [jednorazowy podgląd](../../next/web/tests/f2-key-once.spec.ts)|[klucz w usłudze testowej](../../backend/tests/test_directory_read_keys.py), pozostaje obsługa przez API integracji|
|[23](../../next/web/tests/f2-scenarios.spec.ts#L654)|[Ponowny test, podpis DE, osobne limity i historia](../../next/web/tests/f2-accounts.spec.ts) · [przerwa w pobieraniu i historia kontroli](../../next/web/tests/f2-box-checks.spec.ts) · [zmiana dostawcy](../../next/web/tests/f2-provider-choice.spec.ts)|rzeczywisty IMAP|
|[24](../../next/web/tests/f2-scenarios.spec.ts#L681)|Nieudane odnowienie i kontrola rekordu TXT · [wariant](../../next/web/tests/f2-alerts.spec.ts) · [powtórzenie i odrębne domeny](../../next/web/tests/f2-tls-attempts.spec.ts) · [selektor dla jednej domeny](../../next/web/tests/f2-domain-audit.spec.ts) · [położenie paneli](../../next/web/tests/f2-admin-layout.spec.ts)|dziennik dostawcy DNS|
|[25](../../next/web/tests/f2-scenarios.spec.ts#L703)|Wstrzymanie, ponowienie i jedna potwierdzona decyzja · [wariant](../../next/web/tests/f2-auth-edge.spec.ts) · [ponowienie w pauzie](../../backend/tests/test_recipient_control.py) · [Nowa decyzja podczas awarii i powrót mTLS](../../tests/recipient_e2e.py) · [kontrola w czasie przerwy](../../next/web/tests/f2-network-log.spec.ts)|odrębne hosty i porównanie kopii|
|[26](../../next/web/tests/f2-scenarios.spec.ts#L731)|Wybór pary, oddzielne transfery CRM i EDGE z ponowieniem po częściowej awarii, niezależna weryfikacja odtworzenia, utrata nowszej decyzji przy równej liczbie wpisów, blokada i plan naprawy · [wariant](../../next/web/tests/f2-desk-details.spec.ts), [kolejny test](../../next/web/tests/f2-reconciliation.spec.ts) · [wspólne sortowanie par](../../next/web/tests/f2-pair-order.spec.ts)|realne odtworzenie pary baz|
|[27](../../next/web/tests/f2-scenarios.spec.ts#L753)|Wąski ekran, motyw i [formularz zadania DE](../../next/web/tests/f2-task-locale.spec.ts), klawiatura 720 × 450 CSS przy DPR 2 oraz [wejście na 67 tras](../../next/web/tests/f2-keyboard-routes.spec.ts) · [priorytet i notatka w obu motywach](../../next/web/tests/f2-workspace-details.spec.ts) · [powrót z siedmiu paneli](../../next/web/tests/f2-mobile-panel.spec.ts)|[Natywne powiększenie 200% w Chromium](../../next/web/tests/f2-native-zoom.spec.ts) sprawdzono w formularzu zadania. Pełne tłumaczenie pozostaje otwarte.|
|[28](../../next/web/tests/f2-scenarios.spec.ts#L780)|[Niezależne wznowienie kolejek](../../next/web/tests/f2-content.spec.ts) · [Historia webhooka i powtórzenie zdarzenia](../../next/web/tests/f2-webhook-retry.spec.ts)|rzeczywisty Microsoft Graph|
|[29](../../next/web/tests/f2-scenarios.spec.ts#L802)|List zewnętrzny i potwierdzenie przez Ewę · [wariant](../../next/web/tests/f2-concurrent.spec.ts)|rzeczywisty IMAP|
|[30](../../next/web/tests/f2-scenarios.spec.ts#L822)|Zmiana pracodawcy, podgląd Ewy i ochrona załącznika · [wariant](../../next/web/tests/f2-shared-scope.spec.ts), [kolejny test](../../next/web/tests/f2-recipient-context.spec.ts) · [Powrót na kartę i powtórny wybór oferty](../../next/web/tests/f2-employer.spec.ts)|weryfikacja dokumentów w API|
|[31](../../next/web/tests/f2-scenarios.spec.ts#L844)|Scalenie i osobny [stary link biura](../../next/web/tests/f2-eml.spec.ts) · [Django, wydzielony katalog v2](../../backend/tests/test_directory_boundary.py) · [Próba pozyskania na innym osobistym adresie](../../backend/tests/test_first_contact.py) · [adres ogólny firmy i osobna rezerwacja pracownika](../../backend/tests/test_first_contact.py) · [stary link przed i po scaleniu a kolejka](../../backend/tests/test_recipient_control.py)|blokada na poziomie osoby w całej ścieżce wysyłki, podłączenie wpisu firmowego do CRM|
|[32](../../next/web/tests/f2-scenarios.spec.ts#L870)|[Awaria odbioru na oddzielnym Reply-To](../../next/web/tests/f2-accounts.spec.ts)|rzeczywisty odbiór|
|[33](../../next/web/tests/f2-scenarios.spec.ts#L902)|Próba po odświeżeniu i drugi szkic · [wariant](../../next/web/tests/f2-concurrent.spec.ts)|restart serwera|
|[34](../../next/web/tests/f2-scenarios.spec.ts#L929)|[Start bazowy i oddzielny szkic +20](../../next/web/tests/f2-ledger.spec.ts)|trwała kolejka|
|[35](../../next/web/tests/f2-scenarios.spec.ts#L957)|[Cofnięcie delegacji przed i po przygotowaniu CSV](../../next/web/tests/f2-concurrent.spec.ts)|[Wygaszanie w warstwie usług](../../backend/tests/test_directory_exports.py). Pozostaje obsługa przez API eksportu.|
|[36](../../next/web/tests/f2-scenarios.spec.ts#L985)|[Propozycja powiązania telefonu przy późnej klasyfikacji](../../next/web/tests/f2-late-rule.spec.ts)|dwa niezależne konta i trwałość zdarzenia|
|[37](../../next/web/tests/f2-scenarios.spec.ts#L1010)|Przypomnienie i telefon · [wariant](../../next/web/tests/f2-followup.spec.ts), [poniedziałek, wtorek i piątek](../../next/web/tests/f2-weekly-control.spec.ts) w dwóch kartach|planista serwerowy|
|[38](../../next/web/tests/f2-scenarios.spec.ts#L1039)|Obciążenie konta i zmiana doby w Warszawie · [wariant](../../next/web/tests/f2-series.spec.ts), [kolejny test](../../next/web/tests/f2-shared-scope.spec.ts), [dwa profile](../../next/web/tests/f2-independent.spec.ts) · [godzina i filtr stanu](../../next/web/tests/f2-queue-filter.spec.ts) · [termin uczestnika](../../next/web/tests/f2-recipient-slot.spec.ts)|atomowa rezerwacja przy dwóch zapisach w API|
|[39](../../next/web/tests/f2-scenarios.spec.ts#L1060)|[Odczyt starego wątku bez zadań](../../next/web/tests/f2-followup.spec.ts)|historia serwerowa|
|[40](../../next/web/tests/f2-scenarios.spec.ts#L1082)|Zakres odpowiedzi, ograniczenie i odwołanie w dwóch kartach · [wariant](../../next/web/tests/f2-shared-scope.spec.ts), [dwa profile](../../next/web/tests/f2-independent.spec.ts)|egzekwowanie praw w API|
|[41](../../next/web/tests/f2-scenarios.spec.ts#L1102)|Otwarta szansa i osobny klient chroniony, odmowa wyjątku po STOP · [wariant](../../next/web/tests/f2-series.spec.ts) · [Decyzja po odpowiedzi w 21 i 23](../../next/web/tests/f2-eml.spec.ts) · [klient, szansa, ukryta odpowiedź w v2](../../backend/tests/test_first_contact.py)|[zapis decyzji w testowym API](../../backend/tests/test_first_contact.py), pozostaje automatyczna kwalifikacja do rezerwacji|
|[42](../../next/web/tests/f2-scenarios.spec.ts#L1127)|[Rezerwacja drugiego adresu](../../next/web/tests/f2-followup.spec.ts) · [Równoległe transakcje PostgreSQL i powtórna kontrola kolejki w v2](../../backend/tests/test_first_contact.py)|połączenie formularza F2 z testowym API okresu U4, utworzenie rezerwacji przy kwalifikacji|
|[43](../../next/web/tests/f2-scenarios.spec.ts#L1151)|[Przekazanie w dwóch kartach](../../next/web/tests/f2-pair.spec.ts) i [anulowanie](../../next/web/tests/f2-followup.spec.ts) · [Django, dwie sesje](../../backend/tests/test_sales.py) · [telefon z historii](../../frontend/tests/zz-directory.spec.js)|[błąd 503 i ponowne przekazanie](../../next/web/tests/f2-independent.spec.ts) w F2, anulowanie i treść wyniku w API pozostają otwarte|
|[44](../../next/web/tests/f2-scenarios.spec.ts#L1176)|72 h od przyjęcia, automat, pojedynczy alert i odpowiedź · [wariant](../../next/web/tests/f2-followup.spec.ts)|restart procesu i rzeczywisty transport|
|[45](../../next/web/tests/f2-scenarios.spec.ts#L1207)|Komunikat dla Marty i centrali, blokada DE · [wariant](../../next/web/tests/f2-copy-variants.spec.ts) · [EML 2B dla osoby i centrali](../../next/web/tests/f2-eml.spec.ts)|weryfikacja rzeczywistej kopii w kolejce serwera|
|[46](../../next/web/tests/f2-scenarios.spec.ts#L1227)|50/10, jedna i dwanaście ręcznych wiadomości · [wariant](../../next/web/tests/f2-queue.spec.ts)|rzeczywista kolejka|
|[47](../../next/web/tests/f2-scenarios.spec.ts#L1254)|[Sześć decyzji na stronie 3](../../next/web/tests/f2-quick.spec.ts), powrót i szkic bez wysyłki · [utrata delegacji przed i po zapisie szkicu](../../next/web/tests/f2-quick-rights.spec.ts)|rzeczywiste pliki i wiele zakresów sprzeciwu|
|[48](../../next/web/tests/f2-scenarios.spec.ts#L1279)|[Telefon centrali w pustej organizacji](../../next/web/tests/f2-workspace.spec.ts)|trwały zapis w API|
|[49](../../next/web/tests/f2-scenarios.spec.ts#L1302)|Kopie oferty i korekta źródła · [wariant](../../next/web/tests/f2-reconciliation.spec.ts)|rzeczywisty transport i historia zdarzeń|
|[50](../../next/web/tests/f2-scenarios.spec.ts#L1325)|Cofnięcie z zachowaniem telefonu, rozmowy i STOP · [wariant](../../next/web/tests/f2-import-ledger.spec.ts)|trwałe rekordy Django|
|[51](../../next/web/tests/f2-scenarios.spec.ts#L1360)|[Wybór nagłówków, zmiana kolejności, szkic z partii](../../next/web/tests/f2-columns.spec.ts)|trwały import i przypisanie odbiorców w API|
|[52](../../next/web/tests/f2-scenarios.spec.ts#L1381)|[Dodatkowy uczestnik, wersje ICS, odmowa i spóźniona zgoda](../../next/web/tests/f2-meeting-update.spec.ts) · [odwołanie i odpowiedź po przeładowaniu](../../next/web/tests/f2-meeting-cancel.spec.ts)|rzeczywisty transport iCalendar|
|[53](../../next/web/tests/f2-scenarios.spec.ts#L1407)|[Wycofanie i zachowanie wysłanej kopii](../../next/web/tests/f2-archive.spec.ts) · [Podgląd i kwarantanna](../../next/web/tests/f2-material-preview.spec.ts) · [Foldery i wybór pliku](../../next/web/tests/f2-material-folder.spec.ts)|uprawnienia dostawcy|
|[54](../../next/web/tests/f2-scenarios.spec.ts#L1436)|Stan odbioru i ograniczony widok jednej skrzynki · [wariant](../../next/web/tests/f2-shared-scope.spec.ts), [dwa profile](../../next/web/tests/f2-independent.spec.ts)|[Powrót do wiersza w obu motywach](../../next/web/tests/f2-workspace-details.spec.ts). Pozostają niezależne konta i pomiar rzeczywistej awarii.|
|[55](../../next/web/tests/f2-scenarios.spec.ts#L1459)|Brak strefy, [zmiana czasu, UTC i filtr kolejki](../../next/web/tests/f2-queue-time.spec.ts)|trwały planista|
|[56](../../next/web/tests/f2-scenarios.spec.ts#L1478)|Kalendarz regionu i terminy uczestników DE/PL · [wariant](../../next/web/tests/f2-series.spec.ts), [kolejny test](../../next/web/tests/f2-queue.spec.ts)|rzeczywisty planista|
|[57](../../next/web/tests/f2-scenarios.spec.ts#L1500)|[Nazwa, kolejność i wykonanie częściowe](../../next/web/tests/f2-bundle.spec.ts)|współbieżne egzekwowanie praw w API|
|[58](../../next/web/tests/f2-scenarios.spec.ts#L1524)|[Dwa kalendarze, zajętość, konflikt, powtórzenie i odłączenie](../../next/web/tests/f2-provider-sync.spec.ts) · [zmiana godziny i wersje eksportu](../../next/web/tests/f2-provider-revision.spec.ts)|rzeczywiste integracje i zaproszenia|
|[59](../../next/web/tests/f2-scenarios.spec.ts#L1553)|[Podgląd podpisu i cztery rodzaje](../../next/web/tests/f2-footer-preview.spec.ts), [EML PL/DE, STOP i zmiana skrzynki](../../next/web/tests/f2-eml.spec.ts) · [Odbiornik SMTP na pętli lokalnej](../../next/web/tests/smtp_capture.py) · [CSV po sprzeciwie](../../backend/tests/test_contacts.py) · [Django PL/DE od CSV po lokalny SMTP, odpowiedź STOP, zwykła odpowiedź i powtórny import](../../backend/tests/test_recipient_control.py)|zdarzenie z publicznego API jest symulowane, obsługa czterech rodzajów po stronie kolejki pozostaje otwarta|

## 59 · odrębne warunki przed próbą nadania

Próby przeglądarkowe przekazują pobrane pliki EML do lokalnego odbiornika SMTP. [Osobna próba Django PL i DE](../../backend/tests/test_recipient_control.py) zaczyna się importem CSV i używa kolejki CRM, transportu SMTP z testowym połączeniem na 127.0.0.1 oraz zdarzenia rezygnacji z atrapy API. Drugi krok i ponowny import ze zmianą skrzynki nie tworzą kolejnej próby nadania.

|Warunek|Sprawdzenie|
|---|---|
|Brak usługi publicznej|[Dwa osobne dokumenty](../../next/web/tests/f2-eml.spec.ts#L109), brak ujawnienia adresów, rezygnacji i śledzenia, zatrzymanie trzech pozostałych rodzajów.|
|Cold mailing PL/DE|[Tekst, podpis, bezpośredni adres rezygnacji i STOP](../../next/web/tests/f2-eml.spec.ts#L11), ponowienie z innej skrzynki. [Import CSV po sprzeciwie](../../backend/tests/test_contacts.py).|
|Brak podstawy|[Marketing i newsletter, tekst i HTML](../../next/web/tests/f2-eml.spec.ts#L217). Zmiana formatu unieważnia zatwierdzenie. Po zatwierdzeniu obie wersje treści trafiają do jednego listu.|
|Całkowita blokada|[Cztery rodzaje i zachowanie szkicu](../../next/web/tests/f2-eml.spec.ts#L65).|
|Zapis na listę|[Wycofanie A przed startem i niezależna lista B](../../next/web/tests/f2-eml.spec.ts#L145).|
|Odpowiedź bez wypisu|[Pauza po odpowiedzi, brak automatycznego zapisu na newsletter](../../next/web/tests/f2-eml.spec.ts#L171).|
