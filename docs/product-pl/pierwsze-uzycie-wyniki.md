# Pierwsze użycie MailLido · wyniki 59 prób

2 stycznia 2027 · [Kod 8ab8a54](https://github.com/Lipskus/MailLido/commit/8ab8a54a989e0770586fdb15b42b532c8f0ca661) · [Pierwsza próba](pierwsze-uzycie.md) · [Zadania dla uczestników](pierwsze-uzycie-plan.md) · [Zakres i wyłączenia](f2-proby.md) · [Roadmapa](../roadmap.md)

**Wszystkie 59 podstawowych prób interfejsu osiągnęło oczekiwany skutek.** W 52 nie użyłem numerowanego katalogu. W siedmiu katalog posłużył do wejścia w stany demonstracyjne. Wcześniejszy błąd zapisu stanowiska u innej osoby nie wystąpił po poprawce. Odbiór przez początkujących użytkowników pozostaje otwarty.

## Jak czytać wynik

Pracowałem na lokalnym prototypie z fikcyjnymi danymi w Chromium. Każda próba zaczynała się w nowej sesji w Poczcie. Zastąpiłem bezpośrednie otwieranie docelowych adresów w lokalnej kopii prób przejściami przez interfejs. Szukałem widocznego odnośnika, przycisku, modułu lub skrótu. Gdy nie znalazłem drogi, korzystałem z katalogu demonstracyjnego i oznaczałem to w wynikach. Po zakończeniu sprawdzałem widok po odświeżeniu i zapisany wynik tam, gdzie scenariusz go określał.

To symulacja ekspercka wsparta Playwright. Znałem projekt i cele prób. Skrypt znał docelowe ekrany, nazwy pól oraz identyfikatory działań. Weryfikował też wynik po przejściu. Czas przebiegu, kolejność i liczba kliknięć automatu nie mierzą szybkości ani samodzielności człowieka. Odtworzone są podstawowe ścieżki F2, bez pełnego zakresu wariantów serwerowych i zewnętrznych usług. [Trzynaście dodatkowych prób](../../next/web/tests/f2-first-use.spec.ts) pozostaje w CI. Przejścia opisane w tabeli dotyczą oddzielnego przebiegu lokalnego.

|Wersja|Zaliczone próby UI|Punkty nawigacji|Użycia katalogu|Próby z katalogiem|
|---|---:|---:|---:|---:|
|3ddb069|59/59|166|25|21|
|d3e6749|59/59|166|13|10|
|20b28df|59/59|165|10|7|
|1ad0851|59/59|165|10|7|
|8ab8a54|59/59|165|10|7|

Punkt nawigacji oznacza kontrolę dotarcia do ekranu, także gdy otworzył się automatycznie. W ostatnim przebiegu 86 punktów osiągnięto bezpośrednio lub przez automatyczne przejście, 49 przez moduły, 20 przez skróty, 10 przez katalog. W próbie 08 zamiast otwierania ekranu pierwszego dnia dodałem osobę przez Nowe → Kontakt. W pięciu miejscach osobno otworzyłem prywatny panel po wyjściu na stronę rezygnacji lub zaproszenia. Z publicznego widoku nie dodano odnośnika do panelu. Różnice wynikają ze zmian w programie oraz poznania dostępnych ścieżek.

## Co się zmieniło i co sprawdzić z ludźmi

W wersji 20b28df przy 185 ze 193 kliknięć wspólna funkcja mogła wybrać przycisk po jego jednoznacznej nazwie dostępnej dla czytnika ekranu. Po poprawkach w 8ab8a54 udało się to przy 193 ze 193 kliknięć. Funkcja odczytywała nazwę z docelowego przycisku i sprawdzała, czy pasuje wyłącznie do niego. Nie badano obsługi rzeczywistym czytnikiem. Wynik nie obejmuje pól formularzy, wszystkich odnośników ani przycisków poza tą funkcją.

- **05 i 19.** Nazwa przycisku odbiorcy zawiera firmę zamiast zlepionych z nazwą inicjałów. Kwota na tablicy wskazuje portfel albo konkretny etap. W próbie 19 była to „8 000 PLN · Oferta”.
- **52 i 58.** Akceptacja i odmowa wskazują uczestnika i adres. Pobranie zajętości, eksport i odłączenie wskazują dostawcę. Tę samą informację pokazują podpowiedzi po najechaniu.
- **02 i 10.** Ręcznie dodany, jeszcze nieużywany kontakt można trwale usunąć po potwierdzeniu. Próba objęła anulowanie, usunięcie, zachowanie sąsiedniej osoby i odmowę usunięcia członka grupy. Nową firmę można zarchiwizować i przywrócić. W obu przypadkach dla adresu w archiwum sprawdzono blokadę wysyłki ręcznej.
- **Dane i uprawnienia.** Lokalna archiwizacja zachowuje dodaną osobę. Importowany wpis obsługuje korektę telefonu, nie pełną zmianę tożsamości. Dla nowego zadania przypisanie Ewie sprawdzono w jednej sesji. Między oddzielnymi profilami ten rodzaj zadania można zapisać tylko dla siebie. Usuwanie w prototypie dotyczy lokalnej listy. Nie sprawdzano kasowania danych na serwerze.
- **Zakres dalszego badania.** Sprawdzić z nowymi osobami bez podpowiedzi, czy odróżniają archiwizację od usunięcia, a także przećwiczyć wycofanie nowej firmy, usuwanie ostatniej osoby z grupy oraz przekazanie zadania drugiej osobie. Kryterium krytyczne pozostaje niezmienne. Każda zmiana innego rekordu niż wskazany blokuje odbiór.

## Przebieg zadanie po zadaniu

Każdy wiersz zakończył się spodziewanym wynikiem próby UI. Numer prowadzi do bazowego testu. W kolumnie wejścia pokazano pierwszą drogę od Poczty, a w kolumnie pomocy wszystkie użycia katalogu w trakcie zadania. Ostatnia kolumna łączy obserwację z pytaniami do badania z ludźmi.

|Nr|Cel użytkownika|Wejście|Katalog lub powrót do panelu|Wynik i uwaga|
|---|---|---|---|---|
|[01](../../next/web/tests/f2-scenarios.spec.ts#L101)|Zacząć wysyłkę do listy z pliku|Kampanie|—|„Zatwierdź partię” i „Uruchom partię” są rozdzielone. Sprawdzić, czy osoba potrafi wyjaśnić różnicę między 209 wpisami i liczbą dopuszczonych.|
|[02](../../next/web/tests/f2-scenarios.spec.ts#L144)|Dodać firmę bez pracownika i zapisać ustalenia|Firmy|—|„Zapisz firmę (bez osób)” wyjaśnia skutek. Aktywność była rejestrowana na przykładowej firmie Port. Ten przebieg nie dowodzi ciągłości dla nowej firmy.|
|[03](../../next/web/tests/f2-scenarios.spec.ts#L175)|Zacząć bez skrzynki|Więcej → 60 · Pierwsze uruchomienie|60 · Pierwsze uruchomienie|Niepoprawne hasło zatrzymuje rejestrację. Po poprawce pojawiają się pierwsze kroki. To osobny start demonstracji.|
|[04](../../next/web/tests/f2-scenarios.spec.ts#L198)|Wejść po utracie drugiego składnika|Więcej → Moje konto|61 · Logowanie<br>62 · Weryfikacja dwuetapowa|Użycie kodu zapasowego ma osobny przycisk. Kolejne logowanie w symulacji wymaga ponownego wejścia w ekran weryfikacji.|
|[05](../../next/web/tests/f2-scenarios.spec.ts#L238)|Wrócić do niemieckich odbiorców na stronie trzeciej|Szukaj|—|Liczba odbiorców jest odnośnikiem. Poza filtrem sprawdzono niezależnie edycję i globalne wyszukiwanie lokalnej osoby.|
|[06](../../next/web/tests/f2-scenarios.spec.ts#L282)|Napisać do właściwej Anny|Kontakty|—|Akcja zawiera adres e-mail. To pomaga odróżnić osoby o tych samych danych.|
|[07](../../next/web/tests/f2-scenarios.spec.ts#L301)|Wznowić przerwany import|Więcej → Importy|—|Przycisk przetwarzania podaje rozmiar następnego kroku. Sprawdzić, czy operator rozumie, dlaczego potrzebne jest kolejne kliknięcie.|
|[08](../../next/web/tests/f2-scenarios.spec.ts#L325)|Zachować ustalony skład mimo zmiany bazy|Kontakty → Grupy i segmenty|—|Sprawdzono zamrożenie składu. Dodatkowo pusta grupa i wyjęcie członka mają teraz osobne akcje.|
|[09](../../next/web/tests/f2-scenarios.spec.ts#L356)|Połączyć duplikaty bez zgubienia sprzeciwu|Kontakty → Duplikaty|—|Po scaleniu można przejść do blokad. W badaniu zapytać, który wpis zostanie zachowany.|
|[10](../../next/web/tests/f2-scenarios.spec.ts#L379)|Przywrócić osobę bez wznowienia kontaktu|Więcej → Poczta i administracja → Do powiązania|—|Na karcie Marty jest teraz odnośnik do skutków archiwizacji. Przywrócenie i wznowienie pozostają rozdzielone.|
|[11](../../next/web/tests/f2-scenarios.spec.ts#L401)|Odpowiedzieć po nadejściu nowego listu|Poczta|—|Potwierdzenie „Przeczytano” poprzedza ponowną próbę. Zapytać, czy użytkownik wie, co stało się ze szkicem.|
|[12](../../next/web/tests/f2-scenarios.spec.ts#L422)|Przekazać list z niedostępnym plikiem|Poczta|—|Sprawdzono blokadę i ponowną próbę po odłączeniu pliku. Ważne, by użytkownik rozpoznawał brak załącznika.|
|[13](../../next/web/tests/f2-scenarios.spec.ts#L449)|Odzyskać rozmowę po archiwizacji|Poczta|—|Przywracanie jest w pasku narzędzi. Historia ma także skrót w menu. Dodatkowy test sprawdza licznik po powrocie.|
|[14](../../next/web/tests/f2-scenarios.spec.ts#L475)|Znaleźć brakujące tłumaczenie|Więcej → Szablony|—|Kontrola wariantu jest dostępna z poziomu przygotowania. Sprawdzić, czy brak wersji jest widoczny przed ręczną kontrolą.|
|[15](../../next/web/tests/f2-scenarios.spec.ts#L501)|Zmienić treść dla jednej osoby|Kampanie → Przegląd kampanii → Przygotowanie|—|„Zapisz wyjątek” i „Zapisz wersję” mają inny zakres. Zapytać, komu zmieni się wiadomość.|
|[16](../../next/web/tests/f2-scenarios.spec.ts#L522)|Potwierdzić rezygnację|Więcej → 53 · Rezygnacja|53 · Rezygnacja × 2<br>Powrót do panelu × 2|Samo wejście na stronę nie dopisuje STOP. Sprawdzenie skutku wymaga niezależnego otwarcia panelu.|
|[17](../../next/web/tests/f2-scenarios.spec.ts#L549)|Zmienić pierwszeństwo kampanii|Kampanie → Przegląd kampanii → Nadawcy i czas|—|Wstrzymanie wyboru i całej kampanii to różne operacje. Poprosić o przewidzenie zakresu przed kliknięciem.|
|[18](../../next/web/tests/f2-scenarios.spec.ts#L573)|Ustalić, czy list został nadany|Poczta|—|„Brak wyniku” uruchamia warunek testowy. Ocena dotyczy decyzji po zdarzeniu, nie rzeczywistej awarii serwera.|
|[19](../../next/web/tests/f2-scenarios.spec.ts#L599)|Przejrzeć oferty w dwóch walutach|Sprzedaż|—|Kwota prowadzi do szczegółów. Zamknięcie i ponowne otwarcie sprawdzono na wskazanej ofercie.|
|[20](../../next/web/tests/f2-scenarios.spec.ts#L627)|Zapisać spotkanie przez północ|Plan → Kalendarz → Spotkanie i zaproszenia|—|Wejście przez Plan i Kalendarz. Po zmianie dnia sprawdzić, czy obie części są dla użytkownika jednym spotkaniem.|
|[21](../../next/web/tests/f2-scenarios.spec.ts#L649)|Zatrzymać regułę przed wykonaniem|Więcej → Automatyzacje|—|Próba i wykonanie mają oddzielne polecenia. Sprawdzono wstrzymanie i ponowne przetworzenie.|
|[22](../../next/web/tests/f2-scenarios.spec.ts#L679)|Odwołać klucz i znaleźć ślad|Więcej → Poczta i administracja → Dostęp API|—|Odwołanie wymaga drugiego potwierdzenia. Logi dostępu można otworzyć z kontekstu klucza.|
|[23](../../next/web/tests/f2-scenarios.spec.ts#L705)|Naprawić odbieranie wiadomości|Więcej → Ustawienia → Skrzynki zespołu → Dodaj skrzynkę|—|Po błędzie jest ponowienie testu i osobne włączenie skrzynki. Sukces testu nie zastępuje aktywacji.|
|[24](../../next/web/tests/f2-scenarios.spec.ts#L732)|Rozpoznać awarię odnowienia certyfikatu|Więcej → Poczta i administracja → Domeny|—|Domeny są w skrótach administracyjnych. Awaria DNS jest symulowana.|
|[25](../../next/web/tests/f2-scenarios.spec.ts#L754)|Sprawdzić rezygnację bez synchronizacji|Więcej → Poczta i administracja → Sieć i usługi publiczne|53 · Rezygnacja<br>Powrót do panelu|Przejście między stroną odbiorcy i panelem jest celowo oddzielne. Sprawdzono stan po wznowieniu.|
|[26](../../next/web/tests/f2-scenarios.spec.ts#L782)|Wybrać kopię i wykluczyć błędne odtworzenie|Więcej → Poczta i administracja → Kopie zapasowe|—|Skrót prowadzi do kopii. Wybór pary i niezgodne wydanie sprawdzono bez odtwarzania rzeczywistych danych.|
|[27](../../next/web/tests/f2-scenarios.spec.ts#L808)|Odczytać dane na telefonie w ciemnym motywie|Więcej → Moje konto|67 · Tryb ciemny<br>66 · Widok mobilny|Dwa specjalne widoki uruchomiono z katalogu. Dodatkowa próba edycji przy 390 px dotyczyła zwykłego interfejsu.|
|[28](../../next/web/tests/f2-scenarios.spec.ts#L840)|Rozpoznać zerwanie integracji|Więcej → Poczta i administracja → Integracje|—|Polecenia rozróżniają dostawców. Awaria i ponowione zdarzenie są symulowane.|
|[29](../../next/web/tests/f2-scenarios.spec.ts#L862)|Dopisać wiadomość spoza systemu|Otwórz kartę ↗|—|Zapis listu i potwierdzenie dopasowania są rozdzielone. Kontrola dotyczy karty Marty.|
|[30](../../next/web/tests/f2-scenarios.spec.ts#L882)|Zmienić pracodawcę bez utraty historii|Kontakty|—|Przejście do blokad pozwala zweryfikować nową firmę i pauzę udziału.|
|[31](../../next/web/tests/f2-scenarios.spec.ts#L904)|Uszanować sprzeciw po scaleniu|Kontakty → Duplikaty|53 · Rezygnacja<br>Powrót do panelu|Użyto wcześniejszego linku rezygnacji. Przywrócenie osoby nie usuwa sprzeciwu.|
|[32](../../next/web/tests/f2-scenarios.spec.ts#L930)|Sprawdzić nadawcę po awarii odbioru|Więcej → Poczta i administracja → Nadawca i podpis|—|Stan skrzynki wpływa na próbę i akceptację partii. Ponowne uruchomienie wymaga testu.|
|[33](../../next/web/tests/f2-scenarios.spec.ts#L966)|Uniknąć powtórnego nadania|Poczta|—|Sprawdzono próbę wysłania po nieustalonym wyniku. Nie używano rzeczywistej poczty.|
|[34](../../next/web/tests/f2-scenarios.spec.ts#L993)|Zatwierdzić partię i rozpocząć pracę|Kampanie → Przegląd kampanii → Kontrola|—|Oddzielne polecenia próbki, zatwierdzenia i startu pozwalają przerwać przed wysyłką.|
|[35](../../next/web/tests/f2-scenarios.spec.ts#L1021)|Odebrać uprawnienia przed eksportem i startem|Więcej → Ustawienia|64 · Zaproszenie do zespołu<br>Powrót do panelu|Zaproszenie i powrót do prywatnego panelu wymagają zmiany kontekstu. Sprawdzono blokadę operacji.|
|[36](../../next/web/tests/f2-scenarios.spec.ts#L1057)|Zlecić zadanie przed wykonaniem reguły|Poczta|—|Dodatkowo sprawdzono zlecenie dla nowej osoby oraz zamknięcie przez Ewę w tej samej sesji.|
|[37](../../next/web/tests/f2-scenarios.spec.ts#L1082)|Zachować telefon mimo odpowiedzi|Poczta|—|Po wysłaniu trzeba opuścić Wysłane. „Pokaż odebrane” przywróciło właściwy kontekst.|
|[38](../../next/web/tests/f2-scenarios.spec.ts#L1111)|Przeliczyć obciążenie skrzynki|Kampanie → Przegląd kampanii → Nadawcy i czas|—|Dojście prowadzi przez kampanię i nadawców. Zapytać, kiedy po zmianie ruszy następna partia.|
|[39](../../next/web/tests/f2-scenarios.spec.ts#L1132)|Dobrać kolejną porcję historii|Więcej → Ustawienia → Skrzynki zespołu → Synchronizacja i limity|—|Powtarzane pobieranie sprawdzono z przejściem do zadań. Nie łączono prawdziwej skrzynki.|
|[40](../../next/web/tests/f2-scenarios.spec.ts#L1154)|Ocenić liczbę odpowiedzi|Raporty → Skrzynki|—|Zmiana zakresu do 20 udziałów wpływa na interpretację raportu. Poprosić o wskazanie mianownika.|
|[41](../../next/web/tests/f2-scenarios.spec.ts#L1178)|Obsłużyć osobę z otwartą ofertą|Kampanie → Przegląd kampanii → Sprawdź otwartą szansę|—|Przejście do decyzji jest opisane wprost. Zbadać, czy użytkownik odróżnia ten wyjątek od sprzeciwu.|
|[42](../../next/web/tests/f2-scenarios.spec.ts#L1211)|Zatrzymać równoległy kontakt|Kampanie → Kolejka|—|Rezerwacja i sprzeciw są w oddzielnych miejscach. Do powiązania można wejść przez skrót.|
|[43](../../next/web/tests/f2-scenarios.spec.ts#L1235)|Przekazać wynik telefonu|Poczta|—|Przełączono role i przekazano wynik Adamowi. Nie jest to pomiar pracy dwóch osób na osobnych urządzeniach.|
|[44](../../next/web/tests/f2-scenarios.spec.ts#L1260)|Odróżnić automat od odpowiedzi człowieka|✎ Napisz|—|Także tutaj wrócono przez „Pokaż odebrane”. Porównano obecność przypomnienia w Planie.|
|[45](../../next/web/tests/f2-scenarios.spec.ts#L1291)|Sprawdzić personalizację przed wysłaniem|Kampanie → Przegląd kampanii → Przygotowanie|—|Porównano dwa sprawdzenia wariantu. W badaniu poprosić o wskazanie brakującego pola.|
|[46](../../next/web/tests/f2-scenarios.spec.ts#L1311)|Zostawić miejsce na zwykłą pocztę|Więcej → Ustawienia → Skrzynki zespołu → Synchronizacja i limity|—|Limity i przeliczenie planu znajdują się w różnych modułach. Zapytać, ile listów można wysłać ręcznie.|
|[47](../../next/web/tests/f2-scenarios.spec.ts#L1338)|Zachować szkic przy zmianie materiału|Poczta|—|Otworzono materiały z wiadomości. Warto sprawdzić, czy sama strzałka wystarcza do rozpoznania zmiany rozmowy.|
|[48](../../next/web/tests/f2-scenarios.spec.ts#L1363)|Wpisać telefon do centrali|Port|—|Zapis na karcie Portu prowadzi do kontroli w Planie. Osobno pozostaje próba na nowej firmie.|
|[49](../../next/web/tests/f2-scenarios.spec.ts#L1386)|Nie policzyć wygranej dwa razy|Wdrożenie Marina Keeper|—|Zapis źródeł i potwierdzenie wygranej porównano z raportem kwoty w EUR.|
|[50](../../next/web/tests/f2-scenarios.spec.ts#L1409)|Cofnąć import bez utraty ręcznych zmian|Kontakty → Eksport|—|Po imporcie jest bezpośrednia „Historia importu”. Osobna próba zmieniła jeden z 209 telefonów i potwierdziła zachowanie właściwej osoby.|
|[51](../../next/web/tests/f2-scenarios.spec.ts#L1444)|Sprawdzić zmienione nagłówki|Kontakty → Pola|—|Dwa sprawdzenia po zmianie układu kolumn. Zapytać, czy użytkownik umie wskazać błędne powiązanie.|
|[52](../../next/web/tests/f2-scenarios.spec.ts#L1470)|Odwołać spotkanie z dwoma gośćmi|Plan → Kalendarz → Spotkanie i zaproszenia|—|Osobne operacje pobrania ICS, zaproszenia, odpowiedzi obu gości i odwołania. Bez zewnętrznych gości.|
|[53](../../next/web/tests/f2-scenarios.spec.ts#L1496)|Wycofać załączoną wersję|✎ Napisz → Dodaj materiał|—|Nazwę załącznika można kliknąć, żeby wrócić do materiałów. Wycofana wersja blokuje wysłanie do czasu usunięcia.|
|[54](../../next/web/tests/f2-scenarios.spec.ts#L1525)|Wyjaśnić brak odbioru|Więcej → Ustawienia → Skrzynki zespołu → Dodaj skrzynkę|—|Po dezaktywacji sprawdzono stan usługi i synchronizacji. Odbiór od dostawcy nie był testowany.|
|[55](../../next/web/tests/f2-scenarios.spec.ts#L1553)|Zapisać harmonogram bez strefy|Kampanie → Przegląd kampanii → Nadawcy i czas|—|Sprawdzono sposób obsługi brakującej strefy. Zapytać, czy można określić czas lokalny odbiorcy.|
|[56](../../next/web/tests/f2-scenarios.spec.ts#L1572)|Wyłączyć jeden dzień w regionie|Kampanie → Przegląd kampanii → Nadawcy i czas|—|Porównano wyniki kontroli okna po wyłączeniu poniedziałku.|
|[57](../../next/web/tests/f2-scenarios.spec.ts#L1594)|Wykonać dozwoloną część zestawu|Więcej → Ustawienia → Zmień uprawnienia|—|Po utracie praw do szansy nadal można zapisać zadanie. Zapytać, czy komunikat wyjaśnia częściowy wynik.|
|[58](../../next/web/tests/f2-scenarios.spec.ts#L1618)|Zsynchronizować i odłączyć kalendarze|Plan → Kalendarz → Spotkanie i zaproszenia|—|Skrócono dojście z formularza spotkania. Test powtórnego eksportu i odłączenia działa na symulacjach dostawców.|
|[59](../../next/web/tests/f2-scenarios.spec.ts#L1647)|Wybrać właściwy rodzaj kampanii|Kampanie → ＋ Nowa kampania|—|Przycisk „Nowa kampania” pokazuje cztery warianty. Sprawdzono zmianę kwalifikacji odbiorcy i wpływ braku zapisu.|
