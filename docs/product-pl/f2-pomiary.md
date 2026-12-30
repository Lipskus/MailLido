# MailLido · porównanie 67 ekranów i 59 scenariuszy

[Roadmapa](../roadmap.md) · [Próby i braki](f2-proby.md) · [Korekty F1](f1/przeglad.md) · [Pomiar 3502bcb](https://github.com/Lipskus/MailLido/actions/runs/52838799873)

**Identyczne obrazy: 0/67.** Pomiar obejmuje cały pierwszy widok Chromium w wymiarach PNG. Różne: dowolna różnica RGBA. Duże: różnica powyżej 32 w przynajmniej jednym kanale. Wynik nie rozróżnia błędu układu, różnicy fontu i wymaganej zmiany treści. Nie jest procentem ukończenia. W artefakcie prototype-browser-review otwórz evidence/f2/comparison/index.html.

Kolumna Δ pokazuje zmianę udziału dużych różnic w punktach procentowych względem [b141cc1](https://github.com/Lipskus/MailLido/actions/runs/52806656669). Zmianę odnotowano na 45 ekranach — 1 (-0.19), 2 (+0.11), 3 (-1.63), 4 (-0.01), 5 (-0.16), 6 (+0.04), 7 (+0.59), 8 (+0.17), 9 (+0.63), 11 (-0.59), 12 (+0.09), 13 (-0.52), 15 (+1.71), 16 (spadek poniżej 0,01 p.p.), 17 (wzrost poniżej 0,01 p.p.), 23 (spadek poniżej 0,01 p.p.), 26 (+0.13), 29 (+1.56), 30 (-0.17), 32 (+1.18), 33 (+0.03), 36 (+1.06), 38 (+0.01), 40 (+0.14), 41 (+1.11), 42 (+1.14), 43 (+0.90), 44 (+0.30), 45 (+0.36), 46 (+0.03), 47 (+1.90), 48 (+0.01), 50 (+0.17), 51 (-0.30), 52 (+0.61), 53 (-2.17), 54 (+0.02), 55 (-0.52), 56 (+0.45), 57 (+2.90), 58 (+0.50), 59 (-0.44), 65 (-0.05), 66 (+0.95), 67 (+0.06). Średni udział dużych różnic wynosi 13.80%.

Dla 3502bcb CI zapisało wyniki 67 porównań z PNG, sprawdziło 134 widoki przy szerokościach 390 i 1440 px, 67 wejść klawiaturą przy 720 × 450 px i odmowy na 60 trasach. W 38 parach z 59 zmieniły się piksele po odświeżeniu. Wyniki w evidence/f2/summary.json i [zestawieniu 01–59](f2-powroty.md). Opisy łączą wcześniejsze oględziny z aktualnymi zmianami w kodzie. Ponowne obliczenia RGBA dla 67 par i 59 powrotów potwierdziły liczniki z CI. Chromium przy natywnym powiększeniu 200% sprawdziło 67 tras bez błędów szerokości ani położenia badanego elementu. W 59 próbach po odświeżeniu sprawdzono wejście klawiaturą przy 360 px i powrót do 1920 px. Dodatkowo sprawdzono 67 bezpośrednich wejść przy obu szerokościach 360 i 1920 px. Dolne krawędzie 15. wiersza przy 1920 × 1080 wyniosły ekran 3 — 943.4 px, ekran 5 — 984.5 px, ekran 6 — 939.7 px.

W kolumnie „Próby” są numery przypadków z [pliku scenariuszy](../../next/web/tests/f2-scenarios.spec.ts) jawnie sprawdzających numer ekranu. Pokrywają w ten sposób 48 tras. Kreska nie wyklucza osobnych testów modułowych. Numer nie dowodzi przetestowania wszystkich kontrolek.

|PNG|Wymaganie|Trasa|Próby|Wymiar|Różne|Duże|Δ p.p.|Obserwacja z porównania pierwszego widoku|
|---|---|---|---|---|---:|---:|---:|---|
|[1](f1/01-poczta.png)|P1 P2|`/f2/#/poczta/marta`|11, 12, 13, 18, 27, 33, 36, 37, 41, 43, 44, 47, 57|1586 × 992|69.44%|13.80%|-0.19|Wybór skrzynki ogranicza rozmowy, szkice i listy wysłane. Inny układ przycisków odpowiedzi i brak formatowania HTML w zwykłym tekście.|
|[2](f1/02-karta-klienta.png)|C2|`/f2/#/kontakty/marta`|29|1586 × 992|68.82%|15.28%|+0.11|Zmiana pracodawcy zachowuje wcześniejszą szansę Portu. Postęp wynika ze stanu sprzedaży. Oś czasu różni się od PNG.|
|[3](f1/03-kampania.png)|K2 K3|`/f2/#/kampanie/porty`|05, 17|1586 × 992|66.95%|15.15%|-1.63|W podglądzie pod nazwą uczestnika widnieją firma i adres. Wybór do operacji grupowej i podgląd rozdzielone. Dalsza różnica w filtrach.|
|[4](f1/04-dzisiaj.png)|A2|`/f2/#/dzisiaj`|04|1586 × 992|70.21%|16.56%|-0.01|Zakładki wątku, planu, szczegółów i powiązań oraz skrót do notatki. Inna liczba pozycji w grupach niż na PNG.|
|[5](f1/05-kontakty-i-edycja-osoby.png)|C1 C3|`/f2/#/kontakty-i-edycja-osoby`|06, 08, 30, 50|1586 × 992|72.47%|16.39%|-0.16|Imię i nazwisko w dwóch polach. Gwiazdka do wyboru adresu głównego. Pasek grup i akcji zbiorczych różni się od PNG.|
|[6](f1/06-firmy.png)|C4|`/f2/#/firmy`|02|1586 × 992|71.09%|16.46%|+0.04|Lista oddziela poprzedniego pracodawcę od bieżącego. Liczby otwartych szans i filtry uwzględniają zmianę firmy.|
|[7](f1/07-karta-firmy.png)|C4|`/f2/#/karta-firmy`|02, 48|1586 × 992|69.24%|12.99%|+0.59|Zadanie dla wykonawcy nie przenosi treści poufnej notatki. Dane kontaktowe pracownika po zmianie firmy znikają z listy poprzedniej firmy.|
|[8](f1/08-grupy-segmenty-i-tagi.png)|C5|`/f2/#/grupy-segmenty-i-tagi`|08|1586 × 992|77.95%|15.41%|+0.17|Kraj i język mają osobne nagłówki. W tabeli widać adresy i telefon, a podsumowanie porównuje adresy ze stałym składem. Układ warunków nadal różni się od PNG.|
|[9](f1/09-import-i-mapowanie.png)|C6|`/f2/#/import-i-mapowanie`|01, 07, 51|1586 × 992|73.83%|13.70%|+0.63|Sześć kolumn ze wskazaniem pomijanych pól i trzema wartościami z próbki. Lista pól i położenie wklejania CSV różnią się od koncepcji.|
|[10](f1/10-kontrola-importu-i-eksport.png)|C6|`/f2/#/kontrola-importu-i-eksport`|01, 07, 35, 50|1586 × 992|73.12%|13.01%|0.00|Tabela korekt liczy błędy zgodnie z mapowaniem. Prawy panel przed zastosowaniem pokazuje zakres importu. Makieta pokazuje również stan cofania.|
|[11](f1/11-pola-wlasne.png)|C7|`/f2/#/pola-wlasne`|—|1586 × 992|46.56%|14.81%|-0.59|Walidacja liczby całkowitej, zakresu i wymagalności. Rozmieszczenie ostrzeżeń i akcji różni się od PNG.|
|[12](f1/12-blokady-i-archiwum.png)|C8|`/f2/#/blokady-i-archiwum`|09, 10, 16, 25, 30, 31, 50|1586 × 992|75.45%|12.17%|+0.09|Historia osoby obejmuje adres w chwili sprzeciwu, archiwizację i przywrócenie. W stanie początkowym w tabeli jest wpis ogólny firmy.|
|[13](f1/13-scalanie-duplikatow.png)|C9|`/f2/#/scalanie-duplikatow`|09, 31|1586 × 992|72.49%|19.24%|-0.52|Osiem par. Dane z karty, dodatkowy adres, ograniczenia i historia po scaleniu. Układ potwierdzenia tożsamości różni się od PNG.|
|[14](f1/14-nowa-wiadomosc.png)|P3|`/f2/#/nowa-wiadomosc`|02, 06, 37, 44, 53|1586 × 992|62.24%|12.58%|0.00|Formularz zaczyna się od pustej treści. Kontrola odpowiedzi jest obok edytora. DW pozostaje puste zgodnie z F1.|
|[15](f1/15-materialy.png)|P4|`/f2/#/materialy`|47, 53|1586 × 992|73.90%|15.52%|+1.71|Dziesięć dokumentów w tabeli, foldery i odrębna kwarantanna. Podgląd jest próbką treści bez renderowania stron PDF.|
|[16](f1/16-kosz-i-archiwum.png)|P5|`/f2/#/kosz-i-archiwum`|13|1586 × 992|49.83%|12.63%|0.00|Start bez usuniętych listów. Stan 16-trash po przeniesieniu rozmowy pokazuje cztery kolumny oraz powiązania. Podgląd pojedynczego listu nie zawiera późniejszych odpowiedzi.|
|[17](f1/17-do-powiazania.png)|P1 P2|`/f2/#/do-powiazania`|10, 42, 50|1586 × 992|65.20%|15.44%|+0.00|Wątek z czterema wiadomościami i załącznikiem, aktywny list, po prawej karty propozycji i powiązania. Inna treść i przycisk bez wznawiania.|
|[18](f1/18-kampanie.png)|K1|`/f2/#/kampanie`|—|1586 × 992|67.43%|16.38%|0.00|Następna partia pochodzi z planu. Aktywna kampania ma 80/200 i 5/80 zgodnie z F1. Filtry obejmują prowadzącego.|
|[19](f1/19-nowa-kampania.png)|K1 K5|`/f2/#/nowa-kampania`|59|1586 × 992|35.86%|11.35%|0.00|Cztery rodzaje i formularz nazwy i prowadzącego bez kontekstu klienta, zgodnie z korektą F1. Inne pola i położenie akcji.|
|[20](f1/20-porty-przeglad.png)|K2|`/f2/#/porty-przeglad`|—|1586 × 992|77.35%|14.95%|0.00|Środek pokazuje postęp, najbliższe wysyłki, wyjątki i odpowiedzi. Porównanie wersji i historia w prawej kolumnie są mniej szczegółowe.|
|[21](f1/21-kwalifikacja-odbiorcow.png)|K3|`/f2/#/kwalifikacja-odbiorcow`|01, 41|1586 × 992|78.27%|16.56%|0.00|Podgląd wykluczenia chroni szkic decyzji w sprawie Marty. Tabela zawiera dodatkową pozycję z otwartą szansą i kontrolę K5.|
|[22](f1/22-tresc-i-kroki.png)|K4|`/f2/#/tresc-i-kroki`|14, 15, 45|1586 × 992|71.06%|10.81%|0.00|Kroki sekwencji po lewej. Edytor tekstowy bez narzędzi HTML. Inna wysokość podglądu i układ warunków.|
|[23](f1/23-zasady-kontaktu.png)|K5|`/f2/#/zasady-kontaktu`|—|1586 × 992|73.17%|14.80%|0.00|Wynik zasad dla Marty i kontekst szansy po prawej. Zasady obowiązkowe pokazane w tabeli, bez przełączników.|
|[24](f1/24-nadawcy-i-czas.png)|K6|`/f2/#/nadawcy-i-czas`|17, 38, 46, 55, 56|1586 × 992|63.17%|12.93%|0.00|Szczegóły limitów zajmują kilka wierszy. Tygodniowy rozkład obciążenia jest niżej niż w PNG.|
|[25](f1/25-kontrola-i-start.png)|K7|`/f2/#/kontrola-i-start`|01, 32, 34, 35|1586 × 992|80.38%|12.84%|0.00|Widok startowy ma mniej widocznych pozycji kontrolnych. Podgląd i działania są inaczej rozmieszczone.|
|[26](f1/26-kolejka-wysylek.png)|K8|`/f2/#/kolejka-wysylek`|34, 42|1586 × 992|71.36%|19.70%|+0.13|Skrzynka i stan ograniczają listę partii. Na małym ekranie kolumna adresu pozwala zawinąć tekst. Druga skrzynka nie ma zaplanowanych partii.|
|[27](f1/27-nieznany-wynik-wysylki.png)|K9|`/f2/#/nieznany-wynik-wysylki`|18, 33|1586 × 992|69.20%|17.01%|0.00|Zerwanie po przekazaniu treści, wynik nieznany. Cztery decyzje w formularzu. Widok kopii ma siedem wydzielonych prób bez zapisu.|
|[28](f1/28-szablony.png)|K10|`/f2/#/szablony`|—|1586 × 992|69.75%|11.17%|0.00|Domyślnie jedna wersja i pusty obszar porównania. PNG pokazuje bibliotekę z wieloma szablonami.|
|[29](f1/29-sprzedaz.png)|S1|`/f2/#/sprzedaz`|—|1586 × 992|85.61%|17.65%|+1.56|Filtry opiekuna i waluty, daty zamknięcia i sumy z danych. Sześć etapów i osobne kwoty EUR i PLN.|
|[30](f1/30-szanse-lista-i-etapy.png)|S1|`/f2/#/szanse-lista-i-etapy`|—|1586 × 992|69.61%|19.22%|-0.17|Wybór 10, 15 lub 25 wierszy i porównanie zaznaczonych ofert. Bez przeliczania kwot między walutami. Etapy różnią się od koncepcji.|
|[31](f1/31-szansa-sprzedazy.png)|S2|`/f2/#/szansa-sprzedazy`|19, 49|1586 × 992|65.01%|15.42%|0.00|Widok szansy ma pasek etapów, lecz krótszą historię i mniej widocznych kontaktów po lewej.|
|[32](f1/32-zadania.png)|S3|`/f2/#/zadania`|02, 21, 36, 37, 39, 43, 44, 48, 57|1586 × 992|69.68%|16.63%|+1.18|Telefony własne, zlecone i zespołowe. Zmiana wykonawcy usuwa nieaktualny filtr. Na starcie brak zleconych telefonów i inna zawartość grup niż na PNG.|
|[33](f1/33-kalendarz.png)|S4|`/f2/#/kalendarz`|20, 52, 58|1586 × 992|48.86%|9.11%|+0.03|Miniatura miesiąca, przejście między miesiącami, dzień i lista. Kalendarz startowy ma mniej wydarzeń niż koncepcja.|
|[34](f1/34-spotkanie-i-zaproszenia.png)|S4|`/f2/#/spotkanie-i-zaproszenia`|20, 52, 58|1586 × 992|59.87%|11.87%|0.00|Na starcie dwoje uczestników bez konfliktu. Ostrzeżenie pojawia się po zmianie godziny. Inna kolejność pól.|
|[35](f1/35-automatyzacje.png)|R1|`/f2/#/automatyzacje`|21, 36|1586 × 992|64.47%|15.33%|0.00|Widoczne są kroki jednej reguły. Wzorzec ma rozbudowaną listę automatyzacji i statystyki.|
|[36](f1/36-decyzje-i-wykonania.png)|R2|`/f2/#/decyzje-i-wykonania`|—|1586 × 992|70.77%|14.93%|+1.06|Kolejka zawiera jedną propozycję. Historia wykonań i błędów jest początkowo pusta. Na makiecie widać wcześniejsze działania.|
|[37](f1/37-raport-kampanii.png)|R3|`/f2/#/raport-kampanii`|01, 40|1586 × 992|64.84%|11.29%|0.00|Wykres ma inną wysokość i przebieg. Tabela wyników i odpowiedzi jest niżej.|
|[38](f1/38-raporty-operacyjne.png)|R3|`/f2/#/raporty-operacyjne`|—|1586 × 992|73.13%|12.42%|+0.01|Wykres jest wyższy, wierszy zestawienia jest mniej. Prawy panel nie ma dużych liczników.|
|[39](f1/39-raport-sprzedazy.png)|R3|`/f2/#/raport-sprzedazy`|49|1586 × 992|81.25%|15.30%|0.00|Pasek etapów ma inny kształt. Obszar atrybucji sprzedaży jest mniej rozbudowany.|
|[40](f1/40-integracje.png)|R4|`/f2/#/integracje`|28|1586 × 992|78.76%|12.69%|+0.14|Przykład JSON i historia osobnych prób webhooka w symulacji. Układ integracji różni się od PNG.|
|[41](f1/41-dostep-api.png)|R4|`/f2/#/dostep-api`|22|1586 × 992|63.95%|11.30%|+1.11|Filtry kluczy i jednorazowe wyświetlenie tokenu próbnego. Pierwsza lista zawiera jeden klucz.|
|[42](f1/42-kalendarze-zewnetrzne.png)|R4|`/f2/#/kalendarze-zewnetrzne`|58|1586 × 992|54.29%|12.63%|+1.14|Panel konfliktów pozwala zmienić termin i osobno aktualizować kopie. Przed pobraniem dostępności widoczne instrukcje zamiast przykładowych kolizji.|
|[43](f1/43-skrzynki.png)|U1|`/f2/#/skrzynki`|23, 32, 54|1586 × 992|72.32%|12.49%|+0.90|Dwie skrzynki zamiast pięciu, ostatni sukces i licznik pobrań w diagnostyce. Przed ponowną kontrolą nie ma historii prób.|
|[44](f1/44-dodaj-skrzynke.png)|U1|`/f2/#/dodaj-skrzynke`|23, 32, 54|1586 × 992|47.72%|12.80%|+0.30|Wybór dostawcy nad rozdzielonymi ustawieniami SMTP i IMAP. Przed pierwszym testem brak wyniku zamiast błędu IMAP. Bez danych CRM.|
|[45](f1/45-synchronizacja-i-limity.png)|U1|`/f2/#/synchronizacja-i-limity`|39, 46, 54|1586 × 992|60.56%|12.77%|+0.36|Foldery i limity pod postępem pobrania. Po prawej uprawnienia i diagnostyka. Przy starcie licznik wynosi zero.|
|[46](f1/46-nadawca-i-podpis.png)|U2|`/f2/#/nadawca-i-podpis`|—|1586 × 992|67.79%|10.68%|+0.03|Oddzielne pola podpisu i próbki dla czterech rodzajów wysyłki. Bez HTML i logo zgodnie z F1. Podgląd jest niżej niż na PNG.|
|[47](f1/47-domeny.png)|U3|`/f2/#/domeny`|24|1586 × 992|45.81%|12.76%|+1.90|Trzy domeny z własnymi selektorami. Rozdzielone nazwy i wartości. Mniej domen niż na PNG.|
|[48](f1/48-organizacja-i-zespol.png)|U4|`/f2/#/organizacja-i-zespol`|—|1586 × 992|61.19%|15.57%|+0.01|Obok zespołu i zaproszeń jest okres kontaktu. Przed zmianą widać wpływ na przykładową rezerwację. Inny układ kontroli organizacji.|
|[49](f1/49-role-i-uprawnienia.png)|U4|`/f2/#/role-i-uprawnienia`|35, 57|1586 × 992|79.80%|10.93%|0.00|Macierz ma mniej wierszy niż wzorzec. Brakuje równie czytelnego wyróżnienia skutków zmiany praw.|
|[50](f1/50-dziennik-audytu.png)|U4|`/f2/#/dziennik-audytu`|—|1586 × 992|78.66%|14.63%|+0.17|Filtry użytkownika, operacji i wyniku oraz porównanie zmian. Krótsza historia i brak filtra daty względem PNG.|
|[51](f1/51-siec-i-uslugi-publiczne.png)|U5|`/f2/#/siec-i-uslugi-publiczne`|25|1586 × 992|77.65%|15.37%|-0.30|Trzy kolumny. Zdarzenia i stan połączeń pośrodku. Animacja obejmuje cały widok. Telemetria jest symulowana.|
|[52](f1/52-certyfikaty-tls.png)|U5|`/f2/#/certyfikaty-tls`|24|1586 × 992|46.48%|11.59%|+0.61|Sześć domen. Edytor TLS obok listy i wybór rodzaju certyfikatu widoczne na pierwszym ekranie przy 1440, 1586 i 1920 px.|
|[53](f1/53-rezygnacja.png)|U6|`/f2/#/rezygnacja`|16, 25, 31|1586 × 992|15.67%|2.53%|-2.17|Wybór PL, DE lub EN oraz wersje pytania i wyniku. Widoczny stan zależy od zakresu rezygnacji.|
|[54](f1/54-stan-systemu.png)|U7|`/f2/#/stan-systemu`|—|1586 × 992|47.80%|15.00%|+0.02|Wykres wykorzystania dysku jest widoczny. Sekcja szczegółów opóźnionego zadania jest krótsza.|
|[55](f1/55-kopie-zapasowe.png)|U7|`/f2/#/kopie-zapasowe`|—|1587 × 991|71.67%|20.42%|-0.52|Sortowanie obu tabel według daty utworzenia. Osobne czasy transferu, 36 brakujących usunięć i niezależny wynik weryfikacji pliku.|
|[56](f1/56-odtwarzanie.png)|U7|`/f2/#/odtwarzanie`|26|1586 × 992|67.82%|17.90%|+0.45|Dziennik można filtrować. Ikony rozróżniają etapy wykonane i trwające. Liczba zdarzeń zależy od wykonanych prób.|
|[57](f1/57-aktualizacje.png)|U8|`/f2/#/aktualizacje`|26|1586 × 992|77.68%|17.79%|+2.90|Trzy kolumny z historią, kontrolą zgodności i planowanym terminem. Planowanie pozostaje nieaktywne do spełnienia warunków.|
|[58](f1/58-wyszukiwanie-i-powiadomienia.png)|A3|`/f2/#/wyszukiwanie-i-powiadomienia`|—|1586 × 992|79.04%|13.73%|+0.50|Firma bez osób jest widoczna po domenie, kontakt po numerze telefonu. Układ powiadomień i przykładowe prace w tle różnią się od koncepcji.|
|[59](f1/59-moje-konto.png)|A3|`/f2/#/moje-konto`|04, 27|1586 × 992|49.14%|12.28%|-0.44|Próbne sesje z danymi urządzeń, wybór gęstości, skróty i opcjonalne 2FA. Panel zestawu akcji ma inną zawartość niż PNG.|
|[60](f1/60-pierwsze-uruchomienie.png)|A1|`/f2/#/pierwsze-uruchomienie`|03|1586 × 992|32.59%|13.24%|0.00|Walidacja przy polu pojawia się po próbie zapisu. Inny znak produktu i tekst opcji instalacji.|
|[61](f1/61-logowanie.png)|A1|`/f2/#/logowanie`|—|1586 × 992|18.57%|4.22%|0.00|Dostępny wybór języka formularza. Znak produktu, etykiety, przycisk pokazania hasła i informacja o symulacji różnią się od wzorca.|
|[62](f1/62-weryfikacja-dwuetapowa.png)|A1|`/f2/#/weryfikacja-dwuetapowa`|04|1586 × 992|26.07%|9.32%|0.00|Po błędzie pole kodu jest czyszczone. Makieta zawiera sześć cyfr i odliczanie. Prototyp umożliwia natychmiastową poprawę.|
|[63](f1/63-odzyskiwanie-hasla.png)|A1|`/f2/#/odzyskiwanie-hasla`|—|1586 × 992|22.64%|8.72%|0.00|Na starcie brak potwierdzenia. Po wysłaniu widoczny komunikat i licznik ponowienia. Inne odstępy i znak produktu.|
|[64](f1/64-zaproszenie-do-zespolu.png)|A1|`/f2/#/zaproszenie-do-zespolu`|—|1586 × 992|29.37%|11.47%|0.00|Zaproszenie dla użytkownika demonstracyjnego. Walidacja przy powtórzeniu hasła. Inna nazwa organizacji i układ informacji.|
|[65](f1/65-pierwszy-dzien.png)|A1 A2|`/f2/#/pierwszy-dzien`|03, 08|1586 × 992|38.10%|8.65%|-0.05|Pięć kroków w demonstracji i cztery w nowej organizacji. Pola są początkowo puste. Telefon lub e-mail wystarczają do zapisania osoby z nazwą.|
|[66](f1/66-widok-mobilny.png)|A0|`/f2/#/widok-mobilny`|—|992 × 1586|44.62%|13.92%|+0.95|Nagłówek z kontaktem, firmą, kampanią i szansą. Anulowanie edycji pozostawia zapisane zadanie. Krótsza historia i inne pola terminu niż na PNG.|
|[67](f1/67-tryb-ciemny.png)|A0|`/f2/#/tryb-ciemny`|27|1586 × 992|90.45%|20.31%|+0.06|Data demonstracji i liczniki spotkań oraz szans. Lista spotkań jest na początku pusta. Liczba spraw i treść opisu różnią się od PNG.|

## Dostęp do paneli

[Próba klawiatury i paneli](../../next/web/tests/f2-keyboard-routes.spec.ts) sprawdziła też całą kontrolkę potwierdzenia i przycisk scalania w oknie 1440 × 900 oraz dostęp do paneli bocznych na 08, 13, 17, 22, 23, 28 i 38 w oknie 360 × 720. Z ostatniego wiersza duplikatów przechodzi do 10. Tabele mogą wymagać przewijania wewnątrz panelu.

W trybie lokalnym Ewa ma dostęp do zadań i swojego profilu. Sprawdzono odmowę po bezpośrednim wejściu na 60 adresów, wraz z brakiem pól danych i linków poza jej zakresem. Poza kontrolą odmowy były 32, 53, 59 i 61–64. Wyniki są w `evidence/f2/task-role.json`. To pomiar widoczności interfejsu. Kontrola dostępu w Django jest opisana w [F3](f3.md).

## Pierwsze 15 wierszy przy 1440 × 900

Weryfikacja A0 dotyczy trzech list z co najmniej 15 wpisami. Pozycje w pikselach CSS zmierzono względem górnej krawędzi okna. Każdy z 45 wierszy mieścił się w całości w pionie. Surowe współrzędne są w `evidence/f2/density-1440.json`.

|Trasa|Początek wiersza 1|Koniec wiersza 15|Zapas do dołu okna|
|---|---:|---:|---:|
|kampanie/porty|340.6|810.9|89.1|
|kontakty-i-edycja-osoby|305.6|850.5|49.5|
|firmy|155.9|811.7|88.3|

## 19 tras poza podstawowymi asercjami numeru widoku

Pełna [mapa adresów w testach](f2.md#mapa-kontroli) obejmuje wszystkie ekrany. Poniżej wybrane próby spoza głównego zestawu. Wskazanie adresu nie oznacza odbioru całego modułu. Dodatkowe przebiegi dla 23, 30, 36, 38, 50, 54, 63, 64 i 66 są w f2-other-routes.spec.ts.

|Ekran|Testy z adresem ekranu|
|---|---|
|[11](f1/11-pola-wlasne.png)|[f2-concurrent.spec.ts](../../next/web/tests/f2-concurrent.spec.ts)|
|[18](f1/18-kampanie.png)|[f2-queue.spec.ts](../../next/web/tests/f2-queue.spec.ts), [f2-revisions.spec.ts](../../next/web/tests/f2-revisions.spec.ts), [f2-scenarios.spec.ts](../../next/web/tests/f2-scenarios.spec.ts), [f2.spec.ts](../../next/web/tests/f2.spec.ts)|
|[20](f1/20-porty-przeglad.png)|[f2-ledger.spec.ts](../../next/web/tests/f2-ledger.spec.ts), [f2-template-history.spec.ts](../../next/web/tests/f2-template-history.spec.ts)|
|[23](f1/23-zasady-kontaktu.png)|[f2-eml.spec.ts](../../next/web/tests/f2-eml.spec.ts), [f2-other-routes.spec.ts](../../next/web/tests/f2-other-routes.spec.ts)|
|[28](f1/28-szablony.png)|[f2-content.spec.ts](../../next/web/tests/f2-content.spec.ts), [f2-template-history.spec.ts](../../next/web/tests/f2-template-history.spec.ts)|
|[29](f1/29-sprzedaz.png)|[f2-bundle.spec.ts](../../next/web/tests/f2-bundle.spec.ts), [f2.spec.ts](../../next/web/tests/f2.spec.ts)|
|[30](f1/30-szanse-lista-i-etapy.png)|[f2-other-routes.spec.ts](../../next/web/tests/f2-other-routes.spec.ts), [f2-desk-details.spec.ts](../../next/web/tests/f2-desk-details.spec.ts)|
|[36](f1/36-decyzje-i-wykonania.png)|[f2-other-routes.spec.ts](../../next/web/tests/f2-other-routes.spec.ts)|
|[38](f1/38-raporty-operacyjne.png)|[f2-other-routes.spec.ts](../../next/web/tests/f2-other-routes.spec.ts)|
|[46](f1/46-nadawca-i-podpis.png)|[f2-accounts.spec.ts](../../next/web/tests/f2-accounts.spec.ts)|
|[48](f1/48-organizacja-i-zespol.png)|[f2-workspace.spec.ts](../../next/web/tests/f2-workspace.spec.ts)|
|[50](f1/50-dziennik-audytu.png)|[f2-other-routes.spec.ts](../../next/web/tests/f2-other-routes.spec.ts), [f2-audit-scope.spec.ts](../../next/web/tests/f2-audit-scope.spec.ts)|
|[54](f1/54-stan-systemu.png)|[f2-other-routes.spec.ts](../../next/web/tests/f2-other-routes.spec.ts), [f2-shared-scope.spec.ts](../../next/web/tests/f2-shared-scope.spec.ts)|
|[55](f1/55-kopie-zapasowe.png)|[f2-reconciliation.spec.ts](../../next/web/tests/f2-reconciliation.spec.ts), [f2-desk-details.spec.ts](../../next/web/tests/f2-desk-details.spec.ts)|
|[58](f1/58-wyszukiwanie-i-powiadomienia.png)|[Odmowa dostępu](../../next/web/tests/f2-concurrent.spec.ts) · [Domena i telefon](../../next/web/tests/f2-search-company.spec.ts)|
|[61](f1/61-logowanie.png)|[f2-auth-edge.spec.ts](../../next/web/tests/f2-auth-edge.spec.ts), [f2-access-flow.spec.ts](../../next/web/tests/f2-access-flow.spec.ts)|
|[63](f1/63-odzyskiwanie-hasla.png)|[f2-other-routes.spec.ts](../../next/web/tests/f2-other-routes.spec.ts), [f2-access-flow.spec.ts](../../next/web/tests/f2-access-flow.spec.ts)|
|[64](f1/64-zaproszenie-do-zespolu.png)|[f2-other-routes.spec.ts](../../next/web/tests/f2-other-routes.spec.ts)|
|[66](f1/66-widok-mobilny.png)|[f2-other-routes.spec.ts](../../next/web/tests/f2-other-routes.spec.ts), [f2-access-flow.spec.ts](../../next/web/tests/f2-access-flow.spec.ts)|

## Dodatkowe stany po interakcji · pomiar [3502bcb](https://github.com/Lipskus/MailLido/actions/runs/52838799873)

W katalogu evidence/f2/states są osobne ujęcia. Tu Δ oznacza zmianę względem otwarcia tej samej trasy w tym samym przebiegu, przy tym samym rozmiarze. W obu przypadkach wzorcem jest oryginalny PNG. Stan po akcji nie zastępuje bazowego. Plik 27-keyboard.png dotyczy próby 27 na ekranie poczty i nie jest porównywany z makietą 27.

|Ekran|Plik|Duże|Δ p.p.|
|---|---|---|---|
|2|02-delegated.png|16.82%|+1.53|
|6|06-domain.png|17.44%|+0.99|
|16|16-trash.png|13.97%|+1.34|
|34|34-clash.png|14.08%|+2.20|
|60|60-short.png|13.68%|+0.44|
|61|61-filled.png|4.49%|+0.26|
|62|62-error.png|9.59%|+0.27|
|63|63-request.png|6.22%|-2.50|
|64|64-mismatch.png|8.24%|-3.24|
