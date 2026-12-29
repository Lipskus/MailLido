---
name: privacy-design
description: Projektuj prywatność danych osób, analitykę, telemetrię, eksport, udostępnianie, lokalizację oraz zakres informacji przekazywanych do usług i AI (privacy by design, data minimization, retention). Użyj do decyzji o celu, odbiorcach, dostępie i usuwaniu. Pomiń czysto redakcyjną poprawkę i zmianę wyglądu bez zmiany przepływu danych.
---

# Odpowiedz na pytanie produktu najmniejszą ilością danych

## Zacznij od decyzji

Określ pytanie, kto podejmie decyzję i co zrobi po poznaniu wyniku. Sprawdź, czy wystarczy istniejący raport, lokalne obliczenie lub próba na danych fikcyjnych. Przy małej korekcie tekstu bez zmiany skutków wykonaj tylko zamówioną zmianę i test. Jeśli dotyczy jednego klucza, sprawdź też niezmienność pozostałych.

Dla potrzebnych informacji opisz drogę od źródła przez przetwarzanie do odbiorcy i usunięcia. Przy każdym polu uzasadnij cel, precyzję, zakres konta lub organizacji, miejsca kopii, kto widzi szczegół, a kto agregat. Sprawdź również domyślne metadane narzędzi, logi żądań, raporty błędów, kolejki, eksporty i kopie zapasowe. Odróżnij potrzeby funkcji od danych opcjonalnych do pomiaru. Przed przekazaniem poza usługę ustal uprawnienie, odbiorcę, dalsze użycie i możliwość usunięcia. Oznacz decyzje organizacyjne i prawne do potwierdzenia, bez obietnicy zgodności.

## Zaprojektuj minimalny pomiar

- Zdefiniuj jednostkę obserwacji, początek, powodzenie, mianownik, licznik oraz czas domknięcia. Porównuj te same zakończone grupy. Ponowne wejście, cofnięcie i duplikat nie muszą oznaczać nowej próby. Oddziel próbę w toku, opóźnienie raportu, awarię pomiaru i brak ruchu od faktycznego wyniku.
- Gdy wystarczą liczniki, zliczaj przy źródle. Gdy trzeba powiązać kroki, użyj krótkotrwałego klucza jednej próby, bez identyfikowania człowieka między sesjami. Po rozliczeniu zachowaj wyłącznie potrzebny agregat. Podaj przykładową kalkulację i ograniczenie wniosku. Brak kontynuacji nie wyjaśnia intencji.
- Dozwolone zdarzenia i wartości wylicz jawnie. Odrzuć nieznane pola przed zapisem. Nie kopiuj zawartości formularza, adresów URL z parametrami, treści rozmów ani sekretów do analityki. Sprawdź, czy kombinacja małych grup, czasu i miejsca nie pozwala rozpoznać osoby. Łącz rzadkie grupy i ogranicz możliwość wyliczenia wyniku z różnic raportów.

## Ustal kres przechowywania

Określ osobny termin, moment rozpoczęcia i właściciela usuwania dla kluczy, zdarzeń, agregatów i kopii. Uzasadnij okres potrzebą produktu. Podaj konkretne założenie testowe przy braku reguły. Uwzględnij wyłączenie pomiaru, usunięcie u odbiorców, wygaśnięcie kopii oraz ponowienie usunięć po odtworzeniu.

## Zweryfikuj granice

Na izolowanej próbce wstaw unikalną fikcyjną wartość do pola prywatnego. Sprawdź rzeczywiste żądania, bazę, logi, błędy i raporty pod kątem jej obecności. Przećwicz brak uprawnienia, wyłączenie pomiaru oraz upływ terminu. Podaj, które miejsca zbadano, co pozostało i jak ogranicza to wniosek. Do projektu bez wykonania dołącz kryteria odbioru. Nie pobieraj danych klientów do prób.
