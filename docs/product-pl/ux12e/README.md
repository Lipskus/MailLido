# UX12e · Konto i dostęp

[Roadmapa](../../roadmap.md) · [Inwentaryzacja](../ux-ekrany.md#ux12e) · [Wymagania](../praca.md) · [Kod panelu](../../../frontend/public/crm/account.js) · [Formularze](../../../frontend/public/crm/access.js)

W CRM otwórz menu konta. Właściciel znajdzie tam również pierwsze uruchomienie, dostępne w bocznym menu pulpitu. Formularze dostępu zajmują jedną kartę, a profil grupuje ustawienia, sesje i skróty. Na telefonie panele układają się pionowo. Przejścia kart i przycisków respektują ograniczenie ruchu.

**Odbiór wizualny pozostaje otwarty.** Po lewej są oryginalne makiety generatora, po prawej zrzuty działającego pilota. Porównanie w natywnych wymiarach 1584 × 993, dla jasnego 64 w 1560 × 1008. Liczymy udział pikseli z różnicą ponad 40 w co najmniej jednym kanale RGB, bez skalowania. Żadna para nie jest identyczna. Największa różnica dotyczy ciemnego profilu, m.in. odstępów, typografii, kontrolek i wyróżnienia nawigacji. W aplikacji zaznaczenie prowadzi do konta, choć generator wyróżnił Usługi.

### 59 · Moje konto

|Motyw|Makieta|Chromium|Pełny ekran telefonu|Różnica na komputerze|
|---|---|---|---|---:|
|Jasny|[![Makieta 59](./59-light.png)](./59-light.png)|[![Pilot 59](render/59-light-desktop.png)](render/59-light-desktop.png)|[390 px](render/59-light-390.png)|6,13%|
|Ciemny|[![Makieta 59](./59-dark.png)](./59-dark.png)|[![Pilot 59](render/59-dark-desktop.png)](render/59-dark-desktop.png)|[390 px](render/59-dark-390.png)|7,51%|

### 60 · Pierwsze uruchomienie

|Motyw|Makieta|Chromium|Pełny ekran telefonu|Różnica na komputerze|
|---|---|---|---|---:|
|Jasny|[![Makieta 60](./60-light.png)](./60-light.png)|[![Pilot 60](render/60-light-desktop.png)](render/60-light-desktop.png)|[390 px](render/60-light-390.png)|4,01%|
|Ciemny|[![Makieta 60](./60-dark.png)](./60-dark.png)|[![Pilot 60](render/60-dark-desktop.png)](render/60-dark-desktop.png)|[390 px](render/60-dark-390.png)|4,39%|

### 61 · Logowanie

|Motyw|Makieta|Chromium|Pełny ekran telefonu|Różnica na komputerze|
|---|---|---|---|---:|
|Jasny|[![Makieta 61](./61-light.png)](./61-light.png)|[![Pilot 61](render/61-light-desktop.png)](render/61-light-desktop.png)|[390 px](render/61-light-390.png)|2,49%|
|Ciemny|[![Makieta 61](./61-dark.png)](./61-dark.png)|[![Pilot 61](render/61-dark-desktop.png)](render/61-dark-desktop.png)|[390 px](render/61-dark-390.png)|2,11%|

### 62 · Weryfikacja dwuetapowa

|Motyw|Makieta|Chromium|Pełny ekran telefonu|Różnica na komputerze|
|---|---|---|---|---:|
|Jasny|[![Makieta 62](./62-light.png)](./62-light.png)|[![Pilot 62](render/62-light-desktop.png)](render/62-light-desktop.png)|[390 px](render/62-light-390.png)|2,76%|
|Ciemny|[![Makieta 62](./62-dark.png)](./62-dark.png)|[![Pilot 62](render/62-dark-desktop.png)](render/62-dark-desktop.png)|[390 px](render/62-dark-390.png)|2,89%|

### 63 · Odzyskiwanie hasła

|Motyw|Makieta|Chromium|Pełny ekran telefonu|Różnica na komputerze|
|---|---|---|---|---:|
|Jasny|[![Makieta 63](./63-light.png)](./63-light.png)|[![Pilot 63](render/63-light-desktop.png)](render/63-light-desktop.png)|[390 px](render/63-light-390.png)|2,14%|
|Ciemny|[![Makieta 63](./63-dark.png)](./63-dark.png)|[![Pilot 63](render/63-dark-desktop.png)](render/63-dark-desktop.png)|[390 px](render/63-dark-390.png)|2,51%|

### 64 · Zaproszenie do zespołu

|Motyw|Makieta|Chromium|Pełny ekran telefonu|Różnica na komputerze|
|---|---|---|---|---:|
|Jasny|[![Makieta 64](./64-light.png)](./64-light.png)|[![Pilot 64](render/64-light-desktop.png)](render/64-light-desktop.png)|[390 px](render/64-light-390.png)|3,42%|
|Ciemny|[![Makieta 64](./64-dark.png)](./64-dark.png)|[![Pilot 64](render/64-dark-desktop.png)](render/64-dark-desktop.png)|[390 px](render/64-dark-390.png)|2,72%|

## Dostęp i ograniczenia

|Ekran|Wejście i zachowanie|
|---|---|
|59|Po zalogowaniu `/crm/#account`. Zakładki profilu, bezpieczeństwa i sesji. Zapis motywu na koncie z powrotem do ostatniego potwierdzonego wyboru przy błędzie. Gęstość pulpitu jest lokalna dla użytkownika w przeglądarce. Alt+1, Alt+2 i Alt+3 przełączają pulpit, pocztę i kontakty poza edycją.|
|60|Właściciel po instalacji otwiera `/crm/#setup`. Zmienia nazwę organizacji, strefę czasową i walutę albo przechodzi do kontroli odtwarzania. Konto właściciela nadal zakłada instalator. Wybór języka organizacji pozostaje otwarty.|
|61|Wejście do `/crm/` bez sesji. Login lub adres, podgląd hasła na żądanie, neutralny komunikat odmowy, przejście do odzyskiwania i zaproszenia. Przed logowaniem wybór motywu działa w bieżącej karcie.|
|62|Po haśle, tylko dla kont z 2FA. Kod czasowy lub jednorazowy kod zapasowy. Przy włączaniu funkcji w profilu wymagane są ponowne uwierzytelnienie i potwierdzenie klucza w aplikacji. Kody zapasowe są wyświetlane po aktywacji. Brak wymiany kompletu kodów w pilocie.|
|63|„Nie pamiętam hasła” na ekranie logowania. Prośba i ustawienie hasła są osobnymi krokami. Użycie linku kończy wcześniejsze sesje i zachowuje 2FA.|
|64|„Mam zaproszenie” lub `/crm/#invite`. Administrator przekazuje kod, zaproszona osoba wybiera login i potwierdza hasło. Po przyjęciu przechodzi do pulpitu. Ponowne użycie, podgląd danych zapraszającego przed akceptacją i dołączanie istniejącego konta nie są dostępne.|

## Poczta techniczna

Domyślnie formularz kieruje do administratora. Aby włączyć linki, skonfiguruj prywatne API i proces Celery z tym samym cache oraz poniższymi zmiennymi środowiska. Wartości uwierzytelniające dostarcza operator poza repozytorium.

|Zmienna|Znaczenie|
|---|---|
|CORE_RESET_ORIGIN|Stały adres HTTPS prywatnego CRM bez ścieżki, np. https://crm.example.org|
|CORE_RESET_SMTP_HOST|Serwer poczty technicznej, port 587 z STARTTLS|
|CORE_RESET_FROM|Adres nadawcy|
|CORE_RESET_SMTP_USER i CORE_RESET_SMTP_PASSWORD|Dane logowania do serwera, jeśli wymagane|

Pracownik kolejki odczytuje adres z krótkotrwałego wpisu cache, który wygasa po pięciu minutach. Odpowiedź HTTP nie potwierdza istnienia konta ani doręczenia. Django generuje link ważny przez 30 minut dla jednego aktywnego konta z danym adresem. Klient usuwa fragment linku z paska adresu. Reset nie zmienia ustawień urządzenia uwierzytelniającego. Po wygaśnięciu lub wykorzystaniu linku potrzebne jest nowe żądanie. Brak migracji bazy.

## Weryfikacja

```sh
uv run --directory backend pytest tests/test_account_recovery.py
cd frontend
node tests/visual/ux12e.cjs
UX12E_MOBILE=1 node tests/visual/ux12e.cjs
node tests/visual/ux12e-diff.cjs
```

Próby pilota używają syntetycznych odpowiedzi API. Test Django korzysta z podstawionej wysyłki SMTP. Nie wysyłano poczty do rzeczywistych adresów. W Chromium sprawdzono 320, 360, 390, 768, 900, 1024, 1100, 1440, 1920, 2560, 3840 px i szerokość danej makiety w obu motywach. Osobno sprawdzono dynamiczny motyw systemowy na 320 px przy ograniczonym ruchu. Próby obejmują m.in. odmowę logowania, wyczyszczenie błędnego kodu, rejestrację 2FA, odwołanie sesji, błąd zapisu motywu, odrzucenie zaproszenia, obsługę fragmentu resetu oraz zapis ustawień organizacji.

### Dodatkowe próby lokalne

|Warunek próby z syntetycznym API|Sprawdzony wynik|
|---|---|
|Link do resetu już wygasł, API zwraca 400|Pojawia się informacja o wygaśnięciu i opcja ponowienia prośby.|
|Brak konfiguracji poczty, status operator|Formularz kieruje do administratora.|
|Prawidłowy kod zaproszenia, serwer zwraca 201 i rozpoczyna sesję|Otwiera się pulpit Dzisiaj.|
|Alt+2 w profilu poza edycją|Otwiera się poczta.|
