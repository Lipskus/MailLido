---
name: backend-contract
description: Projektuj, wdrażaj i sprawdzaj logikę domeny, trwały zapis, API, kontrakt biblioteki, format danych i zadania w tle. Użyj przy zmianie schematu, zgodności klienta, błędach, utracie potwierdzenia, współbieżności lub ponowieniu. Pomiń przy samym wyglądzie, nawigacji, redakcji i doborze modułów bez zmiany zachowania. API contracts, compatibility, idempotency.
---

# Zdefiniuj obietnicę dla klienta i egzekwuj ją przy zapisie

## Zacznij od konsumenta

Znajdź bieżące wywołania, wcześniejsze próbki, wersje, testy i miejsce obowiązywania reguły. Określ, co właściciel danych potwierdza, kiedy i jak klient to odczytuje. Przy braku kodu oznacz założenia i proponowaną sygnaturę. Używaj naturalnego mechanizmu środowiska, także funkcji lokalnej, pliku lub wyjścia programu.

Pokaż najmniejszy poprawny przykład i najbliższy błąd. Ustal typy, wymagane pola, puste wartości, jednostki, porządek, ograniczenia i stabilny sposób rozpoznania błędu. Określ, co można powtórzyć i co pozostaje po przerwaniu. Nie umieszczaj sekretów w diagnostyce.

## Chroń zgodność

Uruchom lub zaprojektuj próbę niezmienionego klienta. Sprawdź sygnaturę, wartości domyślne, wynik i moment zgłoszenia błędu. Przy strumieniu zachowaj leniwe odczyty i typ rekordu. Wyjaśnij własność pliku, zamknięcie po błędzie i wcześniejszym przerwaniu oraz wpływ wadliwego rekordu na już zwrócone dane. Nie zastępuj iteratora listą. Wprowadzaj opcje bez zrywania umowy, a konieczne zmiany niezgodne wersjonuj wraz ze ścieżką migracji.

## Przy skutku trwałym sprawdź cztery granice

1. **Zamiar.** Klient przed wysłaniem nadaje identyfikator jednej intencji i zachowuje go do rozstrzygnięcia. Przy ponowieniu nie zmienia klucza. Dwa świadomie różne działania mogą mieć identyczne dane.
2. **Przyjęcie.** Właściciel zapisu sprawdza aktualny dostęp, wiąże klucz z odbiorcą lub organizacją i treścią. Użyj atomowego ograniczenia unikalności lub równoważnej gwarancji. Współbieżna powtórka zwraca poprzedni wynik lub stan, zmieniona treść pod tym samym kluczem powoduje konflikt. Przechowuj wynik dłużej niż okno ponowień z zapasem na opóźnienie i kolejki, co najmniej do rozstrzygnięcia. Wygaśnięcie prawa do powtórki egzekwuj również przy odbiorze. Gdy nie ma górnej granicy opóźnień, zachowaj trwałą rezerwację klucza lub odrzucaj stare zamiary na podstawie wiarygodnego terminu. Sprawdź spóźnioną kopię na granicy wygaśnięcia.
3. **Wykonanie.** Oddziel przyjęcie, wykonanie, odmowę, częściowy skutek i brak wiedzy. Przy zewnętrznym dostawcy zapis lokalny nie gwarantuje pojedynczego skutku. Uzgodnij identyfikator, obsługę powtórek i odczyt stanu u dostawcy. Jeśli nie można rozstrzygnąć, zatrzymaj automatyczne ponowienie i wskaż sposób wyjaśnienia.
4. **Odczyt.** Przy utracie odpowiedzi najpierw ustal wynik po identyfikatorze, w tym po kluczu klienta, jeżeli nie dotarł numer serwera. Kontroluj prawo do wyniku. Nie podawaj sukcesu na podstawie przyjęcia do kolejki.

## Sprawdź skutek niezależnie

Wybierz próby adekwatne do ryzyka. Przy zapisie sprawdź równoległość, utratę odpowiedzi po zatwierdzeniu, wznowienie po restarcie i zmianę treści pod tym samym kluczem. Sprawdź liczbę skutków u ich właściciela, nie tylko status zwrócony przez klienta. Używaj danych syntetycznych i izolowanych odbiorników. Podaj faktycznie potwierdzoną granicę gwarancji.
