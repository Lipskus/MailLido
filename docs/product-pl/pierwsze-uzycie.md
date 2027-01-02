# MailLido · pierwsze użycie bez instrukcji

2 stycznia 2027 · [prototyp 2dadbbb](https://github.com/Lipskus/MailLido/commit/2dadbbb4d9f9942830ec2aa6683a223860abd55e) · [Plan prób](pierwsze-uzycie-plan.md) · [Roadmapa](../roadmap.md)

> [Ponowna próba po poprawkach i wyniki 01–59](pierwsze-uzycie-wyniki.md). Poniższe obserwacje dotyczą wersji sprzed zmian.

**Wstrzymać odbiór edycji kontaktów.** Można znaleźć właściwą osobę, kliknąć jej nazwisko i zapisać stanowisko komuś innemu. To najważniejszy problem przed dalszym dopracowaniem wyglądu.

## Co sprawdziłem

Symulacja pierwszego użycia w lokalnym Chromium, po polsku, na fikcyjnych danych. Start w domyślnej Poczcie. Najpierw korzystałem z nazw i dostępnych działań, bez wpisywania tras. Katalog 67 widoków pomógł później ustalić zakres i odnaleźć archiwizację. Nie liczę tej ścieżki jako samodzielnego odkrycia. Zadania na komputerze tworzyły jedną sesję pracy. Druga sesja zaczęła się na czystych danych przy szerokości telefonu. To ocena ekspercka osoby znającej projekt. Nie mierzono czasu pracy ani skuteczności nowych użytkowników. Wynik dotyczy lokalnej symulacji F2. Nie sprawdzano tu praw drugiego konta w F3.

## Błąd krytyczny · jak go powtórzyć

1. Przy 1366 × 768 otwórz Kontakty i dodaj Igę Testową z adresem iga@demo.example. Lista rośnie z 15 do 16 osób.
2. Wyszukaj „Iga”. Zostaje jeden wynik. Kliknij nazwisko. W edytorze nadal widnieją Marta Nowak i marta@port.example. Także po zaznaczeniu pola wyboru Igi edytor pokazuje Martę.
3. Wyłącznie na kopii testowej wpisz „Logistyka QA” w stanowisku i zapisz zmiany. Odśwież. Karta Marty pokazuje „Logistyka QA · Port”. Formularz nie ukrywa imienia Marty, lecz pozwala na zapis poza wynikiem wyszukiwania.
4. W osobnej sesji 390 × 844 przez Nowe → Kontakt dodaj Olę Mobilną z samym telefonem. Odśwież, wyszukaj Olę, kliknij nazwisko i wybierz Kartę osoby. Otwiera się Marta. Tu sprawdzono odczyt, bez zapisu.
5. Próba porównawcza na komputerze. Kliknięcie Klausa Webera otwiera jego dane, ale powrót prowadzi do odbiorców. Nowa osoba i przykładowy odbiorca zachowują się inaczej.

**Warunek poprawy.** Kliknięcie nazwiska otwiera tę samą osobę niezależnie od źródła rekordu. Zaznaczenie do operacji zbiorczej ma oddzielny stan. Gdy wybrana osoba znika z listy, edytor nie pozwala zapisać zmian bez jawnego wskazania adresata. Po zapisie i odświeżeniu trzeba porównać obie karty. Sprawdzić również dwie osoby o tym samym nazwisku, import, klawiaturę, anulowanie i powrót do filtra.

## Pozostałe obserwacje

|Cel|Wynik wykonanej próby|Co zmienić lub zachować|
|---|---|---|
|Dodać osobę|Udało się. Z listy 15 osób otwiera się „Dodaj pierwszy kontakt” i „Pierwsze kroki”. Przez Nowe formularz ma dodatkowo firmę.|Jeden formularz dostępny z obu miejsc. Po zapisie pokaż kartę utworzonej osoby.|
|Wprowadzić ten sam adres|Druga próba zatrzymana komunikatem „Adres jest już przypisany”.|Dodać przejście do istniejącej osoby, jeśli uprawnienia na to pozwalają.|
|Zmienić opiekuna|Zaznaczyłem Igę. Okno wymieniło ją z nazwiska i wyjaśniło zakres. Po odświeżeniu przy Idze była Ewa Lis.|Zachować ten wzorzec potwierdzenia.|
|Wycofać błędnie dodaną Igę|Nie znalazłem usunięcia ani archiwizacji Igi na liście i karcie. Kontakty → Blokady i wykluczenia → Archiwizacja kontaktu pokazały Martę bez wyboru osoby.|Dodać akcję na właściwej karcie z nazwą i skutkami. Jeśli trwałe usunięcie jest zabronione, wyjaśnić przyczynę i pokazać dostępną alternatywę.|
|Zarchiwizować i przywrócić Martę|Po odnalezieniu funkcji oba udziały zatrzymały się. Po przywróceniu zostały w pauzie z osobnymi akcjami wznowienia.|Zachować informację i brak automatycznego wznowienia.|
|Utworzyć pustą grupę|W Grupach i segmentach nie znalazłem sposobu. Widoczny zapis dotyczył segmentu.|Dać możliwość utworzenia grupy w tym miejscu lub opisać wymagany pierwszy krok.|
|Utworzyć grupę z osobą|Zaznaczenie Igi → Dodaj do grupy → Nowa grupa → Dodaj osoby. „Targi 27 (1)” zawierała Igę. Równocześnie widać „Segment dynamiczny” i „Kontakty: 16”.|Rozdzielić stały skład od reguł i podpisać liczebność całej bazy.|
|Wyjąć Igę z grupy|Kliknięcie nazwiska nie pokazało takiej akcji. Widoczne „Usuń grupę” dotyczyło całości.|Dodać „Usuń z grupy” przy osobie. Powtórzyć dla grupy z dwiema osobami.|
|Usunąć całą grupę|Anulowanie zachowało grupę. Potwierdzenie wymieniło grupę i chronione dane. Po usunięciu grupa zniknęła, Iga po odświeżeniu nadal była w kontaktach.|Zachować komunikat. Skład zatwierdzonej kampanii wymaga oddzielnej próby.|
|Zapisać segment|Po wyborze kraju DE i zapisie „Niemcy QA” nazwa i niemieckie wyniki pozostały po odświeżeniu.|Sprawdzić niezależne odnalezienie po utworzeniu drugiego segmentu.|
|Dodać i poprawić firmę|„Latarnia QA” została zapisana bez pracowników. Kliknięcie nazwy pozwoliło zmienić ją na „Latarnia QA 2”. Zmiana przetrwała odświeżenie. Nie znalazłem wycofania firmy w edytorze.|Przenieść przewidywalne otwieranie rekordu do Kontaktów. Wyjaśnić sposób wycofania firmy.|
|Przywrócić rozmowę|Archiwizacja zmniejszyła licznik z 12 do 11. W archiwum nadal dostępna ikona „Archiwizuj”. „Przywróć do odpowiedzi” przywróciło 12 po odświeżeniu.|W archiwum w tym samym miejscu pokazać czynność odwrotną.|
|Zapisać kampanię na później|„Targi Latarnia” pojawiła się po odświeżeniu ze stanem Szkic i zerem rozpoczętych. Otworzyłem ponownie formularz. Nie uruchamiałem wysyłki.|Osobno sprawdzić pełną treść i usuwanie szkicu.|
|Zlecić zadanie dotyczące Igi|Plan → Nowe zadanie otwiera „Nowe zadanie · telefon”. Lista kończyła się na Florianie, bez Igi.|Pozwolić najpierw wybrać rodzaj, następnie wyszukać osobę lub wyjaśnić ograniczenie.|
|Dodać osobę na telefonie|Na ekranie poczty są dwa „Więcej”. Górne otwiera katalog 67 widoków. Nowe → Kontakt zadziałało po poprawieniu błędnego pola telefonu.|Oddzielić nawigację użytkownika od katalogu demonstracyjnego.|

„Nie znalazłem” dotyczy wskazanej drogi. Nie rozstrzyga o istnieniu operacji w innych częściach produktu. Priorytet po zabezpieczeniu zapisu mają wycofanie osoby, zarządzanie składem grupy i zlecenie zadania dla nowego kontaktu.
