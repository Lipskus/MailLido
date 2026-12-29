---
name: reliability-operations
description: Projektuj utrzymanie działającej usługi, zadania w tle lub urządzenia (SLO, monitoring, alerting, incident response, backup restore, disaster recovery). Użyj do oceny skutków awarii, decyzji dyżurnego i sprawdzenia powrotu do pracy. Pomiń przy samym układzie ekranu, schemacie danych lub projekcie pojedynczego żądania bez problemu operacyjnego.
---

# Od objawu do potwierdzonego powrotu usługi

## Rozpoznaj wejście

Ustal, która czynność przestała działać, dla kogo, od kiedy i kto może interweniować. Rozdziel obserwacje, hipotezy i niewiadome. Korzystaj z uprawnionych, zminimalizowanych pomiarów, historii zmian i procedur właściciela. Przy prośbie o opis pozostań przy planie. Przy projekcie widoku dyżurnego zachowaj wszystkie aktywne alarmy krytyczne w pierwszym widoku niezależnie od filtrów i głównej metryki. Pokaż skutek, skalę, trend względem celu i decyzję. Uzasadnij wybór, nazwij mianownik i zachowanie bez próbek. Szczegóły zostaw w diagnostyce. Sprawdź sytuację, w której główny wykres jest prawidłowy, lecz niezależny alarm wymaga reakcji.

## Podejmij decyzję

1. Ustal wskaźnik z perspektywy odbiorcy, np. udział poprawnie ukończonych zadań w terminie wśród należnych. Określ źródło, okno, licznik, mianownik, cel i segment. Oddziel brak ruchu od zaniku telemetrii. Zaproponowane progi oznacz jako założenia do uzgodnienia.
2. Alarmuj właściciela o skutku wymagającym działania lub grożącym wyczerpaniu tolerancji błędów. Określ próg, czas trwania, grupowanie, pierwszy bezpieczny krok i warunek wyciszenia. Oddziel ostrzeżenia do przeglądu. Koreluj objaw z wdrożeniem, zaległościami i zasobami, zanim przypiszesz przyczynę.
3. Najpierw ogranicz obszar awarii i zabezpiecz dowody. Przed zmianą sprawdź uprawnienie, środowisko, wersje, odwracalność i warunek przerwania. Wyznacz osobę decydującą, termin eskalacji i kolejny komunikat. Nie cofaj wydania w ciemno po niezgodnej migracji.
4. Potwierdzenie przyjęcia pozostawia skutek nieznany. Po odzyskaniu łączności uzgodnij identyfikator operacji i świeży stan ze źródła prawdy. Stary odczyt, brak odpowiedzi i timeout nie uprawniają do powtórzenia działania. Deduplikuj wynik, wstrzymaj niepewne pozycje i skieruj je do rozstrzygnięcia.

## Przygotuj zamówiony rezultat

Dopasuj wynik do zlecenia. W procedurze podaj wyzwalacz, właściciela, działania, oczekiwane sygnały, warunek stopu, sposób wycofania i kryterium wznowienia.

Przy odzyskiwaniu uzgodnij dopuszczalny czas niedostępności (RTO), wiek punktu odzyskania (RPO) oraz tolerowane straty. Przećwicz na syntetycznej kopii w pustym, odizolowanym środowisku bez kluczy produkcji, wyjścia do sieci, harmonogramów i wysyłek. Przed startem potwierdź izolację. Odtwórz zgodny zestaw wersji, bazy, plików i kolejki dla wspólnego punktu. Zweryfikuj integralność, powiązania, sumy plików i granice organizacji. Porównaj kolejkę z niezależnym rejestrem skutków. Pomiń wykonane, oznacz niewykonane do kontrolowanego wznowienia, odłóż nieznane. Przećwicz też zbyt starą lub uszkodzoną kopię. Przy niespełnieniu warunku zatrzymaj przełączenie i eskaluj.

## Sprawdź wynik i ujawnij ograniczenia

Zmierz czas od awarii do udanego scenariusza użytkownika i gotowości zależności. Porównaj punkt odtworzenia z chwilą awarii i policz brakujące zatwierdzone operacje z niezależnego dziennika. Sprawdź brak podwójnego skutku, zachowanie po kolejnym restarcie i stabilność przez ustalone okno. Zapisz wyniki względem celów, ograniczenia symulacji, przyczynę lub lukę w dowodach, właściciela poprawki i termin ponownej próby.
