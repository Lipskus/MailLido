# Jak sprawdzimy, czy wygodnie się pracuje

[Spis treści](README.md) · [Roadmapa](../roadmap.md)

To scenariusze przyszłego odbioru, nie wyniki testów. Najpierw przejdź je w tekście, potem na makietach, w prototypie i na trwałych danych. Po każdym przypadku sprawdź wynik także po odświeżeniu i z konta drugiej osoby. Używaj fikcyjnych danych i odbiornika testowego.

Każdą próbę wykonaj na oddzielnej kopii fikcyjnych danych. Użyj dwóch sesji. Adam wykonuje operację, Ewa sprawdza skutki w granicach swoich praw. Jeśli opis nie zawęża dostępu, przyznaj obojgu prawa do wskazanych działań i obiektów. Po przerwaniu wróć przez ten sam link i sprawdź stan także z listy. Zapisz wersję, role, wynik oczekiwany i rzeczywisty, liczby przed i po, dowód oraz wynik powtórki. Brak próby oznacz „niesprawdzone”.

## Najważniejszy dzień pracy

**01. Od listy do rozmów i sprzedaży.** Marta ma w firmie Port otwartą szansę z wysłaną ofertą. Adam i Ewa widzą firmę, ale tylko Adam ma dostęp do skrzynek. Adam importuje 220 wierszy: po 8 powtórkach i 3 błędach zostaje 209 kandydatów, po 4 wyłączeniach i 5 blokadach zostaje 200 kandydatów do kontroli. W „Portach” wybiera Cold mailing i zwykły tekst. Marta wymaga decyzji z powodu otwartej szansy. W tej próbie uprawniony Adam potwierdza uzasadniony wyjątek K3, wybiera dla niej indywidualną kontynuację zamiast ponownego przedstawienia firmy i sprawdza K5 dla wszystkich. Dopiero teraz ma 200 gotowych. Sprawdza dwa języki i dwie skrzynki, wysyła test do siebie. Zatwierdza: zero prób kampanii, 0/200 i brak podstaw do obliczenia wskaźnika. Dopiero teraz uruchamia. Zmiana zaznaczenia w CRM nie zmienia składu. Po przyjęciu listów dla 80 udziałów przychodzi pięć odpowiedzi od pięciu uczestników: 5/80 = 6,25%.

1. Marta prosi o telefon. Adam otwiera mail, ale jeszcze nie odpowiada. Nadal widzi sprawę w „Do odpowiedzi”. Z panelu dopina rozmowę do istniejącej szansy, zleca Ewie telefon na piątek i wysyła potwierdzenie. Wybiera „Czekam na zespół” z tym samym zadaniem. Wynik telefonu wraca do Adama do decyzji. Marta nie dostanie kolejnego kroku. W piątek Ewa widzi zadanie z dozwolonym opisem i numerem telefonu. Przerwij sesję Adama po wysyłce przed powrotem do listy: po wejściu widzi tę samą próbę i jedno zadanie. Ewa nie otwiera pliku ani wątku. Po nadaniu dostępu trafia do właściwej rozmowy.
2. Druga osoba chce cennik. Adam odpowiada z właściwej skrzynki, dodaje sprawdzony PDF, zakłada nową szansę i ustawia „Czekam na klienta” do wtorku. Po potwierdzeniu odpowiedzi otwiera następny wątek bez szukania listy.
3. Trzecia osoba odmawia tej oferty. Adam kończy ten udział i zapisuje powód. Nie oznacza drugiej, niezwiązanej oferty jako przegranej.
4. Czwarta prosi, by więcej nie pisać. Adam zapisuje właściwą blokadę, sprawdza skutki w innych kampaniach. Kolejny import nie powinien jej usunąć.
5. Piąta kieruje do współpracownika. Adam zapisuje drugą osobę przy tej samej firmie, bez przenoszenia historii ani automatycznego startu kampanii.
6. Automaty trafiają do oceny oddzielnie. Po objęciu pełnych 200 udziałów i przyjęciu 350 listów mamy 7 ludzkich wiadomości od tych samych pięciu uczestników i 3 automaty. W R3 „5 z 200 = 2,5%” prowadzi do tych pięciu osób. K8 wyjaśnia, dlaczego i kiedy wyjdzie każdy następny krok. Nie zakładamy, że pozostałe 195 osób dostanie list jutro.

**02. Tydzień bez kampanii.** Adam zakłada firmę bez ludzi. Ewa zapisuje rozmowę telefoniczną z centralą i zadanie. Po powrocie dodaje biuro@ jako kontakt ogólny bez fikcyjnej osoby. Tylko Ewa ma skrzynkę. Usługa publiczna nie jest skonfigurowana.

- **02a · bez sprzedaży.** Ewa wysyła zwykły tekst z kontrolą za trzy dni. Odpowiedź przed terminem wygasza kontrolę. Ewa kończy niezależne zadanie. Brak śledzenia i dopisanej rezygnacji, zero szans i kampanii.
- **02b · ze sprzedażą.** Z tego samego punktu Ewa jawnie zakłada szansę dla firmy, planuje spotkanie, osobno wysyła zaproszenie, sprawdza odpowiedź, zapisuje wynik i zamyka tę szansę. Adam po powrocie widzi wynik w CRM, ale nie czyta poczty.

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
|11 P1 P2|Dwie osoby odpowiadają jednocześnie, inna skrzynka traci połączenie|Druga próba zatrzymana; widać trwającą wysyłkę, następnie pierwszą odpowiedź. Błąd dotyczy tylko uszkodzonej skrzynki|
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
|29 P3 C2 · Historia|Adam rejestruje list spoza systemu, zamyka po zapisie.|Ewa z dostępem widzi jeden wpis; po synchronizacji potwierdza dopasowanie, żadnej nowej wysyłki.|
|30 C3 K7 · Zmiana pracodawcy|Adam przygotowuje list dla Portu. Marta przechodzi do innej firmy przed startem.|Ewa widzi zatrzymaną pozycję i różnicę w danych; stare dokumenty nie trafiają do nowej firmy.|
|31 C8 C9 U6 · Stary link|Adam scala rekordy, przychodzi rezygnacja z wcześniejszego listu.|Ewa nie wznowi serii innym osobistym adresem. Powtórzyć dla wspólnego biuro@ bez blokowania niezwiązanej osoby.|
|32 U1 K6 · Odbiór|Adam ustawia Reply-To na innym koncie, które przestaje odbierać przed krokiem 2.|Ewa widzi zaległość, przywraca synchronizację. Odpowiedź zatrzymuje właściwy krok przed wznowieniem.|
|33 P2 K9 · Równoległe szkice|Adam wysyła i traci połączenie. Ewa ma otwarty szkic odpowiedzi.|Ewa widzi próbę w toku lub wynik nieznany. Adam odzyskuje jej identyfikator; bez drugiego wysłania.|
|34 K2 K7 · Zmiana wersji|Adam zatwierdza i uruchamia wersję 2 dla 200, tworzy szkic partii dla kolejnych 20, zamyka okno.|Ewa widzi rozdzielone wersje i liczby. Żaden z 20 nie startuje bez decyzji; krok 1 nie powtarza się starym osobom.|
|35 U4 C6 · Cofnięcie delegacji|Adam planuje wysyłkę i eksport. Ewa odbiera mu prawa przed wykonaniem.|Adam nie pobiera pliku i nie uruchamia zlecenia. Ewa po przejęciu widzi powód pauzy. Powtórzyć po przygotowaniu eksportu.|
|36 R1 R2 · Późna klasyfikacja|Adam tworzy zadanie zanim oznaczy odpowiedź jako zainteresowanie.|Ewa widzi propozycję powiązania, po ponowieniu nadal jedno zadanie.|
|37 P2 S3 · Powrót do sprawy|Adam odkłada kontrolę do wtorku, Ewa ustawia niezależny telefon na piątek.|Po poniedziałkowej odpowiedzi wtorkowa kontrola wygasa, piątkowy telefon pozostaje.|
|38 K6 K8 · Wspólne limity|Adam planuje kampanię A, Ewa B z tej samej skrzynki.|Obie strony widzą to samo obciążenie i dostępne miejsca z przykładu K6. Po zmianie doby przeliczenie w jawnej strefie.|
|39 P1 U1 · Pierwszy odbiór|Adam podłącza skrzynkę z rokiem historii. Po przerwaniu importuje dalszą część.|Ewa widzi liczbę bieżących spraw bez lawiny historycznych zadań; może otworzyć wybrany stary wątek.|
|40 R3 U4 · Raport|Adam odbiera pięć odpowiedzi po przyjęciu listów dla 80 z 200 uczestników i zapisuje filtr.|Ewa porównuje wynik przy tym samym zakresie, potem przy węższym prawie. Przed zawężeniem 5/80 = 6,25%; po ograniczeniu do 20 udziałów z jedną odpowiedzią 1/20 = 5%. Licznik i lista odpowiadają sobie, bez ujawniania pozostałych adresów.|

## Próby F0.2 — ergonomia i rodzaje kampanii

|Nr i miejsce|Co robimy|Po czym poznamy wynik|
|---|---|---|
|41 K3 · Ochrona klienta|Dodaj klienta i Martę z otwartą szansą do kampanii pozyskującej.|Klient pominięty, Marta czeka na decyzję. Nowa rozmowa po akceptacji zatrzymuje jej pozycję. Wyjątek nie uchyla C8.|
|42 K3 K7 · Kontakt równoległy|Uruchom dwie serie z różnych skrzynek dla jednej osoby w oknie 14 dni.|Jedna rezerwacja, druga czeka. Po przyjęciu pierwszej druga wymaga decyzji także przy innym osobistym adresie.|
|43 P2 S3 · Delegowanie|Zleć telefon, odłóż wątek, odbierz nowy list i dopiero wtedy zakończ telefon.|Ewa nie widzi prywatnej poczty. Adam otrzymuje wynik raz, nowa prośba nadal do odpowiedzi. Powtórz z anulowaniem zadania.|
|44 P3 A2 · Brak odpowiedzi|Zaplanuj list i kontrolę po 3 dniach. Sprawdź automat, odpowiedź człowieka i brak odpowiedzi.|Czas od przyjęcia. Automat nie kasuje kontroli, człowiek ją kończy, bez odpowiedzi jeden alert po restarcie i zero dodatkowych listów.|
|45 K4 K10 · Personalizacja|Przetestuj Martę, centralę i brak wymaganego pola w DE w kroku 2B.|Potwierdzona forma, neutralne powitanie i zatrzymanie wadliwego wariantu. Brak surowych znaczników w temacie i treści.|
|46 K6 U1 · Rezerwa|Ustaw 50/10. Dwie kampanie zajmują łącznie 40 miejsc. Wyślij odpowiedź ręczną.|Kampanie nie biorą 41. miejsca, po odpowiedzi pozostaje 9. Przy 12 ręcznych przed startem kampanie mają najwyżej 38.|
|47 P2 · Szybkie działania|Na stronie 3 wybierz Materiały, przygotuj odpowiedź, przerwij przed wysyłką i wróć.|Jeden szkic, zero wysyłek. Po decyzji następny wątek zachowuje filtr. Powtórz dla pozostałych pięciu akcji i sprawdź skutki P2.|
|48 C4 · Aktywność firmy|Zapisz rozmowę z centralą i zadanie bez e-maila ani osoby.|Jeden wpis przy firmie, jedno zadanie, zero fikcyjnych osób. Dodanie adresu nie powiela zdarzeń.|
|49 S2 R3 · Źródło sprzedaży|Podepnij dwie kampanie do szansy 12 000 EUR, wyślij ofertę ponownie i oznacz wygraną.|Jedna oferta i jedna wygrana przy źródle głównym. Druga kampania wspierająca bez kwoty. Po korekcie suma bez zmian.|
|50 C6 · Cofnięcie importu|Po imporcie popraw telefon, dopisz rozmowę i blokadę, cofnij partię dwukrotnie.|Podgląd konfliktów, wycofane wyłącznie bezpieczne zmiany. Telefon, rozmowa i blokada zachowane.|
|51 C6 K3 · Wklejenie i schemat|Wklej tabelę, zapisz schemat, zmień kolejność i usuń nagłówek. Wznów import do kampanii.|Brakujące mapowanie wymaga decyzji. Po korekcie jedna partia w szkicu, zero prób wysyłki.|
|52 S4 P3 · Zaproszenia|Zapisz spotkanie, pobierz ICS, zaproś dwie osoby. Odbierz zgodę i odmowę, przesuń i odwołaj.|Zapis i pobranie nie wysyłają. Dwa niezależne wyniki, aktualizacje tego samego spotkania. Stara zgoda nie cofa anulowania.|
|53 P4 K4 · Materiały|Dołącz PDF v1, opublikuj v2, następnie wycofaj v1.|Brak cichej podmiany. Niewysłane użycia zatrzymane do kontroli, kopia wysłana zachowana. Osoba bez praw nie pobiera pliku.|
|54 A2 U1 · Stan dnia|Odłącz odbiór jednej skrzynki i porównaj dwa konta o różnym dostępie.|Widoczny czas ostatniego sukcesu i dostępne liczby. Kliknięcie prowadzi do właściwej listy, powrót zachowuje zaznaczenie.|
|55 K6 K8 · Strefy|Ustaw okno odbiorcy, dwuznaczną godzinę zmiany czasu oraz kontakt bez strefy.|Jeden termin UTC i oba czasy lokalne, brak podwójnej próby. Brak strefy wymaga decyzji.|
|56 K6 · Dni wolne|Wyłącz poniedziałek tylko w jednym regionie i powtórz dla brakującego roku.|Tylko ten region przesunięty na kolejne otwarte okno. Nieznany rok oznaczony do sprawdzenia.|
|57 P2 U4 · Własne zestawy|Zapisz zestaw szansa i telefon. Odbierz prawo tworzenia szans przed użyciem.|Podgląd wskazuje niedostępną akcję. Nie powstaje szansa, działanie częściowe wymaga decyzji. Powtórka nie dubluje telefonu.|
|58 S4 R4 · Kalendarze zewnętrzne|Dla Google i Microsoft odczytaj zajętość, dwukrotnie wyeksportuj spotkanie, cofnij dostęp.|Jeden wpis bez dodatkowych zaproszeń. Prywatne tytuły niewidoczne. Po odłączeniu lokalne spotkanie pozostaje, dalsza wymiana zablokowana.|
|59 K1 K5 C8 · Cztery rodzaje kampanii|Użyj tego samego odbiorcy bez zapisu, z potwierdzoną dopuszczalnością kontaktu. Porównaj oryginały listów i kolejkę.|Korespondencja działa bez usługi publicznej, cold mailing to text/plain bez HTML i śledzenia, marketing nie zapisuje na listę, newsletter czeka na aktywny zapis. Powtórz warianty poniżej.|

**Warianty obowiązkowe próby 59.** Każdy zacznij z czystego stanu. Sprawdź także zapis w CRM, surową wiadomość odbiornika testowego i liczbę prób po wznowieniu.

- Wyślij uzgodniony dokument do dwóch firm z wyłączoną usługą publiczną. Dwa osobne listy bez wzajemnego ujawnienia adresów, linku rezygnacji i śledzenia. Pozostałe trzy rodzaje wstrzymane przy niedostępnej wymaganej kontroli.
- Cold mailing PL/DE: sprawdź zwykły podpis, tekstową rezygnację i bezpośrednie URL, zero zapisów na newsletter. Odpowiedz STOP przed krokiem 2, potwierdź sprzeciw. Nie ma kroku 2 ani obejścia przez ręczny marketing, ponowny import lub zmianę skrzynki.
- Brak wymaganej podstawy kontaktu: nie wychodzi nawet pierwszy list marketingowy. Zmiana tekstu na HTML nie odblokowuje. Zakaz całej wysyłki zatrzymuje wszystkie cztery rodzaje.
- Zapisz odbiorcę na listę A, pozostaw bez zapisu na B. A przechodzi kontrolę, B nie. Wycofaj zapis A po zatwierdzeniu przed startem: zero prób. Oddzielnie sprawdź zwykłą odpowiedź bez wypisu.
