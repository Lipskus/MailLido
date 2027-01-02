# UX12b · Skrzynki i domeny

02.01.2027 · [Roadmapa](../../roadmap.md) · [Inwentaryzacja](../ux-ekrany.md#ux12b) · [U1–U3](../ustawienia.md) · [Interfejs](../../../frontend/public/crm/boxes.js) · [Formularze](../../../frontend/public/crm/box-forms.js) · [API](../../../backend/mailboxes/control.py)

W pilocie CRM otwórz **Skrzynki** na koncie właściciela lub administratora. Lista obejmuje skrzynki z prawem wysyłania. Na telefonie szczegóły otwierają się pod listą. Panel, formularz, rozwijane rekordy i dialog korzystają z krótkich przejść, które można wyłączyć przez systemowe ograniczenie animacji.

## Porównanie

Kliknięcie miniatury otwiera plik w pełnej rozdzielczości. Porównanie obejmuje 1584 × 993 px bez skalowania. Piksel liczy się raz, jeśli różnica w którymkolwiek kanale RGB przekracza 40. Wynik nie określa procentu wykonania. **Żadna z 10 par nie jest identyczna**. Różnią się między innymi krój i grubość liter, odstępy pól, obramowania i znaki stanu. Największa różnica dotyczy formularza 44 w ciemnym motywie.

### 43 · Skrzynki

|Motyw|Makieta|Chromium|Pełny ekran telefonu|Różnica na komputerze|
|---|---|---|---|---:|
|Jasny|[![Makieta 43](./43-light.png)](./43-light.png)|[![Pilot 43](render/43-light-desktop.png)](render/43-light-desktop.png)|[390 px](render/43-light-390.png)|8,92%|
|Ciemny|[![Makieta 43](./43-dark.png)](./43-dark.png)|[![Pilot 43](render/43-dark-desktop.png)](render/43-dark-desktop.png)|[390 px](render/43-dark-390.png)|9,02%|

### 44 · Dodaj skrzynkę

|Motyw|Makieta|Chromium|Pełny ekran telefonu|Różnica na komputerze|
|---|---|---|---|---:|
|Jasny|[![Makieta 44](./44-light.png)](./44-light.png)|[![Pilot 44](render/44-light-desktop.png)](render/44-light-desktop.png)|[390 px](render/44-light-390.png)|8,02%|
|Ciemny|[![Makieta 44](./44-dark.png)](./44-dark.png)|[![Pilot 44](render/44-dark-desktop.png)](render/44-dark-desktop.png)|[390 px](render/44-dark-390.png)|12,00%|

### 45 · Synchronizacja i limity

|Motyw|Makieta|Chromium|Pełny ekran telefonu|Różnica na komputerze|
|---|---|---|---|---:|
|Jasny|[![Makieta 45](./45-light.png)](./45-light.png)|[![Pilot 45](render/45-light-desktop.png)](render/45-light-desktop.png)|[390 px](render/45-light-390.png)|7,43%|
|Ciemny|[![Makieta 45](./45-dark.png)](./45-dark.png)|[![Pilot 45](render/45-dark-desktop.png)](render/45-dark-desktop.png)|[390 px](render/45-dark-390.png)|8,29%|

### 46 · Nadawca i podpis

|Motyw|Makieta|Chromium|Pełny ekran telefonu|Różnica na komputerze|
|---|---|---|---|---:|
|Jasny|[![Makieta 46](./46-light.png)](./46-light.png)|[![Pilot 46](render/46-light-desktop.png)](render/46-light-desktop.png)|[390 px](render/46-light-390.png)|6,69%|
|Ciemny|[![Makieta 46](./46-dark.png)](./46-dark.png)|[![Pilot 46](render/46-dark-desktop.png)](render/46-dark-desktop.png)|[390 px](render/46-dark-390.png)|8,87%|

### 47 · Domeny

|Motyw|Makieta|Chromium|Pełny ekran telefonu|Różnica na komputerze|
|---|---|---|---|---:|
|Jasny|[![Makieta 47](./47-light.png)](./47-light.png)|[![Pilot 47](render/47-light-desktop.png)](render/47-light-desktop.png)|[390 px](render/47-light-390.png)|6,26%|
|Ciemny|[![Makieta 47](./47-dark.png)](./47-dark.png)|[![Pilot 47](render/47-dark-desktop.png)](render/47-dark-desktop.png)|[390 px](render/47-dark-390.png)|7,97%|

## Co można sprawdzić

|Adres|Działanie|Ograniczenia|
|---|---|---|
|`/crm/#boxes`|Wybór konta, zaznaczenia, diagnostyka SMTP i IMAP, edycja, aktywacja, próbny list na własny adres.|Nieudana próba może wyłączyć aktywne konto. W tym widoku aktywacja jest osobna i wymaga obu udanych testów zapisanej wersji z ostatniej doby.|
|`/crm/#box-add`|Osobne testy przed zapisem, wspólne dane logowania, zapis jako nieaktywna także po błędzie odbioru.|Google i Microsoft 365 ustawiają parametry serwerów. Brak autoryzacji OAuth. Test formularza wymaga podania hasła. Zapis edycji wyłącza konto.|
|`/crm/#box-sync`|Historia folderów zgłoszonych przez serwer, zlecenie synchronizacji, wykorzystanie limitu, zmiana limitu dziennego, szkice kampanii.|Zlecenie potwierdza wpis do kolejki. Bieżący proces odbiera INBOX. Dodatkowe foldery w makiecie są przykładowe. Rezerwa ręczna, harmonogram i obsługa zaległości pozostają w U1.|
|`/crm/#sender`|Nazwa, tekst i podgląd stopki, zapis i usuwanie wariantów językowych, stan S/MIME.|Brak edytora HTML i importu certyfikatu w tym widoku. Próba wysyła standardowy tekst serwera z zapisanymi ustawieniami.|
|`/crm/#domains`|Grupowanie według domeny nadawcy, selektor, ponawianie pomiarów, rozwijanie odpowiedzi, kopiowanie wartości lub brakującej nazwy.|Wynik dotyczy obecności SPF, DKIM, DMARC i MX. Nie potwierdza dostarczalności. Pomiary pozostają w pamięci otwartego pilota. Listy blokad i domeny publicznych odnośników pozostają w U3.|

## Odtworzenie

Przebuduj obraz backendu, aby zawierał `/usr/bin/dig` z pakietu `bind9-dnsutils`. Bez zmian schematu bazy. Diagnostyka DNS działa na żądanie dla domeny wybranej skrzynki.

Z katalogu frontend po instalacji zależności i Chromium wykonaj kolejno

```sh
node tests/visual/ux12b.cjs
node tests/visual/ux12b-diff.cjs
UX12B_MOBILE=1 node tests/visual/ux12b.cjs
```

Skrypt [Playwright](../../../frontend/tests/visual/ux12b.cjs) sprawdza 320, 360, 390, 768, 900, 1024, 1100, 1440, 1584, 1920, 2560 i 3840 px w obu motywach. Osobny przebieg na 320 px zmienia kolory systemu przy ograniczonym ruchu. Dane, serwery, wiadomości i DNS są symulowane. Sprawdzono m.in. odmowę dostępu, potwierdzenie tożsamości, anulowanie, błąd IMAP, niezależność portów, zachowanie drugiego języka i ponowienie DNS. Ponownie przeszły scenariusze UX5–UX12a. [Testy serwera](../../../backend/tests/test_mailbox_control.py) obejmują dostęp, zmianę limitu, aktywację i interpretację odpowiedzi DNS.
