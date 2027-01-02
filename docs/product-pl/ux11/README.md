# UX11 · Automatyzacje i raporty

02.01.2027 · [Roadmapa](../../roadmap.md) · [Inwentaryzacja](../ux-ekrany.md#ux11) · [Wymagania R1–R3](../reguly.md) · [Kod pilota](../../../frontend/public/crm/insights.js) · [API](../../../backend/sales/insights.py)

Po zalogowaniu otwórz **Automatyzacje** lub **Raporty** w bocznym menu pilota CRM. Zrzuty przedstawiają kontrolowane dane testowe. Kliknięcie miniatury otwiera pełny obraz. Wąski ekran pokazuje listę nad szczegółami, filtry w dwóch kolumnach i rzadsze etykiety dat. Przy wielu walutach można przewijać samą tabelę. Ruch paneli i słupków respektuje systemowe ograniczenie animacji.

## Porównanie

Wszystkie obrazy na komputerze mają 1584 × 993 px. Pomiar obejmuje cały obraz bez skalowania. Piksel liczymy jeden raz, gdy przynajmniej jeden z kanałów RGB różni się o więcej niż 40. Wynik uwzględnia wartości danych, wysokości słupków, kroje pisma, położenie kontrolek i kolory. Nie mierzy procentu ukończenia prac. **Żadna z 10 par nie jest identyczna.** Pozostają różnice w wierszach, typografii, legendach i wykresach. Zachowano wspólną nawigację pilota i działające elementy, m.in. kopiowanie reguły, opis zakresu i filtr autora.

### 35 · Automatyzacje

|Motyw|Makieta|Chromium|Telefon|Różnica na komputerze|
|---|---|---|---|---:|
|Jasny|[![Makieta 35](./35-light.png)](./35-light.png)|[![Pilot 35](render/35-light-desktop.png)](render/35-light-desktop.png)|[390 px](render/35-light-390.png)|7,15%|
|Ciemny|[![Makieta 35](./35-dark.png)](./35-dark.png)|[![Pilot 35](render/35-dark-desktop.png)](render/35-dark-desktop.png)|[390 px](render/35-dark-390.png)|8,48%|

### 36 · Decyzje i wykonania

|Motyw|Makieta|Chromium|Telefon|Różnica na komputerze|
|---|---|---|---|---:|
|Jasny|[![Makieta 36](./36-light.png)](./36-light.png)|[![Pilot 36](render/36-light-desktop.png)](render/36-light-desktop.png)|[390 px](render/36-light-390.png)|7,74%|
|Ciemny|[![Makieta 36](./36-dark.png)](./36-dark.png)|[![Pilot 36](render/36-dark-desktop.png)](render/36-dark-desktop.png)|[390 px](render/36-dark-390.png)|7,88%|

### 37 · Raport kampanii

|Motyw|Makieta|Chromium|Telefon|Różnica na komputerze|
|---|---|---|---|---:|
|Jasny|[![Makieta 37](./37-light.png)](./37-light.png)|[![Pilot 37](render/37-light-desktop.png)](render/37-light-desktop.png)|[390 px](render/37-light-390.png)|10,85%|
|Ciemny|[![Makieta 37](./37-dark.png)](./37-dark.png)|[![Pilot 37](render/37-dark-desktop.png)](render/37-dark-desktop.png)|[390 px](render/37-dark-390.png)|12,60%|

### 38 · Raporty operacyjne

|Motyw|Makieta|Chromium|Telefon|Różnica na komputerze|
|---|---|---|---|---:|
|Jasny|[![Makieta 38](./38-light.png)](./38-light.png)|[![Pilot 38](render/38-light-desktop.png)](render/38-light-desktop.png)|[390 px](render/38-light-390.png)|9,40%|
|Ciemny|[![Makieta 38](./38-dark.png)](./38-dark.png)|[![Pilot 38](render/38-dark-desktop.png)](render/38-dark-desktop.png)|[390 px](render/38-dark-390.png)|14,79%|

### 39 · Raport sprzedaży

|Motyw|Makieta|Chromium|Telefon|Różnica na komputerze|
|---|---|---|---|---:|
|Jasny|[![Makieta 39](./39-light.png)](./39-light.png)|[![Pilot 39](render/39-light-desktop.png)](render/39-light-desktop.png)|[390 px](render/39-light-390.png)|11,16%|
|Ciemny|[![Makieta 39](./39-dark.png)](./39-dark.png)|[![Pilot 39](render/39-dark-desktop.png)](render/39-dark-desktop.png)|[390 px](render/39-dark-390.png)|14,20%|

## Jak sprawdzić

1. W `/crm/#rules` jako administrator lub właściciel zapisz wyłączoną regułę dla etapu Oferta. Sprawdź symulację na szansie. Test nie tworzy zadania. Włącz regułę i dopiero wtedy przenieś szansę do Oferty.
2. W `/crm/#decisions` użyj **Sprawdź zdarzenia**. Zatwierdzenie tworzy zadanie dla opiekuna, odmowa wymaga powodu. Sprawdź wynik w zakładce Wykonania i w Planie. Ponowne skanowanie pomija to samo zdarzenie dla tej reguły. Zmiana wersji i wstrzymanie wygaszają oczekujące decyzje. Gdy ktoś rozstrzygnie sprawę wcześniej, widok po konflikcie odczytuje bieżący wynik.
3. W `/crm/#reports` ustaw okres, kampanię, skrzynkę lub krok. Przyjęcia dotyczą prób rozpoczętych w okresie UTC. Udział to jedna para kampania–kontakt z przyjętą wysyłką. Odpowiedź powiązana z przyjętą wysyłką do końca okresu liczy się raz na udział. Wyników kroków nie sumuje się do liczby osób. Brak śledzenia daje „Nie mierzono”, zerowy mianownik daje „Brak podstaw”.
4. W `/crm/#operations` sprawdź próby rozpoczęte w okresie UTC, również poza kampaniami. Kliknij słupek i przejdź na kolejną stronę tabeli. Bieżący okres, wynik nieznany lub trwająca próba oznaczają dane niepełne. Eksport zawiera oznaczenie zakresu przy każdym wierszu. Serwer sprawdza prawo eksportu i dostęp do skrzynek. Wyszukiwanie w obu raportach wysyłek zawęża tabelę i jej CSV, a filtry formularza dotyczą także wykresu i podsumowania.
5. W `/crm/#pipeline` zmień opiekuna i walutę. Wybierz kwotę, by przejść do listy szans. Każda szansa występuje raz. To stan bieżący, a wykres pokazuje jedną walutę. CSV obejmuje wszystkie odfiltrowane pozycje.

## Zakres odbioru

- Pilot korzysta z istniejącego dziennika aktywności, uprawnień i modeli. Nie zmieniono schematu. Zasady dotyczą utworzenia szansy lub wejścia do etapu i propozycji zadania po akceptacji. Administrator uruchamia skan ręcznie. Limit obowiązuje w jednym skanowaniu. Pozostałe role mają wgląd w reguły i decyzje.
- Dalsze prace R1–R2 obejmują pozostałe wyzwalacze i działania, warunki wielokrotne, obsługę w tle, limity dobowe i pełną historię konfiguracji. Powtórzenie istniejącego otwartego zadania bez wątku na tej samej szansie i o tym samym tytule jest blokowane.
- Dalsze prace R3 obejmują m.in. porównania okresów, rozróżnienie automatycznych odpowiedzi w źródle, warianty i klasyfikację odpowiedzi według wpływu. Pilot wykorzystuje istniejące zdarzenia `replied`. Rekord próby nie przechowuje wykonawcy. W raporcie operacyjnym można filtrować po autorze kampanii. Trzeba jeszcze zweryfikować kompletność sygnałów od dostawców.

## Powtarzalne próby

W katalogu `frontend` z Playwright, Chromium i pngjs uruchom kolejno

```sh
node tests/visual/ux11.cjs
UX11_MOBILE=1 node tests/visual/ux11.cjs
node tests/visual/ux11-diff.cjs
```

Próby przeglądarkowe podstawiają odpowiedzi API. Test obejmuje motywy jasny i ciemny przy 320, 360, 390, 768, 900, 1024, 1100, 1440, 1584, 1920, 2560 i 3840 px. Sprawdza szerokość dokumentu, pasek filtrów na komputerze, symulację, wstrzymanie, formularz kopii, zapis wyłączonej reguły, obowiązkowy powód, akceptację, konflikt dwóch decyzji, historię, szczegóły z wykresów, stronicowanie, walutę, zabezpieczenie CSV przed formułami, uprawnienia obserwatora i ograniczenie ruchu. Drugi przebieg sprawdza zmianę kolorów systemu przy 320 px. Testy serwera są oddzielnie w [test_insights.py](../../../backend/tests/test_insights.py). Pełny test na żywych danych dostawców i odbiór wizualny pozostają otwarte.
