# A. Wejście i codzienna praca

[Spis treści](README.md) · [Dalej: kontakty](crm.md)

## A0. Stała nawigacja i zasady każdej strony

Główny pasek: **Dzisiaj · Kontakty · Firmy · Poczta · Kampanie · Sprzedaż · Plan · Raporty**. Plan otwiera ostatni widok Zadań lub Kalendarza. W Kampaniach są też Kolejka i Szablony. Szablony są dostępne bez uprawnień do kampanii przez „Napisz → Szablony” i skrót w menu narzędzi. W tym samym menu są Automatyzacje, Importy i Ustawienia. Osobno: Szukaj, + Nowe, dzwonek i moje konto. Rzadziej używane pozycje przechodzą pod „Więcej”, nigdy pod samą niezrozumiałą ikonę. Można przypiąć skróty. Nie pokazujemy obszaru, do którego użytkownik nie ma żadnych praw.

**+ Nowe** pozwala dodać osobę, firmę, wiadomość, kampanię, ofertę, zadanie lub spotkanie z dowolnej strony. Z karty firmy proponuje tę firmę. Z wątku proponuje uczestników, ale jasno pokazuje, kto zostanie odbiorcą. Anulowanie wraca do pracy bez zakładania pustego rekordu.

**Gęstość.** Na monitorze 1440 × 900: jeden pasek aplikacji, jeden rząd działań z liczbą wyników, filtry i właściwa praca. Cel dla zwykłej listy: co najmniej 15 pełnych wierszy przy 100% powiększenia w trybie zwartym, bez przewijania całej strony. Przy 1920 px dodajemy kolumny lub przypięte szczegóły. Bez wielkiego powitania, rzędu kafli powtarzających liczniki czy przycisku na środku pustej strony. Jeżeli dana sekcja ma trzy pola, mieści się przy powiązanych danych. Puste miejsce jest lepsze od fikcyjnej aktywności.

**Listy.** Kliknięcie wiersza pokazuje podgląd obok listy; kliknięcie nazwy otwiera pełną kartę z adresem wskazującym konkretny rekord i zakładkę. Pole wyboru nie otwiera rekordu. Poprzedni/następny poruszają się po aktualnym wyniku. Wstecz odtwarza filtr, sortowanie, kolumny, zaznaczenie i pozycję. Jeśli rekord wypadł z filtra, pokaż powód i najbliższy wiersz. Zapisany widok przechowuje kryteria i wygląd, nigdy przypadkowe zaznaczenie. Można go nazwać, zmienić, skopiować, przypiąć, udostępnić uprawnionym lub usunąć bez usuwania danych.

**Operacje masowe.** „Zaznacz 50 na stronie” i „Wszystkie 1842 wyniki” to dwa różne polecenia. Przed zmianą widać zakres, wyjątki i skutki. Zmiana filtra wymaga decyzji o poprzednim zaznaczeniu. Duża operacja ma postęp, przerwanie przed kolejną porcją, końcowe liczby, listę problemów i ponowienie tylko błędów. Nie wywołujemy ponownie już wykonanej wysyłki.

**Zapis.** Widoczne „Zmieniono / Zapisywanie / Zapisano o… / Nie zapisano”. Szkic nie uruchamia akcji. Zamknięcie niezapisanego formularza: wróć, zachowaj szkic jeśli dostępny, odrzuć. Błąd przy polu mówi, co poprawić, zachowuje pozostałe dane poza sekretami. Jeśli ktoś zapisał wcześniej, porównaj obie wersje, wybierz pola i zapisz ponownie. Przy utracie połączenia pokazujemy czas ostatniej aktualizacji i sprawdzamy wynik poprzedniej operacji przed ponowieniem. Tylko odczyt wyjaśnia brak akcji. Brak dostępu nie zdradza nazwy cudzego rekordu. Usunięty rekord daje powrót do listy, nie losowy zamiennik.

**Dostępność.** Tryb zwarty i wygodny, klawiatura i widoczny fokus, podpisy stanów oprócz kolorów, Enter otwiera, Esc cofa panel, bez skrótu wysyłającego przy pisaniu. Na telefonie lista → szczegóły → działanie, powrót w to samo miejsce. Przy dużym powiększeniu mniej kolumn, pozostałe w panelu. Długie nazwy i pełny adres dostępne bez najechania myszą. Ciemny motyw i telefon nie są osobnymi modułami.

## A1. Pierwsze otwarcie, zaproszenie i logowanie

- **Pusta instalacja.** Jednorazowy dostęp właściciela z instalatora. Wybierz „Nowa instalacja” albo „Odtwórz kopię” (U7). Podaj organizację, strefę czasu, język, e-mail i dwa razy hasło. Zasady hasła, w tym minimum 12 znaków, widać przed wpisaniem, także w terminalu. Przy błędzie ponów pole zamiast kończyć instalację. Po utworzeniu konta zamknij publiczną możliwość rejestracji.
- **Pierwszy dzień.** W Dzisiaj krótka lista: dodaj kontakt lub importuj, połącz skrzynkę, sprawdź odbiór i wysyłkę, zaproś zespół. Krok otwiera właściwy formularz, wynik wraca na listę. Pomiń lub ukryj. Bez skrzynki CRM działa. Dane pokazowe tylko w oddzielnym środowisku bez wysyłki na zewnątrz.
- **Zaproszenie.** Widzisz organizację, adres i zapraszającego. Ustawiasz hasło lub logujesz się pasującym kontem. Zużyty lub wygasły link wymaga nowego zaproszenia. Konto bez roli widzi instrukcję kontaktu z administratorem. Bez poczty technicznej administrator kopiuje jednorazowy link dla wskazanego adresu. Stan „Utworzono” różni się od „Wysłano”.
- **Logowanie.** E-mail i hasło, kod tylko po włączeniu 2FA. Alternatywnie jednorazowy kod odzyskiwania. Zapomniałem hasła → jednakowa odpowiedź niezależnie od adresu, jednorazowy link przez skonfigurowaną pocztę techniczną; bez niej procedura administratora, dla ostatniego właściciela lokalna procedura serwerowa z audytem. Limit prób pokazuje kiedy spróbować ponownie. Po wygaśnięciu sesji ukryj treść, po zalogowaniu tym samym kontem przywróć dozwolony widok i zapisany szkic. Nie ponawiaj wysyłki.

## A2. Dzisiaj — co muszę zrobić

Domyślnie „Moje”, obok „Nieprzypisane” i „Zespół” w granicach dostępu. Najpierw zaległe zobowiązania i rozmowy do obsługi, niżej plan godzinowy, oferty bez kolejnego kroku i kampanie wymagające decyzji. Obok wybranego wiersza widać treść, opiekuna, termin, ostatni kontakt i przyciski odpowiednie dla sprawy. Awaria z liczbą zablokowanych wiadomości prowadzi do przyczyny. Nie pokazuj panelu sprzedaży komuś, kto korzysta tylko z poczty. Nawet przy pustym „Moje” stale widać liczbę dostępnych spraw bez opiekuna oraz przejście do zadań „Bez terminu”.

Kliknij odpowiedź → przeczytaj → przejmij, odpowiedz, przekaż opiekę, odłóż do terminu lub zamknij z powodem. Odczyt nie usuwa sprawy. Odłożone trafiają do „Odłożone” i wracają o czasie lub po nowej odpowiedzi. Kliknij zadanie → zakończ albo umów kolejny krok. „Brak własnych zaległości na dziś” pokazuje najbliższy termin i dostęp do pełnych list. Nie myl braku danych z niedziałającą synchronizacją.

**Pasek stanu w Dzisiaj.** Jeden wiersz nad listą: sprawne/dostępne skrzynki, ostatni pełny odbiór, dzisiejszy plan, przyjęte i wstrzymane listy. Kliknięcie otwiera tę samą grupę w U1, P1 lub K8, z zachowaniem filtra i powrotu. Licz tylko dostępne dane, w strefie użytkownika. Przy braku synchronizacji pokaż czas ostatnich danych zamiast zera. Ukryj niedostępne funkcje. Zaległa delegacja wskazuje wykonawcę i prowadzącego; nie twórz drugiego zadania.

## A3. Wyszukiwarka, powiadomienia i moje konto

**Szukaj** po nazwie, adresie, domenie, telefonie, temacie lub numerze sprawy. Wyniki grupami: osoby, firmy, wiadomości, kampanie, oferty, zadania, szablony. Przy identycznych nazwach pokaż firmę i adres. „Wszystkie” przenosi zapytanie do właściwej listy. Brak wyniku → popraw filtr albo utwórz rekord. Historia ostatnich pozycji prywatna, z możliwością wyczyszczenia i ponowną kontrolą dostępu. Dla tego samego numeru pokaż osobno „Wątek” i „Szansa” z linkami do właściwego rekordu.

**Dzwonek** otwiera ostatnie powiadomienia i pełny dziennik: wzmianki, przypisania, terminy, błędy i zakończone operacje. Filtr rodzaju i czasu, przejdź do źródła, oznacz jedno/wszystkie jako przeczytane, usuń wpis z własnej listy. To nie kończy zadania. Ustaw, co przychodzi w aplikacji, co w e-mailu i kiedy wysłać zestawienie. Brak kanału pocztowego nie usuwa alertu w aplikacji. „Prace w tle” pozostają dostępne z dzwonka po usunięciu powiadomienia. Pokaż autora, postęp, błąd oraz wznowienie od ostatniego zapisanego miejsca.

**Moje konto**: imię i nazwisko, język PL/EN/DE/RU, strefa czasu, format daty, motyw systemowy/jasny/ciemny, gęstość, startowa strona, powiadomienia. Zmiana hasła wymaga obecnego. Opcjonalne 2FA: zeskanuj kod, potwierdź cyframi, zachowaj kody odzyskiwania. Nowy komplet unieważnia stary. Lista sesji z czasem i urządzeniem, wyloguj jedną, inne lub siebie. Zmiana języka panelu nie tłumaczy listów.
