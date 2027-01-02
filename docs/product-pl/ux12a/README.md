# UX12a · Integracje i API

02.01.2027 · [Roadmapa](../../roadmap.md) · [Inwentaryzacja](../ux-ekrany.md#ux12a) · [R4](../reguly.md) · [Widoki](../../../frontend/public/crm/connections.js) · [API](../../../backend/integrations/views.py)

W bocznym menu pilota CRM wybierz **Integracje**. Trzy zakładki korzystają ze wspólnej listy i panelu szczegółów. Na telefonie panel przenosi się pod listę, a wybór wiersza przenosi do niego fokus. Przejścia panelu, dialogów i komunikatów o kolizji uwzględniają systemowe ograniczenie animacji.

## Porównanie

Wzorce z generatora i zrzuty aplikacji mają po 1584 × 993 px. Kliknij miniaturę, aby zobaczyć pełny obraz. Kolumna telefonu prowadzi do zrzutów całej strony przy szerokości 390 px.

### 40 · Integracje

|Motyw|Makieta|Chromium|Telefon|Różnica na komputerze|
|---|---|---|---|---:|
|Jasny|[![Makieta 40](./40-light.png)](./40-light.png)|[![Pilot 40](render/40-light-desktop.png)](render/40-light-desktop.png)|[390 px](render/40-light-390.png)|5,30%|
|Ciemny|[![Makieta 40](./40-dark.png)](./40-dark.png)|[![Pilot 40](render/40-dark-desktop.png)](render/40-dark-desktop.png)|[390 px](render/40-dark-390.png)|6,90%|

### 41 · Dostęp API

|Motyw|Makieta|Chromium|Telefon|Różnica na komputerze|
|---|---|---|---|---:|
|Jasny|[![Makieta 41](./41-light.png)](./41-light.png)|[![Pilot 41](render/41-light-desktop.png)](render/41-light-desktop.png)|[390 px](render/41-light-390.png)|5,98%|
|Ciemny|[![Makieta 41](./41-dark.png)](./41-dark.png)|[![Pilot 41](render/41-dark-desktop.png)](render/41-dark-desktop.png)|[390 px](render/41-dark-390.png)|7,25%|

### 42 · Kalendarze zewnętrzne

|Motyw|Makieta|Chromium|Telefon|Różnica na komputerze|
|---|---|---|---|---:|
|Jasny|[![Makieta 42](./42-light.png)](./42-light.png)|[![Pilot 42](render/42-light-desktop.png)](render/42-light-desktop.png)|[390 px](render/42-light-390.png)|5,68%|
|Ciemny|[![Makieta 42](./42-dark.png)](./42-dark.png)|[![Pilot 42](render/42-dark-desktop.png)](render/42-dark-desktop.png)|[390 px](render/42-dark-390.png)|7,03%|

Różnica oznacza udział pikseli, w których co najmniej jeden kanał RGB różni się o więcej niż 40. Porównanie obejmuje cały obraz bez skalowania. Żadna para nie jest identyczna. Widać różnice w typografii, położeniu linii, ikonach i niektórych danych. Pilot zachowuje te same dane po zmianie motywu, również tam, gdzie generator zmienił godziny lub identyfikatory. Aktywny webhook ma dodatkowy przycisk wysłania wyniku. Odbiór 1:1 pozostaje otwarty.

## Uruchomienie i uprawnienia

Aplikacja Django `integrations` dodaje jedną tabelę przez [0001_initial.py](../../../backend/integrations/migrations/0001_initial.py) w standardowym kroku `manage.py migrate`. Nie przenosi istniejących danych. Konfiguracje należą do zalogowanego użytkownika. Klucze i webhooki wymagają roli właściciela lub administratora. Kalendarze użytkownik przechowuje na swoim koncie. Obserwator ma tylko podgląd własnej listy.

### 40 · Połączenia

- Trasa `/crm/#integrations`. Proces Django czyta zmienną środowiskową `MAILLIDO_WEBHOOKS` z obiektem JSON, np. `{"n8n":"https://receiver.example.invalid/test"}`. To fikcyjny adres. W konfiguracji serwera należy wskazać zaufany endpoint HTTPS. Przy braku konfiguracji panel wyjaśnia, dlaczego lista odbiorców jest pusta. Adresy pozostają po stronie serwera.
- Wybierz alias, nazwę i licznik. Po zapisie wybierz **Testuj**. Odbiorca dostaje JSON zawierający identyfikator próby, nazwę zdarzenia, fikcyjną liczbę 3 i znacznik `test`. Przekierowania nie są obsługiwane. W historii ostatnich 30 prób widać czas, rodzaj próby i kod HTTP lub brak odpowiedzi, bez treści zwrotnej.
- Wynik 2xx pozwala włączyć ręczną wysyłkę bieżącego licznika. Zmiana adresu wymaga ponownego testu. Można wstrzymać lub usunąć webhook. Testy automatyczne zastępują połączenia sieciowe lokalną odpowiedzią. Nie kontaktowano się z rzeczywistym odbiorcą.

### 41 · Dostęp API

- Trasa `/crm/#api-keys`. Wybierz co najmniej jeden zakres i okres od 1 do 365 dni. Skopiuj sekret przed zamknięciem okna. W bazie zostaje jego skrót. Przy zgubieniu sekretu unieważnij klucz i utwórz nowy.
- W prywatnym CRM wyślij `GET /api/v1/summary/` z nagłówkiem `Authorization: Bearer <klucz>`. Zwracane są wyłącznie wybrane liczniki `contacts` lub `deals`. Klucz nie loguje do panelu. Szczegóły zawiera [OpenAPI](../../api/openapi.yaml).
- **Wymień** tworzy drugi klucz. Po sprawdzeniu nowego wybierz poprzedni identyfikator i użyj **Unieważnij**. Nieaktywne konto, utrata wymaganej roli, zmiana wersji bezpieczeństwa, upływ ważności lub cofnięcie blokują odczyt. Serwer odrzuca ponowne użycie starej wersji formularza.

### 42 · Kalendarze zewnętrzne

- Trasa `/crm/#external-calendars`. Wybierz nazwę i plik ICS do 2 MB z maksymalnie 500 różnymi przedziałami. [Parser w przeglądarce](../../../frontend/public/crm/ical.js) pomija wydarzenia odwołane i przezroczyste. Oczekuje początku i końca. Obsługuje UTC, strefy IANA i czas lokalny przeglądarki. Serie należy wcześniej rozwinąć do pojedynczych terminów.
- Przed zapisem sprawdź liczbę terminów i kolizji. Do CRM trafia nazwa kalendarza i przedziały czasu. Tytuły, uczestnicy i plik pozostają w przeglądarce. Stykające się końce przedziałów nie powodują kolizji. Licznik obejmuje terminy kolidujące z co najmniej jednym innym zaimportowanym kalendarzem.
- Aktualizacja zastępuje terminy w wybranym kalendarzu. Odłączenie usuwa jego wpis. Jest to import ręczny ICS → MailLido, bez zapisu u dostawcy.

## Testy i granice etapu

Dla [prób Chromium](../../../frontend/tests/visual/ux12a.cjs) zainstaluj zależności projektu oraz Chromium i uruchom w katalogu `frontend`

```sh
node tests/visual/ux12a.cjs
UX12A_MOBILE=1 node tests/visual/ux12a.cjs
node tests/visual/ux12a-diff.cjs
TZ=Europe/Warsaw node --test tests/visual/ux12a-ical.mjs
TZ=UTC node --test tests/visual/ux12a-ical.mjs
```

Dane przeglądarkowe są syntetyczne. Sprawdzono szerokości 320, 360, 390, 768, 900, 1024, 1100, 1440, 1584, 1920, 2560 i 3840 px w obu motywach, zmianę kolorów w trybie systemowym, ograniczenie ruchu, szerokość dialogów, wynik 503, puste zakresy, jednorazowe pokazanie sekretu, Escape, cofnięcie klucza, błąd serii, prywatność importu, kolizję, filtrowanie i ograniczenia obserwatora. [Testy serwera](../../../backend/tests/test_integrations.py) sprawdzają też uprawnienia, powtórzenie operacji i rozdzielenie użytkowników. Wykonano lokalne przebiegi UX5–UX11.

Poza tym pilotem pozostają automatyczna wysyłka zdarzeń i ponowienia z tym samym identyfikatorem, edycja celu istniejącego webhooka, inne zakresy API, pełne przepływy n8n, MCP, klasyfikacja wiadomości i weryfikacja adresów. Kalendarze nie synchronizują się w tle z Google ani Microsoft i nie są łączone z kalendarzem Planu. Osobny przebieg F2 sprawdza wcześniejszy prototyp.
