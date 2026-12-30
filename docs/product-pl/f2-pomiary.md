# MailLido · porównanie 67 ekranów i 59 scenariuszy

[Roadmapa](../roadmap.md) · [Próby i braki](f2-proby.md) · [Korekty F1](f1/przeglad.md) · [Pomiar cc2e342](https://github.com/Lipskus/MailLido/actions/runs/52763551335)

**Identyczne obrazy: 0/67.** Pomiar obejmuje cały pierwszy widok Chromium w wymiarach PNG. Różne: dowolna różnica RGBA. Duże: różnica powyżej 32 w przynajmniej jednym kanale. Wynik nie rozróżnia błędu układu, różnicy fontu i wymaganej zmiany treści. Nie jest procentem ukończenia. W artefakcie prototype-browser-review otwórz evidence/f2/comparison/index.html.

Kolumna Δ pokazuje zmianę udziału dużych różnic w punktach procentowych względem [b5afc82](https://github.com/Lipskus/MailLido/actions/runs/52751627738). Spadek na 10 ekranach, wzrost na 12, bez zmiany na 45. Porównanie dotyczy stanu po otwarciu trasy. Inny stan formularza, krótsza lista rekordów lub korekta F1 też zmieniają wynik. Obserwacje opisują widoczny kadr, bez wnioskowania o dostępności działań w dalszych krokach.

Dla cc2e342 sprawdzono 67 zestawów wzorzec / wynik / różnice, 134 zrzuty przy 390 i 1440 px, 59 par przed odświeżeniem i po nim oraz ich adresy. Ponowne obliczenie różnic RGBA dla każdego PNG potwierdziło oba liczniki z CI. Zrzuty 35 prób zmieniły się po odświeżeniu. To osobne porównanie. Przykładowo w 11 znika powiadomienie i zmienia się przewinięcie wątku, a w 47 znika powiadomienie. O zapisie danych rozstrzygają asercje konkretnej próby.

W kolumnie „Próby” są numery przypadków z [pliku scenariuszy](../../next/web/tests/f2-scenarios.spec.ts) jawnie sprawdzających numer ekranu. Pokrywają w ten sposób 48 tras. Kreska nie wyklucza osobnych testów modułowych. Numer nie dowodzi przetestowania wszystkich kontrolek.

|PNG|Wymaganie|Trasa|Próby|Wymiar|Różne|Duże|Δ p.p.|Obserwacja z porównania pierwszego widoku|
|---|---|---|---|---|---:|---:|---:|---|
|[1](f1/01-poczta.png)|P1 P2|`/f2/#/poczta/marta`|11, 12, 13, 18, 27, 33, 36, 37, 41, 43, 44, 47, 57|1586 × 992|92.05%|13.74%|0.00|Poczta ma podobny układ czterech kolumn. Lista pokazuje mniej pełnych wierszy, a narzędzia odpowiedzi są w innym miejscu.|
|[2](f1/02-karta-klienta.png)|C2|`/f2/#/kontakty/marta`|29|1586 × 992|90.77%|15.19%|0.00|Historia zaczyna się wyżej. W prawej kolumnie brakuje widocznego zestawienia kolejnych kontaktów z makiety.|
|[3](f1/03-kampania.png)|K2 K3|`/f2/#/kampanie/porty`|05, 17|1586 × 992|90.66%|17.39%|0.00|Pasek filtrów i numeracja stron różnią się wysokością. Historia uczestnika wypiera część akcji z prawej kolumny.|
|[4](f1/04-dzisiaj.png)|A2|`/f2/#/dzisiaj`|04|1586 × 992|91.00%|15.19%|0.00|Wiersze dzienne mają inną wysokość i mniej oznaczeń wykonawców. Dół panelu telefonu pozostaje pusty.|
|[5](f1/05-kontakty-i-edycja-osoby.png)|C1 C3|`/f2/#/kontakty-i-edycja-osoby`|06, 08, 30, 50|1586 × 992|92.80%|18.39%|0.00|Zamiast paska zaznaczonych osób nad tabelą widać dodatkową nawigację. Przycisk zapisu jest wyżej.|
|[6](f1/06-firmy.png)|C4|`/f2/#/firmy`|02|1586 × 992|91.61%|17.52%|0.00|Na starcie po prawej widać pusty formularz. Makieta pokazuje wypełnienie i ostrzeżenie o podobnej firmie.|
|[7](f1/07-karta-firmy.png)|C4|`/f2/#/karta-firmy`|02, 48|1586 × 992|92.25%|13.33%|0.00|Na środku widać mniej wpisów historii i plików. Formularz aktywności jest krótszy.|
|[8](f1/08-grupy-segmenty-i-tagi.png)|C5|`/f2/#/grupy-segmenty-i-tagi`|08|1586 × 992|94.49%|16.16%|0.00|Lista warunków segmentu i podgląd grupy mają inne proporcje. Brakuje rozwiniętego zestawu reguł z PNG.|
|[9](f1/09-import-i-mapowanie.png)|C6|`/f2/#/import-i-mapowanie`|01, 07, 51|1586 × 992|94.73%|13.87%|0.00|Wklejanie tabeli zajmuje środek. Makieta od razu pokazuje mapowanie kolumn, etapy i panel ustawień.|
|[10](f1/10-kontrola-importu-i-eksport.png)|C6|`/f2/#/kontrola-importu-i-eksport`|01, 07, 35, 50|1586 × 992|92.80%|13.86%|0.00|Domyślny widok przedstawia stan sprzed importu. Wzorzec przedstawia wyniki z błędami i planem cofnięcia.|
|[11](f1/11-pola-wlasne.png)|C7|`/f2/#/pola-wlasne`|—|1586 × 992|93.89%|16.49%|0.00|Edytor liczby zajmuje węższy obszar. W widoku początkowym brakuje wyróżnionego ostrzeżenia i stopki działań.|
|[12](f1/12-blokady-i-archiwum.png)|C8|`/f2/#/blokady-i-archiwum`|09, 10, 16, 25, 30, 31, 50|1586 × 992|92.36%|12.58%|-0.20|Zestaw blokad jest krótszy. Górna część tabeli nie ma pełnego zestawu filtrów z makiety.|
|[13](f1/13-scalanie-duplikatow.png)|C9|`/f2/#/scalanie-duplikatow`|09, 31|1586 × 992|95.25%|17.07%|0.00|Lewą kolumnę zajmuje menu zamiast kolejki par do porównania. Różnice pól są słabo wyróżnione.|
|[14](f1/14-nowa-wiadomosc.png)|P3|`/f2/#/nowa-wiadomosc`|02, 06, 37, 44, 53|1586 × 992|90.32%|12.90%|0.00|Formularz zaczyna się od pustej treści. Kontrola odpowiedzi jest obok edytora. DW pozostaje puste zgodnie z F1.|
|[15](f1/15-materialy.png)|P4|`/f2/#/materialy`|47, 53|1586 × 992|90.90%|14.83%|0.00|Brak rozwiniętego podglądu pliku i gęstej listy materiałów ze wzorca.|
|[16](f1/16-kosz-i-archiwum.png)|P5|`/f2/#/kosz-i-archiwum`|13|1586 × 992|92.64%|12.97%|0.00|Początkowy kosz jest pusty. Wzorzec pokazuje wybraną rozmowę, szczegóły i skutki przywrócenia.|
|[17](f1/17-do-powiazania.png)|P1 P2|`/f2/#/do-powiazania`|10, 42, 50|1586 × 992|92.18%|13.48%|0.00|Menu folderów zajmuje miejsce listy nierozpoznanych rozmów. Kandydatów wybiera się z listy rozwijanej.|
|[18](f1/18-kampanie.png)|K1|`/f2/#/kampanie`|—|1586 × 992|90.85%|17.07%|0.00|Panel szczegółów po prawej pokazuje edycję i mniej danych o przebiegu kampanii.|
|[19](f1/19-nowa-kampania.png)|K1 K5|`/f2/#/nowa-kampania`|59|1586 × 992|96.72%|11.46%|-1.56|Są cztery rodzaje i formularz prowadzącego. Brak paska klienta wynika z korekty F1. Karty wyboru mają inną wysokość.|
|[20](f1/20-porty-przeglad.png)|K2|`/f2/#/porty-przeglad`|—|1586 × 992|93.71%|15.88%|+1.32|Trzy kolumny są widoczne. Środek pokazuje przebieg próby w miejscu tabel najbliższych wysyłek i wyjątków.|
|[21](f1/21-kwalifikacja-odbiorcow.png)|K3|`/f2/#/kwalifikacja-odbiorcow`|01, 41|1586 × 992|94.26%|16.80%|+1.20|Tabela rozdziela konflikty od wykluczeń. Makieta ma wspólne wiersze z wyróżnieniem przyczyn.|
|[22](f1/22-tresc-i-kroki.png)|K4|`/f2/#/tresc-i-kroki`|14, 15, 45|1586 × 992|94.78%|11.65%|0.00|Lewe menu zastępuje kroki sekwencji. Podgląd zwykłego tekstu ma mniej elementów, zgodnie z ograniczeniem formatowania.|
|[23](f1/23-zasady-kontaktu.png)|K5|`/f2/#/zasady-kontaktu`|—|1586 × 992|94.67%|13.92%|0.00|Zasady pokazano tabelą. Wzorzec grupuje przełączniki i wskazuje rezultat kontroli dla osoby.|
|[24](f1/24-nadawcy-i-czas.png)|K6|`/f2/#/nadawcy-i-czas`|17, 38, 46, 55, 56|1586 × 992|96.06%|13.39%|+0.32|Szczegóły limitów zajmują kilka wierszy. Tygodniowy rozkład obciążenia jest niżej niż w PNG.|
|[25](f1/25-kontrola-i-start.png)|K7|`/f2/#/kontrola-i-start`|01, 32, 34, 35|1586 × 992|93.64%|13.78%|0.00|Widok startowy ma mniej widocznych pozycji kontrolnych. Podgląd i działania są inaczej rozmieszczone.|
|[26](f1/26-kolejka-wysylek.png)|K8|`/f2/#/kolejka-wysylek`|34, 42|1586 × 992|93.65%|20.02%|-0.05|Tygodniowy rozkład jest niższy i słabiej oddzielony od kolejki. Po prawej inne proporcje szczegółów.|
|[27](f1/27-nieznany-wynik-wysylki.png)|K9|`/f2/#/nieznany-wynik-wysylki`|18, 33|1586 × 992|91.81%|18.19%|-0.93|Lista ma podobny podział. Przebieg próby w panelu bocznym wymaga czytelniejszej osi czasu.|
|[28](f1/28-szablony.png)|K10|`/f2/#/szablony`|—|1586 × 992|93.22%|11.63%|+0.19|Domyślnie jedna wersja i pusty obszar porównania. PNG pokazuje bibliotekę z wieloma szablonami.|
|[29](f1/29-sprzedaz.png)|S1|`/f2/#/sprzedaz`|—|1586 × 992|97.59%|16.72%|0.00|Tablica ma mniej informacji na karcie. Brakuje widocznego na makiecie zestawu filtrów nad kolumnami.|
|[30](f1/30-szanse-lista-i-etapy.png)|S1|`/f2/#/szanse-lista-i-etapy`|—|1586 × 992|93.56%|20.66%|+1.17|Tabela i panel mają inne szerokości. Boczne ustawienia etapów są krótsze od wzorca.|
|[31](f1/31-szansa-sprzedazy.png)|S2|`/f2/#/szansa-sprzedazy`|19, 49|1586 × 992|90.59%|15.83%|0.00|Widok szansy ma pasek etapów, lecz krótszą historię i mniej widocznych kontaktów po lewej.|
|[32](f1/32-zadania.png)|S3|`/f2/#/zadania`|02, 21, 36, 37, 39, 43, 44, 48, 57|1586 × 992|90.11%|16.22%|0.00|Prawa strona zaczyna od nowego telefonu zamiast edycji wybranego. Na liście nie widać paska filtrów z PNG.|
|[33](f1/33-kalendarz.png)|S4|`/f2/#/kalendarz`|20, 52, 58|1586 × 992|97.33%|9.79%|0.00|W tygodniu jest tylko jedno wydarzenie. Z lewej nie ma miniatury miesiąca i szczegółów wybranego spotkania.|
|[34](f1/34-spotkanie-i-zaproszenia.png)|S4|`/f2/#/spotkanie-i-zaproszenia`|20, 52, 58|1586 × 992|89.12%|12.98%|0.00|Brak przykładowego konfliktu i trzeciego uczestnika w stanie początkowym. Pasek działań jest przy dolnej krawędzi.|
|[35](f1/35-automatyzacje.png)|R1|`/f2/#/automatyzacje`|21, 36|1586 × 992|90.23%|16.16%|0.00|Widoczne są kroki jednej reguły. Wzorzec ma rozbudowaną listę automatyzacji i statystyki.|
|[36](f1/36-decyzje-i-wykonania.png)|R2|`/f2/#/decyzje-i-wykonania`|—|1586 × 992|94.59%|15.18%|0.00|Brak widocznej tabeli kilku decyzji i dolnych zestawień ostatnich wykonań.|
|[37](f1/37-raport-kampanii.png)|R3|`/f2/#/raport-kampanii`|01, 40|1586 × 992|92.35%|12.29%|0.00|Wykres ma inną wysokość i przebieg. Tabela wyników i odpowiedzi jest niżej.|
|[38](f1/38-raporty-operacyjne.png)|R3|`/f2/#/raporty-operacyjne`|—|1586 × 992|93.42%|12.80%|0.00|Wykres jest wyższy, wierszy zestawienia jest mniej. Prawy panel nie ma dużych liczników.|
|[39](f1/39-raport-sprzedazy.png)|R3|`/f2/#/raport-sprzedazy`|49|1586 × 992|93.66%|16.21%|0.00|Pasek etapów ma inny kształt. Obszar atrybucji sprzedaży jest mniej rozbudowany.|
|[40](f1/40-integracje.png)|R4|`/f2/#/integracje`|28|1586 × 992|94.95%|13.38%|0.00|Menu zajmuje miejsce listy integracji. Brak widocznego przykładu treści webhooka po prawej.|
|[41](f1/41-dostep-api.png)|R4|`/f2/#/dostep-api`|22|1586 × 992|91.79%|10.87%|-0.26|Widok startowy pokazuje jeden klucz i dwa zakresy. Referencja zawiera dłuższą listę i kontrolki wyszukiwania.|
|[42](f1/42-kalendarze-zewnetrzne.png)|R4|`/f2/#/kalendarze-zewnetrzne`|58|1586 × 992|95.01%|12.00%|+0.07|Dwa konta są po lewej. Przed pobraniem zajętości i eksportem prawy panel pozostaje pusty, a wzorzec pokazuje konflikty i historię.|
|[43](f1/43-skrzynki.png)|U1|`/f2/#/skrzynki`|23, 32, 54|1586 × 992|92.21%|11.94%|0.00|Tabela zawiera dwie skrzynki. Niżej brakuje rozbudowanego zestawienia zdarzeń i historii pobrań.|
|[44](f1/44-dodaj-skrzynke.png)|U1|`/f2/#/dodaj-skrzynke`|23, 32, 54|1586 × 992|94.54%|12.78%|0.00|Zakładki dostawców i pola są widoczne. Wynik testu jest pusty przed próbą, a wzorzec pokazuje błąd IMAP.|
|[45](f1/45-synchronizacja-i-limity.png)|U1|`/f2/#/synchronizacja-i-limity`|39, 46, 54|1586 × 992|94.99%|12.87%|0.00|Sekcja historii pobrań i limitów jest znacznie krótsza. Panel boczny ma mniej informacji o synchronizacji.|
|[46](f1/46-nadawca-i-podpis.png)|U2|`/f2/#/nadawca-i-podpis`|—|1586 × 992|96.20%|11.26%|0.00|Po lewej widać ustawienia zamiast listy skrzynek. Edytor i podgląd tekstowy nie odtwarzają bogatego podpisu.|
|[47](f1/47-domeny.png)|U3|`/f2/#/domeny`|24|1586 × 992|93.42%|11.19%|0.00|Widać mniej domen i krótszą listę wyników DNS. Brak kart powiązań w dolnej części.|
|[48](f1/48-organizacja-i-zespol.png)|U4|`/f2/#/organizacja-i-zespol`|—|1586 × 992|95.89%|15.93%|0.00|Brak przykładowego oczekującego zaproszenia. Formularz zaproszenia i szczegóły organizacji są niższe.|
|[49](f1/49-role-i-uprawnienia.png)|U4|`/f2/#/role-i-uprawnienia`|35, 57|1586 × 992|93.50%|11.32%|-1.39|Macierz ma mniej wierszy niż wzorzec. Brakuje równie czytelnego wyróżnienia skutków zmiany praw.|
|[50](f1/50-dziennik-audytu.png)|U4|`/f2/#/dziennik-audytu`|—|1586 × 992|92.90%|15.05%|-0.64|Mało zdarzeń w tabeli. Stan przed zmianą i po niej ma inny układ niż we wzorcu.|
|[51](f1/51-siec-i-uslugi-publiczne.png)|U5|`/f2/#/siec-i-uslugi-publiczne`|25|1586 × 992|96.30%|15.94%|0.00|Nie widać tabeli ostatnich zdarzeń i zestawienia testów połączeń w środkowej kolumnie.|
|[52](f1/52-certyfikaty-tls.png)|U5|`/f2/#/certyfikaty-tls`|24|1586 × 992|96.05%|11.24%|0.00|Widoczna jest jedna domena. Lista certyfikatów i formularz odnowienia mają inny podział niż wzorzec.|
|[53](f1/53-rezygnacja.png)|U6|`/f2/#/rezygnacja`|16, 25, 31|1586 × 992|98.53%|4.92%|0.00|Pytanie i przyciski są mniejsze. W prawym górnym rogu brak wyboru języka.|
|[54](f1/54-stan-systemu.png)|U7|`/f2/#/stan-systemu`|—|1586 × 992|93.33%|15.98%|0.00|Wykres wykorzystania dysku jest widoczny. Sekcja szczegółów opóźnionego zadania jest krótsza.|
|[55](f1/55-kopie-zapasowe.png)|U7|`/f2/#/kopie-zapasowe`|—|1587 × 991|93.41%|21.02%|+1.54|Dwie tabele kopii i konfiguracja są widoczne. Historia ma mniej pozycji i inny rytm wierszy.|
|[56](f1/56-odtwarzanie.png)|U7|`/f2/#/odtwarzanie`|26|1586 × 992|93.06%|15.92%|0.00|Stan początkowy nie przedstawia rozwiniętej kontroli różnic ani jej kolorowych wyników.|
|[57](f1/57-aktualizacje.png)|U8|`/f2/#/aktualizacje`|26|1586 × 992|94.56%|15.28%|0.00|Menu zastępuje lewy panel z historią wersji. Brak rozwiniętego zestawienia zmian wydania.|
|[58](f1/58-wyszukiwanie-i-powiadomienia.png)|A3|`/f2/#/wyszukiwanie-i-powiadomienia`|—|1586 × 992|95.07%|14.11%|0.00|Lista wyników ma mniej kolumn. Sekcja powiadomień i pracy w toku jest krótsza.|
|[59](f1/59-moje-konto.png)|A3|`/f2/#/moje-konto`|04, 27|1586 × 992|95.14%|13.34%|+0.04|Panel profilu jest szerszy. Prawa kolumna z sesjami zawiera mniej szczegółów i akcji.|
|[60](f1/60-pierwsze-uruchomienie.png)|A1|`/f2/#/pierwsze-uruchomienie`|03|1586 × 992|96.67%|13.32%|+2.40|Przycisk utworzenia konta mieści się na ekranie. Formularz startuje bez błędu hasła przedstawionego na PNG.|
|[61](f1/61-logowanie.png)|A1|`/f2/#/logowanie`|—|1586 × 992|98.52%|6.08%|-3.30|Formularz jest nieco węższy, pole hasła jest puste, brak wyboru języka. Zastosowano znak produktu.|
|[62](f1/62-weryfikacja-dwuetapowa.png)|A1|`/f2/#/weryfikacja-dwuetapowa`|04|1586 × 992|97.45%|9.68%|+3.14|Makieta pokazuje odrzucony kod i oczekiwanie. Porównanie zaczyna się przed wpisaniem kodu.|
|[63](f1/63-odzyskiwanie-hasla.png)|A1|`/f2/#/odzyskiwanie-hasla`|—|1586 × 992|98.62%|8.73%|+2.82|Makieta pokazuje potwierdzenie i czas do ponowienia. Widok początkowy jest przed wysłaniem linku.|
|[64](f1/64-zaproszenie-do-zespolu.png)|A1|`/f2/#/zaproszenie-do-zespolu`|—|1586 × 992|98.35%|11.50%|-0.19|Położenie panelu zaproszenia i przycisku jest inne. Zastosowano nazwę organizacji zgodną z demonstracją.|
|[65](f1/65-pierwszy-dzien.png)|A1 A2|`/f2/#/pierwszy-dzien`|03, 08|1586 × 992|97.04%|9.19%|+0.39|Formularz pierwszego kontaktu jest pusty. Brak licznika postępu i ikon poszczególnych kroków.|
|[66](f1/66-widok-mobilny.png)|A0|`/f2/#/widok-mobilny`|—|992 × 1586|92.25%|13.52%|-1.29|Wątek zajmuje inną wysokość. Widoczny pasek działań przesuwa treść, formularz telefonu ma inny podział.|
|[67](f1/67-tryb-ciemny.png)|A0|`/f2/#/tryb-ciemny`|27|1586 × 992|100.00%|20.90%|0.00|Ciemny widok ma trzy kolumny, ale mniej ikon i oznaczeń w tabeli oraz krótszą historię z prawej.|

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
