---
name: task-flow
description: Projektuj lub upraszczaj przebieg zadania w interfejsie, aplikacji mobilnej, CLI, automatyzacji i API. Użyj do decyzji, kolejności, powrotów, akcji zbiorczych, błędów i stanów. Pomiń przy samym doborze funkcji, korekcie tekstu bez zmiany zachowania, typografii lub czysto technicznym refaktorze. User journeys, interaction design, error recovery.
---

# Poprowadź użytkownika od zamiaru do sprawdzonego wyniku

## Ustal początek i koniec

Wskaż odbiorcę, obiekt, jego zakres oraz kryterium zakończenia. Rozpoznaj użytkownika powracającego, drugą osobę albo program odbierający wynik. Zachowaj istniejące skróty i zatwierdzone decyzje. Gdy brakuje istotnej reguły, nazwij założenie i jego konsekwencję.

## Przejdź rzeczywiste zadanie

1. Rozpisz minimalny przebieg na jednym konkretnym przykładzie. Każdy krok ma wnosić informację, wybór, ochronę lub zmianę stanu. Połącz kroki bez osobnej decyzji.
2. Przy działaniu opisz, co widać przed wyborem, natychmiastową reakcję, trwały skutek i sposób sprawdzenia wyniku. Nazwij przycisk według faktycznego następstwa. Rozdziel odczyt, przypisanie i wykonanie pracy, gdy mają innych właścicieli.
3. Na granicy ryzyka określ obiekt, liczbę i konsekwencję. Rozróżnij bieżącą stronę, wyniki filtra i cały zbiór. Przy zmianie filtra zachowaj jawny zakres albo wyczyść wybór z komunikatem. Nie rozszerzaj go automatycznie.
4. Przetestuj przerwanie w najdroższym miejscu. Po utracie odpowiedzi odtwórz identyfikator operacji i uzgodnij stan. Gdy wynik jest nieznany, pokaż drogę jego sprawdzenia przed ponowieniem. Zachowaj dane robocze, jeśli uprawnienia na to pozwalają.
5. Zaprojektuj powrót drugiej osoby lub po zmianie urządzenia. Rozdziel stan zapisany we wspólnej usłudze od lokalnej prezentacji. Przy konflikcie pokaż, które dane wymagają decyzji.

Przy wyniku częściowym uzgodnij liczby z zakresem początkowym i przypisz każdemu obiektowi stan. Wydziel pozycje zakończone, odrzucone oraz niepotwierdzone. Określ, co można ponowić i kto ma do tego prawo po przekazaniu pracy. Uwzględnij wyścig między dwiema sesjami.

## Dostosuj sposób obsługi

- W interfejsie graficznym utrzymaj miejsce, filtr, fokus i szkic. Zapewnij drogę bez precyzyjnego gestu. Dla błędu podaj przyczynę, co pozostało bez zmian i następny krok.
- W terminalu rozdziel tryb interaktywny i pracę bez wejścia. Określ domyślną reakcję, świadomy wybór i zachowanie bez decyzji. Nie czekaj na interakcję w automatyzacji. Opisz kanały danych i diagnostyki, znaczenie statusów oraz kodów wyjścia. Odróżnij identyczny stan, świadome pominięcie, konflikt i błąd. Oznacz nowe konwencje jako propozycje.
- W API wyjaśnij, co konsument może bezpiecznie zrobić po każdej odpowiedzi, w tym przy braku odpowiedzi. Unikaj projektowania ekranu, jeśli odbiorcą jest program.

## Zakończ w zakresie zlecenia

Oddaj przebieg z konkretnymi nazwami i najważniejszym wyjątkiem. Dla złożonej operacji użyj tabeli stanu, działania, skutku i powrotu. Sprawdź scenariusz normalny, moment przerwania i efekt po wznowieniu. Przy samym projekcie wyraźnie odróżniaj plan sprawdzenia od wykonania.
