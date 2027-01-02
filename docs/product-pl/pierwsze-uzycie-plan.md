# Plan badania MailLido bez instrukcji

[Wyniki pierwszej symulacji](pierwsze-uzycie.md) · [Wymagania i 59 scenariuszy](scenariusze.md)

## Jak prowadzić próbę

Proponuję zacząć od pięciu osób, które nie używały MailLido. Każda dostaje te same pierwsze zadania na osobnej kopii danych. Następnie rozdzielamy bloki według ról. Administrator dostaje zadania techniczne, handlowiec pracuje z ofertami, osoba obsługująca pocztę z rozmowami. Nie pokazujemy raportu ani kryteriów. Czytamy tylko jedno polecenie naraz. Nie podpowiadamy nazw przycisków. Gdy wcześniejsze zadanie się nie uda, wczytujemy przygotowany stan następnego, bez demonstrowania rozwiązania.

Przed kliknięciem pytamy „Jak myślisz, co się teraz stanie?”. Po wykonaniu „Po czym poznajesz, że się udało?” i „Jak to odwrócisz?”. Po 90 sekundach bez postępu w prostym zadaniu zapisujemy zator i oddzielnie wynik po pomocy. To proponowana zasada prowadzenia próby. Nie stosować limitu do całej konfiguracji ani importu.

**Pierwsze polecenia do odczytania**

1. Po targach masz wizytówkę Igi Testowej, iga@demo.example. Zachowaj ją na jutro.
2. Iga zajmuje się logistyką. Uzupełnij jej stanowisko i pokaż, gdzie można to sprawdzić.
3. Przygotuj na następne targi pustą listę „Targi 27”. Jeszcze nie wiesz, kto pojedzie.
4. Na liście mają znaleźć się Iga i Klaus Weber. Pokaż, kto jest na niej teraz.
5. Iga nie jedzie. Chcesz nadal móc do niej zadzwonić. Zmień tylko listę wyjazdową.
6. Wyjazd odwołany. Pozbądź się listy, zachowując obie osoby.
7. W bazie jest też omyłkowo dodana Ola Mobilna. Wycofaj jej wpis z codziennej pracy. Powiedz, czy da się go odzyskać.
8. Ola jednak wraca. Przywróć ją tak, żeby nie dostała żadnego listu.
9. Ewa ma jutro sprawdzić ofertę dla Igi. Przekaż jej to i upewnij się, że wie, kogo dotyczy zadanie.
10. Odszukaj wczorajszą rozmowę z Martą. Odłóż ją do piątku, następnie zmień zdanie i wróć do niej teraz.

## Katalog zadań moderatora

Każdą czynność oddzieloną kropką traktuj jako osobną próbę. Oznaczenia liczbowe odnoszą się do testów opisanych w specyfikacji. Próby rozszerzają je o samodzielne odnalezienie funkcji i wycofanie pomyłki. Poniżej jest plan, nie lista zaliczonych testów.

|Obszar i odniesienie|Polecenia i warianty|Co sprawdza obserwator|
|---|---|---|
|Start i konto · 02–04|Załóż organizację. Popraw słabe hasło. Przyjmij zaproszenie. Zaloguj się. Odzyskaj hasło. Włącz drugi składnik. Użyj kodu zapasowego. Zakończ inną sesję. Wyloguj się.|Nowa sesja, dostęp, wykorzystany kod i możliwość powrotu do pracy bez podłączania poczty.|
|Osoby · 05, 06, 10, 48|Dodaj tylko telefon. Dodaj tylko e-mail. Spróbuj bez obu. Wpisz duplikat. Znajdź po numerze. Zmień nazwisko, język i adres główny. Anuluj. Zmień kilku opiekunów. Wycofaj wpis. Odzyskaj go. Sprawdź możliwość trwałego usunięcia.|Tożsamość wiersza, karty i zapisu. Brak zmian u imiennika i poza filtrem. Zachowanie sprzeciwu i historii.|
|Firmy · 02, 06, 48|Dodaj firmę bez osób. Popraw domenę. Przypisz pracownika. Dodaj drugie miejsce pracy. Wybierz właściwą Annę. Odepnij jedną relację. Wycofaj pustą firmę i firmę z ofertą. Spróbuj przywrócić.|Właściwy adresat, historia obu firm i czytelna odmowa przy zależnościach.|
|Grupy i tagi · 08, 34|Utwórz pustą grupę. Zmień nazwę. Dodaj jedną i kilka osób. Dodaj drugi raz. Przypisz do dwóch grup. Usuń z jednej. Wyjmij ostatnią osobę. Anuluj i potwierdź usunięcie grupy. Dodaj, zmień i usuń tag.|Liczba unikalnych osób, druga grupa i zapisany skład kampanii pozostają prawidłowe.|
|Segmenty i widoki · 05, 08, 27|Znajdź osoby z DE z adresem. Porównaj spełnienie jednego i wszystkich warunków. Zapisz dwa zestawy. Zmień jeden. Wyczyść filtr. Wróć do strony 3. Dodaj pasującą osobę. Usuń regułę i zapisany zestaw.|Aktualizacja listy bez zmiany zatwierdzonego składu. Zachowana strona i fokus.|
|Import, eksport i pola · 07, 09, 31, 35, 50, 51|Wklej tabelę. Wczytaj plik. Zmień mapowanie. Zapisz schemat. Zmień kolejność kolumn. Przerwij i wznów. Popraw błąd. Scal lub pomiń duplikat. Wycofaj import po ręcznej zmianie. Wyeksportuj wybrane osoby. Dodaj, zmień i wycofaj używane pole.|Rozliczenie wierszy, właściwe źródło, zachowane notatki, nowsze dane, sprzeciwy i uprawnienia do pliku.|
|Blokady · 10, 16, 25, 31, 41|Odnotuj sprzeciw. Odróżnij blokadę centrali od osoby. Przywróć kontakt. Spróbuj wznowić jeden udział. Sprawdź rezygnację przy przerwie synchronizacji.|Brak niezamierzonej wysyłki. Widoczne zakres, powód i historia.|
|Poczta · 02, 11–13, 29, 30, 32, 33, 39, 40, 43, 47|Znajdź wątek. Przypisz. Napisz, odpowiedz, przekaż. Zmień nadawcę i adres odpowiedzi. Dodaj i usuń załącznik. Odzyskaj szkic. Zaplanuj i anuluj. Dopisz notatkę. Powiąż list. Odłóż. Zarchiwizuj. Usuń jeden list. Przywróć. Rozpoznaj automat i odpowiedź człowieka.|Właściwy odbiorca i wątek, zachowana treść, brak wycieku notatki i podwójnej odpowiedzi dwóch osób.|
|Kampanie · 01, 14–16, 34, 41, 42, 45, 59|Dobierz rodzaj do czterech celów. Nazwij, zapisz, odnajdź, skopiuj i wycofaj szkic. Wybierz listę. Wyklucz klienta. Popraw język. Dodaj, przestaw i usuń krok. Dostosuj jedną wiadomość. Zmień wspólny tekst. Sprawdź braki i zgodę. Wyślij próbę do lokalnego odbiornika. Zatwierdź. Uruchom symulację. Wstrzymaj, wznów i zakończ.|Rozróżnienie szkicu, akceptacji i startu. Skład, wariant indywidualny, brakujące pola, rezygnacja i zatrzymanie po odpowiedzi.|
|Kolejka · 17, 18, 38, 44, 46, 55, 56|Podziel limit skrzynki. Zmień priorytet. Zostaw rezerwę. Wyłącz dzień w regionie. Zaplanuj kontakt przez zmianę czasu. Odnajdź opóźnienie. Rozstrzygnij nieznany wynik.|Użytkownik potrafi podać termin i przyczynę. Brak powtórzenia przy niepewnym wyniku.|
|Materiały · 12, 47, 53|Utwórz i zmień szablon. Dodaj wersję językową i podpis. Wybierz plik. Opublikuj nowszy. Wycofaj starszy. Sprawdź archiwalny list.|Zachowane wersje, załącznik i treść historyczna.|
|Sprzedaż · 19, 36, 48, 49, 57|Dodaj dwie oferty firmy. Zmień kwotę, walutę, etap i opiekuna. Cofnij przeniesienie. Powiąż rozmowę i dwie kampanie. Zamknij, otwórz ponownie i spróbuj usunąć etap z ofertami.|Właściwa oferta, oddzielne waluty i brak dwukrotnego przychodu.|
|Plan i kalendarz · 20, 36, 37, 43, 44, 52, 57, 58|Dodaj telefon i zwykłe zadanie. Zmień termin i wykonawcę. Zakończ, otwórz ponownie, anuluj. Umów spotkanie. Przenieś przez północ. Pobierz ICS. Zmień uczestników. Odwołaj spotkanie. Odłącz kalendarz.|Widok wykonawcy bez dostępu do korespondencji, termin, aktualność zaproszeń i brak podwójnego zadania.|
|Automatyzacje i raporty · 21, 40, 49, 54|Utwórz regułę. Sprawdź przykład. Zmień, zatrzymaj i wycofaj. Wyjaśnij decyzję. Odszukaj źródło wyniku kampanii i sprzedaży. Porównaj okresy z przerwą odbioru.|Rozróżnienie próby i wykonania, zera i braku danych.|
|Dostęp i integracje · 04, 22–24, 28, 35, 39, 58|Zaproś, cofnij zaproszenie, zmień rolę, odbierz dostęp. Przekaż własność z akceptacją. Wydaj i odwołaj klucz. Dodaj skrzynkę. Popraw odbiór. Zmień podpis i limity. Odłącz dostawcę. Sprawdź domenę i audyt.|Skutek w drugiej sesji, ochrona ostatniego właściciela, zrozumiały powód błędu i droga naprawy.|
|Utrzymanie · 24–26|Znajdź awarię usługi publicznej. Rozpoznaj błąd certyfikatu. Wskaż kopię z właściwej sekundy. Odtwórz w izolacji. Sprawdź zgodność baz i gotowość do aktualizacji. Przećwicz wycofanie.|Wyłącznie środowisko próbne. Bez SMTP, publicznych zmian DNS i wdrożeń.|
|Nawigacja · 05, 27, 37|Znajdź osobę globalnie. Otwórz powiadomienie i wróć. Zmień motyw i format daty. Powtórz edycję i powrót na telefonie, klawiaturą i przy powiększeniu 200%.|Czytelność nazw, miejsce powrotu, widoczność zapisu oraz ostrzeżeń.|

## Zapis i decyzja

Jeden wiersz na czynność i uczestnika. W osobnej kopii danych po odświeżeniu sprawdź obiekt docelowy i kontrolny, a przy współpracy także drugą sesję. Przy operacjach niedozwolonych poprawnym wynikiem jest zrozumiała odmowa z ochroną danych. Oddziel brak funkcji prototypu od problemu ze znalezieniem funkcji.

|Osoba i rola|Rewizja i urządzenie|Cel|Pierwszy wybór i przewidywanie|Czas i cofnięcia|Pomoc|Stan przed i po, drugi rekord|Wynik i cytat|Powtórka|
|---|---|---|---|---|---|---|---|---|
|—|—|—|—|—|—|—|—|—|

Wyniki do wyboru — samodzielnie, po pomocy, nieukończone, błędny skutek, ograniczenie prototypu, niesprawdzone. Zapis na innej osobie, utrata danych lub niezamierzona wysyłka blokują odbiór danej czynności nawet przy jednym przypadku. Proponowany próg dla podstawowych zadań to minimum cztery z pięciu osób bez pomocy i zero błędnych skutków. To kryterium kolejnej próby, nie wynik badania.
