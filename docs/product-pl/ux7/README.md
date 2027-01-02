# UX7 · Kampanie i kolejka wysyłek

02.01.2027 · [Roadmapa](../../roadmap.md) · [Inwentaryzacja](../ux-ekrany.md#ux7) · [Wymagania](../kampanie.md)

Pilot CRM zaczyna się pod `/crm/#campaigns`. Przed użyciem wykonaj migracje Django, w tym `maildesk.0003_batch`. Kod i materiały są w repozytorium. Odbiór 1:1 pozostaje otwarty.

![Przegląd kampanii w działającym pilocie z danymi testowymi](render/20-dark-desktop.png)

## Porównanie w obu motywach

|Ekran|Motyw|Wzorzec|Chromium|390 px|Różnica na pulpicie|
|---|---|---|---|---|---:|
|18 · Kampanie|Jasny|[Makieta](18-light.png)|[Pulpit](render/18-light-desktop.png)|[Telefon](render/18-light-390.png)|9,49%|
|18 · Kampanie|Ciemny|[Makieta](18-dark.png)|[Pulpit](render/18-dark-desktop.png)|[Telefon](render/18-dark-390.png)|9,85%|
|20 · Przegląd kampanii|Jasny|[Makieta](20-light.png)|[Pulpit](render/20-light-desktop.png)|[Telefon](render/20-light-390.png)|8,97%|
|20 · Przegląd kampanii|Ciemny|[Makieta](20-dark.png)|[Pulpit](render/20-dark-desktop.png)|[Telefon](render/20-dark-390.png)|9,50%|
|03 · Odbiorcy|Jasny|[Makieta](03-light.png)|[Pulpit](render/03-light-desktop.png)|[Telefon](render/03-light-390.png)|8,73%|
|03 · Odbiorcy|Ciemny|[Makieta](03-dark.png)|[Pulpit](render/03-dark-desktop.png)|[Telefon](render/03-dark-390.png)|9,69%|
|26 · Kolejka wysyłek|Jasny|[Makieta](26-light.png)|[Pulpit](render/26-light-desktop.png)|[Telefon](render/26-light-390.png)|10,13%|
|26 · Kolejka wysyłek|Ciemny|[Makieta](26-dark.png)|[Pulpit](render/26-dark-desktop.png)|[Telefon](render/26-dark-390.png)|9,91%|
|27 · Nieznany wynik wysyłki|Jasny|[Makieta](27-light.png)|[Pulpit](render/27-light-desktop.png)|[Telefon](render/27-light-390.png)|13,78%|
|27 · Nieznany wynik wysyłki|Ciemny|[Makieta](27-dark.png)|[Pulpit](render/27-dark-desktop.png)|[Telefon](render/27-dark-390.png)|11,17%|

Pomiar obejmuje wspólny obszar obrazów bez skalowania. Piksel liczy się raz, gdy różnica w którymkolwiek kanale RGB przekracza 40. Wynik opisuje różnice obrazu. Wszystkie 10 par różni się m.in. rasteryzacją tekstu, ikonami, odstępami i danymi. Na 27 pozostaje otwarta rzeczywista kolejka z filtrami, podczas gdy wygenerowana makieta zmienia tabelę pod oknem. Na 18 szkice bez prób mają zerowy postęp. Na 20 termin wynika z ograniczeń kampanii i może powtarzać się w kilku wierszach.

## Jak sprawdzić

- **18** · Wybierz skrzynkę, stan i prowadzącego (autora kampanii). Wiersz otwiera `#campaign/<id>`. Lista ma 11 pozycji na stronie.
- **20** · Kliknięcie licznika otwiera przefiltrowanych odbiorców. Osoba może mieć przyjęty pierwszy krok i jednocześnie oczekiwać na następny. Przegląd pokazuje do siedmiu oczekujących pierwszych kroków. Godzina jest dolną granicą dla kampanii. Kolejność i indywidualne godziny wysyłek nie są gwarantowane. Nowa partia ma własny szkic i własne liczniki. Samo utworzenie partii nie uruchamia wysyłki.
- **03** · Na `#audience/<id>` wybierz język, stan lub wyszukaj odbiorcę. Zaznaczenie strony obejmuje do 10 osób. Wykluczanie jest dostępne w nieprzygotowanym szkicu. Listę odbiorców przeglądarka pobiera w całości, co wymaga dalszego pomiaru dla dużych kampanii.
- **26** · Otwórz `#queue` lub `#queue/<id>`. Filtr dnia korzysta ze strefy Europe/Warsaw. Wiersz pokazuje czas próby lub utworzenia zlecenia. Okno wysyłki obowiązuje w strefie kampanii. Lista obejmuje zlecenia dostępnych kampanii. Sprawdź również komunikaty pauzy, odbioru poczty i limitu.
- **27** · Wybierz „Sprawdź” przy nieznanym wyniku. „Nadal nie wiem” pozostawia sprawę otwartą. Administrator lub właściciel podaje decyzję i dowód, a po wygaśnięciu potwierdzenia tożsamości ponownie się uwierzytelnia. Zapis dodaje notatkę weryfikacji. Nie zmienia historycznego wyniku dostawcy i nie ponawia wysyłki.

„Nowa kampania” i „Przygotowanie” dostępnego szkicu otwierają [kreator UX8](../ux8/README.md). Dla działających kampanii zachowano poprzednią kartę.

## Powtarzalna kontrola

Z katalogu `frontend` z zainstalowanymi zależnościami i Chromium uruchom kolejno `node tests/visual/ux7.cjs` i `node tests/visual/ux7-diff.cjs`. Można wskazać przeglądarkę przez `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`. Zrzuty powstają w `test-results/ux7`.

Lokalnie przeszło 100 kontroli szerokości dokumentu w Chromium. Każdy motyw i ekran sprawdzono przy 320, 360, 390, 768, 900, 1024, 1100, 1440, 1920 px oraz szerokości pulpitu 1585 lub 1561 px. Na telefonie wiersze mają kilka linii. Animacje wejścia i postępu respektują ograniczenie ruchu. Próby objęły też filtry, wybór grupowy, pauzę, partię, wykluczenie, weryfikację wyniku i dostęp do odczytu. Przeszły regresje UX5 i UX6.

Przeglądarka korzystała z symulowanych odpowiedzi API. Testy Django osobno obejmują uprawnienia skrzynek i operacje na partiach. Pozostają próby z trwałymi danymi w zalogowanym CRM, w tym sprawdzenie uprawnień po zmianie roli, pełnego planu godzin, zachowania po wyczerpaniu limitu i zestawienia z wynikami dostawcy. Nie wysyłano poczty.
