# F1 · Pierwsza seria — od odpowiedzi do kolejnego działania

29.12.2026 · [F0.2](../README.md) zaakceptowane. Zaakceptowany kierunek wizualny 01–03 z generatora, bez implementacji. [Scenariusze](../scenariusze.md): 01, 34, 43, 47, 59. [Roadmapa](../../roadmap.md).

[Pełna galeria F1](galeria.md) · [Uwagi do makiet](przeglad.md) · Wymagania F0.2 mają pierwszeństwo przed przykładowymi etykietami i danymi. W 04 przy kilku wykonawcach wybierz „Zespół”; w 05 nie wymagaj kompletu danych osoby ani języka.

## 01 · Poczta — jak zlecić telefon bez przekazania wątku?

![Poczta](01-poczta.png)

Adam wybiera odpowiedź Marty w filtrze Porty. Widać zatrzymanie kroku 3. Zapisuje zadanie w bocznym panelu z opisem dla Ewy i zachowuje szkic. Wysyła potwierdzenie osobno. Po przyjęciu listu wybiera „Czekam na zespół” z istniejącym zadaniem. Powrót zachowuje filtr i pozycję. Ewa nie ma dostępu do skrzynki ani plików.

## 02 · Karta klienta — kto ma następny ruch?

![Karta Marty](02-karta-klienta.png)

To karta osoby powiązanej z firmą Port. Adam widzi oś zdarzeń, istniejącą szansę na 12 000 EUR i zadanie Ewy. Kliknięcie nazwy firmy prowadzi do firmy, „Otwórz wątek” do konkretnej rozmowy. Wynik telefonu wraca do Adama. Ewa widzi tylko dostępne dane, w tym dozwoloną treść zadania.

## 03 · Kampania — dlaczego następny list nie wyjdzie?

![Porty](03-kampania.png)

Porty, Cold mailing, zwykły tekst, bez śledzenia i zapisu na newsletter. Zasady rezygnacji według [K5](../kampanie.md). Wersja 2 obejmuje 200 odbiorców, rozpoczęto 80, odpowiedziało 5 z 80 (6,25%). Szkic +20 nie jest aktywny. Panel wyjaśnia zatrzymanie kroku 3 u Marty; otwarcie rozmowy i powrót nie gubią strony. Podgląd wiersza nie powinien sam zaznaczać pola operacji masowych.

## Do ujednolicenia przed odbiorem

- Obrazy są oryginałami z generatora. Wspólny rekord testowy: Marta Nowak, Port, marta@port.example, fikcyjny numer +48 000 000 123 z karty. Nie używać numeru wygenerowanego w poczcie. Czas synchronizacji to nie czas zapisu zadania.
- Wspólna oś przykładowa: krok 1 dnia 17.01.2025, krok 2 dnia 21.01 o 10:15, odpowiedź 10:38 „Czy możemy porozmawiać w piątek po 12:00? Chciałabym omówić przesłaną ofertę.”, zapis zadania 10:41, potwierdzenie 10:42, telefon Ewy 24.01 o 12:30. Skorygować kolejność na karcie, cytat i godziny w kampanii. Po odpowiedzi żadnej kolejnej automatycznej wysyłki do tej osoby. Rozdzielić terminy działań ręcznych i wysyłek.
- Ujednolicić [logo](../../../assets/brand/maillido-logo-light.svg), pasek i typografię. Historia jako akcja obok pięciu sekcji K2. Odróżnić skróty zadań od duplikowania przycisków na karcie.
- Przy 1440 × 900 zweryfikować 15 pełnych wierszy zwykłej tabeli w trybie zwartym; nie wymuszać tej liczby dla podglądów wiadomości. Węższy ekran: zwinąć foldery, szczegóły na żądanie; telefon: lista → szczegóły → działanie, powrót do wiersza i szkicu. Zmiana zaznaczenia natychmiastowa, bez zależności od animacji.
- Przed akceptacją sprawdzić przypadki: brak dostępu, nieznany wynik wysyłki, długi adres, nowa odpowiedź w trakcie pracy, dwie firmy tej samej osoby, wybór czterech rodzajów kampanii. Obrazy nie potwierdzają działania ani dostępności.
