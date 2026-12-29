---
name: data-lifecycle
description: Projektuj, wdrażaj i weryfikuj import, eksport, migracje formatów i baz, deduplikację, synchronizację offline, konflikty, jakość raportów, kopie i odtworzenie danych (data lifecycle, migration, sync, restore). Pomiń przy samym wyglądzie, doborze metryk bez zmiany danych lub transporcie zdarzeń bez uzgadniania zbiorów.
---

# Zachowaj znaczenie danych przy zmianie wersji i awarii

## Ustal punkt odniesienia

Rozpoznaj właściciela zapisu, wersje formatu, klucz rekordu w obrębie organizacji, jednostki, strefy czasu, kodowanie, puste wartości, relacje i załączniki. Wyznacz spójny punkt odcięcia. Ustal, jak uwzględnić zapisy powstałe później. Nazwij warunki przerwania i sposób powrotu przed pierwszą zmianą. Przy samym projekcie przedstaw procedurę. Do ćwiczeń wybierz izolowane dane syntetyczne, bez produkcyjnych poświadczeń.

## Przy imporcie i migracji

1. Zachowaj niezmienny oryginał. Przygotuj kopie typowe, graniczne, starsze, uszkodzone i z nowszej wersji. Dodawane pole wyprowadź z dotychczasowego znaczenia. Nie zastępuj nieznanej wartości zerem bez uzasadnienia.
2. Przed zapisem sklasyfikuj wpisy według stabilnej tożsamości i wersji. Rozróżnij powtórzenie, aktualizację i konflikt. Zatrzymaj niejednoznaczne dopasowanie. Zapisz przyczynę odrzucenia bez kopiowania prywatnej treści. Uzgodnij sumę kategorii z wejściem, również przy częściowym powodzeniu.
3. Konwertuj do osobnego miejsca. Odczytaj wynik docelowym klientem, porównaj treść, sumy kontrolne plików, klucze, relacje, zakresy widoczności i wynik czynności. Równa liczba rekordów może ukryć podmianę. Aktywuj dopiero zweryfikowany zestaw, w transakcji lub przez atomową zmianę wskaźnika. Przerwij w połowie, uruchom ponownie i sprawdź brak podwójnego zapisu.

## Gdy zmiany powstają bez sieci

Zachowaj wersję bazową, lokalny szkic z identyfikatorem zmiany i bieżący stan serwera. Pokaż „Zapisano na urządzeniu” do potwierdzenia synchronizacji. Sprawdź dostęp ponownie. Zapis uzależnij atomowo od wersji, którą widział autor. Łącz automatycznie tylko niezależne zmiany zgodne z regułami domeny.

Przy konflikcie pokaż wartość bazową, lokalną i aktualną z opisem skutku wyboru. Pozwól zachować szkic i wrócić. Przy uzgodnieniu sprawdź wersję ponownie. Kolejna edycja otwiera ponowny konflikt. Nie rozstrzygaj zegarem urządzenia. Usunięcie zachowaj jako wersjonowaną informację przez okno synchronizacji. Spóźniona kopia nie może wskrzesić wpisu ani ujawnić danych po utracie roli.

## Przy odtwarzaniu

Najpierw odetnij ruch zewnętrzny, harmonogramy, wysyłki i wykonawców kolejki. Odtwórz zgodny zestaw aplikacji, konfiguracji, danych i załączników. Zweryfikuj klientów w znaczeniu kont oraz wersji aplikacji. Sprawdź próbki odczytu, zapis testowy, brakujące pliki i odmowę dostępu między organizacjami. Zaległe zadania pogrupuj według potwierdzonych skutków. Nie wznawiaj niepewnych.

Zmierz czas od rozpoczęcia odzyskiwania do potwierdzenia użyteczności oraz różnicę między awarią i ostatnim spójnym punktem. Podaj utracone operacje, rozbieżności, wynik względem ustalonych celów i warunek dopuszczenia. Samo odtworzenie kopii nie upoważnia do przełączenia produkcji.
