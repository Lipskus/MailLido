# Wygląd konta w MailLido

W panelu wybierz **Ustawienia → Ogólne → Preferencje osobiste → Motyw**. W pilocie `/crm/` wybór znajduje się w menu. Przycisk słońca lub księżyca w panelu ustawia konkretny motyw. Wybierz **Systemowy**, aby ponownie śledzić ustawienia urządzenia. Systemowy jest też wartością domyślną. Dawna preferencja wspólna dla całej przeglądarki nie jest przypisywana żadnemu użytkownikowi.

Po aktualizacji uruchom standardowe migracje Django, w tym `appearance.0001_initial`. Zalogowana osoba odczytuje własny motyw przez GET `/api/v1/account/theme/`. PUT przyjmuje wyłącznie JSON z polem `theme` o wartości `light`, `dark` lub `system`. Wymaga ochrony CSRF, aktywnego członkostwa i ukończonego MFA, gdy jest włączone. Serwer odrzuca obce identyfikatory. Po nieudanym zapisie interfejs zachowuje ostatni potwierdzony wybór. Inne urządzenie pobiera wybór przy otwarciu aplikacji. Testowy profil API v2 i plik offline F2 są oddzielne.

## Widok kontaktów

[Motyw jasny](motyw-jasny.png) · [Motyw ciemny](motyw-ciemny.png)

Zrzuty z Chromium, 1586 × 992, pilot z symulowanymi odpowiedziami API i przykładowymi polami własnymi. Przy tej szerokości lewy pasek zajmuje 235 px, a karta zaczyna się przy x = 1031. Na małych ekranach karta przechodzi pod listę, a szeroka tabela przewija się wewnątrz sekcji.

W pilocie tekst lub lista wyboru o kluczu `position`, `phone` albo `owner_label` uzupełnia kartę istniejącej osoby. Opiekun jest etykietą i nie nadaje uprawnień. Jeżeli rekordy na stronie zawierają `relationship` lub `last_contact`, lista pokazuje te wartości zamiast e-maila lub języka. Data pochodzi z pola użytkownika. Nie jest wyliczana z poczty. Uruchomienie funkcji nie tworzy definicji ani danych kontaktów. W głównym panelu nadal obowiązuje pełna lista skonfigurowanych pól.

Pozostają różnice względem makiet w logo, kroju pisma, pozycjach nawigacji, filtrach i kolumnie blokad wysyłki. Skróty Dane, Historia i Zadania przewijają do sekcji tej samej karty. Zmiana wyglądu zachowuje szkic. Włączone ograniczenie ruchu wyłącza nowe przejścia i animacje.
