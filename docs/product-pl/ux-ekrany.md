# MailLido · inwentaryzacja ekranów i stanów

02.01.2027 · [Roadmapa](../roadmap.md) · [Arkusz do filtrowania](ux-ekrany.csv) · [Galeria F1](f1/galeria.md) · [Pomiary](f2-pomiary.md) · [Próby](f2-proby.md) · [Powroty](f2-powroty.md)

**67 pozycji, 13 etapów UX, 59 scenariuszy.** Każdy numer ma jeden etap odpowiedzialny za odbiór. 66 i 67 to przekrojowe warianty, 27 to także stan wysyłki. Liczba pozycji galerii nie określa liczby stron CRM. Wyszukaj numer dwucyfrowy albo wybierz etap. CSV zawiera osobne kolumny dla obu motywów, ruchu, szerokości, trasy i pomiaru.

**[Pilot UX4](dzisiaj/ux4/README.md)** obejmuje 04, 58 i 65. Scenariusz odbioru na trwałych danych pozostaje otwarty. Najpierw otworzyć pustą organizację, pominąć pierwsze kroki i wrócić do nich. Potem na danych przykładowych otworzyć wiadomość Marty, rozpocząć odpowiedź, sprawdzić powiadomienie i wrócić do szkicu. Sam odczyt nie zamyka sprawy. Po zmianie motywu zachować zaznaczenie i kursor.

## Zakres etapów

Podział służy planowaniu odbioru. UX1–UX3 zachowują dotychczasowe prace nad Kontaktami. Przypisanie pozostałych funkcji CRM do tych etapów rozszerza listę kontroli. UX12a–e to części jednego etapu. UX13 sprawdza ponownie wszystkie grupy. Kolejność wdrażania funkcji nadal określają F2–F8.

|Etap|Zakres|Numery F1|Liczba|
|---|---|---|---:|
|[UX1](#ux1)|Listy kontaktów i firm|05, 06|2|
|[UX2](#ux2)|Karty i historia|02, 07|2|
|[UX3](#ux3)|Operacje na bazie CRM|08, 09, 10, 11, 12, 13|6|
|[UX4](#ux4)|Dzisiaj i pierwsze kroki|04, 58, 65|3|
|[UX5](#ux5)|Poczta i rozmowy|01, 16, 17|3|
|[UX6](#ux6)|Edytor, pliki i szablony|14, 15, 28|3|
|[UX7](#ux7)|Kampanie i kolejka|03, 18, 20, 26, 27|5|
|[UX8](#ux8)|Kreator kampanii|19, 21, 22, 23, 24, 25|6|
|[UX9](#ux9)|Sprzedaż|29, 30, 31|3|
|[UX10](#ux10)|Plan i terminy|32, 33, 34|3|
|[UX11](#ux11)|Automatyzacje i raporty|35, 36, 37, 38, 39|5|
|[UX12a](#ux12a)|Integracje i API|40, 41, 42|3|
|[UX12b](#ux12b)|Skrzynki i domeny|43, 44, 45, 46, 47|5|
|[UX12c](#ux12c)|Zespół i audyt|48, 49, 50|3|
|[UX12d](#ux12d)|Usługi i utrzymanie|51, 52, 53, 54, 55, 56, 57|7|
|[UX12e](#ux12e)|Konto i dostęp|59, 60, 61, 62, 63, 64|6|
|[UX13](#ux13)|Odbiór przekrojowy|66, 67|2|

## Jak czytać wyniki

- **Wdrożenie.** Wszystkie wiersze mają udokumentowany prototyp [F2](f2.md). „F2” wyznacza potwierdzony poziom w tym zestawieniu. Dla pozostałych funkcji pilota konieczny jest osobny odbiór w CRM na trwałych danych. [F3](f3.md) potwierdza część zachowań serwera, w tym niezależność kont. Katalog v2 pozostaje testowy.
- **04** ma [jasną](dzisiaj/dzisiaj-jasny.png) i [ciemną](dzisiaj/dzisiaj-ciemny.png) makietę A+C. Wariant działa w pilocie. Granicę panelu przyjąć z ciemnej wersji, skorygować przesunięcie około 22 px. Pasek formatowania schować przy zwykłym tekście. Szczegóły w [opisie edytora](dzisiaj/README.md).
- **05** ma [jasny](makieta-jasna.png) i [ciemny](makieta-ciemna.png) wzorzec oraz działający pilot. [Pomiar Kontaktów](motywy.md) przy progu RGB 40 wykazał odpowiednio 7,28% i 8,60% różniących się pikseli. Próby objęły dziewięć rozmiarów i ograniczenie ruchu. **59** ma potwierdzony mechanizm preferencji konta. Nie oznacza to odbioru całego profilu.
- **58 i 65** mają [wzorce i zrzuty](dzisiaj/ux4/README.md) w obu motywach. Oba panele otwierają się nad 04.
- **01, 16 i 17** mają [makiety i zrzuty UX5](ux5/README.md) w obu motywach. Pilot łączy listę i podgląd od 900 px. Na telefonie widoki zmieniają się w bieżącej karcie.
- **14, 15 i 28** mają [wzorce i zrzuty UX6](ux6/README.md) w obu motywach. Pilot łączy prywatne szkice z bibliotekami materiałów i szablonów.
- **03, 18, 20, 26 i 27** mają [makiety i zrzuty UX7](ux7/README.md) w obu motywach. Odbiór wizualny pozostaje otwarty.
- **19 i 21–25** mają [makiety i zrzuty UX8](ux8/README.md) w obu motywach. Odbiór wizualny pozostaje otwarty.
- **29, 30 i 31** mają [makiety i zrzuty UX9](ux9/README.md) w obu motywach. Odbiór wizualny pozostaje otwarty.
- **32, 33 i 34** mają [makiety i zrzuty UX10](ux10/README.md) w obu motywach. Odbiór wizualny pozostaje otwarty.
- **35–39** mają [makiety i zrzuty UX11](ux11/README.md) w obu motywach. Odbiór wizualny pozostaje otwarty.
- **40–42** mają [makiety i zrzuty UX12a](ux12a/README.md) w obu motywach. Odbiór wizualny pozostaje otwarty.
- **43–47** mają [makiety i zrzuty UX12b](ux12b/README.md) w obu motywach. Odbiór wizualny pozostaje otwarty.
- **48–50** mają [makiety i zrzuty UX12c](ux12c/README.md) w obu motywach. Odbiór wizualny pozostaje otwarty.
- **51–57** mają [makiety i zrzuty UX12d](ux12d/README.md) w obu motywach. Odbiór wizualny pozostaje otwarty.
- **59–64** mają [makiety i zrzuty UX12e](ux12e/README.md) w obu motywach. Odbiór wizualny pozostaje otwarty.
- **Pozostałych 11 ekranów** ma referencje F1. W przejrzanej dokumentacji nie potwierdzono dla nich oddzielnych par nowych makiet. W tym 67 pokazuje ciemną agendę. Dla powtarzalnego układu można wskazać zaakceptowany komponent w obu kolorach i dołączyć dwa zrzuty konkretnego stanu. Osobną makietę przygotować przy zmianie układu, sposobu pracy lub istotnej decyzji.
- **Zgodność 1:1 otwarta dla 67 pozycji.** Kolumna „F2” podaje udział pikseli z różnicą ponad 32 w dowolnym kanale RGBA w historycznym porównaniu [2dadbbb](https://github.com/Lipskus/MailLido/actions/runs/53285786183) z F1. Identycznych par było 0/67. To nie jest miara ukończenia. Pomiar 01, 03, 04, 05, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64 i 65 dotyczy starych wzorców. Nie porównywać go bezpośrednio z progiem 40 ani nie przenosić na nowe motywy. Obowiązują [korekty F1](f1/przeglad.md) i [specyfikacja](README.md).
- **Próby** to numery [scenariuszy](scenariusze.md) z jawnym sprawdzeniem adresu F2. Przypadek 02 wymaga obu gałęzi. Wykonanie próby nie potwierdza wszystkich stanów w wierszu. Poniższe przejścia, wyjątki i profile są zakresem kontroli. Późniejsze próby UX4 opisano osobno.

## Motywy, ruch i szerokości

Każdy wiersz obejmuje jasny i ciemny wygląd, również menu, dialogi i fokus. Dla zalogowanego sprawdzić zapis na koncie, drugie urządzenie, błąd zapisu i izolację po wylogowaniu. „Systemowy” śledzi zmiany urządzenia. Dla widoków przed logowaniem i publicznych sprawdzić oba ustawienia systemu bez odczytu cudzego profilu.

**Plan prób UX13** dla każdego numeru obejmuje 320, 390, 768, 1024, 1440 i 1920 px, 200% powiększenia, klawiaturę, dotyk, długie tłumaczenia i oba tryby gęstości tam, gdzie występują. Przy 1440 × 900 cel dla zwykłej zwartej listy to 15 pełnych wierszy. Sprawdzić również natywny rozmiar referencji. [Poprzednie próby F2](f2-pomiary.md) obejmowały m.in. 390 i 1440 px oraz powiększenie. Brakuje pełnej powtórki nowego zestawu w obu motywach.

Profil przypisany w kolumnie „Układ” określa główne przejście. Dodatkowe komponenty dziedziczą odpowiednie reguły. Ruch nie blokuje działania. Przy `prefers-reduced-motion: reduce` przejść od razu do stanu końcowego, zachować komunikat tekstowy, fokus i pozycję.

|Układ|Ruch do sprawdzenia|Telefon i duże powiększenie|Tablet i szeroki ekran|
|---|---|---|---|
|L · lista|Podświetlenie wyboru, rozwinięcie filtrów|Kluczowe pola i menu wiersza, reszta w szczegółach|Przywróć kolumny, zachowaj sortowanie|
|P · panel|Otwarcie szczegółów i powrót do źródła|Lista → pełne szczegóły → akcja → Wstecz|Panel obok listy, gdy jest miejsce|
|E · edytor|Rozwinięcie szkicu i paska narzędzi|Klawiatura nie zasłania kursora ani wysłania|Podgląd obok treści, stabilna szerokość|
|K · kroki|Zmiana kroku i fokus nagłówka|Numer kroku, jedno zadanie na ekranie|Widoczny postęp i podsumowanie|
|T · proces|Aktualizacja postępu po potwierdzeniu|Stan, czas i następna czynność nad logiem|Historia i szczegóły obok przebiegu|
|D · decyzja|Otwarcie porównania lub potwierdzenia|Warianty pionowo z nazwą i skutkiem|Warianty obok siebie, wspólny kontekst|
|F · formularz|Rozwijanie pól zależnych i walidacja|Jedna kolumna, błąd przy polu|Grupy danych i opis skutków|
|B · plan lub tablica|Zmiana daty lub etapu bez utraty wyboru|Agenda lub lista, alternatywa dla przeciągania|Siatka, kolumny i legenda|
|R · raport|Aktualizacja danych bez animowanego odliczania|Podsumowanie i dostępna tabela danych|Wykres, filtry i składowe|

## Stany wspólne poza numeracją galerii

Etap w tabeli odpowiada za wzorzec. Każdy ekran z daną funkcją przejmuje jego próby w obu motywach. Dla stanów niedostępnych zapisać powód wyłączenia.

|ID i etap|Zakres|Stany oraz oczekiwany powrót|
|---|---|---|
|W01 · UX1|Listy i wyniki|Ładowanie, pusta baza z pierwszą akcją, pusty filtr z resetem, częściowe dane, błąd z ponowieniem. Nie pokazuj zera podczas awarii.|
|W02 · UX1|Widoki list|Sortowanie, paginacja, ukryte kolumny, gęstość, zapis, kopia, przypięcie, udostępnienie i usunięcie widoku. Wstecz odtwarza miejsce.|
|W03 · UX2|Karty i dialogi|Wiersz otwiera podgląd, nazwa pełną kartę, checkbox tylko zaznacza. Poprzedni, następny, odnośnik do zakładki, Esc i powrót do źródła.|
|W04 · UX2|Edycja|Niezmienione, zmieniono, zapisywanie, zapisano z czasem, walidacja, błąd, wyjście ze szkicem, odrzucenie z potwierdzeniem, konflikt wersji.|
|W05 · UX3|Akcje zbiorcze|Strona lub cały filtr, wyjątki, zmiana filtra, liczba i skutek, potwierdzenie, anulowanie, przerwanie między porcjami, wynik częściowy, ponowienie błędów.|
|W06 · UX4|Nawigacja po zalogowaniu|Menu pełne i zwinięte, Więcej, przypięte skróty, konto, + Nowe z kontekstem. Anulowanie nie tworzy rekordu.|
|W07 · UX4|Szukaj i dzwonek|Historia i jej czyszczenie, brak trafień, podobne wyniki, odczyt jednego lub wszystkich, usunięcie wpisu, ustawienia kanałów i zestawienia.|
|W08 · UX4|Prace w tle|Oczekiwanie, autor, postęp, błąd, przerwa, wznowienie od zapisu i wynik. Usunięcie alertu nie usuwa pracy.|
|W09 · UX5|Rozmowy|Przeczytane, nieprzeczytane, gwiazdka, etykieta, folder, przypisanie, przekazanie, odłożenie, zamknięcie i powrót bez zmiany praw.|
|W10 · UX6|Szkice i pliki|Odpowiedz, wszystkim, przekaż, wybór nadawcy, odbiorców i podpisu, zmiana języka, dodawanie, postęp, anulowanie i błąd załącznika.|
|W11 · UX7|Operacje zewnętrzne|W kolejce, zatrzymane, przyjęte, odrzucone, nieznane. Po przerwaniu sprawdź identyfikator i dowód dostawcy przed ponowieniem.|
|W12 · UX8|Wersje i testy|Szkic, kontrola, test konkretnej wersji, oczekuje na zgodę, zatwierdzenie, zmiana po akceptacji. Wznowienie wymaga aktualnych podstaw.|
|W13 · UX9|Szanse|Zmiana etapu myszą albo klawiaturą, anulowanie, brak następnego kroku, zamknięcie, ponowne przeliczenie walut.|
|W14 · UX10|Zadania i daty|Zaległe, dzisiaj, zaplanowane, odłożone, zakończone. Zmiana strefy, niejednoznaczna godzina, kolizja, zmiana terminu i odwołanie.|
|W15 · UX11|Raporty i reguły|Zero, brak pomiaru, niepełny okres, dane nieaktualne, brak dostępu. Rozdziel symulację, zatwierdzenie i wykonanie.|
|W16 · UX12a|Połączenia|Konfiguracja, test, połączono, odmowa dostawcy, utrata autoryzacji, ponowne połączenie i odłączenie.|
|W17 · UX12b|Skrzynki|Brak konta, tylko wysyłka lub odbiór, historia w trakcie, synchronizacja opóźniona, limit i rezerwa.|
|W18 · UX12c|Wszystkie chronione obiekty|Odczyt, odmowa, cofnięcie roli w drugiej sesji, usunięty obiekt, nieaktualny link. Ukryj niedozwolone dane oraz liczniki.|
|W19 · UX12d|Sieć i zapis|Offline, ostatnia synchronizacja, brak miejsca na szkic, przerwany zapis, wynik nieznany, powrót sieci. Najpierw odczytaj wynik, unikaj podwójnego zapisu.|
|W20 · UX12e|Konto i sesja|Zmiana hasła, sesja wygasła, ponowne logowanie, konto bez roli, wylogowanie urządzeń, wymiana kodów odzyskiwania. Nie odtwarzaj sekretów.|
|W21 · UX13|Każda kontrolka|Spoczynek, najechanie, fokus klawiatury, wciśnięcie, wybór, wyłączenie z powodem, przetwarzanie, błąd i sukces. Etykieta niezależna od koloru.|
|W22 · UX13|Każdy ekran|Zmiana motywu, ograniczenie ruchu, powiększenie, obrót, klawiatura ekranowa i powrót po odświeżeniu. Potwierdź dostępność akcji bez najechania.|

## UX1

**Listy kontaktów i firm** · [Wróć do etapów](#zakres-etapów)

|F1 i wymaganie|Stan wejścia|Wariant lub akcja|Wyjątek lub powrót|Układ|Próby|F2|
|---|---|---|---|---|---|---:|
|05 [Kontakty i edycja osoby](f1/05-kontakty-i-edycja-osoby.png) · [C1 C3](crm.md)|Wyszukiwanie, filtry, sortowanie, kolumny, zapisane widoki|Dodanie i edycja, zaznaczenie strony|Konflikt edycji → porównaj pola i zachowaj szkic|L|06, 08, 30, 50|16,06%|
|06 [Firmy](f1/06-firmy.png) · [C4](crm.md)|Osoby i firmy, filtr liczby osób|Nowa firma tylko z nazwą|Podobna firma → pokaż kandydatów przed zapisem|L|02|16,31%|

## UX2

**Karty i historia** · [Wróć do etapów](#zakres-etapów)

|F1 i wymaganie|Stan wejścia|Wariant lub akcja|Wyjątek lub powrót|Układ|Próby|F2|
|---|---|---|---|---|---|---:|
|02 [Karta klienta](f1/02-karta-klienta.png) · [C2](crm.md)|Karta → historia → telefon|Szkic rozmowy, wykonawca i termin|Zmiana opiekuna → sprawdź wpis po powrocie z planu|P|29|14,74%|
|07 [Karta firmy](f1/07-karta-firmy.png) · [C4](crm.md)|Profil firmy i historia zatrudnienia|Adres ogólny, adres pocztowy, pliki|Brak dostępu do pliku → wróć do firmy|P|02, 48|13,78%|

## UX3

**Operacje na bazie CRM** · [Wróć do etapów](#zakres-etapów)

|F1 i wymaganie|Stan wejścia|Wariant lub akcja|Wyjątek lub powrót|Układ|Próby|F2|
|---|---|---|---|---|---|---:|
|08 [Grupy, segmenty i tagi](f1/08-grupy-segmenty-i-tagi.png) · [C5](crm.md)|Grupa stała i segment dynamiczny|Tagi, język niezależny od kraju|Zmiana kryteriów → przelicz skład przed potwierdzeniem|L|08|14,70%|
|09 [Import i mapowanie](f1/09-import-i-mapowanie.png) · [C6](crm.md)|Wybór pliku i podgląd wierszy|Mapowanie, osobno kraj i język|Nierozpoznana kolumna → popraw mapę bez utraty pozostałych|K|01, 07, 51|13,66%|
|10 [Kontrola importu i eksport](f1/10-kontrola-importu-i-eksport.png) · [C6](crm.md)|Weryfikacja, wykluczenia, duplikaty|Zatwierdzenie partii, historia i eksport|Częściowy import → pokaż faktyczne zapisy i błędy|T|01, 07, 35, 50|12,64%|
|11 [Pola własne](f1/11-pola-wlasne.png) · [C7](crm.md)|Obiekt, typ i walidacja pola|Zmiana etykiety, podgląd wartości|Pole w użyciu → zachowaj stały klucz|F|51|10,42%|
|12 [Blokady i archiwum](f1/12-blokady-i-archiwum.png) · [C8](crm.md)|Blokada adresu, osoby lub zakresu|Archiwizacja, przywrócenie, filtrowany CSV|Przywrócenie rekordu nie usuwa sprzeciwu|L|09, 10, 16, 25, 30, 31, 50|11,76%|
|13 [Scalanie duplikatów](f1/13-scalanie-duplikatow.png) · [C9](crm.md)|Dwa profile i źródła|Wybór wartości i podgląd skutków|Sprzeczne zgody → zachowaj ograniczenia i oba adresy|D|09, 31|16,90%|

## UX4

**Dzisiaj i pierwsze kroki** · [Wróć do etapów](#zakres-etapów)

|F1 i wymaganie|Stan wejścia|Wariant lub akcja|Wyjątek lub powrót|Układ|Próby|F2|
|---|---|---|---|---|---|---:|
|04 [Dzisiaj](f1/04-dzisiaj.png) · [A2](praca.md)|Moje, Nieprzypisane z licznikiem, Zespół|Odpowiedz, przekaż, odłóż, zamknij osobno|Nieaktualny odbiór → pokaż czas, po zmianie sprawy odtwórz szkic|P|04|15,41%|
|58 [Wyszukiwanie i powiadomienia](f1/58-wyszukiwanie-i-powiadomienia.png) · [A3](praca.md)|Szukaj, dzwonek i prace w tle|Wynik, odczyt powiadomienia i przejście do sprawy|Utrata praw → usuń wynik i skoryguj licznik|P|05|14,73%|
|65 [Pierwszy dzień](f1/65-pierwszy-dzien.png) · [A1 A2](praca.md)|Pusta organizacja lub oddzielne demo|Kontakt, skrzynka, testy, zespół, pominięcie|Brak skrzynki → pozwól wrócić do CRM|K|03, 08|7,14%|

## UX5

**Poczta i rozmowy** · [Pilot i pomiary UX5](ux5/README.md) · [Wróć do etapów](#zakres-etapów)

|F1 i wymaganie|Stan wejścia|Wariant lub akcja|Wyjątek lub powrót|Układ|Próby|F2|
|---|---|---|---|---|---|---:|
|01 [Poczta](f1/01-poczta.png) · [P1 P2](poczta.md)|Folder i filtr skrzynki|Wątek → odpowiedź tekstowa, szkic prywatny|Cofnięto dostęp do skrzynki → zamknij podgląd, zachowaj dozwolony filtr|P|11, 12, 13, 18, 27, 33, 36, 37, 41, 43, 44, 47, 57|13,45%|
|16 [Kosz i archiwum](f1/16-kosz-i-archiwum.png) · [P5](poczta.md)|Kosz, archiwum, okres 7 lub 30 dni|Przywróć wybrane wiadomości|Utrata praw → pokaż wynik częściowy i pozostałe pozycje|L|13|15,74%|
|17 [Do powiązania](f1/17-do-powiazania.png) · [P1 P2](poczta.md)|Rozmowa bez powiązania|Wybór osoby, firmy lub sprawy|Odpowiedź człowieka → zatrzymaj sekwencję, bez automatycznego wznowienia|D|10, 42, 50|15,40%|

## UX6

**Edytor, pliki i szablony** · [Pilot i pomiary UX6](ux6/README.md) · [Wróć do etapów](#zakres-etapów)

|F1 i wymaganie|Stan wejścia|Wariant lub akcja|Wyjątek lub powrót|Układ|Próby|F2|
|---|---|---|---|---|---|---:|
|14 [Nowa wiadomość](f1/14-nowa-wiadomosc.png) · [P3](poczta.md)|Nowy szkic, DW i UDW, załącznik|Szablon, tekst zwykły, przypomnienie|Nieznany wynik → sprawdź 27 przed ponowieniem|E|02, 06, 37, 44, 53|12,86%|
|15 [Materiały](f1/15-materialy.png) · [P4](poczta.md)|Folder, wersje, podgląd|Dodaj załącznik lub udostępnij|Kwarantanna → zablokuj pobieranie, wyjaśnij różnicę między kopią a dostępem|L|47, 53|15,28%|
|28 [Szablony](f1/28-szablony.png) · [K10](kampanie.md)|Biblioteka, język i wersja|Podgląd i wstawienie do szkicu|Brak wersji językowej → zachowaj dotychczasową treść|E|14|12,77%|

## UX7

**Kampanie i kolejka** · [Pilot i pomiary UX7](ux7/README.md) · [Wróć do etapów](#zakres-etapów)

|F1 i wymaganie|Stan wejścia|Wariant lub akcja|Wyjątek lub powrót|Układ|Próby|F2|
|---|---|---|---|---|---|---:|
|03 [Kampania](f1/03-kampania.png) · [K2 K3](kampanie.md)|Odbiorcy aktywnej wersji|Historia partii i wybór grupowy|Wykluczenie przed startem → przelicz rozpoczęte wysyłki|L|05, 17|14,28%|
|18 [Kampanie](f1/18-kampanie.png) · [K1](kampanie.md)|Lista aktywnych, szkiców i wstrzymanych|Filtr prowadzącego, następna partia|Brak aktualnego odbioru → przyczyna pauzy i przejście do 45|L|01|15,12%|
|20 [Porty — przegląd](f1/20-porty-przeglad.png) · [K2](kampanie.md)|Postęp, wyjątki i odpowiedzi|Aktywna wersja i nowa partia +20|Szkic 0/20 → sprawdź osobno od 80/200|P|01|15,09%|
|26 [Kolejka wysyłek](f1/26-kolejka-wysylek.png) · [K8](kampanie.md)|Plan, pierwsza i ostatnia godzina|Przyjęte, oczekujące, wstrzymane|Limit wyczerpany → pokaż przyczynę i termin przeliczenia|T|34, 42|17,69%|
|27 [Nieznany wynik wysyłki](f1/27-nieznany-wynik-wysylki.png) · [K9](kampanie.md)|Zerwanie przed wynikiem dostawcy|Dowody przekazania i decyzja K9|Brak dowodu → pozostaw nierozliczone, bez automatycznej powtórki|D|18, 33|16,29%|

## UX8

**Kreator kampanii** · [Pilot i pomiary UX8](ux8/README.md) · [Wróć do etapów](#zakres-etapów)

|F1 i wymaganie|Stan wejścia|Wariant lub akcja|Wyjątek lub powrót|Układ|Próby|F2|
|---|---|---|---|---|---|---:|
|19 [Nowa kampania](f1/19-nowa-kampania.png) · [K1 K5](kampanie.md)|Korespondencja, cold mailing, marketing, newsletter|Nazwa i prowadzący, zapis szkicu|Powtórzona nazwa → popraw bez resetu rodzaju|K|59|11,13%|
|21 [Kwalifikacja odbiorców](f1/21-kwalifikacja-odbiorcow.png) · [K3](kampanie.md)|Kwalifikacja i powody wykluczeń|Wyjątek dla otwartej szansy z uzasadnieniem|Nowa blokada → powtórz kontrolę przed zatwierdzeniem|L|01, 41|15,45%|
|22 [Treść i kroki](f1/22-tresc-i-kroki.png) · [K4](kampanie.md)|Kroki i warianty językowe|Podgląd osoby i centrali, wersja tekstowa|Brak wartości zmiennej → pokaż konkretny krok do poprawy|E|14, 15, 45|11,47%|
|23 [Zasady kontaktu](f1/23-zasady-kontaktu.png) · [K5](kampanie.md)|Rodzaj i podstawa kontaktu|Podgląd STOP, rezygnacji i wyjątków|Sprzeciw → zatrzymaj kolejny krok zgodnie z zakresem|D|41|14,49%|
|24 [Nadawcy i czas](f1/24-nadawcy-i-czas.png) · [K6](kampanie.md)|Nadawcy, rezerwa i limity|Okna wysyłki, strefy i prognoza|Brak strefy → wybór zastępczej lub pauza|K|17, 38, 46, 55, 56|13,08%|
|25 [Kontrola i start](f1/25-kontrola-i-start.png) · [K7](kampanie.md)|Kontrola wersji, języka i partii|Test, zatwierdzenie, osobny start|Zmiana treści → wskaż nieaktualną kontrolę|K|01, 32, 34, 35|13,21%|

## UX9

**Sprzedaż** · [Galeria i zakres pilota UX9](ux9/README.md) · [Wróć do etapów](#zakres-etapów)

|F1 i wymaganie|Stan wejścia|Wariant lub akcja|Wyjątek lub powrót|Układ|Próby|F2|
|---|---|---|---|---|---|---:|
|29 [Sprzedaż](f1/29-sprzedaz.png) · [S1](sprzedaz.md)|Etapy i sumy według walut|Przenieś kartę lub wybierz etap z menu|Zmiana etapu przez inną osobę → odśwież sumy|B|19|16,88%|
|30 [Szanse — lista i etapy](f1/30-szanse-lista-i-etapy.png) · [S1](sprzedaz.md)|Lista i filtr etapów|Zapis etapu z wiersza|Wypadnięcie z filtra → wyjaśnij i przywróć pozycję|L|19|19,54%|
|31 [Szansa sprzedaży](f1/31-szansa-sprzedazy.png) · [S2](sprzedaz.md)|Kwota, opiekun i historia|Następny krok, wygrana lub przegrana|Brak wykonawcy → uzupełnij bez zmiany właściciela|P|19, 49|13,04%|

## UX10

**Plan i terminy** · [Galeria i zakres pilota UX10](ux10/README.md) · [Wróć do etapów](#zakres-etapów)

|F1 i wymaganie|Stan wejścia|Wariant lub akcja|Wyjątek lub powrót|Układ|Próby|F2|
|---|---|---|---|---|---|---:|
|32 [Zadania](f1/32-zadania.png) · [S3](sprzedaz.md)|Moje, zlecone, zespołu|Przypisz telefon, przełóż lub zakończ|Brak odpowiedzi → nowy termin bez ujawnienia poczty|L|02, 21, 36, 37, 39, 43, 44, 48, 57|15,09%|
|33 [Kalendarz](f1/33-kalendarz.png) · [S4](sprzedaz.md)|Miesiąc, tydzień, dzień i agenda|Wybór terminu, powrót do daty|Kolizja → pokaż zajętość w dozwolonym zakresie|B|20, 52, 58|9,55%|
|34 [Spotkanie i zaproszenia](f1/34-spotkanie-i-zaproszenia.png) · [S4](sprzedaz.md)|Uczestnicy i propozycja terminu|Zapis, pobranie ICS, osobna wysyłka|Zmiana lub odwołanie → odnieś do ostatniego wysłanego terminu|F|20, 52, 58|11,80%|

## UX11

**Automatyzacje i raporty** · [Pilot i wyniki UX11](ux11/README.md) · [Wróć do etapów](#zakres-etapów)

|F1 i wymaganie|Stan wejścia|Wariant lub akcja|Wyjątek lub powrót|Układ|Próby|F2|
|---|---|---|---|---|---|---:|
|35 [Automatyzacje](f1/35-automatyzacje.png) · [R1](reguly.md)|Warunki, akcja, reguła wyłączona|Symulacja bez wykonania, aktywacja|Istniejące zadanie → uniknij duplikatu|K|21, 36|14,89%|
|36 [Decyzje i wykonania](f1/36-decyzje-i-wykonania.png) · [R2](reguly.md)|Decyzje oczekujące i wykonania|Zatwierdzenie, odmowa, wynik|Decyzja innej osoby → pokaż rozstrzygnięcie zamiast powtórzenia|D|21|14,62%|
|37 [Raport kampanii](f1/37-raport-kampanii.png) · [R3](reguly.md)|Kampania, krok i skrzynka nadawcza|Odpowiedzi ludzi i mianownik|Śledzenie wyłączone → „Nie mierzono”|R|01, 40|12,18%|
|38 [Raporty operacyjne](f1/38-raporty-operacyjne.png) · [R3](reguly.md)|Okres, skrzynka i wykonawca|Wykres, szczegóły i CSV|Niepełne dane → oznacz zakres eksportu|R|40|13,19%|
|39 [Raport sprzedaży](f1/39-raport-sprzedazy.png) · [R3](reguly.md)|Etapy, waluty i wynik|Kwota → lista składowych|Wiele kampanii → policz szansę raz|R|49|14,88%|

## UX12a

**Integracje i API** · [Pilot i wyniki UX12a](ux12a/README.md) · [Wróć do etapów](#zakres-etapów)

|F1 i wymaganie|Stan wejścia|Wariant lub akcja|Wyjątek lub powrót|Układ|Próby|F2|
|---|---|---|---|---|---|---:|
|40 [Integracje](f1/40-integracje.png) · [R4](reguly.md)|Połączenie i zakres danych|Test webhooka na danych syntetycznych|Błąd odbiorcy → pokaż wynik próby bez sekretów|F|28|13,61%|
|41 [Dostęp API](f1/41-dostep-api.png) · [R4](reguly.md)|Konto wewnętrzne, puste zakresy|Utworzenie i jednorazowy podgląd sekretu|Wygaśnięcie, rotacja lub unieważnienie → potwierdź stan|D|22|12,15%|
|42 [Kalendarze zewnętrzne](f1/42-kalendarze-zewnetrzne.png) · [R4](reguly.md)|Kierunek synchronizacji i pierwszy import|Kolizja dwóch kalendarzy|Tryb zajętości → ukryj tytuł i osoby|D|58|12,66%|

## UX12b

**Skrzynki i domeny** · [Pilot i wyniki UX12b](ux12b/README.md) · [Wróć do etapów](#zakres-etapów)

|F1 i wymaganie|Stan wejścia|Wariant lub akcja|Wyjątek lub powrót|Układ|Próby|F2|
|---|---|---|---|---|---|---:|
|43 [Skrzynki](f1/43-skrzynki.png) · [U1](ustawienia.md)|Skrzynki aktywne i nieaktywne|Diagnostyka zbiorcza i ponowny test|Błąd odbioru → otwórz właściwe konto w 45|L|23, 32, 54|12,28%|
|44 [Dodaj skrzynkę](f1/44-dodaj-skrzynke.png) · [U1](ustawienia.md)|Wybór dostawcy i parametrów|Test połączenia, zapis, aktywacja, próbny list|Błąd IMAP → pozwól zapisać nieaktywną skrzynkę|K|23, 32, 54|12,05%|
|45 [Synchronizacja i limity](f1/45-synchronizacja-i-limity.png) · [U1](ustawienia.md)|Historia i bieżący odbiór|Limit dobowy, rezerwa, synchronizacja|Zaległość → pokaż blokadę, bez automatyzacji na historii|T|39, 46, 54|14,12%|
|46 [Nadawca i podpis](f1/46-nadawca-i-podpis.png) · [U2](ustawienia.md)|Tożsamość i język podpisu|Podgląd HTML i zwykłego tekstu|Zmiana rodzaju → sprawdź wymaganą stopkę|E|32|9,81%|
|47 [Domeny](f1/47-domeny.png) · [U3](ustawienia.md)|Domena, nazwa i wartość DNS|Kopiowanie rekordu, ponowny test|Brak DKIM → ostrzeżenie z datą kontroli|T|24|14,78%|

## UX12c

**Zespół i audyt** · [Pilot i wyniki UX12c](ux12c/README.md) · [Wróć do etapów](#zakres-etapów)

|F1 i wymaganie|Stan wejścia|Wariant lub akcja|Wyjątek lub powrót|Układ|Próby|F2|
|---|---|---|---|---|---|---:|
|48 [Organizacja i zespół](f1/48-organizacja-i-zespol.png) · [U4](ustawienia.md)|Zespół, rola i dostęp do skrzynki|Utworzenie, skopiowanie lub wysłanie zaproszenia|Odebranie dostępu → sprawdź przekazanie otwartych spraw|L|35|13,95%|
|49 [Role i uprawnienia](f1/49-role-i-uprawnienia.png) · [U4](ustawienia.md)|Rola i prawa efektywne|Podgląd dodanych i odebranych praw|Tylko odczyt → ukryj zapis, sprawdź starą kartę|D|35, 57|12,55%|
|50 [Dziennik audytu](f1/50-dziennik-audytu.png) · [U4](ustawienia.md)|Filtr zdarzeń i źródła|Szczegóły obiektu i wykonawcy|Ograniczone uprawnienia → ukryj niedostępne dane|L|22|17,51%|

## UX12d

**Usługi i utrzymanie** · [Pilot i wyniki UX12d](ux12d/README.md) · [Wróć do etapów](#zakres-etapów)

|F1 i wymaganie|Stan wejścia|Wariant lub akcja|Wyjątek lub powrót|Układ|Próby|F2|
|---|---|---|---|---|---|---:|
|51 [Sieć i usługi publiczne](f1/51-siec-i-uslugi-publiczne.png) · [U5](ustawienia.md)|Usługa prywatna i publiczna|Kolejka zdarzeń i potwierdzenia|Po awarii → uzgodnij zaległości przed wznowieniem|T|25|16,47%|
|52 [Certyfikaty TLS](f1/52-certyfikaty-tls.png) · [U5](ustawienia.md)|Host, metoda i nazwa poświadczenia|Weryfikacja, wydanie, odnowienie|Błąd → pokaż wynik sprzątania własnego TXT|K|24|12,08%|
|53 [Rezygnacja](f1/53-rezygnacja.png) · [U6](ustawienia.md)|Prywatny podgląd i osobna strona publiczna|Wybór języka, pytanie, jawne potwierdzenie|Link już użyty lub nieważny → neutralny wynik bez danych CRM|F|16, 25, 31|2,11%|
|54 [Stan systemu](f1/54-stan-systemu.png) · [U7](ustawienia.md)|Usługi, zasoby i alerty|Szczegóły i eksport diagnostyki|Brak pomiaru → pokaż czas ostatnich danych|R|54|13,10%|
|55 [Kopie zapasowe](f1/55-kopie-zapasowe.png) · [U7](ustawienia.md)|Archiwa CRM i odbiornika|Tworzenie, weryfikacja, próba przywrócenia|Niepełna para → pokaż brakujący element|T|26|19,13%|
|56 [Odtwarzanie](f1/56-odtwarzanie.png) · [U7](ustawienia.md)|Wybór pary i kontrola zgodności|Próba, odtworzenie i uzgodnienie|Rozbieżność rezygnacji lub wysyłek → blokada wznowienia|K|26|15,73%|
|57 [Aktualizacje](f1/57-aktualizacje.png) · [U8](ustawienia.md)|Kontrola wersji i okno aktualizacji|Zaplanowana pauza, faktyczna pauza, instalacja|Nieudana kontrola → pokaż blokadę i drogę powrotu|T|26|15,20%|

## UX12e

**Konto i dostęp** · [Pilot i wyniki UX12e](ux12e/README.md) · [Wróć do etapów](#zakres-etapów)

|F1 i wymaganie|Stan wejścia|Wariant lub akcja|Wyjątek lub powrót|Układ|Próby|F2|
|---|---|---|---|---|---|---:|
|59 [Moje konto](f1/59-moje-konto.png) · [A3](praca.md)|Profil, gęstość, motyw i skróty|Sesje, opcjonalne 2FA, kody zapasowe|Błąd zapisu motywu → przywróć potwierdzony wybór|F|04, 27|12,22%|
|60 [Pierwsze uruchomienie](f1/60-pierwsze-uruchomienie.png) · [A1](praca.md)|Nowa instalacja lub odtworzenie|Organizacja, strefa, język i właściciel|Błąd pola → zachowaj pozostałe dane poza hasłami|K|03|10,19%|
|61 [Logowanie](f1/61-logowanie.png) · [A1](praca.md)|Adres, hasło, odzyskiwanie|Sesja lub dodatkowy krok 62|Błąd logowania → neutralny komunikat i powrót do formularza|F|04|3,77%|
|62 [Weryfikacja dwuetapowa](f1/62-weryfikacja-dwuetapowa.png) · [A1](praca.md)|Kod aplikacji lub kod odzyskiwania|Weryfikacja po włączeniu 2FA|Kod błędny lub wykorzystany → wyczyść pole|F|04|9,48%|
|63 [Odzyskiwanie hasła](f1/63-odzyskiwanie-hasla.png) · [A1](praca.md)|Żądanie resetu i neutralna odpowiedź|Link i dwukrotny wpis hasła|Wygasły link → nowa prośba|F|04|7,82%|
|64 [Zaproszenie do zespołu](f1/64-zaproszenie-do-zespolu.png) · [A1](praca.md)|Organizacja i zaproszony adres|Ustaw hasło lub zaloguj zgodne konto|Link wygasły lub zużyty → nowe zaproszenie|F|35|5,54%|

## UX13

**Odbiór przekrojowy** · [Wróć do etapów](#zakres-etapów)

|F1 i wymaganie|Stan wejścia|Wariant lub akcja|Wyjątek lub powrót|Układ|Próby|F2|
|---|---|---|---|---|---|---:|
|66 [Widok mobilny](f1/66-widok-mobilny.png) · [A0](praca.md)|Lista mobilna i wątek|Utwórz zadanie dla Ewy bez DW|Po zapisie wróć do tej samej wiadomości|P|27|12,50%|
|67 [Tryb ciemny](f1/67-tryb-ciemny.png) · [A0](praca.md)|Agenda, filtr i zaznaczona sprawa|Zmień motyw przy otwartej notatce|Zachowaj datę, sortowanie, szkic i prawa|B|27|20,67%|

## Protokół aktualizacji

Po każdej zmianie uaktualnić wiersz i [CSV](ux-ekrany.csv), pozostawiając historyczny pomiar z jego wersją. Wpis odbioru powinien zawierać numer, stan, etap, commit, środowisko, rolę, język, motyw, rozmiar, ustawienie ruchu, wzorzec, zrzut lub nagranie, różnicę, decyzję oraz odnośnik do powtórki. Dla zatwierdzonego odstępstwa zapisać powód i osobę akceptującą. Dla błędu podać krok odtworzenia. Bez dowodu pozostawić otwarte.

Na fikcyjnych danych sprawdzić wynik przed i po odświeżeniu oraz z drugiego uprawnionego i ograniczonego konta. Dla zapisu sprawdzić trwałość jednej zmiany po przerwaniu. Dla akcji zewnętrznej użyć odbiornika testowego. Porównywać ten sam zestaw danych, rozmiar, stan paneli i fonty po ustaniu ruchu. Oddzielić różnice treści od geometrii, kolorów i zachowania. Odbiór statyczny nie zamyka próby klawiatury, animacji ani uprawnień.
