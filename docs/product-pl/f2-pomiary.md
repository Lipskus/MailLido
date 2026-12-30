# MailLido · porównanie 67 ekranów i 59 scenariuszy

[Roadmapa](../roadmap.md) · [Próby i braki](f2-proby.md) · [Korekty F1](f1/przeglad.md) · [Pomiar 9b8051a](https://github.com/Lipskus/MailLido/actions/runs/52803444939)

**Identyczne obrazy: 0/67.** Pomiar obejmuje cały pierwszy widok Chromium w wymiarach PNG. Różne: dowolna różnica RGBA. Duże: różnica powyżej 32 w przynajmniej jednym kanale. Wynik nie rozróżnia błędu układu, różnicy fontu i wymaganej zmiany treści. Nie jest procentem ukończenia. W artefakcie prototype-browser-review otwórz evidence/f2/comparison/index.html.

Kolumna Δ pokazuje zmianę udziału dużych różnic w punktach procentowych względem [5e2e6a4](https://github.com/Lipskus/MailLido/actions/runs/52771993263). Liczba dużych różnic spadła na 41 ekranach, wzrosła na 20 (2, 4, 9, 11, 13, 15, 16, 17, 19, 23, 26, 34, 46, 48, 51, 52, 55, 56, 57, 65), bez zmiany na 6. Średni udział dużych różnic zmienił się z 13.57% do 13.62%. Udział dowolnych różnic spadł na 39 ekranach. Każdy ekran ma w średniej tę samą wagę.

Dla 9b8051a sprawdzono 67 zestawów wzorzec / wynik / różnice, 134 widoki przy 390 i 1440 px, 59 par przed odświeżeniem i po nim oraz ich adresy. Dla 67/67 tras w oknie 720 × 450 px potwierdzono widoczny fokus poza nagłówkiem oraz szerokość dokumentu do 720 px (evidence/f2/keyboard-720.json). Ponowne obliczenie różnic RGBA potwierdziło oba liczniki dla każdego PNG. W 38 parach zmienił się obraz po odświeżeniu. [Zestawienie wyników 01–59](f2-powroty.md).

W kolumnie „Próby” są numery przypadków z [pliku scenariuszy](../../next/web/tests/f2-scenarios.spec.ts) jawnie sprawdzających numer ekranu. Pokrywają w ten sposób 48 tras. Kreska nie wyklucza osobnych testów modułowych. Numer nie dowodzi przetestowania wszystkich kontrolek.

|PNG|Wymaganie|Trasa|Próby|Wymiar|Różne|Duże|Δ p.p.|Obserwacja z porównania pierwszego widoku|
|---|---|---|---|---|---:|---:|---:|---|
|[1](f1/01-poczta.png)|P1 P2|`/f2/#/poczta/marta`|11, 12, 13, 18, 27, 33, 36, 37, 41, 43, 44, 47, 57|1586 × 992|69.91%|13.98%|-0.16|Poczta ma podobny układ czterech kolumn. Lista pokazuje mniej pełnych wierszy, a narzędzia odpowiedzi są w innym miejscu.|
|[2](f1/02-karta-klienta.png)|C2|`/f2/#/kontakty/marta`|29|1586 × 992|68.88%|15.17%|+0.63|Trzy kolumny z danymi i akcjami, historią oraz zadaniem i szansą. Na wejściu nie ma jeszcze telefonu ani wysłanej odpowiedzi. Stan po zleceniu i odpowiedzi jest mierzony osobno.|
|[3](f1/03-kampania.png)|K2 K3|`/f2/#/kampanie/porty`|05, 17|1586 × 992|67.57%|16.78%|-0.09|Pasek filtrów i numeracja stron różnią się wysokością. Historia uczestnika wypiera część akcji z prawej kolumny.|
|[4](f1/04-dzisiaj.png)|A2|`/f2/#/dzisiaj`|04|1586 × 992|71.10%|16.38%|+2.36|Można zaznaczyć sprawy bez zmiany podglądu, przejąć nieprzypisaną i sprawdzić plan. Widok zespołu ma dodatkowe filtry i inną wysokość sekcji szczegółów.|
|[5](f1/05-kontakty-i-edycja-osoby.png)|C1 C3|`/f2/#/kontakty-i-edycja-osoby`|06, 08, 30, 50|1586 × 992|71.80%|16.55%|-1.12|Pasek zaznaczenia, filtrowanie osób i edycja Marty. Inny zestaw kolumn, danych, akcji i pól edytora.|
|[6](f1/06-firmy.png)|C4|`/f2/#/firmy`|02|1586 × 992|71.07%|16.42%|-0.30|Formularz zaczyna się pusty. Wykrycie podobnej domeny po wpisaniu adresu. Dostępne pola ogólnego e-maila i adresu pocztowego.|
|[7](f1/07-karta-firmy.png)|C4|`/f2/#/karta-firmy`|02, 48|1586 × 992|69.62%|12.40%|-0.22|Na środku widać mniej wpisów historii i plików. Formularz aktywności jest krótszy.|
|[8](f1/08-grupy-segmenty-i-tagi.png)|C5|`/f2/#/grupy-segmenty-i-tagi`|08|1586 × 992|78.39%|15.24%|-0.12|Lista warunków segmentu i podgląd grupy mają inne proporcje. Brakuje rozwiniętego zestawu reguł z PNG.|
|[9](f1/09-import-i-mapowanie.png)|C6|`/f2/#/import-i-mapowanie`|01, 07, 51|1586 × 992|73.78%|13.07%|+0.09|Widoczne etapy, mapowanie i wybór opiekuna. Inna liczba kolumn źródłowych i gęstość ustawień.|
|[10](f1/10-kontrola-importu-i-eksport.png)|C6|`/f2/#/kontrola-importu-i-eksport`|01, 07, 35, 50|1586 × 992|73.12%|13.01%|-0.23|Podgląd przed zastosowaniem importu, własny układ zakładek i wyników. Cofnięcie dopiero po imporcie.|
|[11](f1/11-pola-wlasne.png)|C7|`/f2/#/pola-wlasne`|—|1586 × 992|43.25%|15.40%|+0.02|Edytor liczby zajmuje węższy obszar. W widoku początkowym brakuje wyróżnionego ostrzeżenia i stopki działań.|
|[12](f1/12-blokady-i-archiwum.png)|C8|`/f2/#/blokady-i-archiwum`|09, 10, 16, 25, 30, 31, 50|1586 × 992|75.08%|12.08%|-0.05|Zestaw blokad jest krótszy. Górna część tabeli nie ma pełnego zestawu filtrów z makiety.|
|[13](f1/13-scalanie-duplikatow.png)|C9|`/f2/#/scalanie-duplikatow`|09, 31|1586 × 992|72.46%|19.76%|+2.53|Osiem imiennych par i podgląd po wybraniu stanowiska. Zachowano oba adresy i blokady. Zamiast wyboru zgody jest kontrola tożsamości osoby.|
|[14](f1/14-nowa-wiadomosc.png)|P3|`/f2/#/nowa-wiadomosc`|02, 06, 37, 44, 53|1586 × 992|62.24%|12.58%|-0.18|Formularz zaczyna się od pustej treści. Kontrola odpowiedzi jest obok edytora. DW pozostaje puste zgodnie z F1.|
|[15](f1/15-materialy.png)|P4|`/f2/#/materialy`|47, 53|1586 × 992|64.65%|13.81%|+0.05|Brak rozwiniętego podglądu pliku i gęstej listy materiałów ze wzorca.|
|[16](f1/16-kosz-i-archiwum.png)|P5|`/f2/#/kosz-i-archiwum`|13|1586 × 992|49.83%|12.63%|+0.15|Pusty kosz na starcie. Po usunięciu wątku dostępne przywrócenie. Mniej rozmów i krótsza historia.|
|[17](f1/17-do-powiazania.png)|P1 P2|`/f2/#/do-powiazania`|10, 42, 50|1586 × 992|65.20%|15.44%|+1.76|Wątek z czterema wiadomościami i załącznikiem, aktywny list, po prawej karty propozycji i powiązania. Inna treść i przycisk bez wznawiania.|
|[18](f1/18-kampanie.png)|K1|`/f2/#/kampanie`|—|1586 × 992|67.06%|16.36%|-0.16|Panel szczegółów po prawej pokazuje edycję i mniej danych o przebiegu kampanii.|
|[19](f1/19-nowa-kampania.png)|K1 K5|`/f2/#/nowa-kampania`|59|1586 × 992|35.86%|11.35%|+0.59|Cztery rodzaje i formularz nazwy i prowadzącego bez kontekstu klienta, zgodnie z korektą F1. Inne pola i położenie akcji.|
|[20](f1/20-porty-przeglad.png)|K2|`/f2/#/porty-przeglad`|—|1586 × 992|77.35%|14.95%|-0.19|Środek pokazuje postęp, najbliższe wysyłki, wyjątki i odpowiedzi. Porównanie wersji i historia w prawej kolumnie są mniej szczegółowe.|
|[21](f1/21-kwalifikacja-odbiorcow.png)|K3|`/f2/#/kwalifikacja-odbiorcow`|01, 41|1586 × 992|78.27%|16.57%|-0.14|Wspólna tabela konfliktu, czterech wykluczeń i pięciu blokad. Zamiast danych z makiety są adresy testowe i dodatkowa kontrola K5.|
|[22](f1/22-tresc-i-kroki.png)|K4|`/f2/#/tresc-i-kroki`|14, 15, 45|1586 × 992|71.06%|10.81%|-0.18|Kroki sekwencji po lewej. Edytor tekstowy bez narzędzi HTML. Inna wysokość podglądu i układ warunków.|
|[23](f1/23-zasady-kontaktu.png)|K5|`/f2/#/zasady-kontaktu`|—|1586 × 992|73.17%|14.80%|+1.60|Wynik zasad dla Marty i kontekst szansy po prawej. Zasady obowiązkowe pokazane w tabeli, bez przełączników.|
|[24](f1/24-nadawcy-i-czas.png)|K6|`/f2/#/nadawcy-i-czas`|17, 38, 46, 55, 56|1586 × 992|63.17%|12.93%|-0.06|Szczegóły limitów zajmują kilka wierszy. Tygodniowy rozkład obciążenia jest niżej niż w PNG.|
|[25](f1/25-kontrola-i-start.png)|K7|`/f2/#/kontrola-i-start`|01, 32, 34, 35|1586 × 992|80.38%|12.84%|-0.22|Widok startowy ma mniej widocznych pozycji kontrolnych. Podgląd i działania są inaczej rozmieszczone.|
|[26](f1/26-kolejka-wysylek.png)|K8|`/f2/#/kolejka-wysylek`|34, 42|1586 × 992|71.27%|19.57%|+0.35|Podział miejsc uwzględnia limit godzinowy i ręczne wiadomości. W planie podano godziny i limit każdej skrzynki. Inna liczba partii i rozmieszczenie filtrów.|
|[27](f1/27-nieznany-wynik-wysylki.png)|K9|`/f2/#/nieznany-wynik-wysylki`|18, 33|1586 × 992|69.20%|17.01%|-0.60|Zerwanie po przekazaniu treści, wynik nieznany. Cztery decyzje w formularzu. Widok kopii ma siedem wydzielonych prób bez zapisu.|
|[28](f1/28-szablony.png)|K10|`/f2/#/szablony`|—|1586 × 992|69.75%|11.17%|-0.18|Domyślnie jedna wersja i pusty obszar porównania. PNG pokazuje bibliotekę z wieloma szablonami.|
|[29](f1/29-sprzedaz.png)|S1|`/f2/#/sprzedaz`|—|1586 × 992|91.19%|16.09%|-0.18|Tablica ma mniej informacji na karcie. Brakuje widocznego na makiecie zestawu filtrów nad kolumnami.|
|[30](f1/30-szanse-lista-i-etapy.png)|S1|`/f2/#/szanse-lista-i-etapy`|—|1586 × 992|69.44%|19.39%|-0.98|Kolory etapów, właściciel, prognoza i rozdzielenie walut. Po utracie szansy powód zostaje w historii także po wznowieniu. Inny zestaw pól w panelu.|
|[31](f1/31-szansa-sprzedazy.png)|S2|`/f2/#/szansa-sprzedazy`|19, 49|1586 × 992|65.01%|15.42%|-0.01|Widok szansy ma pasek etapów, lecz krótszą historię i mniej widocznych kontaktów po lewej.|
|[32](f1/32-zadania.png)|S3|`/f2/#/zadania`|02, 21, 36, 37, 39, 43, 44, 48, 57|1586 × 992|65.52%|15.45%|-0.23|Prawa strona zaczyna od nowego telefonu zamiast edycji wybranego. Na liście nie widać paska filtrów z PNG.|
|[33](f1/33-kalendarz.png)|S4|`/f2/#/kalendarz`|20, 52, 58|1586 × 992|47.48%|9.08%|-0.05|W tygodniu jest tylko jedno wydarzenie. Z lewej nie ma miniatury miesiąca i szczegółów wybranego spotkania.|
|[34](f1/34-spotkanie-i-zaproszenia.png)|S4|`/f2/#/spotkanie-i-zaproszenia`|20, 52, 58|1586 × 992|59.87%|11.87%|+0.07|Na starcie dwoje uczestników bez konfliktu. Ostrzeżenie pojawia się po zmianie godziny. Inna kolejność pól.|
|[35](f1/35-automatyzacje.png)|R1|`/f2/#/automatyzacje`|21, 36|1586 × 992|64.47%|15.33%|-0.12|Widoczne są kroki jednej reguły. Wzorzec ma rozbudowaną listę automatyzacji i statystyki.|
|[36](f1/36-decyzje-i-wykonania.png)|R2|`/f2/#/decyzje-i-wykonania`|—|1586 × 992|84.43%|13.86%|-0.20|Brak widocznej tabeli kilku decyzji i dolnych zestawień ostatnich wykonań.|
|[37](f1/37-raport-kampanii.png)|R3|`/f2/#/raport-kampanii`|01, 40|1586 × 992|64.84%|11.29%|-0.07|Wykres ma inną wysokość i przebieg. Tabela wyników i odpowiedzi jest niżej.|
|[38](f1/38-raporty-operacyjne.png)|R3|`/f2/#/raporty-operacyjne`|—|1586 × 992|73.12%|12.42%|-0.08|Wykres jest wyższy, wierszy zestawienia jest mniej. Prawy panel nie ma dużych liczników.|
|[39](f1/39-raport-sprzedazy.png)|R3|`/f2/#/raport-sprzedazy`|49|1586 × 992|81.25%|15.30%|-0.10|Pasek etapów ma inny kształt. Obszar atrybucji sprzedaży jest mniej rozbudowany.|
|[40](f1/40-integracje.png)|R4|`/f2/#/integracje`|28|1586 × 992|84.46%|12.55%|-0.10|Menu zajmuje miejsce listy integracji. Brak widocznego przykładu treści webhooka po prawej.|
|[41](f1/41-dostep-api.png)|R4|`/f2/#/dostep-api`|22|1586 × 992|70.18%|10.19%|-0.26|Widok startowy pokazuje jeden klucz i dwa zakresy. Referencja zawiera dłuższą listę i kontrolki wyszukiwania.|
|[42](f1/42-kalendarze-zewnetrzne.png)|R4|`/f2/#/kalendarze-zewnetrzne`|58|1586 × 992|54.18%|11.49%|-0.03|Dwa konta są po lewej. Przed pobraniem zajętości i eksportem prawy panel pozostaje pusty, a wzorzec pokazuje konflikty i historię.|
|[43](f1/43-skrzynki.png)|U1|`/f2/#/skrzynki`|23, 32, 54|1586 × 992|71.71%|11.59%|-0.06|Tabela zawiera dwie skrzynki. Niżej brakuje rozbudowanego zestawienia zdarzeń i historii pobrań.|
|[44](f1/44-dodaj-skrzynke.png)|U1|`/f2/#/dodaj-skrzynke`|23, 32, 54|1586 × 992|47.66%|12.49%|-0.17|Zakładki dostawców i pola są widoczne. Wynik testu jest pusty przed próbą, a wzorzec pokazuje błąd IMAP.|
|[45](f1/45-synchronizacja-i-limity.png)|U1|`/f2/#/synchronizacja-i-limity`|39, 46, 54|1586 × 992|54.56%|12.40%|-0.12|Sekcja historii pobrań i limitów jest znacznie krótsza. Panel boczny ma mniej informacji o synchronizacji.|
|[46](f1/46-nadawca-i-podpis.png)|U2|`/f2/#/nadawca-i-podpis`|—|1586 × 992|68.95%|10.65%|+0.00|Po lewej widać ustawienia zamiast listy skrzynek. Edytor i podgląd tekstowy nie odtwarzają bogatego podpisu.|
|[47](f1/47-domeny.png)|U3|`/f2/#/domeny`|24|1586 × 992|45.60%|10.86%|-0.10|Widać mniej domen i krótszą listę wyników DNS. Brak kart powiązań w dolnej części.|
|[48](f1/48-organizacja-i-zespol.png)|U4|`/f2/#/organizacja-i-zespol`|—|1586 × 992|61.20%|15.56%|+0.10|Obok zespołu i zaproszeń jest okres kontaktu. Przed zmianą widać wpływ na przykładową rezerwację. Inny układ kontroli organizacji.|
|[49](f1/49-role-i-uprawnienia.png)|U4|`/f2/#/role-i-uprawnienia`|35, 57|1586 × 992|79.80%|10.93%|-0.03|Macierz ma mniej wierszy niż wzorzec. Brakuje równie czytelnego wyróżnienia skutków zmiany praw.|
|[50](f1/50-dziennik-audytu.png)|U4|`/f2/#/dziennik-audytu`|—|1586 × 992|78.55%|14.46%|-0.17|Mało zdarzeń w tabeli. Stan przed zmianą i po niej ma inny układ niż we wzorcu.|
|[51](f1/51-siec-i-uslugi-publiczne.png)|U5|`/f2/#/siec-i-uslugi-publiczne`|25|1586 × 992|86.35%|15.67%|+0.05|Nie widać tabeli ostatnich zdarzeń i zestawienia testów połączeń w środkowej kolumnie.|
|[52](f1/52-certyfikaty-tls.png)|U5|`/f2/#/certyfikaty-tls`|24|1586 × 992|68.77%|10.98%|+0.22|Widoczna jest jedna domena. Lista certyfikatów i formularz odnowienia mają inny podział niż wzorzec.|
|[53](f1/53-rezygnacja.png)|U6|`/f2/#/rezygnacja`|16, 25, 31|1586 × 992|16.38%|4.70%|0.00|Pytanie i przyciski są mniejsze. W prawym górnym rogu brak wyboru języka.|
|[54](f1/54-stan-systemu.png)|U7|`/f2/#/stan-systemu`|—|1586 × 992|47.77%|14.97%|-0.19|Wykres wykorzystania dysku jest widoczny. Sekcja szczegółów opóźnionego zadania jest krótsza.|
|[55](f1/55-kopie-zapasowe.png)|U7|`/f2/#/kopie-zapasowe`|—|1587 × 991|72.29%|20.94%|+0.56|Oddzielne daty utworzenia i transferu dla CRM i EDGE, niezależne wyniki sprawdzenia pliku oraz odtworzenia. Stan po awarii różni się od PNG.|
|[56](f1/56-odtwarzanie.png)|U7|`/f2/#/odtwarzanie`|26|1586 × 992|68.10%|17.45%|+2.21|Etapy izolacji, kontrola danych, dziennik z poziomami oraz plan naprawy. Ostrzeżenie przy równej liczbie decyzji o niepotwierdzonej zgodności ID.|
|[57](f1/57-aktualizacje.png)|U8|`/f2/#/aktualizacje`|26|1586 × 992|84.16%|14.89%|+0.06|Menu zastępuje lewy panel z historią wersji. Brak rozwiniętego zestawienia zmian wydania.|
|[58](f1/58-wyszukiwanie-i-powiadomienia.png)|A3|`/f2/#/wyszukiwanie-i-powiadomienia`|—|1586 × 992|78.88%|13.22%|-0.10|Lista wyników ma mniej kolumn. Sekcja powiadomień i pracy w toku jest krótsza.|
|[59](f1/59-moje-konto.png)|A3|`/f2/#/moje-konto`|04, 27|1586 × 992|66.45%|12.73%|-0.19|Panel profilu jest szerszy. Prawa kolumna z sesjami zawiera mniej szczegółów i akcji.|
|[60](f1/60-pierwsze-uruchomienie.png)|A1|`/f2/#/pierwsze-uruchomienie`|03|1586 × 992|32.59%|13.24%|0.00|Walidacja przy polu pojawia się po próbie zapisu. Inny znak produktu i tekst opcji instalacji.|
|[61](f1/61-logowanie.png)|A1|`/f2/#/logowanie`|—|1586 × 992|18.57%|4.22%|-1.99|Dostępny wybór języka formularza. Znak produktu, etykiety, przycisk pokazania hasła i informacja o symulacji różnią się od wzorca.|
|[62](f1/62-weryfikacja-dwuetapowa.png)|A1|`/f2/#/weryfikacja-dwuetapowa`|04|1586 × 992|26.07%|9.32%|0.00|Po błędzie pole kodu jest czyszczone. Makieta zawiera sześć cyfr i odliczanie. Prototyp umożliwia natychmiastową poprawę.|
|[63](f1/63-odzyskiwanie-hasla.png)|A1|`/f2/#/odzyskiwanie-hasla`|—|1586 × 992|22.64%|8.72%|0.00|Na starcie brak potwierdzenia. Po wysłaniu widoczny komunikat i licznik ponowienia. Inne odstępy i znak produktu.|
|[64](f1/64-zaproszenie-do-zespolu.png)|A1|`/f2/#/zaproszenie-do-zespolu`|—|1586 × 992|29.37%|11.47%|0.00|Zaproszenie dla użytkownika demonstracyjnego. Walidacja przy powtórzeniu hasła. Inna nazwa organizacji i układ informacji.|
|[65](f1/65-pierwszy-dzien.png)|A1 A2|`/f2/#/pierwszy-dzien`|03, 08|1586 × 992|40.45%|8.69%|+0.10|Formularz pierwszego kontaktu jest pusty. Brak licznika postępu i ikon poszczególnych kroków.|
|[66](f1/66-widok-mobilny.png)|A0|`/f2/#/widok-mobilny`|—|992 × 1586|46.54%|12.97%|0.00|Wątek zajmuje inną wysokość. Widoczny pasek działań przesuwa treść, formularz telefonu ma inny podział.|
|[67](f1/67-tryb-ciemny.png)|A0|`/f2/#/tryb-ciemny`|27|1586 × 992|90.84%|20.55%|-0.28|Trzy kolumny. Priorytety, zaznaczenie, sortowanie i szkice wspólne z widokiem jasnym. Układ grup i szczegółów różni się od PNG.|

## Dostęp do paneli

[Próba klawiatury i paneli](../../next/web/tests/f2-keyboard-routes.spec.ts) sprawdziła też całą kontrolkę potwierdzenia i przycisk scalania w oknie 1440 × 900 oraz dostęp do paneli bocznych na 08, 13, 17, 22, 23, 28 i 38 w oknie 360 × 720. Z ostatniego wiersza duplikatów przechodzi do 10. Tabele mogą wymagać przewijania wewnątrz panelu.

W trybie lokalnym Ewa ma dostęp do zadań i swojego profilu. Sprawdzono odmowę po bezpośrednim wejściu na 60 adresów, wraz z brakiem pól danych i linków poza jej zakresem. Poza kontrolą odmowy były 32, 53, 59 i 61–64. Wyniki są w `evidence/f2/task-role.json`. To pomiar widoczności interfejsu. Kontrola dostępu w Django jest opisana w [F3](f3.md).

## Pierwsze 15 wierszy przy 1440 × 900

Weryfikacja A0 dotyczy trzech list z co najmniej 15 wpisami. Pozycje w pikselach CSS zmierzono względem górnej krawędzi okna. Każdy z 45 wierszy mieścił się w całości w pionie. Surowe współrzędne są w `evidence/f2/density-1440.json`.

|Trasa|Początek wiersza 1|Koniec wiersza 15|Zapas do dołu okna|
|---|---:|---:|---:|
|kampanie/porty|340.2|810.6|89.4|
|kontakty-i-edycja-osoby|305.6|850.5|49.5|
|firmy|155.9|811.7|88.3|

## 19 tras poza podstawowymi asercjami numeru widoku

Poniższy indeks wskazuje pliki z bezpośrednim odwołaniem do trasy. Wskazanie adresu nie oznacza odbioru całego modułu. Dodatkowe przebiegi dla 23, 30, 36, 38, 50, 54, 63, 64 i 66 są w f2-other-routes.spec.ts.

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
|[58](f1/58-wyszukiwanie-i-powiadomienia.png)|[f2-concurrent.spec.ts](../../next/web/tests/f2-concurrent.spec.ts)|
|[61](f1/61-logowanie.png)|[f2-auth-edge.spec.ts](../../next/web/tests/f2-auth-edge.spec.ts), [f2-access-flow.spec.ts](../../next/web/tests/f2-access-flow.spec.ts)|
|[63](f1/63-odzyskiwanie-hasla.png)|[f2-other-routes.spec.ts](../../next/web/tests/f2-other-routes.spec.ts), [f2-access-flow.spec.ts](../../next/web/tests/f2-access-flow.spec.ts)|
|[64](f1/64-zaproszenie-do-zespolu.png)|[f2-other-routes.spec.ts](../../next/web/tests/f2-other-routes.spec.ts)|
|[66](f1/66-widok-mobilny.png)|[f2-other-routes.spec.ts](../../next/web/tests/f2-other-routes.spec.ts), [f2-access-flow.spec.ts](../../next/web/tests/f2-access-flow.spec.ts)|

## Dodatkowe stany po interakcji

W katalogu evidence/f2/states są osobne ujęcia. Tu Δ oznacza zmianę względem otwarcia tej samej trasy w tym samym przebiegu, przy tym samym rozmiarze. W obu przypadkach wzorcem jest oryginalny PNG. Stan po akcji nie zastępuje bazowego. Plik 27-keyboard.png dotyczy próby 27 na ekranie poczty i nie jest porównywany z makietą 27.

|Ekran|Plik|Duże|Δ p.p.|
|---|---|---|---|
|2|02-delegated.png|16.58%|+1.41|
|6|06-domain.png|17.41%|+0.99|
|16|16-trash.png|13.01%|+0.38|
|34|34-clash.png|14.08%|+2.20|
|60|60-short.png|13.68%|+0.44|
|61|61-filled.png|4.49%|+0.26|
|62|62-error.png|9.59%|+0.27|
|63|63-request.png|6.22%|-2.50|
|64|64-mismatch.png|8.24%|-3.24|
