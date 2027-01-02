# MailLido — aktualna roadmapa produktu

02.01.2027 · **F0.2 zaakceptowane. F1 — kierunek przyjęty. F2 · 59 prób przeszło, odbiór wizualny otwarty. F3 · podstawy potwierdzone w CI, przełączenie katalogu pozostaje otwarte.** Odbiór tekstu, makiet, kodu i wydania to osobne decyzje. Nie obowiązuje odtwarzanie starych 60 widoków.

[Specyfikacja PL](product-pl/README.md) · [Bilans Sekaro](product-pl/porownanie.md) · [Scenariusze 01–59](product-pl/scenariusze.md) · [Indeks kodu](product-pl/indeks.md)

[Pomiary i uwagi do 67 ekranów](product-pl/f2-pomiary.md) · [59 prób podstawowych i ich warianty](product-pl/f2-proby.md) · [Wyniki 59 powrotów](product-pl/f2-powroty.md) · Ostatni przeliczony zestaw PNG [2dadbbb](https://github.com/Lipskus/MailLido/actions/runs/53285786183) · 728/728 prób prototypu, **0/67 identycznych PNG**, średnio 13,41% dużych różnic. [Foundation 2dadbbb](https://github.com/Lipskus/MailLido/actions/runs/53285786170) · 9/9 zadań, 719 testów backendu, 46 usługi publicznej, 17 CRM i 5 prób odzyskiwania i przekazania własności.

**02.01.2027 · próba lokalna.** Adam pozytywnie ocenił kierunek prototypu offline. Odbiór poszczególnych ekranów pozostaje otwarty. W kodzie są widoczne godziny pierwszej i ostatniej wysyłki na 26, kontekst wybranej sprawy w agendzie 67 i korekty wyglądu 30, 50 i 55. W Chromium 131 sprawdzono 10 szerokości planu od 320 do 1920 px, zmianę dnia, zmianę sprawy po odświeżeniu i fokus pola notatki. Przeszło 129 testów lokalnych oraz 11 kontroli układu i kontrastu. W CI sprawdzono 59 scenariuszy i ponownie porównano 67 ekranów.

## UX12e · Konto i dostęp · 02.01.2027

[12 makiet i 24 zrzuty](product-pl/ux12e/README.md) · [Inwentaryzacja](product-pl/ux-ekrany.md#ux12e) · [Foundation](https://github.com/Lipskus/MailLido/actions/runs/53344878855) · [Prototyp](https://github.com/Lipskus/MailLido/actions/runs/53344878900)

- Pilot CRM obsługuje konto 59, pierwsze uruchomienie 60, logowanie 61, drugi składnik 62, odzyskanie hasła 63 i zaproszenie 64. Wejście przez menu konta, `/crm/#account` lub ekran logowania. Motyw zapisuje się na koncie, gęstość pulpitu w przeglądarce dla danego użytkownika.
- Właściciel z instalatora konfiguruje organizację w `/crm/#setup`. Można włączyć 2FA, odebrać kody zapasowe, zmienić hasło i odwołać inne sesje. Reset hasła korzysta z osobnej konfiguracji poczty technicznej, bez niej wskazuje kontakt z administratorem. Nie zmieniano bazy ani konfiguracji produkcji.
- Otwarte w A1–A3 pozostają wybór języka organizacji, podgląd danych zapraszającego przed akceptacją kodu, dołączenie istniejącego konta i wymiana kodów zapasowych. Wysyłka SMTP była testowana z podstawionym połączeniem.
- Chromium na danych syntetycznych zaliczył 144 kombinacje i tryb systemowy przy ograniczonym ruchu. Powtórzono UX5–UX12d. Po doprecyzowaniu przycisku logowania w dwóch próbach F3 przeszło 9/9 zadań Foundation dla a3c90f5. Wynik osobnego przebiegu prototypu pod linkiem powyżej.
- **Odbiór 1:1 otwarty.** Przy progu 40 w dowolnym kanale RGB różnice obejmują 2,11–7,51% pikseli. Największa dotyczy ciemnego profilu, przede wszystkim nawigacji, odstępów i kontrolek.
- **56 z 67 ekranów** ma pary nowych makiet. Do uzupełnienia w UX1–UX3 pozostają 02 i 06–13. UX13 obejmuje 66, 67 i przekrojową kontrolę 67 ekranów.

## UX12d · Usługi i utrzymanie · 02.01.2027

[Makiety i porównania](product-pl/ux12d/README.md) · [Inwentaryzacja](product-pl/ux-ekrany.md#ux12d) · [Foundation](https://github.com/Lipskus/MailLido/actions/runs/53339462311) · [Prototyp](https://github.com/Lipskus/MailLido/actions/runs/53339462638)

- Pilot CRM od `/crm/#network` udostępnia administratorowi i właścicielowi sieć, TLS, rezygnację, stan systemu, kopie, odtwarzanie i aktualizacje. Dodano 14 makiet i 28 zrzutów. Po UX12d pary nowych makiet miało **50 z 67 ekranów**.
- Panel korzysta z istniejących API. Obsługuje m.in. sprawdzanie odbiornika, zadania TLS, prywatny podgląd tekstów, diagnostykę i globalną pauzę po potwierdzeniu. Bez migracji bazy.
- Manifesty kopii są sprawdzane lokalnie. Eksport planu aktualizacji nie uruchamia instalacji. Tworzenie kopii, próba przywrócenia, odtworzenie i aktualizacja pozostają po stronie operatora. Dalsze prace U5–U8 opisano w porównaniu.
- Chromium na danych syntetycznych zaliczył 168 kombinacji, tryb systemowy przy ograniczonym ruchu oraz regresję UX5–UX12c. Skrypt manifestów odrzucił zmienione archiwum. Dla kodu d36208b przeszło 9/9 zadań Foundation. Wynik osobnego przebiegu prototypu pod linkiem powyżej.
- **Odbiór 1:1 otwarty.** Przy progu 40 w dowolnym kanale RGB różnice obejmują 6,09–9,02% pikseli. Największa dotyczy ciemnego widoku kopii. Pozostają różnice typografii, kontrolek, położenia kolumn i oznaczeń stanu. Wspólna akcja „Odśwież” zastępuje przypadkowe zaproszenie osoby na trzech ciemnych makietach.

## UX12c · Zespół i audyt · 02.01.2027

[Porównaj makiety z pilotem](product-pl/ux12c/README.md) · [Inwentaryzacja](product-pl/ux-ekrany.md#ux12c) · [Foundation 76cf561](https://github.com/Lipskus/MailLido/actions/runs/53336582340) · [Prototyp F2](https://github.com/Lipskus/MailLido/actions/runs/53336582307)

- W pilocie CRM pod `/crm/#people`, `/crm/#roles` i `/crm/#audit-log` właściciel lub administrator otwiera osoby 48, prawa 49 i dziennik 50. Dodano 6 wzorców i 12 zrzutów. Po UX12c pary nowych makiet miały **43 z 67 ekranów**.
- Panel umożliwia tworzenie, ponawianie i cofanie zaproszeń, zmianę stanu konta, wspólny zapis przydziałów skrzynek i podgląd praw wynikających z roli oraz eksportu. Dziennik umożliwia filtrowanie po dacie, kodzie, wykonawcy i identyfikatorze. Wersja danych chroni przed zapisem nieaktualnej roli. Bez migracji bazy.
- Kod zaproszenia przekazuje się ręcznie. Przed wyłączeniem konta można sprawdzić liczbę otwartych zadań i szans. Przekazanie spraw odbywa się w sprzedaży. Definiowanie własnych ról pozostaje w U4.
- W Chromium na danych syntetycznych przeszły 72 kombinacje widoków, szerokości i motywów, tryb systemowy przy ograniczonym ruchu i wcześniejsze scenariusze UX5–UX12b. Pierwsza kontrola wykryła kolejność wpisów API. Skorygowano schemat i klienta. Po wykryciu problemu z kontrastem w ustawieniach zsynchronizowano przełączanie tekstu i tła. Lokalnie przeszło 48 kontroli klatek. Wszystkie 9 zadań Foundation przeszło dla 76cf561. Oddzielny przebieg prototypu F2 był w toku podczas zapisu.
- **Odbiór 1:1 otwarty.** Przy progu 40 w dowolnym kanale RGB różnice obejmują 5,25–6,64% pikseli. Największa różnica dotyczy ciemnego widoku osób. Do porównania pozostają typografia, odstępy w panelach i wysokości wierszy.

## UX12b · Skrzynki i domeny · 02.01.2027

[Porównaj makiety z pilotem](product-pl/ux12b/README.md) · [Inwentaryzacja](product-pl/ux-ekrany.md#ux12b) · [Foundation 2afd256](https://github.com/Lipskus/MailLido/actions/runs/53333997934) · [Prototyp F2](https://github.com/Lipskus/MailLido/actions/runs/53333998202)

- Pięć ekranów pilota CRM od 43 do 47 jest dostępnych w menu **Skrzynki** pod `/crm/#boxes` dla administratora lub właściciela. Dodano 10 makiet oraz 20 zrzutów z komputera i telefonu. Po UX12b pary nowych makiet miało 40 z 67 ekranów.
- Działają testy połączeń przed zapisem i po nim, diagnostyka zbiorcza, osobna aktywacja, zlecenie synchronizacji, limit dobowy, stopki językowe oraz pomiar obecności SPF, DKIM, DMARC i MX. Zmiana limitu zachowuje stan konta. Dla DNS przebuduj obraz backendu z programem dig. Bez migracji bazy.
- Do dalszej realizacji U1–U3 pozostają między innymi OAuth, rezerwa wysyłek i harmonogram, HTML stopki, import S/MIME i domeny linków. Próby na danych syntetycznych nie obejmowały rzeczywistych dostawców ani wysyłki.
- Chromium przeszedł 120 kombinacji widoków, szerokości i motywów oraz przełączanie systemowe z ograniczonym ruchem przy 320 px. Bez poziomego przepełnienia. Regresja UX5–UX12a przeszła. Wszystkie 9 zadań Foundation przeszło dla 2afd256. Odrębny przebieg prototypu F2 był w toku podczas zapisu.
- **Odbiór 1:1 otwarty.** Przy progu 40 w dowolnym kanale RGB różnice obejmują 6,26–12,00% pikseli. Najwięcej zmian wymaga ciemny formularz 44. Zachować czytelne etykiety, stany błędów i dostępność na wąskich ekranach.

## UX12a · Integracje i API · 02.01.2027

[Makiety i zrzuty UX12a](product-pl/ux12a/README.md) · [Inwentaryzacja](product-pl/ux-ekrany.md#ux12a) · [Foundation e31aeff](https://github.com/Lipskus/MailLido/actions/runs/53331064476) · [Prototyp F2](https://github.com/Lipskus/MailLido/actions/runs/53331064396)

- W pilocie CRM pod `/crm/#integrations`, `/crm/#api-keys` i `/crm/#external-calendars` działają połączenia 40, klucze 41 i zewnętrzne kalendarze 42. Dodano 6 wzorców i 12 zrzutów. Schemat nowej aplikacji Django powstaje przy instalacji, bez przenoszenia danych.
- Test webhooka używa fikcyjnego licznika. Rzeczywista wysyłka jest ręczna. Adresy HTTPS konfiguruje operator. Klucze dają odczyt wybranych liczników szans i kontaktów, bez dostępu do sesji panelu. Widok kalendarzy importuje zajętość z ICS i pokazuje kolizje między źródłami użytkownika. [Dalszy zakres R4](product-pl/ux12a/README.md#testy-i-granice-etapu) obejmuje automatyczną obsługę zdarzeń oraz synchronizację w tle.
- W Chromium na danych syntetycznych przeszły 72 kombinacje widoków, szerokości i motywów, tryb systemowy, ograniczenie ruchu oraz ponowne przebiegi UX5–UX11. Testy parsera przeszły w UTC i Europe/Warsaw. W Foundation przeszło 9/9 zadań, w tym 757 testów backendu, 46 usługi publicznej, 19 CRM oraz 5 odzyskiwania i przekazania własności.
- **Odbiór 1:1 otwarty.** Przy progu 40 różnice RGB zajmują 5,30–7,25% obrazu. Największe występują w ciemnym widoku kluczy. Po UX12a pary nowych makiet miało 35 z 67 ekranów.

## UX11 · Automatyzacje i raporty · 02.01.2027

[Galeria UX11](product-pl/ux11/README.md) · [Inwentaryzacja](product-pl/ux-ekrany.md#ux11) · [Foundation 7299b30](https://github.com/Lipskus/MailLido/actions/runs/53328039580) · [Prototyp F2](https://github.com/Lipskus/MailLido/actions/runs/53328039623)

- W pilocie CRM działają 35 Automatyzacje, 36 Decyzje i wykonania, 37 Raport kampanii, 38 Raporty operacyjne i 39 Raport sprzedaży. Dodano 10 makiet oraz 20 zrzutów z Chromium. Wspólne menu prowadzi do `/crm/#rules` i `/crm/#reports`. Bez migracji bazy.
- Administrator lub właściciel włącza regułę, sprawdza zdarzenia i decyduje o zadaniu dla opiekuna. Raporty korzystają z danych serwera, kontrolują dostęp do skrzynek i eksportu, rozdzielają waluty oraz oznaczają niepełny okres wysyłek. [Zakres i dalsze prace R1–R3](product-pl/ux11/README.md#zakres-odbioru) obejmują m.in. skanowanie w tle i dodatkowe źródła zdarzeń.
- Lokalnie przeszło 120 kombinacji szerokości i motywów od 320 do 3840 px, 10 zmian kolorów systemu, próby interakcji UX11 i ponowne przebiegi UX5–UX10. W teście widoków użyto danych syntetycznych. GitHub wykrył przejściowy spadek kontrastu w Kontaktach. Zachowano przesunięcie panelu bez zanikania. Foundation 7299b30 zakończyło się powodzeniem w 9/9 zadaniach. Przeszły 754 testy backendu, 46 usługi publicznej, 19 CRM i 5 odzyskiwania oraz przekazania własności. Osobny przebieg prototypu F2 ma własny wynik pod linkiem powyżej.
- **Odbiór 1:1 otwarty.** Przy progu 40 różnice RGB zajmują 7,15–14,79% obrazu. Największe występują w ciemnym raporcie operacyjnym. Po UX11 nowe wzorce miały 32 z 67 ekranów.

## UX10 · Plan i terminy · 02.01.2027

[Galeria UX10](product-pl/ux10/README.md) · [Inwentaryzacja](product-pl/ux-ekrany.md#ux10) · [Foundation 3747067](https://github.com/Lipskus/MailLido/actions/runs/53325350893) · [Prototyp](https://github.com/Lipskus/MailLido/actions/runs/53325350895)

- Pilot CRM obejmuje zadania 32 pod `/crm/#plan`, kalendarz 33 pod `/crm/#calendar` i szczegóły wpisu 34. Użytkownik może zmieniać wykonawcę i termin, sprawdzić widoczne kolizje, pobrać ICS i przygotować osobną wiadomość w Poczcie. Bez migracji.
- 6 makiet i 12 zrzutów. Chromium z symulowanym API przeszło 72 kontrole szerokości w obu motywach, zmianę kolorów systemowych, ograniczenie ruchu oraz regresje UX5–UX9. [Foundation API](https://github.com/Lipskus/MailLido/actions/runs/53324181867) oraz Foundation dla kodu 3747067 przeszły po 9/9 kontroli. Osobny test prototypu trwał w chwili zapisu.
- Odbiór 1:1 otwarty. Duże różnice RGB przy progu 40 zajmują 5,74–15,65% pikseli. Najwięcej w ciemnym miesiącu. [Dalsze prace S3 i S4](product-pl/ux10/README.md#zakres-odbioru) obejmują m.in. odpowiedzi uczestników i historię zmian zaproszeń. Po UX10 nowe pary makiet miało 27 z 67 ekranów.

## UX9 · sprzedaż · 02.01.2027

[Galeria UX9](product-pl/ux9/README.md) · [Inwentaryzacja](product-pl/ux-ekrany.md#ux9) · [Foundation 86a85ff](https://github.com/Lipskus/MailLido/actions/runs/53323154723) · [Prototyp](https://github.com/Lipskus/MailLido/actions/runs/53323154646)

- Pilot `/crm/#sales` obejmuje tablicę 29, listę 30 i kartę szansy 31. Działa przeciąganie kart, wybór etapu z menu, przejście z sumy do listy dla etapu i waluty, zmiana wyniku, zadania z osobnym wykonawcą oraz odświeżenie po konflikcie edycji. UX9 nie wymaga migracji.
- 6 makiet i 12 zrzutów. Chromium z symulowanym API przeszło 72 kontrole szerokości od 320 do 3840 px w obu motywach, próbę ograniczenia animacji i scenariusze sprzedaży. Przeszły regresje UX5–UX8. Foundation dla kodu 86a85ff przeszło 9/9 kontroli. Osobna próba prototypu trwała podczas zapisu.
- Odbiór 1:1 pozostaje otwarty. Różnice RGB przy progu 40 wynoszą 6,83–12,29%. Po UX9 pary nowych makiet miały 24 z 67 ekranów. [Ograniczenia pilota i dalsze próby](product-pl/ux9/README.md#zakres-odbioru). Plan i terminy opisuje UX10 powyżej.

## UX8 · kreator kampanii · 02.01.2027

[Galeria UX8](product-pl/ux8/README.md) · [Inwentaryzacja](product-pl/ux-ekrany.md#ux8) · [Foundation edf8769](https://github.com/Lipskus/MailLido/actions/runs/53321038513) · [Prototyp](https://github.com/Lipskus/MailLido/actions/runs/53321038520)

- Pilot `/crm/#wizard` obejmuje rodzaj 19, kwalifikację 21, treść 22, zasady 23, nadawców i czas 24 oraz kontrolę 25. Przed uruchomieniem potrzebna jest migracja `maildesk.0004_campaignplan`. Szkic roboczy jest prywatny. Test i przygotowanie synchronizują wersję z kampanią. Zatwierdzenie i start to odrębne operacje.
- 12 makiet, 24 zrzuty. Chromium z symulowanym API przeszło 144 kontrole szerokości od 320 do 3840 px w obu motywach, próbę ograniczenia animacji i scenariusz do startu. Przeszły regresje UX5–UX7 oraz Foundation 9/9 dla kodu edf8769. Wśród 751 zaliczonych testów backendu jest próba blokady odbiorcy po zatwierdzeniu oraz powtórzenia startu. Osobna kontrola prototypu trwała podczas zapisu.
- Odbiór 1:1 otwarty. Różnice RGB przy progu 40 wynoszą 5,49–8,62%. Pilot korzysta z jednej skrzynki i dwóch celów dostawcy. Pozostają m.in. wybór innego prowadzącego, wyjątki dla szans, subskrypcje, rezerwa nadawców i próby z dostawcą. [Pełny zakres odbioru](product-pl/ux8/README.md#zakres-odbioru). Sprzedaż opisuje UX9 powyżej.

## UX7 · kampanie i kolejka · 02.01.2027

[Galeria UX7 i instrukcja](product-pl/ux7/README.md) · [Inwentaryzacja](product-pl/ux-ekrany.md#ux7) · [Foundation](https://github.com/Lipskus/MailLido/actions/runs/53318002058) · [Prototyp](https://github.com/Lipskus/MailLido/actions/runs/53318002144)

- W pilocie `/crm/#campaigns` dostępne są lista 18, przegląd 20, odbiorcy 03, kolejka 26 i dialog 27. Dostęp zależy od uprawnień skrzynek. Nowa partia powstaje jako osobny szkic. Weryfikacja próby nie ponawia wysyłki. Przed uruchomieniem wymagana migracja `maildesk.0003_batch`.
- 10 makiet i 20 zrzutów. Lokalnie przeszło 100 kontroli szerokości w obu motywach na danych testowych, próby interakcji i regresje UX5–UX6. Foundation dla [pierwszej wersji API](https://github.com/Lipskus/MailLido/actions/runs/53316995505) oraz dla kodu pilota d3d1782 przeszło po 9/9. Odrębna kontrola prototypu trwała podczas zapisu.
- Odbiór 1:1 pozostaje otwarty. Różnice przy progu RGB 40 wynoszą 8,73–13,78%. Do sprawdzenia na trwałych danych pozostają m.in. duże listy odbiorców, terminy pierwszej i ostatniej wysyłki, limity oraz potwierdzenia dostawcy. Obecny przegląd podaje najwcześniejszy możliwy termin kampanii. Kreator opisuje UX8 powyżej.

## UX6 · edytor, materiały i szablony · 02.01.2027

[Galeria UX6 i pomiary](product-pl/ux6/README.md) · [Zaplecze 9/9](https://github.com/Lipskus/MailLido/actions/runs/53314676439) · [Kod interfejsu](https://github.com/Lipskus/MailLido/commit/71d68fc2fe246b910674f77033ef6db309e415d7) · [Foundation](https://github.com/Lipskus/MailLido/actions/runs/53316118256) · [Prototyp](https://github.com/Lipskus/MailLido/actions/runs/53316118279)

- Pilot CRM obejmuje 14, 15 i 28. Automatyczny zapis szkiców, DW i UDW, wiele załączników, wersje plików i szablonów, kopia wybranej wersji. Wymaga migracji maildesk 0002.
- Sześć makiet, 16 zrzutów, lokalnie 60 kombinacji widoku, motywu i szerokości oraz regresja UX5. Odbiór 1:1 otwarty. Różnice 6,39–9,46% przy progu RGB 40. Przed pełnym odbiorem pozostają m.in. skanowanie i kwarantanna, przypomnienia, formatowanie, porównanie wersji i testy na trwałych danych. Szczegóły w galerii. Kampanie opisuje UX7 powyżej.

## UX5 · poczta · 02.01.2027

[01 jasny](product-pl/ux5/01-light.png) · [01 ciemny](product-pl/ux5/01-dark.png) · [16 jasny](product-pl/ux5/16-light.png) · [16 ciemny](product-pl/ux5/16-dark.png) · [17 jasny](product-pl/ux5/17-light.png) · [17 ciemny](product-pl/ux5/17-dark.png)

Sześć makiet w dwóch motywach. Lista i rozmowa dzielą jeden widok. Kosz, archiwum i powiązania korzystają z tego samego układu. API otrzymało widok stronicowany, osobiste oznaczenia oraz powiązania z osobą, firmą lub szansą. Przed uruchomieniem zastosować migrację maildesk.

- [Pilot UX5, porównania i instrukcja testów](product-pl/ux5/README.md) · [kod](https://github.com/Lipskus/MailLido/commit/5fdf438f6b3797e0d2693ee3a5fbd7804a124df5) · [Foundation](https://github.com/Lipskus/MailLido/actions/runs/53313445830) · [próby prototypu](https://github.com/Lipskus/MailLido/actions/runs/53313445826).
- 01, 16 i 17 działają w pilocie /crm/. Lokalnie przeszło 60 kombinacji widoku, motywu i szerokości na danych testowych. Zapisano 12 zrzutów. Odbiór 1:1 otwarty, różnice 9,50–13,59% przy progu RGB 40. Do sprawdzenia na trwałych danych pozostają dostępy, szkice, dostarczenie i powiązania. Edytor opisuje UX6 powyżej.

## UX4 · pilot CRM · 02.01.2027

[Porównanie sześciu wzorców i 12 zrzutów](product-pl/dzisiaj/ux4/README.md) · [Test interakcji](../frontend/tests/visual/ux4.cjs)

- 04 · w `/crm/#today` działa kolejka A z edytorem C. 58 · `/crm/#search` łączy wyszukiwanie i przypomnienia. 65 · `/crm/#first` prowadzi przez cztery kroki konfiguracji. Po uwadze o gęstości 58 i 65 otwierają się w panelach nad działającym pulpitem, w tej samej karcie.
- Chromium 131 z atrapami API · 60 kombinacji widoku, motywu i szerokości bez poziomego przepełnienia. Sprawdzono powrót do szkicu, ograniczenie ruchu, jedną próbną wysyłkę do atrapy, widok obserwatora i utratę dostępu. Regresja Kontaktów przeszła.
- [Foundation 54086e6](https://github.com/Lipskus/MailLido/actions/runs/53309582351) · 9/9 zadań zakończonych powodzeniem, w tym frontend CRM i odzyskiwanie dostępu. [Osobna kontrola prototypu F2](https://github.com/Lipskus/MailLido/actions/runs/53309582235) trwała w chwili zapisu. Zrzuty UX4 i sprawdzenie interakcji w panelach wykonano lokalnie.
- Odbiór 1:1 otwarty. Powyżej progu RGB 40 pozostało 9,98–11,75% pikseli. Do sprawdzenia na trwałych danych są m.in. odpowiedzi i załączniki, konfiguracja skrzynek i zespół. Do uzupełnienia pozostają pełne liczniki, historia powiadomień i procesy poza wysyłkami. Pocztę opisuje UX5 powyżej.

## UX1–UX13 · inwentaryzacja · 02.01.2027

[Spis ekranów i stanów](product-pl/ux-ekrany.md) · [CSV do filtrowania](product-pl/ux-ekrany.csv)

- Przypisano 67/67 numerów F1, z powiązaniami do 59 scenariuszy F2. Spis obejmuje 22 grupy stanów wspólnych i 9 profili ruchu oraz responsywności. Numeracja F1 pozostaje bez zmian.
- UX1–UX3 obejmują 10 widoków CRM. Pilot 05 ma pomiary obu motywów. Pozostaje odbiór pozostałych funkcji i nowych wariantów. UX4 obejmuje 04, 58 i 65.
- UX5–UX6 obejmują pocztę i edycję, UX7–UX8 kampanie, UX9–UX10 sprzedaż i plan, UX11 reguły i raporty. UX12 obejmuje 24 pozycje w pięciu częściach od integracji po logowanie. UX13 prowadzi 66 i 67 oraz powtórkę wszystkich 67 pozycji.
- Nowe pary makiet są udokumentowane dla 01, 03, 04, 05, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 58 i 65. Dla pozostałych 46 potwierdzić wzorce obu motywów. Odbiór 1:1 wszystkich ekranów otwarty. Etapy UX porządkują prace wizualne i nie zmieniają statusów F2–F8.

## Dzisiaj · A2 · 02.01.2027

Adam wybrał **A + C**. Gotowe są finalne makiety do oceny w [ciemnym](product-pl/dzisiaj/dzisiaj-ciemny.png) i [jasnym](product-pl/dzisiaj/dzisiaj-jasny.png) motywie. Kolejka A pozostaje widoczna podczas pisania odpowiedzi w prawym panelu C. [Opis interakcji i pierwotne koncepcje](product-pl/dzisiaj/README.md).

Wariant A+C trafił do pilota UX4. Wyniki i rozbieżności opisano w [porównaniu](product-pl/dzisiaj/ux4/README.md).

## UX1–UX3 · Kontakty w /crm/ · 02.01.2027

- UX1. Przebudowano wyszukiwanie, zaznaczenia, sortowanie i filtry bieżącej strony. Statusy blokad i sprzeciwów są nadal widoczne. Zachowano pierwotne uprawnienia.
- UX2. Na otwartej karcie skrócono nawigację. Konto rozwija motyw, sesje i dostępne opcje administracyjne. Firmy są w zakładce nad tabelą. Zmieniono ikony, kolumny, odstępy i pola obu motywów.
- UX3. Animacje menu, filtrów, zaznaczenia i panelu respektują ograniczenie ruchu. Próba lokalna obejmuje też zamknięcie menu przez Escape, powrót ze szkicem, sortowanie dat i zapis telefonu. [Pomiary UX1–UX3](product-pl/motywy.md) po korekcie szerokości tabeli i menu w 9 rozmiarach. Udział pikseli przekraczających próg spadł z 10,46% do 7,28% dla jasnego i z 14,54% do 8,60% dla ciemnego. Pierwszy przebieg wykazał nieaktualną nazwę przycisku dodawania w próbie CRM. Zaktualizowano też ścieżki do dziennika i wylogowania. [Foundation f3934e4](https://github.com/Lipskus/MailLido/actions/runs/53302850353) przeszło 9/9. Potwierdzono 19 testów CRM, 5 odzyskiwania i 3 interfejsu. [Osobna kontrola prototypu](https://github.com/Lipskus/MailLido/actions/runs/53302850275) trwała w chwili zapisu. Odbiór 1:1 pozostaje otwarty.
- [Nagranie z Chromium](product-pl/MailLido-UX1-UX3.mp4) pokazuje otwarcie kontaktu, zmianę motywu oraz filtrowanie zaznaczonych osób. Dane przykładowe, animacje odtworzone w 25 klatkach na sekundę.

## F3 · wygląd konta · 02.01.2027

- Panel główny ma motywy jasny, ciemny i systemowy. Preferencję przechowuje Django na koncie. Nowe konta korzystają z ustawień urządzenia. Wymagana migracja appearance.0001_initial.
- Dodano przejścia kolorów, animowane zaznaczenie i wejście karty oraz obsługę ograniczenia ruchu. Panel główny i pilot /crm/ współdzielą ustawienie. Poprawiono powrót fokusu po zamknięciu karty przez Escape. [Testy produktu po poprawce](https://github.com/Lipskus/MailLido/actions/runs/53300229286) przeszły.
- [Porównanie obu motywów](product-pl/motywy.md) obejmuje dane demonstracyjne i 9 szerokości od 320 do 1920 px. Odbiór wizualny 1:1 pozostaje otwarty.
- [Kod 08ae55b](https://github.com/Lipskus/MailLido/commit/08ae55b5414b14e6cdc34d949ead65429394fbec) · [Foundation 9/9](https://github.com/Lipskus/MailLido/actions/runs/53300633055). Przeszło 747 testów backendu, 19 CRM, 5 odzyskiwania i 3 interfejsu. [Osobna kontrola prototypu](https://github.com/Lipskus/MailLido/actions/runs/53300633047) trwała w chwili zapisu.
- [Próba porównawcza](../frontend/tests/visual/contact-themes.cjs) w Chromium 131. Różnice powyżej 40/255 w co najmniej jednym kanale RGB obejmują 10,46% pikseli jasnego widoku i 14,54% ciemnego.

## F3 · niezależne konta · 02.01.2027

**[Próby na osobnych kontach](product-pl/f3.md#02012027--niezależne-konta-w-crm) · [kod bdf49e1](https://github.com/Lipskus/MailLido/commit/bdf49e115019ccf60c1d06f90f98f296506b11fd).** Scenariusze 05, 22, 35 i 43 w zakresie opisanym w raporcie.

- Wykonawca zleconego telefonu może zmienić termin bez zmiany właściciela. Autor może przekazać zadanie. Wynik i anulowanie mają jedną wspólną decyzję także przy dwóch jednoczesnych zapisach.
- W pilotażowym Planie sprawdzono trzy sesje Django. Wylogowanie usuwa treść otwartej karty autora. Druga osoba może kontynuować pracę. Dostęp do zadania nie nadaje dostępu do prywatnej poczty.
- Przy zapisie kontaktów i grup oraz zastosowaniu CSV backend ponownie sprawdza aktualne uprawnienia. Osiem operacji przetestowano przy trzech rodzajach zmiany dostępu. Sprawdzono także edycję wspólnego kontaktu i usunięcie grupy przez różnych użytkowników.
- [Foundation 9/9](https://github.com/Lipskus/MailLido/actions/runs/53297562991). Backend 746/746, w tym 27 nowych, bez ubytków wobec 8ab8a54. Usługa publiczna 46/46, CRM 18/18, odzyskiwanie 5/5, interfejs produktu 3/3. [Prototyp](https://github.com/Lipskus/MailLido/actions/runs/53297562843) w toku.

Nadal otwarte pozostają wybór dowolnego kontaktu do zlecenia w pilotażu, powiadomienia i przełączenie katalogu. Środowisko testowe z Django działa oddzielnie od demonstracji offline.

## Priorytet od 02.01.2027 · pierwsze użycie

**[Wyniki 59 prób krok po kroku](product-pl/pierwsze-uzycie-wyniki.md) · [kod 8ab8a54](https://github.com/Lipskus/MailLido/commit/8ab8a54a989e0770586fdb15b42b532c8f0ca661).** W symulacji pierwszego użycia przeszło 59/59 prób. W 52 wystarczyła zwykła nawigacja. W siedmiu (03, 04, 16, 25, 27, 31, 35) użyto katalogu do wejścia w stany demonstracyjne. Po doprecyzowaniu informacji o odbiorcy, etapie, uczestniku i dostawcy kalendarza 193/193 sprawdzane kliknięcia dało się wykonać po jednoznacznej nazwie przycisku. Wcześniej było to 185/193.

- **Kontakty i grupy.** Edycja nowej osoby zachowuje właściwy rekord po wyszukaniu i odświeżeniu. Sprawdzono szerokości 390 i 1366 px, korektę telefonu z importu, pustą grupę i wypisanie osoby bez usuwania kontaktu. Trwałe usunięcie omyłkowo dodanego, nieużywanego kontaktu wymaga potwierdzenia. Powiązania blokują usunięcie.
- **Archiwum i zadania.** Sprawdzono przywrócenie nowej firmy i osoby, blokadę wysyłki do archiwum, powrót do rozmowy i zakończenie zadania dla nowej osoby w jednej sesji. Między oddzielnymi profilami ten typ zadania można przypisać tylko sobie.
- **Weryfikacja.** Lokalnie przeszły 62 testy, w tym 13 prób pierwszego użycia powtórzonych również w samodzielnym HTML. [Foundation](https://github.com/Lipskus/MailLido/actions/runs/53292811067) 9/9. Raporty JUnit zawierają 719 testów backendu i 46 usługi publicznej, bez ubytków wobec 20b28df. Dodatkowo przeszło 17 prób CRM, 5 odzyskiwania i 3 interfejsu produktu. [Prototyp](https://github.com/Lipskus/MailLido/actions/runs/53292811052) 741/741, w tym 663 testy z 114 plików wariantów. Sprawdzono 288 odnośników w 59 scenariuszach.
- **Do odbioru z użytkownikami.** [Próba bez podpowiedzi](product-pl/pierwsze-uzycie-plan.md) z naciskiem na usunięcie i archiwizację, ostatnią osobę w grupie oraz przekazywanie zadania. Osobno pozostają warianty serwerowe F3 i odbiór wizualny F2.

### Historia zmian

[Wyniki symulacji na 2dadbbb](product-pl/pierwsze-uzycie.md) · [Plan zadań bez instrukcji dla 59 scenariuszy](product-pl/pierwsze-uzycie-plan.md)

Wstrzymujemy dalsze dopasowanie pikseli na czas oceny użyteczności. Po kliknięciu nowej osoby edytor pozwolił zmienić stanowisko Marty. Błędne otwarcie karty powtórzono przy szerokości 390 px. Najpierw zabezpieczyć tożsamość osoby przy zapisie i porównać obie karty po odświeżeniu. Następnie sprawdzić wycofanie kontaktu, usuwanie pojedynczej osoby z grupy i zlecanie zadania dla nowego kontaktu. Badanie z nowymi użytkownikami pozostaje do wykonania. Dotychczasowe CI dotyczy działania prototypu, nie samodzielności użytkowników.

**02.01.2027 · pierwsze poprawki użyteczności.** Lokalne próby edycji na 390 i 1366 px, utworzenia pustej grupy, wyjęcia jednej osoby oraz zlecenia zadania dla nowego kontaktu przeszły. Formularz sprawdza duplikat, archiwizacja zachowuje kontakt, przywrócenie nie uruchamia wysyłki. Zlecenie Ewie sprawdzono przez zmianę roli w jednej sesji. Między osobnymi profilami ten nowy rodzaj zadania można zapisać tylko dla siebie. Trwa przegląd dojścia do 59 scenariuszy i sprawdzenie CI. [Testy regresji](../next/web/tests/f2-first-use.spec.ts)

**02.01.2027 · kontakty, import i nawigacja.** Dla [3ddb069](https://github.com/Lipskus/MailLido/actions/runs/53290449403) Foundation zakończyło się wynikiem 9/9. Kolejne trzy testy lokalne potwierdziły wybór osoby z wyszukiwarki, ochronę ręcznej zmiany przy cofnięciu 209 wierszy oraz przywrócenie rozmowy. W menu Więcej dodano bezpośrednie przejścia przez „Poczta i administracja”. Numery ekranów pozostają w oddzielnie podpisanym katalogu demonstracyjnym. Ostatnie wyniki CI i przegląd dojścia do funkcji będą odnotowane po zakończeniu przebiegów.

**02.01.2027 · próby 01–59.** Dwa lokalne przejścia po 59 prób UI zakończone. Na 166 punktów nawigacji z katalogu demonstracyjnego skorzystano 25 razy w pierwszym i 13 razy w drugim przejściu. Poza zmianami programu znaczenie miało też poznanie ścieżek. [Foundation d3e6749](https://github.com/Lipskus/MailLido/actions/runs/53291096911) przeszło 9/9. Dodano powrót do historii importu, archiwizację na karcie Marty oraz dostęp do kalendarzy z formularza spotkania. Przeszło 10/10 lokalnych testów regresji. Trwa ostatnia próba nawigacji i CI.

## Dwa pakiety prac

1. **F2.** Wspólna poprawa układu 67 ekranów według makiet i korekt F1 oraz obsługi wariantów 59 scenariuszy. Poprawki obejmują wybór źródła danych na 13, zmianę partii na 26, wyszukiwanie telefonu na 30, odróżnianie kopii z tej samej sekundy na 55 i przechodzenie między sprawami na 67.
2. **Weryfikacja F2 i F3.** Testy przeglądarkowe, ponowny pomiar obrazów i sprawdzenie zaplecza w GitHub Actions. Wszystkie 59 scenariuszy przeszło również kontrolę po odświeżeniu przy 320, 901 i 1280 px. Potwierdzono wybór formatu daty oraz powrót z powiązanego zdarzenia w audycie. Kliknięcie odbiorcy pozostawia fokus w wierszu, Enter przenosi go do szczegółów. Powrót przez Esc sprawdzono na dziewięciu trasach przy 1024 i 1586 px.

[Lokalna kontrola układu](product-pl/f2.md#kontrola-67-ekranów-na-19-szerokościach) objęła 1273 pomiary bez zgłoszonych błędów. Po zmianie obsługi myszy przeszło 5/5 prób powrotu. Dodatkowo sprawdzono 04 i 67 w języku niemieckim przy 23 szerokościach z zaznaczoną sprawą i szkicem notatki. W 46 układach nie wykryto błędów kontrolek ani poszerzenia dokumentu. Wyniki dotyczą widoków początkowych i nie oznaczają odbioru 1:1.

**Kontrast.** Sprawdzono lokalnie obie palety przy 1440 px, w tym inicjały, podgląd oferty, liczby i ostrzeżenia. Przeszło 11/11 prób układu i kontrastu oraz 131/131 testów powiązanych funkcji. W obu motywach potwierdzono kontrast wybranych elementów na 01, 02, 15, 21, 22, 27, 40 i 50.

Dla wersji e792995 w porównaniu z [d025464](https://github.com/Lipskus/MailLido/actions/runs/53010821691) zmalał udział dużych różnic na 13, 26, 30, 55 i 67. Po zwiększeniu kontrastu wzrósł na 01, 02, 15, 21, 22, 40 i 66, najwyżej o 0,081 punktu procentowego na 02. Na pozostałych 55 ekranach liczba dużych różnic się nie zmieniła.

**Kampanie 22–25.** Edytor rozróżnia Martę i centralę. Reguły kontaktu pokazują zapisany wyjątek, a kontrola treści odrzuca m.in. słowo NONSTOP i zmienioną ścieżkę rezygnacji. Harmonogram pokazuje wykluczenie regionalne i ostatnią synchronizację skrzynek. Przed próbą i po uruchomieniu można porównać cztery kopie z dwóch kont w PL i DE. Sprawdzono rozdzielenie treści Marty i centrali, rezygnację, harmonogram regionalny i cztery wersje przed próbą oraz po starcie.

**Działania w wierszach i wybór danych.** Na 26 menu wskazuje odbiorców wybranej partii po sortowaniu. Na 30 można podejrzeć inną szansę i dodać ją do porównania bez utraty szkicu. Na 13 ikony wskazują wartości pozostające w historii. Na 55 przycisk katalogu pozwala wybrać wcześniejszą ścieżkę w tym samym magazynie. Na 67 kwoty prowadzą do składowych otwartych szans w wybranej walucie. GitHub potwierdził pięć dodatkowych wariantów prób 09, 19, 26, 27 i 38. Lokalnie po poprawkach przeszło 192/192 testów i 11/11 kontroli układu oraz kontrastu.

**Raport sprzedaży, sieć i TLS.** Na 39 zamknięcie składowych kwoty przywraca fokus w miejscu otwarcia. Na 51 widać wyniki poszczególnych testów. Na 52 dodanie domeny rozpoczyna symulację bez certyfikatu. Walidacja i przełączenie są osobnymi operacjami. Lokalnie przeszły 52 testy, 59 prób w 1920 × 1080 oraz 11 kontroli układu i kontrastu. Sprawdzono 121 współrzędnych. GitHub potwierdził 121 pomiarów i cztery dodatkowe warianty prób 24, 25 i 49.

**Położenie tabel i wynik kopii.** Na ekranach 03, 05, 13, 25, 26, 30 i 67 poprawiono odstępy. Na 55 wybór kopii i przycisk szczegółów podają osobno wynik transferu, weryfikacji i próby odtworzenia. [Kontrola](../next/web/tests/f2-task-locale.spec.ts#L253) sprawdza dodatkowo 10 górnych krawędzi tabel i 8 pierwszych wierszy. Lokalnie 114/114 pomiarów w granicach 3 px, 15 pełnych wierszy przy 1440 × 900 oraz 33/33 testy szczegółów i kopii. GitHub potwierdził 114 pomiarów oraz opis przy częściowej awarii i po ponowieniu.

**Geometria 67 ekranów.** Po sprawdzeniu wersji b72b29b skorygowano szerokości paneli. Dodano [96 pomiarów](../next/web/tests/f2-task-locale.spec.ts#L253) na 67 trasach w wymiarach makiet. Test porównuje położenie krawędzi i osi formularzy z tolerancją 3 px. Lokalnie przeszło 131/131 prób oraz 11/11 kontroli układu i kontrastu. GitHub potwierdził 96/96 pomiarów. Osobno przeszło lokalnie 59/59 prób podstawowych przy 1920 × 1080. Położenie kolumn nie rozstrzyga o zgodności treści, wysokości i kolorów.

**Filtrowanie i klawiatura.** Na 30 można wybrać szanse z nieznaną kwotą. Liczby obok etapów obejmują wszystkie strony po zastosowaniu pozostałych filtrów. Na 04, 13, 26, 30, 55 i 67 strzałki oraz Home i End przesuwają fokus bez zmiany wyboru. Zatwierdzenie odbywa się przez Enter lub spację. Plan tygodnia pokazuje pierwszą i ostatnią godzinę przydziału w opisie dnia. GitHub potwierdził siedem nowych prób.

**Co pozostaje do odbioru**

- **F2, wygląd.** Największy udział dużych różnic względem PNG mają ekrany 67 (20,67%), 30 (19,54%), 55 (19,13%), 26 (17,69%), 50 (17,51%). Przy ocenie obowiązują [korekty F1](product-pl/f1/przeglad.md). Sam pomiar pikseli nie odróżnia ich od błędów układu. Dodatkowa kontrola [gęstości treści](product-pl/f2-pomiary.md) wskazuje największe rozbieżności na ekranach 12, 10, 37, 08, 36, 09. Na 12, 10 i 36 porównano też widoki z historią w lokalnym Chromium.
- **F2, zachowanie.** [Rejestr prób](product-pl/f2-proby.md) oddziela sprawdzone warianty od dalszych integracji. Wynik powrotów dotyczy widoku po ustabilizowaniu. Weryfikacja rzeczywistych dostawców i urządzeń pozostaje poza symulacją.
- **F3.** Podstawy potwierdzone w CI. [Katalog v2](product-pl/f3.md) jest w środowisku testowym. Przełączenie rzeczywistych danych pozostaje otwarte.
- **F4.** Pilotaż dodawania i cofania CSV na 09–10 działa w izolacji. Pozostają mapowanie w interfejsie i korekta istniejących danych.

[Historia zmian i pomiarów](#ślad-decyzji)

## Kolejność i warunki przejścia

|Etap|Co ma powstać|Co musi dać się sprawdzić przed przejściem dalej|
|---|---|---|
|F0 · baza|Inwentaryzacja i porównanie Sekaro z MailLido|[Audyt](product-pl/audyt-f0.md) wskazał osiem decyzji.|
|F0.1 · tekst|Rozstrzygnięcia A0–U8, poprawione 01 i 02, próby 03–40|Przejście tekstowe 01, 02a i 02b ujawniło potrzeby opisane w F0.2.|
|F0.2 · specyfikacja|[19 decyzji i przypisanie do prób](product-pl/README.md), cztery rodzaje K5, poprawione 01–02 i nowe 41–59|Zakres zaakceptowany. Zachować w F1 próby 01, 02a/b i 59: kolizja kontaktu, przekazanie i powrót zadania, brak odpowiedzi, zwykły tekst bez subskrypcji, sprzeciw. Odbiór produktu pozostaje otwarty.|
|F1 · kierunek przyjęty|[Galeria i stan ekranów](product-pl/f1/galeria.md). Wzorzec: poczta z zadaniem, relacja z historią i planem, kampania z partiami. 04–13 praca i CRM, 14–28 poczta i kampanie, 29–42 sprzedaż, plan, raporty i integracje, 43–67 ustawienia, dostęp i warianty. [Korekty obowiązujące w F2](product-pl/f1/przeglad.md).|Bez podpowiedzi wskaż adresata i firmę, opiekuna, rodzaj zapisu, kolejny krok i termin lub powód pauzy oraz powrót. Oceń gęstość według A0. Porównaj błędy i powroty z Sekaro.|
|F2 · w toku · [59 prób, 67 ekranów, 728 testów](https://github.com/Lipskus/MailLido/actions/runs/53285786183) · różnice wizualne pozostają|[Prototyp i stan prób](product-pl/f2.md) · Jeden wspólny zestaw przykładowych rekordów, adresy konkretnych obiektów, powroty, role, stany błędów|Przejść 01–59 w zakresie UI; adaptery, DNS i rozszerzone raporty jako wyraźnie oznaczone symulacje. Powiązać wymaganie → nowa makieta → ekran → test → wynik. Porównać w przeglądarce z nowymi zatwierdzonymi PNG.|
|F3 · próby podstawowe zaliczone w CI · katalog v2 tylko w testach|[Wyniki i pozostałe prace](product-pl/f3.md) · A0–A3, U4–U6: organizacja, prawa, dziennik, tożsamość osoby i adresu, granica CRM/publiczna, blokady, historia zmian|03–05, 22, 25, podstawy uprawnień i blokad dla 41–42, 59. Dwie sesje, utrata prawa w trakcie, izolacja, wykrycie rozbieżności i ponowienie zdarzeń, bez pełnego odtwarzania hostów. Bez otwierania produkcyjnej wysyłki.|
|F4 · praca bez kampanii|C1–C9, P1–P5, S1–S4, U1–U3. Przed wysyłką: K9, limity K6, blokady i prawa; marketing niedostępny do F5. SMTP/IMAP, skrzynka wspólna, pliki, sprzedaż i przypomnienia|02, 05–13, 18 dla P3, 19–20, 23, 29, 33, 35, 37, 39, 43–44, 47–48, 50, 52. Delegowanie, kontrola odpowiedzi, aktywności, cofanie importu, zaproszenia, biblioteka P4 i rezerwa U1. Tydzień pracy również bez usługi publicznej, trwałe dane po restarcie i rzeczywisty odbiornik testowy.|
|F5 · kampanie|K1–K10, R3, U5–U6. Korespondencja, Cold mailing, Marketing i Newsletter. Wersje, skład, języki, testy, wieloskrzynkowa kolejka, kontrola odpowiedzi i rezygnacji|01, 08, 10, 14–19, 25, 30–32, 34, 38, 40–42, 45–46, 51, 53–56, 59. Dwa równoległe procesy, awaria przy wysyłce, zgodność podglądu z listem i wyników z dowodami.|
|F6 · praca zespołu|R1–R4, pełny zakres raportów, reguły i decyzje, API i webhooki, lokalizacje, podpisy i diagnostyka|21–23, 27, 28 na atrapach, 36, 40, 49, 57, 58 na atrapach. Własne zestawy i przypisanie sprzedaży. Reguła nie powiela skutku, raporty zgadzają się z historią, żadnego wycieku pomiędzy skrzynkami.|
|F7 · utrzymanie|U5–U8. Instalator, prywatny i rozdzielony wariant, certyfikaty, kopie, aktualizacja oraz powrót|24–26. Próby na czystych hostach, odtworzenie osobno i razem, zachowanie dawnych linków. Bez utraty rezygnacji i powtórek wysyłki.|
|F8 · zgodność i wydanie|Google, Microsoft, opcjonalne AI, weryfikacja adresów, n8n i MCP. Rozliczenie każdej różnicy z Sekaro.|28 na każdym oferowanym dostawcy i 58 dla kalendarzy Google oraz Microsoft, regresja 01–59; przy każdej pozycji dowód działania albo jawne odroczenie z konsekwencją. Dopiero po testach dostawców i serwerów decyzja o wydaniu.|

## Zasady odbioru

- W F1/F2 wzorzec stanowią dopiero nowe zaakceptowane obrazy. Dla każdej strony sprawdzić także stan pusty, dużo danych, błąd, konflikt, oczekiwanie, brak prawa, klawiaturę, telefon i powiększenie. Warianty nie są odrębnymi modułami. Uwagi zapisujemy z przykładem, właścicielem i wynikiem ponownej próby.
- Od F3 wymagane testy na GitHubie dla właściwego commita: reguły danych, uprawnienia, integracja z PostgreSQL, przebiegi w przeglądarce, ponowienia i regresje. Przegląd wyglądu i użyteczności jest osobnym warunkiem. Zielony test wymiarów nie wystarcza.
- Bez docelowych serwerów: dokumentacja, projekt, prototyp, symulatory, lokalna poczta testowa, testy awarii, odtwarzanie w izolacji. Osobne dowody z uprawnionych środowisk dla dostawców, DNS, certyfikatów, tuneli i odtworzenia na docelowych hostach. Brak danych do testu oznacza „niesprawdzone”.
- Nie rozpoczynamy od przepisywania działających elementów. Zachowujemy [kierunek techniczny](restart/architecture.md) i sprawdzamy przydatność kodu MailLido dla każdego przebiegu. Bez kopiowania forka, migracji z Sekaro i kasowania starych środowisk.

## F2 · druga iteracja interakcji

Punkt wyjścia 531d2a2: oba przebiegi CI zakończone powodzeniem, 50 testów prototypu. Rozszerzenie: 12 rozmów z własnymi szkicami, historią odpowiedzi, folderami i notatkami, zadania połączone z wątkami, ręczna pauza odbiorców z pomijaniem blokad. Próby: powrót z zadania do drugiej rozmowy, zamknięcie edytora, odwrócenie ręcznej pauzy i zmiana preferencji ruchu. Źródło wyników: [GitHub Actions](https://github.com/Lipskus/MailLido/actions/workflows/prototype.yml). Zapis w karcie przeglądarki, bez SMTP.

Dalszy zakres: odrębne szkice kampanii, kontrola partii przed startem, podgląd tekstu, kosz z przywracaniem, dwie kolumny pierwszego uruchomienia. W tygodniu 20–26 stycznia 2025 otwórz datę z nagłówka, zapisz spotkanie, wróć, spróbuj dodać drugie o tej samej godzinie. Osobno edytuj i wyślij zaproszenie w symulacji. Kalendarz demonstracyjny używa Europe/Warsaw; sprawdza kolizje zapisanych spotkań zespołu, nie zewnętrznych kalendarzy ani dowolnego tekstu terminu telefonu.

Kolejny przebieg: w 14 ustaw przypomnienie i dołącz materiał z 15. Wyślij w symulacji, sprawdź folder Wysłane, kartę Marty i listę przypomnień w 32. Przypomnienie jest zapisem lokalnym do ręcznego zamknięcia, bez planisty serwerowego. W 07 przekaż krok Ewie; w 32 wykonaj go bez odsłaniania treści notatki. Wyszukiwarka obejmuje wątki i nowe wysłane listy. Dowód bazowy 3f2683d: 53 testy przeszły w [Chromium](https://github.com/Lipskus/MailLido/actions/runs/52612869131).

Próba 839599b: 56/57, scenariusze F2 przeszły. W starszym /fields po anulowaniu odroczony fokus skierował „Niski” do nazwy zamiast opcji. Ustawiać fokus po zmianie formularza przed wyświetleniem i sprawdzać obydwie wartości. [Log](https://github.com/Lipskus/MailLido/actions/runs/52613893731).

Po przeglądzie zrzutów 33, 60, 01 i 25: licznik tygodnia, lista i kolizje uwzględniają również stały plan zespołu. Test 33 wymaga kolejno 1, 2 i 0 spotkań po dodaniu terminu i zmianie tygodnia.

Otwarte po porównaniu: karta firmy, kampania i kontrola partii, kalendarz, raporty i ustawienia wymagają pełniejszych sekcji. W 66 zachować czytelny wątek nad panelem. Nie ma odbioru 1:1 ani próby płynności na urządzeniu docelowym.

## F2 · próby interakcji 01–59

Baza accaeb8: 57 testów prototypu oraz osiem zadań Foundation bez błędów. W kolejnej iteracji: oddzielne karty Adama i Ewy (menu AK → zadania Ewy), domyślnie synchronizacja przydzielonych telefonów przez BroadcastChannel. Pozostałe dane demonstracyjne pozostają w sessionStorage. Nie jest to kontrola dostępu serwera. Dane wejściowe wyłącznie fikcyjne. Współdzielenie wymaga obu otwartych kart tego samego originu.

[Macierz 59 prób UI i brakujących wariantów](product-pl/f2-proby.md). W CI każda próba ma osobny kontekst i zapisuje zrzut po wykonaniu asercji. Przejście całej macierzy nie oznacza odbioru wymagań pominiętych w próbach.

Kolejne warunki odbioru: pełne warianty [01–59](product-pl/scenariusze.md), wizualne porównanie F1 → F2, testy utraty dostępu, odświeżenia i powrotu do pracy. Sam test otwarcia trasy nie zalicza scenariusza.

Przebieg [9f6336d](https://github.com/Lipskus/MailLido/actions/runs/52616954790): 116/117. W 47 po wysłaniu gubiono kolejny wątek z poprzedniego folderu. Zapamiętać następną rozmowę przed zmianą stanu, sprawdzić, czy pozostaje dostępna, i otworzyć ją przy „→”. Test sprawdza treść otwartego wątku. Dodatkowo rozbudowano 05 (karta i firma z trzeciej strony DE), widoki 07, 19, 25, 37, 44, anulowanie zadania i obsługę importu.

Próba 59 ma dodatkowe [cztery testy kontroli odbiorcy](../next/web/tests/f2-policy.spec.ts). Widok 19 zapisuje kopię tekstową z nagłówkami do lokalnego podglądu po zatwierdzeniu, bez połączenia z SMTP. Sprawdza zakaz całej wysyłki, brak usługi publicznej, odrębne zapisy A/B, powtórzenie i wycofanie zapisu. Nie jest to dowód doręczenia ani pełnego MIME.

[039f648](https://github.com/Lipskus/MailLido/actions/runs/52617624592): 117/117, potwierdzono 59 zrzutów prób, w 05 wybrany odbiorca 62 i w 47 następna rozmowa Klausa. [1d56e67](https://github.com/Lipskus/MailLido/actions/runs/52617867712): 121/121, [Foundation](https://github.com/Lipskus/MailLido/actions/runs/52617867726) 8/8. Po przeglądzie 390 px w 66 wydzielono „Więcej” i ograniczono panel telefonu do 56% wysokości. Test dotyku obejmuje zapis, powrót fokusu i szkic.

**F2 otwarte**: 59 numerów objętych próbami częściowymi, nie 59 odebranych procesów. Najpierw warianty i uprawnienia 01, 02, 04, 09, 11, 33, 35, potem reszta z macierzy. Potrzebne nadal porównanie szczegółów 67 widoków z F1, praca z rzeczywistymi danymi demo zamiast stałych liczb, utrata dostępu w połowie czynności oraz mechanizmy poza samym interfejsem.

## F2 · praca równoległa i warianty

Baza ffb44f1: [122 testy](https://github.com/Lipskus/MailLido/actions/runs/52618649387) i [8 kontroli](https://github.com/Lipskus/MailLido/actions/runs/52618649375). [Testy operacji równoległych](../next/web/tests/f2-concurrent.spec.ts): w dwóch kartach wspólnego demo 04/22, 09, 11, 29/35 i 33. Domyślnie brak poczty Ewy. W 49 Adam udostępnia rozmowę, w 59 odwołuje sesję. Dostęp obejmuje przykładową rozmowę i rejestr listów Marty. Druga karta ma własny szkic; decyzje o zapisie podejmuje karta Adama. Wyłącznie lokalny symulator: ten sam profil przeglądarki, bez izolacji serwerowej i bez tożsamości drugiego urządzenia.

Próby 01/34/40: [test etapów kampanii](../next/web/tests/f2-ledger.spec.ts). Na 20 „Nowa próba od zera” uruchamia lokalną symulację. Zatwierdzenie, uruchomienie, odbiór wyników i szkic +20 to niezależne stany. 37 wylicza licznik uczestników, listów, odpowiedzi i automatów z tej samej grupy co 03. Dane dostawcy są fikcyjne. W 39 kwoty PLN i EUR są oddzielne.

## Ślad decyzji

[Poprzedni R0–R9](roadmap-r0-r9.md) · [stan prób offline](restart/offline-status.md) · [P0–P8](roadmap-p0-p8.md) · [dotychczasowe różnice wizualne](../next/web/REVIEW.md). Dawne etapy nie są automatycznie zaliczone w nowym planie.

### F2 · czysta organizacja
[02a, 02b, 03 i 48](../next/web/tests/f2-workspace.spec.ts) — po rejestracji oddzielny stan bez danych przykładowych. Firma bez osoby, centrala i zadanie, kontrola po 3 dniach albo szansa i spotkanie. Zmiana osoby w symulacji sprawdza widoczność w interfejsie, nie izolację serwera. Dostępny zakres czystej organizacji: kontakty, firmy, zespół, skrzynka, korespondencja, zadania, sprzedaż i spotkania. Pozostałe moduły nadal w demonstracji.

### F2 · przegląd wizualny 04/67, 31, 35 i 37
Dzień: lista i temat obok siebie. Szansa: pasek etapów, dane, aktywności, kolejny krok. Automatyzacja: lista reguł, warunki i ustawienia. Raport: jeden poziom zakładek i wskaźnik zależny od fazy. Wyniki poprzednich przebiegów: [127 testów](https://github.com/Lipskus/MailLido/actions/runs/52620717496) oraz [128 testów](https://github.com/Lipskus/MailLido/actions/runs/52621027665). Nie są potwierdzeniem zgodności pikselowej.

### F2 · terminy i odbiornik
[55, 59](../next/web/tests/f2-variants.spec.ts): strefy Warszawa/Berlin, wybór powtórzonej godziny, odrzucenie luki, jeden podgląd UTC; dwa prywatne oryginały w lokalnym odbiorniku, cofnięcie zapisu, ponowienie i awaria publicznej kontroli. Nie wykonuje połączeń SMTP. [130 testów UI przed zmianami układu](https://github.com/Lipskus/MailLido/actions/runs/52621568210).

### F2 · treści i integracje
[14, 15, 28](../next/web/tests/f2-content.spec.ts) — wykryty brak wariantu 2B blokuje zatwierdzenie. Można pominąć odbiorcę lub użyć pełnej wersji PL. Aktualizacja wspólnego kroku jest jawna; zachowuje wyjątek i wymusza powtórzenie próbki. Osobne operacje ponowienia po przywróceniu dostawcy. Jest to stan symulowany w przeglądarce.

### F2 · kontrola po przyjęciu i powrót do sprawy
[37, 39, 42–44](../next/web/tests/f2-followup.spec.ts) — nowa wiadomość → 3 dni od przyjęcia → zadania. Symulacja 72 h nie wysyła ponownie. Automat pozostawia kontrolę, człowiek ją zamyka, niezależne zadanie można anulować. W 45 można otworzyć konkretny list po wznowieniu importu, w 26 porównać rezerwację dwóch adresów. [133 testy UI](https://github.com/Lipskus/MailLido/actions/runs/52622282351) obejmowały wersję przed zmianą treści i przypomnień.

### F2 · import z tabeli i rewizja spotkania
[51 i 52](../next/web/tests/f2-revisions.spec.ts): walidacja prostych tabel bez cytowanych separatorów, wznowienie po zmianie kolejności nagłówków, pojedynczy szkic bez startu, zachowanie identyfikatora ICS i numeru rewizji, odrzucenie odpowiedzi dotyczącej wcześniejszej wersji terminu. [135 testów UI](https://github.com/Lipskus/MailLido/actions/runs/52622582254) przed ostatnimi zmianami.

### F2 · skrzynki i podpisy
[23/32](../next/web/tests/f2-accounts.spec.ts) — rozdzielenie wyników kontroli SMTP/IMAP, wybór dodanego konta, podpis według konta i języka, przerwa w odbiorze na Reply-To, obsługa zaległości przed następnym krokiem. Test połączenia jest symulacją. Pozostaje weryfikacja rzeczywistych dostawców i uprawnień użytkowników.

### F2 · katalog i skład grup
[02/08](../next/web/tests/f2-directory.spec.ts) — nowy układ 05–06, korekta domeny firmy bez tworzenia duplikatu, historia zmiany przynależności, imienny wykaz zatwierdzonych kontaktów po filtrach z adresami w chwili zatwierdzenia. [139 testów](https://github.com/Lipskus/MailLido/actions/runs/52623267771) na rewizji z importem i zmianami terminów. To nie zastępuje ponownej kwalifikacji przed wysyłką.

### F2 · materiały i archiwum
[13 i 53](../next/web/tests/f2-archive.spec.ts) — rozwiń pierwotny list Adama w rozmowie. Możesz usunąć tylko tę wiadomość, archiwizować oddzielnie i przywrócić ją z kosza. Po nadejściu nowego listu z archiwum wraca rozmowa, a usunięty list zostaje w koszu. Biblioteka pokazuje wysłane kopie powiązane z konkretną wersją. Weryfikacja IMAP i rzeczywistych plików pozostaje poza symulacją.

### F2 · poprawka po CI
[Przebieg 23/32](https://github.com/Lipskus/MailLido/actions/runs/52623557930) ujawnił na 44 dwie akcje tego samego testu i wynik sugerujący błąd przed pierwszą próbą. Jeden przycisk zmienia teraz nazwę po teście; data i wynik wygasają razem po edycji. Nie zmieniono asercji.

### F2 · kalendarz i dziennik domen
[20, 24](../next/web/tests/f2-alerts.spec.ts): odrębne odroczenie alertu i zdarzenie przez północ. Brak selektora nie raportuje sprawdzonego DKIM. Po nieudanej walidacji DNS-01 w dzienniku symulacji widać błąd, identyfikator usuniętej próby i pozostawioną wartość. Testy nie zmieniają prawdziwych rekordów.

### F2 · pierwsze uruchomienie i logowanie
Dopasowanie 60–65: wybór instalacji albo odtworzenia, dane organizacji i właściciela, jawny podgląd hasła na żądanie, kod z możliwością wklejenia całej wartości, pierwsze kroki i kontakt bez poczty. Pola logowania w tym prototypie są symulacją. Pozostaje wizualny odbiór całości, pełne warianty z [macierzy](product-pl/f2-proby.md), niezależne sesje serwerowe oraz rzeczywiste integracje.

### 30.12.2026 · F3.1 · pierwszy przepływ z bazą
W działającym frontendzie otwórz **Kontakty → CRM** lub `/crm/`. To prywatny klient tego samego Django i sesji /api/v1/. Logowanie, drugi składnik dla już zarejestrowanych urządzeń, firmy, kontakty e-mail, historia i notatki, sesje oraz administracyjny dziennik. Rekordy nie pochodzą z pamięci prototypu. [Test dwóch niezależnych kontekstów](../frontend/tests/f3/crm.spec.js) korzysta z deweloperskiej bazy Django w CI. Nie jest testem produkcyjnego PostgreSQL ani dowodem pełnej izolacji wielu organizacji. Bieżące wdrożenie = jedna organizacja.
F2 nadal wymaga potwierdzenia wariantów i różnic z PNG. F3 kontynuować od praw, powiązania wielu adresów z osobą, kontaktów tylko z telefonem oraz uzgodnienia zdarzeń prywatnych i publicznych. Nie uruchomiono wysyłki.

### Weryfikacja F3.1
Pierwsza próba CI trafiła na wcześniejszy ekran logowania (domyślny indeks Vite). W trybie dev kieruj /crm/ na /crm/index.html, jak w Nginx. Test sprawdza właściwy formularz przed wpisaniem danych.

### F2 · pomiar natywnych wymiarów F1
18: jeden katalog kampanii z filtrami, postępem i powiązanym panelem. 26: tygodniowy plan z limitami i przejściem do właściwej strony uczestników. Przez [test porównawczy](../next/web/tests/f2-visual.spec.ts) CI zapisuje w evidence/f2/comparison widok przy wymiarach oryginalnego PNG, maskę różnic oraz metrics.json. Równość wymaga changed = 0. Sukces procedury nie oznacza zgodności obrazów. Pole large liczy różnice kanału powyżej 32, nie jest progiem odbioru.

### F3.2 · utrata dostępu
Administrator może zmienić rolę członka i nałożyć blokadę wysyłki z uzasadnieniem. Próby [sesji](../frontend/tests/f3/crm.spec.js) i [zmiany roli](../frontend/tests/f3/access.spec.js) używają odrębnych kont CI: wcześniejsze współdzielenie użytkownika z testem MFA zmieniało jego listę aktywnych sesji. Kontrola odczytu i odmowy zapisu przez API po ponownym logowaniu. Bez testowych kont dodawanych przy instalacji.

### F2 · 07/50 — kontrola partii
Korekta po wznowieniu aktualizuje kandydatów i eksport. Cofnięcie zachowuje później zmieniony kontakt. [Próba w przeglądarce](../next/web/tests/f2-import-ledger.spec.ts) sprawdza też stan po odświeżeniu. Dane symulowane.
Odbiór wizualny pozostaje otwarty: [pomiar](https://github.com/Lipskus/MailLido/actions/runs/52705474558) 0/67 identycznych obrazów. [Próby F3](https://github.com/Lipskus/MailLido/actions/runs/52705832854/job/163115920740) przeszły na oddzielnych kontach.

### F2 · 05 — ciągłość kontekstu
[Próba 05](../next/web/tests/f2-scenarios.spec.ts) — nowa karta osoby po adresie, firma, korespondencja z krokami wg rejestru wysyłek i powrót do zaznaczenia na trzeciej stronie DE. Usunięto drugi znacznik stanu. Treść przykładowa, bez wysyłki.

### F3.3 · edycja i notatka w tej samej karcie
Zapis formularza nie może po cichu zgubić szkicu w sąsiednim formularzu. Po ostrzeżeniu wycofaj zmiany tylko w jednym z nich. [Test CRM](../frontend/tests/f3/crm.spec.js) sprawdza odzyskanie nazwy, zachowanie notatki oraz odczyt po zalogowaniu.

### Weryfikacja F2 / F3.3
[149 testów](https://github.com/Lipskus/MailLido/actions/runs/52706422172) wraz z 07/50 przeszło, 0/67 identycznych PNG. W F3 zapis notatki po przywróceniu nazwy przeszedł; test odwołania roli musi klikać „Zapisz” po nazwie, bo dostępne jest też wycofanie zmian. Nadal wymagane odrzucenie zapisu w starej sesji i odmowa przez API po zalogowaniu.

### F2 · 26/56 — kolejka
Widok tygodnia, skrzynki i ich plan, filtr dnia, szczegóły i wyszukiwanie poza pierwszą stroną. [Próba 56](../next/web/tests/f2-queue.spec.ts) — rozdzielenie DE i PL przy święcie. Tylko w danych przykładowych język odpowiada regionowi. Nieznany rok nie nadpisuje dostępnego kalendarza. Brak trwałego planisty.

### F2 · 10 — import w trzech kolumnach
Historia bieżącej sesji i filtrowanie operacji, korekty, 19 stron podglądu, duplikaty oraz eksport czterech zakresów. [07/50](../next/web/tests/f2-import-ledger.spec.ts): zachowanie telefonu, opisu rozmowy i znacznika STOP po cofnięciu. To demonstracja na wierszach partii, nie blokada w bazie Django.

### F3.4 · 05 — adres karty i powrót
W /crm/ link „Otwórz w nowej karcie” odczytuje firmę lub kontakt z API po sprawdzeniu sesji. Bez adresu e-mail i zapytania w URL. Edycja zachowuje filtr i stronę. Z kontaktów firmy można wrócić do tej samej firmy. [Test CRM](../frontend/tests/f3/crm.spec.js) sprawdza adres, notatkę w drugiej karcie i przejście firma → kontakt → firma.

### F2 · 04 i 67 — Dzisiaj
Jasny układ dwukolumnowy i ciemny z dodatkową agendą zespołu. Zaznaczenie, filtr przydziału, szczegóły właściwego kontaktu i [powrót z wątku](../next/web/tests/f2-agenda.spec.ts). Demonstracja na 12 rozmowach. Brak pełnego odwzorowania zadań z innych źródeł.

### Regresja 55/56
[CI](https://github.com/Lipskus/MailLido/actions/runs/52715449572) wykryło przejęcie akcji wyboru strefy przez filtr dnia. Oddzielny identyfikator queueDay dla tabeli, slot zostaje w kontroli pojedynczego terminu. [CRM 5/5](https://github.com/Lipskus/MailLido/actions/runs/52715785175/job/163148927404) z przejściem między kartami i powrotem do firmy.

### F2 · 47 — szybkie działania P2
Poczta → 12 / str. → 4 / str. → strona 3 → Działania. Sześć potwierdzanych decyzji: zainteresowanie, telefon, materiały, odmowa, sprzeciw marketingowy i polecenie. [Próby](../next/web/tests/f2-quick.spec.ts) dotyczą jednej sesji i jednego wykonania decyzji na wątek, z osobną wysyłką. Plik jest metadanymi przykładowej wersji. Brak trwałego zestawu i wznowienia na drugim urządzeniu.

### F2 · kolejka partii i rezerwa
[26/38/46/56](../next/web/tests/f2-queue.spec.ts) — domyślnie partie według terminu i regionu, po wyborze skład partii, bezpośrednio dostępne wyszukiwanie i filtr dnia. Wykorzystanie ręczne dotyczy tylko pierwszej doby planu. Weryfikacja sumy 120 odbiorców i przejścia 4 → 25 miejsc przy 46 wiadomościach ręcznych. Symulacja tygodnia, bez procesów nadawczych.

### F2 · 29–31, 39, 55–56
Tablica, lista i raport używają tych samych szans. Zmiana źródła nie nalicza ponownie kwoty. Widok kopii przypisuje wyniki kontroli do jednej pary, bez odblokowania kolejki przy braku danych. [Próby 26 i 49](../next/web/tests/f2-reconciliation.spec.ts) dotyczą symulacji w przeglądarce. Nie wykonują przywracania ani wysyłki.

### F3.5 · 04/22 — widoczność danych po wylogowaniu
Karty /crm/ w tym samym profilu odbierają komunikat wylogowania bez danych użytkownika. Przy powrocie do karty klient sprawdza sesję Django, rolę i organizację przed pokazaniem danych. Zakończenie sesji unieważnia spóźnione odpowiedzi. [Próba](../frontend/tests/f3/crm.spec.js) sprawdza zniknięcie treści z sąsiedniej karty, odrzucenie PATCH i ponowną kontrolę przy uzyskaniu fokusu. To nie jest natychmiastowe powiadomienie między urządzeniami.

### F2 · 57 — zestaw działań
Moje konto → nazwa i kolejność → wątek Marty → podgląd → osobne potwierdzenie. [Próby pełna i częściowa](../next/web/tests/f2-bundle.spec.ts) dotyczą jednej konfiguracji w sesji prototypu. Bez danych odbiorcy w definicji. Przy cofnięciu uprawnienia do szansy pozostaje jawne potwierdzenie samego telefonu; istniejące działania nie są dodawane ponownie.

### F2 · 35 — czas życia eksportu
Przed przygotowaniem pliku i po przygotowaniu, odebranie uprawnienia usuwa wiersze z oczekującego eksportu oraz blokuje pobranie. [Dwa okna](../next/web/tests/f2-concurrent.spec.ts) — do widoku delegacji trafia stan, nie wiersze CSV. Prób nie należy utożsamiać z cofnięciem już pobranej kopii ani kontrolą na serwerze.

### Korekta 19/49
Pierwszy przebieg po połączeniu danych ujawnił niezgodne wartości wcześniejszych szans. Zachowano pierwotny test: oferta 43 000 → 31 000 EUR, wygrane 22 000 → 34 000 EUR. Źródło pojedynczej oferty odpowiada za zmianę 12 000 EUR. Druga oferta 8 000 PLN ma własny adres. [F3.5: 5 testów frontendu](https://github.com/Lipskus/MailLido/actions/runs/52718470764/job/163157969811).

### F3 · stabilizacja prób
[Ślad 5cccdcc](https://github.com/Lipskus/MailLido/actions/runs/52719071315/job/163159976092) pokazuje HTTP 500 przy POST /contacts/ przed wyświetleniem edytora. Nie zawiera wyjątku serwera. Scenariusze E2E zapisujące wspólną bazę SQLite uruchamiamy kolejno; w ramach scenariusza pozostają równoczesne sesje i kontrola konfliktu 409. Nie jest to dowód usunięcia przyczyny 500 w produkcji.

### F3.6 · zadania na karcie kontaktu
/crm/ → kontakt → Zaplanuj zadanie. Lista z API Django jest ograniczana do kontaktu w obrębie dostępnych zadań, z wykonawcą, terminem lokalnym, zamykaniem i ponownym otwieraniem. [Próba](../frontend/tests/f3/crm.spec.js): utrata odpowiedzi po POST, ponowienie z tym samym request_key w otwartym formularzu, jedno zadanie, konflikt drugiej karty, ponowny odczyt i otwarcie. Klucz nie przeżywa zamknięcia formularza. Brak wysyłki i dostępu do nowych skrzynek.

### F2 · 51, 53 i 60–64
Układ konta i publicznej decyzji, klawisz Enter, maskowanie kodu, walidacja e-mail, ochrona przed ponownym użyciem kodu po przełączeniu 2FA. [Próby 04/25/27](../next/web/tests/f2-auth-edge.spec.ts) dotyczą symulacji na 360 px i synchronizacji decyzji. Wymogi [korekt F1](product-pl/f1/przeglad.md) mają pierwszeństwo przed sprzecznymi danymi i grafikami koncepcyjnymi. Pomiar pikseli pozostaje bez zmian.

### F2 · adresat i pliki
Historia w edytorze zależy od adresu. Zmiana odbiorcy lub firmy wymaga zdjęcia nieaktualnego załącznika. [Próby 06/30/53](../next/web/tests/f2-recipient-context.spec.ts) obejmują powrót do szkicu po odświeżeniu.
F3: [Foundation CI dla zadań](https://github.com/Lipskus/MailLido/actions/runs/52726660010) — 8 zadań zakończonych powodzeniem.

### F2 · 27, nieznany wynik
Lista 12 prób z historią SMTP, identyfikatorem i osobnymi ustaleniami po przeładowaniu. Rozliczenie nie oznacza doręczenia i nie kasuje szkicu odpowiedzi. [Próba 18](../next/web/tests/f2-attempts.spec.ts) dotyczy stanu przeglądarki; nie symuluje restartu procesu Celery.

### F3 · ponowienie zapisu po przeładowaniu
W /crm/ jedna niepotwierdzona próba na kartę. W sessionStorage wyłącznie losowy UUID operacji; dane wpisuje się ponownie. Django weryfikuje autora, zakres dostępu i zgodność danych. Rozpoczęcie osobnego zapisu wymaga potwierdzenia po sprawdzeniu listy. Po sukcesie lub przejściu do logowania znacznik znika. Bez pamięci sesji ponowienie działa w otwartym formularzu. [Próba](../frontend/tests/f3/crm.spec.js): utrata odpowiedzi po 201, odświeżenie, inne dane odrzucone, ponowienie oryginału, odczyt z drugiej karty.

### F2 · 34, spotkanie i zaproszenia
Dwie kolumny, data, czas i długość w jednym wierszu, lokalizacja, HTTPS, opis i trzeci uczestnik. Test 52 odczytuje plik ICS przed i po korekcie i sprawdza, czy stara zgoda nie nadpisze odmowy. Wysyłka zaproszeń pozostaje symulacją. [Wcześniejszy przebieg odbiorców](https://github.com/Lipskus/MailLido/actions/runs/52727360297): 170 testów zaliczonych, 0/67 identycznych PNG.

### Sprawdzenie automatyczne
[F3 po ponowieniu](https://github.com/Lipskus/MailLido/actions/runs/52727927287) — wszystkie 8 zadań zaliczone, w tym 5 prób frontendu. [Próby ekranu 27](https://github.com/Lipskus/MailLido/actions/runs/52727708622) wykryły zmianę dostępnej nazwy przycisku w 2 testach. Przywrócono „Ponów” bez zmiany warunków blokady ani asercji.

### F2 · 05, 06 i 27
[Warianty katalogu](../next/web/tests/f2-directory-filters.spec.ts): filtr języka nie zmienia danych osoby, wyszukiwanie uwzględnia adres, lista firm bez pracowników pamięta filtr po przeładowaniu, domena i nazwa wskazują możliwy duplikat. Ostrzeżenie nie scala rekordów. Ekran 27 podświetla Pocztę i prowadzi do kolejki.

### F2 · 19 i 20
Dodatkowe próby porównują zestawienia EUR/PLN po utracie i wznowieniu szansy oraz czas alertu z terminem po przejściu dnia. Style edytora ograniczone do jego siatki, aby nie rozciągały kafli spotkań w kalendarzu.

### F2 · 04, 34, 67
W szczegółach agendy sprawa przed wykonawcą, liczniki z danych i osobna wersja kolorystyczna znaku na ciemnym tle. [Regresja powrotu do kalendarza](https://github.com/Lipskus/MailLido/actions/runs/52728304247) — przywrócono bezpośrednio widoczny odnośnik „Wróć do kalendarza”. Zachowano oryginalny test kolizji.

### Powrót do pracy · 59 scenariuszy
[Testy](../next/web/tests/f2-scenarios.spec.ts) rejestrują stan przed i po odświeżeniu strony. [Macierz](product-pl/f2-proby.md) rozróżnia kontrolę trasy od potwierdzenia skutku. Ponowne otwarcie tej samej karty nie potwierdza trwałości w Django. F2 otwarte: porównanie 1:1 i pozostałe warianty merytoryczne.

### F2 · 14, 15, 34
Zmiana listy DW lub UDW po wyborze pliku wymaga ponownego wyboru materiału. Kolejność adresów w obrębie pola nie zmienia decyzji. Próba 53 obejmuje blokadę po odświeżeniu i poprawny powrót do wysyłki w symulacji. Akcje edytora spotkania przy dolnej krawędzi na pulpicie.

### Testy tras uzupełniających
[Przejścia i odmowy](../next/web/tests/f2-other-routes.spec.ts): reguły zwykłego tekstu, zmiana etapu, pauza i ponowne przetworzenie zdarzenia, diagnostyka, historia ról, odzyskanie hasła, błędne zaproszenie i powrót do szkicu na telefonie. Odwołania do tras w plikach nie potwierdzają wszystkich wariantów biznesowych.

### Dowód odświeżeń · 4a05ccb
[178 testów prototypu](https://github.com/Lipskus/MailLido/actions/runs/52730273415), [8 zadań Foundation](https://github.com/Lipskus/MailLido/actions/runs/52730273410). Zweryfikowany artefakt zawiera 59 par PNG przed/po odświeżeniu oraz 67 zrzutów przy 1440 px i 67 przy 390 px. Pomiar pikseli: 0/67 identycznych. Weryfikacja zrzutu 34 wykazała, że stopka nie dochodziła do dołu panelu; poprawiono zagnieżdżenie i dodano asercję geometrii.

### F3 · edycja zadań na karcie
Tytuł, termin w czasie urządzenia i wykonawca otwartego zadania w /crm/. PATCH przekazuje rewizję i tylko zmienione pola. Próba w dwóch kartach: zmiana terminu i tytułu, konflikt ze starszą edycją, zachowanie wpisanego tytułu w formularzu i niezależny odczyt wyniku. [Poprzedni przebieg F2](https://github.com/Lipskus/MailLido/actions/runs/52731471179): 186 testów, 0/67 identycznych PNG.

### Skrzynki 43–45 · warianty 23/39/46/54
Tabela z wyborem konta, diagnostyka, dwa protokoły w formularzu i niezależne limity oraz pobieranie historii. Nowe nieaktywne konto nie wyłącza głównego. [Test izolacji](../next/web/tests/f2-accounts.spec.ts). Kontrole SMTP/IMAP w /f2/ pozostają symulacją.

### Kontekst odbiorcy i segmentów · 08, 14

- Osobna lista filtrów, licznik dopasowań, próbka adresów i ochrona przed zatwierdzeniem pustej grupy. Zmiana filtra nie przepisuje zatwierdzonego składu.
- Edytor, dane adresata i historia w osobnych kolumnach. Zmiana adresu na nieznany usuwa kontekst poprzedniej osoby. Testy: `f2-context.spec.ts`.
- Skorygowano proporcje w 19, 23, 43–45, 51 i 58. Odbiór wizualny nadal otwarty.

### F3 · lista zadań w /crm/

- Zadania widoczne w zakresie użytkownika przez `/api/v1/tasks/`, wykonawcy z `sales/assignees/`. Filtrowanie po osobie, stanie i lokalnym dniu do kolejnej północy, stronicowanie oraz przejście do karty kontaktu.
- Próba przeglądarkowa: zmiana terminu w drugiej sesji, weryfikacja dwóch dni i powiązania z adresem. To odrębna powierzchnia od symulacji /f2/.

### Administracja 48 i 54

- Organizacja i zespół: rozdzielenie zapisania danych i wysłania, kontrola zmian roli i dostępu, odrzucenie duplikatów, lista oczekujących z wycofaniem. Stan systemu: wybór usługi i ponowne sprawdzenie bez kasowania innych alarmów. Symulacja; testy `f2-admin-desk.spec.ts`.
- [19447c1](https://github.com/Lipskus/MailLido/actions/runs/52733779184): 187 testów zaliczonych, 0/67 identycznych PNG. [Foundation](https://github.com/Lipskus/MailLido/actions/runs/52733779150): 8/8.

### Import, pola i domeny · 09, 11, 47

- Wklejanie tabeli: wybór kolumn adresu i firmy, pamięć nazw mimo zmiany ich kolejności, ponowna kontrola przed utworzeniem szkicu.
- Wspólny edytor etykiety, zakres liczbowy i podgląd definicji. Wynik DNS uwzględnia wpisany selektor.
- [F3 518c362](https://github.com/Lipskus/MailLido/actions/runs/52734546078): wszystkie osiem zadań zakończonych sukcesem, w tym test listy zadań w dwóch sesjach.

### Korekta po porównaniu 1ffd154

- Względem 4a05ccb spadek liczby pikseli z różnicą >32 w 08, 14, 19, 23, 34, 45, 51. Wzrost w 43, 44, 58. Szczegóły w tabeli pomiarów. Brak odbioru 1:1.
- Dalsze zmiany: zagęszczony formularz 44 i edytor 14, ustawienia dostawcy, test TLS, data ostatniej kontroli w tabeli. Brak tłumaczenia blokuje próbkę. Pominięcie osoby zmniejsza plan nowej partii o trzy listy, zastępcza PL przywraca pełny plan.

### Wyszukiwanie 58

- Firmy, kontakty, rozmowy, szanse, zadania i wysłane listy w grupach z licznikami. Wszystkie wpisane słowa muszą pasować do wiersza. Zachowanie filtra po powrocie, pusty wynik, wyczyszczenie i ponowienie eksportu w symulacji.
- [540891e](https://github.com/Lipskus/MailLido/actions/runs/52734865796): 191 zaliczonych testów, 0/67 identycznych PNG. [Foundation](https://github.com/Lipskus/MailLido/actions/runs/52734865856): 8/8.

### Raporty operacyjne 38

- Wybór skrzynki i okresu zmienia wspólną serię dla wykresu, tabeli, sum i CSV. Symulowane dane styczniowe wyraźnie oddzielone od listów z edytora. Obciążenie wynika z zadań prototypu. Brak danych nowej skrzynki nie podstawia wyników innego konta.
- [0e2e424](https://github.com/Lipskus/MailLido/actions/runs/52735177707): 193 testy, 0/67 identycznych PNG. [Foundation](https://github.com/Lipskus/MailLido/actions/runs/52735177692): 8/8.

### Próby 01–59 po odświeżeniu

- W każdym scenariuszu dodatkowa kontrola wyniku po powrocie: treść, formularz, wygląd lub ponowienie zablokowanego działania. Próby 04 i 35 ponownie sprawdzają odmowę. Sam numer ekranu nie wystarcza. Przebieg wymaga weryfikacji CI; to nie potwierdza wszystkich wariantów.
- Liczba osób w kolejce odzwierciedla decyzję o pominięciu i zostaje utrwalona w momencie startu partii.

### Kontrola końcowych tras 08 i 21

- 08 kończy się w kontaktach po skasowaniu grupy: po odświeżeniu pozostaje Tester. 21 kończy się w zadaniach po dwukrotnym wykonaniu reguły: pozostaje telefon. Kontrola grupy i liczby utworzonych zadań odbywa się wcześniej w tych samych próbach.
- [5a5d538](https://github.com/Lipskus/MailLido/actions/runs/52735653190): 195 zaliczonych testów prototypu. [Foundation](https://github.com/Lipskus/MailLido/actions/runs/52735653202): 8/8. Nadal 0/67 identycznych PNG.

### Diagnostyka i ponowny pomiar

- 54: wybór okresu 24 h, 7 lub 30 dni. Eksport JSON ograniczony do pomiarów dysku, statusu usług, godzin i informacji o symulacji. Odnośniki zależą od usługi. 48: liczba skrzynek i dostępność usługi publicznej wynikają z konfiguracji prototypu.
- W artefakcie 5a5d538 sprawdzono 67 zrzutów 1440, 67 zrzutów 390 i 59 par przed odświeżeniem i po nim. Porównanie z 1ffd154: spadek liczby dużych różnic w 43, 44 i 47, wzrost w 08, 09, 11, 14, 48, 54. Na 14 i 44 główne działania mieszczą się na pierwszym ekranie w rozmiarze makiety.

### F2 · 55 · Termin odbiorcy i filtr kolejki

Na podstawie 6c5185e rozdzielono termin UTC na ekranie 24 i dzień kolejki na 26. Stara sesja zachowuje ostatnią zapisaną wartość. Wcześniej nadpisanego terminu nie da się odzyskać. Lokalna próba logiki w Node przeszła dla Warszawy i Berlina, obu wystąpień 02:30, wiosennej luki, zmiany dnia, wyszukiwania i ponownego odczytu. [Test przeglądarkowy](../next/web/tests/f2-queue-time.spec.ts) wymaga potwierdzenia w CI. Nadal otwarte są pomiary 67 ekranów, pozostałe warianty prób i F3.

### F3 · Powrót z kontaktu do listy zadań

Z listy zadań otwórz kontakt, a następnie „← Wróć do zadań”. CRM ponownie pobiera dane z API z zachowaniem filtrów wykonawcy, dnia, stanu i przesunięcia strony w bieżącej sesji. Zwykła nawigacja do modułu lub wylogowanie usuwa kontekst powrotu. Anulowanie odrzucenia zmian zostawia otwarty formularz. Lokalnie sprawdzono logikę nawigacji z atrapami, w tym powrót do firmy. [Próba z Django](../frontend/tests/f3/crm.spec.js) i testy F2 z 433980d przeszły na b5afc82. Nadal wymagane są przegląd wizualny F2 i weryfikacja pozostałych wariantów.

### F3 · Kontakty w kontekście firmy

Na b5afc82 [Foundation](https://github.com/Lipskus/MailLido/actions/runs/52751627678) i [prototyp](https://github.com/Lipskus/MailLido/actions/runs/52751627738) zakończone sukcesem. W kolejnej zmianie „Wyczyść” usuwa zapytanie, język i numer strony, zachowuje firmę i powrót. Nowy kontakt podpowiada firmę. Test sprawdza zapytanie API po pustym wyniku, formularz i powrót. Lokalnie sprawdzono składnię i nawigację. Test integracyjny w CI w toku.

### F2 · 10, 21, 38, 41, 56

Porównanie z [artefaktem b5afc82](https://github.com/Lipskus/MailLido/actions/runs/52751627738) dało 0/67 identycznych widoków. Na 12 rozdzielono pauzy Porty i Mariny DE, na 21 źródła, konflikty i decyzję, na 24 konta i planowanie. Dodatkowe próby sprawdzają też odmowę po STOP, przejście 20 → 21 stycznia i brak kalendarza. Powtórzenie reguły nie publikuje drugi raz zadania. Lokalnie przeszła składnia i próba 55. Wynik [nowych prób](../next/web/tests/f2-series.spec.ts) i ponowny pomiar wymagają CI. F3 7d8a5d3 ma zaliczone zadania frontend i product-ui.

### F2 · 60–66 i F3 · powrót klawiaturą

[7d8a5d3](https://github.com/Lipskus/MailLido/actions/runs/52757509338) — 200 zaliczonych testów prototypu, [Foundation](https://github.com/Lipskus/MailLido/actions/runs/52757509117) 8/8. [65b62e0 Foundation](https://github.com/Lipskus/MailLido/actions/runs/52758097275) 8/8. Na 60–64 zmieniono skalę, układ zaproszenia i obsługę błędu kodu. 65 ma skrót do formularza. 66 pokazuje wiadomość i dolny panel również przy 992 × 1586. [Testy](../next/web/tests/f2-access-flow.spec.ts) obejmują pustą organizację, błędny kod, zmianę adresu przy resecie oraz powrót do szkicu na 360 i 992 px. F3 szuka zadania po identyfikatorze, a przy braku wiersza wraca do filtra. Lokalna próba nawigacji Node zaliczona. Testy CI i nowy pomiar w toku.

### F2 · 30, 38, 40, 54 · dwa okna

[65b62e0](https://github.com/Lipskus/MailLido/actions/runs/52758097200) — 203 zaliczone, 1 błąd jednoznaczności selektora po dodaniu drugiej tabeli na 12. Próba STOP sprawdza teraz adres Marty, źródło i blokadę we właściwej tabeli. [Nowe warianty](../next/web/tests/f2-shared-scope.spec.ts) sprawdzają zakres przed i po ograniczeniu, zmianę firmy, dzień i awarię odbioru. Odrębne przełączniki dla rozmowy, obciążenia i raportu na 49. Lokalna próba Node wygenerowała 67 szablonów, sprawdziła 5/80 → 1/20 → brak raportu i zmianę obciążenia. To symulacja, bez drugiego urządzenia i bez potwierdzenia serwerowego. Oczekuje na CI.

### F2 · 31 i 59 · oryginały w odbiorniku lokalnym

[635cb4d](https://github.com/Lipskus/MailLido/actions/runs/52758808568) — 208 zaliczonych, ten sam błąd selektora STOP poprawiony w 26c42dc. [Foundation](https://github.com/Lipskus/MailLido/actions/runs/52758808569) 8/8. Sprawdzono składnię i 67 szablonów. Dwa lokalne EML odczytano niezależnie parserem email Pythona, każdy z jednym adresem i tekstem UTF-8. [Próby przeglądarkowe](../next/web/tests/f2-eml.spec.ts) dotyczą PL/DE, STOP po zmianie skrzynki, starego linku biura oraz zakazu całej wysyłki. Bez połączeń SMTP. Nadal otwarte są wynik CI, ocena wizualna, próby wymagające niezależnych usług i dalsze F3.

### F2 · 41, 49, 50, 54 i F3 · klawiatura

41 rozdziela klucze testowe i ich zakresy, 49 pokazuje zapisany zakres roli, 50 pozwala przefiltrować zdarzenia i porównać stan przed i po. Brak rzeczywistych sekretów. 54 uwzględnia błąd synchronizacji po odłączeniu odbioru. [Próby 22 i 35](../next/web/tests/f2-audit-scope.spec.ts) dotyczą symulacji. W CRM F3 po zamknięciu formularza fokus trafia do wiersza lub przycisku tworzenia. Esc uwzględnia niezapisane zmiany. Sprawdzono składnię, lokalną nawigację, 67 szablonów i odczyt dwóch EML. Wyniki przeglądarkowe wymagają CI. F2 i F3 w toku.

### F2 · 01, 27 i pomiar 26c42dc

[213/213](https://github.com/Lipskus/MailLido/actions/runs/52759292248), w tym poprawiona asercja STOP. W artefakcie są widoki 1440 i 390 oraz zestawienie 67 PNG. W porównaniu z b5afc82 udział dużych różnic spadł na 12 i 66, wzrósł na 21, 24, 49, 60–65, reszta bez zmiany. Na 66 usunięto trzy kolumny. Na 60 przycisk znalazł się poniżej pierwszego widoku, więc skorygowano skalę i odstępy. [5488001](https://github.com/Lipskus/MailLido/actions/runs/52759775075) — 217 zaliczonych, [Foundation](https://github.com/Lipskus/MailLido/actions/runs/52759775168) 8/8.

Dodano próbę pięciu decyzji w jednej kampanii, obsługę prośby o cennik i deduplikację polecenia. Wariant niemiecki obejmuje formularz zadania, 360, 720, 1440 i 1920 px. Zmiana szerokości nie sprawdza powiększenia przeglądarki. Nowe próby oczekują na CI.

### F2 · 18, 19, 26 · próby, waluty i kopie

[e1a3a42 prototyp](https://github.com/Lipskus/MailLido/actions/runs/52760284999) — 219 testów zaliczonych. Lokalnie zweryfikowano niezależnie wyniki 67 porównań z 26c42dc, czytelność 134 PNG dla szerokości 390/1440 i 118 PNG scenariuszy. W 27 filtr rozliczeń zachowuje identyfikator oraz dowód próby. W 30 filtr obejmuje właściciela, firmę i walutę, a odnośnik do straty PLN otwiera drugą ofertę. W 55 nowa symulowana para nie dziedziczy wyniku odtwarzania z 28.12. To symulacja bez plików kopii i bez zmian serwera. [Testy zmian](../next/web/tests/f2-desk-details.spec.ts) oczekują na wynik.

### F2 · przegląd 20 i historia 28

Na 20 odbiorcy, filtry i stronicowanie korzystają z tych samych 200 rekordów co raport. Wybrany status nie zmienia mianownika. Na 28 wyszukiwanie nazwy i treści, porównanie zapisanej wersji ze szkicem, osobne kopiowanie i zapis kolejnej wersji. Lokalna historia od v2 w obrębie karty. [Testy](../next/web/tests/f2-template-history.spec.ts) wymagają wyniku CI. Na 5c25ea8 Foundation 8/8.

### F3 · ponowienie po konflikcie edycji

Anulowanie pobrania po HTTP 409 zachowuje lokalną zmianę, komunikat i jedno działanie ponowienia. Zgoda na odrzucenie edycji pobiera wersję serwera. [Test dwóch sesji CRM](../frontend/tests/f3/crm.spec.js) sprawdza obie decyzje. W [tabeli prób](product-pl/f2-proby.md) uwzględniono osobne testy dwóch kart, archiwum, odbioru i partii. Wynik nowego przebiegu do sprawdzenia.

### F2 · 36, klasyfikacja po utworzeniu telefonu

W dwóch kartach Ewa potwierdza propozycję przypisaną do klucza bieżącego telefonu. Przetworzenie tej samej odpowiedzi drugi raz nie dokłada telefonu. [Próba](../next/web/tests/f2-late-rule.spec.ts) sprawdza też zachowanie roboczego wyniku bez udostępniania szkicu poczty. To symulacja w jednym profilu. Ostatni potwierdzony komplet dla 5c25ea8 — [224/224](https://github.com/Lipskus/MailLido/actions/runs/52761509349) i [8/8](https://github.com/Lipskus/MailLido/actions/runs/52761509391).

### F2 · 42, wariant 58

Google i Microsoft mają osobną zajętość bez tytułów, porównanie godzin z lokalnymi spotkaniami z 24.01.2025 oraz osobne kopie według identyfikatora spotkania. Odłączenie dostawcy usuwa jego zajętość i blokuje kolejne wywołania. Lokalne spotkanie zostaje. [Test](../next/web/tests/f2-provider-sync.spec.ts) — do weryfikacji w CI. Przebieg c77b89c: [226/226](https://github.com/Lipskus/MailLido/actions/runs/52762129794), [8/8](https://github.com/Lipskus/MailLido/actions/runs/52762129752).

### F2 · 12, 16, 45 oraz indeks przebiegów

[Macierz](product-pl/f2-proby.md) prowadzi do 59 prób podstawowych i dodatkowych testów dla każdego numeru. Nie oznacza to ukończenia wszystkich wariantów. Dodano sprawdzenie błędu adresu po kwarantannie, anulowania rezygnacji, pojedynczej decyzji po powrocie i osobnych podglądów 2B. Wariant DE z brakiem danych nie pokazuje kopii PL. Kontrole dotyczą prototypu. W F3 na 1b0bd01 przeszło [8 zadań](https://github.com/Lipskus/MailLido/actions/runs/52762444235), w tym 5 prób przeglądarkowych frontendu.

### Kontrola zbiorcza · 30.12.2026

|Kod|Prototyp · zaliczone|Foundation · zadania|
|---|---:|---:|
|26c42dc|[213](https://github.com/Lipskus/MailLido/actions/runs/52759292248)|[8/8](https://github.com/Lipskus/MailLido/actions/runs/52759292155)|
|5488001|[217](https://github.com/Lipskus/MailLido/actions/runs/52759775075)|[8/8](https://github.com/Lipskus/MailLido/actions/runs/52759775168)|
|e1a3a42|[219](https://github.com/Lipskus/MailLido/actions/runs/52760284999)|[8/8](https://github.com/Lipskus/MailLido/actions/runs/52760284883)|
|58bae00|[221](https://github.com/Lipskus/MailLido/actions/runs/52761003103)|[8/8](https://github.com/Lipskus/MailLido/actions/runs/52761003118)|
|5c25ea8|[224](https://github.com/Lipskus/MailLido/actions/runs/52761509349)|[8/8](https://github.com/Lipskus/MailLido/actions/runs/52761509391)|
|c77b89c|[226](https://github.com/Lipskus/MailLido/actions/runs/52762129794)|[8/8](https://github.com/Lipskus/MailLido/actions/runs/52762129752)|
|1b0bd01|[226](https://github.com/Lipskus/MailLido/actions/runs/52762444232)|[8/8](https://github.com/Lipskus/MailLido/actions/runs/52762444235)|
|9a140e3|[227](https://github.com/Lipskus/MailLido/actions/runs/52762719926)|[8/8](https://github.com/Lipskus/MailLido/actions/runs/52762719855)|
|39c0e83|[228](https://github.com/Lipskus/MailLido/actions/runs/52763141360)|[8/8](https://github.com/Lipskus/MailLido/actions/runs/52763141367)|
|cc2e342|[231](https://github.com/Lipskus/MailLido/actions/runs/52763551335)|[8/8](https://github.com/Lipskus/MailLido/actions/runs/52763551448)|

**F2.** [Tabela ekranów](product-pl/f2-pomiary.md) łączy wymagania, PNG, trasy, próby, zmianę od b5afc82 i uwagi do pierwszego widoku. W [macierzy](product-pl/f2-proby.md) każdy numer wskazuje test podstawowy i co najmniej jeden plik dodatkowy. Część plików sprawdza tylko jeden warunek. Przy porównywaniu materiałów należy zachować [korekty F1](product-pl/f1/przeglad.md), w szczególności właściwy znak, puste DW oraz rozdzielenie kontaktu i nadawcy.

- Do poprawy układ i gęstość, zwłaszcza 04–11, 15–18, 20–26, 28–40 i 43–59. Przygotować osobne stany do porównania pustej i wypełnionej listy, ostrzeżeń i błędów. Na 60–64 rozróżnić wejście na stronę, błąd kodu i potwierdzenie resetu. W 66 porównać wysokość wątku przy otwartym formularzu. Zachować interaktywne kontrolki.
- Do przejścia m.in. kompletna ścieżka 01 w dwóch niezależnych sesjach, 12 na drugim urządzeniu, 27 przy 200% powiększenia i z pełnym interfejsem DE oraz 37 z konkretnymi dniami tygodnia. Eksport EML, dane kalendarzy i koordynacja kart pozostają symulacją. Zewnętrzny transport i niezależne sesje serwera mają osobne kryteria odbioru.

**F3.** W CRM sprawdzono zakres firmy po wyczyszczeniu filtrów, powroty do zadania i firmy, klawiaturę, odmowę odrzucenia szkicu po konflikcie i pobranie bieżącego rekordu. [Testy frontendu](https://github.com/Lipskus/MailLido/actions/runs/52763551448/job/163310123796) obejmują też odwołanie sesji i obniżenie roli. Dalej połączyć 03–05, 22 i 25 z testami niezależnych sesji i rozdzielonych usług oraz potwierdzić trwałe blokady i rezerwacje 41–42/59. Bez wdrożenia i bez uruchamiania wysyłki produkcyjnej.

### F2 · 37 oraz F3 · powrót z kontaktu po odświeżeniu

[Próba 37](../next/web/tests/f2-weekly-control.spec.ts) ustawia poniedziałek 20.01, odracza kontrolę do wtorku 10:00 w Warszawie, sprawdza automat, powtórną odpowiedź i utrzymanie piątkowego telefonu w drugiej karcie. W [CRM](../frontend/tests/f3/crm.spec.js) kontekst zadania w historii bieżącej karty zachowuje filtry po przeładowaniu kontaktu. Rekord i dostęp są pobierane ponownie z API. Wyniki CI w toku.

### F2 · geometria 01–67

Po pomiarze podziałów PNG zmieniono proporcje paneli, położenie wspólnej belki, gęstość list, odcień tła, formularze dostępu i wysokość nagłówka 66. Szerokie układy obowiązują od 1301 px. Widok wąski zachowuje dotychczasowe przejścia. Punkt odniesienia cc2e342. Konieczny ponowny pomiar renderów, kontrola przewijania i dostępności działań. Zmiana CSS nie rozstrzyga zgodności treści.

### F2 · agenda 04/67, import 09–10, rozpoznanie 13/17 i kroki 22

Dodano filtry grup i notatki rozdzielone według osoby, pasek etapów importu i zapamiętanie mapowania demonstracyjnego po powrocie. Wiersze duplikatów prowadzą do kontroli, powiązanie odpowiedzi Marty zatrzymuje jej udział. Zmiana kroku przy niezapisanej edycji jest blokowana. [Próby przeglądarkowe](../next/web/tests/f2-workspace-details.spec.ts) oczekują na wynik. [Foundation 34273fd](https://github.com/Lipskus/MailLido/actions/runs/52767005198) zakończone sukcesem.

### F2 · 12 · dwa profile przeglądarki

W Vite na localhost otwórz wątek Marty i w bocznym panelu wybierz „Szkice na drugim urządzeniu”. W pierwszym profilu utwórz kod, w drugim wklej go w tym samym oknie i porównaj szkice. Tylko fikcyjne dane. Posiadacz kodu może odczytać i zmienić oba szkice. Kopia jest w pamięci na 30 minut lub do ręcznego usunięcia albo restartu. Wersje chronią przed nadpisaniem nowszej edycji. [Próba 12](../next/web/tests/f2-draft-devices.spec.ts) dotyczy dwóch kontekstów Chromium, bez produkcyjnego konta i bez SMTP. Lokalny test HTTP potwierdził odrzucenie obcego origin, konflikt i usunięcie kopii. W 34273fd [232/232](https://github.com/Lipskus/MailLido/actions/runs/52767005219) oraz [8/8](https://github.com/Lipskus/MailLido/actions/runs/52767005198).

### F2 · 01 · dwa niezależne profile na lokalnym Vite

W menu inicjałów wybierz „Dwa profile przeglądarki”, rozpocznij nową próbę jako Adam i w tym samym menu odczytaj kod Ewy. W drugim profilu wklej go w oknie „Dwa profile przeglądarki”. Kod daje dostęp do widoku Ewy przez 30 minut. Serwer pośredniczy w wymianie stanu demonstracyjnego i wyników telefonów. Używać wyłącznie danych przykładowych. Operacje właściciela wymagają otwartej karty Adama. [Próba 01](../next/web/tests/f2-independent.spec.ts) łączy import, wyjątek, 0/200, 5/80, zadanie i odebranie praw, pięć decyzji i 5/200. Próba nie zastępuje testu kont Django ani dostawcy poczty.

Na [03c267e](https://github.com/Lipskus/MailLido/actions/runs/52767354309) 232 testy, na [d194cf3](https://github.com/Lipskus/MailLido/actions/runs/52767815573) 236. W 03c267e mniej dużych różnic od cc2e342 na 65 ekranach i więcej na 01, 61. Wprowadzono dalsze korekty tych dwóch ekranów do ponownego pomiaru.

### F2 · stany po interakcji i zadanie na niskim ekranie

Wersja bbf6d59 przeszła [237/237 prób](https://github.com/Lipskus/MailLido/actions/runs/52768350636) i [Foundation](https://github.com/Lipskus/MailLido/actions/runs/52768350669). Dwa osobne konteksty przeglądarki wykonały próbę konfliktu szkiców.

Na ekranie 34 ostrzeżenie w czasie edycji i blokada zapisu używają tej samej reguły. Styk dwóch przedziałów jest dozwolony. Do CI dodano [stany 06, 16, 34, 60–64](../next/web/tests/f2-reference-states.spec.ts) i [klawiaturę na 720 × 450 przy DPR 2](../next/web/tests/f2-task-locale.spec.ts). Osobne obrazy w evidence/f2/states nie zastępują podstawowego pomiaru. DPR 2 nie potwierdza natywnego powiększenia interfejsu przeglądarki.

### F2 · 01, 38, 40, 54 · kwalifikacja i zakresy

W próbie 01 zapis decyzji K5, indywidualna kontynuacja i kwalifikacja całej grupy poprzedzają zatwierdzenie. Cztery kopie EML w symulacji PL/DE × dwie skrzynki. Zmiana tekstu, cofnięcie decyzji lub blokada unieważnia gotowość. Lokalnie potwierdzono 200 → 199 po blokadzie. Wspólny przebieg obejmuje też obsługę cennika. Do CI dodano drugi profil dla limitu, stanu odbioru i ograniczenia raportu. [Instrukcja uruchomienia i ograniczenia](product-pl/f2.md).

### F2 · widoki 20–21 i F3 · powrót do planu

- [801f263](https://github.com/Lipskus/MailLido/actions/runs/52768965970) przeszedł 238/238 prób prototypu oraz [Foundation](https://github.com/Lipskus/MailLido/actions/runs/52768965966).
- Widok 20 korzysta z tego samego planu tygodnia co 26. Kliknięcie partii otwiera odbiorców danego dnia. W 21 można sprawdzić osobno cztery wykluczenia i pięć blokad bez utraty wpisanego uzasadnienia.
- F3 korzysta z trasy `#tasks`. Po odświeżeniu sprawdza sesję i pobiera dane ponownie. Przywraca filtry i stronę wyłącznie w tym samym zakresie użytkownika, roli i organizacji. Sprawdzono lokalnie zmianę zakresu i nieprawidłowe daty. Test przeglądarkowy dodatkowo sprawdza brak tytułu zadania i adresu kontaktu w historii.

### F2 · 60–64 po porównaniu dodatkowych stanów

[c9deea7](https://github.com/Lipskus/MailLido/actions/runs/52769616017) przeszedł 242/242 prób oraz [Foundation](https://github.com/Lipskus/MailLido/actions/runs/52769616148). Odczytano dodatkowe obrazy 06, 16, 27, 34 i 60–64. W 60 i 64 walidacja wskazuje konkretne pole. W 61 wybór języka dotyczy formularza logowania (PL, DE, EN). W 63 symulacja pokazuje pozostały czas do ponowienia po odświeżeniu. To nie jest serwerowy limit żądań. W 62 błędny kod nadal jest czyszczony.

F3 w e244881 — [5/5 prób frontendowych](https://github.com/Lipskus/MailLido/actions/runs/52770684196/job/163334368572), w tym odświeżenie listy i odrzucenie filtrów obcej organizacji.

### F2 · regresje 20 i 21

[8e7a744](https://github.com/Lipskus/MailLido/actions/runs/52770188174) przeszedł 243/243 prób. W [e244881](https://github.com/Lipskus/MailLido/actions/runs/52770684124) przeszły 242 z 244. Licznik kampanii utracił oznaczenie grupy metryk. Inicjały zmieniły dostępną nazwę komórki Marty, a tabela utraciła informację o osobnym kliencie chronionym. Przywrócono oznaczenie metryk, ukryto dekoracyjne inicjały przed czytnikami w tabeli i przywrócono Baltic Marina w czterech wykluczeniach. Filtry korzystają z rodzaju wykluczenia. Asercje pozostają bez zmian. [Zakres prób](product-pl/f2-proby.md).

### F2 i F3 · kontrola po zmianach z 30 grudnia

|Kod|Prototyp · zaliczone|Foundation|
|---|---|---|
|[34273fd](https://github.com/Lipskus/MailLido/commit/34273fd51786755d235c1ac6dbb5653d839f6952)|[232](https://github.com/Lipskus/MailLido/actions/runs/52767005219)|[8/8](https://github.com/Lipskus/MailLido/actions/runs/52767005198)|
|[03c267e](https://github.com/Lipskus/MailLido/commit/03c267ee6e7ae1f64d5892270968741645560bc6)|[232](https://github.com/Lipskus/MailLido/actions/runs/52767354309)|[8/8](https://github.com/Lipskus/MailLido/actions/runs/52767354671)|
|[d194cf3](https://github.com/Lipskus/MailLido/commit/d194cf3af1efdbe7d0c8b46676898a20c75aaa75)|[236](https://github.com/Lipskus/MailLido/actions/runs/52767815573)|[8/8](https://github.com/Lipskus/MailLido/actions/runs/52767815778)|
|[bbf6d59](https://github.com/Lipskus/MailLido/commit/bbf6d59be900ec5fcee85e9f8ddda5d07d3043f7)|[237](https://github.com/Lipskus/MailLido/actions/runs/52768350636)|[8/8](https://github.com/Lipskus/MailLido/actions/runs/52768350669)|
|[801f263](https://github.com/Lipskus/MailLido/commit/801f263aebe44a920a1ece2cb12898f9f1615679)|[238](https://github.com/Lipskus/MailLido/actions/runs/52768965970)|[8/8](https://github.com/Lipskus/MailLido/actions/runs/52768965966)|
|[c9deea7](https://github.com/Lipskus/MailLido/commit/c9deea73996e99bc83aa6b8d0e20a4553c47e298)|[242](https://github.com/Lipskus/MailLido/actions/runs/52769616017)|[8/8](https://github.com/Lipskus/MailLido/actions/runs/52769616148)|
|[8e7a744](https://github.com/Lipskus/MailLido/commit/8e7a7443c75dae709796ee91efec30b8a1b4bd6b)|[243](https://github.com/Lipskus/MailLido/actions/runs/52770188174)|[8/8](https://github.com/Lipskus/MailLido/actions/runs/52770188019)|
|[e244881](https://github.com/Lipskus/MailLido/commit/e244881e891bcabed8a84f10456a9743521a34f2)|[242/244](https://github.com/Lipskus/MailLido/actions/runs/52770684124)|[8/8](https://github.com/Lipskus/MailLido/actions/runs/52770684196)|
|[037aa3e](https://github.com/Lipskus/MailLido/commit/037aa3ec1a6e0cdb9944faba9b89877539acf0d4)|[244/246](https://github.com/Lipskus/MailLido/actions/runs/52771226010)|[8/8](https://github.com/Lipskus/MailLido/actions/runs/52771225846)|
|[5e2e6a4](https://github.com/Lipskus/MailLido/commit/5e2e6a465e53c0d57a25ef1d1ed61898ca2e9b84)|[246](https://github.com/Lipskus/MailLido/actions/runs/52771993263)|[8/8](https://github.com/Lipskus/MailLido/actions/runs/52771993383)|

Wyniki porównano z [cc2e342](https://github.com/Lipskus/MailLido/actions/runs/52763551335). Liczba dużych różnic spadła na 63 ekranach. Wzrosła na 01, 13, 17 i 61. Średni udział dużych różnic zmienił się z 14.07% do 13.57%. Udział dowolnych różnic spadł na 67 ekranach. Na tę miarę silnie wpływa kolor tła. Każdy ekran ma w średniej tę samą wagę.

W e244881 i 037aa3e nie przeszły te same dwie kontrole widoków 20 i 21. Poprawkę sprawdzono w 5e2e6a4. Oddzielnie od CI odczytano cztery pliki EML z demonstracji. Potwierdzono pojedynczą część text/plain, nadawcę, adres testowy, PL/DE, STOP i odnośnik. To nie jest wynik dostarczenia przez SMTP.

[Pomiary](product-pl/f2-pomiary.md) obejmują 67 ekranów, osiem stanów po interakcji i dodatkowy zrzut dla klawiatury. [Próby 01–59](product-pl/f2-proby.md) mają wynik po powrocie do tego samego adresu. Warianty dwóch profili Vite sprawdzają wybrane skutki dla 01, 12, 38, 40 i 54. Nie potwierdzono każdego wariantu dla dwóch użytkowników.

F2 nadal wymaga dopracowania list i paneli m.in. 01, 06, 13, 16, 17 i 22, pełnego przejścia wariantów ze zmianą użytkownika, kontroli przy rzeczywistym powiększeniu 200% oraz porównania z Sekaro. Zgodnie z [F1](product-pl/f1/przeglad.md) przyjęty znak, puste DW i ograniczenia tekstu zwykłego mają pierwszeństwo przed elementami sprzecznymi z projektem.

[Frontend F3](https://github.com/Lipskus/MailLido/actions/runs/52771993383/job/163338848269) przeszedł 5/5 prób, w tym dwie bezpośrednio dla F3. Po odświeżeniu lista i powrót z kontaktu korzystają z aktualnego API. Pozostaje odbiór całego zakresu F3, w tym ponawiania zdarzeń między usługami. Symulacje Vite nie są częścią uwierzytelnionego CRM. Bez wdrożenia i uruchamiania wysyłki.

### F2 · druga kontrola 01, 13, 17 i 61

- W 13 podgląd pokazuje oba stanowiska i źródła. Wybór stanowiska głównego pozostawia historię, przypisania i wartości obu wpisów. Zmiana etykiety w drugiej karcie unieważnia potwierdzenie. Scalenie zachowuje blokadę marketingową.
- W 17 wybór propozycji zmienia kontekst firmy. Powiązanie z Martą wstrzymuje jej udział. W 01 i 61 skorygowano wysokości wierszy i położenie pól po pomiarze poprzednich zrzutów.
- [Testy 09 i 17](../next/web/tests/f2-merge-review.spec.ts) dotyczą stanów w prototypie. Weryfikacja CI i pomiar zmian są w toku.

### F3 · ponowienie uzgodnienia po utracie potwierdzenia

Administrator z niedawnym uwierzytelnieniem może wykonać `POST /api/v1/recipient-service/retry-paused/` w prywatnym API. Operacja dotyczy tylko zainicjalizowanej, zatrzymanej synchronizacji. Odbiera do 100 zdarzeń i ponawia potwierdzenie ostatniego zapisanego numeru. Nie usuwa sprzeciwów i nie wznawia marketingu. Stan `more_events_paused` wymaga pobrania kolejnej strony, `caught_up_paused` oznacza dotarcie do numeru zaobserwowanego na początku próby. Oba pozostawiają `ready=false`.

[Próby Django](../backend/tests/test_recipient_control.py) obejmują awarię potwierdzenia, nowy sprzeciw, duplikaty, pustą stronę przy zaległości, 101 zdarzeń, nieznaną generację, cofnięty licznik, nieznany identyfikator, uprawnienia i audyt. Wynik do potwierdzenia w CI. Nie dodano automatycznego wznowienia ani przejmowania stanu obcej kopii.

### F3 · dostęp do ponowienia z dziennika

W prywatnym CRM administrator może sprawdzić stan synchronizacji sprzeciwów. Tylko przy kompletnej konfiguracji i aktywnej pauzie pojawia się przycisk ponowienia. Każda strona wymaga jawnego potwierdzenia. Błąd pobrania nie pokazuje sukcesu. Test interfejsu korzysta z rzeczywistej sesji CRM i kontrolowanych odpowiedzi dla awarii i kolejnych stron. W [ecdddd6](https://github.com/Lipskus/MailLido/actions/runs/52774388675) Ruff przerwał zadanie backendu na grupowaniu importów. Poprawiono grupowanie i ponowiono CI.

### F3 · 05 · trzecia strona kontaktów i firma

W CRM dla listy bez zapytania tekstowego i bez ograniczenia do firmy karta kontaktu oraz lista odtwarzają język i pozycję strony. Powiązana firma otwiera się w nowej karcie. Historia nie zawiera treści wyszukiwania ani adresu kontaktu. [Test przeglądarkowy](../frontend/tests/zz-directory.spec.js) importuje 201 kontaktów DE do bazy testowej i sprawdza zaznaczenie, przeładowanie oraz powrót klawiaturą. Przejście do wątku nadal wymaga osobnego sprawdzenia.

Po poprawieniu importów [backend w e83d278](https://github.com/Lipskus/MailLido/actions/runs/52774566330/job/163347662967) zaliczył 206 testów, w tym ponowienie zdarzeń w pauzie.

### Kontrola drugiej serii F2 i F3

[756906e](https://github.com/Lipskus/MailLido/actions/runs/52773960255) przeszedł 247/248 prób. W nowej próbie 09 selektor dopasował panel osoby i panel następnego działania. Zawężono asercję do nagłówka panelu z historią scalenia. W [e83d278](https://github.com/Lipskus/MailLido/actions/runs/52774566330/job/163347662777) przeszło 6/6 testów frontendu, w tym anulowanie, błąd, kolejna strona zdarzeń i potwierdzenie podczas pauzy.

### F3 · granica między katalogiem testowym i CRM

- [6faf83a](https://github.com/Lipskus/MailLido/actions/runs/52774913505) zaliczył osiem zadań Foundation, w tym 7/7 testów frontendu. Import 201 kontaktów w Django, widok firmy w nowej karcie i powrót na stronę 3 DE przeszły w CRM.
- Katalog `directory` jest włączony tylko w konfiguracji testowej. [Próby 06, 09 i 31](../backend/tests/test_directory_boundary.py) dotyczą API v2 w tej konfiguracji. Obejmują osoby o tym samym nazwisku, trzy adresy, dwie firmy, utratę praw, zmianę roli w innej sesji, wpisy grupy i ograniczenie dopisane do starego adresu po scaleniu.
- CRM v1 nadal wymaga adresu. Powiązanie katalogu z rzeczywistym CRM, kontakt telefoniczny bez adresu i egzekwowanie sprzeciwu na wszystkich osobistych adresach pozostają otwarte. Nie przełączono instalacji na testowe API.

### F2 i F3 · ponowna kontrola 30.12

W 6c310c5 po zawężeniu selektora w próbie 09 przeszło [248 testów](https://github.com/Lipskus/MailLido/actions/runs/52775163252) i [8 zadań Foundation](https://github.com/Lipskus/MailLido/actions/runs/52775163163). Względem 5e2e6a4 mniej dużych różnic na 01 i 61, więcej na 13 i 17, bez zmiany na 63 ekranach. Średnia wzrosła z 13,57% do 13,62%. Na 37 z 59 par zmienił się obraz po odświeżeniu mimo spełnienia asercji. Pozostaje kontrola stanu każdego wariantu.

W b085441 ponownie 248/248 i 8/8, w tym 208 testów backendu i 7 przeglądarkowych frontendu. Powrót do katalogu i ponowienie synchronizacji działają w CRM v1. Próby tożsamości i scalania w osobnym katalogu v2 dotyczą konfiguracji testowej. W v1 nadal potrzebna obsługa osoby bez e-maila.

### F2 · 13 i 17 po drugim porównaniu

W 13 tabela z kolumnami A/B i podglądem telefonu oraz stanowiska. W 17 nawigacja po czterech listach, wcześniejsza korespondencja z odsyłaczem do materiału i kontekst wybranej osoby. Sprawdzenie wcześniejszego listu nie zapisuje decyzji ani nie wznawia kampanii. Nowa próba sprawdza fokus i tymczasowy wybór. Lokalnie 67 szablonów, do sprawdzenia w Chromium.

### F3 · osoba bez adresu w wydzielonym katalogu v2

Dodanie, import z ponowieniem i wyszukanie osoby po telefonie działają w zakresie widocznych rekordów. Pusta lista adresów wymaga numeru. Nie powstaje odbiorca poczty. Scalenie dwóch osób bez adresu wymaga zgodności telefonów i pustego wyboru adresu głównego. Przy jednym adresie nadal trzeba go wskazać. Testy obejmują też odmowę ujawnienia innej osobie i zachowanie sprzeciwu po scaleniu. Zmieniono kontrakt i typy katalogu testowego. CRM v1 i produkcyjna wysyłka pozostają bez zmian. Wynik CI do weryfikacji.

### F3 · 11 i 22, dostęp podczas pracy

Dodane próby na API v1. Dwie sesje autora odczytują tę samą wersję szkicu, zapis starszej otrzymuje 409. Odwołanie uprawnień ma odciąć obie sesje. W oddzielnej próbie administrator odbiera skrzynkę przez API, a dotychczasowe adresy wątku i załącznika oraz historia osoby i wyszukiwarka są ponownie sprawdzane bez ponownego logowania. Nie obejmuje to osobnego klucza integracji. Poprawiono formatowanie pola adresów zgłoszone przez Ruff w af50eac. Oczekuje na CI.

### F3 · 16 i 25, awaria usługi sterującej

[Próba integracyjna](../tests/recipient_e2e.py) używa drugiego adresata z nowym linkiem podczas awarii. Poprzednio powtórzenie dotyczyło osoby z już zapisaną rezygnacją. Po dwóch potwierdzeniach i restarcie procesu sterującego sprawdzamy kursor, jeden wpis, drugie ponowienie, brak kluczy CRM i jawnego tokenu w bazie publicznej, a także pauzę dla trzeciej osoby bez sprzeciwu. Odrębne procesy na jednym runnerze. Oczekuje na CI.

### F3 · migracja telefonu

W biegu 52777872684 brak kolumny telefonu zatrzymał 13 prób katalogu na PostgreSQL. Dodano migrację 0004 po 0003_audience_and_attributes. [Integracja po awarii](https://github.com/Lipskus/MailLido/actions/runs/52778103938/job/163359698649) przeszła przy dwukrotnym potwierdzeniu i ponowieniu synchronizacji. Odbiór katalogu zależy od powtórki backendu.

### F2 · 17, 19, 21, 23 i warianty 41, 59

Tylko aktualny list ma wyróżnienie. Na 19 pozostaje wymagany formularz nazwy i prowadzącego bez paska klienta. Na 23 widać wynik dla Marty, kontekst szansy, reguły i odsyłacze. 21 i 23 dzielą decyzję. Nowa odpowiedź unieważnia wyjątek i blokuje kolejną zgodę podczas pauzy. Próby sprawdzają też rozdzielenie dwóch plików EML bez usługi publicznej, wznowienie i powtórny import CSV w CRM v1 po sprzeciwie.

Po migracji [212/212 testów backendu](https://github.com/Lipskus/MailLido/actions/runs/52778283771/job/163360317297), w tym telefon w v2, dostęp do załącznika i konflikt szkicu w v1. W c4524e6 [249 testów prototypu](https://github.com/Lipskus/MailLido/actions/runs/52777250455). Bieżące poprawki czekają na osobny pomiar.

### F3 · podstawy 41 i 42 w katalogu testowym

[Rezerwacja](../backend/directory/acquisition.py) sprawdza prawo do skrzynki i osoby, aktywność adresu, ograniczenia osobistych adresów, szanse, odpowiedzi i wcześniejsze przyjęcia. Nie udostępnia treści ukrytej rozmowy. [Test](../backend/tests/test_first_contact.py) uruchamia dwie transakcje PostgreSQL dla różnych adresów i skrzynek. Ponowna ocena po przyjęciu i po 14 dniach. To wewnętrzna funkcja bez endpointu i bez połączenia z wysyłką. Nadal potrzebne m.in. ustawienia U4, decyzje opiekuna i powiązanie z procesem K7. W 80bc4a0 [213/213 prób backendu](https://github.com/Lipskus/MailLido/actions/runs/52778861529/job/163362293246), w tym import CSV po sprzeciwie.

### F2 · 30 i 55, próby 19 i 26

Lista 30 ma strony po 10 spraw, prognozę i termin dla wskazanej sprawy. Sumy w EUR i PLN liczone są po filtrze dla wszystkich stron. Na 55 rozdzielono zawartość obu kopii, daty, weryfikację pliku i wyniki odtworzenia. Nowa para w symulacji nie dziedziczy wyniku poprzedniej. Dodatkowo rozdzielono przylegające wartości w panelach 13 i 23.

F3 · [215/215 testów backendu](https://github.com/Lipskus/MailLido/actions/runs/52779322549/job/163363877585), w tym dwie transakcje, dwa adresy, jedna rezerwacja, blokada po nowej odpowiedzi i ponowne sprawdzenie uprawnień. Dalsza integracja z wysyłką pozostaje poza tym testem.

### Powrót do importu CSV po odświeżeniu

[Próba 52778283767](https://github.com/Lipskus/MailLido/actions/runs/52778283767) pokazała utratę poprawionego adresu przy natychmiastowym odświeżeniu w starszym prototypie React pod /import. Zapis stanu sesji przeniesiono do fazy przed wyświetleniem zmiany. Próba wymaga dwóch kolejnych korekt z natychmiastowym przeładowaniem, bez opóźnień i bez osłabienia asercji. Dotyczy lokalnej sesji przeglądarki.

### F3 · 05 i 22, korespondencja w karcie CRM v1

W historii osoby można otworzyć wątek z prywatnego API i przejść po stronach. Treść jako tekst, bez pobierania obrazów i bez zapisywania listów w historii przeglądarki. Esc wraca najpierw do historii, potem do wybranego wiersza. Po powrocie do karty ponownie pobierane są uprawnione wpisy. Rozszerzenie [próby na trzeciej stronie DE](../frontend/tests/zz-directory.spec.js) sprawdza odebranie skrzynki przy otwartym liście. Oczekuje na CI.

### F2 · 59, dokument i oryginały w odbiorniku SMTP

Dwie osobne koperty dla firm zawierają próbny dokument Ustalenia.txt. W kontrolowanym teście Python odbiera EML z prototypu przez SMTP na 127.0.0.1 bez przekazywania dalej. Porównuje bajty, adresatów, MIME i treść. Dla cold mailingu PL/DE sprawdza sam tekst, bez załączników. Dodano cofnięcie zapisu A po zatwierdzeniu przy braku zapisu B, próbę bez podstawy oraz odrębną odpowiedź bez rezygnacji. Lokalny test odbiornika przeszedł dla zwykłego listu i dla dwóch dokumentów. Wysyłka CRM do dostawców pozostaje wyłączona w tej próbie.

### F2 · wspólna nawigacja

Na podstawie 54 obrazów z porównywalną belką skorygowano pozycje zakładek, odstępy po prawej, wielkość ikon i linię tekstu. Aktywna sekcja odróżnia własną stronę od powiązanej karty w czytniku ekranu. Pozostawiono zatwierdzony znak produktu. Efekt wymaga porównania na komplecie 67 obrazów.

F3 · [8/8 zadań](https://github.com/Lipskus/MailLido/actions/runs/52780257283). Test z kartą osoby, firmą, rozmową i zmianą uprawnień przeszedł na rzeczywistym Django w odizolowanym środowisku testowym.

### F3 · 04, drugi klient Django i zapisany szkic

Kod w CRM v1 jest maskowany i usuwany z pola przy próbie potwierdzenia. [Test](../backend/tests/test_drafts.py) przechodzi przez rejestrację 2FA, zapis szkicu, logowanie z drugiej sesji kodem zapasowym, odebranie pierwszej sesji i odmowę ponownego użycia kodu. Kontrola odczytu szkicu wymaga nadal jednej wersji, bez zlecenia ani próby wysyłki. Dwa klienty API w CI, bez testu fizycznych urządzeń.

W 73e4338 przeszły [252 testy prototypu](https://github.com/Lipskus/MailLido/actions/runs/52779958847), w tym dwie korekty CSV z odświeżeniem i prognoza na stronie drugiej.

### F3 · 03, pierwsza organizacja

Dodano próby lokalnego bootstrap_owner po krótkim haśle i po przerwaniu konfiguracji. Sprawdzają jednego właściciela, brak danych pokazowych i skrzynek, pominięcie 2FA, odrzucenie ponownej inicjalizacji oraz wycofanie nieukończonej operacji. To test komendy i API w CI, bez instalowania serwera. [Macierz 59 scenariuszy](product-pl/f2-proby.md) zawiera też nowe odnośniki do testów Django, PostgreSQL, mTLS i SMTP. Obecność odnośnika nie oznacza odbioru całego scenariusza.

### F3 · 22 i 43, prywatny wątek i zlecenie telefonu

Przycisk w historii otwiera formularz telefonu bez kopiowania tematu ani treści. Po powrocie do karty weryfikowane są także zadania ze skrzynki. Dodano sprawdzenie usunięcia niedostępnego zadania przy zachowaniu niezapisanego formularza kontaktu oraz dwie sesje API z odrębnymi prawami i ponowieniem zakończenia telefonu.

[Backend 1d7c09f](https://github.com/Lipskus/MailLido/actions/runs/52781452154/job/163371119955) przeszedł 218/218 testów. W tym próby 03 i 04, anulowanie pierwszej konfiguracji i odrzucenie ponownie użytego kodu po odwołaniu sesji.

### F2 · 59, podgląd części tekstowej

W biegu 52780609921 przeszły 253 z 254 prób. Linia z nazwą dokumentu była dołączona do podglądu tekstu. Teraz obie części mają osobne podglądy. Zachowano dokładne porównanie treści adresowanej do każdej firmy i kontrolę bajtów w odbiorniku SMTP. Dodano oddzielną asercję dwóch nazw załączników. Wynik powtórki do weryfikacji.

### F2 · 27 · wejście klawiaturą

Przycisk „Przejdź do treści” omija menu. Próba 67 tras w oknie 720 × 450 px sprawdza widoczność fokusu poza nagłówkiem oraz szerokość dokumentu. Wynik do sprawdzenia w CI w `evidence/f2/keyboard-720.json`.

### F3 · formularz telefonu

[Próba 05](https://github.com/Lipskus/MailLido/actions/runs/52781917246/job/163372707822) wykryła dwa przyciski resetowania w formularzu. Karta pomija teraz formularze z własnym przyciskiem. Test nadal wybiera jeden przycisk i dodatkowo sprawdza jego ukrycie oraz przywrócenie tytułu „Telefon”. Backend przeszedł 219 testów.

### F2 · 17, 38, 46 · kolejka 26

Podział dostępnych miejsc na dzień między dwie kampanie oraz liczba zaplanowanych udziałów w tygodniu. W szczegółach widać termin po odwróceniu priorytetu bez zapisu. Próba 17 porównuje prognozę dla odbiorcy 100 z wynikiem po zmianie 25/15 → 15/25.

### F3 · 41–42 · niepełny zapis próby i wspólny adres

W testowym katalogu v2 blokada ma pierwszeństwo przed decyzją o współdzielonym adresie. Trwająca lub nieznana próba, przyjęcie bez potwierdzenia oraz ślad próby na tym samym zleceniu wstrzymują rezerwację. Dwie dodatkowe próby nie uruchamiają nadawania.

[Prototyp 3eb3a63](https://github.com/Lipskus/MailLido/actions/runs/52781917203) przeszedł 254/254 po rozdzieleniu treści i załącznika. Po naprawie formularza telefonu [CRM d64d0f3](https://github.com/Lipskus/MailLido/actions/runs/52782639246/job/163375190430) przeszedł 7/7, a [backend](https://github.com/Lipskus/MailLido/actions/runs/52782639246/job/163375190364) 219/219.

### F2 · 04 i 67 · agenda

Dane kontaktu i firmy obok siebie, osobne przejście do odpowiedzi dla zaznaczonej rozmowy. Zapis wyniku symulowanego telefonu nie wykonuje połączenia, nie kończy zadania i nie zastępuje niezapisanej notatki. Dwie próby kontrolują zmianę osoby i odświeżenie w obu motywach.

[Foundation d64d0f3](https://github.com/Lipskus/MailLido/actions/runs/52782639246) zakończone 8/8.

### F2 · 45 · wariant 2B

Osobne próbki EML dla Marty i centrali. Temat UTF-8 jest łamany pomiędzy znakami. Edycja wycofuje poprzednie linki. Próba DE bez pola nie udostępnia próbek. Lokalny odbiornik SMTP sprawdził dwie kopie, adresatów i treść. Są to przykłady, bez wysyłki do sieci.

[Prototyp 5aad64c](https://github.com/Lipskus/MailLido/actions/runs/52782533056) 255/255 z wejściem klawiaturą na 67 tras. [Foundation 212ce2f](https://github.com/Lipskus/MailLido/actions/runs/52783135142) 8/8, w tym 221 prób backendu.

### F2 · 11 · równoległa odpowiedź

W symulacji Vite udostępnienie rozmowy daje domyślnie odczyt. Właściciel może osobno zezwolić na odpowiedź. Przeterminowane żądanie znika, a odebranie prawa usuwa oczekujące żądanie. Test dwóch niezależnych profili sprawdza pierwszą odpowiedź, zachowanie szkicu po konflikcie, jawne odświeżenie i odebranie dostępu. Sprawdzone lokalnie odrzucenie drugiej próby, potwierdzenie i cofnięcie uprawnień.

[Prototyp 2157b41](https://github.com/Lipskus/MailLido/actions/runs/52782932467) przeszedł 256/256 prób, w tym zmianę terminu odbiorcy 100.

### F2 · 13, 26, 55, 67 · korekty po pomiarze

Po porównaniu 9041730 dodano filtrowanie telefonów i wiadomości oraz sortowanie firm w obrębie grup w trybie ciemnym. Korekty tabel porównania i kopii dotyczą rozstawu, identyfikacji rekordów i wyróżnienia wybranej pary. Pole wyszukiwania kolejki zachowuje etykietę w całości.

[Prototyp 1518631](https://github.com/Lipskus/MailLido/actions/runs/52784219341) 260/260, w tym 11 i 45. [Foundation](https://github.com/Lipskus/MailLido/actions/runs/52784219269) 8/8, w tym backend 221 i CRM 7.

### F2 i F3 · weryfikacja 1518631

Pomiar obejmuje stan przed korektą a1d3b08. [Prototyp](https://github.com/Lipskus/MailLido/actions/runs/52784219341) przeszedł 260 prób. W tym 59 podstawowych, wariant dwóch profili 11, oryginały 45 i 59 oraz klawiatura na 67 trasach. [Foundation](https://github.com/Lipskus/MailLido/actions/runs/52784219269) przeszło 8/8 zadań. Backend 221, CRM 7. Rezerwacja pierwszego kontaktu pozostaje próbą katalogu v2 bez nadawania.

W porównaniu z 5e2e6a4 mniej dużych różnic ma 42 ekrany, więcej 19, sześć bez zmiany. Średnia 13,57% → 13,60%. W 37/59 parach zmienił się obraz po odświeżeniu. Największą różnicę w 11 widać w położeniu rozmowy i powiadomieniu po wysłaniu. Pozostają rozbieżności układu oraz wynikające z zatwierdzonych korekt F1. Nie ma odbioru 1:1 ani wdrożenia na produkcję.

### F3 · 06, 31 · ogólny adres firmy

W katalogu testowym v2 administrator jawnie wiąże skrzynkę z firmą. Operacja jest powtarzalna dla tej samej pary i nie tworzy osoby. Adres osobisty i używana tożsamość z CRM v1 wymagają wyjaśnienia przed podpięciem. Import osoby z adresem firmowej skrzynki wycofuje cały wadliwy wiersz. Testy obejmują konflikt, ponowienie poprawionego wiersza oraz sprzeciw na ogólnym adresie przy osobnej rezerwacji pracownika. To warstwa wewnętrzna, bez nowego endpointu produkcyjnego i bez nadawania.

### F3 · c6c97c2 · wynik katalogu

[Backend](https://github.com/Lipskus/MailLido/actions/runs/52785761328/job/163385940678) 223/223. Konflikt wiersza zawierającego adres ogólny nie pozostawił częściowego wpisu. Poprawiony wiersz z tym samym kluczem przeszedł. Osobna rezerwacja przy późnej rezygnacji skrzynki firmowej nie uruchomiła nadawania. [Zakres prób i luki F3](product-pl/f3.md).

### F2 · 04 ↔ 67, 13 i 55

Przejście między widokami agendy zachowuje rodzaj spraw i kolejność firm. Test porównuje także faktyczną kolejność wierszy i sprawdza odzyskanie notatki po powrocie do telefonów. W scalaniu akcje przeniesione pod porównanie, historia rozwijana osobno. Na 55 zmniejszone odstępy tabel, aby szczegóły pary były widoczne wyżej.

[Prototyp c6c97c2](https://github.com/Lipskus/MailLido/actions/runs/52785761320) przeszedł 261/261 prób, [Foundation](https://github.com/Lipskus/MailLido/actions/runs/52785761328) 8/8.

### F2 · 59 · tekst i HTML

Dwa dodatkowe przebiegi dla marketingu i newslettera. Osobna kontrola podstawy w obu formatach, ponowne zatwierdzenie po zmianie oraz test jednego listu multipart/alternative przy ponowieniu. Wygenerowane części PL/DE sprawdzono na lokalnym SMTP. Cold mailing pozostaje tekstowy. [Rozpiska wariantów](product-pl/f2-proby.md).

### F2 · 27 · dostęp do paneli przy 360 px

Przy szerokości do 1050 px reguła nawigacji ukrywała również zagnieżdżone panele robocze. Przywrócono dostęp z przewijaniem. Dodatkowy test obejmuje 08, 13, 17, 22, 23, 28 i 38 oraz przejście z ostatniego duplikatu do kontroli importu. Na 13 kontroluje również widoczność pola potwierdzenia i całego przycisku w 1440 × 900. [Poprzedni przebieg 49069a7](https://github.com/Lipskus/MailLido/actions/runs/52787056899) 261/261.

### F2 i F3 · weryfikacja 9ed3a1d

[Prototyp](https://github.com/Lipskus/MailLido/actions/runs/52788548018) 264/264, w tym 59 prób podstawowych, warianty HTML i tekstu oraz kontrola paneli przy 360 px. [Foundation](https://github.com/Lipskus/MailLido/actions/runs/52788547996) 8/8. [Backend](https://github.com/Lipskus/MailLido/actions/runs/52788547996/job/163395489154) 223/223, [przeglądarka CRM](https://github.com/Lipskus/MailLido/actions/runs/52788547996/job/163395489272) 7/7.

Zweryfikowano ponownie różnice RGBA dla wszystkich ekranów i 59 par po odświeżeniu. Wynik względem 5e2e6a4 to 42 ekrany z mniejszym udziałem dużych różnic, 19 z większym, 6 bez zmian. Średnia 13,57% → 13,58%. Identyczne pikselowo 0/67. Najwięcej rozbieżności pozostaje na 67, 55 i 13. W 38 z 59 prób zmienił się obraz po odświeżeniu. Wszystkie asercje powrotu przeszły. Nie każdy element obrazu jest objęty asercją.

[Otwarte warianty](product-pl/f2-proby.md) i [granice prób F3](product-pl/f3.md) pozostają częścią planu. Szczególnie istotne są powrót z pełnego edytora, uprawnienia integracji, tożsamość wieloadresowa w CRM i kontrola przed drugim krokiem przez rzeczywistą kolejkę. Bez wdrożenia produkcyjnego.

### F3 · 22 · ponowna kontrola listy zadań

Po powrocie do agendy zawierającej zadania ze skrzynki CRM pobiera aktualny zakres przed pokazaniem danych. Zaznaczenie wraca po identyfikatorze zadania. Po utracie dostępu do wiersza fokus wraca do filtra dnia. Niezastosowana zmiana filtra pozostaje w formularzu. Dodano próbę w Chromium z odebraniem dostępu w Django.

### F2 · 26 · kopie i rezygnacje

Na 55 osobne czasy utworzenia i transferu w tabelach CRM i usługi rezygnacji. Nowa para w symulacji oczekuje na transfer. Jego potwierdzenie nie nadaje wyniku odtworzenia. Próba 56 wykrywa brak E-103 i nadmiar E-100 przy równych liczbach, zachowuje wynik osobno dla każdej pary. Zgodność identyfikatorów sama nie wznawia kolejki. Bez połączeń z magazynem i bez zmiany danych użytkownika.

### F3 · 22 · prywatne zadanie na karcie firmy

Oprócz historii osoby i agendy ponowna weryfikacja obejmuje teraz otwartą kartę firmy. CRM odświeża listę zadań i zachowuje niezapisane pola oraz wersję edytowanego rekordu. Dodano oddzielny test z odebraniem dostępu w czasie edycji notatki firmy. [Agenda e1270c7](https://github.com/Lipskus/MailLido/actions/runs/52790210513/job/163401186685) przeszła w zestawie 8/8 prób przeglądarkowych CRM.

### F3 · 22 i 59 · połączenie importu z kolejką

W [próbie 22](https://github.com/Lipskus/MailLido/actions/runs/52790755367) 8/9 testów CRM przeszło. Parametr zapytania otworzył główny panel. Test wraca teraz na adres CRM z identyfikatorem firmy i kontroluje jej nazwę przed odebraniem dostępu. W 59 nadanie wymaga zgodności identyfikatora odbiorcy z kluczem odsyłacza. Nowe próby PL i DE obejmują rzeczywisty MIME na 127.0.0.1, zdarzenie z atrapy API po pierwszym kroku, jego ponowienie, drugi krok, aktualizację CSV i kolejną skrzynkę. Wyniki oczekują na CI. Produkcyjna konfiguracja nadawania bez zmian.

### F2 · karta 02 i weryfikacja 59

Na karcie Marty etykiety, ikony, firma i tagi tworzą lewą kolumnę, a wpisy na osi czasu mają oddzielne daty i odstępy. Historia prowadzi do wpisów spoza systemu. Edycja wyniku rozmowy i notatki ma dwa niezależne szkice w sesji. Zapis jednego zachowuje drugi. Karta pokazuje stan rzeczywistych danych demonstracyjnych, bez dopisywania wykonanego połączenia lub zaplanowanego zadania na podstawie PNG.

[Backend 2aa1fb0](https://github.com/Lipskus/MailLido/actions/runs/52791617742/job/163406047687) 225/225, w tym 59 PL/DE z rzeczywistym połączeniem SMTP na pętli lokalnej i symulowanym zdarzeniem. [Próby 55 i 56](https://github.com/Lipskus/MailLido/actions/runs/52790568477) przeszły w prototypie 1e7fd37. Karta 02 oczekuje na pomiar.

### F3 · ponowne sprawdzenie rezerwacji w kolejce 41 i 42

[Foundation 2aa1fb0](https://github.com/Lipskus/MailLido/actions/runs/52791617742) 8/8 zadań, w tym 9/9 prób interfejsu CRM z poprawionym testem firmy. W katalogu v2 działającym tylko w bazie testowej kolejka przed nadaniem ponawia sprawdzenie rezerwacji. Próby obejmują sprzeciw i odpowiedź na inny adres, odebranie uprawnienia, wygraną sprzedaż oraz zmianę opiekuna. Odmowa zatrzymuje próbę i trafia do dziennika bez treści rozmowy. Próba pozytywna korzysta z lokalnego SMTP z 59. Wynik weryfikuje CI. Produkcyjne API bez zmian.

### F2 · 05 i 06 · powrót z podobnej firmy

Kontakty i firmy mają sortowanie po nazwie w obu kierunkach z powrotem do początkowej kolejności. Filtr adresu po zmianie kolejności nadal sprawdza właściwą osobę. Odrębne szkice nowej firmy i edytowanego wpisu zachowują dane po przejściu z ostrzeżenia o podobnej domenie. Anulowanie dotyczy otwartego formularza. Zmiany w tabeli i formularzu wymagają pomiaru. Próby w [f2-desk-details](../next/web/tests/f2-desk-details.spec.ts).

[Backend 1ddbec3](https://github.com/Lipskus/MailLido/actions/runs/52792284185/job/163408342180) przeszedł 230/230 testów. Sprawdzono odmowę po zmianie okoliczności rezerwacji i nadanie na pętli lokalnej przy zgodnej rezerwacji.

### F2 · 05 · z trzeciej strony do odpowiedzi

Dla odbiorców spoza pierwszych 12 rozmów wątek z wysłanym krokiem prowadzi do edytora odpowiedzi z ustalonym adresem i językiem podpisu. Szkic przypisano do konkretnego odbiorcy. Escape przywraca fokus w wątku, a powrót do odbiorców wskazuje zaznaczony wiersz. Próba 05 sprawdza filtr DE, przeładowanie, jedną odpowiedź w symulacji i zachowanie oddzielnego szkicu Marty. Oczekuje na CI. [Foundation 1ddbec3](https://github.com/Lipskus/MailLido/actions/runs/52792284185) 8/8.

### F3 · U4 i 41–42 · zmiana okresu po rezerwacji

W testowym katalogu v2 administrator lub właściciel może zmienić domyślne 14 dni. Funkcja wewnętrzna kontroluje wersję i zapisuje zmianę w dzienniku. Ponowne sprawdzenie dotyczy także już zarezerwowanego kontaktu. Przykład w teście to list przyjęty 16 dni temu i wydłużenie okresu do 21 dni. Otwarte lub niedawno zamknięte spotkanie przy innym adresie wymaga decyzji bez ujawniania szczegółów. Migracja dotyczy tylko testowej aplikacji directory. Formularz i API U4 pozostają otwarte. [Prototyp 113aed1](https://github.com/Lipskus/MailLido/actions/runs/52792023208) 267/267, w tym niezależne szkice rozmowy i notatki w 02.

### F2 · 05 i 08 · zaznaczenie i grupa ręczna

Na liście osób zaznaczenie widocznych wierszy nie usuwa zaznaczeń poza filtrem. Przed utworzeniem lub uzupełnieniem grupy widać obie liczby. Członkowie pozostają powiązani z rekordami po sortowaniu. Ponowne dodanie nie powiela wpisu. W widoku grup można zawęzić grupę według języka i wrócić do wszystkich osób. Próba kontroluje też stan kampanii 80/200. Zmiana czeka na testy.

[Poprzednie sortowanie i szkice](https://github.com/Lipskus/MailLido/actions/runs/52792668619) przeszły 269/269 prób prototypu. [Backend e29e56a](https://github.com/Lipskus/MailLido/actions/runs/52793476364/job/163412452229) przeszedł 232/232 próby z ustawieniem okresu i kontrolą spotkań.

### F2 · 02, 05 i 06 · porównanie po działaniu

W 2f316ac udział dużych różnic względem PNG wyniósł dla 02, 05 i 06 odpowiednio 15,11%, 18,58% i 17,04%, powyżej pomiaru 9ed3a1d. Formularze 05 i 06 na szerokim ekranie zaczynają się teraz na wysokości tytułu. Dla 02 próba najpierw tworzy telefon dla Ewy, zapisuje odpowiedź Adama i przenosi rozmowę do oczekujących na zespół. Zrzut po tych krokach wchodzi do dodatkowych stanów. Nie zastępuje otwarcia karty bez zadania. Wynik wymaga sprawdzenia w artefakcie.

### F3 · 06 i 31 · wycofanie przypisania dwóch adresów

[Próba przejścia między katalogami](../backend/tests/test_directory_boundary.py) importuje do v1 dwa adresy z dwiema firmami, zakłada odrębne ograniczenia i wpisuje notatkę tylko przy pierwszym adresie. W jednej transakcji testowej łączy wskazane adresy z osobą w v2, sprawdza widoczność dla dwóch operatorów i historię CRM, po czym wycofuje operację. Następnie porównuje pierwotne identyfikatory, wersje, notatki, ograniczenia i dziennik. Brak automatycznego łączenia po imieniu i nazwisku. Wynik oczekuje na CI.

[Prototyp 73d121b](https://github.com/Lipskus/MailLido/actions/runs/52793080037) 270/270, w tym 05 z powrotem z edytora. [Foundation e29e56a](https://github.com/Lipskus/MailLido/actions/runs/52793476364) 8/8.

### F2 · A0, A3 i 22 · widok wykonawcy

W lokalnej symulacji przejście między Adamem i Ewą rozdziela dane formularza osobistego, język zadania, motyw, ustawienia kodów i zestawy działań. Wykonawca nie widzi skrótów do niedostępnych obszarów. Nowy test sprawdza bezpośrednio 60 niedostępnych tras, a osobno przejście z konta na zadania i powrót. Wyłączone z tej listy są 32, 53, 59 oraz 61–64. Zakres dotyczy widoczności interfejsu. Uprawnienia serwera ocenia F3.

[Próba przypisania i wycofania 06/31](https://github.com/Lipskus/MailLido/actions/runs/52794559221/job/163416209606) przeszła wśród 233/233 testów backendu.

### F2 · agenda 04 i 67 · priorytety i gęstość

W 2954690 po poprawie położenia formularzy duże różnice w 05 zmalały z 18,58% do 16,55%, w 06 z 17,04% do 16,42% względem 2f316ac. Na karcie 02 nadal różni się historia. Usunięto powtórzenie nazwy i wykonawcy telefonu. Agenda 04 i 67 ma wspólny priorytet sprawy, filtr i sortowanie wewnątrz grup. Zmiana priorytetu może wyłączyć sprawę z filtra, ale jej notatka pozostaje przy tej samej osobie. W 67 dochodzi kolumna z etykietą. Wartości początkowe są danymi demonstracyjnymi. Trwa ponowny pomiar.

[Prototyp a1de735](https://github.com/Lipskus/MailLido/actions/runs/52794918972) przeszedł 273/273 próby w tym 60 tras bez dostępu dla roli wykonawcy. [Foundation](https://github.com/Lipskus/MailLido/actions/runs/52794918846) 8/8.

### F2 · A0 · nazwy kontrolek i pełne wiersze

Kontrola szablonów 01–67 wykazała 15 pustych etykiet zaznaczania na pierwszej stronie odbiorców. Każda nazwa zawiera teraz osobę i firmę. Spacja zachowuje fokus po przerysowaniu tabeli. Filtry odbiorców i pięć pól mapowania CSV otrzymały polskie etykiety. Wprowadzono próbę pustych nazw pól wyboru na każdej z 67 tras oraz pomiar granic 15 wierszy w 03, 05 i 06 przy 1440 × 900. Czekają na pomiar z przeglądarki. [Wynik 60 ograniczonych tras i profilu Ewy](https://github.com/Lipskus/MailLido/actions/runs/52794918972) potwierdzony w artefakcie task-role.json.

### F2 i F3 · wyniki 33a3b99

Zweryfikowano 67 par w rozmiarze wzorca, 134 widoki przy 390 i 1440 px, 9 dodatkowych stanów oraz 59 adresów i par przed odświeżeniem i po nim. Różnice RGB po odświeżeniu wystąpiły w 38 parach. Sprawdzono wejście klawiaturą na 67 tras, odmowę dla roli wykonawcy na 60 oraz po 15 pełnych wierszy na trzech listach przy 1440 × 900. Żaden wynik nie zastępuje odbioru wizualnego.

Udział dużych różnic w ostatnio poprawianych widokach względem PNG wynosił odpowiednio 2 – 15,17%, 4 – 16,00%, 5 – 16,55%, 6 – 16,42%, 67 – 20,51%. Względem 9ed3a1d udział dużych różnic spadł na 05, 06, 08, 55 i 67, wzrósł na 02, 03 i 04. Po zleceniu telefonu, odpowiedzi i przejściu do oczekujących na zespół wynik dla 02 wyniósł 16,58%.

W F3 przeszły 233 testy backendu oraz 9 prób interfejsu CRM. Nadal wymagają pracy m.in. wyjątek dla otwartej szansy w API, powiązanie katalogu z CRM, klucze integracji i rzeczywista kwalifikacja czterech rodzajów kampanii. Bez wdrożenia produkcyjnego.

### F2 · 55–56 i F3 · ponowienie podczas pauzy

- Próba 26 rozdziela czas transferu CRM i usługi rezygnacji. Po symulowanej awarii drugiego transferu można ponowić tylko ten plik w tej samej parze. Dziennik w izolacji pokazuje osobno 36 brakujących usunięć, 28 nieuzgodnionych decyzji mimo równych sum i 7 otwartych wysyłek.
- Po potwierdzeniu strony zdarzeń serwer ponownie sprawdza generację i pozycję dziennika. Testy obejmują nową rezygnację, zmianę generacji, cofnięcie dziennika i awarię po potwierdzeniu. Pauza pozostaje aktywna.
- Weryfikacja w Actions w toku. Odtworzenie baz w F2 pozostaje symulacją.

### F2 · 10, 12, 13, 23, 26, 48 oraz F3 · U4

[Foundation 6155746](https://github.com/Lipskus/MailLido/actions/runs/52799048847) przeszło 8/8 zadań, w tym 237 testów backendu i 9 CRM. Po potwierdzeniu strony nowa rezygnacja wymaga kolejnego pobrania. Awaria, zmiana generacji lub cofnięcie dziennika pozostawiają blokady.

- Każda z ośmiu par ma własny adres widoku i historię. Potwierdzenie nie przenosi się na kolejną osobę. Wybór stanowiska i blokada dotyczą wybranej pary. Nieznany wiersz nie otwiera operacji na pierwszej osobie.
- Formularz okresu kontaktu w lokalnej organizacji zasila reguły i kolejkę F2. W oddzielnej konfiguracji testowej v2 dodano odczyt i zapis okresu z rewizją, kontrolą administratora, walidacją i audytem. Brak podłączenia do produkcyjnego API. Nowe próby wymagają potwierdzenia w Actions.

### F2 · 26 i F3 · 04, 25, 42

[Prototyp 6155746](https://github.com/Lipskus/MailLido/actions/runs/52799048918) przeszedł 278/278 testów. [Foundation 65dff53](https://github.com/Lipskus/MailLido/actions/runs/52799959020) potwierdziło 239/239 testów backendu i wykryło nieaktualny kontrakt katalogu. Zaktualizowano YAML i typy TypeScript zgodnie z generatorem CI. Dodano próbę w pełnym edytorze wiadomości z odwołaniem sesji, powrotem do szkicu i kontrolą braku żądania wysyłki. Wynik wymaga kolejnego przebiegu.

### F2 · 17 i 19 oraz F3 · 04

- Wspólny limit kampanii uwzględnia siedem godzin 09:00–16:00 oraz rezerwę i ręczne wiadomości. W planie odbiorcy widać godzinę wynikającą z miejsca w kolejce. Lokalnie sprawdzono 48 kombinacji limitu godzinowego, priorytetu i liczby ręcznych wiadomości.
- Przy utracie szansy w EUR z listy albo karty wymagany jest powód. Ponowne otwarcie przywraca poprzedni etap i pozostawia historię, także gdy istnieje druga oferta w PLN. Testy prototypu w toku.
- [12/12 testów CRM i 3/3 próby odzyskania szkicu i zmiany hasła w Chromium](https://github.com/Lipskus/MailLido/actions/runs/52800344303/job/163435917519) przeszło, w tym ponowne logowanie i odczyt szkicu w pełnym edytorze po odwołaniu sesji. Kontrakt katalogu zgodny z generatorem.

### F2 · 42 i F3 · 22

[Prototyp 65dff53](https://github.com/Lipskus/MailLido/actions/runs/52799958979) przeszedł 280/280 testów. [Foundation d568960](https://github.com/Lipskus/MailLido/actions/runs/52800344303) zakończyło się wynikiem 8/8 po synchronizacji schematu.

- Przed zmianą okresu F2 pokazuje poprzednią i proponowaną wartość oraz wpływ na przykładową rezerwację, przyjęcie, pauzę lub sprzeciw.
- Katalog testowy v2 ma osobną usługę do prób odczytu tematu wątku przy użyciu klucza. Zakres ograniczono do jednej skrzynki administratora, bez wysyłki, bez autoryzacji v1 i bez nowego publicznego wejścia. Testy obejmują wymianę, wygaśnięcie, odwołanie, utratę praw i ponowne przyznanie skrzynki. Pełny interfejs R4 należy do F6. Wynik nowych prób w toku.

### F2 · 04 i 67 oraz F3 · odczyt skrzynki

- Zaznaczenie spraw do zmiany priorytetu jest oddzielne od otwartego podglądu i szkicu. Przed zmianą zakresu można zachować dotychczasowe zaznaczenie, anulując zmianę filtra. Widok zespołu pokazuje liczbę nieprzypisanych i plan na dziś. Przejęcie sprawy aktualizuje listę bez oznaczania jako wykonana.
- [Prototyp d568960](https://github.com/Lipskus/MailLido/actions/runs/52800344427) przeszedł 280/280 testów. [Foundation 234f5d1](https://github.com/Lipskus/MailLido/actions/runs/52800970871) przeszło 8/8 zadań. W kolejnym przebiegu c92a04d Ruff zatrzymał backend przed testami usługi kluczy. Poprawiono formatowanie czterech zapytań. Oczekujemy na testy tej zmiany.

### F2 · 18, 26, 33 oraz F3 · 22

[Prototyp 234f5d1](https://github.com/Lipskus/MailLido/actions/runs/52800970784) przeszedł 282/282 testów. [Backend ca6353a](https://github.com/Lipskus/MailLido/actions/runs/52801950161/job/163441396468) przeszedł 246/246, w tym 7 prób klucza odczytu. Pełne R4 i interfejs zewnętrzny pozostają poza pilotem.

- Odtwarzanie prowadzi do siedmiu prób z osobnymi identyfikatorami, bez dostępu do zapisu decyzji i szkicu operatora w zwykłej kolejce.
- W zwykłym widoku 27 operator może potwierdzić przyjęcie, potwierdzić brak wysyłki, zostawić blokadę albo zakończyć bez ponowienia. Dla próby z wątku Marty możliwe jest jedno symulowane ponowienie po potwierdzeniu braku wysyłki, sprawdzeniu szkicu, adresu, wersji rozmowy i blokad. Nowe próby oczekują na wynik CI.

### F3 · 59 · potwierdzenie sprzeciwu po odpowiedzi

Dodano próby PL i DE z surową odpowiedzią po nadaniu na lokalny odbiornik testowy. Odpowiedź zatrzymuje drugi krok, a uprawniony operator w wydzielonej usłudze może potwierdzić jednoznaczne STOP. Sprawdzamy zgodność nadawcy, skrzynki, zdarzenia i przyjętego listu, utratę prawa, dwukrotne pobranie odpowiedzi, powtórzenie decyzji i ponowny import ze zmianą skrzynki. Zwykła odpowiedź ze słowem „stop” w pytaniu nie tworzy sprzeciwu. Oczekujemy na wynik CI. Zakres to marketing v1 w bazie testowej i usługa v2 bez nowej trasy produkcyjnej.

[Kontrola 7fb48fd](https://github.com/Lipskus/MailLido/actions/runs/52802819281/job/163444447860) zakończyła się przed pytest na formatowaniu warunku potwierdzającego pierwotne przyjęcie listu. Zastosowano układ warunku z Ruff. Próba odpowiedzi STOP nie jest jeszcze zaliczona.

### F2 · 01 i 43 oraz F3 · 59

[Prototyp ca6353a](https://github.com/Lipskus/MailLido/actions/runs/52801950108) zakończył 283 z 284 prób powodzeniem. Adam nie zobaczył wyniku telefonu po powrocie do zadań. Przyczyny tego pojedynczego przekroczenia czasu nie potwierdzono. Usunięto ponowne montowanie niezmienionego formularza i lokalne oznaczanie wyniku jako zakończonego przed potwierdzeniem właściciela. Nowy test przerywa pierwsze przekazanie kodem 503 i sprawdza odzyskanie wyniku po ponowieniu. Bez wydłużania oczekiwania w próbie 01.

[Backend b0d4537](https://github.com/Lipskus/MailLido/actions/runs/52803067725/job/163445270498) przeszedł 250/250 prób. Potwierdzono oba języki po odebraniu STOP, braku uprawnień, zwykłej odpowiedzi, powtórzeniu zdarzenia i ponownym imporcie po sprzeciwie.

### F2 · 18 i 21 · plan kampanii i przyczyny wykluczeń

Lista uwzględnia prowadzącego, wybraną pozycję po filtrowaniu oraz pierwszy termin z kolejki po zmianie stanu kampanii. W kwalifikacji można wybrać konkretną blokadę, aktywnego klienta lub inną kampanię. Powrót do Marty zachowuje wpisany powód. Podgląd wykluczenia nie udostępnia decyzji o wyjątku. Dodano dwie próby przeglądarkowe. Do weryfikacji w CI i na zrzutach. W 9b8051a Foundation zakończono 8/8, backend 250/250 i CRM 10/10.

### F3 · przypisanie adresów v1 do osób w katalogu testowym

Dodano podgląd z wycofaniem transakcji oraz zapis według jawnie wskazanych grup i rewizji adresów. Dane v1 pozostają na miejscu, w tym historia, sprzeciw i blokada wewnętrzna. Dwie osoby o tym samym imieniu pozostają odrębne. Testy obejmują zmianę rewizji, nazwy, języka, archiwizację, powtórzenie adresu i utratę roli. Oczekuje na CI. Bez uruchamiania migracji i wysyłki.

### F3 · 41 · decyzja opiekuna przed pierwszym kontaktem

Katalog testowy wiąże powód z konkretną osobą, adresami, szansą i wersją wiadomości. W tej próbie opiekun musi prowadzić osobę i szansę, mieć prawo do skrzynki oraz być autorem kampanii. Decyzja nie omija blokad. Dodano osiem wariantów ponownej kontroli w kolejce. W 3ff5fcb Ruff zatrzymał testy na zawijaniu dekoratora. Poprawiono formatowanie. Do sprawdzenia w CI. Bez wystawienia trasy produkcyjnej.

### F2 i F3 · wyniki 9b8051a

Zweryfikowano 67 par w rozmiarze wzorca, 134 widoki przy 390 i 1440 px, 9 dodatkowych stanów oraz 59 adresów i par przed odświeżeniem i po nim. Różnice RGB po odświeżeniu wystąpiły w 38 parach. Sprawdzono wejście klawiaturą na 67 tras, odmowę dla roli wykonawcy na 60 oraz po 15 pełnych wierszy na trzech listach przy 1440 × 900. Żaden wynik nie zastępuje odbioru wizualnego.

Udział dużych różnic w ostatnio poprawianych widokach względem PNG wynosił odpowiednio 4 – 16,38%, 13 – 19,76%, 26 – 19,57%, 27 – 17,01%, 30 – 19,39%, 48 – 15,56%, 55 – 20,94%, 56 – 17,45%, 67 – 20,55%. Dla 02 po utworzeniu telefonu, odpowiedzi i przejściu do oczekujących na zespół wynik wyniósł 16,58%.

W F3 przeszło 250 testów backendu i 10 prób interfejsu CRM. Nadal wymagają pracy m.in. wyjątek dla otwartej szansy w API, powiązanie katalogu z CRM, pełne API integracji i rzeczywista kwalifikacja czterech rodzajów kampanii. Bez wdrożenia produkcyjnego.

### F2 · 04 i 67 · szczegóły sprawy

Jasny widok udostępnia wątek, plan, szczegóły, powiązania i przejście do pola notatki. W ciemnym widoku temat i termin poprzedzają opiekuna oraz dane kontaktu. Nowy test sprawdza powrót do szkicu i zmianę osoby. Pomiar powyżej dotyczy poprzedniej wersji.

### F3 · 41 · testowe API decyzji

[Foundation 7272051](https://github.com/Lipskus/MailLido/actions/runs/52804909794) zakończyło 8/8 zadań, w tym 265 testów backendu. Następna zmiana dodaje POST do katalogu testowego, sprawdzenie uprawnień do źródłowego wątku i docelowej skrzynki, wersji szansy, powodu oraz ponownego złożenia decyzji. Próba zapisu nie nadaje listu. Osobny test wymaga braku trasy w produkcji. Wynik dla API po CI.

### F2 · 27 · powiększenie karty i wyniki w Actions

Dla 565092b przeszło [290 testów prototypu](https://github.com/Lipskus/MailLido/actions/runs/52804148921), w tym filtrowanie kampanii i odczyt wykluczeń. W c021dd6 przeszło 267 testów backendu z trasą decyzji opiekuna i sprawdzeniem jej nieobecności w produkcji. Dodano oddzielny test powiększenia Chromium do 200% w profilu tymczasowym oraz zestawienie 67 ekranów i 59 powrotów po testach w CI. Podsumowanie liczbowe nie zawiera treści wiadomości ani zrzutów. Czeka na wynik.

### F2 · 54 · powrót ze stanu skrzynek

W 4653bde przeszło 290/291 prób. Powiązania dublowały odsyłacz do wątku. Usunięto drugi odsyłacz, zachowując ścisły test wyboru. Agenda pokazuje czas ostatniego sukcesu po odłączeniu głównej skrzynki oraz liczbę nierozliczonych prób. Powrót z listy skrzynek lub problemów przywraca fokus wiersza i zaznaczenia. Dodano wariant jasny i ciemny. [Foundation c021dd6](https://github.com/Lipskus/MailLido/actions/runs/52805666122) zakończyło 8/8 zadań, w tym 267/267 testów backendu i 10/10 CRM.

### F2 · 30 · zestawienie zaznaczonych szans

Pola wyboru przy nazwach pozwalają zestawić oferty z kilku stron. Salda EUR i PLN liczone są osobno. Po filtrowaniu widać liczbę wybranych pozycji spoza widoku. Usunięcie z zestawienia nie kasuje szansy. Filtry przy 1440 px używają całej szerokości nad listą. Nowa próba obejmuje zmianę filtra i odświeżenie. Czeka na wynik CI.

### F2 · 09 i 31 · ekran 13

Podgląd scalenia pokazuje firmę, właściwy wątek, telefon po utworzeniu zadania, otwarte szanse i notatki danej osoby. Wartości źródłowe obu stanowisk pozostają dostępne. Zmniejszono odstępy na liście par, by ograniczyć zawijanie. Nowa próba sprawdza powrót z wątku, oddzielne kwoty i brak notatki Marty po wybraniu innej pary. Do sprawdzenia w CI.

### F2 · 27 i 54 · weryfikacja oraz F3 · U4

W b141cc1 przeszło [294/294 prób prototypu](https://github.com/Lipskus/MailLido/actions/runs/52806656669) i [8/8 zadań Foundation](https://github.com/Lipskus/MailLido/actions/runs/52806656706). Chromium przy powiększeniu 2× zmienił szerokość z 1440 do 720 CSS px, wysokość wyniosła 406, dokument miał 720 px szerokości. Działają powrót z diagnostyki i wybór jednego odsyłacza do wątku.

U4 wymaga przyjęcia przekazania własności. Dodano usługę w wydzielonym katalogu i testy na sesjach Django. Na tym etapie mechanizm v1 był jednostronny. Zmianę v1 zweryfikowano później na 205ed19. Zmiana nie włącza produkcyjnego API ani nie przekazuje własności instalacji.

### F2 · 48 i 59 · propozycja zmiany właściciela

W a6cbe3a [295/295 prób prototypu](https://github.com/Lipskus/MailLido/actions/runs/52807099088), w tym zaznaczanie szans w EUR i PLN. W 253e4f7 backend przeszedł 271 testów, w tym cztery próby przekazania własności. W prototypie dodano symulację z osobnym przyjęciem po zmianie profilu, anulowaniem, odmową i zapisem w historii. Potwierdzenie w F2 jest demonstracyjne. Właściwe sesje i kontrola dostępu należą do serwera. Bez zmiany API v1.

### F2 · 26 · ekran 55

W 30264b0 przeszło [299/299 prób prototypu](https://github.com/Lipskus/MailLido/actions/runs/52807475172) i [8/8 zadań Foundation](https://github.com/Lipskus/MailLido/actions/runs/52807475147). Udział dużych różnic w porównaniu z b141cc1 zmniejszył się o 0,51 p.p. na ekranie 13 oraz o 0,42 p.p. na 30. Pozostają widoczne różnice.

W widoku kopii dodano osobną symulację zapisu, odczytu i usunięcia próbki. Wynik dotyczy konkretnego miejsca i katalogu. Zmiana celu nie przenosi potwierdzenia. Częściowy transfer nie zastępuje ostatniego pełnego. Nie zapisano żadnych plików na zdalnym magazynie. Do weryfikacji w CI.

### F2 · 15 i 53 · biblioteka materiałów

Dodano podgląd przykładowej oferty z odróżnieniem wersji 1 i 2, zachowanie wyszukiwania po powrocie i stan pustego wyniku. Kwarantanna nie pokazuje powiązań oferty ani przycisku załączania. Wycofana wersja traci podgląd. Test prototypu nie weryfikuje praw do pobrania pliku z rzeczywistego magazynu. Oczekuje na CI.

### F3 · U4 · odebranie uprawnienia w trakcie eksportu katalogu

W katalogu testowym odczyt strony eksportu blokuje wpis członkostwa do zakończenia pobrania danych. Nieudana walidacja nie tworzy zdarzenia udanego eksportu. W widokach próbowano ustawić private, no-store. Obowiązujący nagłówek po przejściu przez middleware opisano poniżej. Próba w dwóch sesjach sprawdza odebranie praw między pierwszą stroną z 50 osobami i kolejną z jednym wpisem. Nie obejmuje pobierania wcześniej wygenerowanego pliku.

### F3 · 35 · wycofanie dostępu przed pobraniem

W 23c133c test nagłówka wykrył, że middleware całej aplikacji ustawia no-store. Usunięto zbędny zapis w widoku, test sprawdza końcową wartość. W katalogu testowym dodano jednorazowy eksport wybranych osób. Po przygotowaniu w bazie pozostają identyfikatory, rewizje i skrót danych, bez zapisu nazw lub telefonów w pliku. Zmiana praw, rewizji, właściciela, treści lub upływ ważności blokują odczyt. Przyjęty na potrzeby próby termin ważności to godzina. Nie uruchomiono produkcyjnego planisty. Stan testów weryfikuje kolejne CI.

[Prototyp c755c91](https://github.com/Lipskus/MailLido/actions/runs/52808686777) przeszedł 297/297 prób łącznie z przekazaniem własności i jej odrzuceniem. [Foundation](https://github.com/Lipskus/MailLido/actions/runs/52808686713) 8/8.

### F2 · 59 powrotów przy 360 i 1920 px

[W 905a97d](https://github.com/Lipskus/MailLido/actions/runs/52809102939) przeszło 298/298 testów prototypu, w tym test magazynu i ponowienia częściowego transferu. Rozszerzono każdą próbę podstawową o powrót na końcowy ekran przy 360 px, wejście klawiaturą, zrzut i kontrolę szerokości, a następnie przejście na 1920 px bez zmiany adresu i numeru ekranu. Nie oznacza to wykonania całej próby na telefonie. Wynik po CI.

### F2 · 59 · konto, urządzenia i skróty

[Prototyp 1b18355](https://github.com/Lipskus/MailLido/actions/runs/52809503374) przeszedł 299/299 prób, w tym dostęp do odpowiedniej wersji materiału. Ekran 59 otrzymał panel danych, weryfikację dwuetapową, tabelę urządzeń i zestaw akcji. Pokazanie jednorazowego kodu demonstracyjnego zależy od włączenia 2FA. Skróty N i / można wyłączyć, a w polach edycji pozostają nieaktywne. Nowa próba sprawdza też anulowanie i potwierdzenie zakończenia sesji demonstracyjnej oraz zmianę profilu. Prawdziwe sesje sprawdza osobno Django.

### F2 · 03, 05 · lista odbiorców i wyniki weryfikacji

Przeliczono 67 zestawów PNG w rozmiarze makiet i 59 par zrzutów po odświeżeniu dla 1b18355. Liczniki pikseli potwierdzono niezależnie od testu Chromium. Obraz zmienił się w 37 z 59 prób. Zweryfikowano 134 zrzuty przy 390 i 1440 px. Tabela pomiarów zawiera zmiany względem b141cc1. Zmiany po 1b18355 wymagają kolejnego pomiaru.

Dodano nawigację numerami stron, koniec listy po 200 odbiorcach, fokus po skoku i próbę powrotu do wiersza na trzeciej stronie filtra DE. Zachowano po 15 wierszy w pełnej stronie. Do sprawdzenia w CI.

### F2 · 08 · osoby poza zatwierdzonym składem

Segment pokazuje na żywo liczbę osób z adresem i bez adresu, nowe dopasowania oraz osoby z zatwierdzonej listy poza bieżącym filtrem. Porównanie korzysta z identyfikatorów kontaktów. Wariant dodaje osobę wyłącznie z telefonem, zmienia filtr i odświeża stronę przed usunięciem grupy. Zatwierdzony skład ma pozostać bez zmian. Czeka na wynik GitHub Actions.

### F2 · 03 · fokus po utworzeniu organizacji

Rozszerzony test w 64667ef dał 298/299. W 58 próbach podstawowych sprawdzono zmianę rozmiaru po powrocie, w 03 klawiatura zatrzymała się na nawigacji nowej organizacji. Dodano do pustej przestrzeni ten sam skrót „Przejdź do treści”, którego używa główny nagłówek. Wymagania testu 360 px pozostają bez zmian. Czeka na ponowienie.

### F2 · 30 · zmiana pracodawcy

Karta, lista, edytor, podgląd wiadomości, porównanie i agenda korzystają z bieżącej firmy. Nazwa wpisana ręcznie nie prowadzi do karty Portu. Dotychczasowa szansa pozostaje przy Porcie. Test obejmuje ponowny zapis, znaki specjalne, odświeżenie i przejście z listy na kartę. Weryfikacja w CI.

### F3 · U4 · przekazanie własności przez testowe API

Dodano odczyt własnych propozycji, złożenie propozycji, odmowę, wycofanie i przyjęcie. Weryfikacja obejmuje trzy sesje, odrzucenie ponownej decyzji, brak nowych uprawnień skrzynki i niedostępność ścieżek w v1. Oczekuje na CI i porównanie schematu.

### F2 · 15 i 53 · biblioteka i kopie

Dziesięć materiałów demonstracyjnych i oddzielna kwarantanna. Foldery, daty, dostęp, szczegóły i powiązania zależą od rekordu. Szkic i wysłana kopia zachowują numer materiału po zmianie podglądu. Brak plików produkcyjnych. W próbie 08 test rozwija element summary, ponieważ licznik zawiera tę samą frazę.

### F2 · 19 i ekran 30 · prognozy i zamknięcie

Wprowadzono daty i prawdopodobieństwa dla pierwszych dziesięciu przykładowych szans. Po wygranej widoczny jest wynik 100%, po przegranej 0%. Ponowne otwarcie odtwarza poprzednią prognozę, także zapisane zero i usuniętą datę. Test w CI.

### F2 · 30 i 53 · ponowne dołączenie dokumentu

Wersje 1 i 2 oferty Portu oraz angielska kopia wymagają rozpoznanych adresów tej firmy w Do, DW i UDW. Sama domena nie wystarcza. Przykładowy cennik ogólny pozostaje dostępny po zmianie firmy. Sprawdzenie dotyczy danych demonstracyjnych, bez udostępniania plików lub wysyłki. Testy rozróżniają oba rodzaje materiałów.

### Weryfikacja F3 · 1ffe707

[Foundation](https://github.com/Lipskus/MailLido/actions/runs/52813270253) zakończyło 8/8 zadań. Przeszło 287 testów backendu i 10 prób CRM. Schemat OpenAPI i typy TypeScript katalogu v2 po ponownym wygenerowaniu nie wykazały zmian. W tym przebiegu przekazanie własności v1 było jeszcze jednostronne.

[Prototyp 151406f](https://github.com/Lipskus/MailLido/actions/runs/52812476843) zakończył 302 z 303 testów powodzeniem. Próby 03 i 30 przeszły. W 08 dodatkowy licznik powtarzał nazwę rozwijanego elementu. Zawężenie selektora w 1ffe707 czeka na wynik.

### F2 · 27 · szerokości skrajne

Dodano kontrolę wszystkich 67 adresów przy 360 × 800 i 1920 × 1080 niezależnie od ekranów końcowych prób. Na dużym ekranie test mierzy dolną krawędź piętnastego wiersza odbiorców, osób i firm. Dane zapisuje w evidence/f2/viewport-extremes.json. Trwa weryfikacja CI.

### F3 · U4, 22, 35 · dostęp po przekazaniu własności

Trzy dodatkowe próby sprawdzają wcześniej wydany klucz odczytu i przygotowane eksporty obu osób. Po akceptacji poprzednie uprawnienia do tych operacji mają wygasnąć. Odmowa i anulowanie mają pozostawić działające dostępy. Każda próba sprawdza usunięcie listy rekordów z rozliczonego eksportu i odmowę powtórzenia. Czeka na wynik GitHub Actions.

### F2 · pomiar 1ffe707

[Prototyp](https://github.com/Lipskus/MailLido/actions/runs/52813270331) przeszedł 304/304 testy, w tym 08 po zawężeniu selektora. Klawiatura i przejście 360 → 1920 px po odświeżeniu przeszły we wszystkich 59 próbach. Ponownie przeliczono 67 porównań RGBA i 59 par powrotów z artefaktu. Zgodność całych obrazów wynosi 0/67. W 38 z 59 prób po powrocie widać różnice pikseli. Oględziny 03, 08, 15, 59 wykazały m.in. sklejone liczniki folderów i zbyt ciasną tabelę biblioteki. Wyniki nie obejmują późniejszych zmian prognoz i kontroli odbiorców.

### F2 · 15, 55 i 59 · widoki po przeglądzie

Liczby dokumentów i ich parametry mają własne kolumny. Profil pozwala wybrać wygodniejszą wysokość wierszy w poczcie i głównych tabelach, osobno dla Adama i Ewy. Lista sesji rozróżnia przeglądarkę oraz system urządzenia próbnego. Menu przy każdym pliku CRM i EDGE pokazuje jego transfer bez zmiany wybranej pary. Testy obejmują zmianę profilu, powrót i awarię transferu EDGE.

[Foundation 4da55ff](https://github.com/Lipskus/MailLido/actions/runs/52814381141) przeszło 8/8 zadań, w tym 290 testów backendu i 10 CRM. Po akceptacji przekazania własności stary klucz nie odczytał tematu, a oba przygotowane eksporty zostały zablokowane. Odmowa lub anulowanie zachowały dostęp.

### F2 · 56 · region i termin

Dzień wolny pozostawia godziny drugiego regionu bez zmian. Wznowienie poniedziałku usuwa wyjątek. Podgląd korzysta z pierwszego rzeczywiście zaplanowanego odbiorcy. Lokalne sprawdzenie 208 kombinacji limitu, priorytetu, dnia i regionu potwierdziło zachowanie terminów pozostałych osób. Osobny test Chromium porównuje 13 osób PL z obu stron listy. [Poprzedni przebieg f5ae334](https://github.com/Lipskus/MailLido/actions/runs/52813905677) zakończył 314/314 prób prototypu, w tym ponowny wybór materiału po zmianie firmy, DW i UDW.

### F2 · 04 i 67 · wybór widocznych spraw

W nagłówku obu agend można zaznaczyć wszystkie sprawy z widocznego filtra. Stan częściowy wraca po odświeżeniu i przejściu między motywami. Ciemny widok ma odnośniki do zadań, wiadomości i szans, obrys wybranej sprawy oraz przycisk dodania notatki. Test sprawdza zaznaczenie, zaznaczenie częściowe i zachowanie szkicu. Czeka na CI.

### F2 · 12 · blokady i archiwum

Tabela korzysta z decyzji w bieżącym stanie, w tym zgłoszeń przez stary link, archiwizacji, odmów po scaleniu i blokad z CSV. Filtry obejmują adres, osobę, firmę, źródło, zakres i stan. Podgląd nie pokazuje przypadkowej historii innej osoby. Przywrócenie z archiwum pozostawia STOP. Próbę przekazano do CI.

[Prototyp 4da55ff](https://github.com/Lipskus/MailLido/actions/runs/52814381241) przeszedł 309/309 testów. Dodatkowe 134 pomiary szerokości obejmują 67 ekranów przy 360 i 1920 px. Dolne krawędzie 15. wiersza przy 1920 × 1080 wyniosły 945,1 px dla odbiorców, 984,3 px dla kontaktów i 939,5 px dla firm.

### F2 · 09 i 11 · zapis definicji pola

Pełny zapis nie porzuca już zmienionej etykiety. Zakres i nazwa są sprawdzane przed podniesieniem wersji pola. Dodano wyróżnienie wybranego wiersza, ostrzeżenie o użyciach, próbkę liczby oraz anulowanie. Test potwierdza brak częściowej zmiany po błędzie, stały klucz berths i odtworzenie ustawień bez przechowywania próbki. Weryfikacja w CI.

### F3 · 05 i 06 · odnajdywanie osoby

W katalogu próbnym wyszukiwarka i eksport sprawdzają także dodatkowy e-mail oraz nazwy powiązanych firm. Kilka dopasowań nie powiela osoby na liście. Próba obejmuje dwie Anny, wspólną firmę, zmianę roli w trakcie sesji i usunięcie powiązania. Weryfikacja w CI.

### F2 · 16, 31 i ekran 53 · rezygnacja

Dodano wybór PL, DE i EN niezależny od języka panelu. Zmiana języka i anulowanie nie zapisują rezygnacji. Próba dotyczy oddzielnego stanu adresu ogólnego oraz osoby. Poprawiono położenie znaku i wielkość przycisków zgodnie z pomiarem PNG. Tylko prototyp.

[Prototyp 51f1d08](https://github.com/Lipskus/MailLido/actions/runs/52815085502) przeszedł 311/311 testów, w tym dostęp do szczegółów kopii i gęstość profilu. W 323a83f Ruff zatrzymał pracę przed pytest, poprawiono formatowanie zapytania. Weryfikacja nowej wyszukiwarki w toku.

### F2 · 20 i ekran 33 · zmiana miesiąca

Kalendarz zawiera miniaturę miesiąca, oznaczenie dni spotkań, przełączniki dnia, tygodnia i listy. Przejście przez północ 31 stycznia ma otworzyć to samo spotkanie z obu dni. Weryfikacja nowego wariantu w CI.

Dla 51f1d08 przeliczono 67 porównań z makietami i 59 powrotów. Względem 1ffe707 udział dużych różnic spadł na ekranie 59 o 1,92 p.p., na 55 o 0,08 p.p., wzrósł na 15 o 0,02 p.p. i na 30 o 0,44 p.p. [Wersja 84d0a3c](https://github.com/Lipskus/MailLido/actions/runs/52815379968) przeszła 312/312 testów, w tym zachowanie terminów drugiego regionu. W 2b9ddf1 przeszło 291 testów Django z wyszukiwaniem v2 i 10 prób CRM.

### F2 · 28 i ekran 40 · ponowienie webhooka

Zastąpiono stałą tabelę wyników historią wykonanych prób. Widok pokazuje strukturę przykładu, identyfikator zdarzenia, błąd bramy 502, pauzę, ponowienie 200 i odrzucony duplikat. Symulacja działa w przeglądarce bez transmisji sieciowej.

[Prototyp b733f94](https://github.com/Lipskus/MailLido/actions/runs/52815998427) zaliczył 314/314 testów, łącznie z filtrami blokad i archiwum. [Foundation 2b9ddf1](https://github.com/Lipskus/MailLido/actions/runs/52816707531) zakończyło 8/8 zadań z nowym wyszukiwaniem.

### F2 · 22 i ekran 41 · stan kluczy

Wyszukiwanie po właścicielu, nazwie, oznaczeniu i zakresie oraz filtr aktywnych, wygasłych i unieważnionych kluczy. Zmiana daty jest lokalna dla tej symulacji. Próba odczytu rozróżnia odmowę z powodu wygaśnięcia, odwołania i braku zakresu. Test obejmuje trzy klucze, zmianę dnia i odświeżenie. Bez generowania rzeczywistych tokenów.

### F2 · 43, 45 i 46 · skrzynki

Historia dziesięciu ostatnich kontroli osobno dla skrzynek. Nieudana próba nie aktualizuje ostatniego sukcesu. W czasie przerwy w odbiorze próba pobrania historii nie przesuwa licznika. Limity pod folderami, użytkownicy i diagnostyka z prawej. Podgląd zwykłego tekstu pokazuje nadawcę, Reply-To, język i tożsamość. Dodano próbę 23/32. Wynik CI oczekuje. 47a331c przeszedł 315/315.

### F3 · 25 i 59 · zmiana w trakcie kontroli

Po odpowiedzi modułu publicznego jedno zapytanie ponownie sprawdza generację, pauzę, ważność powiązania odbiorcy i lokalny sprzeciw. Pięć prób zmienia stan między przygotowaniem odpowiedzi a jej odczytem. Test dotyczy decyzji o dopuszczeniu. Nie obejmuje czasu po tej decyzji ani nadawania produkcyjnego. Oczekuje na Foundation.

### F2 · 42 i 34 · wariant 58

Kolizja otwiera właściwe spotkanie. Zmiana godziny w CRM pozostawia poprzednią wersję w każdym kalendarzu do osobnego eksportu. Próba obejmuje granicę 13:00, aktualizację tylko Google, odświeżenie i osobną aktualizację Microsoft 365. Symulacja bez zaproszeń. Wersja 2b9ddf1 przeszła 337/337 testów prototypu.

### F2 · 44 i 46 · wybór dostawcy i nadawcy

Przyciski dostawców zmieniają konfigurację obu protokołów. Zmiana dostawcy czyści oba pola haseł testowych i wynik poprzedniej próby. Panel nadawcy pozwala wybrać konto bezpośrednio z listy skrzynek. Wariant 23 czeka na wynik. d7eb362 przeszedł 317/317 prób.

### F2 · 05 i 02 · dane osoby

Oddzielne pola imienia i nazwiska, dodatkowy e-mail i adres na karcie. Wyszukiwanie po dodatkowym adresie i telefonie. Odrzucenie powtórzonego adresu oraz konfliktu z inną osobą. Zmiana podstawowego adresu wstrzymuje kontakt i wymaga ponownej kontroli materiału. Próba 05/06 w CI. Historyczna korespondencja zachowuje pierwotne dane.

### F2 · weryfikacja 7d571e8

[GitHub Actions](https://github.com/Lipskus/MailLido/actions/runs/52817489323) · 318/318 prób. Niezależnie przeliczono 67 porównań RGBA i 59 par przed odświeżeniem i po nim, sprawdzono 134 szerokości zrzutów. Różnice względem makiet pozostają na 67 ekranach. Po odświeżeniu zmienił się obraz w 39 próbach. Późniejszy przebieg [2c9843b](https://github.com/Lipskus/MailLido/actions/runs/52817716376) zakończył się wynikiem 319/319.

### F2 · 51 · kontrola połączenia i zaległych rezygnacji

Trzy kolumny zgodne z podziałem makiety. Po odłączeniu wynik HTTP 200 pozostaje tylko w historii. Ponowny test w czasie przerwy nie potwierdza decyzji. Przywrócenie połączenia zapisuje godzinę potwierdzenia. Wariant 25 powtarza kontrolę po połączeniu i sprawdza licznik po odświeżeniu. Wynik oczekuje.

### F2 · 52 · próby odnowienia dla sześciu domen

Dziennik przechowuje sześć ostatnich prób dla każdej domeny. DNS-01 ma osobny numer testowego TXT. HTTP-01 nie dodaje zdarzeń TXT. Dla własnego certyfikatu bez pliku nie pojawia się potwierdzenie walidacji. Próba 24 obejmuje błąd, zmianę domeny, ponowienie i odświeżenie. To symulacja, bez zmian DNS.

### F2 · korekty F1 dla 05, 51 i 54

Przerwa zatrzymuje kampanię. Ponowne połączenie ani udany test jej nie wznawiają. Wariant 25 sprawdza ręczne wznowienie z kolejki po uzgodnieniu. W diagnostyce widoczne są liczniki zamiast danych osoby i sprzedaży. W edytorze osoby do identyfikacji wystarczy samo imię lub nazwisko. Wcześniejszy przebieg 37800d8 przeszedł 320/320 prób.

### F2 · 46 i 59 · treść pod podpisem

W podglądzie PL, DE i EN wybór jednego z czterech rodzajów nie zmienia zapisanego podpisu. Dla korespondencji bez automatycznego adresu rezygnacji. Dla cold mailingu pełny adres i odpowiedź STOP, dla marketingu i newslettera adres rezygnacji. Wariant sprawdza zmianę rodzaju i powrót do zapisanego podpisu DE. Wersja 7ce79f2 przeszła 321/321 prób.

### F2 · 47 i 50 · selektory i audyt

Każda z trzech domen ma własny selektor i godzinę testu. Podgląd nowej nazwy rekordu informuje o konieczności ponownego testu. Filtry wykonawcy, operacji i wyniku łączą się z wyszukiwaniem. Brak wyniku usuwa poprzednie porównanie. Dodano próby 22 i 24.

### F3 · 05, 06 i 31 · wycofanie przypisań

Próba w testowym katalogu obejmuje dwie firmy tej samej osoby i odrębną osobę o tym samym imieniu należącą do drugiego użytkownika. Porównuje wszystkie pola w dziesięciu tabelach przed podglądem i po wycofaniu właściwego zapisu. Sprawdza też dostęp obu użytkowników w trakcie próby i powtarzalność podglądu. Bez migracji danych użytkowników. Wynik oczekuje.

### F2 · 20 i 26 · pierwsza godzina i filtr partii

Podsumowanie korzysta z godzin wyznaczonych przez plan, także kiedy pierwsze miejsca zajmuje inna kampania. Filtr stanu rozdziela zaplanowane i wstrzymane partie i ich odbiorców. Nowa próba zmienia pierwszeństwo, przechodzi z przeglądu do kolejki i wstrzymuje kampanię. 1705e38 przeszedł 322/322, 187d391 przeszedł 323/323.

### F2 · weryfikacja 187d391

[GitHub Actions](https://github.com/Lipskus/MailLido/actions/runs/52819029339) · 323/323 prób. Niezależnie przeliczono 67 porównań RGBA i 59 par przed odświeżeniem i po nim, sprawdzono 134 szerokości zrzutów. Różnice względem makiet pozostają na 67 ekranach. Ponowne porównanie wizualne 05 i 41–46. Zmiana w 05 zmniejszyła udział dużych różnic, natomiast dodatkowe kontrolki i treść w 41–46 zwiększyły go. Średnio 13,68% wobec 13,59% w poprzednim zestawie. Po odświeżeniu zmienił się obraz w 38 z 59 prób.

### F2 · 41 i 50 · klucz i audyt

Syntetyczny token demo pojawia się przy utworzeniu. Stan karty przechowuje tylko końcówkę, opis i metadane. Odwołanie klucza po wygaśnięciu zachowuje stan sprzed decyzji. Dodano wyszukiwanie opisu oraz datę ostatniego dozwolonego odczytu. Próba 22 czeka na wynik. 9f8c710 i 5d0866b przeszły odpowiednio 324/324 oraz 325/325 testów. Foundation e3b4b3f potwierdziło wycofanie przypisań w katalogu.

### F2 · 47 · cofnięcie delegacji z drugiej karty

Dwa warianty na trzeciej stronie poczty. Po utracie prawa otwarte okno blokuje potwierdzenie. Zapisany wcześniej szkic z materiałem pozostaje dostępny bez wysyłki. Ponowna próba nadania materiału po odświeżeniu sprawdza prawo i sprzeciw. Test dotyczy dwóch kart symulacji.

### F3 · 31 i 42 · rezygnacja ze starego linku a kolejka

Dwa warianty testowe. Zdarzenie z wcześniejszego adresu przychodzi między podglądem i zatwierdzeniem scalenia albo dopiero po zapisie. Rezerwacja na drugi adres istnieje przed scaleniem. Próby wymagają jednej decyzji, zablokowania zlecenia przed nadaniem i braku drugiej próby przy ponowieniu. Wykorzystują atrapę modułu publicznego. Oczekują na wynik.

### F2 · 55 · wspólna kolejność obu tabel

Sortowanie po utworzeniu w dowolnej tabeli zmienia kolejność obu archiwów. Wybrana para pozostaje ta sama. Szczegóły pokazują osobny czas transferu dla CRM i modułu publicznego. Wariant 26 obejmuje przeładowanie i zmianę kierunku sortowania. 8786195 przeszedł 326/326 prób.

### F2 · 03, 20 i 26 · jedna godzina w trzech widokach

Uczestnik bez nadania widzi termin z planu lub informację o braku miejsca. Nie wyświetla zapisanej na stałe środy o 14:30 ani historii dwóch nieistniejących wysyłek. Próba 38 sprawdza pierwszą pozycję przed zmianą pierwszeństwa, po niej i po wstrzymaniu.

### F2 · 27 · powrót z panelu do wiersza

Próba przy 360 i 720 px obejmuje odbiorców, kolejkę, skrzynki, domeny, audyt, TLS i drugą tabelę kopii. Wybór przenosi fokus do szczegółów. Powrót przyciskiem lub Escape wskazuje ten sam wiersz. Wynik oczekuje. W F3 potwierdzono obie kolejności scalenia i odczytu sprzeciwu, Foundation 8/8. Prototyp e3b4b3f przeszedł 328/328.

### F2 · 27 · powiększenie przeglądarki

Rozszerzono próbę natywnego powiększenia Chromium do 200% o wszystkie 67 wejść klawiaturą w ciemnym motywie po ustawieniu niemieckiego formularza zadania. Raport obejmuje szerokość dokumentu i widoczność fokusu. Na wąskim ekranie połączone teksty etykiety i wartości, m.in. dla integracji i skrzynek, otrzymały oddzielne elementy. Wersja 6929396 przeszła 329/329 prób. Nowe pomiary oczekują.

### F2 · 47, 51 i 52 · geometria diagnostyki

Na zrzucie 6929396 stara reguła dwóch kolumn przenosiła edytor TLS pod tabelę. Usunięto tę regułę. Dodano pomiar krawędzi kolumn przy 1440, 1586 i 1920 px oraz widoczności metody i testu certyfikatu. Wynik oczekuje. f3c5955 przeszedł 330/330 prób prototypu.

### F2 · weryfikacja 6929396

[GitHub Actions](https://github.com/Lipskus/MailLido/actions/runs/52820633563) · 329/329 prób. Niezależnie przeliczono 67 porównań RGBA i 59 par przed odświeżeniem i po nim, sprawdzono 134 szerokości zrzutów. Różnice względem makiet pozostają na 67 ekranach. Ponowna ocena obrazów 26, 47, 50, 51 i 52. Na 52 udział dużych różnic spadł mimo złamania układu, dlatego dodano osobną kontrolę pozycji paneli. Liczba zmienionych par po odświeżeniu pozostaje równa 38 z 59.

### F2 · 11 · usterka jednej skrzynki

Dwie karty próbują odpowiedzieć z nieaktywnej skrzynki. Próbne odpowiedzi, przekazanie i nowa wiadomość wymagają aktywnego nadawcy. Zmiana na inną działającą skrzynkę pozwala kontynuować pracę. Wariant obejmuje zachowanie szkicu i kontrolę widoku Wysłane. e25834b przeszedł 332/332 testy.

### F2 · 33 i 34 · odwołanie po zmianie godziny

Plik odwołania zachowuje identyfikator i kolejną wersję. Nie zawiera notatek ani linku do rozmowy. Spóźniona zgoda po odwołaniu nie odtwarza spotkania. Test 52 sprawdza też długi polski tytuł i zawijanie wierszy ICS według liczby bajtów. Symulacja nie wysyła zaproszeń.

### F2 · 29 / próba 19

Filtry opiekuna i waluty działają na całej tablicy i na nagłówkach etapów. Karty pokazują firmę, osobę i znany termin zamknięcia. Próba przechodzi z pojedynczej oferty PLN do listy, wraca przez historię i sprawdza pusty wynik oraz sumę 43 000 EUR po wyczyszczeniu. Czeka na CI.

### F2 · 65 / próba 03

Wersja demonstracyjna pokazuje pięć kroków, nowa organizacja cztery dostępne w jej odrębnym zbiorze. Pasek postępu uwzględnia zapisane dane. Błędy nazwy, kanału kontaktu i powtórzonego adresu przenoszą fokus na pole. Dodano dwie próby z powrotem do pustego formularza i ponowieniem zapisu przy innej wielkości liter.

### F2 / F3 · wyniki 27 i próby 01

[Chromium 1784c3f](https://github.com/Lipskus/MailLido/actions/runs/52822460733) · 336/336, natywne 200% na 67 trasach bez błędów pomiaru. [Foundation d193b91](https://github.com/Lipskus/MailLido/actions/runs/52823111870) · 8/8, backend 299/299, przeglądarka CRM 10/10. Dodano do sprawdzenia powtórzenie importu z tym samym oraz nowym kluczem po dwóch rodzajach blokady.

### F2 · 51 / wyrównanie kolumn

[Pomiar 5d08a5c](https://github.com/Lipskus/MailLido/actions/runs/52822614328) wykazał przesunięcie 4 px na wejściu przy 1440, 1586 i 1920 px. Animacja obejmuje teraz cały ekran diagnostyki. Pomiar czeka na zakończenie wejścia i załadowanie fontów. Próg poniżej 3 px pozostał bez zmian. Wynik wymaga ponownego przebiegu.

### F2 · 57 / próba 26 i F3 · 01

Trzy kolumny rozdzielają przykładową historię wydań, kontrolę zgodności oraz okno serwisowe. Przywrócenie zgodnej pary wersji zachowuje termin i wynik próby wybranych kopii. Brak pełnego odtworzenia nadal blokuje planowanie. Symulacja nie uruchamia aktualizacji. [Backend 23951c3](https://github.com/Lipskus/MailLido/actions/runs/52824278262/job/163517559484) · 301/301, w tym obie próby ponownego importu.

### F2 · 36 / próba 21

Kolejka propozycji, porównanie pól przed decyzją, wykonania i błędy są rozdzielone. Po odrzuceniu podgląd nie przywraca pozycji. Ponowienie tej samej odpowiedzi po zatwierdzeniu nie powinno dodać drugiego zadania. Dwie ścieżki z odświeżeniem czekają na CI. [Foundation 23951c3](https://github.com/Lipskus/MailLido/actions/runs/52824278262) · 8/8, 301/301 backend i 10/10 CRM.

### F3 · U4 / równoczesne żądania

Dwie próby PostgreSQL sprawdzają propozycje przekazania różnym osobom oraz równoczesne wycofanie i przyjęcie. Sprawdzamy końcowe role, dziennik, aktywność trzeciej osoby i brak nadania uprawnień skrzynki. Oczekuje na CI.

### F2 · 13 / próba 09

Bieżące imię, nazwisko i firma trafiają do listy duplikatów. Porównanie i podgląd pokazują również dodatkowy adres e-mail i adres pocztowy. Po scaleniu historia zawiera dane z chwili decyzji. Próba wybiera stanowisko z importu i weryfikuje zachowanie trzech adresów e-mail po odświeżeniu.

### F2 · 56 / próba 26 i F3 · U4

Wstrzymana kolejka ma czytelny status. Oczekujące kroki odtworzenia nie mają znaków ukończenia. Filtr pokazuje osobno 36 brakujących usunięć, 28 rezygnacji i 7 prób bez ustalonego wyniku. Dodano powrót do pełnego dziennika po odświeżeniu. [PostgreSQL eae7d39](https://github.com/Lipskus/MailLido/actions/runs/52825094140/job/163520320077) · 303/303 testy, w tym równoczesne decyzje U4. CRM 10/10.

### F2 · 02, 03 / próba 19

Pięć odcinków na karcie kontaktu odzwierciedla etap oferty, także po przegranej i ponownym otwarciu. Historia i dokumenty korzystają z jednego rozmiaru PDF. Na liście odbiorców panel pokazuje adres i odróżnia wykonane kroki od odpowiedzi i zatrzymania. [Foundation eae7d39](https://github.com/Lipskus/MailLido/actions/runs/52825094140) zakończone 8/8.

### F2 · 01 / próby 05 i 11

Panel kontekstu otwiera kartę osoby i firmy także dla kolejnych wątków. Profil Marty pobiera bieżące dane CRM. Przycisk otwierający foldery ma etykietę odpowiadającą jego działaniu. Dłuższy temat może zająć dwie linie. Próba wraca z obu kart do szkicu Klausa i sprawdza jego oddzielenie od szkicu Marty.

### F2 · weryfikacja 03424ab

[GitHub Actions](https://github.com/Lipskus/MailLido/actions/runs/52824425820) · 342/342 prób. Niezależnie przeliczono 67 porównań RGBA i 59 par przed odświeżeniem i po nim, sprawdzono 134 szerokości zrzutów. Różnice względem makiet pozostają na 67 ekranach. 37 par różni się po odświeżeniu. Weryfikacja 67 tras przy natywnym powiększeniu 200% zakończona bez błędów. Wyrównanie na ekranie 51 i położenie edytora TLS potwierdzone dla trzech szerokości. Na tablicy 29 karty wymagają zagęszczenia. W 65 widoczny jest podwójny tytuł.

### F2 · 01, 29 i 65 / kontrola powrotu 11

Porównanie 03424ab pokazało zmianę przewinięcia w 11, mimo zachowania odpowiedzi. Przywracamy pozycję listy i rozmowy po odświeżeniu tego samego wątku przy tej samej szerokości. Nowy wątek zaczyna się od góry. Usunięto podwójny tytuł pierwszego dnia i zredukowano odstępy kart szans. [1ee4114](https://github.com/Lipskus/MailLido/actions/runs/52824921861) · 345/345 prób wraz z decyzjami i kontrolą wydania.

### F3 · 35 / eksport w katalogu testowym

Dodano osobne żądania zlecenia i jednorazowego pobrania CSV. Próby kontrolują odwołanie praw przed i po przygotowaniu, dostęp innej osoby, powtórzenie i odrzucenie mieszanej listy. Wygenerowanie danych między operacjami wywołuje test. Produkcyjna konfiguracja nie ma tych tras. Oczekuje na sprawdzenie kontraktu i testy GitHub.

### F2 · 67 / próba 52

Lista najbliższych spotkań w ciemnej agendzie korzysta z kalendarza od 21 stycznia 2025, czyli dnia demonstracyjnego. Do trzech terminów z przejściem do edycji. Zmiana daty i odwołanie są widoczne po powrocie. Wartości otwartych szans w EUR i PLN liczone są oddzielnie.

### F2 · 66 / próba 27 i F3 · 35

W mobilnej rozmowie zakładki pokazują wątek, szczegóły i powiązania. Zmiana zakładki nie odtwarza edytora. Esc wraca do przycisku zadania. Test 360 px obejmuje szkic i fokus. [Foundation ec0ac09](https://github.com/Lipskus/MailLido/actions/runs/52826870875) · 8/8, backend 306/306 i CRM 10/10. Przeszły kontrole zgodności kontraktu i próby CSV.

### F2 · 32 / próba 43

Wątki w planie i agendzie korzystają ze wspólnej listy. Wyszukiwanie po temacie, osobie lub firmie można połączyć z wykonawcą i priorytetem. Telefon zlecony na podstawie wątku występuje jako zadanie bez powielenia w tabeli. Dodatkowa próba sprawdza powrót z poczty i ukrycie panelu w roli wykonawcy.

### F2 · 19 i 05 / próba 59

Zapis newslettera zależy od pary adres i lista. Zwykła odpowiedź nie usuwa zapisu. Zmiana głównego adresu wycofuje potwierdzenie podstawy i zatwierdzenie próbki. Wcześniejszy stan demonstracji, który znał wyłącznie listę, nie stanowi dowodu zapisu na konkretny adres. Dodano sprawdzenie A i B dla dwóch adresów, powrót z inną wielkością liter i zero listów po nieaktualnym zatwierdzeniu. [3b86884](https://github.com/Lipskus/MailLido/actions/runs/52826164530) · 349/349 wraz z przejściem z drugiego wątku do profilu.

### F2 · 05 · wybór adresu głównego

Gwiazdka przy dodatkowym adresie zamienia oba pola w szkicu. Anulowanie przywraca poprzedni wybór. Zapis korzysta z kontroli duplikatów i zmiany adresu z próby 59. Próba klawiaturą obejmuje też odświeżenie i wyszukanie poprzedniego adresu.

### F3 · 35 · spójność eksportu

Od zlecenia przez przygotowanie po pobranie serwer porównuje zawartość czterech kolumn, również po zmianie bez podniesienia wersji osoby. Próba PostgreSQL sprawdza dwa równoczesne pobrania z osobnych sesji, jedną odpowiedź CSV i jeden wpis pobrania w dzienniku.

### F2 · 66 · poprawka próby powrotu

[da0c57c](https://github.com/Lipskus/MailLido/actions/runs/52827469778) · 350 prób przeszło, dwie szukały przycisku zadania wewnątrz wątku po przeniesieniu go na górny pasek. Dla 360 i 992 px sprawdzamy fokus po zapisie i po Escape, widoczność przycisku oraz ponowne otwarcie klawiaturą.

### F2 · weryfikacja ec88115

[GitHub Actions](https://github.com/Lipskus/MailLido/actions/runs/52827122956) · 351/351 prób. Niezależnie przeliczono 67 porównań RGBA i 59 par przed odświeżeniem i po nim, sprawdzono 134 szerokości zrzutów. Różnice względem makiet pozostają na 67 ekranach. 38 z 59 par różni się po odświeżeniu. W 11 różnica spadła do 1,51%, z czego 23 673 na 23 680 pikseli leży w obszarze powiadomienia. Zrzuty potwierdzają trzy kolumny aktualizacji i pustą początkowo historię decyzji. [Foundation 4a1c7ff](https://github.com/Lipskus/MailLido/actions/runs/52828558189) · 8/8 zadań, 308/308 testów backendu, 10/10 CRM.

### F2 · 35–36 / próba 21

Reguła telefonu bez numeru zapisuje błąd i pozostawia propozycję do ponowienia. Dziennik zachowuje osobę i firmę z chwili decyzji. Po zatwierdzeniu na ekranie reguły znika możliwość odrzucenia. Test obejmuje korektę danych i ponowne wykonanie po zmianie pracodawcy.

### F2 · 04 i 67 · dane w agendzie

Po zmianie nazwiska i firmy oba motywy wyświetlają aktualną kartę oraz pracodawcę w wierszu sprawy. Ciemny widok ma datę dnia symulacji, liczbę najbliższych spotkań, wiadomości do odpowiedzi i aktywnych szans. Test porównuje panel z wierszem i licznik spotkań z kalendarzem.

### F3 · 59 · korespondencja indywidualna PL i DE

Próby serwerowe z odbiornikiem SMTP wyłącznie na 127.0.0.1 obejmują awarię symulowanej usługi publicznej, dokładną treść zwykłego tekstu z podpisem, brak nagłówków subskrypcji, odebranie uprawnienia skrzynki i blokadę adresu po przygotowaniu. Weryfikacja obejmuje jedną próbę nadania i brak ponowienia. Kod nadawania produkcyjnego pozostaje bez zmian.

### F2 · 26 / próba 38 i F3 · 59

W kolejce można wybrać skrzynkę i wyszukać kampanię lub nadawcę. Skrzynka bez partii nie pokazuje szczegółów innego konta. [Pierwsza kontrola 59](https://github.com/Lipskus/MailLido/actions/runs/52829757923) wykryła brak dwóch zmiennych po wydzieleniu przygotowania odbiornika. Powtórny import CSV ma teraz własne żądanie.

### F2 · 30 / próba 19

Wybór 10, 15 albo 25 wierszy zachowuje otwartą szansę. Pole w nagłówku zaznacza i odznacza bieżącą stronę, pozostawiając wcześniejsze zaznaczenia na innych stronach. Próba kontroluje zmianę wielkości strony, stan częściowego zaznaczenia, powrót po odświeżeniu i sumę PLN.

### F2 · 01 i 03 / F3 · 59

W panelu osoby obok wątku nazwa ma więcej miejsca. Przyczyna zatrzymania kroku jest w jednym akapicie z kampanią. Na liście odbiorców wyróżniono wiersz podglądu niezależnie od zaznaczenia. Pod nazwą odbiorcy umieszczono firmę i adres. [Foundation 9b41250](https://github.com/Lipskus/MailLido/actions/runs/52830025109) · 8/8 zadań, 310/310 backend, 10/10 CRM. Po poprawce przeszły próby korespondencji PL/DE podczas awarii publicznej i ponownego importu.

### F3 · 25 i 59 · sprzeciw z publicznego formularza

[Próba integracyjna](../tests/recipient_e2e.py) używa dwóch skrzynek i jednego adresu. Przed synchronizacją sprawdza blokadę zlecenia powiązanego z użytym linkiem. Po synchronizacji sprawdza oba zlecenia, brak prób SMTP i brak adresów w publicznej bazie. Transport pocztowy zastępuje funkcja zgłaszająca błąd. Drugi link przed synchronizacją pozostaje do sprawdzenia.

[F2 bc6617c](https://github.com/Lipskus/MailLido/actions/runs/52829028254) · 355/355 prób. Powrót do przycisku zadania po zapisie i Escape przeszedł na obu szerokościach 360 i 992 px.

### F3 · 25 i 59 · dwa linki przed synchronizacją

Weryfikacja pojedynczego linku mogła pominąć sprzeciw z innej wiadomości na ten sam adres. Po dodatnim wyniku sprawdzenia linku kolejka porównuje pozycję CRM z końcem publicznego dziennika. Do uzgodnienia wstrzymuje próby marketingowe także dla innych adresów, bez wpisywania im sprzeciwu. Po synchronizacji niezwiązany adres może przejść ponowną kontrolę. Koszt to dodatkowe żądanie statusu przed nadaniem. Uszkodzona odpowiedź lub cofnięcie numeru włącza pauzę. Test integracyjny zaczyna od drugiej skrzynki. Kontrola właściwego linku od razu zapisuje sprzeciw, dlatego kolejne wywołanie dla niego nie może ponownie przejąć zlecenia.

[F2 38466b4](https://github.com/Lipskus/MailLido/actions/runs/52829327723) · 356/356 prób z obsługą braku telefonu.

### F2 · 58 / próba 05

Wyszukiwanie obejmuje firmy bez pracowników, domeny i numery telefonów wpisane bez spacji. Osoba po zmianie pracodawcy pozostaje wyszukiwalna w kontaktach, ale jej numer i adres nie są przypisywane dawnej firmie. Próba otwiera nową firmę z wyników i wraca do zapytania. [50f4ee0](https://github.com/Lipskus/MailLido/actions/runs/52829571566) · 357/357 prób z dwoma motywami agendy.

### F2 · mapa adresów i powiązań

[Mapa 67 ekranów](product-pl/f2.md#mapa-kontroli) zawiera 297 odnośników do pierwszego wystąpienia danej trasy w pliku testowym. Osobno pozostają 48 numerów ekranów sprawdzanych wprost w podstawowych scenariuszach i 19 tras z próbami dodatkowymi. Indeks uwzględnia scenariusze odmowy dostępu. Wyniki przeglądarki i porównania z makietami rozliczamy oddzielnie.

### F3 · 25 i 59 · rozdzielenie awarii w teście

[Integracja mTLS](https://github.com/Lipskus/MailLido/actions/runs/52830970951/job/163540329752) przeszła przy dwóch linkach. W tym samym przebiegu backend miał 313 udanych prób i jeden błąd. Atrapa dla pomiaru kliknięć oczekiwała identyfikatora linku w zapytaniu o stan dziennika. Dodano odpowiedź z pozycją 0 dla pustego dziennika. Pozostawiono kontrolę odmowy nadania przy niedostępnym pomiarze. [F2 9b41250](https://github.com/Lipskus/MailLido/actions/runs/52830025137) · 358/358, w tym filtrowanie kolejki.

### F2 · weryfikacja 6a61a2f

[GitHub Actions](https://github.com/Lipskus/MailLido/actions/runs/52830592297) · 360/360 prób. Niezależnie sprawdzono 67 porównań RGBA, 134 szerokości zrzutów, 59 par po odświeżeniu, 59 zrzutów przy 360 px, powiększenie 200% dla 67 adresów i dziewięć stanów po interakcji. Wszystkie 67 obrazów nadal różni się od makiet. Zmiany po odświeżeniu dotyczą 39 z 59 par. Na zrzucie 390 px adres konta nachodził na poniedziałkową partię. Wprowadzono zawijanie w pierwszej kolumnie i trzy próby szerokości z wyborem piątku. [Foundation 6378268](https://github.com/Lipskus/MailLido/actions/runs/52831792514) · 8/8 zadań, backend 314/314, CRM 10/10. Przeszła niezależna obsługa statusu dziennika i niedostępnego pomiaru kliknięć.

### F2 · 32 i 66 / próby 27 i 43

Dla telefonów rozdzielono Moje, Zlecone przeze mnie i Zespół. Zmiana wykonawcy wyprowadza z nieaktualnego filtra. Widok Ewy nie pokazuje liczników zespołu. Mobilny panel ma osobne odrzucenie edycji bez usuwania zapisanego zadania. Stan ostrzeżenia wynika z wybranego wykonawcy również po powrocie. W nagłówku wątku są firma, dane kontaktu i nazwa szansy obok kwoty. [F2 4d66500](https://github.com/Lipskus/MailLido/actions/runs/52831288294) · 361/361 z wyszukiwaniem domeny i telefonu.

### F2 · weryfikacja f331aff

[GitHub Actions](https://github.com/Lipskus/MailLido/actions/runs/52833124200) · 366/366 prób. Niezależnie sprawdzono 67 porównań RGBA, 134 szerokości zrzutów, 59 par po odświeżeniu, 59 zrzutów przy 360 px, powiększenie 200% dla 67 adresów i dziewięć stanów po interakcji. Wszystkie 67 obrazów nadal różni się od makiet. W 39 parach zmieniły się piksele po odświeżeniu. Sprawdzono na zrzutach nagłówek i formularz ekranu 66, zakładki telefonów 32 i wyniki 58. Przy 390 px w kolejce 26 adresy nie nachodzą już na poniedziałek, lecz przy zawijaniu na końcu zostaje pojedyncza litera. [Foundation f331aff](https://github.com/Lipskus/MailLido/actions/runs/52833124286) · 8/8 zadań, 314/314 backend i 10/10 CRM. Trasy katalogu v2 są nadal dostępne wyłącznie w konfiguracji testowej.

### F2 · 06, 07 i 26 / próby 19, 30, 48

Licznik pracowników i karta Portu korzystają ze wspólnej listy. Zmiana pracodawcy usuwa bieżące dane z tej listy i zachowuje szanse w EUR oraz PLN. Filtr „Z otwartą szansą” uwzględnia zamknięcie i wznowienie. Historia firmy przechowuje rodzaj aktywności, rozmówcę i notatkę. Do wykonawcy trafia tylko kolejny krok z terminem. W tabeli nadawców dopuszczono podział adresu po znaku @.

### F3 · 06, 30 i 31 · zmiany powiązań w katalogu v2

Historia w transakcji zapisuje poprzedni i bieżący zestaw identyfikatorów firm, stanowisk i oznaczeń firmy głównej. Zapis dotyczy zmian, scalania i próbnego przenoszenia danych. Odczyt w warstwie usług respektuje zakres osoby. Bez rekonstrukcji wcześniejszych zdarzeń i bez publikacji nowych tras w CRM. Testy obejmują zmianę pracodawcy, usunięcie powiązania, zamianę głównej firmy, ponowienie, konflikt wersji, obcego użytkownika i wycofanie transakcji.

### F2 · 08 · skład i adres

Tabela pokazuje e-mail i telefon, a podsumowanie porównuje adres tej samej osoby ze stałym składem. Próbka uwzględnia zmianę imienia. Próba obejmuje zmianę filtra, powrót i zmianę wielkości liter. Wynik przeglądarkowy do sprawdzenia.

### F3 · 06 i 22 · odczyt historii w dwóch sesjach

Foundation 1609f16 zakończyło 8/8 zadań, w tym 316 testów backendu i 10 CRM. Dodano do sprawdzenia odczyt historii w izolowanym katalogu, odebranie uprawnienia, wyłączenie konta i zgodność typów z OpenAPI. Bez zmian routingu produkcyjnego.

### F2 · 07 i 50 · zgodność podglądu z wynikiem importu

Dodano wybór kolumn, telefon i przykłady z tej samej próbki. Import respektuje pominiętą firmę, język i kraj oraz wybranego opiekuna. Pominięcie kolumny języka usuwa błąd wiersza 38, co zmienia liczbę kandydatów w kwalifikacji. Korekta nie może zająć adresu innego wiersza lub kontaktu. Próbka nie aktualizuje istniejących kontaktów. Kontrola w CI w toku.

### F2 · 10 · historia sprzeciwu i archiwizacji

Bieżący wpis pokazuje aktualne imię i adres, a zdarzenia zachowują dane z chwili decyzji. Próba obejmuje archiwizację, przywrócenie, zmianę danych i przejście na adres ogólny bez historii osoby. Historia dotyczy sesji prototypu.

### F3 · 1b6a83d · weryfikacja uprawnień

[Foundation](https://github.com/Lipskus/MailLido/actions/runs/52836573552) · 8/8 zadań, 317/317 backendu i 10/10 CRM. Próba odczytu historii obejmuje zmianę roli i utratę dostępu w izolowanym API v2.

### F2 · weryfikacja 1609f16

[GitHub Actions](https://github.com/Lipskus/MailLido/actions/runs/52835735504) · 369/369 prób. Niezależnie sprawdzono 67 porównań RGBA, 134 szerokości zrzutów, 59 par po odświeżeniu, 59 zrzutów przy 360 px, powiększenie 200% dla 67 adresów i dziewięć stanów po interakcji. Wszystkie 67 obrazów nadal różni się od makiet. 37 z 59 par ma różnice po przeładowaniu. Próby 06 i 07 potwierdzają rozdzielenie pracowników i starych szans po zmianie firmy. Mapa adresów w f2.md uwzględnia również nowe próby oczekujące na CI.

### F2 · 13 i powroty 01–59

W koszu podgląd pojedynczego listu nie pokazuje późniejszych odpowiedzi. Osobno sprawdzamy przywrócenie listu i rozmowy. W 1609f16 na zrzutach prób 10 i 31 widać podświetlony wiersz oraz komunikat, w 20 i 52 podświetlenie kalendarza. Aby odróżnić zmianę treści od zmiany obrazu, CI dodatkowo porównuje tekst, widoczne pola, akcje i otwarcie paneli przed przeładowaniem i po nim. W raporcie pozostają nazwy kategorii różnic, bez wartości pól. Wyniki w toku.

### F3 · 41 i 42 · ważność rezerwacji

Dodano do weryfikacji siedem wariantów po rezerwacji bez wyjątku dla szansy sprzedaży. Ponowne przyznanie skrzynki nowym wpisem, zmiana wersji dostępu, konfiguracji skrzynki, wiadomości, adresów lub osoby i brak danych historycznych wymagają ponownej oceny. F2 [36cf556](https://github.com/Lipskus/MailLido/actions/runs/52836324386) · 370/370 prób, w tym 08 po zmianie adresu.

### F2 · poczta 01 i kontrola 59 powrotów

Dodano wybór skrzynki, niezależne szkice i przejście do następnego wątku w wybranej skrzynce. Dwanaście przykładowych rozmów rozdzielono po sześć pomiędzy dwa konta testowe. Okno odpowiedzi pokazuje nadawcę i adresata. W 8be89d4 i 1277c20 kompilacja kontroli powrotów zgłosiła TS2339. Dodano sprawdzenie elementu HTML przed odczytem tekstu. Powtórzenie w CI.

### F2 · 01 i F3 · 04 · powtórzenie prób

[Foundation 1277c20](https://github.com/Lipskus/MailLido/actions/runs/52838031526) zakończyło 8/8 zadań, w tym 324 testy backendu i 10 CRM. Kolejny przebieg f4f41b1 wykazał, że test ponownego użycia MFA generował drugi kod według bieżącej godziny. Test używa teraz dokładnie zaakceptowanego kodu. Kod logowania bez zmian.

W [47e0348](https://github.com/Lipskus/MailLido/actions/runs/52837187887) po przeładowaniu zabrakło kontroli wysłanego cennika. Wykryto ścieżkę kasującą stan profilu również przy przerwanym pobieraniu. Dodano próbę przerwy 503, zachowania szkicu właściciela, powrotu po przeładowaniu i zakończenia sesji obu profili. Przy braku potwierdzenia profil delegowany nadal traci dostęp. Powiązanie awarii z nieudanym przebiegiem wymaga dalszej kontroli.

### F2 · 19 i 59 · język próbki

Próbki z ekranu 19 dla EN, TR, RU, LT, LV, IT i FR używały polskiej treści. Teraz dziewięć języków ma własne teksty i stopki, a wersja HTML korzysta z tych samych etykiet. W próbie sprawdzamy 18 wiadomości EML w lokalnym odbiorniku. Treść próbna nie uzupełnia brakujących tłumaczeń kroków kampanii. Nowy szkic nie dziedziczy zatwierdzenia poprzedniej próby.

### F2 · weryfikacja e2557f4

[GitHub Actions](https://github.com/Lipskus/MailLido/actions/runs/52836913369) · 372/372 prób. Niezależnie sprawdzono 67 porównań RGBA, 134 szerokości zrzutów, 59 par po odświeżeniu, 59 zrzutów przy 360 px, powiększenie 200% dla 67 adresów i dziewięć stanów po interakcji. Wszystkie 67 obrazów nadal różni się od makiet. Sprawdzono próbkę 09 i stan początkowy 10 oraz nowe warianty wyboru kolumn, adresów i opiekuna. Późniejsze zmiany mają oddzielne przebiegi CI.

### F2 · 25 i 34 · próby osobnej partii

Lista gotowości pokazuje odbiór, połączenie publiczne, uprawnienia, tłumaczenia i wynik próby. Cztery lokalne EML obejmują dwa adresy nadawców oraz PL i DE. Ponowienie próby wymaga ponownego zatwierdzenia. Po zmianie podpisu sprawdzamy unieważnienie wcześniejszej próby oraz treść nowej.

### F3 · 04 · wynik powtórzenia

[3502bcb](https://github.com/Lipskus/MailLido/actions/runs/52838799899) · 8/8 zadań, 324/324 backendu i 10/10 CRM. Próba ponownego użycia dokładnie tego samego kodu MFA przeszła.

### F2 · 15 i ekran 28 · kolekcje szablonów

Dziesięć przykładowych szablonów w trzech kolekcjach. Osobne szkice, ulubione, przywracanie zapisanej treści i wersje. Zmiana filtra czyści poprzednie porównanie. Pusta lista ulubionych nie wyświetla treści odfiltrowanego szablonu. Testuje to nowa próba przeglądarkowa.

### F2 · 52 · adres zaproszenia i wersja odwołania

Po zmianie adresu w kontaktach zaproszenie wymaga sprawdzenia i nowej wersji. Akceptacja dotyczy konkretnego terminu. Jeśli organizator zmieni godzinę lub tytuł bez ponownego zaproszenia, odwołanie ICS dotyczy ostatniego zaproszonego terminu. Test obejmuje również odświeżenie i brak nieudostępnionego tytułu w odwołaniu.

### F2 · 04 i 21 · stan po powrocie i kontrola reguły

W f4f41b1 tekst zmienił się po odświeżeniu tylko w próbie 04. Po powrocie zniknął komunikat o wykorzystaniu kodu. Pozostawiono informację przy polu bez odtwarzania kodu. Dodano porównanie wyniku symulacji i wykonania reguły dla kontaktu w archiwum. Liczba powiązanych telefonów zależy od tożsamości zadania.

### F2 · weryfikacja 3502bcb

[GitHub Actions](https://github.com/Lipskus/MailLido/actions/runs/52838799873) · 376/376 prób. Niezależnie sprawdzono 67 porównań RGBA, 134 szerokości zrzutów, 59 par po odświeżeniu, 59 zrzutów przy 360 px, powiększenie 200% dla 67 adresów i dziewięć stanów po interakcji. Wszystkie 67 obrazów nadal różni się od makiet. W 58/59 parach zgodny był też tekst, pola, akcje i stan paneli. W 04 po odświeżeniu znikała treść komunikatu przy pustym polu. Próba ponownego użycia kodu była nadal odrzucana. Weryfikacja poprawki z 0da5d43 trwa.

### F2 · 37 i 40 · raport według konta nadawczego

Zakres raportu i skrzynka są stosowane przed obliczeniem wykresu, mianownika i listy rozmów. W próbce 12 wątków korzysta z dwóch kont, pozostałe pozycje Portów są przypisane do hello. Brak wiadomości nie oznacza zerowej skuteczności. Wariant obejmuje zawężenie do 20 udziałów i powrót do 5/80. [b9cd5f4](https://github.com/Lipskus/MailLido/actions/runs/52839017393) zakończył 377/377 prób, w tym 18 oryginałów w dziewięciu językach.

### F3 · dostęp do raportu i pobrania CSV

Dodano ponowną kontrolę uprawnień po zebraniu danych i cztery próby dwóch sesji dla raportu v1. JSON i CSV mają zakaz buforowania. Foundation 3113f84 potwierdziło wszystkie cztery warianty. Definicje wskaźników pozostają bez zmian.

### F2 · 39 · składowe kwot

Kwoty w lejku i podsumowaniu walut otwierają listę szans. Dodano próbę dla negocjacji, wygranych, pustego wyniku i otwartych pozycji w EUR oraz PLN po odświeżeniu. Wynik weryfikuje CI.

### F2 · 38 · obciążenie i korespondencja

Filtr konta obejmuje telefony i kolejkę odpowiedzi. Każdy odnośnik prowadzi do właściwej skrzynki i wątku. Dodano porównanie sumy z CSV za siedem dni i zmianę konta po archiwizacji. Weryfikacja w CI.

### F2 · 40–41 · cofnięcie prawa między próbami

Domyślnie webhook zawiera wyłącznie próbne dane szansy. Po włączeniu kontaktu testowego i błędzie 502 cofnięcie odczytu klucza CRM zamyka podgląd i blokuje ponowienie. Test lokalnej symulacji w CI.

### F2 · weryfikacja 0da5d43

[GitHub Actions](https://github.com/Lipskus/MailLido/actions/runs/52840372871) · 381/381 prób. Niezależnie sprawdzono 67 porównań RGBA, 134 szerokości zrzutów, 59 par po odświeżeniu, 59 zrzutów przy 360 px, powiększenie 200% dla 67 adresów i dziewięć stanów po interakcji. Wszystkie 67 obrazów nadal różni się od makiet. W 59/59 przypadków są zgodne tekst, widoczne pola, akcje i otwarcie paneli. W 39/59 parach pozostają różnice pikseli po odświeżeniu.

### F2 · 42 · kolizje i zmiana kalendarza docelowego

Widać oba przedziały i liczbę wspólnych minut. Po zmianie celu eksportu każdy dostawca zachowuje ostatni cel i wymaga osobnego odświeżenia. Dodano próbę częściowego nakładania i zmiany celu. Wyniki w CI.

### F2 · 43–45 · naprawa odbioru

Z listy kont i limitów można wrócić do ustawień nieaktywnej skrzynki. Przywracane są wyłącznie pola konfiguracji z wyłączeniem obu haseł. Aktywacja wymaga ponownego testu. Błędy odbioru i nieaktywne konto dostały oddzielne oznaczenia. Próbę naprawy sprawdza CI.

### F2 · 14, 20, 25 i 46 · podpis przed stopką

Dla dziewięciu języków można wybrać podpis przypisany do skrzynki. Próbki obu partii podstawiają aktualny podpis przed rezygnacją i Reply-To z profilu. Dodano sprawdzenie dekodowanych EML przed zmianą i po niej, języków oraz izolacji skrzynek. Trwa weryfikacja.

### F3 · 22 · aktualny stan konta i termin ważności

Dodano trzy próby odcięcia dostępu przy wyłączeniu konta i w chwili wygaśnięcia klucza. Foundation 694146d potwierdziło te próby. Zakres v2 pozostaje testowy.

### F2 · 47 · powtórzenie kontroli DKIM

Brak rekordu i pominięcie kontroli mają osobne ostrzeżenia. Selektor demo w zespol.example pozwala sprawdzić udaną naprawę, powrót po odświeżeniu i brak rekordu dla tej samej nazwy w drugiej domenie. To lokalny scenariusz, bez zapytań DNS. Czeka na wynik CI.

### F2 · 48 i 50 · zaproszenia i dziennik

Zmiana wybranej skrzynki po utworzeniu zaproszenia wymaga ponownego zapisu. Dziennik rozróżnia zapis, symulację wysłania i wycofanie. Zaproszenie nie zwiększa liczby użytkowników. Dodano próbę zmiany skrzynki i przeglądu historii po odświeżeniu. W F3 backend 694146d3 przeszedł 331/331 testów.

### F2 · 38 · kontrola po dodaniu udziałów

[Próba d4b1836](https://github.com/Lipskus/MailLido/actions/runs/52841981893) zakończyła się błędem 1 z 384. Porównanie wskazywało ostatnią komórkę wiersza, która zawiera teraz 45,6% zamiast 98 wiadomości. Test sprawdza nagłówki, cztery liczby i ich udziały z dziennych rekordów CSV oraz sumę końcową. Czeka na ponowienie.

### F2 · 49–50 i próba 35 · cofnięcie delegacji

Dziennik zapisuje wykonawcę i dokładny stan eksportu sprzed cofnięcia. Odnośnik powstaje wyłącznie dla zablokowanego pliku. Dodano powrót z audytu do eksportu w wariancie przed przygotowaniem i po nim. Trwa weryfikacja w przeglądarce.

### F2 · 51 i 53 · dwie niezależne decyzje

Rezygnacja adresu firmy w czasie przerwy wchodzi do licznika razem z decyzją osoby. Przywrócenie połączenia potwierdza każdą dokładnie raz w symulacji. Kampania czeka na osobne wznowienie. Test odświeża stronę i dwukrotnie łączy synchronizację. Wynik w CI.

### F2 · 54 → 27 · restart procesu zadań

Diagnostyka odróżnia opóźnienie i błąd odbioru od poprawnego stanu. Dodano anulowanie i potwierdzanie symulowanego restartu. Próba wraca do tej samej nierozliczonej wiadomości i sprawdza dowód oraz brak kolejnego nadania. Czeka na CI.

### F3 · próba 18 · przerwanie po przyjęciu przez SMTP

Dodano próbę transakcyjną po potwierdzeniu przez lokalny odbiornik, przed zapisem wyniku w CRM. Dwa wywołania procedury odzyskiwania po upływie limitu i ponowne zlecenie dostarczenia mają pozostawić jedną próbę o nieznanym wyniku. Próba przeszła w Foundation e9adefa.

### F2 · 55–57 · kontrola pary przed planowaniem

Dla nowych kopii DEMO dodano porównanie próbnych usunięć i wyników wysyłek po transferze obu plików. Ponowna kontrola unieważnia stary wynik miejsca. Przy zgodnej parze można zapisać lokalny plan, bez wykonania ani zmiany stanu kolejki. Rozbieżności lub zła wersja blokują plan. Przykładowy dysk ma 100 GB, próg 12 GB. To dane prototypu. Wynik w CI.

### F2 · 42, 52, 58 i 59 · stany dostępu i powiadomienia

W powiadomieniach rozdzielono wszystkie i niezakończone prace. Cofnięcie delegacji blokuje także ponowienie eksportu. Wygasający certyfikat, cofnięty dostęp do kalendarza i wyłączone 2FA mają osobne oznaczenia. Dodano dwie próby. W F3 na e9adefa przeszły 332 testy backendu, w tym odzyskanie po przyjęciu przez lokalny SMTP.

### F2 · 60–64 · formularze instalacji i dostępu

Poprawiono odstępy, nagłówki i opcje instalacji, wygląd pól kodu i dane zaproszenia. Błędne pole na ekranach 61 i 63 ma teraz własny komunikat i fokus. Test obejmuje niemieckie logowanie i neutralną odpowiedź resetu. Weryfikacja w CI.

### F2 · 65–67 · dane kontaktu i przydział

Poprawiono nagłówek pierwszego kontaktu i podpis pola telefonu. Tytuł zadania uwzględnia zmianę imienia. Formularz rozpoznaje wcześniej udostępniony wątek, a szczegóły pokazują wykonawcę, termin i notatkę. Dodano porównanie obu agend po zapisie na telefonie. Test w CI. Po poprawce raportu d121213 przeszło 390/390 prób.

### F2 · weryfikacja d121213

[GitHub Actions](https://github.com/Lipskus/MailLido/actions/runs/52843560462) · 390/390 prób. Niezależnie sprawdzono 67 porównań RGBA, 134 szerokości zrzutów, 59 par po odświeżeniu, 59 zrzutów przy 360 px, powiększenie 200% dla 67 adresów i dziewięć stanów po interakcji. Wszystkie 67 obrazów nadal różni się od makiet. Wszystkie 59 prób zachowało sprawdzane właściwości interfejsu. W 38 z 59 par zmieniły się piksele. Test raportu operacyjnego potwierdził cztery liczby i ich udziały na podstawie dziennych rekordów CSV.

### F2 · nawigacja 39, 55, 65 i archiwum kopii

Porównanie nagłówków 67 wzorców wskazało trzy z ikonami działów. Piktogramy pozostawiają nazwę dostępną dla czytnika. Próba sprawdza widoczność linku, liczbę ikon i szerokość paska przy 1301 px. Na 55 powiększono wiersze kopii i podsumowanie, rozdzielono ustawienia. Poprawny plik nadal nie oznacza udanej próby odtworzenia. Wynik wizualny do ponownego pomiaru.

### F2 · 13 · zmiana źródła podczas scalania

Przywrócono ścieżkę nad tytułem, oznaczenie wybranego stanowiska w tabeli i jasne tło listy. Zmiana stanowiska po potwierdzeniu wymaga ponownego potwierdzenia. Próba 09 sprawdza powrót z zachowanym wyborem i bez zgody na scalenie.

### F3 · U4 · przerwanie zapisu do dziennika

Nowa próba wymusza błąd dziennika po zmianie propozycji przekazania. Sprawdza trzy decyzje, stan propozycji, obie role, wersje zabezpieczeń, sesje trzech osób i pojedynczy wpis po ponowieniu. Dotyczy wyłącznie testowego katalogu v2.

### F2 · 04/27 · walidacja odzyskiwania hasła

[Przebieg 07661d8](https://github.com/Lipskus/MailLido/actions/runs/52845134570) zakończył się wynikiem 395/396. Starsza próba szukała komunikatu w globalnym statusie. Sprawdza teraz pełną treść alertu obok adresu, fokus i przypisanie opisu do pola. Kolejne kroki nadal sprawdzają odpowiedź bez ujawniania istnienia konta oraz odrzucenie różnych haseł.

### F2 · weryfikacja 4b3b064

[GitHub Actions](https://github.com/Lipskus/MailLido/actions/runs/52844819080) · 395/395 prób. Niezależnie sprawdzono 67 porównań RGBA, 134 szerokości zrzutów, 59 par po odświeżeniu, 59 zrzutów przy 360 px, powiększenie 200% dla 67 adresów i dziewięć stanów po interakcji. Wszystkie 67 obrazów nadal różni się od makiet. We wszystkich 59 próbach zachowano sprawdzane właściwości interfejsu. W 37 parach zmieniły się piksele. Pomiary dotyczą stanu sprzed poprawek 60–67, nagłówków i scalania.

### F2 · 29–30 · filtrowanie i sortowanie sprzedaży

W jednym rzędzie mieszczą się podpisy i filtry na dużym ekranie. Nazwa i termin zamknięcia sterują kolejnością, puste terminy są na końcu. Strona listy wynika z pozycji wybranej szansy po sortowaniu, również po wejściu z tablicy. Test 19 sprawdza obydwa kierunki, zaznaczenie do porównania, odświeżenie i wejście z tablicy.

### F3 · U4 · kontrola statyczna

[Foundation 3c44e46](https://github.com/Lipskus/MailLido/actions/runs/52846519320) wykryło brak parametru `action` w sygnaturze nowego testu. Uzupełniono argument dla trzech decyzji. Oczekuje na pełne uruchomienie.

### F2 · 04 i 67 · terminy telefonu

Naprawiono kwalifikowanie piątkowego telefonu do wtorkowych zadań. Oba widoki rozróżniają daty przyszłe, dzisiejsze, zaległe i do ustalenia. Ciemna karta ma osobne wiersze terminu oraz statusu, obie karty mają ikony danych kontaktowych. Próba 27 obejmuje cztery daty w dwóch motywach, w tym 31 lutego. W próbie prywatności notatki wybrano grupę z piątkową propozycją.

### F2 · wspólna belka zgodna z korektą F1

Weryfikacja reguły „Jedna belka jak w 01–03” rozstrzyga rozbieżność z ikonami działów na grafikach 39, 55 i 65. Wycofano wyjątek dla tych trzech grafik. Próba porównuje dziewięć linków, ich teksty, cele, znak i ikony ze wzorcem 01 oraz sprawdza szerokość 1301 px. Zmiany w archiwum kopii pozostają.

### F2 · 26 · plan tygodnia i wstrzymane partie

Ścieżka powrotu do kampanii jest pod tytułem, a plan tygodnia ma podsumowanie wszystkich odbiorców niezależne od filtrów tabeli. Dla wstrzymanej partii pokazujemy powód również w szczegółach. Strona odbiorców mieści się w aktualnym zakresie po zmianie liczby wyników. Próba 38 sumuje dni przed pauzą, po odświeżeniu i po wznowieniu. W Foundation 2498497 przeszło 335 testów backendu.

### F3 · 35 · wygaśnięcie podczas przygotowywania pliku

W [Foundation 2498497](https://github.com/Lipskus/MailLido/actions/runs/52846870333) zakończono 8/8 zadań, w tym 335 testów backendu i 10 CRM. Potwierdzono ponowienie decyzji U4 po błędzie zapisu audytu. W następnym kroku dodano ponowne sprawdzenie terminu po zebraniu rekordów oraz po utworzeniu bajtów CSV, przed zapisaniem pobrania. Dwie nowe próby wymuszają wygaśnięcie dokładnie w tych momentach. Dotyczy testowego v2.

### F2 · 56–57 · kontrola czasu aktualizacji

Nagłówki ustawień i trzy kolumny aktualizacji odpowiadają podziałowi wzorców. Kontrola okna używa strefy Europe/Warsaw i tej samej funkcji co plan odbiorcy. Godzina nieistniejąca oraz dwuznaczna wymagają korekty przed zapisem. W teście 26 termin pozostaje po odświeżeniu, a korekta czasu nie zastępuje udanej próby kopii. Sprawdzono lokalnie obie zmiany czasu w 2032 r.

### F2 · 66 · data i godzina telefonu

Przy rozpoznanym terminie formularz mobilny udostępnia dwa osobne pola daty i czasu. Nietypowy zapis zachowuje pole tekstowe. Próba 27 obejmuje niemieckie etykiety, pustą godzinę, korektę, powrót fokusu i odczyt nowego terminu po przeładowaniu na 360 px.

### F3 · 04 · drugie urządzenie, kod odzyskiwania i szkic

Dodano wariant próby Chromium z włączeniem 2FA przez API, kodami odzyskiwania w formularzu i odwołaniem sesji. Trzeci kontekst sprawdza ponowne użycie zużytego kodu. W tym wariancie wyłączono utrwalanie śladów i zrzutów formularzy. Oczekuje na CI. Poprzedni przebieg e6dcb74 potwierdził 337 prób backendu, w tym wygaśnięcie eksportu podczas przygotowania.

Poprawiona próba walidacji odzyskania hasła w F2 przeszła wraz z całym zestawem [399/399](https://github.com/Lipskus/MailLido/actions/runs/52846588234) na d0ba4bc.

### F2 · 13 i 55 · po pomiarze pozycji wierszy

Na 13 zmniejszono odstęp przed porównaniem. Na 55 zgrupowano próbę magazynu z wynikiem i ustawiono obok siebie zapis oraz wykonanie. Dla częstotliwości tygodniowej można ustawić dzień. Próba 26 sprawdza jego powrót po odświeżeniu i odmowę wykonania kopii po niezapisanej zmianie.

### F2 · weryfikacja 2498497

[GitHub Actions](https://github.com/Lipskus/MailLido/actions/runs/52846870400) · 400/400 prób. Niezależnie sprawdzono 67 porównań RGBA, 134 szerokości zrzutów, 59 par po odświeżeniu, 59 zrzutów przy 360 px, powiększenie 200% dla 67 adresów i dziewięć stanów po interakcji. Wszystkie 67 obrazów nadal różni się od makiet. 59/59 bez zmian tekstu, widocznych pól, paneli i akcji. Różnice pikseli po odświeżeniu wystąpiły w 38 parach. Zestaw obejmuje sortowanie 30 i walidację 63, poprzedza ujednolicenie belki oraz ponowne dopracowanie 13 i 55.

### F3 · 04 · konfiguracja Playwright

[Próba d0db4c3](https://github.com/Lipskus/MailLido/actions/runs/52848425919) zatrzymała się przed uruchomieniem testów CRM. Ustawienia prywatności dotyczą procesu przeglądarki, dlatego przeniesiono je na poziom pliku obejmującego oba warianty powrotu do szkicu.

### F3 · 22 · otwarty podgląd bez zmiany karty

W CRM v1 przy widocznym podglądzie sprawdzamy historię i powiązane zadania co 15 sekund. Odpowiedź dotycząca poprzedniej karty osoby jest pomijana. Jeśli wątek zniknął z dostępnej historii, zamykamy podgląd. Niepowodzenie samego sprawdzenia kończy lokalny widok sesji. Nowa próba Chromium odbiera dostęp bez zmiany fokusu i sprawdza zachowanie wpisanego tytułu niezależnego telefonu. To kontrola widoczności. Serwer sprawdza uprawnienia przy żądaniach.

### F2 · 05, 06, 14 i 21 · firma i dane osoby

Firma ma osobny wybór opiekuna przy telefonie. Usunięto język EN z kodów krajów. Przy zapisie sprawdzamy też konflikt z adresem osoby lub innej firmy. Wyszukiwarka listy uwzględnia ogólny e-mail i telefon zapisanej firmy. Podgląd adresata i kwalifikacja używają aktualnego imienia z karty. Próba 06 sprawdza dwie odmowy i ponowną edycję po odświeżeniu.

### F3 · oddzielne środowiska testów powrotu do szkicu

[Foundation 2848057](https://github.com/Lipskus/MailLido/actions/runs/52848778951) pokazało limit logowań przed wejściem do wariantu 2FA. Uruchomienia CRM i obu wariantów pliku zz-recovery mają oddzielne procesy Django oraz bazy na runnerach CI, z rozłącznymi raportami. Bez zmiany limitów aplikacji.

### F2 · 19 i S1 · suma kolumny oraz zmiana opiekuna

Kwota na tablicy otwiera odpowiadające jej sprawy z uwzględnieniem etapu, waluty i filtra opiekuna. Można wejść do wybranej szansy na liście. Przed przypisaniem wielu spraw widoczna jest pełna lista, także zaznaczenia z innych stron. Zmiana zapisuje opiekuna w dzienniku i nie zmienia etapu ani przypisania telefonu. Próba kontroluje pięć składników 43 000 EUR i osobno jedną sprawę w PLN.

### F2 · 19 i 49 · wygrana z nieznaną wartością

Zamknięcie z listy albo karty wymaga potwierdzenia daty i wartości lub jawnego oznaczenia braku kwoty. W zestawieniu sumujemy znane wartości w groszach lub centach i liczymy osobno brakujące. Ponowne otwarcie przywraca wycenę oferty. Próba 49 obejmuje pustą kwotę, nieznany wynik finansowy, ponowne otwarcie i przychód z częścią ułamkową.

### F2 · weryfikacja 12be83c

[GitHub Actions](https://github.com/Lipskus/MailLido/actions/runs/52848063773) · 404/404 prób. Niezależnie sprawdzono 67 porównań RGBA, 134 szerokości zrzutów, 59 par po odświeżeniu, 59 zrzutów przy 360 px, powiększenie 200% dla 67 adresów i dziewięć stanów po interakcji. Wszystkie 67 obrazów nadal różni się od makiet. 59/59 bez zmian tekstu, widocznych pól, paneli i akcji. Różnice pikseli po odświeżeniu wystąpiły w 39 parach. W Foundation 21ae290 przeszło 9/9 zadań po rozdzieleniu środowisk. Potwierdzono trzeci kontekst dla powtórnego użycia kodu i odebranie wątku przy otwartym formularzu.

### F2 · 66 · czytelność terminu

Po porównaniu 992 × 1586 poprawiono łamanie etykiety godziny i dodano identyfikację rozmówcy oraz firmy na arkuszu zadania. Nowa próba mierzy liczbę wierszy podpisu i prawą krawędź przy 360, 640, 720 oraz 992 px.

### F2 · pomiar przycięć i łamania tekstu

Do 67 ekranów przy 360, 390, 1440 i 1920 px dodano pomiary widocznych nagłówków, etykiet, odnośników, podsumowań i przycisków. Pliki controls-standard.json i controls-extremes.json wskazują pozycję, szerokość nadmiaru, podzielone wyrazy oraz trafienie w inną kontrolkę. Rejestrujemy geometrię bez treści pól. To lista do oględzin, nie automatyczna akceptacja wizualna.

### F3 · 22 · chwilowy brak odpowiedzi historii

Przy błędzie sieci, 429 lub 5xx podczas kontroli podglądu CRM ukrywa dane i zachowuje szkic telefonu w pamięci karty. Powrót wymaga sprawdzenia sesji, historii i dostępu do zadań. Próba w Chromium obejmuje dwie odpowiedzi 503, odzyskanie pola i późniejsze odebranie skrzynki. Wynik weryfikacji pozostaje otwarty.

### F2 · 04 i 67 · wybór osoby w zespole

Próba 27 obejmuje wybór osoby z bocznego panelu lub listy, licznik otwartych zadań, anulowanie zmiany z zaznaczeniem i przejście między motywami po odświeżeniu. Zakres osoby jest wspólny dla obu agend. Czekamy na pomiar i testy.

### F3 · U4 · wyłączenie konta i powrót

Wyłączenie członkostwa usuwa dodatkowe nadanie eksportu. Nieaktywnej osobie nie można go nadać. Zwykła reaktywacja nie przywraca nadania. Prawa wynikające z roli pozostają osobnym źródłem. Próba łączy zmianę członkostwa v1 z wcześniejszą propozycją własności, gotowym plikiem i kluczem do ponownie nadanej skrzynki w testowym v2. Weryfikacja w CI.

### F3 · potwierdzenie 061a8f9

[Foundation 061a8f9](https://github.com/Lipskus/MailLido/actions/runs/52850897616) · 9/9 zadań, 703 testów backendu, 10 CRM i 2 odzyskiwania szkicu. W próbie 22 dwie odpowiedzi 503 ukryły podgląd i szkic, udana kontrola przywróciła wpisany tytuł i fokus, a późniejsze odebranie skrzynki usunęło prywatne dane bez utraty tytułu. Zastępuje wcześniejsze kończenie sesji przy chwilowym błędzie podglądu.

### F2 · 29 i 31 · weryfikacja sum po wygranej

[Przebieg 6dcb01b](https://github.com/Lipskus/MailLido/actions/runs/52849944179) zakończył 407/408 prób. Starsza próba wracała na tablicę bez potwierdzenia wartości. Dodano sprawdzenie 12 000 EUR i zatwierdzenie. Nadal wymagamy spadku sumy ofert z 43 000 do 31 000 EUR, wzrostu wygranych do 34 000 EUR i pojedynczej karty.

### F2 · 29 · szerokość tablicy i przegrane

Połączono nagłówek i filtry. Karta pokazuje firmę nad nazwą szansy, wartość obok terminu i opiekuna pod kontaktem. Widok początkowy ma pięć kolumn jak w F1. Gdy w zakresie jest strata, pokazujemy szóstą kolumnę z jej wartością i linkiem do szczegółów. Nowy test sprawdza pierwszą stratę, powrót i ponowne otwarcie.

### F2 · weryfikacja b318f6d

[GitHub Actions](https://github.com/Lipskus/MailLido/actions/runs/52849677305) · 407/407 prób. Niezależnie sprawdzono 67 porównań RGBA, 134 szerokości zrzutów, 59 par po odświeżeniu, 59 zrzutów przy 360 px, powiększenie 200% dla 67 adresów i dziewięć stanów po interakcji. Wszystkie 67 obrazów nadal różni się od makiet. W 39 parach zmieniły się piksele, w 59/59 zachowano tekst, pola, akcje i stan otwartych paneli. Pomiar poprzedza zmianę potwierdzenia wygranej i układu tablicy. Nowsze zmiany wymagają odrębnego sprawdzenia.

### F3 · potwierdzenie 0f8d6f5

[Foundation 0f8d6f5](https://github.com/Lipskus/MailLido/actions/runs/52851474195) · 9/9 zadań, 338 testów backendu, 10 CRM i 2 odzyskiwania szkicu. Po wyłączeniu i przywróceniu użytkownika dodatkowe prawo eksportu pozostaje wyłączone. W izolowanym v2 ponowne przyznanie skrzynki nie przywraca klucza. Pobranie wcześniej gotowego pliku i przyjęcie starej propozycji własności pozostają zablokowane. Przypisanie osoby w katalogu nie zmieniło się.

### F2 · 08, 10, 15, 22, 28, 41, 52 i 66 · czytelność i dostęp do akcji

W 268 próbach geometrii z 98056c4 wykryto 19 przypadków podziału słowa i 15 trafień w inny element. Część dotyczyła elementów poza widoczną częścią przewijanego panelu. Rozdzielono je w wynikach jako scrollClipped. Skrócono nawigację wymagającą osobnego przewijania, zabezpieczono szerokość akcji i łamanie domen na kropkach. Panel zadania i treść wiadomości mają odrębne miejsca. Dodano rzeczywiste kliknięcia trzech kart przy otwartym zadaniu w pięciu rozmiarach. Wynik poprawek wymaga kolejnego przebiegu.

### F3 · U4 · ponowienie zaproszenia

Dla tego samego wystawcy, adresu i roli kolejny token unieważnia poprzedni w tej samej transakcji co wpisy dziennika. Zmiana roli lub wystawcy wymaga wycofania poprzedniej propozycji. Sprawdzamy istniejące konto, uprawnienia wystawcy i aktualność zaproszenia po przygotowaniu hasła. Dodano próby ponowienia, błędu audytu i wycofania w trakcie przyjmowania. Bez wysyłania wiadomości. Weryfikacja w toku.

### F2 · 48 → 64 · ponowienie i przyjęcie zaproszenia

Zaproszenie testowe ma okres 48 godzin. W tej samej karcie można otworzyć podgląd z przypisaną rolą i skrzynką. Ponowienie wymaga potwierdzenia, unieważnia stary odnośnik i zostawia wpis w historii. Po przyjęciu osoba trafia na listę zespołu. Link wycofany lub wykorzystany nie pokazuje formularza. To lokalna symulacja bez tworzenia konta na serwerze i bez wysyłki.

### F3 · 41 i 42 · kwalifikacja przed kolejką

W testowym katalogu pozycja candidate pozostaje poza zasięgiem procesu nadającego. Funkcja kwalifikacji partii jednej kampanii rozpoznaje osobę po adresie i atomowo zmienia stan na queued tylko wraz z rezerwacją. Próby sprawdzają konkurencję dwóch skrzynek, decyzję o szansie, późniejszy sprzeciw oraz niepasujące adresy i identyfikatory. Warstwa usług bez podłączenia produkcyjnej kolejki. Oczekuje na CI.

### F3 · 41 i 42 · kontrola formatu

Przebieg ce015a9 zatrzymał się na formatowaniu zapytania do katalogu przed uruchomieniem pytest. Rozdzielono wybór adresów i pobranie identyfikatorów. Ponawiamy sprawdzenie bez zmiany warunków kwalifikacji.

### F2 · 03 · pierwsza instalacja → zespół → przyjęcie zaproszenia

Ekran 64 w nowej organizacji odczytuje nazwę oraz właściciela z ekranu 60. Próba odrzuca ten sam adres właściciela zapisany inną wielkością liter, sprawdza poprawną organizację po przeładowaniu, brak automatycznego dostępu do skrzynki i jednorazowe przyjęcie zaproszenia. Dane nowej organizacji są oddzielone od przykładowego zespołu.

### F2 · weryfikacja 61a6647

[GitHub Actions](https://github.com/Lipskus/MailLido/actions/runs/52851926479) · 411/411 prób. Niezależnie sprawdzono 67 porównań RGBA, 134 szerokości zrzutów, 59 par po odświeżeniu, 59 zrzutów przy 360 px, powiększenie 200% dla 67 adresów i dziewięć stanów po interakcji. Wszystkie 67 obrazów nadal różni się od makiet. Przeszło sprawdzenie obu sum po wygranej oraz pięciu kolumn i szóstej po stracie. W 59/59 parach zgodny tekst, pola, akcje i otwarcie paneli. Dla tej rewizji pomiar geometrii nadal sygnalizuje 19 podziałów słów i 15 trafień w inny element. Trwa weryfikacja zmian z cc7f646.

### F2 · 29, 33 i 67 · przejście do dnia i wybór szansy

Ciemna agenda ma przyciski wczoraj, dzisiaj i jutro prowadzące do właściwego dnia w kalendarzu. Stan skrzynek i kolejki przesunięto do podsumowania zespołu. Kalendarz rozpoznaje również terminy ISO, które dotąd pokazywała tylko agenda. Na tablicy wyróżniono wybraną szansę i skrócono przycisk menu z zachowaniem nazwy dla czytników.

### F3 · potwierdzenie b466e6e

[Foundation b466e6e](https://github.com/Lipskus/MailLido/actions/runs/52853250591) · 9/9 zadań, 344 testów backendu, 10 CRM i 2 odzyskiwania szkicu. Potwierdzono ponowienie zaproszenia, cofnięcie podczas rejestracji, wycofanie zmian po awarii dziennika oraz kwalifikację w testowym katalogu. Z dwóch równoczesnych kandydatów dla jednej osoby tylko jeden został dopuszczony do kolejki. Drugi czekał, a po przyjęciu pierwszego wymagał decyzji. Odrębna próba zatrzymała zaakceptowany wyjątek po sprzeciwie na innym adresie.

### F2 · 66 · stabilny panel przy otwarciu

[Próba 27 na cc7f646](https://github.com/Lipskus/MailLido/actions/runs/52852360182) wykazała dolną krawędź na 1084 px przy wysokości 1080 px podczas wejścia na ekran. Usunięto przesunięcia o 4 i 22 px z animacji wejściowych. Pozostawiono zmianę przezroczystości. Warunek widoczności i próba rzeczywistych kliknięć pozostały bez zmian.

### F3 · 59 · korespondencja z dwiema firmami

Nowa próba używa jednej kampanii z dwoma adresatami PL i DE i oddzielnymi wersjami uzgodnionego tekstu. Kontrola obejmuje kopertę SMTP, surowe nagłówki, treść, brak adresu drugiej firmy, brak linku i nagłówków rezygnacji oraz brak powtórki po powrocie usługi. Tylko lokalny odbiornik testowy. Załącznik pozostaje odrębnym wariantem.

### F2 · 27 · kontrola dostępności przy przewijaniu

Ponowne przeliczenie plików geometrii cc7f646 dało 0 podzielonych słów, 0 przepełnionych kontrolek i 0 zasłoniętych środków w widocznej części paneli. Dla sześciu przypadków poza obszarem przewijania na ekranie 66 dodano próbę wskazania elementu po przewinięciu. Telefon, wykonawca i notatka w wąskim widoku mają etykiety obok pól. Raport CI zgłasza błąd po wykryciu powrotu problemu w dowolnym z 268 widoków. Nie zastępuje to porównania z makietami.

### F3 · 59 · kontrola zapisu przed przyjęciem próby

Migracja 0014 testowego katalogu rozdziela zapisy na listę i decyzję o kontakcie dla konkretnej wiadomości. W trzech testowych wariantach marketingowych sprawdzamy treść, konto, przydział skrzynki i adres. Newsletter wymaga niewycofanego zapisu na właściwą listę. Nowy zapis nie przywraca dawnego zatwierdzenia. Rozbudowano próby lokalne o A i B, ponowny zapis, inny adres, HTML bez podstawy i niedostępność usługi publicznej. Bez podłączenia do produkcyjnego formularza i bez połączeń z rzeczywistymi dostawcami. Czekamy na CI.

### F3 · 59 · drugi list do lokalnego odbiornika

[5ed885c](https://github.com/Lipskus/MailLido/actions/runs/52854384642) wykazał, że odbiornik testowy kończył pracę po jednej sesji SMTP. Teraz obsługuje kolejne połączenia na tym samym porcie 127.0.0.1 do końca próby. Nadal wymagane są dwie oddzielne koperty i dokładnie dwa przyjęcia po ponowieniu. Weryfikacja w toku.

### F3 · 59 · osobne pliki i blokada po zatwierdzeniu

Druga wersja próby korespondencji do dwóch firm dodaje rzeczywiste pliki tekstowe z fikcyjną treścią. Porównujemy odbiorcę, nazwę pliku oraz bajty po dekodowaniu MIME. Dodano sprawdzenie blokady całej wysyłki po zatwierdzeniu trzech rodzajów marketingowych i kontrolę, że zwykła promocja ani pierwszy kontakt nie tworzą zapisów na listę. Bez zewnętrznego transportu. Oczekuje na CI.

### F2 · 05 i 08 · filtrowanie i usuwanie grup ręcznych

Wybrana grupa filtruje kontakty również po odświeżeniu. Potwierdzone usunięcie usuwa grupę z katalogu i wyłącza przypisany filtr bez utraty osób i zatwierdzonego składu. Próba sprawdza anulowanie oraz powrót po usunięciu.

### F2 · 07 i 15 · pliki firmy

Jedna oś aktywności firmy i trzy powiązane pliki z biblioteki. Karta otwiera konkretną wersję i język oferty oraz pokazuje jej wycofanie. Wpis z rozmowy pozostaje przy firmie. Próba kontroluje też brak pliku z kwarantanny.

### F3 · potwierdzenie bafd4ff

[Foundation bafd4ff](https://github.com/Lipskus/MailLido/actions/runs/52854873429) · 9/9 zadań, 361 testów backendu, 10 CRM i 2 odzyskiwania szkicu. W pilotażu wycofanie zapisu, ponowny zapis, inny adres, blokada lub niedostępność publicznej kontroli zatrzymują daną próbę. Wiadomości próbne trafiły wyłącznie do lokalnego odbiornika.

### F3 · ponowna kontrola wiadomości i pliku

W pilotażu właściciel może wycofać decyzję przed wysyłką. Zmiana podpisu nadawcy, języka, treści, nazwy pliku lub jego bajtów unieważnia decyzję. Odbiornik dostaje te same bajty, które porównano przed zgłoszeniem próby. Pierwszy kontakt wymaga też rezerwacji i ponownej kwalifikacji. Nowe próby obejmują podmianę pliku na inny o tym samym rozmiarze i brak pliku.

### F2 · weryfikacja 5ed885c

[GitHub Actions](https://github.com/Lipskus/MailLido/actions/runs/52854384765) · 416/416 prób. Niezależnie sprawdzono 67 porównań RGBA, 134 szerokości zrzutów, 59 par po odświeżeniu, 59 zrzutów przy 360 px, powiększenie 200% dla 67 adresów i dziewięć stanów po interakcji. Wszystkie 67 obrazów nadal różni się od makiet. W czterech szerokościach 360, 390, 1440 i 1920 px kontrola geometrii nie wykazała podziału słów, przycięć ani przykrycia środka widocznych kontrolek w 268 widokach. Osobna próba przewijania sprawdziła dostęp do rozmowy przy otwartym zadaniu. Po odświeżeniu wszystkie 59 prób zachowało widoczne teksty, pola, akcje i stan paneli.

### F2 · 04 i 67 · ta sama kolejność spraw

W ciemnym widoku imię i nazwisko są nad firmą, właściciel przed terminem, a aktywna sprawa ma obrys. Dodano kategorię i powiązanie w szczegółach. Test sprawdza pozycję, grupę, firmę, termin i właściciela każdego wiersza w obu motywach i po odświeżeniu.

### F2 · 55–56 · stan kopii po błędzie

Kolumny obu archiwów są wyrównane. Plik bez zakończonego transferu ma stan „Tylko lokalnie”. Po nieudanej próbie odtworzenia tabela i szczegóły pokazują liczbę niezgodnych usunięć i nierozliczonych prób mimo poprawnego transferu obu plików.

### F3 · U4 · wyłączenie konta w katalogu testowym

Podgląd administratora z bieżącym potwierdzeniem tożsamości podaje liczby osób, otwartych zadań, szans, skrzynek, sesji, kluczy i eksportów oraz stan propozycji własności. Nie zwraca nazwisk ani treści. Dezaktywacja w pilotażu odwołuje klucze i czyści kolejkę eksportów w tej samej transakcji. Awaria zapisu dziennika powinna wycofać wszystkie zmiany. Przekazanie otwartych spraw wymaga odrębnej decyzji.

### F3 · potwierdzenie 8fd6eb9

[Foundation 8fd6eb9](https://github.com/Lipskus/MailLido/actions/runs/52856009391) · 9/9 zadań, 372 testów backendu, 10 CRM i 2 odzyskiwania szkicu. Potwierdzono ponowną kontrolę nadawcy, języka, informacji o wiadomości, odmowę po wycofaniu decyzji oraz blokadę pierwszego kontaktu bez rezerwacji. W próbie załącznika użyto lokalnego odbiornika i sprawdzono również zawartość odebranej wiadomości.

### F2 · 09 · porównanie duplikatów na ekranie 13

Nagłówki rozróżniają źródła, a powiązania pokazują grupy ręczne konkretnej osoby. Nowa próba przechodzi od zaznaczenia w 05 przez scalenie, przeładowanie i inną parę do ponownego otwarcia grupy w 08. Dane z pionową kreską w nazwie nie tworzą kolejnej kolumny.

### F2 · 29, 30 i 39 · kolejność etapów sprzedaży

Zmianę kolejności otwartych etapów można anulować lub zapisać. Wygrane i przegrane zachowują znaczenie i położenie. Test sprawdza ofertę po zmianie kolejności, kwoty PLN i EUR oraz przejście do właściwego zestawienia raportu.

### F3 · potwierdzenie 1c05f91

[Foundation 1c05f91](https://github.com/Lipskus/MailLido/actions/runs/52856915741) · 9/9 zadań, 374 testów backendu, 10 CRM i 2 odzyskiwania szkicu. Potwierdzono podgląd zależności konta bez treści spraw oraz cofnięcie całej dezaktywacji przy błędzie dziennika. Klucze są odwoływane, a zakolejkowane i gotowe eksporty czyszczone w chwili dezaktywacji w pilotażu.

### F3 · 59 · potwierdzenie zapisu

W katalogu testowym zdarzenie potwierdzenia jest przypisane do listy i adresu. Powtórzenie nie tworzy drugiego zapisu ani nie przywraca wycofanego. Sam import, członkostwo w grupie i stary wpis bez potwierdzenia nie wystarczą. Zaufany identyfikator pochodzi z danych próbnych. Nie otwarto publicznego przyjmowania zgód.

### F2 · weryfikacja e6f251e

[GitHub Actions](https://github.com/Lipskus/MailLido/actions/runs/52856333207) · 419/419 prób. Niezależnie sprawdzono 67 porównań RGBA, 134 szerokości zrzutów, 59 par po odświeżeniu, 59 zrzutów przy 360 px, powiększenie 200% dla 67 adresów i dziewięć stanów po interakcji. Wszystkie 67 obrazów nadal różni się od makiet. Po odświeżeniu 59/59 par ma ten sam widoczny tekst, stan pól, akcje i panele. Brak zgłoszeń sondy w 268 widokach. W porównaniu z 5ed885c udział pikseli z różnicą ponad 32 wzrósł o 0,48 p.p. na 07 i 1,02 p.p. na 67. Na 07 ostatnie pliki nadal wypadają poniżej dolnej krawędzi. Na 67 aktywna sprawa jest niżej niż w koncepcji.

### F2 · 07 i 26 · widoczność plików i porządek kolejki

Skorygowano odstępy tabel, aktywności i materiałów firmy. Próba w rozmiarze makiety wymaga pełnej widoczności ostatniego pliku bez przewijania. W kolejce sortowanie obejmuje dzień i godzinę, pozycje bez terminu zostają na końcu. Wybrana partia pozostaje ta sama.

### F3 · 42 · formularz okresu kontaktu i Django

W osobnej bazie SQLite uruchamianej przez test przeglądarkowy formularz 48 odczytuje i zapisuje okres przez API v2. Próba wykorzystuje dwie karty, odrzuconą starszą wersję, ponowny odczyt i zmianę konta przed zapisem. Kod połączenia wymaga znacznika lokalnego serwera testowego. Zwykłe F2 pozostaje symulacją.

### F3 · potwierdzenie 4fcb49f

[Foundation 4fcb49f](https://github.com/Lipskus/MailLido/actions/runs/52857748838) · 9/9 zadań, 377 testów backendu, 10 CRM i 2 odzyskiwania szkicu. Zweryfikowano listy A i B, ponowienie zdarzenia po wypisie oraz brak przeniesienia zapisu z importu. Próby potwierdzają zachowanie prywatnego katalogu. Zdarzenie pochodzi z danych testowych.

### F3 · 43 · wynik telefonu i anulowanie

Osobne API pilotażu łączy wynik z identyfikatorem zleconego telefonu. Wykonawca zapisuje wynik, zlecający anuluje. Próby sprawdzają odmowę powtórzenia, dostęp trzeciej osoby, odczyt przez zlecającego i zachowanie nowego pytania w skrzynce. Wynik nie jest dopisywany do ogólnej historii aktywności. Powiadomienia i produkcyjna obsługa pozostają poza tą próbą.

### F2 · 12 i F3 · 43 · konflikt wersji i nazwy schematów

Przed przekazaniem połączony profil musi zapisać wyczyszczony szkic z oczekiwaną wersją. Zmiana kwarantanny lub wcześniejsze przekazanie na drugim urządzeniu otwiera porównanie. Niezależna odpowiedź pozostaje w szkicach. GitHub wykrył kolizję schematów o nazwie Result. Odpowiedź telefonu ma teraz osobną nazwę CallResult. Kontrola ostrzeżeń pozostaje włączona.

### F3 · 42 · pomiar e956831

[Foundation e956831](https://github.com/Lipskus/MailLido/actions/runs/52858331102) · 9/9 zadań, 377 testów backendu, 11 CRM i 2 odzyskania szkicu. W dwóch kartach Chromium zapisano 21 dni, odrzucono starszą wersję i po odczycie zapisano 28 dni. Zapis 35 dni z konta bez uprawnień odrzucono. W bazie pozostała wersja 3 i 28 dni. Próba korzysta z osobnej bazy i Django uruchomionego na pętli lokalnej.

### F3 · 43 · kontrakt API

Po rozdzieleniu nazw generator przeszedł bez ostrzeżeń. Kontrola zgodności wykazała brak nowych operacji w zapisanych plikach. Zaktualizowano OpenAPI i typy TypeScript zgodnie z wynikiem z GitHub Actions, po sprawdzeniu obu identyfikatorów plików. Ponowny przebieg ma potwierdzić brak różnic.

### F2 · 03, 07 i F3 · U4

Na 07 GitHub zmierzył tylko 75,24% wysokości ostatniego wiersza w kadrze. Zmniejszono odstępy w tabelach i osi aktywności, pozostawiając test na 100%. Na 03 lista rozróżnia odpowiedź, zwrot, odmowę i oczekiwanie na kontrolę kroku. W F3 filtr metod starego API ograniczono do v1, aby uwzględnić odczyt podglądu dezaktywacji w dokumentacji v2.

### F2 · 12 i 27 · przekazanie na telefonie

Na ekranie 66 można usunąć załącznik z kwarantanny i przekazać osobny szkic. Wcześniejsza odpowiedź pozostaje w edytorze. Dodano niemieckie etykiety akcji w rozmowie, przekazaniu i panelu wątku. Treść otrzymanej wiadomości zostaje w języku autora. Próba przy szerokości 360 px sprawdza też szerokość okna.

### F2 · weryfikacja f088612

[GitHub Actions](https://github.com/Lipskus/MailLido/actions/runs/52857526535) · 422/422 prób. Niezależnie sprawdzono 67 porównań RGBA, 134 szerokości zrzutów, 59 par po odświeżeniu, 59 zrzutów przy 360 px, powiększenie 200% dla 67 adresów i dziewięć stanów po interakcji. Wszystkie 67 obrazów nadal różni się od makiet. Porównanie 59/59 stanów interfejsu po odświeżeniu bez zmian. W 268 widokach bez przycięć wykrywalnych sondą. Względem e6f251e udział dużych różnic wzrósł o 0,72 p.p. na 30, 0,05 na 55 i 0,01 na 13. Osobna próba kadru 07 z późniejszego przebiegu pozostaje w weryfikacji.

### F2 · 19 i 30 · historia oferty po zmianie firmy

Po zmianie pracodawcy karta szansy Portu zachowuje wartość i historię, pomija nowe dane służbowe i blokuje ponowne przekazanie pliku. Filtry aktywności, notatka wewnętrzna i szkic dotyczą konkretnej oferty. Kolejność otwartych etapów jest wspólna z lejkiem. Po pomiarach poprawiono odstępy na 30, 31 i 55.

### F3 · 41, 42 i 59 · kolejny krok po pierwszym kontakcie

Pierwszy list wymaga rezerwacji. Kolejny krok odwołuje się do przyjętego początku tej samej serii i sprawdza poprzedni list, zgodność adresu, zwłokę, blokady adresów osoby, odpowiedź i zmianę na klienta. Dodano warianty zwykłej odpowiedzi, STOP, zmiany opóźnienia, blokady aliasu, poprawnego terminu i przywrócenia usługi publicznej. Odbiornik działa na pętli lokalnej.

### F3 · 59 · powrót usługi rezygnacji

[Próba 92abaf2](https://github.com/Lipskus/MailLido/actions/runs/52860278767) wykazała błędne oczekiwanie w teście. Sam powrót połączenia nie zdejmuje pauzy. Po ponownej synchronizacji sprawdzamy utrzymanie blokady, nadal oczekujący drugi krok i brak drugiej próby SMTP. Osobna próba bez awarii sprawdza skuteczne wysłanie drugiego kroku do odbiornika testowego.

### F2 · 12 i 59 · przekazanie a pełna blokada

Przed przekazaniem i przy końcowym zapisie kontrolujemy adres. Nowy list i kopie uwzględniają również poprzednie adresy z historii blokady Marty. Próba sprawdza wielkość liter, zachowanie szkicu po odświeżeniu i możliwość przekazania do innego odbiorcy.

### F2 · 32 · karta telefonu i priorytet

Powiązania z osobą, firmą i wątkiem są w karcie telefonu. Po zmianie pracodawcy nie kierujemy do dawnej firmy. Priorytet trafia do wspólnego planu po zapisie zadania. Lista pokazuje rozmówcę pod tematem. W widoku zespołu bez telefonów filtry są bezpośrednio pod zakładkami. Test obejmuje zapis, powrót i zmianę roli.

### F2 · 27 · wynik nieznany

Oś SMTP rozróżnia przyjęcie nadawcy i odbiorcy, przekazanie treści i brak końcowego potwierdzenia. Ostatni krok ma znak ostrzeżenia. Decyzja operatora oraz niedostępne ponowienie pozostają obok siebie. W powiązaniach zadania na ekranie 32 poprawiono ikonę firmy.

### F3 · 43 · konflikt decyzji i niedostępny dziennik

Rozszerzono próby obu rozstrzygnięć telefonu. Błędna rewizja, obca sesja i za długa notatka nie mogą zakończyć zadania. Awaria dziennika ma cofnąć wynik i zmianę rewizji, a przeciwna decyzja po skutecznym zapisie ma zwrócić konflikt.

### F3 · potwierdzenie 24ee3b7

[Foundation 24ee3b7](https://github.com/Lipskus/MailLido/actions/runs/52860822706) zakończyło 9/9 zadań. Przeszło 385 testów backendu, 11 CRM i 2 odzyskiwania szkicu. Sprawdzono drugi krok po terminie, zmianę opóźnienia, blokadę aliasu, STOP, zwykłą odpowiedź i powrót usługi w trakcie pauzy. Nowe próby konfliktu telefonów z ae2aeda mają osobny przebieg po korekcie formatowania.

### F2 · pomiary 1ac82b3

[429/429 prób](https://github.com/Lipskus/MailLido/actions/runs/52860093625). Ponownie przeliczono 67 porównań RGBA i 59 powrotów. W 39 parach zmieniły się piksele, w 59 parach pozostały te same teksty, pola, panele i akcje. Sprawdzono dziewięć stanów po interakcji, powiększenie 200% oraz kontrolki przy czterech szerokościach. Zgodność 1:1 pozostaje otwarta.

### F2 · 35, 46, 65 · podpisy i układ

Każda para skrzynka–język zachowuje własny szkic w sesji. Zapis jednej wersji nie udostępnia innych w nowej wiadomości. W ustawieniach podpisu etykiety są obok pól, w automatyzacjach wyróżniono kroki i dopasowano kolumny. Poprawiono odstępy w pierwszych krokach.

### F3 · U4 · przekazanie własności z ekranów 48 i 59

W testowym Django panel pobiera propozycję po zalogowaniu. Osobne sesje właściciela i Ewy sprawdzają odrzucenie pierwszej propozycji, ponowienie, przyjęcie, unieważnienie obu sesji i rolę po ponownym zalogowaniu. Połączenie działa wyłącznie w lokalnej próbie CI. Produkcyjne API bez zmian.

### F3 · potwierdzenie a463685

[9/9 zadań](https://github.com/Lipskus/MailLido/actions/runs/52861725043), 385 testów backendu i 11 CRM. Obie próby telefonu potwierdziły wycofanie zapisu po awarii dziennika, odmowę dla trzeciej osoby i konflikt przy przeciwnej decyzji. Przekazanie własności w przeglądarce ma osobny przebieg.

### F2 · 32 · pusta lista telefonów

[Trzy nieudane próby](https://github.com/Lipskus/MailLido/actions/runs/52861116846) ujawniły brak liczby telefonów i opisu pustej listy. Przywrócono oba komunikaty pod filtrami. Bez zmiany warunków prób 37, 39, 42, 43 i 44.

### F2 · 58 i 57 · powiadomienia i prace w tle

W panelu są filtry wszystkich i nieprzeczytanych wpisów, licznik, telefony oraz ostrzeżenie eksportu. Odczyt nie uruchamia ponowienia, a zmiana stanu telefonu tworzy odrębne powiadomienie. Próba kontroluje powrót z filtrem i zachowanie zapytania. W aktualizacjach rozdzielono wizualnie warunki planowania.

### F3 · 31 i 59 · blokady adresów osobistych

W pilotażu weryfikacja promocji i newslettera przed nadaniem sprawdza także inne adresy osoby. Niejednoznaczne powiązanie wstrzymuje wysyłkę. Osiem wariantów po zatwierdzeniu wiadomości obejmuje pełną blokadę, sprzeciw, konflikt przypisania i adres innej osoby. Próby sprawdzają liczbę wywołań odbiornika SMTP i brak automatycznego zapisu na listę.

### F3 · U4 · potwierdzenie 5dc46eb

[9/9 zadań](https://github.com/Lipskus/MailLido/actions/runs/52862137006) i 12/12 prób CRM. [Dwa konteksty Chromium](../frontend/tests/f3/policy-window.spec.js) potwierdziły odrzucenie pierwszej propozycji, przyjęcie następnej, utratę obu sesji i nową rolę po zalogowaniu. Test używa Django z tymczasową bazą SQLite na pętli lokalnej. Osiem wariantów aliasów podlega osobnemu sprawdzeniu po poprawce formatu Ruff.

### F2 · 13, 26, 30 i 32 · widoczność i powrót do adresata

W Chromium przy szerokościach 1440, 1586 i 1920 px ósma para oraz wiersz ograniczeń są nad potwierdzeniem scalenia. W planie nad listą mieści się dodatkowa grupa terminów. W kolejce wyszukanie adresu prowadzi do tego samego adresu na karcie, a powrót zachowuje jeden wynik. [Backend 02d1f3d](https://github.com/Lipskus/MailLido/actions/runs/52862816782) przeszedł 393 testy, w tym 8 nowych wariantów po zatwierdzeniu wiadomości.

### F3 · potwierdzenie 02d1f3d

[9/9 zadań](https://github.com/Lipskus/MailLido/actions/runs/52862816782), 393 testy backendu, 12 CRM i 2 odzyskiwania szkicu. Obie wysyłki do innej osoby z tej samej domeny trafiły do lokalnego odbiornika testowego. Sześć przypadków blokady, sprzeciwu i konfliktu przypisania nie utworzyło próby SMTP.

### F2 · 04 i 67 · powrót do powiązań

Po zmianie pracodawcy widok sprawy opisuje ofertę Portu jako historyczną. Odświeżenie przywraca kartę powiązań, wybór innej sprawy otwiera jej wątek. Lokalnie potwierdzono powrót i rozróżnienie firm w obu motywach. Poprawiono odstępy w ciemnym planie. [432/432 testów na 4409c43](https://github.com/Lipskus/MailLido/actions/runs/52862285012) potwierdziły usunięcie regresji pustej listy telefonów. To wcześniejszy przebieg niż zmiany agendy.

### F2 · A3 · 27 i 58

Wyszukiwanie obejmuje kampanie i szablony. Wątek oraz szansa o numerze 1001 prowadzą do różnych rekordów. Usunięcie ostrzeżenia eksportu z własnej listy nie usuwa pracy ani ponowienia. Dodano filtr rodzaju i oznaczenie wszystkich jako przeczytanych. Ustawienia są rozdzielone między role. Lokalna kontrola 67 tras przy 13 szerokościach ujawniła przepełnienie zakładek w 27 przy 320 px. Po poprawce powtórzono kontrolę 27 i 58.

### F2 · A0 · menu Nowe i powrót do planu

Menu obejmuje kontakt, firmę, wiadomość, kampanię, szansę, telefon i spotkanie. Na karcie firmy proponuje jej nazwę. Przy wiadomości, szansie i zadaniu pokazuje osobę i adres przed przejściem dalej. Wiadomość nie zastępuje otwartego szkicu. Plan zapamiętuje osobno dla roli wejście do kalendarza albo zadań. Lokalnie po poprawce powtórzono kontrolę całej macierzy 67 × 13 szerokości bez przepełnienia strony lub badanych etykiet.

### F2 · 13 · dolna krawędź potwierdzenia

[Chromium w CI](https://github.com/Lipskus/MailLido/actions/runs/52863286253) pokazało 99,44% paska potwierdzenia. Wprowadzono 1 px zapasu od dolnej krawędzi. W lokalnym Chromium pomiar przez IntersectionObserver wynosi 1 dla paska, ostatniej pary oraz ograniczeń przy wszystkich trzech rozmiarach. Test w CI nadal wymaga pełnej widoczności.

### F3 · 05 · powrót do prywatnego filtra

W CRM v1 dla listy kontaktów bez ograniczenia do firmy fraza z formularza trafia do Django w treści POST. Historia widoku przechowuje odwołanie związane z sesją, rolą i wersją uprawnień. Ostatnie osiem filtrów można przywrócić przez 15 minut. Wyniki są pobierane od nowa, po wygaśnięciu widok wraca do pierwszej strony. Próby obejmują drugą sesję tego samego użytkownika, archiwizację, wylogowanie i powrót w Chromium do trzeciej strony DE. Kontrakt API czeka na porównanie w CI.

### F3 · 05 · kontrakt powrotu do wyników

Backend aa17cc8 przeszedł 397/397 testów. Trzy zadania frontendu zatrzymała ta sama różnica w generowanych plikach. Zsynchronizowano OpenAPI i typy TypeScript dla POST /api/v1/contacts/search/ z wynikiem generatora CI. Powrót w przeglądarce czeka na ponowny przebieg.

### F2 · 04 i 67 · warianty scenariusza 27

Z „Moje” można przejść do spraw bez terminu mimo ustawionych filtrów. Opiekun może przekazać sprawę, zamknąć ją z powodem lub odłożyć do lokalnego terminu urządzenia. W prototypie przypomnienie działa w sesji, także po przeładowaniu. Wcześniejsza odpowiedź w symulacji przywraca tylko wybrany wątek. Lokalnie sprawdzono zmianę motywu, walidację, powrót i zegar. Dwa testy przeglądarkowe czekają na CI.

### F3 · 05 · zakres firmy i długie adresy

[34201f0](https://github.com/Lipskus/MailLido/actions/runs/52865273749) przeszedł 9/9 zadań. Rozszerzenie POST obejmuje teraz frazy do 254 znaków i listę kontaktów otwartą z firmy. Identyfikatora takiego filtra nie można użyć bez firmy ani z inną firmą. Nowy test czeka na CI.

### F2 · pomiary 31ada9c

[440/440 prób](https://github.com/Lipskus/MailLido/actions/runs/52864652423). Po poprawce pasek scalenia jest w pełni widoczny. Ponownie przeliczono 67 obrazów, 134 szerokości i 59 par powrotów. Tekst, akcje, panele i pola pozostały zgodne w 59/59 parach, obraz zmienił się w 39. Średnio 13,86% pikseli przekracza próg dużej różnicy względem F1. Brak identycznych PNG. Próby obsługi terminów w 9f36253 mają osobny przebieg.

### F2 · 30 · historia firmy, scenariusz 19

Wyszukiwanie szans obejmuje adres kontaktu. Po zmianie pracodawcy ani oferta EUR, ani PLN poprzedniej firmy nie pokazuje nowego adresu ani telefonu i nie daje się znaleźć przez nowy adres. Dodano reguły zamknięcia pod etapami i poprawiono gęstość tabeli. Lokalny test Chromium potwierdził 2 oferty przed zmianą i 0 po wyszukaniu nowego adresu. CI w toku.

### F2 · 55 · wariant 26 oraz F3 · 05

Przegląd szczegółów i sortowanie archiwów zachowują niezapisany harmonogram w sesji. Można cofnąć zmiany bez utraty wybranej pary. Osobne stany weryfikacji pliku i odtworzenia pozostają widoczne. Próba lokalna przeszła, trwa CI. [Foundation 4aec7b7](https://github.com/Lipskus/MailLido/actions/runs/52865874940) potwierdziło 9/9 zadań, w tym 396 testów backendu oraz 12 CRM i 2 odzyskiwania szkicu.

### F3 · 05 · powrót z listy firmy

Po odświeżeniu karty kontaktu otwartej z firmy CRM odczytuje bieżącą nazwę firmy z Django. W historii zapisuje identyfikator firmy i odwołanie do filtra, bez nazwy ani frazy. Próba w drugiej karcie obejmuje powrót do tej samej firmy i ustawienie fokusu na przycisku kontaktów. Test czeka na wynik GitHub Actions.

### F3 · 22 · klucz odczytu jednej skrzynki

W izolowanej konfiguracji URL v2 administrator z niedawno potwierdzoną sesją może utworzyć i odwołać klucz. Aplikacja integracyjna otrzymuje tylko temat konkretnego wątku. Próba odróżnia klucz od sesji, kontroluje drugą skrzynkę, odwołanie, dziennik i brak tras w v1. Weryfikacja CI trwa. [F2 9f36253](https://github.com/Lipskus/MailLido/actions/runs/52865605554) przeszło 442/442 testy z wariantami 27.

### F3 · 22 i F2 · 04/67

[Backend 51fa028](https://github.com/Lipskus/MailLido/actions/runs/52866796635) przeszedł 397/397 testów. Uzupełniono kontrakt katalogu i typy TypeScript, w tym obowiązkowy nagłówek Authorization dla odczytu tematu. W „Dzisiaj” wykonawca może zapisać wynik własnego telefonu z zachowaniem roboczej notatki. Lokalnie sprawdzono oba motywy, odmowę dla zadania Ewy oraz walidację pustego wyniku. Ponowny przebieg CI w toku.

### F2 · 56 · 26 oraz F3 · 05

Przełączanie par CRM i EDGE bezpośrednio w widoku izolacji. Każda para zachowuje osobną decyzję, dziennik i wynik kontroli. Lokalnie sprawdzono trzy pary i brak możliwości wznowienia kolejki. [Foundation dff8434](https://github.com/Lipskus/MailLido/actions/runs/52866552113) potwierdziło powrót z filtra firmy, 9/9 zadań.

### F2 · 55 i 57 · etap 26 oraz F3 · 22

[Próba 8f88160](https://github.com/Lipskus/MailLido/actions/runs/52866473347) wykryła przywrócenie testowanej ścieżki zamiast zapisanego celu po przeładowaniu. Formularz wraca do zapisanego celu. Szkic odzyskuje się osobno. Na 57 symulacja obejmuje niedobór miejsca, źródło pakietu, stare linki i awarię po zmianie schematu. Powrót obu usług wymaga ponownej kontroli i nie uruchamia kolejki. Lokalnie sprawdzono ścieżkę powrotu. [Foundation db7b31f](https://github.com/Lipskus/MailLido/actions/runs/52867114461) potwierdziło 397 testów backendu i 9/9 zadań.

### F3 · U4 · zależności konta w widoku 48

W konfiguracji testowej Django właściciel może przed przekazaniem sprawdzić liczbę osób, otwartych zadań i szans, sesji, skrzynek, kluczy i eksportów Ewy. Próba w dwóch kontekstach Chromium sprawdza, czy odświeżenie po utracie uprawnień usuwa wcześniejsze liczby. Bez zmian kont na serwerze produkcyjnym. Lokalnie 67 tras F2 przy 13 szerokościach bez wykrytego przepełnienia dokumentu i badanych kontrolek.

### F2 · 26 · warianty 38 i 40

Zakładki K8 rozdzielają plan, kontrolę przed wysyłką, przyjęte listy, pominięte kroki i problemy. Filtry działają osobno. Historyczne kroki bez zapisanej godziny lub kopii nie dostają zastępczych danych. Symulacja kontroli 13 odbiorców nie podnosi liczby 140 przyjętych listów, a pauza usuwa kontrolę. Próby lokalne przeszły, CI w toku.

### F2 · 53 oraz F3 · U6 · 16, 31, 59

Nieznany i powtórzony zakres linku nie udostępnia formularza. Ponowienie po symulowanej niedostępności wraca do tej samej decyzji bez jej zapisania. W Chromium sprawdzono 15 języków przy 360 px. Próba integracyjna otwiera strony przez GET na dwóch procesach i sprawdza brak nowych zdarzeń. [U4 61b0e72](https://github.com/Lipskus/MailLido/actions/runs/52867893114) zakończyło 9/9 zadań z podglądem zależności konta.

### F2 · 51–52 · próby 24 i 25

Przed odłączeniem widać skutki dla kolejki, rezygnacji, otwarć i kliknięć. W symulacji TLS prywatny CRM odrzuca HTTP-01. Własny zestaw, proxy, Origin i ACME mają oddzielne warunki. Przełączenie wymaga udanego testu bieżącego zestawu. Próba z błędnym kluczem nie zastępuje poprzedniego certyfikatu. Lokalnie sprawdzono zmianę domeny, powrót i szerokości obu ekranów. Bez prawdziwych kluczy i zmian DNS. Nowe próby czekają na CI.

### F2 · weryfikacja 1f3ae10 i db0ed00

[447/447](https://github.com/Lipskus/MailLido/actions/runs/52867726239) obejmuje odzyskanie harmonogramu po zmianie pary kopii, oddzielne wyniki odtworzenia i wycofanie aktualizacji. Ponownie przeliczone 67 par PNG oraz 59 powrotów. W 39 powrotach zmienił się obraz, w żadnym nie zmieniły się badane pola, panele, akcje ani tekst. Średnia dużych różnic z F1 wynosi 13,86%. [449/449](https://github.com/Lipskus/MailLido/actions/runs/52868311898) po dodaniu rozdzielnych filtrów wysłanych i pominiętych oraz sprawdzania partii przed wznowieniem.

### F3 · 22 · dostęp do tematów w jednej skrzynce

W lokalnej konfiguracji Django ekran 41 wystawia klucz na 15 minut. Po zmianie ekranu czyści jednorazową wartość. Po odświeżeniu właściciel może odwołać klucz po identyfikatorze. Odpowiedzi zawierające sekret lub temat mają Cache-Control no-store. Dodano próby z dwoma profilami przeglądarki i z awarią dziennika w czasie wystawienia, odczytu i odwołania. Wynik oczekuje na CI. Zwykły prototyp nadal pracuje na przykładowych danych, a API produkcyjne pozostaje bez zmian.

### F2 · 55 i 67 · próby 26–27

Zmieniono odstępy tabel, szerokości kolumn i opis danych osobnej usługi rezygnacji. W ciemnym widoku strzałki przechodzą po widocznych sprawach w kolejności tabeli. Lokalnie 11 pozycji w obu kierunkach z przeładowaniem i powrotem do szkicu, kontrola szerokości 04/55/67 bez błędów. Na F3 [398 testów backendu](https://github.com/Lipskus/MailLido/actions/runs/52869600725/job/163671415147) przeszło, w tym wycofanie zmian po awarii audytu.

### F2 · 41b4dfc i F3 · f502a64

[451/451 prób](https://github.com/Lipskus/MailLido/actions/runs/52868641120). Ponowne obliczenia dla 67 par PNG i 59 powrotów potwierdziły liczniki. Brak przycięć badanych przycisków przy 360, 390, 1440 i 1920 px. [Foundation 9/9](https://github.com/Lipskus/MailLido/actions/runs/52869600725) potwierdziło m.in. odmowę po odwołaniu klucza i poprawny odczyt 15 tłumaczeń bez nowej decyzji.

### F3 · U6 · ekran 53

Do strony serwera publicznego dodano wybór języka i anulowanie bez skryptów i bez zapisywania decyzji. Lokalnie 15 języków × 4 stany × 2 szerokości wyrenderowanego HTML. Osobny test dwóch usług sprawdzi anulowanie i odrzucenie sprzecznych potwierdzeń w każdym języku. Wynik w toku.

### Próby 16, 24–25 i 59

[453/453 prób prototypu](https://github.com/Lipskus/MailLido/actions/runs/52869201002), w tym rozdzielenie certyfikatów przy błędzie i widok skutków odłączenia. [Dwa procesy](https://github.com/Lipskus/MailLido/actions/runs/52870311809/job/163673826984) potwierdziły we wszystkich 15 językach, że otwarcie, anulowanie i niejednoznaczny POST nie tworzą decyzji. Osobne zadanie usługi publicznej zatrzymało się na formatowaniu deklaracji funkcji. Poprawiono łamanie linii, ponowna próba w toku.

### F3 · U6 · ochrona wcześniejszych linków rezygnacji

Przed zmianą domeny można uruchomić w prywatnym CRM `python manage.py inspect_recipient_links --origin https://nowa.example`. Licznik grupuje wiadomości i przypomnienia z tym samym linkiem. Zgłasza niespójność i najpóźniejszy wymagany termin obsługi, bez ujawniania adresów ani tokenów. Tuż przed próbą nadania CRM porównuje zapisany link z domeną i właściwym identyfikatorem. Rozbieżność pozostawia wiadomość w kolejce. Kontrola lokalna nie sprawdza działania DNS, nie zmienia konfiguracji i nie obejmuje pomiarów kliknięć. Dodane próby oczekują na CI.

### F2 · 27 · kontrast działań i lista prób

Przycisk „Zapisz decyzję” dziedziczył zielony tekst na zielonym tle (1,03:1). Poprawiono kolor podpisu oraz tła głównych działań, linków i stanu wskazania. Wyrównano wysokość wierszy i położenie opisu próby SMTP. Lokalny pomiar 67 ekranów przy 390 i 1440 px nie wykazał kontrastu poniżej 4,5:1 dla badanych etykiet na jednolitym tle. Próba pomija kontrolki nieaktywne i przezroczyste warstwy z częściowym kryciem. CI w toku. [Usługa publiczna po poprawce](https://github.com/Lipskus/MailLido/actions/runs/52870459422/job/163674333165) 46/46.

### F3 · U6 · niezależne warunki odmowy

[399/400](https://github.com/Lipskus/MailLido/actions/runs/52870616049/job/163674870744). Dawna próba usuwała ustawienie domeny tuż po przygotowaniu listu. Nowa kontrola zatrzymała list przed sprawdzeniem pomiarów. Próba teraz wymaga odmowy po zmianie domeny, a po przywróceniu domeny osobno sprawdza niedostępność pomiarów oraz ich powrót. Obie odmowy wymagają zera wywołań transportu. Bez wyłączania kontroli domeny.

### F2 · 13 i 29 · próby 09, 19, 31

Podgląd scalenia oznacza zachowane adresy, grupy i obie wartości. Historia przechowuje nazwę pola z chwili scalenia i odróżnia ją od późniejszej nazwy. Sprawdzono lokalnie zmianę nazwy, zachowanie wartości 120 i 125 oraz położenie ostatniej pary i wiersza blokad przy trzech szerokościach. Karty szans pokazują tytuł, kontakt i firmę, datę, kwotę oraz opiekuna. [454/454](https://github.com/Lipskus/MailLido/actions/runs/52869961222) w poprzednim zestawie z nawigacją w agendzie. [9/9 dla 72e76a6](https://github.com/Lipskus/MailLido/actions/runs/52870459422), w tym 46 testów strony publicznej.

### F2 · 04 i 67 · próba 27 · wersja niemiecka

Menu inicjałów → Agenda · Deutsch. W obu widokach agenda zmienia podpisy filtrów, działań, tabel i nagłówka. Wartości filtrów, kolejność i tekst użytkownika są wspólne. Lokalnie 360, 390, 720, 1280, 1440 i 1920 px, w tym zapis priorytetu i ponowne otwarcie. Tłumaczenie dotyczy agendy, nie wszystkich okien aplikacji. [Backend po poprawieniu próby zmiany domeny](https://github.com/Lipskus/MailLido/actions/runs/52870981829/job/163676079914) 400/400.

### F3 · 03 · próba od pustej bazy do logowania

Dodano próbę Chromium z osobną, świeżo zmigrowaną bazą SQLite. Terminal sprawdza odrzucenie słabego hasła i ponowne wprowadzenie bez echa. CRM ma pokazać jednego właściciela, pustą listę i brak gotowości do wysyłki, również po przeładowaniu. Próba nie używa danych z repozytorium użytkownika ani serwera docelowego. Wynik w toku.

### F2 · 59 powrotów · dodatkowy pomiar

W największych różnicach 10, 31, 20 i 52 widać podświetlone wiersze lub komunikaty chwilowe. Oprócz dotychczasowych zrzutów test zapisuje teraz osobną parę po naturalnym zniknięciu komunikatu i przesunięciu wskaźnika do lewego górnego rogu. Nie usuwa elementów, nie zmienia fokusu ani przewinięcia. Porównanie RGBA obejmuje zmiany wysokości. Wyniki w `evidence/scenarios/NN-settled.json`. Nie zmienia kryterium porównania z makietą F1.

### F2 · 19 i 46 · próby 23 i 59. F3 · ponowienie 03

Lokalny odbiornik SMTP potwierdził 30 oryginałów w 15 językach. Tekst i HTML podglądu kampanii korzystają z podpisu wybranej skrzynki i języka. Zmiana skrzynki odwołuje wcześniejsze zatwierdzenie. Osobno sprawdzono zapisany Reply-To i znaki specjalne podpisu. W próbie 03 z terminala proces kończył się przed opróżnieniem bufora standardowego wyjścia. Po poprawce pięć lokalnych sprawdzeń obsługi terminala przeszło, ponowna próba Django w CI trwa.

### F3 · 59 · zwykła odpowiedź na newsletter

Próba łączy odpowiedź z Message-ID z lokalnego odbiornika SMTP. Sprawdza jednokrotny zapis po podwójnym pobraniu, aktywną listę A, odmowę dla B i brak kolejnego kroku po terminie. [Wynik pozytywny](https://github.com/Lipskus/MailLido/actions/runs/52872868439/job/163682382309).

### F2 · firmy i F3 · pierwsze uruchomienie

Na ekranie 06 wyszukiwanie obejmuje telefon i ogólny adres Portu. Ostrzeżenie o podobnej firmie wskazuje wiersz po sortowaniu i odświeżeniu. Skorygowano szerokości paneli i nagłówek tabeli. Lokalnie sprawdzono 13 szerokości. Pomiar 9118793 obejmuje 67 porównań i 59 powrotów przed tą zmianą. W [Foundation](https://github.com/Lipskus/MailLido/actions/runs/52872448374/job/163680990761) odrzucono słabe hasło w terminalu, utworzono pierwszego właściciela i otwarto pustą bazę w Chromium.

### F2 · 21 i 41 · wybór blokady

Podsumowanie importu ma sześć ikon, tabela i panel decyzji mieszczą się na wysokości makiety. Po odświeżeniu wracają filtr, wybrana blokada i tekst powodu dla tego adresu. Niezapisane zaznaczenia wyjątku i kontroli grupy nie działają jako decyzje. Próba lokalna objęła 13 szerokości. F3 · 59 potwierdzono w [9/9 zadaniach](https://github.com/Lipskus/MailLido/actions/runs/52872868439).

### F3 · 22 · otwarty podgląd klucza

W pilotażu kontrola co dwie sekundy działa tylko podczas jednorazowego wyświetlania. W razie utraty sesji, błędu odczytu lub odwołania w innej karcie panel usuwa wartość. Kontrola pyta o identyfikatory dostępne w sesji. Nie przekazuje ponownie sekretu. Próba w Chromium otwiera drugą kartę i odwołuje klucz bez przeładowania pierwszej.

### F2 · 59 · podpis korespondencji

[8fac071](https://github.com/Lipskus/MailLido/actions/runs/52872448409) wykazał rozbieżność w oczekiwanym oryginale. Dwa dokumenty mają teraz podpis wybranej skrzynki. Test nadal porównuje całą treść i osobno adresy obu odbiorców po wznowieniu. Przed poprawką przeszło 457 z 458 prób.

### F2 · 59 powrotów · klawiatura i tekst w ciemnym motywie

Pierwsze wejście pozostawia domyślny fokus przeglądarki. Przejście między widokami nadal ustawia go na treści. Po próbie użycia zużytego kodu wraca puste pole z opisem błędu. Współczynnik przezroczystości podglądu wiadomości przeniesiono na kolor tekstu. Lokalne powtórzenie prób 04, 06 i 27 dało zgodne zrzuty przed i po odświeżeniu. [Pomiary 59 par sprzed poprawki](product-pl/f2-powroty.md) wykazały 6 różnic po wygaśnięciu komunikatów.

### F2 · 04 i 67 · agenda na telefonie

Na obu ekranach sprawy mieszczą się bez przewijania w bok. Po wybraniu sprawy fokus przechodzi do szczegółów. Powrót po użyciu strzałki prowadzi do nowej sprawy. Lokalnie potwierdzono 320, 360, 390 i 720 px, powrót klawiszem Escape i zmianę języka. Na ekranie 67 nagłówek zawiera wybór osoby i dnia, lista pokazuje inicjały kontaktu, a panel zespołu liczbę nadchodzących spotkań. [Kontrola odwołania klucza](https://github.com/Lipskus/MailLido/actions/runs/52873661124/job/163685072572) przeszła w Chromium.

### F3 · 25 i 59 · dwie niezależne decyzje podczas awarii

Rozszerzona próba mTLS obejmuje dwa oczekujące zlecenia z różnych skrzynek. Podczas awarii oba pozostają w kolejce. Formularz i One-Click powtarzają decyzje w odwrotnej kolejności. Po ponownym połączeniu test wymaga dwóch blokad, braku trzeciej blokady, zachowania pauzy i zera prób SMTP. Sprawdza też brak obu adresów, kluczy CRM i pełnych tokenów w publicznej bazie.

### F2 · 30 · etapy szansy i F3 · 25 · ponowienie

Przeciągnięcie etapu otwartego wyświetla kolejność do potwierdzenia. Można ją także zmienić klawiaturą. Anulowanie nie zmienia listy. Wygrane i przegrane zachowują pozycje. Pusty wynik filtrowania ukrywa formularz konkretnej szansy i pozostawia ustawienia całego lejka. W [próbie mTLS](https://github.com/Lipskus/MailLido/actions/runs/52874764118/job/163688735966) dwa zlecenia pozostały w kolejce podczas awarii, po uzgodnieniu oba były zablokowane. Wykonano zero prób SMTP.

### F2 · 59 · ponowne porównanie obu oryginałów

W oczekiwanym podpisie po zmianie pozostała dodatkowa kropka. Lokalnie porównano oba pełne listy po ponowieniu. Każdy zawiera jeden adres, nagłówek text/plain, treść i podpis bez końcowej kropki. Po zmianie rodzaju trzy warianty marketingowe nadal zatrzymuje niedostępna usługa. [Foundation 6d78c90](https://github.com/Lipskus/MailLido/actions/runs/52874764118) zakończyło 9/9 zadań.

### F2 · 57 · lista kontrolna aktualizacji i powroty do 12

Cztery wskaźniki wynikają ze stanu próbki, wersji obu usług, wybranej pary kopii i miejsca. Zmiana pary wymaga nowej kontroli miejsca. Plan nie zmienia stanu kolejki, dopiero rozpoczęcie próby przełącza ją na pauzę. Przećwiczono lokalnie także awarię po zmianie schematu i wycofanie obu usług. Wejście bez aktywnego elementu nie przenosi już fokusu na całą stronę. Przy powrocie do blokad klawisz Tab nadal otwiera skrót do treści.

### F2 · 67 ekranów · awaria zapisu sesji

Po odmowie zapisu widok pozostaje dostępny z ostrzeżeniem i przyciskiem ponowienia. Nieczytelna sesja nie jest zastępowana danymi startowymi. Wykrycie innej zapisanej wersji zatrzymuje nadpisanie. Lokalne próby objęły 67 tras przy 360 px, odzyskanie notatki po ponowieniu i konflikt z inną kopią w tej samej sesji. Moduł nie odzyskuje automatycznie zmian po zamknięciu karty.

### F2 · 26 · historia pary kopii na ekranach 55–56

Dziennik próbnej pary zachowuje błąd transferu, ponowienie, różnicę identyfikatorów oraz wyniki kontroli obu kopii. Próba zgodna nie usuwa wcześniejszych problemów. Lokalnie potwierdzono siedem wpisów, trzy w filtrze błędów, brak obcych wpisów po zmianie pary i zachowanie filtra po przeładowaniu. Podpis archiwum CRM wymienia też pocztę.

### F2 · A0 i 05 · skróty do widoków

Wąska belka ma podpis „Więcej”. Menu pozwala otworzyć podstawowe obszary, szablony, automatyzacje, importy, ustawienia i konto. Przypięcie dotyczy widoku bez parametrów rekordu. Skrót wraca po odświeżeniu i nie przechodzi do profilu z ograniczonym dostępem. Lokalnie sprawdzono zmianę ról przy 320 px i otwarcie widoku z przypiętych.

### F2 · 05 i 06 · zapisane widoki list

Nazwy, kopie, przypięcie i kryteria są osobne dla kontaktów i firm. Przed zastosowaniem widoku z zaznaczeniem użytkownik decyduje, czy odznaczyć wiersze. Brak ręcznej grupy zatrzymuje zmianę. W lokalnym Chromium wróciły sortowanie i filtr DE, a szkic imienia pozostał w edytorze. Udostępnianie innemu użytkownikowi pozostaje oddzielną próbą. [7dcfee9](https://github.com/Lipskus/MailLido/actions/runs/52875252671) potwierdził 463/463 testy wraz z obiema osobnymi wiadomościami bez usługi publicznej. [Foundation](https://github.com/Lipskus/MailLido/actions/runs/52875252660) zakończyło 9/9 zadań.

### F2 · przejście 56 → 57

W [b96fe74](https://github.com/Lipskus/MailLido/actions/runs/52875500578) przeszło 463/464 prób. Po kliknięciu odsyłacza test odczytał pustą listę przed zmianą widoku. Teraz czeka na dokładny zestaw czterech wartości. Lokalnie potwierdzono przejście przez odsyłacze, błąd wydania, przywrócenie kopii oraz różnicę między planem a faktycznym zatrzymaniem kolejki. Ponowna próba w CI w toku.

### F2 · pomiary 7dcfee9

463/463 prób. Niezależnie przeliczono 67 porównań z F1, 134 pomiary szerokości i 59 powrotów. Po wygaśnięciu komunikatów 56/59 identycznych par przed i po odświeżeniu. W 16, 25 i 30 różniło się 3344 pikseli na samym dole widoku. Treść, pola, panele i akcje były zgodne w 59 próbach.

### F2 · A0 · kolumny 05 i 06

Moje widoki przechowują widoczność i kolejność pól. Nazwa zostaje na początku. Układ można przywrócić do domyślnego. Filtr nadal korzysta z właściwego pola po jego ukryciu lub przesunięciu. Lokalnie potwierdzono powrót do 7 kontaktów DE i pustej listy firm bez pracowników. Dwie próby Chromium do sprawdzenia w CI.

### F3 · A3 · preferencje konta

W katalogu próbnym ustawienia mają własną rewizję na członkostwo. Dwie sesje sprawdzają konflikt edycji, ponowne logowanie, brak zmiany strefy organizacji i odrzucenie zapisu po dezaktywacji. Błąd dziennika powinien cofnąć również zmianę nazwiska. Dotyczy warstwy Django, przed podłączeniem API i ekranu. Preferencje kanałów nie uruchamiają wysyłki. Wynik do sprawdzenia w Foundation.

### F3 · ponowienie kontroli A3

Pierwszy przebieg ee89fcb zatrzymał się na błędzie składni testu po zmianie formatowania. Poprawiona wersja testu przechodzi lokalną kompilację. Wynik Django pozostaje otwarty.

### F2 · ekran 18 · kampanie

Na 1440 × 900 mieści się 15 pełnych wierszy. Panel rozdziela 200 odbiorców, 140 listów, 80 rozpoczętych kontaktów i 5 odpowiadających. Próba otwiera kartę odbiorcy 17 z listy odpowiedzi. Lokalny pomiar całego ekranu 1586 × 992 zmienił udział dużych różnic z 16,38% do 15,45%. Weryfikacja w CI w toku.

### F2 · 05 · powtórne otwarcie widoków

Po Esc w zamkniętym oknie pozostawał przycisk Anuluj. W przebiegu 7bdf21d test znalazł ten przycisk oraz Moje widoki. Sprawdza teraz jednoznaczność widocznej akcji, także przy ustawianiu kolumn. Drugi błąd dotyczył oczekiwania na 57, poprawionego w 6e5b07a.

### F3 · A3 · interfejs konta

[Backend e2dab44](https://github.com/Lipskus/MailLido/actions/runs/52877710227/job/163698543235) potwierdził 412/412 testów, w tym izolację preferencji, konflikt rewizji, odrzucenie po dezaktywacji i wycofanie zmiany po awarii audytu. Dodano GET i PUT /api/v2/preferences/ tylko w konfiguracji testowej. Osobna próba sprawdza zamianę sesji i brak tej trasy w v1. Trwa weryfikacja kontraktu.

### F3 · formularz A3 w próbnej wersji 59

Foundation e2dab44 zakończyło 9/9 zadań. Po dodaniu API dla 158c058 oba zadania frontendowe zgłosiły zmianę kontraktu. Zastosowano różnice OpenAPI i TypeScript wygenerowane w GitHub Actions. Nowa próba w Chromium obejmuje błąd strefy, konflikt dwóch kart, odrzucenie własnych zmian i próbę zapisu po przełączeniu konta. Formularz pobiera token przy odczycie profilu i nie zapisuje danych w magazynie prototypu. Oczekuje na CI.

### F2 · 58 · filtrowanie powiadomień

Filtr okresu działa z rodzajem i stanem przeczytania. Dziś i wczoraj dotyczą dnia demonstracyjnego. Ukrycie alertu pozostawia zadanie eksportu. W Chromium sprawdzono 13 szerokości. Udział dużych różnic w lokalnym porównaniu wyniósł 13,29%. [Backend 158c058](https://github.com/Lipskus/MailLido/actions/runs/52878078464/job/163699763681) potwierdził 413 testów, łącznie z odmową zapisu ustawień po zmianie konta.

### F3 · potwierdzenie A3 · ee625e3

[Foundation](https://github.com/Lipskus/MailLido/actions/runs/52878382531) zakończyło 9/9 zadań, w tym 413 testów Django, 15 testów CRM i 2 odzyskiwania szkicu. [Próba 59 w Chromium](https://github.com/Lipskus/MailLido/actions/runs/52878382531/job/163700766269) potwierdziła zachowanie wpisanej wartości przy konflikcie, odczyt nowej wersji, brak danych profilu w pamięci prototypu oraz odmowę zapisu z poprzedniego konta. Wersja próbna zapisuje preferencje. Nie uruchamia dostarczania zestawień ani tłumaczenia interfejsu.

### F2 · 09 i 18 · porównanie 13 i próba 27

Nieznany wynik wysyłki do Marty lub jawnie wstrzymana decyzja dla innego adresata zatrzymuje scalenie tej pary. Z porównania można sprawdzić właściwą próbę. Wartość pola własnego wybiera się oddzielnie od stanowiska. Zmiana wyboru wymaga ponownego potwierdzenia. W historii pozostają oba źródła. Lokalnie sprawdzono 13 szerokości ekranu 13 oraz powrót z decyzji. Oczekuje na CI.

### F2 · 26 · kopie i test celu na ekranie 55

W symulacji można wybrać S3, magazyn zgodny z S3, SFTP i FTPS. Błędny certyfikat lub odcisk zatrzymuje próbę przed zapisem. Rozróżniono brak zapisu, błąd odczytu i nieusuniętą próbkę. Ponowienie częściowego transferu sprawdza cel zapisany z parą, nie podmienia miejsca archiwum. Cztery ścieżki przeszły lokalnie w Chromium. Bez połączeń z usługodawcami. Pomiar lokalny PNG dla 55 wyniósł 19,27% dużych różnic. Wcześniejsza próba szerokości 159e1c1 bez zmian ekranu 55 objęła 871 widoków i nie wskazała przepełnienia.

### F2 · 4ef6573 · wynik po ponowieniu prób widoków i aktualizacji

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/52877955267/job/163699339570) zakończyło 472/472 prób. Przeliczono 67 porównań z F1, 134 pomiary szerokości i 59 powrotów. Przy natychmiastowych zrzutach zmienia się 35 par. Po zniknięciu komunikatów i odsunięciu kursora 59/59 par jest identycznych. Osobno potwierdzono zgodność widocznej treści, akcji, pól i paneli po odświeżeniu. Żaden wynik nie oznacza odbioru pikselowego F1.

### F2 · 27 · konto, motyw i logowanie

W profilu można wybrać motyw systemowy, stronę po zalogowaniu i format daty w kalendarzu. Zmiana motywu nie przeładowuje formularza. Rosyjski jest czwartym językiem formularza logowania. Zmiana języka nie tłumaczy treści wiadomości. W Chromium sprawdzono błędną strefę, ponowny zapis, ciemny motyw i powrót do kalendarza. Lokalny wynik dla 59 wyniósł 11,83% dużych różnic przy 1586 × 992. Weryfikacja nowego wariantu w CI w toku.

### F3 · 22 · ponowna kontrola przed pobraniem

Po otwarciu pliku CRM sprawdza jeszcze raz przypisanie pliku, skrzynkę, identyfikator nadania, rolę i wersję zabezpieczeń. [Próby zmiany w trakcie odczytu](../../backend/tests/test_conversations.py) obejmują wycofanie i ponowne przyznanie prawa, zmianę wersji, wyłączenie konta i zmianę nazwy. Przy odmowie uchwyt ma zostać zamknięty przed rozpoczęciem odpowiedzi. Kontrola nie cofa bajtów przekazanych wcześniej. Wynik w trakcie weryfikacji.

### F2 · 09 · dwie niezależne decyzje

W [159e1c1](https://github.com/Lipskus/MailLido/actions/runs/52878946135) przeszło 472/474 testów, w tym wstrzymanie scalenia do rozliczenia próby. Dwa wcześniejsze testy oczekiwały tylko jednego pola wyboru źródła. Każdy sprawdza teraz oddzielnie stanowisko i liczbę miejsc, również po zmianie pary lub odświeżeniu.

### F3 · potwierdzenie 22 · b3298cf

[9/9 zadań](https://github.com/Lipskus/MailLido/actions/runs/52880000284), [435/435 testów backendu](https://github.com/Lipskus/MailLido/actions/runs/52880000284/job/163706113293), w tym pięć odmów przed zwróceniem otwartego załącznika. Kontrola odrzuca także zastąpienie nadania nowym w czasie otwierania pliku.

### F2 · 54 · Dzisiaj i kolejka

04 i 67 obliczają plan dla 21 stycznia w strefie konta. Licznik przyjętych obejmuje całą dostępną historię, także archiwalne kroki bez godziny. Wstrzymane dotyczą planu tygodniowego. Każdy odsyłacz otwiera własny wynik. W obu wariantach lokalna próba Asia/Nicosia wykazała 25 pozycji od 10:00, 140 przyjętych listów i 0 wstrzymanych. Powrót zachował fokus i zaznaczenie. Weryfikacja CI w toku.

### F2 · 19 · kolumny szans i reguły etapów na 30

Szanse można sortować po firmie, kontakcie, wartości, etapie, prawdopodobieństwie i opiekunie. Kwoty w EUR i PLN pozostają w oddzielnych grupach w obu kierunkach. Brak prognozy trafia na koniec. Lokalnie potwierdzono wybór po odświeżeniu, przeciąganie etapów i widoczność dziesięciu wierszy z paginacją przy 1440 × 900. Pomiar lokalny pikseli z różnicą ponad 32 wynosi 19,51%. Trwa weryfikacja na GitHubie.

### F3 · A3 · równoczesna edycja profilu

Dwa połączenia PostgreSQL próbują zapisać tę samą wersję ustawień, zarówno przy pierwszym zapisie, jak i dla istniejącego profilu. Próba wymaga jednego konfliktu, zgodności imienia i preferencji ze zwycięskim zapisem, pojedynczej nowej rewizji i jednego nowego zdarzenia. [Foundation c3b636b](https://github.com/Lipskus/MailLido/actions/runs/52933616949/job/163882224896) potwierdziło sześć przypadków w ramach 633 testów backendu.

### F3 · A3 · otwarty formularz po przełączeniu konta

W próbnej wersji 59 karta co dwie sekundy potwierdza sesję. Odpowiedź kontrolna 204 nie zawiera profilu. Po zmianie sesji, odmowie lub błędzie kontroli formularz znika i spóźniona odpowiedź nie może go wypełnić. Próba w dwóch kartach sprawdza niezależnie wyczyszczenie otwartej karty oraz odmowę zapisu z poprzednim tokenem. Trwa weryfikacja w Foundation.

### F2 · 02 · odpowiedź w poczcie na 01

Lista punktowana, numeracja i cytowanie obejmują zaznaczone wiersze. Ponowne użycie usuwa oznaczenia. Podręczny i pełny edytor korzystają ze wspólnego szkicu bez HTML. Lokalnie potwierdzono powrót po Esc i odświeżeniu. Przy 1366 × 768 dół paska przesunął się z 788 na 738 px. Różnica ponad 32 na 01 w pomiarze lokalnym wynosi 12,90%. Oczekuje na sprawdzenie w CI.

### F3 · A3 · wynik współbieżności

[Backend 4313108](https://github.com/Lipskus/MailLido/actions/runs/52881106730/job/163709769632) przeszedł 420/420 testów, w tym równoczesne utworzenie profilu i równoczesną zmianę zapisanej wersji.

### F2 · 02 · karta kontaktu i materiały

Historia kontaktu i dokumenty prowadzą do wskazanej wersji bez odziedziczonego folderu i filtra. Dodano ikony zdarzeń oraz przejście od planowania telefonu do przypisanego zadania. Lokalna próba obejmuje PL, EN, archiwum, powroty do karty i zadanie Ewy. [1c922e0](https://github.com/Lipskus/MailLido/actions/runs/52880179245) przeszedł 479/479 prób po rozdzieleniu wyboru stanowiska i liczby miejsc. Próba dokumentów czeka na CI.

### F3 · potwierdzenie A3

[4313108](https://github.com/Lipskus/MailLido/actions/runs/52881106730) zakończył 9/9 zadań. Próba automatycznego ukrywania danych dotyczy późniejszej wersji.

### F3 · potwierdzenie kontroli sesji A3 · 1a1db7a

[9/9 zadań](https://github.com/Lipskus/MailLido/actions/runs/52881243767), 420 testów Django, 15 CRM i 2 odzyskiwania szkicu. [Test dwóch kart](https://github.com/Lipskus/MailLido/actions/runs/52881243767/job/163710237172) potwierdził usunięcie danych poprzedniego profilu bez działania użytkownika oraz niezależną odmowę zapisu z drugiej karty.

### F2 · 03 · masowe działania na odbiorcach

Pole w nagłówku zaznacza wyłącznie bieżącą stronę, sygnalizuje częściowy wybór i zachowuje pozostałe strony. Pauza i wznowienie sprawdzają bieżące odpowiedzi, odmowy, sprzeciwy i zakończenie kampanii. Lokalnie 14 zmian i jedno pominięcie w obu kierunkach, 5 osób na ostatniej stronie. [e78f8bc](https://github.com/Lipskus/MailLido/actions/runs/52880526774) przeszedł 481/481 prób przed tym rozszerzeniem.

### F2 · pomiary e78f8bc

Po pobraniu artefaktu potwierdzono ponownym obliczeniem 67 porównań z F1 i 59 par powrotu, 134 kontrole szerokości i brak wskazanych przycięć przy 360, 390, 1440 i 1920 px. Bezpośrednio po akcji różniło się 35 z 59 par. Po zniknięciu komunikatów i odsunięciu kursora wszystkie 59 par było identycznych po odświeżeniu. Żaden cały ekran nie jest identyczny z koncepcyjnym PNG. Późniejsze zmiany 01–03 i 30 wymagają kolejnego pomiaru.

### F2 · 27 · obsługa pierwszej rozmowy na 04 i 67

Poprawiono pomijanie pierwszego rekordu przy odłożeniu i powrocie. Przeniesienie opieki, zamknięcie z powodem i nowa odpowiedź działają bez tworzenia zadania. Na 67 inicjały właściciela mają pełne imię i nazwisko w opisie. Lokalnie potwierdzono ponowne otwarcie po upływie terminu i odświeżeniu, panel DE oraz powrót klawiaturą przy 320, 360, 390 i 720 px. [73fa6c2](https://github.com/Lipskus/MailLido/actions/runs/52881023934) przeszedł 482/482 próby, w tym sortowanie na 30. Bieżące poprawki czekają na CI.

### F3 · 06 i 31 · konflikty przypisania w katalogu próbnym

Przed zapisem mapowania adresów v1 sprawdzamy strukturę planu i każdą parę identyfikatora oraz rewizji. Nowe próby obejmują zmianę adresu na skrzynkę firmy po podglądzie oraz jednoczesne zatwierdzenie przez dwóch administratorów różnych planów z jednym wspólnym adresem. Sprawdzenie obejmuje też pierwotne przypisanie notatki, blokady i sprzeciwu. Oczekuje na Foundation. Bez zmiany danych produkcyjnych.

### F2 · 32 i 54 · awaria osobnej skrzynki odpowiedzi

Zmiana podpisu i Reply-To nie przenosi awarii na zdrową skrzynkę. Pulpity 04 i 67 pokazują ostatni sukces uszkodzonej skrzynki i otwierają jej diagnostykę. Liczba sprawnych skrzynek i czas sukcesu na 54 uwzględniają awarię osobnego odbioru. Lokalnie potwierdzono 1/2, 10:39, powrót do wiersza i 2/2 po synchronizacji. [15485ce](https://github.com/Lipskus/MailLido/actions/runs/52881498431) przeszedł 483/483 prób, w tym odpowiedź na ekranie 01.

### F2 · 02 · kontrola przypisania

[531b74f](https://github.com/Lipskus/MailLido/actions/runs/52881783857) · 483 zaliczone, jedna nieudana asercja. Kontrola przypisania trafiała jednocześnie w zamknięte okno i panel zadania. Ograniczono odczyt do aktywnego panelu i lokalnie potwierdzono wybór Ewy. Oczekuje na CI.

### F3 · potwierdzenie konfliktów przypisania

[Backend e4e98c4](https://github.com/Lipskus/MailLido/actions/runs/52882583614/job/163714685950) przeszedł 428/428 prób, w tym konflikt dwóch planów i pojawienie się skrzynki firmowej między podglądem a zapisem.

### F3 · potwierdzenie katalogu · e4e98c4

[9/9 zadań](https://github.com/Lipskus/MailLido/actions/runs/52882583614) · 428/428 testów Django, 15/15 CRM i 2/2 odzyskiwania szkicu. Oba plany przechodzą podgląd osobno, przy zapisie współdzielonego adresu powstaje jedno przypisanie. Konflikt po dodaniu skrzynki firmowej pozostawia całą grupę bez zmian.

### F2 · 55–56 · prognoza na ekranie 24

Tabela PL i DE korzysta z harmonogramu kolejki. Lokalnie 120 pozycji, po wyłączeniu poniedziałku dla DE 113 i 7 poza planem. Nieznany rok nie nadpisuje decyzji. Obie godziny 01:30 w Nowym Jorku pokazują oddzielne UTC oraz odpowiednio 07:30 i 08:30 na koncie w Nikozji. Użytkownik widzi jeden zapisany termin. Próby na GitHubie w toku.

### F2 · 19, 20, 52 · sprzedaż i spotkania na 29–31

Zmiana opiekuna na karcie EUR pozostawia pozostałe szanse i wybór na liście bez zmian. Wyszukiwanie i sortowanie uwzględniają poprawione dane osoby, a tablica odróżnia dawny kontakt. Na karcie dodano filtr spotkań, najbliższy termin i historię odwołanych zaproszeń. Nowe spotkanie z karty nie edytuje poprzedniego. Lokalnie potwierdzono wybór, odświeżenie, dwie daty i odwołanie wcześniejszego spotkania oraz kontrolę szerokości. Czeka na CI.

### F3 · 31 i 59 · stary link po zatwierdzeniu wiadomości

Sześć prób łączy zatwierdzenie marketingu i newslettera z rzeczywistym scaleniem przez testowe API katalogu, zdarzeniem rezygnacji z atrapy publicznej, dwukrotną synchronizacją oraz ponowieniem zadania. Dla każdej kategorii testujemy sprzeciw przed i po scaleniu oraz osobny adres ogólny firmy. Kontrola pozytywna korzysta tylko z odbiornika SMTP na pętli lokalnej. Oczekuje na Foundation.

### F3 · potwierdzenie 31 i 59 · c597a30

[Foundation 9/9](https://github.com/Lipskus/MailLido/actions/runs/52884076409), [434/434 Django](https://github.com/Lipskus/MailLido/actions/runs/52884076409/job/163719667666), 15/15 CRM i 2/2 odzyskiwania szkicu. Obie kolejności scalenia i sprzeciwu na starym adresie przeszły dla marketingu oraz newslettera. Osobna skrzynka firmy pozostaje niezależna w obu próbach kontrolnych.

### F2 · 26 · okno aktualizacji i gotowość usług

Na ekranie 57 zablokowano zmianę zapisanego terminu do usunięcia planu oraz zapis nieprawidłowej godziny również po pomyślnej kontroli miejsca i kopii. Uporządkowano karty zmian, stanu kolejki i wersji. Lokalny test obejmuje przerwę w zegarze 28 marca 2032, poprawienie terminu, powrót i anulowanie. [487/487 w Chromium](https://github.com/Lipskus/MailLido/actions/runs/52882945819) dotyczy wersji 0fafe83 z poprawionym wyborem opiekuna na karcie 02. Nowa próba okna czeka na CI.

### F3 · A3 · wygląd konta po potwierdzeniu sesji

Testowy ekran 59 stosuje motyw i gęstość po odpowiedzi serwera. Pokazuje przykładową datę i godzinę według języka, formatu i strefy profilu. Zmiana sesji usuwa podgląd wraz z formularzem, a wyjście z karty konta przywraca wygląd prototypu. Ustawienia prywatne nie przechodzą do lokalnych rekordów F2. Próba lokalna z atrapą odpowiedzi przeszła, [dwie karty w Django](../frontend/tests/f3/policy-window.spec.js) czekają na CI.

### F2 · 24 · adresy nadawców na telefonach

[489/489](https://github.com/Lipskus/MailLido/actions/runs/52883378277) oraz [491/491](https://github.com/Lipskus/MailLido/actions/runs/52883855761) prób funkcjonalnych przeszło, oba zadania przerwała kontrola wyglądu. Przy 360 i 390 px tekst przycisków dwóch skrzynek dzielił się wewnątrz adresu. Teraz do 850 px karta pokazuje pełny wiersz konta, limit z rezerwą i maksimum, osobno Reply-To i stan synchronizacji. Sprawdzono lokalnie tekst obu kont przy 320, 360, 390, 768, 851 i 900 px. Ponowny pomiar na GitHubie w toku.

### F2 · 26 · kopie i odtwarzanie 55–57

Archiwalne pary z 25–27 grudnia pozwalają po uzgodnieniu decyzji osobno sprawdzić usunięcia i nierozliczone próby. Plan naprawy wskazuje identyfikatory brakujących wpisów. Próba lokalna objęła każdą parę, błąd, ponowną kontrolę i przeładowanie. Archiwum nie odblokowuje kolejki ani aktualizacji. Uzupełniono [powiązania prób z testami](product-pl/f2-proby.md). Trwa kontrola GitHub Actions.

### F3 · potwierdzenie A3 · d5ce80b

[Foundation 9/9](https://github.com/Lipskus/MailLido/actions/runs/52884835096) · 434/434 Django, [15/15 CRM](https://github.com/Lipskus/MailLido/actions/runs/52884835096/job/163722244874) i 2/2 odzyskiwania szkicu. Obie karty usunęły podgląd wcześniejszego profilu po zmianie sesji. Zapis, konflikt i ponowne pobranie ustawień działają w testowym ekranie konta. Próba nie obejmuje zastosowania ustawień na pozostałych stronach CRM.

### F2 · 18 · przegląd prób o nieznanym wyniku

Na ekranie 27 można wybrać kilka prób i przeglądać je po kolei po odświeżeniu. Operator kopiuje sam Message-ID. Ustalenia i decyzje są nadal osobne. Zaznaczenie nie ponawia wiadomości, w podglądzie kopii nie ma wspólnego zaznaczenia. Lokalnie potwierdzono wybór dwóch prób, zmianę bieżącej pozycji, powrót do właściwych notatek i pustą listę. [Test](../next/web/tests/f2-attempts.spec.ts) oczekuje na CI.

### F2 · 18, 38, 40 · liczniki kolejki

Zakładki ekranu 26 liczą próby w toku, przyjęte listy, pominięte dalsze kroki i nierozliczone wyniki. Filtr na liście nie zmienia sumy w zakładce. „Problemy” otwierają tylko nierozliczone pozycje, również po wcześniejszym zaznaczeniu podzbioru. Lokalnie po rozliczeniu bez ponowienia liczba problemów spadła z 12 do 11, liczba przyjętych listów pozostała równa 140. Dodano [test powrotu](../next/web/tests/f2-queue-filter.spec.ts).

### F2 · 05 i 35 · ostatnio otwierane wyniki

Historia ekranu 58 rozróżnia wątek i szansę o tym samym numerze. Pięć skrótów jest odtwarzanych z bieżących dostępnych wyników. Ponowne otwarcie przesuwa wpis na początek. Usunięcie historii nie zeruje filtra, cofnięcie delegacji usuwa skróty. Nie zapisujemy w niej tekstu zapytania. Pozycje bez własnego adresu prowadzące tylko do listy kontaktów nie tworzą skrótu. Lokalnie potwierdzono powrót ze szansy 1001, odświeżenie i wyczyszczenie listy. [Test](../next/web/tests/f2-search-company.spec.ts) oczekuje na CI.

### F3 · A3 · powiązanie zapisu z sesją formularza

Testowe API v2 wymaga przy PUT ustawień nagłówka X-Profile-Scope z odczytu formularza oraz dotychczasowej kontroli CSRF i rewizji. Próba dwóch użytkowników obejmuje identyczną rewizję i nowy prawidłowy token CSRF przy starym formularzu. Kontrola sesji bez pobrania danych profilu nadal sprawdza członkostwo i sesję, nie odczytuje opcji ani nie wydaje tokenu do zapisu. Zaktualizowano OpenAPI i typy TypeScript. Oczekuje na Foundation.

### F2 · 09 i 31 · historia scalenia na ekranach 02 i 13

Zmiana nazwiska, firmy lub telefonu po scaleniu nie nadpisuje danych widocznych w porównaniu źródeł. Blokada wynikająca ze scalenia nie tworzy wstecz sprzeciwu na pierwszym rekordzie. Nagłówki porównania wskazują źródła. Sprawdzono lokalnie zmianę imienia i telefonu po scaleniu oraz widoczność ostatniego wiersza nad paskiem akcji przy szerokościach 1440, 1586 i 1920 px. [Test](../next/web/tests/f2-merge-address.spec.ts) oczekuje na CI.

### F3 · potwierdzenie sesji formularza · c2ec040

[9/9 zadań](https://github.com/Lipskus/MailLido/actions/runs/52886344616) · [435/435 Django](https://github.com/Lipskus/MailLido/actions/runs/52886344616/job/163727361478), 15/15 CRM i 2/2 odzyskiwania szkicu. Serwer odrzucił zapis poprzedniej sesji również z aktualnym tokenem CSRF drugiej osoby. Kontrola dostępu nie odczytuje opcji osobistych.

### F2 · pomiar be03e4c i kolejne poprawki 04/67

[493/493](https://github.com/Lipskus/MailLido/actions/runs/52885103493/job/163723137949) · 67 porównań z makietami, 134 widoki i kontrola elementów dla 360, 390, 1440 i 1920 px bez zgłoszeń. Średni udział pikseli o różnicy kanału powyżej 32 wynosi 13,87%. Żaden obraz nie jest identyczny z F1. Stan 59 prób po powrocie zgodny, obrazy po wygaśnięciu komunikatu identyczne dla 58 prób, w 47 różni się 8 pikseli o jeden poziom. Na listach 03/05/06 mieści się po 15 pełnych wierszy.

Po tym pomiarze ujednolicono filtr telefonu i wiadomości z rodzajem sprawy w panelu. Po przekazaniu propozycja telefonu przechodzi do wiadomości, sprawdzono lokalnie w obu motywach. W ciemnym widoku wyrównano filtry, opisy i odstępy. Testy późniejszych zmian są osobnymi przebiegami.

### F2 · 18 · naprawa listy na telefonie

[494/494](https://github.com/Lipskus/MailLido/actions/runs/52885313530) dla kopii 55–57. [495/495 prób funkcjonalnych](https://github.com/Lipskus/MailLido/actions/runs/52885656640) z zaznaczeniem niepewnych nadań, ale kontrola wyglądu wykryła podział tekstu 11 kontrolek na ekranie 27 przy 360 i 390 px. Karty na telefonie i tablecie pokazują osobno adres, firmę, wynik, temat oraz termin. W Chromium sprawdzono 12 adresów przy 11 szerokościach 320–1920 px, każdy zmieścił się w jednym wierszu. Trwa ponowna próba na GitHubie.

### F3 · 03 · pierwsze konto, język i strefa organizacji

Na pustej bazie polecenie bootstrap_owner przyjmuje e-mail jako login, język PL/EN/DE/RU i strefę IANA. Dotychczasowy parametr --username działa nadal. Ustawienia istniejącej organizacji nie są nadpisywane. Migracja accounts 0007 dodaje język z wartością początkową pl. Nowy profil próbny dziedziczy język i strefę do pierwszego zapisu. Nie zmieniono języka całego CRM v1. Próby terminala i Chromium z adresem owner@port.example, strefą Asia/Nicosia i językiem de czekają na Foundation.

### F2 · 05 i 19 · karty szans i pola wyszukiwarki

Z tablicy, raportów i wyszukiwarki nazwa szansy prowadzi do jej karty. Pozostałe szanse mają identyfikatory, własne notatki, historię etapów i prognozy. Sprawdzono lokalnie powrót do szkicu, zapis 66%, zmianę etapu oraz brak notatki na drugiej szansie. Na liście etap „Rozmowa” mieści się w jednym wierszu. Kontrola [497/497 prób](https://github.com/Lipskus/MailLido/actions/runs/52886344546) wykryła dodatkowo podział etykiety „Szukaj” na ekranie 58. Poprawiono szerokość pola i powtórzono lokalnie pomiar etykiety w 360, 390, 1440 i 1920 px. Oczekuje na CI.

### F3 · pierwsze logowanie właściciela

[443 testy Django](https://github.com/Lipskus/MailLido/actions/runs/52887345744/job/163730676243), [15 prób CRM](https://github.com/Lipskus/MailLido/actions/runs/52887345744/job/163730676639) i [2 odzyskania szkicu](https://github.com/Lipskus/MailLido/actions/runs/52887345744/job/163730676560) przeszły. Na pustej bazie utworzono właściciela z adresem e-mail jako loginem, językiem niemieckim i strefą Asia/Nicosia. W Chromium zalogował się bez podłączonej skrzynki. Zachowano obsługę dotychczasowej nazwy użytkownika.

### F2 · przebieg prób

W artefakcie `prototype-browser-review` raport `f2/journeys.html` i dane `f2/journeys.json` łączą 67 porównań z ekranami otwartymi w 59 próbach. Raport zapisuje numery ekranów w kolejności pierwszej wizyty. Otwarcie nie potwierdza wszystkich wariantów. Dodatkowe testy poza główną serią są liczone osobno. [Pierwszy pomiar](https://github.com/Lipskus/MailLido/actions/runs/52888307822) dał 48/67 dla 59 głównych prób.

### F2 · 21 i 23 · decyzja dla otwartej szansy

Pominięcie w Portach i odłożenie decyzji mają osobne stany. Anulowanie przywraca ostatni zapis. Po zmianie trzeba ponownie sprawdzić próbkę. Blokada i pauza mają pierwszeństwo. Widok pokazuje firmę, adres, telefon i podsumowanie importu. [Próba 21 → 23](../next/web/tests/f2-defer.spec.ts) sprawdza powrót i wynik decyzji. Lokalnie przy wymiarach F1 różnica >32 wyniosła 15,63%. Wiersze zachowują dane scenariusza, w tym 9 wykluczeń i jedną dodatkową decyzję.

### F3 · U4 · zmiana uprawnień w trakcie operacji

Po uzyskaniu blokady organizacji serwer ponownie sprawdza konto, członkostwo, rolę, wersję zabezpieczeń, sesję i czas ostatniego potwierdzenia tożsamości. Dotyczy edycji zespołu, przekazania własności w v1 i zaproszeń. Dodano 15 prób wymuszonej zmiany stanu między kontrolami. Oczekują na wynik Django. Dwuetapowe przyjęcie własności pozostaje w katalogu v2.

### F2 · 06 · wskazanie kilku podobnych firm

Formularz oznacza każdy pasujący wiersz i podaje przyczynę zgodności. Nazwa, domena i ogólny adres mogą prowadzić do różnych firm. [Próba](../next/web/tests/f2-firm-matches.spec.ts) obejmuje sortowanie, odświeżenie i powrót z istniejącej firmy do szkicu nowej. Lokalny pomiar 1586 × 992 wyniósł 15,87% pikseli powyżej progu 32.

### F2 · 2d30b18 · ponowne porównanie obrazów

[502/502 w Chromium](https://github.com/Lipskus/MailLido/actions/runs/52887685171/job/163731795020). Sprawdzono komplet 67 porównań z F1, 134 zrzuty widoków i 59 par po powrocie. 35 par zmienia się przed wygaśnięciem komunikatów i odsunięciem kursora. Po ustabilizowaniu 59/59 par jest identycznych piksel po pikselu. Kontrola przycięć przeszła przy 360, 390, 1440 i 1920 px, w tym 27 i 58. Średni udział dużych różnic wynosi 13.85%. Identyczne z F1 pozostaje 0/67 obrazów. Wyniki nie obejmują późniejszych zmian.

### F3 · U4 · sprawdzenie uprawnień po uzyskaniu blokady

[9/9 zadań](https://github.com/Lipskus/MailLido/actions/runs/52888940622), [458/458 Django](https://github.com/Lipskus/MailLido/actions/runs/52888940622/job/163735939790), [15/15 CRM](https://github.com/Lipskus/MailLido/actions/runs/52888940622/job/163735939706) i [2/2 odzyskiwania szkicu](https://github.com/Lipskus/MailLido/actions/runs/52888940622/job/163735939643). Próby zmiany roli lub stanu użytkownika, przekazania własności i zaproszenia objęły pięć zmian po wstępnej kontroli. Każda z 15 prób wymagała odmowy bez zmiany odbiorcy operacji, właściciela, zaproszeń ani dziennika sukcesów.

### F2 · 19 i 20 · 29, 31, 34

Karty pokazują planowane zamknięcie lub wynik. Najbliższe spotkanie szansy EUR prowadzi bezpośrednio do edycji terminu. Prognoza dodatkowej szansy wraca z osobnego szkicu. Rezygnacja z edycji przywraca zatwierdzone dane, a tablica nie pokazuje szkicu jako wyniku. [Dwie próby](../next/web/tests/f2-board-agenda.spec.ts) w kolejce GitHub Actions.

### F2 · 36 · powiązanie telefonu w dwóch profilach

W osobnych profilach przeglądarki Ewa mogła przyjąć propozycję po zmianie klasyfikacji bez dostępu do poczty. Po odświeżeniu i ponowieniu pozostało jedno zadanie. Lokalny serwer przyjmuje wyłącznie klucz oczekującego telefonu. Adam ponownie sprawdza aktualny przydział i stan reguły. [Próba](../next/web/tests/f2-independent.spec.ts) nie zastępuje testu na kontach Django.

### F2 · 19 ekranów poza głównymi przebiegami

W [e329626](https://github.com/Lipskus/MailLido/actions/runs/52888307822/job/163733857031) przeszło 502/502. Raport nie odnotował w podstawowej serii ekranów 11, 18, 20, 23, 28, 29, 30, 36, 38, 46, 48, 50, 54, 55, 58, 61, 63, 64 i 66. Dodano sprawdzenia do 15 prób i wymóg otwarcia 67 ekranów w tej serii. Porównanie z F1 ma osobny wynik. Na ekranie 21 adres stał się opisem przycisku kontaktu. [Poprzedni test](https://github.com/Lipskus/MailLido/actions/runs/52888595304/job/163734821525) wykrył zmianę dostępnej nazwy komórki po dodaniu adresu. Oczekuje na powtórzenie.

### F3 · U4 · dziennik zmian

Dodano łączne filtrowanie wykonawcy, czynności, identyfikatora obiektu, przedziału czasu i frazy przed podziałem na strony. Dni w CRM są liczone według czasu przeglądarki, tak jak daty w wynikach. API przyjmuje początek włącznie i koniec wyłącznie, z podaną strefą. Próby obejmują zmianę czasu, odmowę dla zwykłego użytkownika, błędne granice, powrót do pełnego dziennika i aktualizację kontraktu API. Wyniki w trakcie sprawdzania. Wpisy historyczne bez osobnego pola wyniku nadal korzystają z opisu działania.

### F2 · A0 · powrót z panelu do wiersza

Pola własne, kampanie, kwalifikacja, szablony, lista szans i stan systemu otrzymały powrót klawiszem Esc. Na telefonie działa także przycisk nad szczegółami. [Próby 360 i 1440 px](../next/web/tests/f2-panel-origin.spec.ts) kontrolują fokus oraz widoczność wybranego wiersza. Weryfikacja w toku.

### F2 · 1c8a283 · 59 prób obejmuje wszystkie 67 ekranów

[507/507 testów Chromium](https://github.com/Lipskus/MailLido/actions/runs/52890392100/job/163740736667). Raport `evidence/f2/journeys.html` odnotował 67/67 ekranów w 59 głównych próbach. Po odświeżeniu 59/59 bez zmian kontrolowanych pól, treści i działań. W 34 próbach surowe obrazy różniły się przed ustabilizowaniem. Bez przycięć w kontroli 268 zestawów ekranów i szerokości. Porównanie z F1 według danych GitHub Actions daje 13,85% średniego udziału pikseli z różnicą kanału powyżej 32. Identyczne 0/67. To pokrycie tras i konkretne warianty, bez potwierdzenia wszystkich możliwych stanów. Ostatnie niezależne przeliczenie PNG w tabelach pochodzi z 2d30b18.

### F3 · U4 · 5788f3e · wynik kontroli dziennika

[9/9 zadań](https://github.com/Lipskus/MailLido/actions/runs/52891054029). [466/466 Django](https://github.com/Lipskus/MailLido/actions/runs/52891054029/job/163742879836), [16/16 CRM z kontrolą OpenAPI i typów](https://github.com/Lipskus/MailLido/actions/runs/52891054029/job/163742879860) oraz [2/2 próby odzyskania szkicu](https://github.com/Lipskus/MailLido/actions/runs/52891054029/job/163742879908). Potwierdzono sumowanie warunków filtra przed paginacją, granice doby ze zmianą czasu i odmowę odczytu po stronie API. W Chromium administrator wyszukał logowanie, poprawił odwrócone daty i przywrócił pełny dziennik.

### F2 · 04 i 67 · notatki w obu motywach

W panelu ciemnym właściciel trafia do danych kontaktu, a termin do odnośnika kalendarza obok priorytetu. Nowe notatki zachowują autora i czas zapisu. Brakujących danych starych wpisów nie dopisujemy. [Próba](../next/web/tests/f2-agenda-authors.spec.ts) sprawdza dwa jednakowe teksty, zmianę sprawy, motywu i odświeżenie. Czeka na CI.

### F2 · niezależne przeliczenie w GitHub Actions

W `evidence/f2/independent.json` drugi odczyt PNG sprawdza piksele 67 ekranów, 9 stanów i 59 par po wygaśnięciu komunikatu. Odczytuje RGB i RGBA bez skalowania. Raport rozdziela każdy ekran na dziewięć obszarów, żeby wskazać położenie różnic. Wszystkie piksele pozostają w wyniku. Pierwszy wynik oczekuje na CI.

### F3 · A1 · ponowne logowanie zaproszonej osoby

Zaproszona osoba może wpisać własny login lub jednoznaczny adres e-mail. Konto zachowuje dotychczasowe wymaganie 2FA i wspólny licznik prób dla obu identyfikatorów. Niejednoznaczny adres powoduje ogólną odmowę. Zaproszenie nie pozwala zająć cudzego adresu jako loginu. Testy obejmują ponowne logowanie, konflikt istniejących danych, ponowienie przyjęcia po zmianie loginu i wymaganie 2FA. Wynik w trakcie sprawdzania.

### F3 · A3 · zmiana własnego hasła

Formularz w Sesjach wymaga obecnego i dwukrotnie podanego nowego hasła. Django sprawdza uprawnienie do sesji, limity prób, siłę hasła i stan 2FA. Po zmianie wszystkie sesje tego konta wymagają ponownego logowania. Błąd dziennika ma cofnąć całą operację. Nie zmieniono haseł użytkowników poza izolowanymi testami. [Testy serwera](../backend/tests/test_identity.py) oraz [próba CRM](../frontend/tests/zz-directory.spec.js) oczekują na wynik.

### F2 · 58 · wyszukiwanie i powiadomienia

Dzwonek wskazuje nieprzeczytane pozycje i otwiera nagłówek powiadomień. Lupa prowadzi do wyszukiwarki na tym samym ekranie. Dodano [próby na telefonie i pulpicie](../next/web/tests/f2-bell.spec.ts). [510 testów](https://github.com/Lipskus/MailLido/actions/runs/52892005507/job/163746030684) przed zmianą dzwonka potwierdziło powroty w sześciu panelach oraz zapisywanie autora i czasu notatki. Różnica >32 w ciemnej agendzie spadła z 21,69% do 21,39%.

### F3 · A3 · kontrola zmiany hasła

[476 testów serwera](https://github.com/Lipskus/MailLido/actions/runs/52892960265/job/163749191395) przeszło, [próba CRM](https://github.com/Lipskus/MailLido/actions/runs/52892960265/job/163749191642) nie znalazła potwierdzenia po zmianie. Rozdzielono kontrolę odpowiedzi HTTP i komunikatu. Odbiór formularza pozostaje otwarty.

### F2 i F3 · kontrola po zmianie danych dostępu

W 0ef0e73 wszystkie 59 prób odwiedziło łącznie 67 ekranów. Niezależny odczyt PNG potwierdził 59 identycznych powrotów po ustaniu komunikatów i animacji. W pierwszej klatce różniły się 34 pary. Na tablicy 29 po dodaniu prognozy udział dużych różnic wzrósł z 18,44% do 19,25%. Układ kart wymaga korekty.

W [907f99e](https://github.com/Lipskus/MailLido/actions/runs/52893670820) backend przeszedł 476 testów. W przeglądarce zmiana hasła zwróciła 204, ale ponowne logowanie nie otworzyło kontaktów. Próbę przeniesiono do zadania odzyskiwania z osobnym procesem Django i kontrolą obu odpowiedzi logowania. Limity logowania pozostają bez zmian.

### F2 · 19 i F3 · A3

Na 29 karta oddziela kontrahenta od tytułu i nie powtarza firmy z nazwy szansy. Na 30 można wybrać przedział wartości w walucie każdej szansy. Przejście z tablicy zeruje przedział, aby filtr nie ukrył wskazanej karty. W e12b582 polecenie CI wybrało tylko dwa testy z konkretnego pliku. Próbę A3 przeniesiono bezpośrednio do tego pliku z wyłączonymi nagraniami i śladami. Wynik dwóch prób nie obejmował zmiany hasła.

### F3 · A3 · walidacja podobieństwa

[Próba 4922b8c](https://github.com/Lipskus/MailLido/actions/runs/52894727780/job/163755027045) wykazała odpowiedź 400 przy zmianie hasła w oddzielnym procesie. Login i nowe hasło losowano wcześniej w tym samym formacie UUID. Test wysyła teraz najpierw login jako hasło, wymaga odmowy i wyczyszczenia pól. Następnie ponawia zmianę z innym alfabetem. Walidatory i ograniczenie liczby prób działają bez zmian.

### F2 · podziały ekranów i F3 · ponowne logowanie

[907f99e](https://github.com/Lipskus/MailLido/actions/runs/52893670795) przeszedł 512/512 testów prototypu. Na 390 i 1440 px dzwonek prowadzi do powiadomień, a lupa do pola wyszukiwania. Po odświeżeniu 58 z 59 ustabilizowanych par było identycznych. W 47 zmieniło się 8 pikseli, największa różnica w kanale wyniosła 2. Raport porównuje teraz także położenie dłuższych linii podziału ekranów i wierszy F1 oraz F2.

W [a62416b](https://github.com/Lipskus/MailLido/actions/runs/52895062639/job/163756125616) przeszły 3/3 próby odzyskiwania. Trzecia sprawdziła rozbieżne pola, odmowę dla loginu użytego jako hasło, poprawienie danych i ponowne logowanie po zmianie.

### F3 · A3 · otwarta sesja w drugim profilu

W a62416b przeszły próby ważności sesji i 2FA po zmianie hasła, wycofania zapisu przy błędzie dziennika oraz ponownego logowania. Kolejna próba sprawdza widoczną listę kontaktów w drugim profilu. CRM co 15 sekund sprawdza sesję bez przeładowywania formularza. Odmowa zamyka widok. Błąd połączenia ukrywa dane do ponownego sprawdzenia. Odpowiedź dotycząca poprzedniej sesji nie może zamknąć nowej.

### F2 · 47 · materiały w szybkiej odpowiedzi

Szybkie działanie proponowało ofertę Portu także w wątku innej firmy. Teraz lista dokumentów korzysta z uprawnień biblioteki i listy adresów właściwej dla oferty. Wybrana wersja i adres pozostają przy szkicu. Przed symulowanym wysłaniem następuje ponowna kontrola. Test na stronie trzeciej sprawdza brak cudzej oferty, plików prywatnych i kwarantanny, wybór prezentacji i ponowne otwarcie szkicu bez wysłania.

### F2 · pomiary sprzedaży i zakres sprzeciwu w 47

W 4922b8c przeszło 513 prób. Duże różnice na tablicy 29 spadły z 19,25% do 18,04%, a na liście 30 z 20,36% do 18,68%. Średnia dla 67 wynosi 13,81%. W 47 i pozostałych 58 próbach ustabilizowane obrazy były identyczne po powrocie. Szybki sprzeciw ma teraz wybór zakresu, powód, źródło i licznik pozycji z planu Porty. Własny zakaz całej poczty działa także w ręcznym edytorze i przy przekazaniu.

W [83f7454](https://github.com/Lipskus/MailLido/actions/runs/52895665486) przeszło 9/9 zadań, w tym 3/3 próby odzyskiwania. Otwarta lista kontaktów zniknęła w drugim profilu po zmianie hasła. API tego profilu odmówiło dostępu, a nowa sesja pozostała czynna.

### F2 · 01–04, 27, 30, 55 i 67

[475a9ee](https://github.com/Lipskus/MailLido/actions/runs/52895384920) przeszedł 513 testów wraz z odczytem linii z 67 par PNG. Na 55 podział wypadał przy 396 px zamiast 392 px, na 67 nagłówek tabeli zaczynał się przy 266 zamiast 253 px. Poprawiono kolumny, wysokości i odstępy. Na 27 dodano sortowanie odbiorców z zachowaniem identyfikatora, dowodu i zaznaczenia. W odizolowanej próbie odtworzenia kolejność jest stała. Wspólna belka korzysta z szerszego znaku i skorygowanych odstępów na dużym ekranie. Odbiór po ponownym pomiarze.

### F3 · U4 · równoległe ścieżki zmiany właściciela

W pilotażu oczekującej propozycji nie można ominąć przez starszy formularz, również po wskazaniu innej osoby. Przy decyzji ponownie sprawdzamy, czy istnieje niewygasła sesja Django. Do testów dodano wygaśnięcie i usunięcie sesji w trakcie propozycji, akceptacji, anulowania i odmowy. Wówczas starsza ścieżka v1 działała jednostronnie. Zmianę na dwustronne przyjęcie potwierdzono na 205ed19. Bez przełączenia produkcji na katalog próbny.

### F3 · A1 i U4 · czas ponowienia

W 30b05ac kontrola formatowania zatrzymała backend przed testami. Poprawiono dwa miejsca zgodnie z raportem Ruff. Przy ograniczeniu prób logowania CRM pokazuje bezpieczny czas ponowienia 5 minut. API podaje 300 sekund niezależnie od istnienia konta. Dodano dwie próby porównujące odpowiedź dla znanej i nieznanej nazwy.

### F2 · kontrola wariantów wszystkich 59 prób

W rejestrze znaleziono 216 odwołań do 101 różnych plików dodatkowych prób Playwright. Raport odczytuje wyniki bezpośrednio z uruchomienia. Dla każdej próby pokazuje odnośniki do tytułów i wierszy kodu z badanego commitu. Brak pliku w przebiegu, pominięcie testu i niestabilny wynik wymagają wyjaśnienia. Kontrola plików nie zastępuje oceny kompletności zachowań.

### F3 · U4 i A1 · wynik f6b3060

W [Foundation](https://github.com/Lipskus/MailLido/actions/runs/52897425447) przeszło 9/9 zadań, w tym 488 testów backendu, 16 CRM i 3 odzyskiwania. Sprawdzono cztery decyzje przy usuniętej i wygasłej sesji, próbę obejścia oczekującej propozycji przez v1 dla obu odbiorców oraz jednakową informację o czasie ponowienia logowania.

### F2 · pomiar 0f0a14f i ponowna próba 2FA

517/517 testów. Po ustabilizowaniu 59/59 identycznych par. Średnia dużych różnic F1–F2 wynosi 13,78%. Na 01 wynik zmienił się z 13,87% na 13,61%, na 02 z 15,85% na 15,16%, na 27 z 19,29% na 18,61%. Na 25 wzrósł o 0,10 p.p. Kontrola obejmuje też obie decyzje o sprzeciwie w 47 i sortowanie dowodów w 18.

W kolejnej wersji na 62 czas ponowienia wynika z liczby błędów, jak w Django. Odliczanie przeżywa odświeżenie i zmianę metody. Nie utrwalamy kodu. Skorygowano podziały na 27, 43, 55 i 67.

### F3 · A3 · wylogowanie pozostałych sesji

Użytkownik może odwołać pozostałe sesje po potwierdzeniu. Serwer sprawdza aktualność uwierzytelnienia i pomija bieżącą sesję oraz inne konta. Pojedyncze i zbiorcze odwołanie zapisują zdarzenia w tej samej transakcji. Próby obejmują anulowanie, błąd drugiego wpisu audytu, powtórzenie i próbę zmiany cudzego dostępu.

### F3 · A3 · potwierdzenie przed odwołaniem sesji

Po upływie pięciu minut użytkownik potwierdza tożsamość w widoku sesji i sam wskazuje operację ponownie. Potwierdzenie nie powtarza wcześniejszego żądania. Test Django wygasza czas uwierzytelnienia. Test przeglądarkowy podstawia jedną odmowę i wykonuje ponowne uwierzytelnienie oraz odwołanie na serwerze testowym. Poprawiono formatowanie próby innego użytkownika zgłoszone przez Ruff.

### F2 · 05 · wyszukiwanie na ekranie 58

Dodano trafność i porządek alfabetyczny w każdej grupie. Trafność preferuje dokładną nazwę i dopasowanie całego pola. Wybór pozostaje po powrocie z rekordu. Poprawiono też przypisanie testu dzwonka do próby 05, która otwiera ekran 58. Próba 58 dotyczy kalendarzy zewnętrznych. Skorygowano podziały paneli na ekranach 35, 40, 57 i 58 według ostatnich pomiarów.

### F3 · potwierdzenie A3 · 2a624bb

[Foundation](https://github.com/Lipskus/MailLido/actions/runs/52898707148) zakończyło 9/9 zadań, w tym 490 prób backendu, 16 CRM i 4 odzyskiwania. Sprawdzono potwierdzenie tożsamości bez automatycznego powtórzenia odwołania, anulowanie, brak dostępu do cudzych sesji, wycofanie zmian przy błędzie audytu oraz zgodność typów z API.

### F2 · kontrola raportu oraz regresja starszego importera

W 879d5d4 przeszło 517 testów, lecz powtórzona nazwa zmiennej przerwała raport wariantów. Rozdzielono listę brakujących ekranów i plików. W osobnym przebiegu starszy importer CSV po natychmiastowym odświeżeniu sporadycznie odczytywał poprzednią wartość. Edycja wiersza kończy teraz zapis przed wyjściem ze zdarzenia. Test nadal odświeża stronę natychmiast.

### F2 · 04 i 27 · kod oraz zadanie na telefonie

W 7f56ca5 nowy test czasu oczekiwania przeszedł, a wcześniejszy test klawiatury próbował zatwierdzić poprawiony kod jeszcze w czasie blokady. Teraz sprawdza odmowę przed końcem odliczania, zachowanie wpisanej poprawki i przyjęcie jej po odblokowaniu. Na 66 dodano obsługę strzałek, Home i End w zakładkach rozmowy. W szerokim układzie numer znajduje się obok kontaktu. Test wymaga zachowania notatki, wykonawcy i widocznego zapisu.

### F2 · powiązanie wszystkich 67 ekranów z asercjami

Rejestr wskazywał bezpośrednią kontrolę numeru na 48 ekranach. Trzy dalsze asercje już były w kodzie. Dodano 17 kontroli na pozostałych 16 ekranach, w tym dwie dla 23. Tabela pomiarów i mapa kontroli prowadzą do konkretnych prób oraz linii w kodzie. Raport sprawdza poprawność odnośników do asercji i obecność każdej zadeklarowanej wizyty w przebiegu danej próby. Przeliczono również odnośniki do 59 testów i powrotów.

### F2 · 13 i 26 · F3 · weryfikacja podstaw

W porównaniu duplikatów zmieniono szerokości pól, oznaczenie wyboru, odstępy i oś historii. W kolejce wspólna kolejność czasu obejmuje partie i odbiorców przed podziałem na strony. Zmiana kierunku wraca na stronę pierwszą, wpisy bez terminu pozostają na końcu. Dodano próbę odświeżenia i powrotu z następnej strony. Oczekuje na CI i ponowny pomiar.

[Foundation 9ebaf38](https://github.com/Lipskus/MailLido/actions/runs/52900307467) · 9/9. Potwierdzono 490 testów Django, 46 usługi publicznej, 16 CRM, 4 odzyskiwania i bezpieczeństwa sesji oraz próbę mTLS bez wysyłki. Zakres i granice opisuje [F3](product-pl/f3.md).

### F2 · wykryta regresja 58 i F3 · odczyt zapisanych przypisań

[Chromium 9ebaf38](https://github.com/Lipskus/MailLido/actions/runs/52900307482) · 520/520 testów, 67/67 odnośników do asercji i odwiedzin, 59 scenariuszy powiązanych ze 101 plikami, 363/363 testy tych plików. Powroty po ustabilizowaniu 59/59 identycznych. Kontrola widoczności nie przeszła na ekranie 58 przy 1440 i 1920 px. Przywrócono odstępy wyników, nadano sortowaniu własną szerokość i dodano szczegóły wykrytych problemów do logu. Pomiar oczekuje na powtórzenie.

W katalogu testowym porównanie zapisanych adresów, firm, właściciela i pól głównych z planem odbywa się w tej samej transakcji. Dodano osiem przypadków zmiany przypisania bez zmiany liczby rekordów.

### F2 · 04, 55, 67 i F3 · potwierdzenie kontroli przypisań

[Foundation ceebfe7](https://github.com/Lipskus/MailLido/actions/runs/52902008147) · 9/9 zadań, 498/498 Django, 46/46 usługa publiczna, 16/16 CRM i 4/4 odzyskiwanie. Osiem prób przypisań z błędną relacją przy poprawnej liczbie wierszy zakończyło się wycofaniem. Wymiana po mTLS nadal bez prób SMTP.

W agendzie po sortowaniu pozostaje otwarta ta sama sprawa ze szkicem, także przed pierwszym kliknięciem w wiersz. Zmieniono proporcje kolumn w ciemnym widoku oraz w tabelach i podsumowaniu kopii. Na telefonie po otwarciu pary przez menu pojedynczej kopii można wrócić do tego samego wiersza CRM lub EDGE. Dodano testy obu ścieżek, wynik przeglądarki w toku.

### F2 · 50 i 13

Dziennik umożliwia wybór obu granic daty lub jednej z nich, obiektu, wykonawcy, operacji i wyniku razem z tekstem. Odwrócony zakres zatrzymuje filtr i kieruje fokus do daty końcowej. Test obejmuje jeden dzień, pustą listę i sortowanie po przeładowaniu.

[Próba e9e4a5a](https://github.com/Lipskus/MailLido/actions/runs/52901378094) · 520 z 521. Przeszło sortowanie odbiorców. Nowa szerokość porównania na ekranie 13 spowodowała przycięcie ostatniego wiersza. Usunięto poszerzenie tabeli poza obszar przewijania i zmniejszono odstępy. Warunek pełnej widoczności pozostaje bez zmian.

### F2 · 48–49 · uprawnienia, aktywność i zaproszenie

Macierz roli pokazuje dodawane i odbierane prawa Ewy oraz wynik dla firm przed zapisem. Uprawnienie do wątku i skutki cofnięcia delegacji Adama są osobne. Zapisany szkic zaproszenia pokazuje „Nie wysłano”. Wysłana w symulacji wersja ma czas wystawienia. Ostatnia aktywność w wierszu użytkownika pochodzi z dziennika wykonawcy. Brak wpisu oznaczono kreską. Dodano sprawdzenie porzucenia zmian i rozszerzono próby zaproszeń o czas oraz przyjęcie. Weryfikacja w toku.

### F3 · 41, 42 i 59 · ponowne sprawdzenie przed kolejnym krokiem

W pilotażu katalogu drugi krok sprawdza spotkania i szanse tej samej osoby również pod drugim adresem. Nowa szansa, zmiana wersji objętej decyzją, wygrana i kolejne spotkanie wstrzymują udział. Dodano siedem przypadków z odbiornikiem lokalnym, kontrolą liczby prób i ponownym wywołaniem pracownika. Testy w toku.

### F2 · 74b2de1 · wyniki po poprawkach 13 i 58

[Prototyp](https://github.com/Lipskus/MailLido/actions/runs/52902931742) · 524/524, w tym 367 prób ze 101 plików powiązanych z 59 scenariuszami. Kontrola widoczności na 67 ekranach i czterech szerokościach przeszła. 33 pary różniły się bezpośrednio po odświeżeniu, po ustabilizowaniu 59/59 bez zmian. Zaktualizowano wszystkie wiersze pomiarów, w tym dziewięć dodatkowych stanów. Średnia dużych różnic względem F1 wynosi 13,77%, identycznych obrazów 0/67. Ekrany 13 i 67 nadal wymagają pracy nad układem. [Backend 5856520](https://github.com/Lipskus/MailLido/actions/runs/52903955563/job/163785156753) · 505/505 wraz z siedmioma dodatkowymi wariantami drugiego kroku.

### F2 · 20 · porównanie partii i historia kampanii

Porównanie pokazuje stan wersji 2, liczbę osób, rozpoczętych udziałów i osób z odpowiedzią. Dodatkowa partia ma niezależny licznik 0/20 albo 0/19 po pominięciu tłumaczenia. Podgląd prowadzi do kontroli przed zatwierdzeniem. Historia zapisuje czas pauzy, wznowienia, próbki dodatkowej partii, zatwierdzeń, startu i wyników w sesji prototypu. Dodano test powrotu po pauzie.

[Foundation cbafa6c](https://github.com/Lipskus/MailLido/actions/runs/52906968354) · 9/9 zadań, 505/505 backend, 46/46 usługa publiczna, 16/16 CRM i 4/4 odzyskiwanie. Testy drugiego kroku potwierdzają zatrzymanie po nowej rozmowie, spotkaniu lub zmianie szansy. Odbiornik działał lokalnie.

### F2 · 08 i 49–50

W segmencie wybierasz wszystkie warunki lub dowolny. Puste kryteria nie zwiększają dopasowania w trybie alternatywy. Grupa ręczna nadal wyznacza zakres. Widać liczbę warunków oraz osoby poza filtrem z przyczynami. Pojedynczy warunek można wyczyścić bez utraty pozostałych. Próba porównuje wynik z wartościami kolumn, zapis i powrót.

[Przebieg cea1573](https://github.com/Lipskus/MailLido/actions/runs/52903509705) · 524/525. Po porzuceniu zmian uprawnień test wskazał jednocześnie listę audytu i tabelę szczegółów. Ograniczono asercję do całej listy zdarzeń.

### F2 · 59 powiązań wariantów i zakres segmentu

Każdy z 59 wierszy ma odnośnik do definicji przynajmniej jednej dodatkowej próby. Raport porównuje lokalizację z wykonaniem Playwright i obejmuje wszystkie pliki testów przeglądarkowych z rejestru, także poza tabelą. Sprawdzono reakcję raportu na błędną linię i pominięty test. Dodatkowa próba 08 sprawdza, czy alternatywa warunków nie rozszerza grupy ręcznej ani nie nadpisuje zatwierdzonej listy. Wynik pełnego przebiegu w toku.

### F2 · porównanie w skali oryginału

Dodano do raportu odnośniki do porównania każdej pary z regulowanym podziałem. GitHub Actions sprawdza w Chromium 67 par i 9 dodatkowych stanów. Zmiany dotyczą raportu poza aplikacją. Na ekranach 13 i 67 skorygowano odstępy po pomiarze dolnej części tabel. Weryfikacja nowego przebiegu w toku.

### F2 · 08 i 38 · oddzielne listy oraz diagnostyka

[Próba 563ab11](https://github.com/Lipskus/MailLido/actions/runs/52905007039) · 526/527. Po dodaniu listy wykluczeń starszy test wyszukiwał każdą rozwijaną sekcję. Teraz sprawdza jednocześnie, że Marty nie ma w zatwierdzonej grupie DE i że jest wśród wykluczonych.

Raport operacyjny pokazuje przykładową pojemność głównej skrzynki i brak danych, gdy konto nie ma pomiaru. Zmiana okresu dotyczy wolumenu. Przejście do diagnostyki zachowuje wybrane konto i ostatni udany odbiór. Dodano sprawdzenie przejścia dla obu kont i powrotu do filtra.

### F2 · 41 · wymiana klucza integracji

Ekran symulacji pozwala wybrać dziesięć osobnych zakresów pracy na kontaktach, firmach, poczcie, kampaniach, sprzedaży i raportach. Domyślnie wszystkie są odznaczone. „Wymień” przygotowuje formularz z zakresem poprzednika i pustą datą. Stary klucz pozostaje aktywny do osobnego potwierdzenia. Test sprawdza ujawnienie sekretu raz, odczyt raportów na obu kluczach, odwołanie starego i odmowę dwóch nieprzyznanych operacji. To próba lokalna bez zmiany praw w API v1 lub katalogu testowym F3.

### F3 · przekazanie własności w v1

[Foundation przed zmianą](https://github.com/Lipskus/MailLido/actions/runs/52906968354) przeszło 9/9. Starszy endpoint pozwalał przekazać rolę bez akceptacji. Po zmianie POST `/api/v1/team/transfer/` zwraca 202 i identyfikator propozycji. Dotychczasowe klienty oczekujące natychmiastowej zmiany muszą obsłużyć ten stan. GET zwraca propozycje uczestnika. POST `/api/v1/team/transfer/resolve/` przyjmuje `offer` i `action` (accept, decline lub cancel). Tylko przyjęcie przez następcę zmienia role i kończy obie sesje. Oba API sprawdzają konkurencyjne propozycje pod blokadą organizacji. Zmiana wymaga migracji accounts 0008. Kontrakt i testy przeszły na 205ed19.

### F3 · przekazanie w CRM

W Zespole właściciel wybiera osobę i proponuje zmianę. W Sesjach następca sprawdza propozycje, odrzuca je lub przyjmuje. Po ponownym potwierdzeniu tożsamości trzeba samodzielnie powtórzyć czynność. Test dwóch przeglądarek sprawdza zamknięcie dialogu bez decyzji oraz zakończenie sesji po przyjęciu. Poprawiono dwa miejsca zgłoszone przez Ruff na 592db84. Czekamy na ponowny przebieg.

### F2 · pomiar cbafa6c

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/52906968364) · 530/530. Rejestr 59 scenariuszy obejmuje 452 testy ze 113 plików. Przeglądarka odczytała 76 par z porównywarki. Po odświeżeniu zmieniły się 33 obrazy, po ustabilizowaniu 59/59 bez zmian. Średni udział dużych różnic względem F1 wzrósł z 13,77% do 13,87%. Największy wzrost na 49 (+3,94 p.p.) i 41 (+1,72 p.p.). Kontrola 268 układów nie zgłosiła przesłonięć ani ucięć kontrolek. Odbiór wizualny otwarty.

### F3 · potwierdzenie przekazania własności

[Foundation 205ed19](https://github.com/Lipskus/MailLido/actions/runs/52908457676) · 9/9. Backend 508/508, CRM 16/16, odzyskiwanie i własność 5/5, usługa publiczna 46/46. Dwa profile Chromium potwierdziły utrzymanie obu sesji przy zamknięciu dialogu i ich zakończenie dopiero po przyjęciu. Sprawdzono kontrakt OpenAPI i typy TypeScript. Integracja potwierdziła 15 języków, ponowienie zdarzeń po awarii i brak prób SMTP. Bez wdrożenia na serwer.

### F2 · 49 · role i uprawnienia

Dodano wyszukiwanie członków po nazwie, adresie i roli, osobną kolumnę obszaru, tabelę dostępu do poczty i ścieżkę powrotu do zespołu. Test 35 sprawdza zachowanie niezapisanej zmiany Ewy podczas filtrowania. Pomiar po zmianie w toku.

### F2 · 41 · zakresy tokenu

Formularz zaczyna się na wysokości zakładek. Każdy z dziesięciu zakresów ma widoczny kod i opis. Szukanie po kodzie działa także w tabeli. Anulowanie wymiany czyści pola bez unieważnienia poprzedniego klucza. Test 22 sprawdza filtr i uprawnienia po anulowaniu. Kodów używa wyłącznie symulacja F2.

### F2 · 26 i 67 · kolejka i agenda

W kolejce przesunięto zaznaczenie do kolumny terminu, zmniejszono odstępy w szczegółach i zmieniono układ filtrów. Enter w wyszukiwaniu ma zachowywać fokus. W ciemnej agendzie dostosowano wysokość wierszy i odstęp od pola wyboru. Plan i dane pozostają wspólne z jasnym widokiem.

### F3 · 05, 31, 42 i 59 · zgodność źródeł przy przypisywaniu osób

Oprócz liczby i przypisania adresów oraz firm katalog testowy sprawdza imię, język, tagi i pola własne zapisanych osób. Przed zakończeniem transakcji porównuje źródłowe adresy, kontakty, notatki, blokady, sprzeciwy i powiązania linków z odbiorcami. Porównanie odbywa się w pamięci, bez pobierania sekretów linków. Dodano 16 przypadków zmiany danych przy zachowanych licznikach, po połowie w próbie wycofywanej i przy zapisie. [Backend 5f90536](https://github.com/Lipskus/MailLido/actions/runs/52910022815/job/163804967916) · 524/524.

### F2 · 55 · wspólne sortowanie pary

Oba nagłówki daty wskazują kierunek sortowania. Po użyciu Enter fokus wraca do tej samej tabeli. Próba 26 sprawdza zaznaczenie, kolejność i szczegóły po sortowaniu z obu tabel. Skorygowano ustawienie dat, etykiet weryfikacji i podział kolumn szczegółów.

### F2 · 41 · korekta wyboru uprawnień

[Przebieg a22cb60](https://github.com/Lipskus/MailLido/actions/runs/52909391956) wykrył dwa błędy testu 22. Opis trafił do argumentu zaznaczenia i włączał wszystkie zakresy. Po korekcie sprawdzono wygenerowany HTML (10 nazw, 0 zaznaczeń). Ponowna próba w Chromium w toku. Na [8077144](https://github.com/Lipskus/MailLido/actions/runs/52909135408) 531/531, duże różnice na ekranie 49 spadły z 14,93% do 13,49%.

### F2 · 27 · odmowa zapisu i konflikt na 67 trasach

Dwie próby prowadzą od szkicu przez wszystkie ekrany przy szerokości 360 px do ponownego odczytu po odświeżeniu. Sprawdzają ostrzeżenie, przycisk ponawiania z klawiatury, zachowanie obcej wersji i odzyskanie własnego wpisu po usunięciu przyczyny. Raporty retry-quota i retry-conflict nie zawierają treści szkicu. To test wspólnej pamięci karty. Nie sprawdza konfliktów biznesowych poszczególnych formularzy. Wynik w toku.

### F2 · 19 · tablica 29 i lista 30

Na tablicy wyrównano nagłówki i stopki kart, dodano ikony listy i ustawień etapów. W liście doszedł filtr źródła i obsługa Enter z powrotem do wyszukiwarki. Źródło wynika z przypisania oglądanej szansy do kampanii lub utworzenia z poczty. Nieprzypisane pozycje mają stan „Nieustalone”. Waluty pozostają rozdzielone.

[Foundation 5f90536](https://github.com/Lipskus/MailLido/actions/runs/52910022815) · 9/9, backend 524/524, CRM 16/16, odzyskiwanie i przekazanie 5/5, usługa publiczna 46/46. Próba integracji objęła 15 języków i wznowienie synchronizacji bez próby SMTP.

### F2 · 14, 39, 51 i 57 · dodatkowe warianty

- 14 · po zmianie wersji zastępczej na pominięcie odbiorcy kontrola poprzedniej partii musi wygasnąć.
- 39 · po wznowieniu odbioru Ewa z prawem do stanu skrzynki widzi postęp i liczbę bieżących spraw. Starszą wiadomość Marty może otworzyć dopiero po odrębnym udostępnieniu rozmowy. Cofnięcie dostępu zamyka podgląd.
- 51 · import uwzględnia cudzysłowy, separatory w nazwach i nowe wiersze wewnątrz pól. Próba ponawia tę samą partię jako TSV i sprawdza liczbę szkiców.
- 57 · po zamknięciu podglądu nie ma zadania. Zestaw obejmujący wyłącznie odebraną czynność nie może utworzyć innego obiektu.

Próby przeglądarkowe oczekują na wynik.

### F2 · pomiar e94bc43

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/52910991744) · 536/536 testów, w tym 458 z rejestru 59 scenariuszy. Po ustabilizowaniu 59/59 identycznych powrotów. W porównaniu z makietami 0/67 identycznych obrazów i 13,86% dużych różnic. We wszystkich 268 kontrolowanych układach przyciski i pola przeszły kontrolę widoczności.
Próba 22 potwierdziła domyślny brak zakresów, ich zachowanie przy wymianie i anulowanie bez cofnięcia starego klucza. Próba 27 przeszła dla obu rodzajów problemu z zapisem na 67 trasach. Po przywróceniu zapisu szkic przetrwał odświeżenie. To weryfikacja wspólnego mechanizmu pamięci, bez indywidualnych konfliktów każdego formularza.

### F3 · U4 · równoczesne żądania

Rozszerzono próby PostgreSQL o dwie propozycje tego samego właściciela z v1 i v2 oraz wyścig przyjęcia z anulowaniem w v1. Trzeci test wymusza awarię dziennika przy przyjęciu, sprawdza role i sesje po wycofaniu transakcji oraz ponawia decyzję. [Foundation bc670bc](https://github.com/Lipskus/MailLido/actions/runs/52912884603) · 9/9, backend 527/527.

### F2 · pomiary tabel i kart

[4ca25b3](https://github.com/Lipskus/MailLido/actions/runs/52911491735) · 537/537, w tym 459 z rejestru. Wzrost dużych różnic na 30 o 1,52 p.p. Zmieniono wysokość filtrów i nagłówka, szerokość pól kolejki 26 oraz odstępy kart 29. W 67 cofnięto ostatnią zmianę wysokości wierszy. Utrzymano zgodność kolejności z 04.

### F2 · 29 i 33 · opóźnione działania w drugiej karcie

Dopasowanie zarejestrowanego listu używa stałego identyfikatora. Dodanie nowszego wpisu przed potwierdzeniem nie powinno przesunąć decyzji na inny list. Potwierdzenie wcześniejszej odpowiedzi Ewy nie usuwa nowszego szkicu. Wątek i oś kontaktu korzystają z autora zapisanego przy odpowiedzi. Starsze wpisy bez tej informacji mają neutralny opis. Dodano dwie próby z zatrzymaniem i wznowieniem komunikatu w przeglądarce.

[Backend bc670bc](https://github.com/Lipskus/MailLido/actions/runs/52912884603/job/163814309114) · 527/527, w tym równoczesne propozycje oraz wycofanie zmian po awarii audytu.

### F2 · 14, 39 i 46 · kontrola stanu po akcji

[75d8cea](https://github.com/Lipskus/MailLido/actions/runs/52912125125) · 539/541. Próba 39 porównywała tekst dwóch elementów z różną obsługą końca linii. Próba 14 odczytywała poprzedni komunikat zamiast trwałego wyniku. Poprawiono odczyt liczby i ponowne sprawdzenie uruchomienia partii po odświeżeniu.

W próbie 46 przyjęta odpowiedź, nowy list, przekazanie i uzgodnione ponowienie obciążają dzienną pulę właściwej skrzynki. Przeliczenie nie obniża wykorzystania poniżej liczby przyjętych wiadomości. Wyczerpanie limitu zatrzymuje kolejną próbę. Nowa doba zeruje licznik. Bez transportu poza symulacją.

### F2 · próby 31, 42, 44 i 50

Po scaleniu kontaktu i rezygnacji starym linkiem sprawdzamy obie serie także po archiwizacji i przywróceniu. Ponowna kontrola przed przyjęciem rezerwacji uwzględnia pauzę kampanii, blokady oraz stan odbioru i uzgodnienia decyzji. Zegar przeglądarki uaktywnia kontrolę po 72 godzinach bez ręcznego wywołania. Cofnięcie importu testujemy z trzema niezależnymi późniejszymi zmianami.

[Próba bc670bc](https://github.com/Lipskus/MailLido/actions/runs/52912884786) dała 538/541. Poza przypadkami 14 i 39 nie odtworzono korekty adresu po szybkim przeładowaniu starszego formularza CSV. [Foundation 9c0952d](https://github.com/Lipskus/MailLido/actions/runs/52913603051) zakończone 9/9. Odbiór wizualny pozostaje otwarty.

### F2 · pomiar 9c0952d

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/52913603159) · 544/544 testów, w tym 466 z rejestru 59 scenariuszy. Po ustabilizowaniu 59/59 identycznych powrotów. W porównaniu z makietami 0/67 identycznych obrazów i 13,88% dużych różnic. We wszystkich 268 kontrolowanych układach przyciski i pola przeszły kontrolę widoczności.

### F2 · widok 16, lista 30 i powrót do korekty CSV

Przegląd par z [artefaktu bc670bc](https://github.com/Lipskus/MailLido/actions/runs/52912884786) objął 01–67. W widoku 16 brakowało zawartości do sprawdzenia układu czterech kolumn. Dodano oddzielny kosz wcześniejszych wiadomości demonstracyjnych z przywracaniem do rozmowy, bez zmiany jej folderu. Nowe usunięcie otwiera ponownie bieżącą listę. W 30 wycofano wymuszenie wysokości wiersza po wzroście dużych różnic o 1,27 p.p. Zmiany oczekują na pomiar.

W starym formularzu CSV ślad pokazuje pierwotną wartość już po wpisaniu, przed odświeżeniem. Przejście do korekty zachowuje teraz element formularza. Test sprawdza jego ciągłość i wartość przed przeładowaniem oraz korektę po przeładowaniu. Na 9c0952d wcześniejszy test przeszedł bez odtworzenia usterki.

### F3 · potwierdzone na 9c0952d

9/9 zadań, backend 527/527, usługa publiczna 46/46, CRM 16/16 i odzyskiwanie 5/5. Wszystkie trzy kontrole integracyjne przeszły. Obejmują m.in. sprzeciw przy niedostępności CRM oraz wznowienie synchronizacji bez prób SMTP. Katalog v2 pozostaje w konfiguracji testowej.

### F2 · 14 i 22, F3 · odczyt historii

W oknie wiadomości rozdzielono DW i UDW, rozszerzono kartę i historię adresata o jego zadania, notatki i wysłane listy. Zmiana adresu przełącza kontekst. W edytorze kroku wybór PL/DE oraz A/B przełącza temat, treść i podgląd tekstowy. Każda kombinacja zachowuje własny szkic po odświeżeniu. Zapis alternatywy nie podmienia wspólnej wersji PL-A ani nie dopuszcza jej do partii. To nie jest eksperyment na rzeczywistych adresatach.

W F3 kontrola migracji obejmuje rolę w firmie i odczyt historii dla każdej osoby. Dodano 12 prób przerwania transakcji po zmianie historii oraz przypadek bez firmy. Oczekują na wynik PostgreSQL.

### F2 · 28 i 45, F3 · odczyt historii w PostgreSQL

[Prototyp dce28df](https://github.com/Lipskus/MailLido/actions/runs/52914582660) przeszedł 548/548 testów. W rejestrze 59 scenariuszy jest 470 testów, stabilne powroty są zgodne w 59/59 przypadków. [Foundation](https://github.com/Lipskus/MailLido/actions/runs/52914582688) zakończyło się powodzeniem. [Próby backendu abb56e1](https://github.com/Lipskus/MailLido/actions/runs/52915801238/job/163823892858) przeszły 540/540, w tym 13 nowych przypadków historii powiązań.

W 28 wyszukiwanie obejmuje treść i nazwę szablonu oraz jego szkic. Dodano porządkowanie, kolekcję wersji roboczych i porównanie z wersją zapisaną. W 45 podgląd pokazuje skutek rezerwy jeszcze przed zapisem. Rozróżnia przyznany wgląd w obciążenie i stan odbioru od dostępu do pojedynczej rozmowy. Instrukcja diagnostyki odwołuje się do wybranej skrzynki. Kontrola widoków w toku.

### F2 · pomiar 76b4600

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/52915302865) · 549/549 testów, w tym 471 z rejestru 59 scenariuszy. Po ustabilizowaniu 59/59 identycznych powrotów. W porównaniu z makietami 0/67 identycznych obrazów i 13,95% dużych różnic. We wszystkich 268 kontrolowanych układach przyciski i pola przeszły kontrolę widoczności.

### F2 · 04, 40 i 67 · F3 · potwierdzenie abb56e1

W obu motywach numer w szczegółach agendy otwiera okno zapisu wyniku bez połączenia, a adres prowadzi do właściwej rozmowy. W 67 zmieniono rozstaw ikon, priorytetów i danych kontaktowych oraz wysokość tytułu, bez zmiany kolejności spraw. W 40 dodano filtrowanie integracji, opis zakresu każdej pozycji i zapis czasu faktycznych prób symulacji w strefie Warszawy. Ostatni wynik pozostaje widoczny oddzielnie od sumy zdarzeń.

[Foundation abb56e1](https://github.com/Lipskus/MailLido/actions/runs/52915801238) przeszło 9/9. Odczyt historii po przypisaniu osób pozostaje częścią testowej transakcji v2.

### F2 · pomiar i poprawki 10, 16, 30

Przywrócenie starszego listu i korekta CSV przeszły w Chromium. Ponowny przegląd 16 wykazał, że po wypełnieniu kolumn różnica wzrosła z 12,58% do 16,19%. W 30 wzrosła z 19,96% do 20,58%. Zostawiono działający kosz, dodano przejścia między folderami w nagłówku, dostrojono odstępy na liście oraz wysokość wierszy w 30. Te zmiany wymagają kolejnego pomiaru.

Historia w 10 obejmuje wykonane operacje mapowania, przetwarzania, poprawiania danych oraz przygotowania i pobrania eksportu. Filtr czasu rozróżnia ostatnie 24 godziny, 7 i 30 dni. Wpisy bez znanej daty pozostają w pełnej historii.

### F2 · 09 i 22, F3 · przekrojowe próby 31, 42 i 59

[Prototyp abb56e1](https://github.com/Lipskus/MailLido/actions/runs/52915801247) przeszedł 550/550 prób, w tym 472 z rejestru scenariuszy. Osobne treści PL/DE A/B wróciły po odświeżeniu bez podmiany wspólnej wersji. Na 09 doszedł zapis, wybór i usunięcie nazwanego schematu oraz przejście do pola wklejania. Schemat zawiera jedynie przypisania kolumn. Dane, opiekun oraz zatwierdzenie importu pozostają osobne.

Do CI trafiły cztery próby od importu v1, przez podgląd i zapis mapowania v2, do obsługi sprzeciwu ze starego linku po kontroli kolejki. Dla promocji i newslettera testujemy zarówno dwa adresy jednej osoby, jak i dwie różne osoby o tym samym imieniu. Bez ruchu SMTP poza pętlą lokalną.

### F2 · 12, 23 i 28 · F3 · potwierdzenie starego linku

[Prototyp 97545d4](https://github.com/Lipskus/MailLido/actions/runs/52916183734) dał 551/552. Po porównaniu szkicu test oczekiwał przycisku występującego tylko w pustej kolekcji. Próba korzysta teraz z widocznej pozycji „Wszystkie” w kolekcjach. W 12 dodano powód blokady, przejście do archiwum i eksport widocznych wierszy z ponowną kontrolą delegacji. W 23 bezwzględny zakaz obowiązuje już przy ocenie wyjątku. Podgląd korzysta z bieżących danych osoby, odbioru i usługi rezygnacji.

[Backend f157bf0](https://github.com/Lipskus/MailLido/actions/runs/52917366602/job/163829022034) przeszedł 544/544. Potwierdzono rozróżnienie drugiego adresu od innej osoby o tym samym imieniu po przeniesieniu i po dwukrotnym uzgodnieniu sprzeciwu. Odbiornik wyłącznie lokalny.

### F3 · U4 i F2 · 48, 59, 64

Przekazanie własności mogło pozostawić zaproszenie administratora w stanie oczekującym. Po powrocie własności stary link mógł ponownie działać. Akceptacja w v1 i v2 wycofuje zaproszenia poprzedniego właściciela do roli administratora, zachowuje pozostałe oraz zapisuje decyzję w dzienniku. Informacja przed potwierdzeniem jest w CRM oraz prototypie. Testy obejmują przyjęcie, powrót własności, odmowę, anulowanie, awarię dziennika i otwarcie starego linku w Chromium.

[Foundation 82d06ae](https://github.com/Lipskus/MailLido/actions/runs/52918118480) · przeszło 9/9 zadań, w tym 549 prób backendu. Powrót własności do nadawcy nie przywraca wycofanego zaproszenia administracyjnego. Anulowanie propozycji i przerwanie transakcji zachowują uprawnienia. Test integracji potwierdził ponowienie dwóch sprzeciwów bez prób SMTP.

### F2 · kosz i wersje szablonów

16 · filtr 7 lub 30 dni względem 14 stycznia w przykładowym archiwum. Zmiana zakresu zachowuje wcześniejszy wybór po powrocie. Przejście do poczty wskazuje rozmowę nadawcy. 28 · podział listy na nazwę, język, wersję i datę zapisu, sortowanie od najnowszego zapisu. Data i godzina dotyczą strefy Warszawy. Starsze wersje bez czasu mają kreskę. Próby dodano do plików f2-archive i f2-template-history. Wynik wymaga sprawdzenia.

### F2 · decyzje i raport skrzynki · F3 · zaproszenia w toku

36 · kolejka, wykonania i błędy mają osobne widoki. Wpis zachowuje osobę podejmującą decyzję oraz ówczesnego wykonawcę i termin zadania. 38 · filtr wykonawcy dotyczy obciążenia telefonami. Wykres podaje sumy dla skrzynki i okresu. W F3 usunięto powtórny wpis o cofnięciu tego samego zaproszenia. Dodano trzy próby przekazania własności w trakcie rejestracji przez API i ponowienie cofnięcia. Wyniki w trakcie weryfikacji.

### F2 · kontrola rzeczywistych wpisów STOP i skali wykresu

[939627a](https://github.com/Lipskus/MailLido/actions/runs/52917739531) · 558/559. Próba 16 odczytała opcję filtra STOP przed potwierdzeniem. Pięć asercji na ekranie 12 sprawdza teraz treść tabeli. Po potwierdzeniu wymagana jest jedna decyzja STOP ze źródłem Rezygnacja. Ekran 54 ma skalę 0–100%, wspólną z eksportem diagnostycznym. Dotąd wartość 41% zajmowała 68% wysokości wykresu. Dodano porównanie siedmiu punktów dla każdego z trzech okresów i kontrolę pól eksportu.

[Backend 0551340](https://github.com/Lipskus/MailLido/actions/runs/52919140343/job/163834772542) · 553/553, w tym trzy role przy zmianie właściciela podczas rejestracji i jednokrotny zapis wycofania zaproszenia.

### F3 · oddzielenie skrzynki ogólnej przy przenoszeniu adresów

[Foundation 0551340](https://github.com/Lipskus/MailLido/actions/runs/52919140343) · 9/9 zadań, 553 testy backendu, 46 usługi publicznej, 16 CRM, 5 odzyskiwania. Po uzgodnieniu dwóch sprzeciwów w teście integracji kolejka pozostała wstrzymana bez prób SMTP.

Kolejna kontrola obejmuje dane firm przypisanych do adresów, ich skrzynki ogólne, tożsamości, sprzeciwy, blokady i powiązania linków. Adres ogólny nie wchodzi do liczników adresów osobistych. Każda nowa osoba wymaga dokładnie jednego wpisu o mapowaniu z właściwym operatorem i celem. 18 prób sprawdza skutki rozbieżności w podglądzie i zapisie katalogu testowego.

### F2 · 55–56 · wynik przypisany do pary kopii

Obie tabele otrzymują datę i godzinę ostatniej kontroli pary w strefie Warszawy. Oś odtwarzania pokazuje niezgodność, częściowe porównanie i wynik sprawdzenia usunięć oraz prób wysyłki. Zmiana dziennika usuwa poprzedni wynik i jego godzinę. Zgodność w izolacji nie uruchamia kolejki. Próba 26 obejmuje przejście między ekranami, odświeżenie i zmianę dnia w Warszawie.

[Foundation 21b5501](https://github.com/Lipskus/MailLido/actions/runs/52919694003) · 9/9 zadań. Przeszło 577/577 testów backendu z 18 przypadkami rozbieżności w danych firmy i dzienniku, 46/46 usługi publicznej, 16/16 CRM i 5/5 odzyskiwania. Integracja potwierdziła uzgodnienie bez SMTP.

### F2 · pierwsza instalacja i powrót do blokad

Na zrzucie 60 z [b4aa8b9](https://github.com/Lipskus/MailLido/actions/runs/52918735898) wskaźnik wyboru zasłaniał pierwsze litery obu opcji. Zmieniono odstęp i dodano kontrolę fragmentu tekstu względem krawędzi kółka przy 360, 390, 1440 i 1920 px. Instalacja sprawdza strefę czasową i dokładne powtórzenie hasła, także ze spacją na końcu. Po odświeżeniu prób 09, 16, 25 i 50 kontrolowany jest powód STOP w wierszu osoby.

### F2 · 01 i 03 · folder oraz historia kampanii

01 · wyszukiwanie rozmów według osoby, firmy, tematu i adresu w aktualnym folderze wybranej skrzynki. Przejście do wątku zachowuje wybór skrzynki. 03, 20, 37 · historia Portów otwierana w oknie z czasem warszawskim i wykonawcą. Wstrzymanie i wznowienie udziałów zapisuje liczbę zmienionych i pominiętych odbiorców. Nowe próby w f2-ledger sprawdzają powrót do szkicu, filtra, strony i zaznaczenia.

[0551340](https://github.com/Lipskus/MailLido/actions/runs/52919140278) · przeszły próby historii automatyzacji i filtra obciążenia. Łącznie 563/564, pozostał błąd odczytu STOP z opcji filtra. Poprawkę zawiera afd62aa.

### F2 · 02, 04 i 67 · jedna rozmowa telefoniczna

Szkic wyniku rozmowy zapisuje się przy wybranym kontakcie. Po zamknięciu okna można kontynuować na karcie i w obu motywach planu dnia. Zapis wyniku usuwa szkic telefonu i zachowuje osobną notatkę. Karta pobiera autora i czas z danych wpisu. Przy braku metadanych pokazuje opis bez domniemanego autora. Do tabeli prób dodano odnośniki do nowych wariantów. Trwa weryfikacja w Chromium.

### F2 · raport operacyjny na telefonie

[afd62aa](https://github.com/Lipskus/MailLido/actions/runs/52919477157) i [21b5501](https://github.com/Lipskus/MailLido/actions/runs/52919694001) · 565/565 testów, 487 z rejestru. W obu przebiegach próba 16 przeszła, ale kontrola wizualna zatrzymała zadanie. Ekran 38 przy szerokości 360 px zostawiał 104 px na podpis i pole wyboru wykonawcy. Przy 390 px pozostawały 134 px. Podpis przeniesiono nad listę. Nowa próba mierzy liczbę wierszy tekstu, odstęp i prawą krawędź pola. Do czasu potwierdzenia pozostaje poprzedni pełny wynik.

### F2 · terminy na 04 i 67, obciążenie na 38

Wybór „Termin” porządkuje zadania w obrębie grupy według daty i godziny. Ten sam sposób porównania stosuje się do najbliższego terminu. Wcześniej porównanie napisów stawiało 1 lutego przed 24 stycznia. Próba obejmuje obydwa formaty daty, utrzymanie szkicu i wybranego telefonu po zmianie motywu. Na 67 zmieniono wysokość wierszy i pola zaznaczenia. Na 38 zmniejszono pionowe odstępy na dużych ekranach.

[7f79470](https://github.com/Lipskus/MailLido/actions/runs/52919945908) · 566/566 testów, w tym godzina próby obu kopii i jej wycofanie. W tym przebiegu nadal występuje podział podpisu na ekranie 38. Poprawkę sprawdza [2123668](https://github.com/Lipskus/MailLido/actions/runs/52921336916).

### F2 · wyszukiwanie i szablon w korespondencji

[2868655](https://github.com/Lipskus/MailLido/actions/runs/52920795413) i [7e54b13](https://github.com/Lipskus/MailLido/actions/runs/52921045869) wykazały brak powrotu do lupy po Esc przy wpisanym zapytaniu. Obsługa Esc zamyka okno i ustawia fokus przy wyszukiwaniu. W historii kampanii zachowano zaznaczenie i stronę odbiorców. Zapisany szkic telefonu jest wspólny dla karty i planu dnia.

14 → Szablony · można obejrzeć aktualną wersję, wrócić do listy, anulować i wstawić kopię na końcu wiadomości. Wstawienie nie zmienia adresów, załączników ani roboczej wersji w bibliotece. Bez wysłania. Dodano próbę w f2-template-history.

### F2 · 13, 26 i 30 oraz F3 · 06 i 31

- 13 · Po scaleniu widoczne jest osobno źródło wybranego stanowiska i liczby miejsc. Pozostałe wartości trafiają do historii. Obydwa adresy i ograniczenia pozostają widoczne.
- 26 · Poprzedni i następny dzień roboczy oraz powrót do tygodnia. Podział miejsc i wykorzystanie rezerwy odpowiadają wybranemu dniowi. Zmiana daty nie zmienia kolejki.
- 30 · Panel ustawień lejka można zamknąć na dużym ekranie. Po wyborze szansy wraca właściwy szkic prognozy. Zapis i odrzucenie są oddzielne. Kwoty i prawdopodobieństwa w tabeli zmieniają się dopiero po zapisie.
- F3 · Katalog próbny sprawdza przed zapisem i przy odczycie wyniku, czy adres osoby nie figuruje jednocześnie jako skrzynka firmy. Konflikt wycofuje całą operację. Dodano sześć przypadków dla podglądu i zapisu.

[6f67bc9](https://github.com/Lipskus/MailLido/actions/runs/52922601766) · 574/574 testów. Wyszukiwanie po Esc przywraca fokus, wstawianie szablonu zachowuje szkic. Weryfikacja etykiety wykonawcy na ekranie 38 przeszła przy 360 i 390 px. [Foundation](https://github.com/Lipskus/MailLido/actions/runs/52922601776) · 9/9 zadań, 571 testów backendu, 46 usługi publicznej, 16 CRM i 5 odzyskiwania.

### F2 · pomiar 6f67bc9

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/52922601766) · 574/574 testów, w tym 496 z rejestru 59 scenariuszy. Po ustabilizowaniu 59/59 identycznych powrotów. W porównaniu z makietami 0/67 identycznych obrazów i 14,04% dużych różnic. We wszystkich 268 kontrolowanych układach przyciski i pola przeszły kontrolę widoczności.

Największe wzrosty względem 76b4600 dotyczą 45 (+2,01 pp.) i 16 (+1,76 pp.). Ekrany 38 i 60 poprawiły się o 0,38 i 0,59 pp. Pomiar obejmuje również inne dane i obowiązkowe odstępstwa F1. Zmiany po 6f67bc9 sprawdzają [prototyp ca6dcbf](https://github.com/Lipskus/MailLido/actions/runs/52924555395) i [Foundation ca6dcbf](https://github.com/Lipskus/MailLido/actions/runs/52924555493).

### F2 · 16 i 45 · F3 · kontrola adresów

16 · W koszu można zaznaczyć widoczne listy i przed przywróceniem sprawdzić nadawcę, dzień i temat. Podgląd innego listu zachowuje zaznaczenie, zmiana zakresu je czyści. Każdy list wraca do własnej rozmowy. W panelu po prawej usunięto powtórzone nagłówki tabel.

45 · Ścieżka skrzynki nad tytułem, status i pasek obok etykiety, liczba pobranych wiadomości oraz kolejne kroki naprawy. Próba czterech partii po 300 z odświeżeniem po każdej. Lokalnie w Chromium przeszło 37/37 prób w czterech plikach dla 13, 16, 26, 30 i 45. Pełny pomiar 67 ekranów jest liczony w GitHub Actions.

[Foundation ca6dcbf](https://github.com/Lipskus/MailLido/actions/runs/52924555493) · 9/9 zadań i 577/577 testów backendu. Zaliczone konflikty adresu osoby ze skrzynką firmy przed mapowaniem i w jego trakcie.

### F2 · pomiar ca6dcbf

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/52924555395) · 577/577 testów, w tym 499 z rejestru 59 scenariuszy. Po ustabilizowaniu 59/59 identycznych powrotów. W porównaniu z makietami 0/67 identycznych obrazów i 14,03% dużych różnic. We wszystkich 268 kontrolowanych układach przyciski i pola przeszły kontrolę widoczności.

### F2 · wspólna nawigacja i lejek sprzedaży

W nawigacji desktopowej aktywny moduł ma mocniejsze wyróżnienie od pozostałych. Na 29 liczba szans jest pod etapem, a każdy etap ma osobne sumy dla walut. Po zamknięciu panelu na 30 można go ponownie otworzyć z tablicy przez „Ustaw etapy”. Licznik etapu na 30 filtruje listę po zmianie kolejności, z zachowaniem filtra waluty. Po ponownym kliknięciu wracają wszystkie etapy.

Lokalne porównanie w tym samym Chromium obejmuje 67 tras. Udział dużych różnic spadł na 60 ekranach ze wspólną belką. W 53, 60–64 i 66 pozostał bez zmian. W 29 spadł z 17,26% do 15,90%, a w 30 z 19,35% do 19,02%. Lokalny raster fontu różni się od GitHub Actions. Oficjalne liczby w tabeli pochodzą nadal z artefaktu CI.

### F2 · 01, 53 i 60–66 · F3 · 05 i 22

[Prototyp a8d6998](https://github.com/Lipskus/MailLido/actions/runs/52925352455) · 579/579, w tym 501 testów przypisanych do rejestru. [Foundation a8d6998](https://github.com/Lipskus/MailLido/actions/runs/52925352532) · 9/9. Obejmuje kosz i synchronizację. Późniejsze zmiany mają oddzielne przebiegi.

01 i 66 · Własna etykieta i oznaczenie ważnej rozmowy współdzielone przez mobilną i szeroką pocztę. Nie zmieniają szkicu telefonu ani innego wątku. W 53 i 60–64 poprawiono odstępy, położenie nagłówków i przycisków. W 66 poprawiono wysokość belki i położenie kontaktu.

Lokalne porównanie dwóch serii zmian w tym samym Chromium i przy wymiarach makiet obejmuje 67 tras. Przed zmianami nawigacji, sprzedaży, logowania i rozmowy średnia dużych różnic wyniosła 13,32%, po nich 13,20%. Spadek odnotowano na wszystkich 67 trasach. Wynik nie oznacza odbioru. Liczby w tabeli pochodzą z odrębnego pomiaru w CI.

F3 · Dodatkowa kontrola na końcu odczytu katalogu i eksportu. Dodano pięć przypadków utraty uprawnień w trakcie składania odpowiedzi i próbę przypisania CSV z v1 z odczytem historii w v1 oraz kontrolą widoczności osób w obu sesjach v2. [Zakres prób](product-pl/f3.md).

### F2 · pomiar a8d6998

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/52925352455) · 579/579 testów, w tym 501 z rejestru 59 scenariuszy. Po ustabilizowaniu 59/59 identycznych powrotów. W porównaniu z makietami 0/67 identycznych obrazów i 14,01% dużych różnic. We wszystkich 268 kontrolowanych układach przyciski i pola przeszły kontrolę widoczności.

W a8d6998 udział dużych różnic spadł na ekranie 16 o 1,83 pp. i wzrósł na 45 o 0,17 pp. [Backend f4721fc](https://github.com/Lipskus/MailLido/actions/runs/52927259538/job/163861249390) · 583/583, w tym cofnięcie dostępu w trakcie odczytu i przeniesienie kontaktów z wycofaniem. W próbie 59 dodano ponowne sprawdzenie uprawnień i blokad adresatów po odpowiedzi usługi publicznej. Piętnaście nowych przypadków z odbiornikiem lokalnym.

### F2 · historia skrzynki i układ 45, 55, 67 · F3 · druga transakcja

- [Prototyp aaf63cb](https://github.com/Lipskus/MailLido/actions/runs/52926286531) · 580/580, w tym 502 testy z rejestru scenariuszy.
- 45 · nazwa i ostatni udany odbiór przy adresie, osobne kolumny folderów i odbioru Reply-To. Historia partii podaje zakresy oraz czas warszawski. Próba 39 przełącza dwie skrzynki, otwiera list i sprawdza liczniki po odświeżeniu.
- 55 i 67 · skorygowane rozstawy kolumn, wierszy i nagłówków na dużych ekranach. Pozostają różnice danych i statusów względem PNG, w tym rozbieżność kopii przywracanej w próbie 26.
- [Foundation 809e1bf](https://github.com/Lipskus/MailLido/actions/runs/52927616691) · 9/9 zadań, 655/655 testów backendu, 46/46 usługi publicznej, 16/16 CRM, 5/5 odzyskiwania. Ponowienie mTLS i 15 języków bez prób SMTP. Dodano trzy osobne próby cofnięcia uprawnienia w drugiej transakcji PostgreSQL.

### F2 · opiekun w katalogu · F3 · blokada uprawnienia skrzynki

- [Prototyp 809e1bf](https://github.com/Lipskus/MailLido/actions/runs/52927616665) · 581/581, rejestr obejmuje 503 testy w 113 plikach. Ten sam wynik na [f4721fc](https://github.com/Lipskus/MailLido/actions/runs/52927259499).
- 05, próba 08 · zmiana opiekuna pokazuje imienną listę osób i liczbę zaznaczeń poza filtrem. Ukryte wiersze zachowują opiekuna i zaznaczenie. Karta i poczta pokazują zmianę bez przenoszenia zadań, uprawnień ani szans. Korekta odstępów nad listą i wierszy firm na 06.
- [Backend da2b98f](https://github.com/Lipskus/MailLido/actions/runs/52928715829/job/163866007686) · 598 przeszło, 3 błędne założenia testu o możliwości zapisu przy blokadzie. Poprawione przypadki PostgreSQL rozdzielają zmianę przed kontrolą od próby uzyskania zajętej blokady i ponowienia po zakończeniu transakcji.

### F2 · pomiar 809e1bf

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/52927616665) · 581/581 testów, w tym 503 z rejestru 59 scenariuszy. Po ustabilizowaniu 58/59 par było identycznych. W próbie 13 zmieniło się 8 pikseli na zaokrągleniu przycisku „Bieżące”, maksymalnie o 2 na kanał. W porównaniu z makietami 0/67 identycznych obrazów i 13,90% dużych różnic. We wszystkich 268 kontrolowanych układach przyciski i pola przeszły kontrolę widoczności.

Względem a8d6998 udział dużych różnic spadł na wszystkich 67 ekranach. Średnia spadła z 14,01% do 13,90%. Po odświeżeniu w 59/59 próbach zgadzała się kontrolowana zawartość. Różnice względem makiet pozostają otwarte.

### F2 · 13 i 26 · F3 · przypisanie pracodawcy

[Foundation 7b48eea](https://github.com/Lipskus/MailLido/actions/runs/52929316983) · 9/9. [Backend](https://github.com/Lipskus/MailLido/actions/runs/52929316983/job/163867982083) · 604/604. Trzy rodzaje kampanii sprawdzono przy zmianie uprawnień przed kontrolą i przy zablokowanym wierszu w drugiej transakcji. Usługa publiczna 46/46, CRM 16/16, odzyskiwanie i własność 5/5. Powtórzenie zdarzeń i 15 języków bez prób SMTP.

- 13 · odstępy w porównaniu i wierszach z decyzją. 26 · wyższe wiersze partii i mniejsze odstępy przy skrzynkach. Przejście na inny dzień i powrót do tygodnia zachowują zastosowane filtry. „Wszystkie” czyści zakres. Licznik wyników dotyczy odbiorców widocznych po filtracji.
- Katalog testowy · wykrycie konfliktu nazwy pracodawcy i powiązania firmy przed zapisem. Kontrola odczytu po zapisie wykrywa telefon lub kraj dodane bez źródła w v1. Dziesięć nowych prób w podglądzie i zapisie.

### F2 · zaproszenia 48 · F3 · ponowne sprawdzenie powiązanych adresów

[Backend ba1f2f4](https://github.com/Lipskus/MailLido/actions/runs/52930042004/job/163870338701) · 614/614, w tym 10 prób spójności pracodawcy i danych osobowych. [Prototyp da2b98f](https://github.com/Lipskus/MailLido/actions/runs/52928715825) · 582/582, w tym 504 testy z rejestru scenariuszy.

- Na ekranie 48 szkic można usunąć po potwierdzeniu. Poprzednie zaproszenie zachowuje adres i termin. Czas wystawienia i wygaśnięcia jest podany dla Warszawy, z uwzględnieniem zmiany czasu w trakcie 48 godzin. Dopasowano nagłówek, odstępy i szerokości kolumn zespołu.
- Próby 31, 42 i 59 · sprawdzenie pozostałych adresów tej samej osoby po odpowiedzi publicznej. Dwanaście przypadków dla trzech rodzajów kampanii i czterech zmian danych.

### F2 · 18–19, 21, 27, 32 · F3 · odczyt po zmianie połączenia

- [Foundation 8bea18a](https://github.com/Lipskus/MailLido/actions/runs/52930617402) · 9/9. Backend 626/626, usługa publiczna 46/46, CRM 16/16, odzyskiwanie i własność 5/5, ponowienie zdarzeń i 15 języków. [Prototyp 7b48eea](https://github.com/Lipskus/MailLido/actions/runs/52929317357) · 583/583, w tym 505 z rejestru scenariuszy.
- 18–19 · powrót z formularza zachowuje filtry. Po zapisie wybrany jest właściwy szkic, a niezgodne z nim filtry zostają wyczyszczone. Postęp pokazuje procent oraz ułamek. 21 i 27 · korekta odstępów w tabeli kwalifikacji, w szczegółach wyniku i w historii SMTP.
- 32 · „Nowe zadanie” otwiera wybór osoby bez istniejącego telefonu. Przypisanie drugiej rozmowy nie nadpisuje pierwszego zadania. Zaktualizowano wysokości wierszy i nagłówków grup.
- F3 · rozszerzenie próby przypisania po imporcie CSV o zatwierdzenie, powrót do API v1 i świeży odczyt późniejszej decyzji po ponownym połączeniu z PostgreSQL.

[Prototyp ba1f2f4](https://github.com/Lipskus/MailLido/actions/runs/52930042063) · 584/584, w tym 506 testów z rejestru 59 scenariuszy. Kolejny zestaw lokalny 51/51, bez sygnałów o przesłoniętych kontrolkach na 67 trasach przy 360, 390, 1440 i 1920 px.


### 31.12.2026 · Odnośniki, zaproszenia i blokada odpowiedzi

W F2 dostęp Ewy do rozmowy Marty na 01–02 nie otwiera już tej rozmowy pod adresem innego rekordu. Zadanie 32 z numerem Klausa nie daje dostępu do korespondencji. Pełna blokada po przygotowaniu odpowiedzi zatrzymuje obie próby w drugim profilu, także po przeładowaniu, z zachowaniem szkicu. Test 48 sprawdza osobno wystawienie i wygaśnięcie zaproszenia po błędzie w [przebiegu 8bea18a](https://github.com/Lipskus/MailLido/actions/runs/52930617370). Lokalnie przeszły 33/33 próby. Pełny przebieg F2 do sprawdzenia.

W F3 Foundation 7b9a370 potwierdziło w PostgreSQL odczyt po zatwierdzeniu migracji CSV i ponownym połączeniu, zachowanie historii v1, izolację drugiego użytkownika i blokady poszczególnych adresów. Trasy pilota v2 nadal są wyłączone w konfiguracji produkcyjnej.

### 31.12.2026 · Wersje robocze i zmiana przypisania adresu

- F2 · 35 i próba 21. Dodano wyszukiwanie i filtr wyzwalaczy, zapis i edycję szkiców oraz komunikaty wewnątrz formularza. Szkic nie uruchamia reguły. Komunikat o archiwizacji trafia do powiadomień aplikacji. Poprawiono też odstępy na 30, 57 i 67.
- [Przebieg 7b9a370](https://github.com/Lipskus/MailLido/actions/runs/52931623228) zakończył się wynikiem 586/587. Jedyny błąd dotyczył obu terminów w teście 48. Poprawka jest w aafb67d. [Foundation aafb67d](https://github.com/Lipskus/MailLido/actions/runs/52932534660) przeszło 9/9 zadań, w tym 627 testów backendu.
- F3 · w pilocie v2 związano decyzję o wiadomości z konkretną osobą. Sześć przypadków zmiany przypisania adresu oczekuje na CI. Zmiana unieważnia decyzje pilota sprzed rozszerzenia weryfikacji. Bez uruchamiania pilota w produkcji.

Lokalnie przeszło 21/21 prób listy szans, etapów i reguł wraz z kontrolą widoczności na 360, 390, 1440 i 1920 px. Brak zgłoszeń dla 268 układów. To nie jest odbiór wizualny.

### F2 · pomiar aafb67d

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/52932534726) · 590/590 testów, w tym 512 z rejestru 59 scenariuszy. Po ustabilizowaniu 59/59 identycznych powrotów. W porównaniu z makietami 0/67 identycznych obrazów i 13,81% dużych różnic. We wszystkich 268 kontrolowanych układach przyciski i pola przeszły kontrolę widoczności.

### 31.12.2026 · Wątki, kampanie i powrót do szkicu

Niezależne przeliczenie PNG dla aafb67d potwierdziło mniejsze różnice na ekranach 05, 06, 13, 18, 21, 26, 27, 32, 45, 48, 55 i 67 względem 809e1bf. [Foundation c3b636b](https://github.com/Lipskus/MailLido/actions/runs/52933616949) zakończyło 9/9 zadań. Sześć przypadków zmiany osoby pod adresem zatrzymało próbę przed SMTP.

W kolejnej zmianie skorygowano odstępy na 01–03 i powrót do edycji reguły na 35. Esc zachowuje filtr i fokus, a odświeżenie umożliwia odzyskanie zmian osobno dla każdego szkicu. Lokalnie 23/23 z kontrolą 268 układów. Druga grupa 39/39 obejmuje wariant 17/34. Po wstrzymaniu dwóch odbiorców z jednym i zerem przyjętych listów, zakończenie wersji dało 199 rozpoczętych udziałów i 347 listów. Stan zakończony nie oferuje już pauzy. Pełny pomiar nowych zmian w CI pozostaje do sprawdzenia.

### 31.12.2026 · Kontakty, import i edytor listu

- [F2 c3b636b](https://github.com/Lipskus/MailLido/actions/runs/52933616801) · 591/591 testów, 513 z rejestru scenariuszy i 63 odnośniki do definicji prób. [Foundation c709ac4](https://github.com/Lipskus/MailLido/actions/runs/52934463650) · 9/9 zadań, w tym 633 testy backendu.
- 04–07 · poprawiono układ i wyszukiwanie telefonu bez e-maila oraz po zmianie zapisu numeru. Wynik rozmowy z centralą, wykonawca i godzina warszawska trafiają do historii firmy. Sam wpis nie tworzy zadania ani notatki osoby.
- 08–13 · zmieniono odstępy w segmentach, imporcie, definicjach pól, blokadach i scalaniu. Na 11 można dodać pole kontaktu o stałym kluczu i przefiltrować typy. Zapis wartości u Marty na 05 aktualizuje kartę 02 i licznik użyć na 11. Definicje są częścią danych prototypu.
- 14–17 · podgląd tekstu z podpisem i DW pomija UDW. Zamykanie podglądu nie wysyła listu. Poprawiono rozmiar edytora, układ materiałów, archiwum i powiązań. W dwóch lokalnych grupach po 36/36 prób przed ostatnim dopasowaniem 14–15.
- F3 · ponowne sprawdzenie decyzji po zdalnej kontroli śledzenia, przed próbą nadania. Wynik CI do sprawdzenia.

Po korekcie 14–15 kontrola 268 układów nie zgłosiła problemów. W próbie lokalnej 30/34, cztery testy EML nie znalazły pliku odbiornika w kopii roboczej. Po pobraniu z repozytorium `tests/smtp_capture.py` cały zestaw EML przeszedł 15/15 z odbiornikiem na pętli lokalnej.

### 31.12.2026 · Poprawki po kontroli odpowiedzi i kampanii

[Chromium c709ac4](https://github.com/Lipskus/MailLido/actions/runs/52934463648) · 591/593. Na 1366 × 768 częściowo znikała akcja wysłania odpowiedzi. Nowe odstępy w wątku zależą od wysokości i proporcji okna. W kampanii przywrócono przyczynę zatrzymania „Po odpowiedzi”. Lokalnie przeszło 37/37 prób z odbiornikiem EML i po ostatecznej korekcie 17/17 prób wątku i kampanii. Nowa próba sprawdza widoczność całego przycisku i treść szkicu w ośmiu rozmiarach od 1280 × 720 do 1920 × 1080.

[Backend 0f188fc](https://github.com/Lipskus/MailLido/actions/runs/52936195493/job/163890847178) · 645/645, w tym ponowne sprawdzenie decyzji po zdalnej kontroli śledzenia dla promocji i newslettera.

### 31.12.2026 · F2 · kampanie i tablica sprzedaży 18–29

W widoku 19 przy rodzaju kampanii widać format i wymóg zapisu. Sprawdzanie nazw obejmuje też katalog demonstracyjny. Po zmianie rodzaju i odrzuceniu zajętej nazwy zostają opis i prowadzący. Kwalifikacja wyświetla opiekuna wybranej osoby po powrocie z karty i po zmianie filtra blokad. Dodano odnośniki do tych prób w 01 i 08.

W lokalnym Chromium na 1586 × 992 udział pikseli z różnicą ponad 32 zmalał we wszystkich 12 parach względem wcześniejszej wersji lokalnej, w tym 21 z 15,09% do 14,63% i 25 z 12,62% do 11,61%. Pozostają różnice w treści i rozmieszczeniu. Lokalne serie 57/57 i 39/39 obejmowały m.in. filtry, szkice, EML, kwalifikację i tablicę. Po nich dopracowano odstępy 21 i 29 i ponownie porównano oba obrazy. Pełny przebieg GitHub Actions dla tej zmiany do sprawdzenia.

### 31.12.2026 · F2 · 30–40 i F3 · podgląd przypisania adresów

[Chromium 0f188fc](https://github.com/Lipskus/MailLido/actions/runs/52936195494) · 595/597. [Ponowienie 66f901a](https://github.com/Lipskus/MailLido/actions/runs/52936600730) · 598/598, w tym przycisk wysyłki i powód zatrzymania po odpowiedzi. Rejestr sprawdził 520 testów w 113 plikach i 70 odnośników do definicji. [Foundation 04ccdac](https://github.com/Lipskus/MailLido/actions/runs/52937645510) · 9/9.

W 33 dodano pełny miesiąc, wejście do dnia i obsługę działań z firmy. Spotkanie z przełomu dni zachowuje godzinę rozpoczęcia w panelu tygodnia, a z kontynuacji można otworzyć oryginał. Dopracowano układ 30–40. Lokalne porównanie 11 par na 1586 × 992 wykazało mniejsze różnice względem poprzedniej wersji roboczej. Próby lokalne 41/41 i po korekcie odstępów kalendarza 7/7. Sprawdzono cztery szerokości 30–40. Wynik nie oznacza odbioru makiet.

F3 · [próba przeniesienia CSV](product-pl/f3.md) wymaga zgodności źródeł z podglądem także pomiędzy transakcjami. Dziesięć wariantów do sprawdzenia w CI. Bez przełączenia produkcji.

### F2 · pomiar 66f901a

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/52936600730) · 598/598 testów, w tym 520 z rejestru 59 scenariuszy. Po ustabilizowaniu 59/59 identycznych powrotów. W porównaniu z makietami 0/67 identycznych obrazów i 13,67% dużych różnic. We wszystkich 268 kontrolowanych układach przyciski i pola przeszły kontrolę widoczności.

### 31.12.2026 · F2 · 41–67 i wynik prób migracji

W symulacji dodawania skrzynki wynik testu wskazuje osobno SMTP i IMAP. Port ułamkowy nie przechodzi kontroli. Duplikat po zmianie wielkości liter nie tworzy drugiego konta. Wynik testu musi odpowiadać konfiguracji aktywowanej skrzynki. Dodano wariant 23.

Odzyskiwanie hasła w prototypie zachowuje osobne 45 sekund dla każdego adresu po zmianie wpisu i odświeżeniu. Zmiana języka ponownie ukrywa hasło, a przyciski z ikoną mają lokalne nazwy dostępności. Dwa nowe warianty 04.

Porównano lokalnie 41–67 i skorygowano odstępy. Po pierwszej zmianie 51 i 56 miały większą różnicę. Wyniki 14,53% i 14,71% uwzględniały style próbne. Zapisane pliki 97b59b3 dały odpowiednio 14,91% i 16,00%. Korektę sprawdzono poniżej. Lokalne serie 37/37, 57/57 i 56/56, bez zgłoszeń kontroli widoczności na 360, 390, 1440 i 1920 px. Sprawdzenie na GitHubie w toku.

[Backend aa39ed5](https://github.com/Lipskus/MailLido/actions/runs/52938455419/job/163898385272) · 655/655, w tym 10 wariantów potwierdzenia migracji. Zapis po zmianie danych wymaga ponownego podglądu w katalogu testowym.

### 31.12.2026 · Wariant 43 i weryfikacja 2FA

[Prototyp 04ccdac](https://github.com/Lipskus/MailLido/actions/runs/52937645495) · 600/600. [CRM aa39ed5](https://github.com/Lipskus/MailLido/actions/runs/52938455419/job/163898384902) · 15/16. Po pięciu sekundach żądanie potwierdzenia MFA było wciąż otwarte. [Foundation 97b59b3](https://github.com/Lipskus/MailLido/actions/runs/52939408509) · 9/9, 655 backendu, 46 usługi publicznej, 16 CRM i 5 odzyskiwania. Teraz test czeka na pojedynczy POST i sprawdza jego status przed weryfikacją ekranu kodów odzyskiwania.

Kalendarz pokazuje proponowany telefon do Marty o 12:30. Escape niczego nie zleca. Dopiero zapis przekazuje zadanie Ewie. Przy nowej odpowiedzi w wątku sprawdzono osobno wynik i anulowanie, także po przeładowaniu, bez przekazania szkicu poczty. Lokalne serie 20/20 i 24/24. W porównaniu zapisanych plików po ostatniej zmianie odstępów uzyskano 8,66% dla 33, 14,53% dla 51 i 14,71% dla 56. Widok 33 zawiera dodatkową propozycję i ma większą różnicę niż przed jej dodaniem. Odbiór wizualny pozostaje otwarty.

### 31.12.2026 · Zamknięty telefon i utrata prawa podczas zapisu

[Chromium aa39ed5](https://github.com/Lipskus/MailLido/actions/runs/52938455500) · 602/602, w rejestrze 524 testy i 74 bezpośrednie odnośniki. [Foundation 28b5db1](https://github.com/Lipskus/MailLido/actions/runs/52940179742) · 9/9, w tym 16/16 CRM po rozdzieleniu kontroli odpowiedzi HTTP i widoczności kodów odzyskiwania.

Po zapisaniu wyniku telefonu wykonawca nie ma ponownego formularza wyniku, zlecający nie może przepisać zadania, a szkic wiadomości pozostaje edytowalny. Dwa profile lokalne, seria 33/33. W kalendarzu zwężono kolumnę godzin. Ponowny pomiar na 1586 × 992 dał 8,57% dużych różnic wobec 8,66% poprzednio. Próby terminów i widoczności kontrolek przeszły 7/7.

F3 · [zadania i szanse](product-pl/f3.md) ponownie sprawdzają konto i wersję praw po walidacji danych. Do uruchomienia w CI 24 przypadki utraty prawa, w tym ponowienie z tym samym kluczem. Nie włączono katalogu v2 w produkcji.

### F2 · 26 i 38 · pojemność skrzynek oraz F3 · prawo zapisu

[Prototyp 97b59b3](https://github.com/Lipskus/MailLido/actions/runs/52939408480) przeszedł 605/605 prób. [Foundation f983a05](https://github.com/Lipskus/MailLido/actions/runs/52940920856) zakończyło 9/9 zadań, w tym 679/679 testów backendu z 24 próbami zmiany praw do zadań i szans. W poprzednim podsumowaniu F3 zaniżono liczbę zaliczonych testów backendu dla 97b59b3. Log potwierdza 655/655.

W 26 plan Porty pokazuje liczbę zaplanowanych wiadomości i pojemność pozostałych dni roboczych osobno dla każdej skrzynki. Po zmianie doby wczorajszy przydział znika. Lokalnie 35/35 testów kolejki i pracy w CRM, w tym ograniczenie godzinowe, zmiana priorytetu i powrót do zamkniętego dnia. F3 rozszerza kontrolę praw po uzyskaniu blokady w katalogu testowym. Wynik dziesięciu nowych prób wymaga sprawdzenia w CI.

### F2 · 33–34 i 43 · spotkanie i propozycja telefonu

[28b5db1](https://github.com/Lipskus/MailLido/actions/runs/52940179680) · przeszło 606 z 607 prób. Test otwarcia zapisanego spotkania wskazał również propozycję telefonu. [Test kalendarza](../next/web/tests/f2.spec.ts#L199) rozróżnia przyciski spotkania i propozycji, sprawdza widoczność obu oraz tytuł ponownie otwartego spotkania przed zaproszeniem. Próby kolizji, odrzucenia niezapisanych zmian i przejścia do pustego tygodnia pozostają. Lokalnie 4/4 z dwoma profilami, anulowaniem i wynikiem telefonu. Wcześniejsze uruchomienia f983a05 i 049e7ea zawierają poprzedni selektor.

### F2 · 04, 13, 55, 67 i F3 · potwierdzenie praw do katalogu

[Foundation d2e4b16](https://github.com/Lipskus/MailLido/actions/runs/52942156914) · 9/9. Backend 689/689, w tym 10 nowych prób kontroli dostępu przy zapisie w katalogu v2. Usługa publiczna 46/46, CRM 16/16, odzyskiwanie i przekazanie 5/5, integracja 15 języków i zero prób SMTP. [Prototyp f983a05](https://github.com/Lipskus/MailLido/actions/runs/52940920849) · 607/608, ten sam selektor spotkania poprawiony w d2e4b16.

Na 04 i 67 kwota prowadzi do właściwej szansy, a branża dotyczy aktualnej firmy. Na 13 porównanie zachowuje stan z chwili scalenia. Osobny komunikat pokazuje bieżącą blokadę, także po rezygnacji ze starszej wiadomości. Rezygnacja biura nie zmienia źródła blokady osoby. Na 55 godzina rozbieżności dla pary 20261228 odpowiada kontroli w 56. Próby lokalne 23/23, 31/31 i 11/11, zakresy częściowo się pokrywają. Pełne porównanie w CI pozostaje otwarte.

### F3 · potwierdzenie zmian między podglądem i zatwierdzeniem

[Próba 31](product-pl/f3.md) korzysta z tego samego dwuetapowego przypisania co pilotaż. Dodano cztery warianty zdarzenia w trakcie podglądu, oprócz czterech po kwalifikacji. Sprawdzamy ponowienie zdarzenia, odrzucenie nieaktualnego planu, powtórne przypisanie i odróżnienie osób o tym samym nazwisku. Wynik oczekuje na CI.

### F2 · 04 i 27 · szeroki pulpit

Kontrola geometrii po dodaniu branży i szansy wykazała, że przy 1920 px adres zawijał ostatnią literę do drugiego wiersza. Karta pokazuje maksymalnie dwie kolumny. [Test](../next/web/tests/f2-phone-context.spec.ts#L245) sprawdza widoczność oraz liczbę wierszy adresu w PL i DE przy 1440, 1586, 1920 oraz 2560 px. Wszystkie cztery przypadki przeszły lokalnie. Oczekujemy na kontrolę GitHub Actions.

### F3 · potwierdzenie prób 25, 31, 59 oraz lokalna kontrola F2

[Foundation a229b0d](https://github.com/Lipskus/MailLido/actions/runs/52943359423) zakończyło 9/9 zadań. [Backend](https://github.com/Lipskus/MailLido/actions/runs/52943359423/job/163914794561) 693/693 po rozszerzeniu próby starego linku. CRM 16/16, odzyskiwanie 5/5, obsługa publiczna 46/46, ponowienie zdarzeń po awarii i 15 języków. Zero prób SMTP dotyczy testu integracji rezygnacji. Osobne testy dostarczania używają lokalnego odbiornika.

Lokalnie po zmianie kolumn na 04 przeszło 18/18 prób. Przy 360, 390, 1440 i 1920 px kontrola 67 tras nie wykazała przycięcia, podziału słowa ani przesłonięcia środka kontrolki. W tym samym lokalnym Chromium średnia dużych różnic spadła z 13,12% dla aafb67d do 12,69%. Wynik lokalny jest odrębny od raportu GitHub Actions.

### F2 · pomiar d2e4b16

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/52942156453) · 610/610, w tym 532 testy powiązane z 59 próbami. [049e7ea](https://github.com/Lipskus/MailLido/actions/runs/52941959952) · 609/610, ostatnia wersja z błędnym wyborem spotkania. Po zmianie wszystkie 59 powrotów po ustabilizowaniu są identyczne. Dla d2e4b16 sprawdzono 268 układów oraz niezależnie przeliczono 67 obrazów i ich 603 części. Średnio 13,36% dużych różnic, 0/67 identycznych makiet. Zmiany po d2e4b16 wymagają osobnego pomiaru.

### F2 · pomiar a229b0d

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/52943359357) · 618/618 testów, w tym 540 z rejestru 59 scenariuszy. Po ustabilizowaniu 59/59 identycznych powrotów. W porównaniu z makietami 0/67 identycznych obrazów i 13,36% dużych różnic. We wszystkich 268 kontrolowanych układach przyciski i pola przeszły kontrolę widoczności.

[Poprzednie](https://github.com/Lipskus/MailLido/actions/runs/52943010951) [dwa przebiegi](https://github.com/Lipskus/MailLido/actions/runs/52943205367) miały po 614 zaliczonych testów, ale po nich kontrola geometrii wykryła podział adresu przy 1920 px na ekranie 04. Po poprawce pełny przebieg przeszedł. [Rejestr](product-pl/f2-proby.md) rozdziela pierwszą instalację w próbie 03 od odbiorców na ekranie 03. Po rozszerzeniu odnośników ponownie wykonano raport na zapisanych danych z GitHuba. Wynik to 149 odnośników w 59 scenariuszach bez brakujących definicji.

Porównanie z [aafb67d](https://github.com/Lipskus/MailLido/actions/runs/52932534726) wykazało mniejszy udział dużych różnic na każdym z 67 ekranów. Średnia spadła z 13,81% do 13,36%. Największy udział nadal mają 67 (21,25%), 30 (19,80%) i 55 (19,61%). [Pomiary](product-pl/f2-pomiary.md) wskazują najtrudniejszą część każdego widoku. Wymogi F1 zmieniają część danych, uprawnień, oznaczeń i treści, dlatego identyczność z oryginalnym PNG oraz zgodność funkcjonalna to oddzielne wyniki.

F3 · [próby podstaw](product-pl/f3.md) potwierdzono bez przełączania produkcji. Przy przyszłej aktualizacji v1 potrzebna jest migracja accounts 0008. Przekazanie własności zwraca 202 i wymaga akceptacji następcy. Starszy klient zakładający natychmiastową zmianę po 200 wymaga dostosowania.

### F2 · ciągłość prób kontrolnych F1

- 01 · po imporcie 209 kandydatów scalenie zachowuje blokadę Marty. Ekran 21 pokazuje przyczynę i szósty wpis w filtrze blokad obok pięciu z importu. Wyjątek sprzedażowy nie usuwa sprzeciwu. Przejście do osobnej partii +20 nie uruchamia wysyłki.
- 02 · dwie sesje przechodzą od listu i karty przez zadania oraz kalendarz do planu dnia. Wynik Ewy odświeża otwartą sprawę w obu motywach, zachowuje kursor oraz szkic notatki. Powrót prowadzi do właściwej wiadomości.
- 25 i 26 · podczas przerwy synchronizacji operator przechodzi do kopii obu usług, następnie do próby w izolacji i siedmiu nierozliczonych prób. Tylko odczyt, kolejka pozostaje wstrzymana.
- 59 · po potwierdzeniu dopuszczalności na 19 można otworzyć treść, zasady i kontrolę pojedynczej próby na 22, 23 i 25. Próbna wiadomość pozostaje osobna od partii Porty. Porównanie odebranego EML z podglądem PL i DE, STOP na 17, blokada na 12. Próby na 360 px obejmują zmianę nadawcy i STOP po zatwierdzeniu. Drugi profil bez delegacji nie otrzymuje podglądu ani oryginału.

Lokalne serie przeszły 34/34, 2/2, 9/9, 1/1 i 2/2. Połączenia wyłącznie w środowisku testowym. [GitHub 23b094c](https://github.com/Lipskus/MailLido/actions/runs/52946569253) potwierdził 627/627 testów, 549 z rejestru, 155 odnośników w 59 próbach i otwarcie 76 par obrazów w Chromium.

### F2 · 19 i 23 · lista szans i naprawa odbioru

W widoku 30 pola dopasowują się do wybranej wartości, a przyciski filtra pozostają razem. Próba obejmuje szerokości 1350, 1440, 1586 i 1920 px, zmianę opiekuna i kwoty, ukrycie panelu oraz reset. Na 55 skrócono odstęp nad szczegółami pary kopii. W 67 zmieniono odstępy w filtrach, zachowując kolejność agendy z 04. Do rejestru weszła też sekwencja 44 → 43 → 45 przy 360 i 1440 px. Nieaktywna skrzynka zachowuje zero wiadomości. Dopiero po ponowieniu testu i aktywacji można pobrać 300 pozycji w symulacji.

[F3 · Foundation 23b094c](https://github.com/Lipskus/MailLido/actions/runs/52946569239) · 9/9 zadań, 693 testy backendu, 46 usługi publicznej, 16 CRM i 5 odzyskiwania oraz przekazania własności. [Kontrola powiązań i sprzeciwów](product-pl/f3.md) obejmuje też wycofanie zmian na danych testowych.

Lokalnie przeszły 74/74 testy, w tym ponowna kontrola przycisków i pól. Z 67 ponownie wyrenderowanych widoków zmieniły się trzy. Na tym samym lokalnym Chromium udział dużych różnic spadł na 30 z 18,758% do 18,567%, na 55 z 18,660% do 18,632% i na 67 z 20,254% do 20,229%. GitHub używa własnego środowiska pomiarowego. Wyniki lokalne nie zastępują raportu z CI.

### F2 · pomiar 332ffbe

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/52948321552) · 630/630 testów, w tym 552 z rejestru 59 scenariuszy. Po ustabilizowaniu 59/59 identycznych powrotów. W porównaniu z makietami 0/67 identycznych obrazów i 13,36% dużych różnic. We wszystkich 268 kontrolowanych układach przyciski i pola przeszły kontrolę widoczności.

[Próby kontrolne F1](product-pl/f2.md) obejmują rozmowę i brak odpowiedzi na telefon, naprawę skrzynki i kontrolę siedmiu nieznanych wyników. Zweryfikowano 157 odnośników w 59 scenariuszach. Ponownie przeliczono 67 obrazów, 603 obszary i oba zestawy 59 powrotów. W porównaniu z [aafb67d](https://github.com/Lipskus/MailLido/actions/runs/52932534726) średnia zmalała z 13,81% do 13,36%. Na wszystkich 67 ekranach udział dużych różnic spadł. Na 61 ekranach co najmniej jedna z dziewięciu części ma więcej dużych różnic niż w aafb67d.

[Foundation 332ffbe](https://github.com/Lipskus/MailLido/actions/runs/52948321508) · 9/9 zadań. Próby 03–05, 22, 25, 41–42 i 59 w zakresie F3 przeszły na danych testowych. Przełączenie katalogu i wdrożenie pozostają oddzielne. Przy przyszłej aktualizacji wymagane są migracja accounts 0008 i obsługa statusu 202 po złożeniu propozycji przekazania własności w v1.

### F2 · widoki 10, 11 i 33 oraz F3 · odczyt liczników

- 10 · przed zapisem widać kandydatów, błędy i duplikaty. Po zapisie podgląd rozdziela cofane wpisy od chronionych. Późniejsze numery, notatki i STOP pozostają widoczne również po cofnięciu.
- 11 · sortowanie według etykiety, klucza, typu i liczby użyć zachowuje wybrany klucz i wpisywany tekst. Filtr i kolejność pozostają po odświeżeniu.
- 33 · w widoku dziennym strzałki przesuwają datę o jeden dzień, w tygodniowym o siedem. Test przechodzi ze stycznia do lutego i z powrotem.
- F3 · odczyt użyć pól po zmianie uprawnień. [Dziesięć prób dla dwóch API](product-pl/f3.md) obejmuje również zmianę po ostatnim zapytaniu.

Lokalna seria 37/37 po poprawieniu nagłówka „Użycia” przy 360 i 390 px. Osobno sprawdzono 209 zapisów, zmianę telefonu, notatkę i STOP na trzech różnych kontaktach. Podgląd oraz wynik po odświeżeniu wskazują 206 cofniętych i trzy zachowane.

### F2 · pomiar 88e0fe0

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/52951458000) · 633/633 testów, w tym 555 z rejestru 59 scenariuszy. Po ustabilizowaniu 59/59 identycznych powrotów. W porównaniu z makietami 0/67 identycznych obrazów i 13,34% dużych różnic. We wszystkich 268 kontrolowanych układach przyciski i pola przeszły kontrolę widoczności.

Na tle [aafb67d](https://github.com/Lipskus/MailLido/actions/runs/52932534726) średnia zmalała z 13,81% do 13,34%. Udział dużych różnic spadł na wszystkich 67 ekranach. Na 61 ekranach co najmniej jedna z dziewięciu części ma więcej dużych różnic niż w aafb67d. Sprawdzono 160 odnośników w 59 próbach. Pomiary 67 ekranów, 603 obszarów i 59 powrotów przeliczono niezależnie z plików PNG.

[Foundation 88e0fe0](https://github.com/Lipskus/MailLido/actions/runs/52951458033) · 9/9 zadań, w tym 703 testy backendu. Wszystkie dziesięć prób zliczania użyć na 65 definicjach przeszło dla v1 i v2.

### F2 · wspólna nawigacja, kontrola partii i szerokości pośrednie

Menu prowadzi do 67 widoków po numerze lub słowach nazwy. Obsługuje strzałki, Enter i Escape. Ograniczona rola ma nadal dwie dozwolone pozycje. Położenie ośmiu odnośników na szerokim ekranie wynika z widoku 01 zgodnie z F1. Ekran 66 ma osobny układ mobilny. Rezygnacja i pięć stron dostępu nie pokazują menu CRM.

Na ekranie 14 podpis jest pod treścią. Ekran 25 pokazuje liczbę uruchomionych odbiorców i zachowuje cztery zatwierdzone EML po zmianie podpisu. Z kolejki 26 można wrócić do tej próbki. W lokalnym sprawdzeniu 8 ekranów przy 14 szerokościach od 360 do 1920 px po korektach nie wykryto zasłoniętych kontrolek, łamania słów w przyciskach ani nadmiarowej szerokości strony. W CI pozostają próby dla 768 i 1051 px oraz kontrola nagłówków na wszystkich trasach. Wynik geometrii menu nie przesądza o zgodności całego ekranu.

[Próba 28de849](https://github.com/Lipskus/MailLido/actions/runs/52955333742) · 639/640. Po pominięciu adresu IT ekran 25 pokazywał liczbę osób dodanych do kolejki bez odrębnego licznika wysyłki. Dla tej symulacji rozdzielono 19/19 w kolejce i 0/19 wysłanych w pierwszym kroku. Test 14 sprawdza obie liczby po odświeżeniu. [Foundation](https://github.com/Lipskus/MailLido/actions/runs/52955333780) · 9/9, w tym 706/706 testów backendu.

### F2 · pomiar f3d3f47

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/52957467161) · 640/640 testów, w tym 562 z rejestru 59 scenariuszy. Po ustabilizowaniu 59/59 identycznych powrotów. W porównaniu z makietami 0/67 identycznych obrazów i 13,42% dużych różnic. We wszystkich 268 kontrolowanych układach przyciski i pola przeszły kontrolę widoczności.

Ponownie przeliczono 67 obrazów, 603 obszary i 59 powrotów z PNG. Sprawdzono 165 odnośników do 163 definicji. Próba 14 potwierdza 19/19 w kolejce i 0/19 wysłanych. Względem 88e0fe0 średnia dużych różnic wzrosła z 13,34% do 13,42% (58 wzrostów, 2 spadki, 7 bez zmian). [Różnice i wymagania F1](product-pl/f2-pomiary.md). Odbiór wizualny pozostaje otwarty.

[Foundation f3d3f47](https://github.com/Lipskus/MailLido/actions/runs/52957467147) · techniczne kryteria podstaw F3 zaliczone w CI. Przełączenie katalogu i wdrożenie pozostają poza tym przebiegiem. Przed aktualizacją v1 potrzebna jest migracja accounts 0008 i obsługa odpowiedzi 202 przy przekazaniu własności.

### F2 · kalendarz i raporty 33, 37–39

W tygodniu przy dacie widać miesiąc na szerokim ekranie. Wykres 37 zajmuje szerokość panelu. Etykiety zachowują rozmiar po zwężeniu, a oś zależy od skrzynki i zakresu odpowiedzi. W raporcie 38 obie serie mają wspólną skalę 0–30 dla danych demonstracyjnych. Wykonawca filtruje telefony, bez zmiany eksportu skrzynki. Raport 39 pokazuje otwarte i zamknięte szanse według opiekuna. Skuteczność to udział wygranych wśród zakończonych szans, niezależnie od waluty.

Lokalne próby objęły 14 szerokości, zmianę skrzynki i porównanie wysokości słupków z CSV dla 7 oraz 30 dni. Zamknięcie drugiej oferty jako przegranej zmienia wynik Ewy z 2/2 na 2/3. Po przywróceniu oferty ponownie widać 2/2. Zestaw wydarzeń i danych raportowych nadal różni się od PNG.

### F2 · pomiar df172f2

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/52960436875) · 643/643 testów, w tym 565 z rejestru 59 scenariuszy. Po ustabilizowaniu 59/59 identycznych powrotów. W porównaniu z makietami 0/67 identycznych obrazów i 13,45% dużych różnic. We wszystkich 268 kontrolowanych układach przyciski i pola przeszły kontrolę widoczności.

Niezależna kontrola PNG potwierdziła wyniki 67 ekranów, 603 obszarów i 59 powrotów. Sprawdzono 168 odnośników do 166 definicji. [Porównanie z f3d3f47](product-pl/f2-pomiary.md) pokazuje wzrost dużych różnic na 33, 37, 38 i 39. Pozostałe 63 bez zmiany. Odbiór wizualny F2 nadal otwarty.

[Foundation df172f2](https://github.com/Lipskus/MailLido/actions/runs/52960436873) · 9/9, w tym 703/703 testów backendu, 46/46 publicznej usługi, 16/16 CRM i 5/5 odzyskiwania. Katalog v2 pozostaje testowy.

### F2 · ustawienia i dziennik 43–52

Dziennik zawiera 3 dotychczasowe zdarzenia zespołu oraz 10 kontroli systemowych z danych przykładowych sieci, domen i skrzynek. Filtr Ewy z 21 stycznia nadal pokazuje tylko trzy wpisy. Nowe kontrole DKIM, walidacje TLS, testy odbioru, zmiany limitów i kontrole połączenia dopisują wynik do historii bieżącej karty. Z dziennika można wrócić do właściwej domeny, certyfikatu lub skrzynki. Kontrola DNS po błędzie odnotowuje usunięcie własnego TXT.

W prywatnym panelu sieci rozdzielono oczekujące decyzje i ostatnie potwierdzenie. Na karcie skrzynki pokazano dzienny limit, rezerwę, maksymalny udział kampanii i limit godzinowy. Dla tej symulacji druga skrzynka po zmianie z 50 na 70 przy rezerwie 10 ma górną granicę 60, a pierwsza nadal 40. Harmonogram i inne ograniczenia mogą obniżyć rzeczywistą liczbę dostępnych miejsc. Próby dotyczą danych demonstracyjnych, bez łączenia z DNS, IMAP ani serwerami docelowymi.

### F2 · pomiar 52e74f4

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/52963838077) · 646/646 testów, w tym 568 z rejestru 59 scenariuszy. Po ustabilizowaniu 59/59 identycznych powrotów. W porównaniu z makietami 0/67 identycznych obrazów i 13,55% dużych różnic. We wszystkich 268 kontrolowanych układach przyciski i pola przeszły kontrolę widoczności.

Ponownie przeliczono 67 obrazów, 603 obszary i 59 par po odświeżeniu. Sprawdzono 171 odnośników do 169 definicji testów. [Odbiór wizualny](product-pl/f2-pomiary.md) pozostaje otwarty. Średnia wzrosła z 13,45% do 13,55%. Na 48 różnic jest mniej, na 43, 47, 50, 51 i 52 więcej.

[Foundation 52e74f4](https://github.com/Lipskus/MailLido/actions/runs/52963838025) · 9/9 zadań, w tym 703/703 testów backendu, 46/46 usługi publicznej, 16/16 CRM i 5/5 odzyskiwania. Nie przełączano katalogu ani środowiska produkcyjnego.

### Proponowany początek F4 · bez kampanii

Pierwsza próba integracyjna na izolowanym serwerze testowym powinna połączyć import kontaktów, przypisanie do firm, edycję rekordu w drugiej sesji i cofnięcie importu. Po restarcie sprawdzić zmienione kontakty, ich notatki, sprzeciwy i blokady oraz brak zbędnych duplikatów po ponowieniu. Następnie sprawdzić skrzynkę współdzieloną, delegowanie i odpowiedź do testowego odbiornika. Zakres planowany, bez decyzji o odbiorze wizualnym F2.

### F2 · pierwsze uruchomienie i dostęp 60–65

Na 60 po odrzuceniu zbyt krótkiego hasła przycisk utworzenia konta pozostaje nieaktywny do poprawienia pola. Na 62 zarezerwowano miejsce na błąd i czas ponowienia. Kod jest maskowany, a błędny wpis czyszczony. Komunikat o ponownym użyciu kodu zapasowego pozostaje dostępny z klawiatury. Na 63 informacja o wysłaniu linku nie przesuwa adresu przy rozmiarze makiety. Na 64 i 65 skorygowano odstępy pól, przycisku i paneli. Kontakt nadal można zapisać z nazwą i jednym kanałem kontaktu.

W lokalnym Chromium przy 1586 × 992 górna krawędź przycisku potwierdzenia na 62 pozostała na 670 px przy błędzie. Pole adresu na 63 pozostało na 477 px także po kolejnym żądaniu. Dodatkowo sprawdzono kontrolki na 53 i 60–65 przy 14 szerokościach od 360 do 1920 px.

### F2 · pomiar 5a351e5

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/52971353430) · 648/648 testów, w tym 570 z rejestru 59 scenariuszy. Po ustabilizowaniu 59/59 identycznych powrotów. W porównaniu z makietami 0/67 identycznych obrazów i 13,51% dużych różnic. We wszystkich 268 kontrolowanych układach przyciski i pola przeszły kontrolę widoczności.

[Porównanie](product-pl/f2-pomiary.md) obejmuje 67 obrazów, 603 obszary, 9 dodatkowych stanów i 59 powrotów. Sprawdzono 173 odnośniki do 171 definicji. Średnia zmalała z 13,55% do 13,51%. Przy pierwszym wejściu różnic jest mniej na 60, 62, 64 i 65, więcej na 63. We wszystkich czterech zmienionych stanach po interakcji różnic jest mniej. Odbiór wizualny F2 nadal otwarty.

[Foundation 5a351e5](https://github.com/Lipskus/MailLido/actions/runs/52967068519) · 9/9 zadań, w tym 703/703 testów backendu, 46/46 usługi publicznej, 16/16 CRM i 5/5 odzyskiwania. Katalog v2 pozostaje testowy.

### F3 → F4 · próba cofnięcia zapisanej partii CSV przed przypisaniem do katalogu v2

[Import i cofanie](../backend/directory/legacy_csv.py) działają w testowej konfiguracji adresów katalogu. Produkcyjny zestaw tras v1 pozostaje bez zmian. Import wymaga administratora lub właściciela, działa w trybie pomijania duplikatów i zapisuje wynik powiązany z operatorem i kluczem żądania. Cofanie obejmuje tylko kontakty utworzone przez daną partię. Zatwierdzenie wymaga aktualnego podglądu. Rekordy niezmienione i bez powiązań trafiają do kosza, firmy i identyfikatory odbiorców pozostają.

[Próby serwerowe](../backend/tests/test_legacy_csv.py) obejmują zmianę danych w drugiej sesji, notatkę, blokadę, sprzeciw, konflikt podglądu, ponowienie żądania, odtworzenie rekordu i utratę uprawnień. Dla PostgreSQL nowy proces Django używa tej samej sesji oraz testowej bazy. To część scenariuszy 07 i 50. Pełny przebieg z interfejsem użytkownika oraz import aktualizujący istniejące kontakty pozostają poza próbą.

[Przebieg f0443dc](https://github.com/Lipskus/MailLido/actions/runs/52969536414) · 705/705 prób backendu w PostgreSQL. Oba testy importu przeszły, w tym ponowienie z nowego procesu Django. Generator kontraktu katalogu zgłosił brak opisu żądań i odpowiedzi. Dodano schematy dla zapisu, ponowienia, podglądu oraz cofnięcia. Weryfikacja typów klienta pozostaje otwarta.

[Przebieg 20b9003](https://github.com/Lipskus/MailLido/actions/runs/52969953636) wygenerował zmiany w [OpenAPI](api/directory.yaml) i [typach TypeScript](../next/web/src/generated/directory.ts). Oba pliki odtworzono z różnic CI i zweryfikowano ich identyfikatory Git. Dodano sprawdzenie, czy przypisanie osoby i firmy w v2 po podglądzie uniemożliwia użycie nieaktualnego potwierdzenia. W takim przypadku operator musi ponownie sprawdzić zakres.

### F2 · pomiar e259226

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/52974452141) · 650/650 testów, w tym 572 z rejestru 59 scenariuszy. Po ustabilizowaniu 59/59 identycznych powrotów. W porównaniu z makietami 0/67 identycznych obrazów i 13,51% dużych różnic. We wszystkich 268 kontrolowanych układach przyciski i pola przeszły kontrolę widoczności.

### F2 · pomiar 5db463c

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/52977390884) · 653/653 testów, w tym 575 z rejestru 59 scenariuszy. Po ustabilizowaniu 59/59 identycznych powrotów. W porównaniu z makietami 0/67 identycznych obrazów i 13,51% dużych różnic. We wszystkich 268 kontrolowanych układach przyciski i pola przeszły kontrolę widoczności.

### F2 · pomiar 131291a

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/52980034271) · 654/654 testów, w tym 576 z rejestru 59 scenariuszy. Po ustabilizowaniu 59/59 identycznych powrotów. W porównaniu z makietami 0/67 identycznych obrazów i 13,50% dużych różnic. We wszystkich 268 kontrolowanych układach przyciski i pola przeszły kontrolę widoczności.

### F2 · pomiar ba4f647

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/52983465831) · 656/656 testów, w tym 578 z rejestru 59 scenariuszy. Po ustabilizowaniu 59/59 identycznych powrotów. W porównaniu z makietami 0/67 identycznych obrazów i 13,51% dużych różnic. We wszystkich 268 kontrolowanych układach przyciski i pola przeszły kontrolę widoczności.

### F2 · pomiar bde347f

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/52986313192) · 657/657 testów, w tym 579 z rejestru 59 scenariuszy. Po ustabilizowaniu 59/59 identycznych powrotów. W porównaniu z makietami 0/67 identycznych obrazów i 13,50% dużych różnic. We wszystkich 268 kontrolowanych układach przyciski i pola przeszły kontrolę widoczności.

### F2 · pomiar cd5c7f4

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/52989542667) · 658/658 testów, w tym 580 z rejestru 59 scenariuszy. Po ustabilizowaniu 59/59 identycznych powrotów. W porównaniu z makietami 0/67 identycznych obrazów i 13,50% dużych różnic. We wszystkich 268 kontrolowanych układach przyciski i pola przeszły kontrolę widoczności.

### F2 · pomiar 9c96147

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/52991790650) · 659/659 testów, w tym 581 z rejestru 59 scenariuszy. Po ustabilizowaniu 59/59 identycznych powrotów. W porównaniu z makietami 0/67 identycznych obrazów i 13,50% dużych różnic. We wszystkich 268 kontrolowanych układach przyciski i pola przeszły kontrolę widoczności.

### F2 · pomiar ecf9168

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/52993966969) · 660/660 testów, w tym 582 z rejestru 59 scenariuszy. Po ustabilizowaniu 59/59 identycznych powrotów. W porównaniu z makietami 0/67 identycznych obrazów i 13,50% dużych różnic. We wszystkich 268 kontrolowanych układach przyciski i pola przeszły kontrolę widoczności.

### F2 · pomiar 3a0e83d

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/52996397447) · 660/660 testów, w tym 582 z rejestru 59 scenariuszy. Po ustabilizowaniu 59/59 identycznych powrotów. W porównaniu z makietami 0/67 identycznych obrazów i 13,50% dużych różnic. We wszystkich 268 kontrolowanych układach przyciski i pola przeszły kontrolę widoczności.

### F2 · pomiar 24ef1e0

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/52999269197) · 661/661 testów, w tym 583 z rejestru 59 scenariuszy. Po ustabilizowaniu 59/59 identycznych powrotów. W porównaniu z makietami 0/67 identycznych obrazów i 13,47% dużych różnic. We wszystkich 268 kontrolowanych układach przyciski i pola przeszły kontrolę widoczności.

### F2 · pomiar 5aad066

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/53002750975) · 664/664 testów, w tym 586 z rejestru 59 scenariuszy. Po ustabilizowaniu 59/59 identycznych powrotów. W porównaniu z makietami 0/67 identycznych obrazów i 13,44% dużych różnic. We wszystkich 268 kontrolowanych układach przyciski i pola przeszły kontrolę widoczności.

### F2 · pomiar a1e4e21

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/53004938771) · 666/666 testów, w tym 588 z rejestru 59 scenariuszy. Po ustabilizowaniu 59/59 identycznych powrotów. W porównaniu z makietami 0/67 identycznych obrazów i 13,42% dużych różnic. We wszystkich 268 kontrolowanych układach przyciski i pola przeszły kontrolę widoczności.

### 31.12.2026 · Weryfikacje F2, F3 i pilot CSV

[Wcześniejszy przebieg 19f0107](https://github.com/Lipskus/MailLido/actions/runs/52970174448) odnotował 648 udanych testów, lecz całe zadanie zostało anulowane. Oba przebiegi dla 63a0cf6 zakończyły się sukcesem.

**F4 · pilotaż 09–10.** [Próby API](../backend/tests/test_legacy_csv.py) potwierdzają zachowanie zmienionych i powiązanych osób, sprzeciwów oraz blokad. [Dwie karty w Chromium](https://github.com/Lipskus/MailLido/actions/runs/52971353343/job/164007852397) potwierdziły odrzucenie starego podglądu, cofnięcie po ponownym sprawdzeniu, odczyt wyniku po odświeżeniu i odmowę dostępu po zmianie konta. Próba dotyczy dodawania z pominięciem duplikatów. Pozostają mapowanie w interfejsie i korekta istniejących danych. Produkcyjne API v1 pozostaje bez cofania partii.

**F2 · kontrola 13 i 30.** W kadrze 1586 × 992 px źródło importu ma być widoczne nad potwierdzeniem scalenia, a wybór i zapis etapu obok siebie. Lokalnie przeszło 19 prób obu modułów. GitHub potwierdził oba położenia. Lokalne sprawdzenie obu ekranów dla 12 szerokości od 360 do 1920 px nie wykryło przyciętych kontrolek.

**F2 · 04 i 67.** W widoku dnia licznik zaznaczeń używa języka agendy, a kolor opiekuna w ciemnym motywie pozostaje przypisany do osoby. Na 04 nagłówek wiadomości pokazuje nazwę, adres, temat i czas. Zakładka notatek wyświetla ten sam formularz co pod wątkiem. Pasek akcji na 04 mieści się u dołu kadru, a filtry na 67 są nad agendą. Lokalnie przeszły 74 próby, w tym kontrola 12 szerokości. Położenie przycisku telefonu i dostęp do filtrów potwierdził test Chromium na GitHubie.

**F2 · 26 i 55.** Po sortowaniu kolejki widoczny pozostaje odbiorca wybrany do podglądu. Przy braku wyboru sortowanie zaczyna od pierwszej strony. Esc wraca do wiersza odbiorcy albo właściwej kopii w tabeli CRM lub usługi rezygnacji. Zmniejszono odstępy w planie tygodnia i wyróżniono weryfikację pliku. Lokalnie 96/96 prób, w tym 12 szerokości ekranu. Oba testy przeszły w Chromium na GitHubie. W szczegółach partii na 26 widać liczby odbiorców na godzinę. Po pauzie zastępuje je przyczyna wstrzymania. Lokalnie 82/82 próby. GitHub potwierdził przydział 10, 10 i 5 odbiorców do kolejnych godzin oraz ukrycie planu po wstrzymaniu. W porównaniu z [131291a](https://github.com/Lipskus/MailLido/actions/runs/52980034271) udział dużych różnic na 26 wzrósł z 18,11% do 18,38%, a na 55 spadł z 19,64% do 19,44%. Na 26 sam panel godzinowy obniżył wynik o 0,43 p.p. względem wersji pośredniej.

**F2 · plan tygodnia 26.** Rozdzielono dzień i datę w nagłówkach. Obie skrzynki pokazują procent zajętych przez Porty miejsc na kampanie, po uwzględnieniu limitu, rezerwy i zamkniętych dni. Kontrola szkicu jest obok odnośnika do ustawień nadawców. Lokalnie 83/83 próby. Test w Chromium potwierdził zmianę pojemności po zamknięciu doby, zerowe wykorzystanie po pauzie oraz układ dni.

**F2 · 29 i 31.** Telefon i najbliższe spotkanie pojawiają się w kolejności terminów przy właściwej szansie. Po odwołaniu jednego wpisu drugi pozostaje dostępny. Liczba szans jest pod nazwą etapu na tablicy pięciokolumnowej. Lokalnie 24 testy funkcji oraz 12 szerokości dla obu widoków. Chromium potwierdził kolejność telefonu i spotkania po zmianie godziny, odświeżeniu i odwołaniu.

**F2 · 50, scenariusz 22.** Po filtrze „System” zmiana sortowania przełączała szczegóły na inny wpis. Zachowano wybór po Enter i odświeżeniu. Panel pokazuje źródło, wykonawcę i obiekt. Lokalnie 18 prób funkcji i nawigacji oraz 12 szerokości. Po filtrowaniu i zmianie sortowania Chromium potwierdził zachowanie zdarzenia oraz źródła. Większa różnica obrazu dziennika pozostaje otwarta.

**F3 · pola własne przy przenoszeniu kontaktów.** Katalog próbny odróżnia wartość logiczną od liczby przy łączeniu adresów, odczycie osoby i końcowej kontroli źródła. Po zmianie katalogu w F3 przeszło 13 dodatkowych prób PostgreSQL.

**F2 · wspólna belka, próba 27.** W 1586 px obszar linków wystawał o prawie 3 px pod dolną krawędź. Po poprawce zaznaczenie pozostaje w belce. Tylko aktywna sekcja jest pogrubiona, a konto z dostępem do zadań rozpoznaje bieżącą stronę także w czytniku ekranu. Lokalnie 40/40 prób, w tym przegląd 67 tras i pomiar na 10 szerokościach. W CI linki mieszczą się w belce. W 60 widokach zmieniły się wyłącznie pierwsze 63 wiersze pikseli. W górnych 64 px tych ekranów liczba dużych różnic względem F1 zmalała z 958 802 do 924 250. Na 43 ekranach wynik się poprawił, na 17 pogorszył. Bez zmian w 53, 60–64 i 66.

**F2 · pola własne 11, próby 09 i 51.** Zmiana filtra i odświeżenie zachowują szkic wraz z numerem wersji. Zapis nazwy nie zapisuje zakresu. Poprzedni filtr nie zastępuje nowego po zapisie pola. W edytorze klucz jest obok etykiety, opis walidacji poprzedza zakres, a ostrzeżenie i zapis są poniżej przykładu. Lokalnie 58/58 prób, w tym 12 szerokości. Chromium potwierdził powrót szkicu, wykrycie konfliktu po zmianie wersji w drugiej karcie oraz osobny zapis etykiety na telefonie.

**F2 · karta szansy 31, próby 19 i 20.** Karta EUR pokazuje propozycję telefonu z agendy. Przed zapisem nie ma zadania na tablicy. Lista uczestników rozdziela opiekuna i wykonawcę telefonu. Poprawiono też układ paska etapów przy 901–1100 px. Lokalnie 61/61 prób. Chromium potwierdził, że Esc nie tworzy zadania, zapis przenosi rozmowę do kalendarza i na tablicę, a zmiana opiekuna nie przenosi telefonu. Wszystkie etapy mieszczą się na 10 szerokościach.

**F2 · kalendarz 33, próba 20.** W trybie dnia liczniki i dane spotkań dotyczą wybranej daty. Lista pokazuje aktualne imię i wykonawcę telefonu. Zakres tygodnia zawiera polskie nazwy miesięcy. Skrócony kalendarz pomija całe tygodnie spoza miesiąca. Lokalnie 56/56 prób. [Przebieg 300781e](https://github.com/Lipskus/MailLido/actions/runs/53008255907) wykrył pominięcie formatu RRRR-MM-DD w nagłówku tygodnia. Przeszło 667 z 668 testów. [Foundation](https://github.com/Lipskus/MailLido/actions/runs/53008255964) zakończyło się wynikiem 9/9.

### F2 · pomiar d025464

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/53010821691) · 671/671 testów, w tym 593 z rejestru 59 scenariuszy. Po ustabilizowaniu 59/59 identycznych powrotów. W porównaniu z makietami 0/67 identycznych obrazów i 13,42% dużych różnic. We wszystkich 268 kontrolowanych układach przyciski i pola przeszły kontrolę widoczności.

### F2 · pomiar 8e128f0

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/53016669950) · 679/679 testów, w tym 601 z rejestru 59 scenariuszy. Po ustabilizowaniu 59/59 identycznych powrotów. W porównaniu z makietami 0/67 identycznych obrazów i 13,41% dużych różnic. We wszystkich 268 kontrolowanych układach przyciski i pola przeszły kontrolę widoczności.

W [próbie 8647e01](https://github.com/Lipskus/MailLido/actions/runs/53014407895) przeszło 678 z 679 prób i [9/9 zadań F3](https://github.com/Lipskus/MailLido/actions/runs/53014407936). W 8e128f0 usunięto regresję fokusu po kliknięciu odbiorcy na ekranie 03.

### F2 · pomiar e792995

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/53018807956) · 680/680 testów, w tym 602 z rejestru 59 scenariuszy. Po ustabilizowaniu 59/59 identycznych powrotów. W porównaniu z makietami 0/67 identycznych obrazów i 13,41% dużych różnic. We wszystkich 268 kontrolowanych układach przyciski i pola przeszły kontrolę widoczności.

### F2 · pomiar b72b29b

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/53022058061) · 685/685 testów, w tym 607 z rejestru 59 scenariuszy. Po ustabilizowaniu 59/59 identycznych powrotów. W porównaniu z makietami 0/67 identycznych obrazów i 13,44% dużych różnic. We wszystkich 268 kontrolowanych układach przyciski i pola przeszły kontrolę widoczności.

### F2 · pomiar fcfbb4c

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/53024563376) · 686/686 testów. W rejestrze 59 scenariuszy jest 608 wykonanych testów. Sprawdzono 211 odnośników, 59 stabilnych powrotów i 268 układów kontrolek. Średni udział dużych różnic to 13,42%. Względem b72b29b spadł na 15 ekranach, wzrósł na 12, 25, 26 i 40 o maksymalnie 0,012 p.p., a na 48 pozostałych nie zmienił się. Nadal 0/67 identycznych obrazów.

### F2 · pomiar d193c59

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/53027689401) · 693/693 testów. W rejestrze 59 scenariuszy jest 615 wykonanych testów. Sprawdzono 218 odnośników, 59 stabilnych powrotów i 268 układów kontrolek. Średni udział dużych różnic to 13,42%. Względem fcfbb4c spadł na ekranach 30 i 67 odpowiednio o 0,370 i 0,001 p.p. Na pozostałych 65 ekranach nie zmienił się. Nadal 0/67 identycznych obrazów.

Dodatkowo lokalnie sprawdzono 114 układów po interakcji. Na 04 i 67 zaznaczono sprawę i wpisano szkic, na 13 zmieniono źródło danych, na 26 wybrano dzień, na 30 rozwinięto menu zaznaczonych szans po filtrowaniu kwot, na 55 zmieniono katalog i wybrano kopię. Na każdej z 19 szerokości od 320 do 1680 px sprawdzono widoczność kontrolek i szerokość dokumentu. [Różnica w lokalnej próbie 04](product-pl/f2-powroty.md) nie wystąpiła w CI.

### F2 · pomiar d92e2c8

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/53030669181) · 694/694 testów. W 113 plikach z rejestru scenariuszy wykonano 616 testów. Sprawdzono 219 odnośników, 59 stabilnych powrotów i 268 układów kontrolek. Średni udział dużych różnic to 13,42%. Względem d193c59 udział dużych różnic zmalał na 03, 05, 25 i 26. Wzrósł na 13, 30 i 67 mimo wyrównania górnych krawędzi tabel. Nadal 0/67 identycznych obrazów. [Szczegóły zmian](product-pl/f2-pomiary.md).

### F2 · pomiar ef84958

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/53032725647) · 698/698 testów. W 113 plikach z rejestru scenariuszy wykonano 620 testów. Sprawdzono 223 odnośniki, 59 stabilnych powrotów i 268 układów kontrolek. Średni udział dużych różnic to 13,40%. Względem d92e2c8 udział dużych różnic spadł na 39 o 0,796 p.p., na 51 o 0,227 p.p. i na 52 o 0,113 p.p. Na pozostałych 64 ekranach wynik się nie zmienił. Nadal 0/67 identycznych obrazów. [Szczegóły zmian](product-pl/f2-pomiary.md).

### F2 · pomiar 8bf7ab3

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/53035898253) · 703/703 testów. W 113 plikach z rejestru scenariuszy wykonano 625 testów. Sprawdzono 228 odnośników, 59 stabilnych powrotów i 268 układów kontrolek. Średni udział dużych różnic to 13,40%. Po dodaniu akcji i oznaczeń udział dużych różnic wzrósł z 13,4000% do 13,4019%. Wzrost na pięciu ekranach wynosi od 0,002 do 0,068 p.p., na 62 ekranach wynik się nie zmienił. Nadal 0/67 identycznych obrazów. [Szczegóły zmian](product-pl/f2-pomiary.md).

### F2 · pomiar 776edba

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/53038822093) · 704/704 testów. W 113 plikach z rejestru scenariuszy wykonano 626 testów. Sprawdzono 228 odnośników, 59 stabilnych powrotów i 268 układów kontrolek. Średni udział dużych różnic to 13,40%. Przycisk „Nowe” ma ikonę SVG. Na 04 i 67 klawiatura obsługuje przejście między sprawami i powrót do wiersza. Względem 8bf7ab3 niższy udział dużych różnic ma 41 widoków, wyższy 19. Nadal 0/67 identycznych obrazów. [Szczegóły zmian](product-pl/f2-pomiary.md).

### F2 · pomiar c321d7f

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/53041924425) · 706/706 testów. W 113 plikach z rejestru scenariuszy wykonano 628 testów. Sprawdzono 229 odnośników, 59 stabilnych powrotów i 268 układów kontrolek. Średni udział dużych różnic to 13,39%. Na 13 dopasowano wiersze porównania, na 26, 30, 55 i 67 kolumny tabel. Na 30 po sortowaniu aktywny nagłówek pozostaje widoczny także po przewinięciu tabeli na telefonie. Względem 776edba udział dużych różnic spadł na ekranach 13, 26, 55 i 67. Na 30 poprawił się nagłówek, ale wynik całego obrazu pogorszył się o 0,079 p.p. Zostały wiersze i stopka. Nadal 0/67 identycznych obrazów. [Szczegóły zmian](product-pl/f2-pomiary.md).

### F2 · pomiar 297736e

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/53045060785) · 715/715 testów. W 113 plikach z rejestru scenariuszy wykonano 637 testów. Sprawdzono 234 odnośniki, 59 stabilnych powrotów i 268 układów kontrolek. Średni udział dużych różnic to 13,41%. Na 09 wyrównano kolumny mapowania, na 30 poprawiono wiersze i stopkę, na 43 dodano diagnostykę zbiorczą, na 58 dopasowano gęstość grup wyników. Względem c321d7f udział dużych różnic spadł na 30 i 43, wzrósł na 09 i 58. Największy wzrost wystąpił w wyszukiwaniu (58, +1,238 p.p.). Lokalnie po wpisaniu „Port” na 58 pozostały 53 wyniki, w tym 15 firm i 15 kontaktów. Wspólna domena demonstracyjna wpływa na wyniki. Nadal 0/67 identycznych obrazów. [Szczegóły zmian](product-pl/f2-pomiary.md).

### F2 · pomiar b50eddd

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/53049755434) · 719/719 testów. W 113 plikach z rejestru scenariuszy wykonano 641 testów. Sprawdzono 248 odnośników, stan interfejsu po 59 powrotach i 268 układów kontrolek. Po ustabilizowaniu obrazy były identyczne w 57 z 59 prób. W próbach 10 i 31 zmieniły się po 44 piksele o najwyżej dwa poziomy kanału RGBA. Tekst, pola i akcje były zgodne w 59 próbach. Średni udział dużych różnic to 13,42%. Na 12 archiwizacja ma osobny widok z adresem i historią wybranej osoby. Na 47 widać do pięciu ostatnich symulowanych kontroli DKIM dla wybranej domeny. Na 58 wyszukiwanie uwzględnia domeny firm. Strzałki prowadzą po widocznych trafieniach, Escape wraca do pola, a wyczyszczenie frazy przywraca pełny zakres. Względem 297736e spadek dużych różnic odnotowano na jednym ekranie, wzrost na pięciu. Nadal 0/67 identycznych obrazów. [Szczegóły zmian](product-pl/f2-pomiary.md).

### F2 · pomiar cea6865

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/53052183955) · 721/721 testów. W 113 plikach z rejestru scenariuszy wykonano 643 testy. Każdy z 59 scenariuszy ma przynajmniej dwa odnośniki do definicji testów dodatkowych. Stan interfejsu po odświeżeniu zgodny w 59 próbach. W 10 i 31 pozostały śladowe różnice koloru. Na 13 dopasowano wysokość listy duplikatów, na 26 symbol terminu i wyróżnienie partii, na 30 rozmiar inicjałów, na 55 czytelność dat w obu tabelach, na 67 odstępy w wierszach bez opiekuna. [Pomiary](product-pl/f2-pomiary.md) obejmują 67 ekranów. Średni udział dużych różnic to 13,40%. Odbiór wizualny pozostaje otwarty.

### F2 · pomiar 880f157

[Chromium](https://github.com/Lipskus/MailLido/actions/runs/53055508518) · 726/726 testów. W 113 plikach z rejestru scenariuszy wykonano 648 testów. Każdy z 59 scenariuszy ma przynajmniej dwa odnośniki do definicji testów dodatkowych. Po ustabilizowaniu identyczne były 57 z 59 par obrazów. W próbach 10 i 31 zmieniły się po 22 piksele, maksymalnie o dwa poziomy kanału RGBA. Tekst, pola i akcje były zgodne w 59 próbach. Na 10 historia pokazuje datę z rokiem i godzinę w Warszawie, na 12 oddzielono czas wpisu o sprzeciwie od archiwizacji, a na 50 porównano pięć uprawnień Ewy. Sprawdzono zmianę zdarzenia i ponowne otwarcie widoku. Na 36 okres historii filtruje wykonania i błędy z zachowaniem kolejki. Na 37 podsumowanie języków i CSV wynikają z zakresu skrzynki oraz uczestników. W opisie F3 skorygowano liczbę testów backendu dla cea6865 z 721 na 719 zgodnie z JUnit. [Pomiary](product-pl/f2-pomiary.md) obejmują 67 ekranów. Średni udział dużych różnic to 13,41%. Poprzedni [przebieg 3de2bb3](https://github.com/Lipskus/MailLido/actions/runs/53054853800) zakończył się wynikiem 724/724. Średni udział dużych różnic wyniósł 13,406%. Odbiór wizualny pozostaje otwarty.

### 02.01.2027 · weryfikacja 2dadbbb

[Prototyp](https://github.com/Lipskus/MailLido/actions/runs/53285786183) · 728/728 testów, w tym 650 wykonań z 113 plików rejestru. [Foundation](https://github.com/Lipskus/MailLido/actions/runs/53285786170) · 9/9 zadań. Tekst, pola i akcje zgodne po odświeżeniu w 59 próbach. Po ustabilizowaniu identycznych par było 57 z 59. Liczba zmienionych pikseli i największa różnica w kanale RGBA wyniosły w próbie 10 odpowiednio 22 i 2, w próbie 31 odpowiednio 8 i 1. Zmiany udziału dużych różnic względem 880f157 objęły widoki 26 (+0,035 p.p.), 30 (-0,039 p.p.), 50 (-0,098 p.p.), 55 (-0,033 p.p.), 57 (+6 pikseli, poniżej 0,001 p.p.), 67 (-0,016 p.p.). Średni udział wynosi 13,41%. Odbiór wizualny pozostaje otwarty. Katalog v2 pozostaje w testach.
