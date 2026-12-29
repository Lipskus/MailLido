---
name: product-verification
description: Oceń gotowość produktu lub zmiany, wyniki testów, jakość UX i kompletność dowodów. Użyj do odbioru specyfikacji, makiet, prototypu, kodu, API, dodatku lub wydania oraz do zaplanowania prób i weryfikacji poprawki. Pomiń osobny audyt przy pojedynczej korekcie tekstu z prostym testem i przy samej ideacji. Acceptance review, regression testing, release evidence.
---

# Sprawdź najważniejszą obietnicę produktu

Ustal wersję, zakres, użytkownika i ryzyko. Rozstrzygnij niejasne miary, terminy i prawa. Przy jednej korekcie sprawdź jednym porównaniem również brak innych zmian.

## Wybierz dowód

Obraz dokumentuje widoczny stan, atrapa symulację. Klawiaturę i płynność badaj w działającym UI. Odróżnij paczkę, instalację i działanie w docelowym hoście. Porównaj wymagane przypadki i środowiska z faktycznym wykonaniem. Wykryj braki oraz powtórki, oddziel uzasadnione wyłączenia. Usuń przyczynę, zabezpiecz CI i potwierdź kolejny przebieg.

## Przed oddaniem sprawdź właściwy wariant

- Specyfikacja z wieloma przebiegami. Dla każdego osobno zapisz utworzenie obiektu, wykonawcę, wynik oraz próbę po przerwie na obu kontach. Sprawdź aktualne blokady przed działaniem i odmowę dostępu przez dawny link. Rozdziel zapis lokalny od wysyłki. Dla obu wskaż właściwy punkt źródła po sprawdzeniu jego treści. Potwierdź jeden zapis. Gdy stan jest nieznany, pokaż czas ostatniej aktualizacji i bezpieczny sposób ponownego sprawdzenia bez ponawiania operacji. Przy niepewnej wysyłce wymagaj dowodu dostawcy przed ponowieniem.
- Program uruchamiający inne procesy. Przetestuj także poprawną nazwę zaczynającą się od myślnika. Do interpretera przekaż pełną ścieżkę lub separator opcji. W tymczasowym katalogu uwzględnij zawsze trzy próby. Zwykłe uruchomienie potwierdź kolejnością śladów i różnymi PID dzieci. Przy błędnej liście wymagaj zera uruchomień. Po awarii prawidłowo wybranego skryptu sprawdź dalsze wykonanie i wynik zbiorczy.

Wykonuj dozwolone próby w izolacji na fikcyjnych danych. Podaj werdykt, dowód, granicę i najbliższy wyjątek. Odróżnij brak dowodu od usterki oraz zero od braku pomiaru. Krytyczna luka wstrzymuje odbiór. Po poprawce powtórz próbę i wyjątek. Odróżnij własną ocenę od niezależnej.
