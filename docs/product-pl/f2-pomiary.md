# MailLido · porównanie 67 ekranów i 59 scenariuszy

[Roadmapa](../roadmap.md) · [Próby i braki](f2-proby.md) · [Korekty F1](f1/przeglad.md) · [Pomiar 5e2e6a4](https://github.com/Lipskus/MailLido/actions/runs/52771993263)

**Identyczne obrazy: 0/67.** Pomiar obejmuje cały pierwszy widok Chromium w wymiarach PNG. Różne: dowolna różnica RGBA. Duże: różnica powyżej 32 w przynajmniej jednym kanale. Wynik nie rozróżnia błędu układu, różnicy fontu i wymaganej zmiany treści. Nie jest procentem ukończenia. W artefakcie prototype-browser-review otwórz evidence/f2/comparison/index.html.

Kolumna Δ pokazuje zmianę udziału dużych różnic w punktach procentowych względem [cc2e342](https://github.com/Lipskus/MailLido/actions/runs/52763551335). Liczba dużych różnic spadła na 63 ekranach. Wzrosła na 01, 13, 17 i 61. Średni udział dużych różnic zmienił się z 14.07% do 13.57%. Udział dowolnych różnic spadł na 67 ekranach. Na tę miarę silnie wpływa kolor tła. Każdy ekran ma w średniej tę samą wagę.

Dla 5e2e6a4 sprawdzono 67 zestawów wzorzec / wynik / różnice, 134 widoki przy 390 i 1440 px, 59 par przed odświeżeniem i po nim oraz ich adresy. Ponowne obliczenie różnic RGBA potwierdziło oba liczniki dla każdego PNG. W 38 parach zmienił się obraz po odświeżeniu. [Zestawienie wyników 01–59](f2-powroty.md).

W kolumnie „Próby” są numery przypadków z [pliku scenariuszy](../../next/web/tests/f2-scenarios.spec.ts) jawnie sprawdzających numer ekranu. Pokrywają w ten sposób 48 tras. Kreska nie wyklucza osobnych testów modułowych. Numer nie dowodzi przetestowania wszystkich kontrolek.

|PNG|Wymaganie|Trasa|Próby|Wymiar|Różne|Duże|Δ p.p.|Obserwacja z porównania pierwszego widoku|
|---|---|---|---|---|---:|---:|---:|---|
|[1](f1/01-poczta.png)|P1 P2|`/f2/#/poczta/marta`|11, 12, 13, 18, 27, 33, 36, 37, 41, 43, 44, 47, 57|1586 × 992|70.05%|14.14%|+0.41|Poczta ma podobny układ czterech kolumn. Lista pokazuje mniej pełnych wierszy, a narzędzia odpowiedzi są w innym miejscu.|
|[2](f1/02-karta-klienta.png)|C2|`/f2/#/kontakty/marta`|29|1586 × 992|68.13%|14.54%|-0.65|Historia zaczyna się wyżej. W prawej kolumnie brakuje widocznego zestawienia kolejnych kontaktów z makiety.|
|[3](f1/03-kampania.png)|K2 K3|`/f2/#/kampanie/porty`|05, 17|1586 × 992|67.62%|16.87%|-0.52|Pasek filtrów i numeracja stron różnią się wysokością. Historia uczestnika wypiera część akcji z prawej kolumny.|
|[4](f1/04-dzisiaj.png)|A2|`/f2/#/dzisiaj`|04|1586 × 992|68.24%|14.02%|-1.16|Po lewej grupy zadań, po prawej szczegóły i notatki. Inne grupowanie zadań, niższa gęstość i mniej wpisów w historii.|
|[5](f1/05-kontakty-i-edycja-osoby.png)|C1 C3|`/f2/#/kontakty-i-edycja-osoby`|06, 08, 30, 50|1586 × 992|70.34%|17.67%|-0.72|Zamiast paska zaznaczonych osób nad tabelą widać dodatkową nawigację. Przycisk zapisu jest wyżej.|
|[6](f1/06-firmy.png)|C4|`/f2/#/firmy`|02|1586 × 992|67.77%|16.72%|-0.80|Pusty formularz na starcie. Po wpisaniu domeny pojawia się ostrzeżenie o podobnej firmie. Dół formularza wymaga przewinięcia.|
|[7](f1/07-karta-firmy.png)|C4|`/f2/#/karta-firmy`|02, 48|1586 × 992|69.73%|12.62%|-0.72|Na środku widać mniej wpisów historii i plików. Formularz aktywności jest krótszy.|
|[8](f1/08-grupy-segmenty-i-tagi.png)|C5|`/f2/#/grupy-segmenty-i-tagi`|08|1586 × 992|78.47%|15.36%|-0.80|Lista warunków segmentu i podgląd grupy mają inne proporcje. Brakuje rozwiniętego zestawu reguł z PNG.|
|[9](f1/09-import-i-mapowanie.png)|C6|`/f2/#/import-i-mapowanie`|01, 07, 51|1586 × 992|73.76%|12.98%|-0.89|Widoczne etapy, mapowanie i wybór opiekuna. Inna liczba kolumn źródłowych i gęstość ustawień.|
|[10](f1/10-kontrola-importu-i-eksport.png)|C6|`/f2/#/kontrola-importu-i-eksport`|01, 07, 35, 50|1586 × 992|73.23%|13.24%|-0.62|Podgląd przed zastosowaniem importu, własny układ zakładek i wyników. Cofnięcie dopiero po imporcie.|
|[11](f1/11-pola-wlasne.png)|C7|`/f2/#/pola-wlasne`|—|1586 × 992|43.16%|15.38%|-1.11|Edytor liczby zajmuje węższy obszar. W widoku początkowym brakuje wyróżnionego ostrzeżenia i stopki działań.|
|[12](f1/12-blokady-i-archiwum.png)|C8|`/f2/#/blokady-i-archiwum`|09, 10, 16, 25, 30, 31, 50|1586 × 992|75.11%|12.13%|-0.45|Zestaw blokad jest krótszy. Górna część tabeli nie ma pełnego zestawu filtrów z makiety.|
|[13](f1/13-scalanie-duplikatow.png)|C9|`/f2/#/scalanie-duplikatow`|09, 31|1586 × 992|82.37%|17.23%|+0.16|W lewej kolumnie są duplikaty z importu. Lista pól i oznaczenia źródeł różnią się od wzorca.|
|[14](f1/14-nowa-wiadomosc.png)|P3|`/f2/#/nowa-wiadomosc`|02, 06, 37, 44, 53|1586 × 992|62.31%|12.76%|-0.14|Formularz zaczyna się od pustej treści. Kontrola odpowiedzi jest obok edytora. DW pozostaje puste zgodnie z F1.|
|[15](f1/15-materialy.png)|P4|`/f2/#/materialy`|47, 53|1586 × 992|64.59%|13.76%|-1.06|Brak rozwiniętego podglądu pliku i gęstej listy materiałów ze wzorca.|
|[16](f1/16-kosz-i-archiwum.png)|P5|`/f2/#/kosz-i-archiwum`|13|1586 × 992|49.72%|12.48%|-0.49|Pusty kosz na starcie. Po usunięciu wątku dostępne przywrócenie. Mniej rozmów i krótsza historia.|
|[17](f1/17-do-powiazania.png)|P1 P2|`/f2/#/do-powiazania`|10, 42, 50|1586 × 992|63.23%|13.67%|+0.20|Po lewej nierozpoznana rozmowa, pośrodku wiadomość, po prawej dopasowanie. Brakuje listy wielu kandydatów z podglądem.|
|[18](f1/18-kampanie.png)|K1|`/f2/#/kampanie`|—|1586 × 992|67.13%|16.52%|-0.55|Panel szczegółów po prawej pokazuje edycję i mniej danych o przebiegu kampanii.|
|[19](f1/19-nowa-kampania.png)|K1 K5|`/f2/#/nowa-kampania`|59|1586 × 992|56.70%|10.76%|-0.70|Są cztery rodzaje i formularz prowadzącego. Brak paska klienta wynika z korekty F1. Karty wyboru mają inną wysokość.|
|[20](f1/20-porty-przeglad.png)|K2|`/f2/#/porty-przeglad`|—|1586 × 992|77.44%|15.14%|-0.74|Środek pokazuje postęp, najbliższe wysyłki, wyjątki i odpowiedzi. Porównanie wersji i historia w prawej kolumnie są mniej szczegółowe.|
|[21](f1/21-kwalifikacja-odbiorcow.png)|K3|`/f2/#/kwalifikacja-odbiorcow`|01, 41|1586 × 992|78.26%|16.71%|-0.08|Wspólna tabela konfliktu, czterech wykluczeń i pięciu blokad. Zamiast danych z makiety są adresy testowe i dodatkowa kontrola K5.|
|[22](f1/22-tresc-i-kroki.png)|K4|`/f2/#/tresc-i-kroki`|14, 15, 45|1586 × 992|71.15%|10.98%|-0.67|Kroki sekwencji po lewej. Edytor tekstowy bez narzędzi HTML. Inna wysokość podglądu i układ warunków.|
|[23](f1/23-zasady-kontaktu.png)|K5|`/f2/#/zasady-kontaktu`|—|1586 × 992|81.14%|13.21%|-0.71|Zasady pokazano tabelą. Wzorzec grupuje przełączniki i wskazuje rezultat kontroli dla osoby.|
|[24](f1/24-nadawcy-i-czas.png)|K6|`/f2/#/nadawcy-i-czas`|17, 38, 46, 55, 56|1586 × 992|63.14%|13.00%|-0.40|Szczegóły limitów zajmują kilka wierszy. Tygodniowy rozkład obciążenia jest niżej niż w PNG.|
|[25](f1/25-kontrola-i-start.png)|K7|`/f2/#/kontrola-i-start`|01, 32, 34, 35|1586 × 992|80.48%|13.06%|-0.72|Widok startowy ma mniej widocznych pozycji kontrolnych. Podgląd i działania są inaczej rozmieszczone.|
|[26](f1/26-kolejka-wysylek.png)|K8|`/f2/#/kolejka-wysylek`|34, 42|1586 × 992|71.55%|19.21%|-0.81|Tygodniowy rozkład jest niższy i słabiej oddzielony od kolejki. Po prawej inne proporcje szczegółów.|
|[27](f1/27-nieznany-wynik-wysylki.png)|K9|`/f2/#/nieznany-wynik-wysylki`|18, 33|1586 × 992|69.36%|17.61%|-0.59|Lista ma podobny podział. Przebieg próby w panelu bocznym wymaga czytelniejszej osi czasu.|
|[28](f1/28-szablony.png)|K10|`/f2/#/szablony`|—|1586 × 992|69.84%|11.35%|-0.28|Domyślnie jedna wersja i pusty obszar porównania. PNG pokazuje bibliotekę z wieloma szablonami.|
|[29](f1/29-sprzedaz.png)|S1|`/f2/#/sprzedaz`|—|1586 × 992|91.24%|16.26%|-0.46|Tablica ma mniej informacji na karcie. Brakuje widocznego na makiecie zestawu filtrów nad kolumnami.|
|[30](f1/30-szanse-lista-i-etapy.png)|S1|`/f2/#/szanse-lista-i-etapy`|—|1586 × 992|77.34%|20.38%|-0.28|Tabela i panel mają inne szerokości. Boczne ustawienia etapów są krótsze od wzorca.|
|[31](f1/31-szansa-sprzedazy.png)|S2|`/f2/#/szansa-sprzedazy`|19, 49|1586 × 992|65.02%|15.43%|-0.40|Widok szansy ma pasek etapów, lecz krótszą historię i mniej widocznych kontaktów po lewej.|
|[32](f1/32-zadania.png)|S3|`/f2/#/zadania`|02, 21, 36, 37, 39, 43, 44, 48, 57|1586 × 992|65.59%|15.68%|-0.55|Prawa strona zaczyna od nowego telefonu zamiast edycji wybranego. Na liście nie widać paska filtrów z PNG.|
|[33](f1/33-kalendarz.png)|S4|`/f2/#/kalendarz`|20, 52, 58|1586 × 992|47.43%|9.13%|-0.67|W tygodniu jest tylko jedno wydarzenie. Z lewej nie ma miniatury miesiąca i szczegółów wybranego spotkania.|
|[34](f1/34-spotkanie-i-zaproszenia.png)|S4|`/f2/#/spotkanie-i-zaproszenia`|20, 52, 58|1586 × 992|59.82%|11.80%|-1.18|Na starcie dwoje uczestników bez konfliktu. Ostrzeżenie pojawia się po zmianie godziny. Inna kolejność pól.|
|[35](f1/35-automatyzacje.png)|R1|`/f2/#/automatyzacje`|21, 36|1586 × 992|64.51%|15.46%|-0.71|Widoczne są kroki jednej reguły. Wzorzec ma rozbudowaną listę automatyzacji i statystyki.|
|[36](f1/36-decyzje-i-wykonania.png)|R2|`/f2/#/decyzje-i-wykonania`|—|1586 × 992|84.50%|14.06%|-1.12|Brak widocznej tabeli kilku decyzji i dolnych zestawień ostatnich wykonań.|
|[37](f1/37-raport-kampanii.png)|R3|`/f2/#/raport-kampanii`|01, 40|1586 × 992|64.86%|11.36%|-0.93|Wykres ma inną wysokość i przebieg. Tabela wyników i odpowiedzi jest niżej.|
|[38](f1/38-raporty-operacyjne.png)|R3|`/f2/#/raporty-operacyjne`|—|1586 × 992|73.17%|12.50%|-0.31|Wykres jest wyższy, wierszy zestawienia jest mniej. Prawy panel nie ma dużych liczników.|
|[39](f1/39-raport-sprzedazy.png)|R3|`/f2/#/raport-sprzedazy`|49|1586 × 992|81.29%|15.40%|-0.81|Pasek etapów ma inny kształt. Obszar atrybucji sprzedaży jest mniej rozbudowany.|
|[40](f1/40-integracje.png)|R4|`/f2/#/integracje`|28|1586 × 992|84.46%|12.65%|-0.73|Menu zajmuje miejsce listy integracji. Brak widocznego przykładu treści webhooka po prawej.|
|[41](f1/41-dostep-api.png)|R4|`/f2/#/dostep-api`|22|1586 × 992|70.26%|10.45%|-0.42|Widok startowy pokazuje jeden klucz i dwa zakresy. Referencja zawiera dłuższą listę i kontrolki wyszukiwania.|
|[42](f1/42-kalendarze-zewnetrzne.png)|R4|`/f2/#/kalendarze-zewnetrzne`|58|1586 × 992|54.11%|11.52%|-0.48|Dwa konta są po lewej. Przed pobraniem zajętości i eksportem prawy panel pozostaje pusty, a wzorzec pokazuje konflikty i historię.|
|[43](f1/43-skrzynki.png)|U1|`/f2/#/skrzynki`|23, 32, 54|1586 × 992|71.76%|11.64%|-0.29|Tabela zawiera dwie skrzynki. Niżej brakuje rozbudowanego zestawienia zdarzeń i historii pobrań.|
|[44](f1/44-dodaj-skrzynke.png)|U1|`/f2/#/dodaj-skrzynke`|23, 32, 54|1586 × 992|47.63%|12.67%|-0.11|Zakładki dostawców i pola są widoczne. Wynik testu jest pusty przed próbą, a wzorzec pokazuje błąd IMAP.|
|[45](f1/45-synchronizacja-i-limity.png)|U1|`/f2/#/synchronizacja-i-limity`|39, 46, 54|1586 × 992|54.69%|12.52%|-0.35|Sekcja historii pobrań i limitów jest znacznie krótsza. Panel boczny ma mniej informacji o synchronizacji.|
|[46](f1/46-nadawca-i-podpis.png)|U2|`/f2/#/nadawca-i-podpis`|—|1586 × 992|68.86%|10.65%|-0.61|Po lewej widać ustawienia zamiast listy skrzynek. Edytor i podgląd tekstowy nie odtwarzają bogatego podpisu.|
|[47](f1/47-domeny.png)|U3|`/f2/#/domeny`|24|1586 × 992|45.67%|10.96%|-0.23|Widać mniej domen i krótszą listę wyników DNS. Brak kart powiązań w dolnej części.|
|[48](f1/48-organizacja-i-zespol.png)|U4|`/f2/#/organizacja-i-zespol`|—|1586 × 992|61.13%|15.46%|-0.47|Brak przykładowego oczekującego zaproszenia. Formularz zaproszenia i szczegóły organizacji są niższe.|
|[49](f1/49-role-i-uprawnienia.png)|U4|`/f2/#/role-i-uprawnienia`|35, 57|1586 × 992|79.86%|10.96%|-0.36|Macierz ma mniej wierszy niż wzorzec. Brakuje równie czytelnego wyróżnienia skutków zmiany praw.|
|[50](f1/50-dziennik-audytu.png)|U4|`/f2/#/dziennik-audytu`|—|1586 × 992|78.63%|14.64%|-0.41|Mało zdarzeń w tabeli. Stan przed zmianą i po niej ma inny układ niż we wzorcu.|
|[51](f1/51-siec-i-uslugi-publiczne.png)|U5|`/f2/#/siec-i-uslugi-publiczne`|25|1586 × 992|86.30%|15.62%|-0.32|Nie widać tabeli ostatnich zdarzeń i zestawienia testów połączeń w środkowej kolumnie.|
|[52](f1/52-certyfikaty-tls.png)|U5|`/f2/#/certyfikaty-tls`|24|1586 × 992|68.65%|10.76%|-0.48|Widoczna jest jedna domena. Lista certyfikatów i formularz odnowienia mają inny podział niż wzorzec.|
|[53](f1/53-rezygnacja.png)|U6|`/f2/#/rezygnacja`|16, 25, 31|1586 × 992|16.38%|4.70%|-0.22|Pytanie i przyciski są mniejsze. W prawym górnym rogu brak wyboru języka.|
|[54](f1/54-stan-systemu.png)|U7|`/f2/#/stan-systemu`|—|1586 × 992|47.89%|15.16%|-0.82|Wykres wykorzystania dysku jest widoczny. Sekcja szczegółów opóźnionego zadania jest krótsza.|
|[55](f1/55-kopie-zapasowe.png)|U7|`/f2/#/kopie-zapasowe`|—|1587 × 991|77.93%|20.38%|-0.64|Dwie tabele kopii i konfiguracja są widoczne. Historia ma mniej pozycji i inny rytm wierszy.|
|[56](f1/56-odtwarzanie.png)|U7|`/f2/#/odtwarzanie`|26|1586 × 992|75.76%|15.25%|-0.67|Stan początkowy nie przedstawia rozwiniętej kontroli różnic ani jej kolorowych wyników.|
|[57](f1/57-aktualizacje.png)|U8|`/f2/#/aktualizacje`|26|1586 × 992|84.12%|14.83%|-0.44|Menu zastępuje lewy panel z historią wersji. Brak rozwiniętego zestawienia zmian wydania.|
|[58](f1/58-wyszukiwanie-i-powiadomienia.png)|A3|`/f2/#/wyszukiwanie-i-powiadomienia`|—|1586 × 992|78.94%|13.32%|-0.79|Lista wyników ma mniej kolumn. Sekcja powiadomień i pracy w toku jest krótsza.|
|[59](f1/59-moje-konto.png)|A3|`/f2/#/moje-konto`|04, 27|1586 × 992|66.54%|12.92%|-0.42|Panel profilu jest szerszy. Prawa kolumna z sesjami zawiera mniej szczegółów i akcji.|
|[60](f1/60-pierwsze-uruchomienie.png)|A1|`/f2/#/pierwsze-uruchomienie`|03|1586 × 992|32.59%|13.24%|-0.08|Walidacja przy polu pojawia się po próbie zapisu. Inny znak produktu i tekst opcji instalacji.|
|[61](f1/61-logowanie.png)|A1|`/f2/#/logowanie`|—|1586 × 992|19.54%|6.21%|+0.13|Dostępny wybór języka formularza. Znak produktu, etykiety, przycisk pokazania hasła i informacja o symulacji różnią się od wzorca.|
|[62](f1/62-weryfikacja-dwuetapowa.png)|A1|`/f2/#/weryfikacja-dwuetapowa`|04|1586 × 992|26.07%|9.32%|-0.36|Po błędzie pole kodu jest czyszczone. Makieta zawiera sześć cyfr i odliczanie. Prototyp umożliwia natychmiastową poprawę.|
|[63](f1/63-odzyskiwanie-hasla.png)|A1|`/f2/#/odzyskiwanie-hasla`|—|1586 × 992|22.64%|8.72%|-0.02|Na starcie brak potwierdzenia. Po wysłaniu widoczny komunikat i licznik ponowienia. Inne odstępy i znak produktu.|
|[64](f1/64-zaproszenie-do-zespolu.png)|A1|`/f2/#/zaproszenie-do-zespolu`|—|1586 × 992|29.37%|11.47%|-0.03|Zaproszenie dla użytkownika demonstracyjnego. Walidacja przy powtórzeniu hasła. Inna nazwa organizacji i układ informacji.|
|[65](f1/65-pierwszy-dzien.png)|A1 A2|`/f2/#/pierwszy-dzien`|03, 08|1586 × 992|40.38%|8.59%|-0.59|Formularz pierwszego kontaktu jest pusty. Brak licznika postępu i ikon poszczególnych kroków.|
|[66](f1/66-widok-mobilny.png)|A0|`/f2/#/widok-mobilny`|—|992 × 1586|46.54%|12.97%|-0.55|Wątek zajmuje inną wysokość. Widoczny pasek działań przesuwa treść, formularz telefonu ma inny podział.|
|[67](f1/67-tryb-ciemny.png)|A0|`/f2/#/tryb-ciemny`|27|1586 × 992|91.29%|20.83%|-0.06|Ciemny widok ma trzy kolumny, ale mniej ikon i oznaczeń w tabeli oraz krótszą historię z prawej.|

## 19 tras poza podstawowymi asercjami numeru widoku

Poniższy indeks wskazuje pliki z bezpośrednim odwołaniem do trasy. Wskazanie adresu nie oznacza odbioru całego modułu. Dodatkowe przebiegi dla 23, 30, 36, 38, 50, 54, 63, 64 i 66 są w f2-other-routes.spec.ts.

|Ekran|Testy z adresem ekranu|
|---|---|
|[11](f1/11-pola-wlasne.png)|[f2-concurrent.spec.ts](../../next/web/tests/f2-concurrent.spec.ts)|
|[18](f1/18-kampanie.png)|[f2-queue.spec.ts](../../next/web/tests/f2-queue.spec.ts), [f2-revisions.spec.ts](../../next/web/tests/f2-revisions.spec.ts), [f2-scenarios.spec.ts](../../next/web/tests/f2-scenarios.spec.ts), [f2.spec.ts](../../next/web/tests/f2.spec.ts)|
|[20](f1/20-porty-przeglad.png)|[f2-ledger.spec.ts](../../next/web/tests/f2-ledger.spec.ts), [f2-template-history.spec.ts](../../next/web/tests/f2-template-history.spec.ts)|
|[23](f1/23-zasady-kontaktu.png)|[f2-other-routes.spec.ts](../../next/web/tests/f2-other-routes.spec.ts)|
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
|[58](f1/58-wyszukiwanie-i-powiadomienia.png)|[f2-concurrent.spec.ts](../../next/web/tests/f2-concurrent.spec.ts)|
|[61](f1/61-logowanie.png)|[f2-auth-edge.spec.ts](../../next/web/tests/f2-auth-edge.spec.ts), [f2-access-flow.spec.ts](../../next/web/tests/f2-access-flow.spec.ts)|
|[63](f1/63-odzyskiwanie-hasla.png)|[f2-other-routes.spec.ts](../../next/web/tests/f2-other-routes.spec.ts), [f2-access-flow.spec.ts](../../next/web/tests/f2-access-flow.spec.ts)|
|[64](f1/64-zaproszenie-do-zespolu.png)|[f2-other-routes.spec.ts](../../next/web/tests/f2-other-routes.spec.ts)|
|[66](f1/66-widok-mobilny.png)|[f2-other-routes.spec.ts](../../next/web/tests/f2-other-routes.spec.ts), [f2-access-flow.spec.ts](../../next/web/tests/f2-access-flow.spec.ts)|


## Dodatkowe stany po interakcji

W katalogu evidence/f2/states są osobne ujęcia. Tu Δ oznacza zmianę względem otwarcia tej samej trasy w tym samym przebiegu, przy tym samym rozmiarze. W obu przypadkach wzorcem jest oryginalny PNG. Stan po akcji nie zastępuje bazowego. Plik 27-keyboard.png dotyczy próby 27 na ekranie poczty i nie jest porównywany z makietą 27.

|Ekran|Plik|Duże|Δ p.p.|
|---|---|---|---|
|6|06-domain.png|16.40%|-0.33|
|16|16-trash.png|12.85%|+0.38|
|34|34-clash.png|14.00%|+2.20|
|60|60-short.png|13.68%|+0.44|
|61|61-filled.png|6.49%|+0.28|
|62|62-error.png|9.59%|+0.27|
|63|63-request.png|6.22%|-2.50|
|64|64-mismatch.png|8.24%|-3.24|
