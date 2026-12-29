---
name: release-readiness
description: Przygotuj lub oceń wydanie produktu, migrację wersji, instalator, aktualizator, zgodność i powrót po awarii (release readiness, provenance, upgrade, rollback). Stosuj do paczek, wdrożeń usług, sklepów oraz starych plików. Pomiń przy samej korekcie tekstu, odbiorze pojedynczego widoku i zwykłej zmianie kodu bez decyzji o wydaniu.
---

# Sprawdź, co dokładnie można wydać i jak wrócić

## Ustal przedmiot i kanał

Nazwij produkt, wersję, platformę, odbiorców, kierunek aktualizacji i żądany etap. Rozdziel budowę, test lokalny, dystrybucję testową i produkcję. Użyj odrębnych celów, poświadczeń i źródeł aktualizacji. Sprawdź, czy kanał próbny nie jest widoczny dla klientów stabilnych. Nie publikuj niczego w ramach oceny lub projektowania. Wykonanie wymaga zlecenia dla danego zakresu.

## Powiąż źródło z artefaktem

1. Ustal repozytorium i niezmienną rewizję, zawartość źródeł, wersje zależności, narzędzia, parametry, budowniczego i zapis przebiegu. Sprawdź zgodność numeru w manifeście, instalatorze i kanale. Podaj identyfikator oraz skrót faktycznie testowanych bajtów.
2. Porównaj z zaufanym wynikiem budowy. Sprawdź pochodzenie i podpis zgodnie z wymaganiami dystrybucji. Sam skrót obliczony obok nieznanego archiwum pozwala rozpoznać te same bajty, bez potwierdzenia ich autora. Przy braku dowodów wstrzymaj wydanie, odtwórz budowę z ustalonych źródeł i ponownie sprawdź uzyskaną paczkę. Nie uruchamiaj niezweryfikowanej zawartości.
3. Sprawdź listę plików, uprawnienia, konfigurację, brak sekretów i pozostałości deweloperskich. Jeśli sklep podpisuje lub przekształca paczkę, odnotuj nową tożsamość i sprawdź końcowy produkt. Każda podmiana wymaga ponownego odbioru.

## Wypróbuj przejście i awarię

W osobnym środowisku bez połączeń produkcyjnych sprawdź czystą instalację i aktualizację z obsługiwanej wersji na istniejącym profilu. Zapisz przykładowe ustawienia, skróty, konta i wyniki przed zmianą. Po restarcie odczytaj aktywną wersję i porównaj dane oraz skutki jednej akcji. Dla usługi sprawdź też współistnienie wersji w trakcie wdrożenia.

Dla migracji rozpoznaj wersję formatu i znaczenie brakujących pól. Ustal wartość domyślną zgodną ze starą semantyką. Zachowaj nienaruszone oryginały. Przetwarzaj kopie, sprawdź ich ponowny odczyt, treść, relacje i liczebność, dopiero potem atomowo aktywuj wynik. Sprawdź plik uszkodzony, wersję nowszą niż obsługiwana, przerwę w połowie i powtórzenie bez drugiej konwersji.

Przećwicz odtworzenie zgodnego zestawu programu, danych i konfiguracji z odłączonymi integracjami. Sprawdź uruchomienie i rzeczywistą czynność po powrocie. Rozlicz zapisy powstałe od czasu kopii. Jeśli starsza wersja nie odczyta nowych danych, zaplanuj bezpieczną naprawę do przodu albo wstrzymaj przejście.

## Wydaj werdykt dla określonej wersji

Wskaż zakres potwierdzony, brakujące dowody, ograniczenia zgodności i decyzję dla każdego kanału. Podaj sygnał zatrzymania, właściciela decyzji, sposób odzyskania oraz kontrolę po wdrożeniu. Nie utożsamiaj zielonego CI ani istniejącej kopii z udaną próbą odtworzenia. Przy małym zadaniu poza wydaniem pozostań przy żądanym wyniku i lokalnym teście.
