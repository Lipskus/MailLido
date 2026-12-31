# MailLido · porównanie 67 ekranów i 59 scenariuszy

[Roadmapa](../roadmap.md) · [Próby i braki](f2-proby.md) · [Korekty F1](f1/przeglad.md) · [Pomiar 76b4600](https://github.com/Lipskus/MailLido/actions/runs/52915302865)

**Identyczne obrazy: 0/67.** Pomiar obejmuje cały pierwszy widok Chromium w wymiarach PNG. Różne: dowolna różnica RGBA. Duże: różnica powyżej 32 w przynajmniej jednym kanale. Wynik nie rozróżnia błędu układu, różnicy fontu i wymaganej zmiany treści. Nie jest procentem ukończenia. W artefakcie prototype-browser-review otwórz evidence/f2/comparison/index.html.

Kolumna Δ pokazuje zmianę udziału dużych różnic w punktach procentowych względem [b141cc1](https://github.com/Lipskus/MailLido/actions/runs/52806656669). Średni udział dużych różnic wynosi 13.95%. Porównanie kontrolek przy 360, 390, 1440 i 1920 px nie wykazało przycięcia, podziału słowa ani przesłonięcia środka kontrolki.

Dla 76b4600 CI zapisało wyniki 67 porównań z PNG, sprawdziło 134 widoki przy szerokościach 390 i 1440 px, 67 wejść klawiaturą przy 720 × 450 px i odmowy na 60 trasach. W 33 parach z 59 zmieniły się piksele po odświeżeniu. Wyniki w evidence/f2/summary.json i [zestawieniu 01–59](f2-powroty.md). Opisy łączą wcześniejsze oględziny z aktualnymi zmianami w kodzie. Ponowne obliczenia RGBA dla 67 par i 59 powrotów potwierdziły liczniki z CI. Chromium przy natywnym powiększeniu 200% sprawdziło 67 tras bez błędów szerokości ani położenia badanego elementu. W 59 próbach po odświeżeniu sprawdzono wejście klawiaturą przy 360 px i powrót do 1920 px. Dodatkowo sprawdzono 67 bezpośrednich wejść przy obu szerokościach 360 i 1920 px. Dolne krawędzie 15. wiersza przy 1920 × 1080 wyniosły ekran 3 — 943.1 px, ekran 5 — 980.6 px, ekran 6 — 979.3 px.

W kolumnie „Próby” są numery przypadków z [pliku scenariuszy](../../next/web/tests/f2-scenarios.spec.ts) jawnie sprawdzających numer ekranu. Asercje obejmują 67 tras. Raport przeglądarkowy dodatkowo rejestruje kolejność pierwszych wejść. Numer nie dowodzi przetestowania wszystkich kontrolek.

|PNG|Wymaganie|Trasa|Próby|Wymiar|Różne|Duże|Δ p.p.|Obserwacja z porównania pierwszego widoku|
|---|---|---|---|---|---:|---:|---:|---|
|[1](f1/01-poczta.png)|P1 P2|`/f2/#/poczta/marta`|11, 12, 13, 18, 27, 33, 36, 37, 41, 43, 44, 47, 57|1586 × 992|69.20%|13.61%|-0.38|Wybór skrzynki ogranicza rozmowy, szkice i listy wysłane. Inny układ przycisków odpowiedzi i brak formatowania HTML w zwykłym tekście.|
|[2](f1/02-karta-klienta.png)|C2|`/f2/#/kontakty/marta`|29|1586 × 992|68.92%|15.16%|-0.01|Zmiana pracodawcy zachowuje wcześniejszą szansę Portu. Postęp wynika ze stanu sprzedaży. Oś czasu różni się od PNG.|
|[3](f1/03-kampania.png)|K2 K3|`/f2/#/kampanie/porty`|05, 17|1586 × 992|67.05%|15.45%|-1.33|W podglądzie pod nazwą uczestnika widnieją firma i adres. Wybór do operacji grupowej i podgląd rozdzielone. Dalsza różnica w filtrach.|
|[4](f1/04-dzisiaj.png)|A2|`/f2/#/dzisiaj`|04|1586 × 992|69.91%|16.47%|-0.09|Zakładki wątku, planu, szczegółów i powiązań oraz skrót do notatki. Inna liczba pozycji w grupach niż na PNG.|
|[5](f1/05-kontakty-i-edycja-osoby.png)|C1 C3|`/f2/#/kontakty-i-edycja-osoby`|06, 08, 30, 50|1586 × 992|72.57%|16.41%|-0.14|Nazwane widoki zachowują filtr, sortowanie i układ kolumn. Formularz kontaktu i dane w tabeli różnią się od koncepcji.|
|[6](f1/06-firmy.png)|C4|`/f2/#/firmy`|02|1586 × 992|67.89%|16.56%|+0.13|Lista oddziela poprzedniego pracodawcę od bieżącego. Filtr liczby osób działa także po ukryciu i przesunięciu kolumny.|
|[7](f1/07-karta-firmy.png)|C4|`/f2/#/karta-firmy`|02, 48|1586 × 992|69.40%|14.24%|+1.85|Trzy pliki otwierają wybrane wersje w bibliotece. Ostatnie wiersze plików wymagają przewijania. Osobna próba kontroluje poufność notatki.|
|[8](f1/08-grupy-segmenty-i-tagi.png)|C5|`/f2/#/grupy-segmenty-i-tagi`|08|1586 × 992|79.98%|15.27%|+0.03|Kraj i język mają osobne nagłówki. W tabeli widać adresy i telefon, a podsumowanie porównuje adresy ze stałym składem. Warunki mają tryby „wszystkie” i „dowolny”. Wykluczenia są oddzielone od stałego składu.|
|[9](f1/09-import-i-mapowanie.png)|C6|`/f2/#/import-i-mapowanie`|01, 07, 51|1586 × 992|73.82%|13.65%|+0.58|Sześć kolumn ze wskazaniem pomijanych pól i trzema wartościami z próbki. Lista pól i położenie wklejania CSV różnią się od koncepcji.|
|[10](f1/10-kontrola-importu-i-eksport.png)|C6|`/f2/#/kontrola-importu-i-eksport`|01, 07, 35, 50|1586 × 992|73.17%|13.09%|+0.08|Tabela korekt liczy błędy zgodnie z mapowaniem. Prawy panel przed zastosowaniem pokazuje zakres importu. Makieta pokazuje również stan cofania.|
|[11](f1/11-pola-wlasne.png)|C7|`/f2/#/pola-wlasne`|51|1586 × 992|46.51%|14.74%|-0.66|Walidacja liczby całkowitej, zakresu i wymagalności. Rozmieszczenie ostrzeżeń i akcji różni się od PNG.|
|[12](f1/12-blokady-i-archiwum.png)|C8|`/f2/#/blokady-i-archiwum`|09, 10, 16, 25, 30, 31, 50|1586 × 992|75.47%|12.19%|+0.11|Historia osoby obejmuje adres w chwili sprzeciwu, archiwizację i przywrócenie. W stanie początkowym w tabeli jest wpis ogólny firmy.|
|[13](f1/13-scalanie-duplikatow.png)|C9|`/f2/#/scalanie-duplikatow`|09, 31|1586 × 992|66.89%|18.53%|-1.24|Podgląd obejmuje grupy ręczne wybranej osoby i źródła rekordów. Ograniczenia pozostają obowiązkowe. Różnice w układzie pól i osi zdarzeń.|
|[14](f1/14-nowa-wiadomosc.png)|P3|`/f2/#/nowa-wiadomosc`|02, 06, 37, 44, 53|1586 × 992|62.27%|12.61%|+0.02|Formularz zaczyna się od pustej treści. Kontrola odpowiedzi jest obok edytora. DW pozostaje puste zgodnie z F1.|
|[15](f1/15-materialy.png)|P4|`/f2/#/materialy`|47, 53|1586 × 992|73.86%|15.46%|+1.65|Dziesięć dokumentów w tabeli, foldery i odrębna kwarantanna. Podgląd jest próbką treści bez renderowania stron PDF.|
|[16](f1/16-kosz-i-archiwum.png)|P5|`/f2/#/kosz-i-archiwum`|13|1586 × 992|55.70%|16.19%|+3.56|Początkowo widać osiem starszych wiadomości z osobnego kosza demonstracyjnego. Stan 16-trash po przeniesieniu rozmowy pokazuje cztery kolumny oraz powiązania. Podgląd pojedynczego listu nie zawiera późniejszych odpowiedzi.|
|[17](f1/17-do-powiazania.png)|P1 P2|`/f2/#/do-powiazania`|10, 42, 50|1586 × 992|65.23%|15.50%|+0.06|Wątek z czterema wiadomościami i załącznikiem, aktywny list, po prawej karty propozycji i powiązania. Inna treść i przycisk bez wznawiania.|
|[18](f1/18-kampanie.png)|K1|`/f2/#/kampanie`|01|1586 × 992|67.05%|16.36%|-0.02|Następna partia pochodzi z planu. Aktywna kampania ma 80/200 i 5/80 zgodnie z F1. Panel rozróżnia rozpoczęte kontakty i liczbę listów. Z odpowiedzi można otworzyć kartę osoby.|
|[19](f1/19-nowa-kampania.png)|K1 K5|`/f2/#/nowa-kampania`|59|1586 × 992|35.84%|11.33%|-0.02|Piętnaście języków ma własne próbki. Treść i nadawcy są przykładowi.|
|[20](f1/20-porty-przeglad.png)|K2|`/f2/#/porty-przeglad`|01|1586 × 992|77.18%|15.52%|+0.57|Środek pokazuje postęp, najbliższe wysyłki, wyjątki i odpowiedzi. Dwie karty w prawej kolumnie porównują wyniki. Historia zawiera zdarzenia kampanii.|
|[21](f1/21-kwalifikacja-odbiorcow.png)|K3|`/f2/#/kwalifikacja-odbiorcow`|01, 41|1586 × 992|68.30%|16.51%|-0.05|Podgląd wykluczenia chroni szkic decyzji w sprawie Marty. Tabela zawiera dodatkową pozycję z otwartą szansą i kontrolę K5.|
|[22](f1/22-tresc-i-kroki.png)|K4|`/f2/#/tresc-i-kroki`|14, 15, 45|1586 × 992|71.10%|10.86%|+0.05|Kroki sekwencji po lewej. Edytor tekstowy bez narzędzi HTML. Inna wysokość podglądu i układ warunków.|
|[23](f1/23-zasady-kontaktu.png)|K5|`/f2/#/zasady-kontaktu`|41|1586 × 992|73.15%|14.81%|0.00|Wynik zasad dla Marty i kontekst szansy po prawej. Zasady obowiązkowe pokazane w tabeli, bez przełączników.|
|[24](f1/24-nadawcy-i-czas.png)|K6|`/f2/#/nadawcy-i-czas`|17, 38, 46, 55, 56|1586 × 992|61.66%|13.43%|+0.50|Prognoza PL i DE przelicza się z planu. Do 850 px karta odróżnia skrzynkę i Reply-To. Dane i kolumny pozostały inne niż w PNG.|
|[25](f1/25-kontrola-i-start.png)|K7|`/f2/#/kontrola-i-start`|01, 32, 34, 35|1586 × 992|81.54%|13.25%|+0.41|Ocena gotowości i cztery próbki PL i DE dla dwóch nadawców. Zakres kontroli jest szerszy niż na PNG.|
|[26](f1/26-kolejka-wysylek.png)|K8|`/f2/#/kolejka-wysylek`|34, 42|1586 × 992|70.92%|18.41%|-1.15|Suma tygodnia i wstrzymanych pozycji wynika z planu. Wybór partii znajduje się przy terminie. Druga skrzynka nie ma zaplanowanej partii.|
|[27](f1/27-nieznany-wynik-wysylki.png)|K9|`/f2/#/nieznany-wynik-wysylki`|18, 33|1586 × 992|69.44%|16.52%|-0.49|Zerwanie po przekazaniu treści, wynik nieznany. Cztery decyzje w formularzu. Zaznaczenie i kopiowanie identyfikatora działają również w widoku telefonu. Widok kopii ma siedem wydzielonych prób bez zapisu.|
|[28](f1/28-szablony.png)|K10|`/f2/#/szablony`|14|1586 × 992|71.48%|13.45%|+2.28|Dziesięć szablonów, trzy grupy i osobny szkic każdej pozycji. Przykładowe nazwy różnią się od PNG.|
|[29](f1/29-sprzedaz.png)|S1|`/f2/#/sprzedaz`|19|1586 × 992|69.04%|18.34%|+2.25|Pięć kolumn na starcie, szósta dla przegranych. Aktywna karta ma obrys. Dane próbne i wysokości kart różnią się od PNG.|
|[30](f1/30-szanse-lista-i-etapy.png)|S1|`/f2/#/szanse-lista-i-etapy`|19|1586 × 992|69.53%|20.58%|+1.19|Etapy otwarte można przestawiać bez przenoszenia szans. Zestawienie obejmuje osobne waluty. Po prawej inne akcje i położenie prognozy niż na PNG.|
|[31](f1/31-szansa-sprzedazy.png)|S2|`/f2/#/szansa-sprzedazy`|19, 49|1586 × 992|63.65%|14.32%|-1.10|Osobne karty z tablicy zachowują własne notatki. Widok szansy ma pasek etapów, lecz krótszą historię i mniej widocznych kontaktów po lewej.|
|[32](f1/32-zadania.png)|S3|`/f2/#/zadania`|02, 21, 36, 37, 39, 43, 44, 48, 57|1586 × 992|68.71%|16.37%|+0.92|Telefony własne, zlecone i zespołowe. Zmiana wykonawcy usuwa nieaktualny filtr. Na starcie brak zleconych telefonów i inna zawartość grup niż na PNG.|
|[33](f1/33-kalendarz.png)|S4|`/f2/#/kalendarz`|20, 52, 58|1586 × 992|48.81%|9.04%|-0.04|Miniatura miesiąca, przejście między miesiącami, dzień i lista. Kalendarz startowy ma mniej wydarzeń niż koncepcja.|
|[34](f1/34-spotkanie-i-zaproszenia.png)|S4|`/f2/#/spotkanie-i-zaproszenia`|20, 52, 58|1586 × 992|59.89%|11.85%|-0.02|Zaproszenie i anulowanie odnoszą się do ostatnio wysłanego terminu i adresata. Obecny układ różni się od PNG.|
|[35](f1/35-automatyzacje.png)|R1|`/f2/#/automatyzacje`|21, 36|1586 × 992|71.33%|15.89%|+0.56|Symulacja wskazuje zadanie bez zapisu. Dane kontaktu z prototypu.|
|[36](f1/36-decyzje-i-wykonania.png)|R2|`/f2/#/decyzje-i-wykonania`|21|1586 × 992|70.79%|14.98%|+1.12|Dziennik używa danych z momentu zatwierdzenia. Przykłady różnią się od makiety.|
|[37](f1/37-raport-kampanii.png)|R3|`/f2/#/raport-kampanii`|01, 40|1586 × 992|65.04%|11.32%|+0.03|Filtr działa na konto nadawcze. Wykres i odpowiedzi wynikają z tej samej kohorty. Obowiązuje korekta F1.|
|[38](f1/38-raporty-operacyjne.png)|R3|`/f2/#/raporty-operacyjne`|40|1586 × 992|72.11%|13.02%|+0.60|Wykres dwóch serii, tabela i procenty z tego samego okresu. Obciążenie i kolejka obejmują zaznaczoną skrzynkę. Główna skrzynka ma przykładowy pomiar pojemności, druga pokazuje brak danych.|
|[39](f1/39-raport-sprzedazy.png)|R3|`/f2/#/raport-sprzedazy`|49|1586 × 992|81.39%|15.38%|+0.09|Sumy według etapów i walut otwierają składowe. Rozróżnienie walut i przykładowy zestaw szans zmieniają układ względem PNG.|
|[40](f1/40-integracje.png)|R4|`/f2/#/integracje`|28|1586 × 992|78.75%|12.94%|+0.40|Podgląd domyślnie bez kontaktu. Próbne pola kontaktu wymagają odczytu. Historia zależy od wykonanych prób.|
|[41](f1/41-dostep-api.png)|R4|`/f2/#/dostep-api`|22|1586 × 992|64.20%|13.37%|+3.18|Filtry kluczy i jednorazowe wyświetlenie tokenu próbnego. Wymiana i unieważnienie są rozdzielone. Dostępnych jest dziesięć zakresów próbnych, wszystkie początkowo wyłączone. Kody i opisy obok siebie.|
|[42](f1/42-kalendarze-zewnetrzne.png)|R4|`/f2/#/kalendarze-zewnetrzne`|58|1586 × 992|54.15%|12.72%|+1.23|Kolizje prezentują oba przedziały i część wspólną. Bez pierwszego importu nie ma konfliktów ani historii eksportu.|
|[43](f1/43-skrzynki.png)|U1|`/f2/#/skrzynki`|23, 32, 54|1586 × 992|72.32%|12.49%|+0.90|Diagnostyka dwóch kont zamiast pięciu na makiecie. Nieaktywna skrzynka ma akcję naprawy.|
|[44](f1/44-dodaj-skrzynke.png)|U1|`/f2/#/dodaj-skrzynke`|23, 32, 54|1586 × 992|47.66%|12.80%|+0.31|Połączenie próbne obsługuje błąd IMAP i osobną aktywację. Brak zapisanych haseł i wyniku przed testem.|
|[45](f1/45-synchronizacja-i-limity.png)|U1|`/f2/#/synchronizacja-i-limity`|39, 46, 54|1586 × 992|60.78%|12.81%|+0.41|Rezerwa dotyczy wysyłek. Zamiast danych kontaktu jest stan odbioru i uprawnienia. Historię pobiera się oddzielnie.|
|[46](f1/46-nadawca-i-podpis.png)|U2|`/f2/#/nadawca-i-podpis`|32|1586 × 992|68.16%|11.80%|+1.15|Dziewięć języków. Podgląd bez HTML i logo dla zwykłego tekstu. Stopka zależy od kategorii wiadomości.|
|[47](f1/47-domeny.png)|U3|`/f2/#/domeny`|24|1586 × 992|46.08%|12.87%|+2.02|Ostrzeżenie o DKIM oraz test lokalnego rekordu demo. Danych DNS z makiety nie użyto.|
|[48](f1/48-organizacja-i-zespol.png)|U4|`/f2/#/organizacja-i-zespol`|35|1586 × 992|47.84%|16.26%|+0.70|Zaproszenie z wybraną skrzynką trafia do 64. Odnowienie unieważnia stary odnośnik. To stan prototypu.|
|[49](f1/49-role-i-uprawnienia.png)|U4|`/f2/#/role-i-uprawnienia`|35, 57|1586 × 992|65.07%|13.49%|+2.56|Podgląd przed zapisem wyróżnia dodane i odebrane prawa oraz skutki cofnięcia delegacji. Osobne filtry członków i tabela dostępu do poczty. Macierz pomija faktury i obszary spoza F1.|
|[50](f1/50-dziennik-audytu.png)|U4|`/f2/#/dziennik-audytu`|22|1586 × 992|78.73%|14.62%|+0.15|Dodano daty, obiekt i kolejność czasu. Krótsza historia niż w PNG. Przeszły próby przecięcia filtrów i ich wyczyszczenia.|
|[51](f1/51-siec-i-uslugi-publiczne.png)|U5|`/f2/#/siec-i-uslugi-publiczne`|25|1586 × 992|78.92%|15.42%|-0.25|Trzy kolumny. Zdarzenia i stan połączeń pośrodku. Animacja obejmuje cały widok. Telemetria jest symulowana.|
|[52](f1/52-certyfikaty-tls.png)|U5|`/f2/#/certyfikaty-tls`|24|1586 × 992|46.76%|11.65%|+0.67|Sześć domen. Edytor TLS obok listy i wybór rodzaju certyfikatu widoczne na pierwszym ekranie przy 1440, 1586 i 1920 px.|
|[53](f1/53-rezygnacja.png)|U6|`/f2/#/rezygnacja`|16, 25, 31|1586 × 992|15.67%|2.53%|-2.17|Wybór PL, DE lub EN oraz wersje pytania i wyniku. Widoczny stan zależy od zakresu rezygnacji.|
|[54](f1/54-stan-systemu.png)|U7|`/f2/#/stan-systemu`|54|1586 × 992|47.10%|14.99%|+0.02|Wykres wykorzystania dysku jest widoczny. Sekcja szczegółów opóźnionego zadania jest krótsza.|
|[55](f1/55-kopie-zapasowe.png)|U7|`/f2/#/kopie-zapasowe`|26|1587 × 991|71.39%|19.80%|-1.14|Osobne wskazania pliku lokalnego i pełnego transferu, niezgodność odtworzenia widoczna przy poprawnym pliku. Dane historyczne różnią się od koncepcji.|
|[56](f1/56-odtwarzanie.png)|U7|`/f2/#/odtwarzanie`|26|1586 × 992|67.73%|16.35%|-1.10|Dla pary próbnej ponowienie kontroli unieważnia stary wynik miejsca. Bez odtwarzania hostów.|
|[57](f1/57-aktualizacje.png)|U8|`/f2/#/aktualizacje`|26|1586 × 992|65.68%|15.89%|+1.00|Okno w czasie Warszawy wymaga jednoznacznej godziny. Zmiana zapisanego terminu wymaga usunięcia planu. Trzy kolumny. Plan próbny nie wykonuje aktualizacji.|
|[58](f1/58-wyszukiwanie-i-powiadomienia.png)|A3|`/f2/#/wyszukiwanie-i-powiadomienia`|05|1586 × 992|79.62%|14.92%|+1.69|Test po zmianie odstępów i szerokości sortowania przeszedł przy 1440 i 1920 px. Rozdzielono prace zakończone i otwarte. Ponowienie eksportu zależy od aktualnych praw.|
|[59](f1/59-moje-konto.png)|A3|`/f2/#/moje-konto`|04, 27|1586 × 992|46.14%|12.45%|-0.28|Próbne sesje z danymi urządzeń, wybór gęstości, skróty i opcjonalne 2FA. Panel zestawu akcji ma inną zawartość niż PNG.|
|[60](f1/60-pierwsze-uruchomienie.png)|A1|`/f2/#/pierwsze-uruchomienie`|03|1586 × 992|31.66%|11.83%|-1.41|Walidacja przy polu pojawia się po próbie zapisu. Inny znak produktu i tekst opcji instalacji.|
|[61](f1/61-logowanie.png)|A1|`/f2/#/logowanie`|04|1586 × 992|18.57%|4.22%|0.00|Błędny adres lub brak hasła ustawia fokus w polu z opisem błędu.|
|[62](f1/62-weryfikacja-dwuetapowa.png)|A1|`/f2/#/weryfikacja-dwuetapowa`|04|1586 × 992|25.40%|10.01%|+0.69|Po błędzie pole kodu jest czyszczone. Makieta zawiera sześć cyfr i odliczanie. Czas blokady rośnie po błędnych próbach. Pole maskuje cyfry.|
|[63](f1/63-odzyskiwanie-hasla.png)|A1|`/f2/#/odzyskiwanie-hasla`|04|1586 × 992|22.64%|8.72%|0.00|Nieprawidłowy adres ma alert przy polu. Odpowiedź na poprawny format nie ujawnia istnienia konta.|
|[64](f1/64-zaproszenie-do-zespolu.png)|A1|`/f2/#/zaproszenie-do-zespolu`|35|1586 × 992|27.53%|7.61%|-3.86|Zaproszenie dla użytkownika demonstracyjnego. Walidacja przy powtórzeniu hasła. Inna nazwa organizacji i układ informacji.|
|[65](f1/65-pierwszy-dzien.png)|A1 A2|`/f2/#/pierwszy-dzien`|03, 08|1586 × 992|39.79%|9.14%|+0.45|Pięć kroków w demonstracji i cztery w nowej organizacji. Pola są początkowo puste. Telefon lub e-mail wystarczają do zapisania osoby z nazwą.|
|[66](f1/66-widok-mobilny.png)|A0|`/f2/#/widok-mobilny`|27|992 × 1586|44.33%|14.29%|+1.31|Rozwinięte zadanie zachowuje dostęp do rozmowy i zakładek. Kontrola uwzględnia przewijanie wnętrza panelu.|
|[67](f1/67-tryb-ciemny.png)|A0|`/f2/#/tryb-ciemny`|27|1586 × 992|90.38%|21.69%|+1.44|Kontakt nad firmą, właściciel przed terminem, zaznaczenie w ramce. Wybrany termin i kolejność pozostają wspólne z jasnym widokiem. Nadal inne dane i położenie zaznaczenia.|

## Dostęp do paneli

[Próba klawiatury i paneli](../../next/web/tests/f2-keyboard-routes.spec.ts) sprawdziła też całą kontrolkę potwierdzenia i przycisk scalania w oknie 1440 × 900 oraz dostęp do paneli bocznych na 08, 13, 17, 22, 23, 28 i 38 w oknie 360 × 720. Z ostatniego wiersza duplikatów przechodzi do 10. Tabele mogą wymagać przewijania wewnątrz panelu.

W trybie lokalnym Ewa ma dostęp do zadań i swojego profilu. Sprawdzono odmowę po bezpośrednim wejściu na 60 adresów, wraz z brakiem pól danych i linków poza jej zakresem. Poza kontrolą odmowy były 32, 53, 59 i 61–64. Wyniki są w `evidence/f2/task-role.json`. To pomiar widoczności interfejsu. Kontrola dostępu w Django jest opisana w [F3](f3.md).

## Pierwsze 15 wierszy przy 1440 × 900

Weryfikacja A0 dotyczy trzech list z co najmniej 15 wpisami. Pozycje w pikselach CSS zmierzono względem górnej krawędzi okna. Każdy z 45 wierszy mieścił się w całości w pionie. Surowe współrzędne są w `evidence/f2/density-1440.json`.

|Trasa|Początek wiersza 1|Koniec wiersza 15|Zapas do dołu okna|
|---|---:|---:|---:|
|kampanie/porty|341.5|811.9|88.1|
|kontakty-i-edycja-osoby|299.0|844.0|56.0|
|firmy|192.9|842.1|57.9|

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

## Dodatkowe stany po interakcji · pomiar [76b4600](https://github.com/Lipskus/MailLido/actions/runs/52915302865)

W katalogu evidence/f2/states są osobne ujęcia. Tu Δ oznacza zmianę względem otwarcia tej samej trasy w tym samym przebiegu, przy tym samym rozmiarze. W obu przypadkach wzorcem jest oryginalny PNG. Stan po akcji nie zastępuje bazowego. Plik 27-keyboard.png dotyczy próby 27 na ekranie poczty i nie jest porównywany z makietą 27.

|Ekran|Plik|Duże|Δ p.p.|
|---|---|---|---|
|2|02-delegated.png|16.63%|+1.48|
|6|06-domain.png|17.60%|+1.05|
|16|16-trash.png|14.00%|-2.18|
|34|34-clash.png|14.05%|+2.20|
|60|60-short.png|12.17%|+0.34|
|61|61-filled.png|4.47%|+0.25|
|62|62-error.png|7.98%|-2.03|
|63|63-request.png|6.22%|-2.50|
|64|64-mismatch.png|12.29%|+4.68|
