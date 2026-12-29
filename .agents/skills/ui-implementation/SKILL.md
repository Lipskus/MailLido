---
name: ui-implementation
description: Wdrażaj i testuj interfejs (frontend, native UI, components, accessibility, responsive layout, RTL, focus, motion), od lokalnej poprawki po zachowanie widoku przy błędzie. Użyj także do projektowania obsługi urządzeń i kryteriów odbioru UI. Pomiń przy samym wyborze stylu, API, bibliotece lub CLI.
---

# Wdróż zachowanie widoku

## Ogranicz zmianę

Sprawdź zakres zlecenia. Przy jednej etykiecie zwróć tylko wymaganą wartość i wskazany test. Jeśli zmiana ma być wyłączna, jednym porównaniem całej struktury z oryginałem po podstawieniu oczekiwanej wartości sprawdź też brak zmian w pozostałych kluczach. Przy rozbieżności stylu porównaj równorzędne elementy na sąsiednich ekranach. Znajdź źródło rozbieżności w dziedziczeniu, wariancie komponentu, ustawieniach hosta lub lokalnym nadpisaniu. Użyj istniejącego wspólnego stylu w miejscu błędu. Sprawdź wartości wynikowe przed i po, także na niezmienionym ekranie. Zostaw pozostałe widoki i nawigację w spokoju.

Dla całej funkcji zacznij od wybranej kompozycji, dostępnych komponentów, danych i kontraktu operacji. Ustal docelowe urządzenia oraz sposób uruchomienia. Zmieniaj wyłącznie objęte zleceniem pliki. Do symulacji używaj lokalnych danych i wyłącz skutki zewnętrzne.

## Zapisz zachowanie przed kodowaniem

Dla istotnych przejść określ zdarzenie, stan poprzedni, zmianę danych, widoczny komunikat, położenie fokusu i możliwy kolejny ruch. Uwzględnij ładowanie, brak danych, pusty filtr, brak uprawnień, odrzucenie zapisu i nieznany wynik, gdy dotyczą zadania.

- Oddziel szkic od potwierdzonego zapisu. Zachowaj wpisane wartości przy poprawialnym błędzie. Po utracie odpowiedzi sprawdź stan istniejącej operacji. Odrzuć spóźnioną odpowiedź dla innego obiektu. Nie sygnalizuj sukcesu na podstawie kliknięcia.
- Zachowaj identyfikator, filtr, przewinięcie i element wywołujący. Po powrocie przywróć fokus na tym elemencie, a po jego usunięciu na logicznym sąsiedzie lub nagłówku wyników. Oznacz błąd przy czynności i ogłoś zmianę bez wielokrotnego odczytu.
- Użyj semantycznych kontrolek hosta z nazwą i widocznym fokusem. Obsłuż klawiaturę, dotyk oraz kierunki i potwierdzenie pilota stosownie do platformy. Zapewnij równoważną ścieżkę bez gestu, np. wybór pozycji, ruch o miejsce, zatwierdzenie lub anulowanie. Zachowaj tożsamość przenoszonego elementu, ogłoś nową pozycję i granice. Sprawdź odmowę zapisu i odtworzenie kolejności.

## Dopasuj i sprawdź

Stosuj logiczne kierunki i język treści. Dla RTL sprawdź naturalny układ adresu z liczbami i interpunkcją, odizoluj identyfikator LTR oraz sformatowaną lokalnie kwotę z walutą. Zachowaj kolejność znaków przy kopiowaniu. Zweryfikuj kierunek ikony powrotu, sens akcji, kolejność odczytu i tabulacji. Użyj długich tłumaczeń, powiększenia i małej szerokości.

Uruchom widok i przejdź główną ścieżkę dostępnymi metodami. Sprawdź przerwanie animacji, ograniczenie ruchu, stabilność układu i reakcję przy większej liczbie danych. Zmierz przed optymalizacją. Zapisz platformę, wersję, rozmiar, dane, oczekiwany i zaobserwowany wynik oraz ograniczenia. Zrzut pokazuje wygląd. Zachowanie potwierdź próbą interakcji. Jeśli zamówiono tylko plan, podaj procedurę bez deklaracji wykonania.
