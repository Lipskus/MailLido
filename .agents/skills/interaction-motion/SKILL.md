---
name: interaction-motion
description: Projektuj, wdrażaj lub oceniaj ruch powiązany z zadaniem (interaction design, transitions, gestures, reduced motion, frame pacing). Użyj przy animacji stanu, zmianie kontekstu, przerywaniu gestu lub wyścigu wyników w widoku. Pomiń przy samej korekcie tekstu, statycznym stylu i zmianie bez istotnego przejścia.
---

# Ruch, który objaśnia zmianę

## Rozpoznaj wejście

Ustal, co użytkownik śledzi wzrokiem, co może zrobić w połowie zmiany i po czym rozpozna wynik. Odczytaj dostępne reguły platformy, ustawienia dostępności i istniejące wzorce produktu. Wskaż urządzenie, metodę wejścia, oczekiwane odświeżanie i budżet. Używaj dostępnego komponentu, syntetycznych danych i autoryzowanego profilera. Do opisu wystarczy model zdarzeń. Poza zakresem wykonaj tylko zleconą zmianę i porównaj jej pełny wynik z oczekiwanym, uwzględniając elementy, które miały pozostać bez zmian.

## Podejmij decyzję

- Wybierz jeden cel, np. utrzymanie orientacji po rozwinięciu szczegółów. Zakotwicz zmianę przy obiekcie, zachowaj stabilne otoczenie. Nazwij właściwość, kierunek, czas i krzywą wynikające z dystansu i częstotliwości. Usuń efekt, jeśli spowalnia decyzję albo konkuruje z danymi.
- Oddziel intencję, dane i warstwę wizualną. Natychmiast pokaż nowy wybór, ujawnij stan oczekiwania i usuń lub jednoznacznie oznacz poprzednią treść. Pozostaw sterowanie dostępne. Sukces, pustkę, błąd i ponowienie przypisz bieżącemu wyborowi. Nie uzależniaj poprawności od końca animacji.
- Nadaj każdej intencji nowy numer, także po powrocie do tego samego obiektu. Unieważnij poprzedni przed anulowaniem pracy. Sprawdzaj numer przed każdą zmianą treści, błędu, komunikatu, fokusu i sprzątaniem w finally. Zamknięcie widoku też unieważnia pracę. Samo przerwanie pobierania nie chroni przed gotową odpowiedzią. Zatrzymanie animacji nie cofa zapisu na serwerze.
- Odwróć lub zastąp trwające przejście od widocznego położenia. Przy geście określ zachowanie po puszczeniu, anulowaniu i utracie wskaźnika oraz równoważne sterowanie bez przeciągania. Zachowaj logiczny fokus i czytelne zaznaczenie. Po zamknięciu przywróć fokus do dostępnej kontrolki wywołującej.
- Odczytaj preferencję ograniczenia ruchu na starcie i reaguj na zmianę w trakcie. Przerwij ruch przestrzenny, ustaw poprawny stan końcowy bez oczekiwania. Zachowaj tekst, semantykę wyboru i komunikat dla technologii asystujących. Unikaj polegania na kolorze.

## Przygotuj zamówiony rezultat

Dla projektu podaj krótki przebieg od bodźca przez przerwanie do wyniku oraz wariant ograniczony. Przy wdrożeniu użyj mechanizmów hosta i dodaj test ze sterowaną kolejnością odpowiedzi. Wpuść spóźniony sukces i błąd przed oraz po aktualnym wyniku. Sprawdź treść, dostępność akcji, stan zajętości, komunikaty i fokus po każdym kroku. Powtórz klawiaturą i dotykiem, jeśli dostępne.

## Sprawdź wynik i ujawnij ograniczenia

Na docelowym sprzęcie po rozgrzewce zestaw spoczynek z serią szybkich zmian przy typowym obciążeniu. Podaj wersję, liczbę próbek, p95 odstępów klatek i odsetek przekroczeń względem budżetu. Zlokalizuj koszt w śladzie i powtórz po poprawce. Odróżnij wywołania zegara od prezentacji klatek. Obraz statyczny pokazuje pojedynczy stan. Kolejność Tab, aktywację, wyjście, powrót fokusu i płynność potwierdź dopiero w działającym widoku. Zaznacz brakujące pomiary.
