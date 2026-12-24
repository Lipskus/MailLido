# Jak sprawdzimy, czy wygodnie się pracuje

[Spis treści](README.md) · [Roadmapa](../roadmap.md)

To scenariusze przyszłego odbioru, nie wyniki testów. Najpierw przejdź je w tekście, potem na makietach, w prototypie i na trwałych danych. Po każdym przypadku sprawdź wynik także po odświeżeniu i z konta drugiej osoby. Używaj fikcyjnych danych i odbiornika testowego.

## Najważniejszy dzień pracy

**01. Od listy do rozmów i sprzedaży.** Adam importuje 220 pozycji (C6), ogląda wyłączenia z przykładu K3 i widzi 200 gotowych. Wybiera kampanię „Porty”, dwie skrzynki i dwie wersje językowe. Sprawdza osobę z każdego języka, wysyła test do siebie, zatwierdza i uruchamia. Zmienia zaznaczenie w Kontaktach. Skład „Portów” wciąż wynosi 200. Po przyjęciu pierwszych listów przychodzi pięć odpowiedzi ludzi oraz trzy automaty.

1. Marta prosi o telefon. Adam otwiera mail, ale jeszcze nie odpowiada. Nadal widzi sprawę w „Do odpowiedzi”. Z panelu dopina rozmowę do istniejącej oferty, zleca Ewie telefon na piątek i wysyła potwierdzenie. Marta nie dostanie kolejnego kroku. W piątek Ewa widzi zadanie z kontekstem i numerem telefonu.
2. Druga osoba chce cennik. Adam odpowiada z właściwej skrzynki, dodaje sprawdzony PDF, zakłada nową szansę i ustawia „Czekam na klienta” do wtorku. Po potwierdzeniu odpowiedzi otwiera następny wątek bez szukania listy.
3. Trzecia osoba odmawia tej oferty. Adam kończy ten udział i zapisuje powód. Nie oznacza drugiej, niezwiązanej oferty jako przegranej.
4. Czwarta prosi, by więcej nie pisać. Adam zapisuje właściwą blokadę, sprawdza skutki w innych kampaniach. Kolejny import nie powinien jej usunąć.
5. Piąta kieruje do współpracownika. Adam zapisuje drugą osobę przy tej samej firmie, bez przenoszenia historii ani automatycznego startu kampanii.
6. Automaty trafiają do oceny oddzielnie. W R3 „5 z 200 = 2,5%” prowadzi do tych pięciu osób. K8 wyjaśnia, dlaczego i kiedy wyjdzie każdy następny krok. Nie zakładamy, że pozostałe 195 osób dostanie list jutro.

**02. Tydzień bez kampanii.** Ewa zakłada firmę bez ludzi, dodaje telefon po rozmowie, następnie adres. Pisze zwykły tekst, ustawia przypomnienie, umawia spotkanie, zapisuje wynik i zamyka szansę. Sprawdź, że program nie wymaga kampanii, subskrypcji ani działającej domeny śledzenia.

## Próby szczegółowe

|Nr i miejsce|Co robimy|Po czym poznamy, że działa|
|---|---|---|
|03 A1|Na pustej instalacji wpisz krótkie hasło, popraw, pomiń 2FA i skrzynkę|Zrozumiały błąd bez stosu wywołań, jeden właściciel, brak fikcyjnych wyników|
|04 A1–A3|Włącz 2FA, użyj kodu zapasowego, odwołaj sesję z drugiego urządzenia|Kod jednorazowy, ukryta treść, po powrocie szkic bez ponowienia wysyłki|
|05 A0 C1|Na trzeciej stronie filtra DE otwórz osobę, firmę, wątek i wróć|Ten sam wiersz i filtr. W nowej karcie konkretny rekord. Wyszukiwanie nie pokazuje numerów plansz|
|06 C3 C4|Dwie Anny w jednej firmie, jedna pracuje też gdzie indziej. Napisz do drugiej|Jawny wybór osoby i adresu, brak historii pierwszej Anny. Zmiana firmy nie przenosi dawnych rozmów|
|07 C5 C6|Importuj plik z błędem, przerwij po dwóch partiach, wróć, popraw wiersz|Liczby sumują się do pliku, brak kopii. Eksport obejmuje również dalsze strony|
|08 C5 K3|Dodaj osobę pasującą do segmentu po zatwierdzeniu, usuń grupę|Zmiana w segmencie widoczna, skład zatwierdzony stały. Usunięcie grupy nie usuwa kontaktów|
|09 C7 C9|Dwie osoby edytują warianty tego samego pola, potem próbują scalić wpisy z różnymi rolami|Konflikt wymaga decyzji. Zachowane ukryte wartości, członkostwa i blokady|
|10 C8 K8|Archiwizuj kontakt, przywróć, następnie wznów tylko jeden udział|Przywrócenie niczego nie wysyła. Blokada nadal wygrywa z poleceniem wznowienia|
|11 P1 P2|Dwie osoby odpowiadają jednocześnie, inna skrzynka traci połączenie|Druga osoba widzi pierwszą odpowiedź przed wysłaniem. Błąd dotyczy tylko uszkodzonej skrzynki|
|12 P3 P4|Napisz odpowiedź i przekazanie, załącz plik zablokowany przez skaner, zmień urządzenie|Dwa szkice, brak wysyłki z plikiem, po odpięciu można wysłać; przekazanie nie zatrzymuje kampanii|
|13 P5|Usuń jeden list, zarchiwizuj wątek, pobierz starą pocztę, potem nową odpowiedź|Tylko nowa odpowiedź przywraca wątek. Usunięty list nie powraca, dostawca zachowuje oryginał|
|14 K4 K7|Przygotuj tylko PL bez DE. Dodaj osobę IT bez tłumaczenia drugiego kroku B|PL przechodzi samodzielnie. IT wymaga poprawy, pominięcia albo pełnej wersji zastępczej|
|15 K4 K10|Zmień treść jednej osoby, następnie wspólny szablon i wersję kroku|Wyjątek nie znika, różnice jawne, wysłana kopia bez zmian, zmieniony plan wymaga akceptacji|
|16 K5 U6|Wyłącz śledzenie. Otwórz link rezygnacji bez potwierdzenia, potem potwierdź dwukrotnie|Brak piksela, brak wygenerowanych otwarć. Pierwsze wejście bez skutku. Jedna decyzja po powtórzeniu|
|17 K6 K8|Dwie kampanie dzielą skrzynkę. Zmień priorytet, sprawdź zmianę czasu i pauzę|Łączny limit zachowany, wyjaśnione przesunięcia. Wznowienie konta nie znosi pauzy udziału|
|18 K7 K9|Przerwij połączenie po przekazaniu listu, przelicz plan i zrestartuj aplikację|Nie ma drugiej próby bez rozliczenia. Jedna decyzja z dowodem w historii|
|19 S1 S2 R3|Dwie oferty tej samej firmy, PLN i EUR. Jedną przegraj, potem otwórz ponownie|Osobne kwoty, powód w historii, wynik nie obejmuje otwartych jako przegranych|
|20 S3 S4|Przenieś spotkanie przez północ, odłóż przypomnienie, zamknij aplikację|Widać oba dni. Odroczenie nie przesuwa terminu. Po powrocie jeden alert|
|21 R1 R2|Sprawdź regułę, zatrzymaj ją przed zatwierdzeniem, następnie wznów i przetwórz to samo zdarzenie dwukrotnie|Podgląd nic nie zmienia, pauza działa, jedno zadanie bez pętli|
|22 R4 U4|Odwołaj klucz i dostęp do skrzynki w trakcie pracy|Nie działa ponowne pobranie z linku, API, wyszukiwarki, karty klienta ani pliku|
|23 U1 U2|Błędny IMAP, dobry SMTP, popraw, przetestuj, zmień hasło, dodaj drugie konto|Oddzielne wyniki z datą, brak zielonej kontrolki po zmianie; stopka i podpis z wybranego konta|
|24 U3 U5|Brak selektora DKIM i błąd odnowienia DNS-01|Bez fałszywego sukcesu; zostaje działający certyfikat, znikają tylko testowe wartości TXT|
|25 U5 U6|Odłącz synchronizację, przyjmij rezygnację, przywróć połączenie|Zależne wysyłki czekają, decyzja dociera raz, publiczna baza nie identyfikuje osoby|
|26 U7 U8|Przywróć obie bazy w izolacji, zasymuluj utratę nowszej decyzji i złą wersję wydania|Nie rusza wysyłka ani niezgodna aktualizacja. Operator dostaje opis rozbieżności i plan naprawy|
|27 A0–U8|Długi adres, powiększenie 200%, telefon 360 px, klawiatura, ciemny motyw i język niemiecki|Żadna wymagana akcja nie ucieka poza ekran, fokus wraca do wiersza. Osobno sprawdź gęstość pulpitu 1440 i 1920|
|28 U1 R4|Cofnij dostęp Google, wygaś subskrypcję Graph, wyłącz usługę AI i ponów webhook|Każda awaria ma niezależny stan i powrót. Bez utraty wiadomości, automatycznej zmiany nadawcy i podwójnego skutku|

## Co świadomie proponuję do decyzji przed makietami

1. **Start:** Dzisiaj dla zespołu, z możliwością wybrania Poczty. Zadania i kalendarz pod jednym wejściem Plan, obie listy można przypiąć. Firmy osobno.
2. **Zakres poczty:** na początek pełna obsługa lokalna bez usuwania u dostawcy. Jeśli foldery mają się synchronizować również z Thunderbirdem, trzeba zmienić P5 i opisać konflikty przed rysowaniem.
3. **Zespół:** uprawnienia skrzynek niezależne od dostępu do CRM, a zatwierdzanie kampanii jako prawo, nie obowiązek zatrudnienia drugiej osoby. W jednoosobowej instalacji właściciel może sam zatwierdzić i wystartować.
4. **Języki:** jedna spójna wersja całej serii i domyślnie blokada przy braku tłumaczenia. Brak automatycznego przełączania na angielski.
5. **Zakres pierwszego wydania:** pełny obieg kontakt → wiadomość → kolejne działanie oraz kampanie i zarządzanie instalacją. Dodatkowe adaptery mają osobne warunki odbioru. Nie przedstawiaj pierwszej używalnej wersji jako pełnego zastępstwa Sekaro.
