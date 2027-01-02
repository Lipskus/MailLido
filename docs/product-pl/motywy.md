# Wygląd konta w MailLido

W panelu wybierz **Ustawienia → Ogólne → Preferencje osobiste → Motyw**. W pilocie `/crm/` wybór znajduje się w menu. Jeśli masz otwartą kartę osoby, rozwiń swoje konto w lewym dolnym rogu. Przycisk słońca lub księżyca w panelu ustawia konkretny motyw. Wybierz **Systemowy**, aby ponownie śledzić ustawienia urządzenia. Systemowy jest też wartością domyślną. Dawna preferencja wspólna dla całej przeglądarki nie jest przypisywana żadnemu użytkownikowi.

Po aktualizacji uruchom standardowe migracje Django, w tym `appearance.0001_initial`. Zalogowana osoba odczytuje własny motyw przez GET `/api/v1/account/theme/`. PUT przyjmuje wyłącznie JSON z polem `theme` o wartości `light`, `dark` lub `system`. Wymaga ochrony CSRF, aktywnego członkostwa i ukończonego MFA, gdy jest włączone. Serwer odrzuca obce identyfikatory. Po nieudanym zapisie interfejs zachowuje ostatni potwierdzony wybór. Inne urządzenie pobiera wybór przy otwarciu aplikacji. Testowy profil API v2 i plik offline F2 są oddzielne.

## Widok kontaktów

[Motyw jasny](motyw-jasny.png) · [Motyw ciemny](motyw-ciemny.png)

Zrzuty z Chromium, 1586 × 992, pilot z symulowanymi odpowiedziami API i przykładowymi polami własnymi. Przy tej szerokości lewy pasek zajmuje 235 px, a karta zaczyna się przy x = 1031. Na małych ekranach karta przechodzi pod listę, a przy szerokości do 680 px każdy kontakt zajmuje kilka wierszy.

W pilocie tekst lub lista wyboru o kluczu `position`, `phone` albo `owner_label` uzupełnia kartę istniejącej osoby. Opiekun jest etykietą i nie nadaje uprawnień. Jeżeli rekordy na stronie zawierają `relationship` lub `last_contact`, lista pokazuje te wartości zamiast e-maila lub języka. Data pochodzi z pola użytkownika. Nie jest wyliczana z poczty. Uruchomienie funkcji nie tworzy definicji ani danych kontaktów. W głównym panelu nadal obowiązuje pełna lista skonfigurowanych pól.

Pozostają różnice względem makiet w logo, kroju pisma, pozycjach nawigacji, filtrach i kolumnie blokad wysyłki. Skróty Dane, Historia i Zadania przewijają do sekcji tej samej karty. Zmiana wyglądu zachowuje szkic. Włączone ograniczenie ruchu wyłącza nowe przejścia i animacje.

## UX1–UX3

[Podgląd animacji w Chromium](MailLido-UX1-UX3.mp4) · 11,92 s · 1586 × 992 · dane przykładowe. Film złożono z klatek przeglądarki z kontrolowanym czasem animacji. Nie służy do pomiaru czasu reakcji serwera.

Wpisz frazę lub wybierz język i użyj lupy albo klawisza Enter w polu wyszukiwania. Kliknięcie nagłówka sortuje aktualną stronę. Drugie kliknięcie odwraca kierunek. W wąskim widoku dostępne jest sortowanie po osobie. Funkcja **Filtry** pozwala zawęzić stronę do zaznaczonych osób oraz sprawdzić blokady i sprzeciwy. Pole nad listą zaznacza widoczne wiersze. Zaznaczenie wygasa z ponownym pobraniem listy. Przycisk **•••** pokazuje adres, język i odnośnik do osobnej karty.

W otwartej karcie osoby pozycja **Plan** prowadzi do zadań. Sesje, opcje administracyjne i motyw znajdziesz po rozwinięciu konta. Escape zamyka najpierw to menu. Skróty nad formularzem przenoszą fokus między sekcjami. Zmiana motywu zachowuje wprowadzone dane. Ograniczenie ruchu wyłącza efekty przejścia.

## Powtórzenie pomiaru

Po instalacji zależności frontendu i Chromium uruchom w katalogu `frontend` polecenie `node tests/visual/contact-themes.cjs`. Skrypt dostarcza przykładowe dane bez połączenia z serwerem i zapisuje obrazy w `test-results/themes/`. Sprawdza szkic po zmianie motywu, preferencję systemu, ograniczenie ruchu, szerokość dokumentu, treść PATCH przy zmianie telefonu, powrót z historii przez Escape i wylogowanie. Osobny test `tests/zz-theme.spec.js` korzysta z Django w CI.

| Wariant | Wzorzec | Render | Wspólny obszar | Piksele powyżej progu |
| --- | --- | --- | --- | --- |
| Jasny | [Makieta](makieta-jasna.png) | [Chromium](motyw-jasny.png) | 1585 × 992 | 7,28% |
| Ciemny | [Makieta](makieta-ciemna.png) | [Chromium](motyw-ciemny.png) | 1586 × 992 | 8,60% |

Pomiar z 2 stycznia 2027 porównuje piksele od lewego górnego rogu bez skalowania. Piksel przekracza próg, gdy przynajmniej jeden kanał RGB różni się o więcej niż 40 w skali 0–255. Wliczono tekst i inne dane przykładowe. Wynik nie określa procentu wykonanych funkcji. Wzorce i zrzuty pozostają oddzielne od aplikacji.
