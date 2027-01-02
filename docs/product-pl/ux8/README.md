# UX8 · Kreator kampanii

02.01.2027 · [Roadmapa](../../roadmap.md) · [Inwentaryzacja](../ux-ekrany.md#ux8) · [Specyfikacja K1–K7](../kampanie.md) · [Kampanie i kolejka](../ux7/README.md)

W pilocie CRM wybierz **Kampanie → Nowa kampania** lub otwórz `/crm/#wizard`. Zastosuj wcześniej migracje Django do `maildesk.0004_campaignplan`. Pilot korzysta z motywu konta. Poniżej są makiety z generatora oraz zrzuty widoków z Chromium na danych testowych. Kliknięcie miniatury otwiera plik PNG.

### 19 · Nowa kampania

|Motyw|Makieta|Chromium|Pełny ekran telefonu|Różnica na komputerze|
|---|---|---|---|---:|
|Jasny|[![Makieta 19](./19-light.png)](./19-light.png)|[![Pilot 19](render/19-light-desktop.png)](render/19-light-desktop.png)|[390 px](render/19-light-390.png)|6,79%|
|Ciemny|[![Makieta 19](./19-dark.png)](./19-dark.png)|[![Pilot 19](render/19-dark-desktop.png)](render/19-dark-desktop.png)|[390 px](render/19-dark-390.png)|7,61%|

### 21 · Kwalifikacja odbiorców

|Motyw|Makieta|Chromium|Pełny ekran telefonu|Różnica na komputerze|
|---|---|---|---|---:|
|Jasny|[![Makieta 21](./21-light.png)](./21-light.png)|[![Pilot 21](render/21-light-desktop.png)](render/21-light-desktop.png)|[390 px](render/21-light-390.png)|7,34%|
|Ciemny|[![Makieta 21](./21-dark.png)](./21-dark.png)|[![Pilot 21](render/21-dark-desktop.png)](render/21-dark-desktop.png)|[390 px](render/21-dark-390.png)|8,62%|

### 22 · Treść i kroki

|Motyw|Makieta|Chromium|Pełny ekran telefonu|Różnica na komputerze|
|---|---|---|---|---:|
|Jasny|[![Makieta 22](./22-light.png)](./22-light.png)|[![Pilot 22](render/22-light-desktop.png)](render/22-light-desktop.png)|[390 px](render/22-light-390.png)|5,49%|
|Ciemny|[![Makieta 22](./22-dark.png)](./22-dark.png)|[![Pilot 22](render/22-dark-desktop.png)](render/22-dark-desktop.png)|[390 px](render/22-dark-390.png)|5,82%|

### 23 · Zasady kontaktu

|Motyw|Makieta|Chromium|Pełny ekran telefonu|Różnica na komputerze|
|---|---|---|---|---:|
|Jasny|[![Makieta 23](./23-light.png)](./23-light.png)|[![Pilot 23](render/23-light-desktop.png)](render/23-light-desktop.png)|[390 px](render/23-light-390.png)|6,95%|
|Ciemny|[![Makieta 23](./23-dark.png)](./23-dark.png)|[![Pilot 23](render/23-dark-desktop.png)](render/23-dark-desktop.png)|[390 px](render/23-dark-390.png)|7,38%|

### 24 · Nadawcy i czas

|Motyw|Makieta|Chromium|Pełny ekran telefonu|Różnica na komputerze|
|---|---|---|---|---:|
|Jasny|[![Makieta 24](./24-light.png)](./24-light.png)|[![Pilot 24](render/24-light-desktop.png)](render/24-light-desktop.png)|[390 px](render/24-light-390.png)|5,62%|
|Ciemny|[![Makieta 24](./24-dark.png)](./24-dark.png)|[![Pilot 24](render/24-dark-desktop.png)](render/24-dark-desktop.png)|[390 px](render/24-dark-390.png)|6,36%|

### 25 · Kontrola i start

|Motyw|Makieta|Chromium|Pełny ekran telefonu|Różnica na komputerze|
|---|---|---|---|---:|
|Jasny|[![Makieta 25](./25-light.png)](./25-light.png)|[![Pilot 25](render/25-light-desktop.png)](render/25-light-desktop.png)|[390 px](render/25-light-390.png)|8,14%|
|Ciemny|[![Makieta 25](./25-dark.png)](./25-dark.png)|[![Pilot 25](render/25-dark-desktop.png)](render/25-dark-desktop.png)|[390 px](render/25-dark-390.png)|8,59%|

## Od szkicu do startu

1. **Rodzaj**. Podaj nazwę, wybierz typ i zapisz prywatny szkic. Wróć przez „Wróć do szkicu” w pierwszym kroku. Lista zawiera 100 ostatnio zmienianych otwartych szkiców użytkownika. Powtórzenie nazwy zachowuje formularz. Przygotowanie szkicu z karty kampanii otwiera `#wizard/<id>`, zapisany plan otwiera `#plan/<id>`.
2. **Odbiorcy**. Wyszukaj osoby, zaznacz pojedynczy wiersz lub całą stronę. Limit partii to 200 osób. Zmiana zaznaczenia wymaga ponownego potwierdzenia zasad. Blokada całej wysyłki i rezygnacja z marketingu mają różny zakres.
3. **Treść**. Można utworzyć do sześciu wiadomości, ustawić odstępy 1–30 dni, język kontaktu, stały lub zastępczy. Wstawiane pola to imię i nazwisko, firma i e-mail. Podgląd roboczy zastępuje wartości na podstawie wybranej osoby. Przed startem porównaj go z przygotowaną kopią w „Sprawdź wiadomości”.
4. **Zasady**. Podaj sprawę albo podstawę kontaktu. Korespondencja korzysta z celu `correspondence`. Cold mailing, marketing i newsletter korzystają z `marketing`, w tym z usługi rezygnacji. Cold mailing w pilocie wymaga zwykłego tekstu bez śledzenia. Zapis rodzaju i potwierdzenie użytkownika nie weryfikują samodzielnie zapisów na newsletter.
5. **Nadawcy i czas**. Wybierz aktywną skrzynkę z uprawnieniem wysyłki, strefę, godziny i limit. Prognoza uwzględnia mniejszy z dwóch limitów, liczbę wiadomości i opóźnienia. Zakłada dostępność całego limitu każdego dnia. Nie rezerwuje godzin.
6. **Kontrola**. Zapis roboczy pozostaje prywatny. Test i przygotowanie synchronizują wersję z kampanią widoczną dla uprawnionych osób. Test można zlecić jako administrator lub właściciel na adres skrzynki lub adres dopuszczony przez operatora. To osobna wysyłka. Przygotowanie zamyka edycję i tworzy zlecenia. Zatwierdzenie i start są osobnymi operacjami. Przed każdą z nich serwer sprawdza wersję i odbiorców. Nowa blokada zatrzymuje start.

## Zakres odbioru

**Wizualnie** wszystkie 12 par różni się od wzorca. Pomiar obejmuje pełny wspólny obszar w rozdzielczości makiety bez skalowania. Liczymy raz każdy piksel, którego co najmniej jeden kanał RGB różni się o ponad 40. Wynik nie określa procentu ukończenia. Rozbieżności obejmują liternictwo, odstępy, podział kolumn, wysokość przycisków i dane. Zachowano działające kontrolki dodatkowe m.in. dla języka zastępczego, wyboru szkicu i sprawdzenia kopii. W obu motywach pokazujemy prawdziwy zakres blokad i ten sam zestaw odbiorców, nawet gdy dane generatora są niespójne.

**Lokalnie** w katalogu `frontend` uruchom `node tests/visual/ux8.cjs`, potem `node tests/visual/ux8-diff.cjs`. Potrzebne są zależności projektu, Chromium oraz pliki makiet. Można podać ścieżkę w `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`. Skrypt zapisuje zrzuty w `test-results/ux8`. W dwóch motywach sprawdzono 6 widoków przy 320, 360, 390, 768, 900, 1024, 1100, 1440, 1920, 2560, 3840 px i szerokości makiety. Przeszły 144 kontrole braku przewijania dokumentu w poziomie, próby interakcji, ograniczenia animacji i regresje UX5–UX7. Test przeglądarkowy symuluje odpowiedzi API. Test Django w `backend/tests/test_conversations.py` używa osobnej bazy testowej. Nie wykonano rzeczywistej wysyłki.

**Otwarte** pozostają testy przeglądarki z trwałymi danymi i dostawcą, wybór prowadzącego innego niż autor, wyjątki dla szans sprzedaży, dedykowana obsługa subskrypcji, rezerwowe skrzynki, harmonogramy według stref odbiorców i kontrola zgodności testu z wynikiem u dostawcy. Zatwierdzenie wersji dotyczy ścieżki pilota. Starszy panel i jego operacje startu nie zostały przebudowane w UX8.
