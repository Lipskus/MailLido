# UX4 · Dzisiaj, wyszukiwanie i pierwszy dzień

02.01.2027 · [Roadmapa](../../../roadmap.md) · [Spis UX](../../ux-ekrany.md) · [Kierunek A + C](../README.md)

W pilocie **/crm/** wybierz **Dzisiaj**. Szukaj i dzwonek otwierają ten sam panel z fokusem w odpowiedniej części. „Pierwszy dzień” jest w menu konta i w „Nowe”. Na telefonie menu konta znajdziesz po rozwinięciu nawigacji. Adresy bezpośrednie to `/crm/#today`, `/crm/#search` i `/crm/#first`. Dotychczasowy ekran `/#today` z planem zadań pozostaje dostępny.

## Realny widok w Chromium

![Pulpit z otwartą odpowiedzią](render/04-dark-1586.png)

![Wyszukiwanie i przypomnienia w panelu nad kolejką](render/58-light-1586.png)

![Cztery kroki konfiguracji w panelu nad pulpitem](render/65-dark-1586.png)

## Zestawienie sześciu par

|Ekran|Makieta|1586 × 992|390 × 840¹|Różnice > 40|
|---|---|---|---|---:|
|04 · jasny|[Wzorzec](../dzisiaj-jasny.png)|[Chromium](render/04-light-1586.png)|[Telefon](render/04-light-390.png)|9,98%|
|04 · ciemny|[Wzorzec](../dzisiaj-ciemny.png)|[Chromium](render/04-dark-1586.png)|[Telefon](render/04-dark-390.png)|11,75%|
|58 · jasny|[Wzorzec](58-light.png)|[Chromium](render/58-light-1586.png)|[Telefon](render/58-light-390.png)|10,92%|
|58 · ciemny|[Wzorzec](58-dark.png)|[Chromium](render/58-dark-1586.png)|[Telefon](render/58-dark-390.png)|10,41%|
|65 · jasny|[Wzorzec](65-light.png)|[Chromium](render/65-light-1586.png)|[Telefon](render/65-light-390.png)|11,13%|
|65 · ciemny|[Wzorzec](65-dark.png)|[Chromium](render/65-dark-1586.png)|[Telefon](render/65-dark-390.png)|9,98%|

¹ Na telefonie 04 obejmuje pełną przewijaną stronę, 58 i 65 pokazują kadr. Telefon sprawdzamy funkcjonalnie. Pomiar pikseli dotyczy całego kadru komputerowego, łącznie z tłem za panelem. Porównujemy wspólny obszar od lewego górnego rogu, bez skalowania. Próg przekracza różnica powyżej 40 w co najmniej jednym kanale RGB. Dwa ciemne wzorce 58 i 65 mają szerokość 1585 px. Pozostałe porównania obejmują 1586 × 992 px.

**Odbiór 1:1 pozostaje otwarty.** Wszystkie pary różnią się. Widać m.in. różnice w logo, kroju liter, pozycjach separatorów, kolorach awatarów i odstępach. Zachowano produkcyjne logo oraz tę samą geometrię po przełączeniu motywu. Zwykła odpowiedź obsługuje tekst i załącznik. Pominięto formatowanie HTML zgodnie z [regułami poczty](../../f1/przeglad.md). W 65 pozostaje jawne „Pomiń na razie”.

## Decyzja o gęstości

04 zostaje głównym widokiem. 58 i 65 korzystają z natywnego okna dialogowego w tej samej karcie. Maksymalna szerokość paneli wynosi odpowiednio 880 i 852 px. Ich wysokość zależy od treści. Na wąskim ekranie sekcje układają się pionowo. Dzwonek pokazuje najpierw powiadomienia. Pulpit i zaznaczenie pozostają pod panelem. Esc, przycisk zamykania lub kliknięcie tła zamykają panel. Wstecz po otwarciu z pulpitu wraca do kolejki. Otwarcie edytora i panelu trwa 180 ms, a preferencja ograniczenia ruchu wyłącza animacje.

[Archiwum wcześniejszych makiet pełnoekranowych](archive/) służy wyłącznie do porównania decyzji.

## Próby i granice

- Chromium 131, fikcyjne dane, odpowiedzi HTTP przechwycone przez Playwright. Sprawdzono szerokość dokumentu i otwartego dialogu dla 320, 360, 390, 768, 900, 1024, 1100, 1440, 1586 i 1920 px w obu motywach. 60 kombinacji bez poziomego przepełnienia.
- Test obejmuje zmianę motywu, historię wyszukiwania, potwierdzenie przypomnienia, zamknięcie panelu trzema drogami, zmianę kroku, pominięcie, zachowanie tego samego edytora i szkicu, ograniczenie ruchu, jedną próbną wysyłkę do atrapy, menu mobilne, nieprzypisane rozmowy, obserwatora i utratę dostępu do skrzynek. Przeszedł też dotychczasowy test wizualny Kontaktów.
- Kontrola dotyczy pilota. Nie potwierdza rzeczywistej wysyłki, połączenia z dostawcą, trwałości szkicu po przeładowaniu, pracy wielosesyjnej, powiększenia 200% ani wszystkich przypadków W06–W08. Dane nie wychodziły do odbiorców.
- 04 pokazuje przegląd udostępniony przez API, w tym do 20 ostatnich wątków, do 5 sprawdzanych ofert i pierwszą stronę kampanii. „Nieprzypisane” liczy pozycje w tym przeglądzie. „Plan wysyłki” sumuje wiadomości w kolejce z tej strony. „Odbiór” pokazuje najnowszy czas kontroli synchronizacji. Odłożenie na godzinę i roboczy tekst pozostają w tej karcie. „Zamknij” wymaga potwierdzenia archiwizacji.
- 58 obejmuje kontakty, rozmowy i kampanie. Historia jest lokalna dla bieżącego pulpitu. „Prace w tle” obejmują rejestr wysyłek. Pełny dziennik powiadomień, wszystkie procesy w tle i zbiorcze oznaczanie pozostają otwarte. 65 wykorzystuje stan konfiguracji i zespołu. Zakończenie testów połączeń nie dowodzi doręczenia wiadomości.

W katalogu `frontend` uruchom [próbę interfejsu](../../../../frontend/tests/visual/ux4.cjs) przez `node tests/visual/ux4.cjs` z Playwright i Chromium. Można wskazać plik przeglądarki przez `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`. Następnie [porównaj PNG](../../../../frontend/tests/visual/ux4-diff.cjs) przez `node tests/visual/ux4-diff.cjs` w środowisku z modułem pngjs. Zrzuty trafiają do `frontend/test-results/ux4`.
