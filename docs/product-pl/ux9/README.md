# UX9 · Sprzedaż

02.01.2027 · [Roadmapa](../../roadmap.md) · [Inwentaryzacja](../ux-ekrany.md#ux9) · [S1 i S2](../sprzedaz.md)

W pilocie CRM otwórz **Sprzedaż** pod `/crm/#sales`. Kliknij kwotę w kolumnie, aby zobaczyć listę szans składających się na sumę w tej walucie. Tytuł prowadzi do karty szansy. Kliknięcie miniatury w galerii otwiera pełny obraz.

### 29 · Sprzedaż · tablica

|Motyw|Makieta|Chromium|Pełny ekran telefonu|Różnica na komputerze|
|---|---|---|---|---:|
|Jasny|[![Makieta 29](./29-light.png)](./29-light.png)|[![Pilot 29](render/29-light-desktop.png)](render/29-light-desktop.png)|[390 px](render/29-light-390.png)|9,43%|
|Ciemny|[![Makieta 29](./29-dark.png)](./29-dark.png)|[![Pilot 29](render/29-dark-desktop.png)](render/29-dark-desktop.png)|[390 px](render/29-dark-390.png)|10,41%|

### 30 · Szanse · lista i etapy

|Motyw|Makieta|Chromium|Pełny ekran telefonu|Różnica na komputerze|
|---|---|---|---|---:|
|Jasny|[![Makieta 30](./30-light.png)](./30-light.png)|[![Pilot 30](render/30-light-desktop.png)](render/30-light-desktop.png)|[390 px](render/30-light-390.png)|12,29%|
|Ciemny|[![Makieta 30](./30-dark.png)](./30-dark.png)|[![Pilot 30](render/30-dark-desktop.png)](render/30-dark-desktop.png)|[390 px](render/30-dark-390.png)|11,60%|

### 31 · Szansa sprzedaży

|Motyw|Makieta|Chromium|Pełny ekran telefonu|Różnica na komputerze|
|---|---|---|---|---:|
|Jasny|[![Makieta 31](./31-light.png)](./31-light.png)|[![Pilot 31](render/31-light-desktop.png)](render/31-light-desktop.png)|[390 px](render/31-light-390.png)|8,91%|
|Ciemny|[![Makieta 31](./31-dark.png)](./31-dark.png)|[![Pilot 31](render/31-dark-desktop.png)](render/31-dark-desktop.png)|[390 px](render/31-dark-390.png)|6,83%|

## Jak czytać wynik

Odbiór 1:1 pozostaje otwarty. W każdej z sześciu par występują różnice. Porównanie obejmuje wspólny obszar w natywnej rozdzielczości bez skalowania. Liczymy piksele, dla których różnica w co najmniej jednym kanale RGB przekracza 40. Wynik obejmuje też tekst i dane. Generator pokazał różne kwoty, terminy i kolejność na tablicy i liście. W przeglądarce użyliśmy jednego zestawu 14 przykładowych szans i sum obliczonych z kart. Widoczne różnice obejmują krój i pozycje tekstu, wysokości wierszy, kolory oraz natywne kontrolki wyboru etapu.

## Weryfikacja

W katalogu `frontend` z zainstalowanymi zależnościami i Chromium uruchom kolejno `node tests/visual/ux9.cjs` i `node tests/visual/ux9-diff.cjs`. Zrzuty powstają w `test-results/ux9`.

Dodatkowo uruchom `UX9_MOBILE=1 node tests/visual/ux9.cjs`. Ten wariant przeszedł w Chromium przy 320 px ze zmianą kolorów systemu na każdym ekranie. Do zmiany etapu służy menu ••• na karcie. Przeciąganie między kolumnami sprawdzono na komputerze. Przy 320 px próba przeciągnięcia do kolumny poza ekranem nie przeniosła karty.

- Chromium z symulowanym API, jasny i ciemny motyw. 72 próby bez przewijania strony w poziomie. Szerokości 320, 360, 390, 768, 900, 1024, 1100, 1440, 1920, 2560, 3840 px oraz szerokość danej makiety. Na małym ekranie kolumny przechodzą w pionowy układ, a wiersze mają dwie kolumny. Animacje wejścia i przesunięcia kart uwzględniają ograniczenie ruchu.
- Przeciąganie, zmiana etapu z menu i listy, konflikt wersji, przejście z sumy do filtra, wypadnięcie z filtra, paginacja, utworzenie szansy, zadanie z wymaganym wykonawcą, ukończenie zadania, przegrana z powodem, ponowne otwarcie, wygrana i tryb odczytu. Przeszły też scenariusze UX5–UX8.
- API pobiera partie po 100 szans. Obliczenie sum wymaga pobrania wszystkich partii. Backend ogranicza widoczność zadań i odnośnika do rozmowy źródłowej. Karta pokazuje do 10 otwartych zadań i do 100 zdarzeń. UX9 korzysta z istniejącego schematu bazy.

## Zakres odbioru

Pilot ma jeden lejek ze stałymi etapami. Przy zamknięciu zapisuje datę w istniejącym polu `expected_close`, a otwarte zadania pozostają w planie. Edycja definicji etapów, prawdopodobieństwo, nieznana wartość i archiwizacja wymagają dalszych prac. Pozostaje próba na rzeczywistym koncie z motywem systemowym i z dużym zbiorem danych oraz odbiór wizualny.
