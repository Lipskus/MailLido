# MailLido · UX6 · edytor, materiały i szablony

02.01.2027 · [Roadmapa](../../roadmap.md) · [Inwentaryzacja](../ux-ekrany.md#ux6) · [P3 i P4](../poczta.md) · [K10](../kampanie.md)

![Nowa wiadomość w pilocie CRM](render/14-dark-1586.png)

|Ekran|Motyw|Makieta|1586 × 992|390 × 840|Różnica na komputerze|
|---|---|---|---|---|---:|
|14 · Nowa wiadomość|Jasny|[Wzorzec](14-light.png)|[Komputer](render/14-light-1586.png)|[Telefon](render/14-light-390.png)|8,03%|
|14 · Nowa wiadomość|Ciemny|[Wzorzec](14-dark.png)|[Komputer](render/14-dark-1586.png)|[Telefon](render/14-dark-390.png)|7,62%|
|15 · Materiały|Jasny|[Wzorzec](15-light.png)|[Komputer](render/15-light-1586.png)|[Telefon](render/15-light-390.png) · [Podgląd](render/15-light-detail.png)|9,46%|
|15 · Materiały|Ciemny|[Wzorzec](15-dark.png)|[Komputer](render/15-dark-1586.png)|[Telefon](render/15-dark-390.png) · [Podgląd](render/15-dark-detail.png)|8,96%|
|28 · Szablony|Jasny|[Wzorzec](28-light.png)|[Komputer](render/28-light-1586.png)|[Telefon](render/28-light-390.png) · [Podgląd](render/28-light-detail.png)|6,74%|
|28 · Szablony|Ciemny|[Wzorzec](28-dark.png)|[Komputer](render/28-dark-1586.png)|[Telefon](render/28-dark-390.png) · [Podgląd](render/28-dark-detail.png)|6,39%|

## Uruchomienie i próba

Po wdrożeniu migracji Django `maildesk.0002_library` otwórz pilot pod `/crm/#mail` i wybierz **Napisz**. Motyw jasny, ciemny lub systemowy wynika z ustawienia konta. Istniejąca odpowiedź w wątku UX5 zachowuje kompaktowy układ.

1. **14** · `/crm/#compose`. Ustaw skrzynkę, cel i język. Wpisz Do, DW, UDW, temat i tekst. Odczekaj chwilę do zapisu lub zapisz ręcznie. Otwórz szkic na drugim urządzeniu. Konflikt pozwala skopiować tekst i adresatów do osobnego szkicu bez plików. Załączniki można wybrać lub przeciągnąć. Limit wynosi 5 MiB na plik i 7 MiB na wiadomość, do 20 plików. Wysyłka wymaga potwierdzenia. Przy nieznanym wyniku sprawdź kolejkę. Taki sam temat w kolejce nie dowodzi tożsamości zlecenia.
2. **15** · `/crm/#materials`. Dodaj prywatny plik PDF lub TXT z opisem i językiem. Publikacja zespołowa jest dostępna dla administratora lub właściciela. Dodaj nową wersję z menu wiersza, wybierz starszą i dołącz ją do szkicu. Zapisana kopia ma wskazanie wersji. Wycofanie blokuje użycie przy kolejnym zleceniu wysyłki. Usunięcie załącznika ze szkicu nie usuwa oryginału.
3. **28** · `/crm/#templates`. Utwórz szablon i dodaj wersję językową przez Edytuj. Otwórz starszą wersję i skopiuj lub zapisz jako kolejną. Zmiana języka bez tłumaczenia zachowuje treść. Wstawienie do niepustego szkicu wymaga potwierdzenia. Kolejne zmiany oryginału nie zmieniają kopii.

Na komputerze listy pozostają przy podglądzie, a ustawienia i szkice przy tekście. Poniżej 900 px edytor układa sekcje pionowo. W bibliotekach przycisk powrotu lub Escape odsłania listę. Przejścia 160 ms uwzględniają preferencję ograniczenia ruchu.

## Wyniki i granice

- [Foundation 9/9 dla zaplecza](https://github.com/Lipskus/MailLido/actions/runs/53314676439) · [kod interfejsu](https://github.com/Lipskus/MailLido/commit/71d68fc2fe246b910674f77033ef6db309e415d7) · [kontrole interfejsu](https://github.com/Lipskus/MailLido/actions/runs/53316118256) · [prototyp](https://github.com/Lipskus/MailLido/actions/runs/53316118279).
- Lokalny Chromium z symulowanym API. Bez poziomego przewijania dokumentu dla 320, 360, 390, 768, 900, 1024, 1100, 1440, 1920 i 1586 px w obu motywach na trzech ekranach. Sprawdzono wstawianie, brak tłumaczenia, wybór pliku z biblioteki, usunięcie i dodanie dwóch załączników, DW i UDW, żądanie wysyłki, konflikt zapisu, kopię szkicu, tworzenie szablonu, ograniczenie ruchu, mobilny powrót i rolę tylko do odczytu. Regresja UX5 przeszła osobno.
- **Odbiór 1:1 otwarty.** Pomiar obejmuje wspólny obszar bez skalowania. Liczy piksele z różnicą ponad 40 w co najmniej jednym kanale RGB. Część wzorców ma 1585 px szerokości. Różnice dotyczą typografii, ikon, wymiarów pól i odstępów. W edytorze jest też wskazówka o limitach, a stan braku śledzenia jest informacją o korespondencji. Pilot rozróżnia folder prywatny i zespołowy. Makiety ilustrują dodatkowe kategorie.
- Przed pełnym odbiorem pozostają próby na trwałych kontach, rzeczywistej poczcie i urządzeniach. Biblioteka sprawdza typ i rozmiar, nie skanuje antywirusowo. Kwarantanna, podgląd zawartości PDF, dodatkowe foldery, porównanie zmian szablonu, zmienne, integracja z kreatorem kampanii, formatowanie tekstu, planowanie, przypomnienie przy braku odpowiedzi i pełne uzgadnianie wyniku K9 pozostają otwarte. Nie przełączono głównego klienta ani serwera produkcyjnego.

Z katalogu frontend, z Playwright, Chromium i pngjs, uruchom kolejno

```sh
node tests/visual/ux6.cjs
node tests/visual/ux6-diff.cjs
node tests/visual/ux5.cjs
```

Dla własnego Chromium ustaw PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH. Wyniki lokalne są w test-results/ux6.
