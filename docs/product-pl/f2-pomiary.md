# MailLido · porównanie 67 ekranów i 59 scenariuszy

[Roadmapa](../roadmap.md) · [Próby i braki](f2-proby.md) · [Korekty F1](f1/przeglad.md) · [Pomiar 297736e](https://github.com/Lipskus/MailLido/actions/runs/53045060785)

**Identyczne obrazy: 0/67.** Pomiar obejmuje cały pierwszy widok Chromium w wymiarach PNG. Różne: dowolna różnica RGBA. Duże: różnica powyżej 32 w przynajmniej jednym kanale. Wynik nie rozróżnia błędu układu, różnicy fontu i wymaganej zmiany treści. Nie jest procentem ukończenia. W artefakcie prototype-browser-review otwórz evidence/f2/comparison/index.html.

Kolumna Δ pokazuje zmianę udziału dużych różnic w punktach procentowych względem [c321d7f](https://github.com/Lipskus/MailLido/actions/runs/53041924425). Średni udział dużych różnic wynosi 13.41%. Porównanie kontrolek przy 360, 390, 1440 i 1920 px nie wykazało przycięcia, podziału słowa ani przesłonięcia środka kontrolki.

Dla 297736e CI zapisało wyniki 67 porównań z PNG, sprawdziło 134 widoki przy szerokościach 390 i 1440 px, 67 wejść klawiaturą przy 720 × 450 px i odmowy na 60 trasach. W 32 parach z 59 zmieniły się piksele po odświeżeniu. Wyniki w evidence/f2/summary.json i [zestawieniu 01–59](f2-powroty.md). Opisy łączą wcześniejsze oględziny z aktualnymi zmianami w kodzie. Ponowne obliczenia RGBA dla 67 par i 59 powrotów potwierdziły liczniki z CI. Chromium przy natywnym powiększeniu 200% sprawdziło 67 tras bez błędów szerokości ani położenia badanego elementu. W 59 próbach po odświeżeniu sprawdzono wejście klawiaturą przy 360 px i powrót do 1920 px. Dodatkowo sprawdzono 67 bezpośrednich wejść przy obu szerokościach 360 i 1920 px. Dolne krawędzie 15. wiersza przy 1920 × 1080 wyniosły ekran 3 — 980.1 px, ekran 5 — 1037.2 px, ekran 6 — 1006.9 px.

W kolumnie „Próby” są numery przypadków z [pliku scenariuszy](../../next/web/tests/f2-scenarios.spec.ts) jawnie sprawdzających numer ekranu. Asercje obejmują 67 tras. Raport przeglądarkowy dodatkowo rejestruje kolejność pierwszych wejść. Numer nie dowodzi przetestowania wszystkich kontrolek.

Na tle [aafb67d](https://github.com/Lipskus/MailLido/actions/runs/52932534726) średnia zmalała z 13,81% do 13,41%. Udział dużych różnic spadł na 57 ekranach. Wzrósł na ekranach 14, 18, 22, 33, 37, 38, 47, 50, 51, 52. Na 63 ekranach wzrósł w co najmniej jednej części.

Kolumna „Obszar” wskazuje część ekranu z największym odsetkiem dużych różnic w siatce 3 × 3. Procent obok nazwy dotyczy tylko tej części. Oddzielnie porównano całe obrazy z poprzednim pomiarem. Liczba ekranów ze spadkiem wynosi 2, ze wzrostem 2, bez zmiany 63. Porównanie wykorzystuje liczbę pikseli przed zaokrągleniem.

|PNG|Wymaganie|Trasa|Próby|Wymiar|Różne|Duże|Δ p.p.|Obszar|Obserwacja z porównania pierwszego widoku|
|---|---|---|---|---|---:|---:|---:|---|---|
|[1](f1/01-poczta.png)|P1 P2|`/f2/#/poczta/marta`|11, 12, 13, 18, 27, 33, 36, 37, 41, 43, 44, 47, 57|1586 × 992|69.01%|13.45%|0.00|środkowa lewa · 22.59%|Wyszukiwanie w obrębie folderu respektuje skrzynkę. Listy pochodzą z danych demonstracyjnych. F1 wymaga zwykłego tekstu, więc edytor pomija formatowanie HTML z PNG. Przycisk wysyłki i zachowanie szkicu sprawdzono przy ośmiu rozmiarach okna.|
|[2](f1/02-karta-klienta.png)|C2|`/f2/#/kontakty/marta`|29|1586 × 992|68.77%|14.74%|0.00|środkowa prawa · 21.58%|Rozmowa telefoniczna ma osobny szkic dostępny również w planie dnia. Własne wpisy zachowują autora i czas. Rozmowa i telefon pojawiają się w historii po wykonaniu czynności. Po zmianie opiekuna karta pokazuje nową osobę. Zakładka Historia mieści się przy 320 px.|
|[3](f1/03-kampania.png)|K2 K3|`/f2/#/kampanie/porty`|05, 17|1586 × 992|67.81%|14.28%|0.00|dolna lewa · 19.66%|Historia kampanii otwiera się bez opuszczania strony odbiorców. Zapisuje skutki operacji grupowych. Dane kolejnych uczestników i terminy wynikają z kwalifikacji. Udziały zatrzymane przed startem pozostają poza liczbą rozpoczętych wysyłek.|
|[4](f1/04-dzisiaj.png)|A2|`/f2/#/dzisiaj`|04|1586 × 992|69.12%|15.41%|0.00|środkowa lewa · 23.22%|Wątek pokazuje nadawcę i temat. Pasek akcji pod krótką rozmową mieści się u dołu kadru. Karta pokazuje branżę aktualnej firmy, numer telefonu i kwotę powiązanej szansy. Maksymalnie dwie kolumny. Adres sprawdzany po polsku i niemiecku. Grupy wynikają z rzeczywistych terminów próby.|
|[5](f1/05-kontakty-i-edycja-osoby.png)|C1 C3|`/f2/#/kontakty-i-edycja-osoby`|06, 08, 30, 50|1586 × 992|72.87%|16.06%|0.00|dolna lewa · 20.61%|Nazwane widoki zachowują filtr, sortowanie i układ kolumn. Formularz kontaktu i dane w tabeli różnią się od koncepcji. Zmiana opiekuna obejmuje tylko widoczne zaznaczenia. Filtr rozpoznaje też numer zapisany bez spacji i kontakt lokalny bez e-maila.|
|[6](f1/06-firmy.png)|C4|`/f2/#/firmy`|02|1586 × 992|67.89%|16.31%|0.00|środkowa lewa · 20.59%|Lista oddziela poprzedniego pracodawcę od bieżącego. Filtr liczby osób działa także po ukryciu i przesunięciu kolumny.|
|[7](f1/07-karta-firmy.png)|C4|`/f2/#/karta-firmy`|02, 48|1586 × 992|69.60%|13.78%|0.00|dolna prawa · 24.96%|Trzy pliki otwierają wybrane wersje w bibliotece. Ostatnie wiersze plików wymagają przewijania. Osobna próba kontroluje poufność notatki. Historia centrali zachowuje wynik rozmowy, autora i godzinę w Warszawie.|
|[8](f1/08-grupy-segmenty-i-tagi.png)|C5|`/f2/#/grupy-segmenty-i-tagi`|08|1586 × 992|79.36%|14.59%|0.00|dolna środkowa · 19.43%|Kraj i język mają osobne nagłówki. W tabeli widać adresy i telefon, a podsumowanie porównuje adresy ze stałym składem. Warunki mają tryby „wszystkie” i „dowolny”. Wykluczenia są oddzielone od stałego składu.|
|[9](f1/09-import-i-mapowanie.png)|C6|`/f2/#/import-i-mapowanie`|01, 07, 51|1586 × 992|72.52%|13.66%|+0.01|środkowa prawa · 22.99%|Wyrównano nagłówki i przykłady z pliku. Sześć kolumn, trzy wartości próbne i osobne operacje na zapisanym mapowaniu. Odczyt i usunięcie schematu nie nadpisują wklejonych danych. Inne położenie wklejania CSV.|
|[10](f1/10-kontrola-importu-i-eksport.png)|C6|`/f2/#/kontrola-importu-i-eksport`|01, 07, 35, 50|1586 × 992|69.48%|12.59%|0.00|środkowa prawa · 19.23%|Historia importów, korekt i eksportów z wyborem okresu. Początkowa tabela pokazuje stan przed zastosowaniem importu. Po zapisie panel rozdziela późniejsze zmiany od bezpiecznego cofnięcia.|
|[11](f1/11-pola-wlasne.png)|C7|`/f2/#/pola-wlasne`|51|1586 × 992|41.81%|10.42%|0.00|dolna prawa · 13.21%|Etykieta i stały klucz obok siebie. Typ i obiekt nad walidacją, przykład przed ostrzeżeniem, zapis pod nim. Zmiana filtra i sortowania zachowuje szkic. Wersja pola i osobny zapis nazwy pozostają widoczne. Rodzaje i liczby użyć różnią się od koncepcji F1.|
|[12](f1/12-blokady-i-archiwum.png)|C8|`/f2/#/blokady-i-archiwum`|09, 10, 16, 25, 30, 31, 50|1586 × 992|76.26%|12.40%|0.00|dolna prawa · 17.94%|Filtry przyczyny, źródła, zakresu i stanu dotyczą także CSV. Po cofnięciu prawa eksport jest zablokowany. Początkowo występuje sprzeciw skrzynki ogólnej.|
|[13](f1/13-scalanie-duplikatow.png)|C9|`/f2/#/scalanie-duplikatow`|09, 31|1586 × 992|66.82%|17.57%|0.00|dolna prawa · 28.92%|Stanowisko i liczbę miejsc wybrane do profilu odróżniono od historii. Bieżące ograniczenie widać osobno po rezygnacji. Układ pól i historia różnią się od koncepcji. Znaki wyboru wskazują zachowane dane kontaktowe. Profil bez e-maila i wpis z jednym adresem mają właściwy licznik. Zmiana źródła wymaga ponownego potwierdzenia. Przy stanowisku i liczbie miejsc widać oddzielne ostrzeżenia przy pomijanych wartościach.|
|[14](f1/14-nowa-wiadomosc.png)|P3|`/f2/#/nowa-wiadomosc`|02, 06, 37, 44, 53|1586 × 992|63.65%|12.86%|0.00|dolna lewa · 19.29%|Zapisany szablon można podejrzeć i dodać na końcu listu. Puste DW i UDW, kontekst telefonu, wcześniejsze listy i notatki. Treść powstaje w edytorze zwykłego tekstu. Podgląd uwzględnia DW i podpis, pomija UDW.|
|[15](f1/15-materialy.png)|P4|`/f2/#/materialy`|47, 53|1586 × 992|73.38%|15.28%|0.00|dolna prawa · 27.07%|Dziesięć dokumentów w tabeli, foldery i odrębna kwarantanna. Podgląd jest próbką treści bez renderowania stron PDF. Nazwy złożone mogą się łamać po podkreśleniu.|
|[16](f1/16-kosz-i-archiwum.png)|P5|`/f2/#/kosz-i-archiwum`|13|1586 × 992|52.67%|15.74%|0.00|środkowa lewa · 20.85%|Wybór 7 lub 30 dni, zaznaczenie widocznych wiadomości i przywracanie po potwierdzeniu. Przywracany list wraca do rozmowy właściwego nadawcy. Stan 16-trash pokazuje osobno kosz bieżącej sesji.|
|[17](f1/17-do-powiazania.png)|P1 P2|`/f2/#/do-powiazania`|10, 42, 50|1586 × 992|65.17%|15.40%|0.00|dolna prawa · 29.22%|Wątek z czterema wiadomościami i załącznikiem, aktywny list, po prawej karty propozycji i powiązania. Inna treść i przycisk bez wznawiania.|
|[18](f1/18-kampanie.png)|K1|`/f2/#/kampanie`|01|1586 × 992|66.37%|15.12%|0.00|górna prawa · 19.82%|Następna partia pochodzi z planu. Aktywna kampania ma 80/200 i 5/80 zgodnie z F1. Panel rozróżnia rozpoczęte kontakty i liczbę listów. Z odpowiedzi można otworzyć kartę osoby. Powrót ze szkicu zachowuje filtry listy.|
|[19](f1/19-nowa-kampania.png)|K1 K5|`/f2/#/nowa-kampania`|59|1586 × 992|34.73%|11.13%|0.00|środkowa lewa · 16.88%|Nazwa musi być odróżnialna od istniejących kampanii. Wybór rodzaju pokazuje format i warunki newslettera. Piętnaście języków ma osobne próbki.|
|[20](f1/20-porty-przeglad.png)|K2|`/f2/#/porty-przeglad`|01|1586 × 992|76.79%|15.09%|0.00|środkowa prawa · 27.38%|Środek pokazuje postęp, najbliższe wysyłki, wyjątki i odpowiedzi. Dwie karty w prawej kolumnie porównują wyniki. Historia zawiera zdarzenia kampanii.|
|[21](f1/21-kwalifikacja-odbiorcow.png)|K3|`/f2/#/kwalifikacja-odbiorcow`|01, 41|1586 × 992|67.65%|15.45%|0.00|środkowa lewa · 19.31%|Opiekun odnosi się do osoby. Podgląd wykluczenia zachowuje szkic decyzji dla Marty. Dodano wiersz z otwartą szansą i kontrolę K5.|
|[22](f1/22-tresc-i-kroki.png)|K4|`/f2/#/tresc-i-kroki`|14, 15, 45|1586 × 992|39.64%|11.47%|0.00|środkowa prawa · 17.27%|Podgląd Marty i centrali, osobne warianty PL i DE. Widoczne pole wyboru kontaktu i zasady postępowania z brakiem danych. Brak narzędzi HTML zgodnie z F1.|
|[23](f1/23-zasady-kontaktu.png)|K5|`/f2/#/zasady-kontaktu`|41|1586 × 992|73.07%|14.49%|0.00|dolna prawa · 17.77%|Wynik kontaktu pokazuje przyczynę wymaganej decyzji i zapisany wyjątek. Odstępy i zawartość karty różnią się od koncepcji.|
|[24](f1/24-nadawcy-i-czas.png)|K6|`/f2/#/nadawcy-i-czas`|17, 38, 46, 55, 56|1586 × 992|48.78%|13.08%|0.00|górna lewa · 15.42%|Konta pokazują ostatnią synchronizację, limit i rezerwę. Prognoza PL i DE odzwierciedla wyłączenie poniedziałku. Kolumny różnią się od PNG.|
|[25](f1/25-kontrola-i-start.png)|K7|`/f2/#/kontrola-i-start`|01, 32, 34, 35|1586 × 992|81.36%|13.21%|0.00|dolna lewa · 17.47%|Wybór jednej z czterech wersji PL i DE przed próbą i po zatwierdzeniu. Szkic +20 zgodnie z F1. Podgląd i treść sekcji startowej różnią się od makiety.|
|[26](f1/26-kolejka-wysylek.png)|K8|`/f2/#/kolejka-wysylek`|34, 42|1586 × 992|69.21%|17.65%|0.00|dolna lewa · 27.28%|Na górze widać daty w dwóch wierszach i wykorzystanie limitu każdej skrzynki. W podglądzie są godziny lub przyczyna wstrzymania. Po zmianie kolejności podgląd pozostaje przy wybranym odbiorcy. Każda skrzynka pokazuje zaplanowaną liczbę wiadomości Porty i pojemność do końca tygodnia, z uwzględnieniem limitów i rezerwy. W zamkniętym dniu nie ma nowych przydziałów. Zmiana dnia zachowuje filtry. Strzałki zmieniają zaznaczoną partię i jej podgląd bez przenoszenia fokusu. Pole wyszukiwania zostawia miejsce na ikonę. Menu przy partii otwiera odbiorców wskazanego wiersza po sortowaniu.|
|[27](f1/27-nieznany-wynik-wysylki.png)|K9|`/f2/#/nieznany-wynik-wysylki`|18, 33|1586 × 992|69.48%|16.25%|0.00|środkowa lewa · 23.07%|Zerwanie po przekazaniu treści, wynik nieznany. Cztery decyzje w formularzu. Zaznaczenie i kopiowanie identyfikatora działają również w widoku telefonu. Widok kopii ma siedem wydzielonych prób bez zapisu.|
|[28](f1/28-szablony.png)|K10|`/f2/#/szablony`|14|1586 × 992|71.63%|12.77%|0.00|środkowa lewa · 18.68%|Lista z nazwą, językiem, wersją i datą zapisu. Brak czasu starszej wersji oznaczono kreską. Własne szkice, filtr i porównanie dostępne bez nadpisywania źródła.|
|[29](f1/29-sprzedaz.png)|S1|`/f2/#/sprzedaz`|19|1586 × 992|68.56%|16.88%|0.00|środkowa lewa · 20.96%|Pięć kolumn na starcie, szósta dla przegranych. Liczba szans jest pod nazwą etapu, sumy walut pozostają osobne. Telefon i spotkanie dotyczą właściwej szansy. Dane próbne i wysokości kart różnią się od PNG.|
|[30](f1/30-szanse-lista-i-etapy.png)|S1|`/f2/#/szanse-lista-i-etapy`|19|1586 × 992|68.64%|19.54%|-0.11|środkowa lewa · 35.40%|Wybór i zapis etapu mieszczą się w jednym wierszu w kadrze makiety. Filtry dopasowują szerokość do wybranej wartości. Liczniki etapów filtrują listę z zachowaniem waluty i wybranego etapu po zmianie kolejności. Zamknięcie panelu zachowuje szkic prognozy. Zawartość ustawień odbiega od makiety. Wyszukiwanie telefonu uwzględnia odstępy i myślniki. Po zmianie pracodawcy dawny kontakt nie daje dopasowania po numerze. Nieznana kwota ma osobny filtr i nie trafia do przedziału poniżej 5 tys. Menu wiersza otwiera kartę i pozwala zmieniać porównanie bez utraty szkicu. Filtr zachowuje pisownię. Stopka rozdziela wybór na stronie i kwoty całego wyniku. Na obu końcach listy fokus wraca do działającej strzałki.|
|[31](f1/31-szansa-sprzedazy.png)|S2|`/f2/#/szansa-sprzedazy`|19, 49|1586 × 992|64.11%|13.04%|0.00|środek · 20.92%|Karta EUR pokazuje propozycję rozmowy z agendy. Wykonawca telefonu i opiekun są opisani osobno, również przy zmianie opiekuna. Karta PLN nie przejmuje propozycji. W porównaniu z PNG pozostaje krótsza historia i inny zestaw zadań.|
|[32](f1/32-zadania.png)|S3|`/f2/#/zadania`|02, 21, 36, 37, 39, 43, 44, 48, 57|1586 × 992|68.25%|15.09%|0.00|dolna prawa · 23.46%|Rozdzielono własne i zlecone telefony oraz zespół. Nowe zadanie nie nadpisuje połączenia Marty. Po przekazaniu wyniku zamkniętego zadania nie można już przepisać.|
|[33](f1/33-kalendarz.png)|S4|`/f2/#/kalendarz`|20, 52, 58|1586 × 992|38.20%|9.55%|0.00|środkowa lewa · 14.66%|Pełny miesiąc, tydzień, dzień i lista. Propozycja telefonu w piątek nie tworzy zadania do czasu zapisu. Spotkanie otwiera się niezależnie od propozycji rozmowy. Mniej wydarzeń niż w PNG. Zakres tygodnia i lista uwzględniają ustawienia daty konta. Liczniki dotyczą wybranego okresu, także dla spotkania przez północ.|
|[34](f1/34-spotkanie-i-zaproszenia.png)|S4|`/f2/#/spotkanie-i-zaproszenia`|20, 52, 58|1586 × 992|59.83%|11.80%|0.00|środkowa lewa · 19.11%|Zaproszenie i anulowanie odnoszą się do ostatnio wysłanego terminu i adresata. Obecny układ różni się od PNG.|
|[35](f1/35-automatyzacje.png)|R1|`/f2/#/automatyzacje`|21, 36|1586 × 992|64.60%|14.89%|0.00|środkowa lewa · 26.60%|Symulacja wskazuje zadanie bez zapisu. Dane kontaktu z prototypu. Escape zachowuje szkic reguły. Porzucenie przywraca zapisaną wersję.|
|[36](f1/36-decyzje-i-wykonania.png)|R2|`/f2/#/decyzje-i-wykonania`|21|1586 × 992|71.27%|14.86%|0.00|środkowa prawa · 21.80%|Osobne widoki kolejki, wykonań i błędów. Wpis przechowuje wykonawcę i termin z chwili decyzji. Obie tabele historii pozostają puste do wykonania pierwszej operacji.|
|[37](f1/37-raport-kampanii.png)|R3|`/f2/#/raport-kampanii`|01, 40|1586 × 992|66.30%|11.85%|0.00|dolna lewa · 17.18%|Filtr działa na konto nadawcze. Wykres zajmuje szerokość panelu. Oś i odpowiedzi wynikają z tej samej kohorty. Obowiązuje korekta F1.|
|[38](f1/38-raporty-operacyjne.png)|R3|`/f2/#/raporty-operacyjne`|40|1586 × 992|74.16%|13.19%|0.00|środek · 23.16%|Wykres i CSV dotyczą skrzynki oraz okresu. Filtr wykonawcy zmienia tylko obciążenie telefonami. Na telefonie podpis jest nad listą. Inne rozłożenie szczegółów w prawym panelu.|
|[39](f1/39-raport-sprzedazy.png)|R3|`/f2/#/raport-sprzedazy`|49|1586 × 992|81.22%|14.88%|0.00|górna prawa · 23.43%|Sumy według etapów i walut otwierają składowe. Po zamknięciu szczegółów fokus wraca do wybranego wystąpienia kwoty. Osobna tabela obejmuje wyniki opiekunów. Rozróżnienie walut i przykładowy zestaw szans zmieniają układ względem PNG.|
|[40](f1/40-integracje.png)|R4|`/f2/#/integracje`|28|1586 × 992|77.92%|13.61%|0.00|dolna prawa · 16.49%|Wyszukiwanie obejmuje opisy integracji. Podgląd bez danych kontaktu przy braku uprawnienia. Historia prób zawiera wyłącznie symulacje wykonane w prototypie.|
|[41](f1/41-dostep-api.png)|R4|`/f2/#/dostep-api`|22|1586 × 992|63.81%|12.15%|0.00|dolna prawa · 28.67%|Filtry kluczy i jednorazowe wyświetlenie tokenu próbnego. Wymiana i unieważnienie są rozdzielone. Dostępnych jest dziesięć zakresów próbnych, wszystkie początkowo wyłączone. Kody i opisy obok siebie.|
|[42](f1/42-kalendarze-zewnetrzne.png)|R4|`/f2/#/kalendarze-zewnetrzne`|58|1586 × 992|53.85%|12.66%|0.00|górna lewa · 17.46%|Kolizje prezentują oba przedziały i część wspólną. Bez pierwszego importu nie ma konfliktów ani historii eksportu.|
|[43](f1/43-skrzynki.png)|U1|`/f2/#/skrzynki`|23, 32, 54|1586 × 992|71.00%|12.28%|-0.23|środkowa lewa · 19.32%|Diagnostyka dwóch kont zamiast pięciu na makiecie. Diagnostyka zbiorcza otwiera wybrane konto bez ponowienia testu i wysyłki. Wstrzymanie i nieaktywność mają oddzielne kolumny.|
|[44](f1/44-dodaj-skrzynke.png)|U1|`/f2/#/dodaj-skrzynke`|23, 32, 54|1586 × 992|47.01%|12.05%|0.00|górna lewa · 20.85%|Osobne kroki testu i aktywacji. Zmiana parametrów unieważnia test. Sprawdzane są powtórzony adres i całkowity numer portu. Brak trwałego zapisu haseł.|
|[45](f1/45-synchronizacja-i-limity.png)|U1|`/f2/#/synchronizacja-i-limity`|39, 46, 54|1586 × 992|56.86%|14.12%|0.00|dolna prawa · 21.68%|Ścieżka skrzynki nad tytułem, pobrane wiadomości i pasek stanu obok etykiety, limity z rezerwą. Osobno wskazano odbiór i dostęp do skrzynki. Ekran ogólny pomija kontekst kontaktu zgodnie z F1. Historia obejmuje cztery partie po 300 na skrzynkę.|
|[46](f1/46-nadawca-i-podpis.png)|U2|`/f2/#/nadawca-i-podpis`|32|1586 × 992|67.30%|9.81%|0.00|górna lewa · 15.47%|Dziewięć języków. Podgląd bez HTML i logo dla zwykłego tekstu. Stopka zależy od kategorii wiadomości.|
|[47](f1/47-domeny.png)|U3|`/f2/#/domeny`|24|1586 × 992|47.36%|13.65%|0.00|dolna prawa · 31.61%|Ostrzeżenie o DKIM oraz test lokalnego rekordu demo. Danych DNS z makiety nie użyto.|
|[48](f1/48-organizacja-i-zespol.png)|U4|`/f2/#/organizacja-i-zespol`|35|1586 × 992|47.41%|13.95%|0.00|środek · 24.96%|Zaproszenie z wybraną rolą i skrzynką trafia do 64. Nowe zaproszenie unieważnia stary odnośnik, a przyjęte przekazanie własności wycofuje oczekujące zaproszenia administracyjne poprzednika. Pokazano wystawienie i wygaśnięcie zaproszenia w czasie warszawskim.|
|[49](f1/49-role-i-uprawnienia.png)|U4|`/f2/#/role-i-uprawnienia`|35, 57|1586 × 992|64.75%|12.55%|0.00|dolna prawa · 17.22%|Podgląd przed zapisem wyróżnia dodane i odebrane prawa oraz skutki cofnięcia delegacji. Osobne filtry członków i tabela dostępu do poczty. Macierz pomija faktury i obszary spoza F1.|
|[50](f1/50-dziennik-audytu.png)|U4|`/f2/#/dziennik-audytu`|22|1586 × 992|70.62%|17.26%|0.00|środkowa lewa · 29.50%|Historia zawiera 3 zdarzenia zespołu i 10 kontroli. Źródło i obiekt widać w szczegółach, wynik i typ operacji mają ikony. Sortowanie zachowuje wybrany wpis. Inne zagęszczenie i liczba wierszy niż w PNG. Symulacja nie podaje nieznanego IP. Panel łączy do trzech innych zdarzeń tego samego obiektu w granicach aktywnego filtra. Esc wraca do właściwego wiersza.|
|[51](f1/51-siec-i-uslugi-publiczne.png)|U5|`/f2/#/siec-i-uslugi-publiczne`|25|1586 × 992|78.35%|16.47%|0.00|dolna lewa · 32.87%|Trzy kolumny. Zdarzenia i stan połączeń pośrodku. Animacja obejmuje cały widok. Telemetria jest symulowana. Ponowienie testu zachowuje fokus. Utrata synchronizacji zmienia wynik usługi publicznej, a pozostałe trzy wyniki pozostają niezależne.|
|[52](f1/52-certyfikaty-tls.png)|U5|`/f2/#/certyfikaty-tls`|24|1586 × 992|47.04%|12.08%|0.00|środek · 18.61%|Siedem początkowych nazw hostów. Dodana domena wymaga osobnego testu i przełączenia. Edytor TLS obok listy i wybór rodzaju certyfikatu widoczne na pierwszym ekranie przy 1440, 1586 i 1920 px.|
|[53](f1/53-rezygnacja.png)|U6|`/f2/#/rezygnacja`|16, 25, 31|1586 × 992|15.64%|2.11%|0.00|środek · 11.87%|Wybór PL, DE lub EN oraz wersje pytania i wyniku. Widoczny stan zależy od zakresu rezygnacji.|
|[54](f1/54-stan-systemu.png)|U7|`/f2/#/stan-systemu`|54|1586 × 992|44.22%|13.10%|0.00|środkowa lewa · 20.84%|Punkty wykresu w skali 0–100% odpowiadają eksportowi diagnostycznemu. Usługi mają ikony i zaznaczenie wiersza. Karta CRM pominięta zgodnie z F1.|
|[55](f1/55-kopie-zapasowe.png)|U7|`/f2/#/kopie-zapasowe`|26|1587 × 991|70.89%|19.17%|0.00|dolna lewa · 23.43%|Esc wraca do wiersza lub menu w wybranym archiwum. Dwie tabele oddzielają poprawność pliku od wyniku próby. W obu widać tę samą godzinę kontroli i 36 brakujących usunięć. Dane odzwierciedlają scenariusz awarii zamiast samych sukcesów z PNG. Pary z tą samą datą i godziną mają odrębne identyfikatory oraz niezależny stan transferu. Przycisk katalogu przywraca ścieżkę poprzedniej kopii w obrębie wybranego magazynu. Zmiana trafia do szkicu.|
|[56](f1/56-odtwarzanie.png)|U7|`/f2/#/odtwarzanie`|26|1586 × 992|67.34%|15.73%|0.00|górna lewa · 20.01%|Oś kontroli odróżnia częściowe uzgodnienie od próby pary. Zmiana dziennika usuwa poprzedni wynik i godzinę. Kolejka pozostaje wyłączona. Bez odtwarzania hostów.|
|[57](f1/57-aktualizacje.png)|U8|`/f2/#/aktualizacje`|26|1586 × 992|65.54%|15.20%|0.00|dolna prawa · 29.98%|Okno w czasie Warszawy wymaga jednoznacznej godziny. Zmiana zapisanego terminu wymaga usunięcia planu. Trzy kolumny. Plan próbny nie wykonuje aktualizacji.|
|[58](f1/58-wyszukiwanie-i-powiadomienia.png)|A3|`/f2/#/wyszukiwanie-i-powiadomienia`|05|1586 × 992|77.61%|14.70%|+1.24|środkowa lewa · 17.76%|Test po zmianie odstępów i szerokości sortowania przeszedł przy 1440 i 1920 px. Na 1440 i 1920 px widać co najmniej dwie firmy, trzy kontakty, dwie rozmowy i dwie szanse. Po wybraniu kontaktów widać co najmniej dziesięć pełnych wierszy. Rozdzielono prace zakończone i otwarte. Ponowienie eksportu zależy od aktualnych praw. Etykieta sortowania mieści się również przy szerokościach 1200, 1280 i 1300 px.|
|[59](f1/59-moje-konto.png)|A3|`/f2/#/moje-konto`|04, 27|1586 × 992|46.24%|12.22%|0.00|górna lewa · 15.31%|Próbne sesje z danymi urządzeń, wybór gęstości, skróty i opcjonalne 2FA. Panel zestawu akcji ma inną zawartość niż PNG.|
|[60](f1/60-pierwsze-uruchomienie.png)|A1|`/f2/#/pierwsze-uruchomienie`|03|1586 × 992|29.88%|10.19%|0.00|górna środkowa · 20.01%|Poprawiono odstępy przy wyborze instalacji. Walidacja strefy i dokładnego powtórzenia hasła następuje po próbie zapisu. Wariant błędu nie jest stanem początkowym.|
|[61](f1/61-logowanie.png)|A1|`/f2/#/logowanie`|04|1586 × 992|18.48%|3.77%|0.00|górna środkowa · 10.90%|Błędny adres lub brak hasła ustawia fokus w polu z opisem błędu.|
|[62](f1/62-weryfikacja-dwuetapowa.png)|A1|`/f2/#/weryfikacja-dwuetapowa`|04|1586 × 992|23.18%|9.48%|0.00|dolna środkowa · 36.34%|Po błędzie pole kodu jest czyszczone. Makieta zawiera sześć cyfr i odliczanie. Czas blokady rośnie po błędnych próbach. Pole maskuje cyfry.|
|[63](f1/63-odzyskiwanie-hasla.png)|A1|`/f2/#/odzyskiwanie-hasla`|04|1586 × 992|21.66%|7.82%|0.00|środek · 25.11%|Błąd formatu widoczny przy adresie. Odpowiedź nie ujawnia istnienia konta. Odliczanie 45 sekund do ponowienia dotyczy konkretnego adresu.|
|[64](f1/64-zaproszenie-do-zespolu.png)|A1|`/f2/#/zaproszenie-do-zespolu`|35|1586 × 992|26.05%|5.54%|0.00|górna środkowa · 19.48%|Zaproszenie dla użytkownika demonstracyjnego. Walidacja przy powtórzeniu hasła. Inna nazwa organizacji i układ informacji.|
|[65](f1/65-pierwszy-dzien.png)|A1 A2|`/f2/#/pierwszy-dzien`|03, 08|1586 × 992|40.87%|7.14%|0.00|górna środkowa · 10.72%|Pięć kroków w demonstracji i cztery w nowej organizacji. Pola są początkowo puste. Telefon lub e-mail wystarczają do zapisania osoby z nazwą.|
|[66](f1/66-widok-mobilny.png)|A0|`/f2/#/widok-mobilny`|27|992 × 1586|46.33%|12.50%|0.00|środkowa lewa · 22.61%|Gwiazdka i etykieta wątku są wspólne z pocztą. Rozwinięte zadanie zachowuje dostęp do rozmowy i zakładek. Kontrola uwzględnia przewijanie wnętrza panelu.|
|[67](f1/67-tryb-ciemny.png)|A0|`/f2/#/tryb-ciemny`|27|1586 × 992|90.27%|21.06%|0.00|dolna środkowa · 29.57%|Filtry są nad agendą. Kolor opiekuna jest niezależny od kolejności zadań. Zaznaczenie, kolejność i szkic wspólne z widokiem jasnym. Kwota prowadzi do właściwej szansy. Pozycja telefonu zależy od terminu. Konto Marty z makiety pominięto zgodnie z F1. Licznik pokazuje pozycję sprawy w bieżącym widoku. Na końcu listy fokus przechodzi na strzałkę powrotu. Esc przywraca wybrany wiersz. Kwoty otwartych szans w EUR i PLN prowadzą do składowych w raporcie. Powrót zachowuje notatkę także w jasnym motywie.|

## Wynik odbioru 297736e

Względem [c321d7f](https://github.com/Lipskus/MailLido/actions/runs/53041924425) zmieniły się widoki 9 (+0,007 p.p.), 30 (-0,109 p.p.), 43 (-0,233 p.p.), 58 (+1,238 p.p.).

[Kontrola położenia](../../next/web/tests/f2-task-locale.spec.ts#L253) obejmuje 159 pomiarów. Na 67 trasach sprawdzono 96 współrzędnych poziomych, 16 tabel i 13 pierwszych wierszy w pionie. Na 13 sprawdzono dodatkowo pięć pozycji wierszy porównania, a na 26, 30, 55 i 67 początki tekstu 29 nagłówków z tolerancją 4 px. Na ekranach 03, 05, 09, 13, 25, 26, 30, 39, 43, 51, 52, 55 i 67 porównano pozycje w pionie z dokładnością do 3 px. [Osobny test](../../next/web/tests/f2-board-currency.spec.ts#L220) mierzy dolną krawędź tabeli i początek stopki na 30, co daje łącznie 161 pomiarów. Kontrola obejmuje też wymiary specjalne dla 55 i 66. Dla całego obrazu nadal obowiązuje porównanie bez masek.

**Pomiar 297736e względem c321d7f.** Na 30 ubyło 1708 pikseli z dużą różnicą. W lewej części do x = 1147 w samych wierszach (y = 267–905) ubyło 2451, w nagłówku przybyły 3, a w stopce przybyło 740. Zgodność położenia stopki nie przesądza o zgodności jej treści. Na 43 ubyło 3665 pikseli z dużą różnicą. Na 09 przybyło 108. Na 58 przybyło 19 479, w tym 17 714 po stronie wyników (x poniżej 1119) i 1765 po stronie powiadomień. Makieta 58 pokazuje wyszukiwanie „Port”, a pierwszy widok F2 pełny katalog bez zapytania. Po zmianie w kadrze mieści się więcej wyników, ale układ i zakres danych nadal różnią się od PNG. Nie zaliczono zgodności wizualnej.

**Dodatkowa próba 58.** Lokalny Chromium przy 1586 × 992 px, po utracie fokusu przez pole wyszukiwania, pokazał 89 wyników bez frazy i 53 po wpisaniu „Port”. Udział dużych różnic wyniósł odpowiednio 13,788% i 13,809%. To oddzielny pomiar lokalny. Samo odtworzenie frazy z makiety nie poprawiło wyniku. Adresy z domeną port.example dają dopasowania również dla firm i kontaktów o innych nazwach. Przy dalszych porównaniach trzeba sprawdzić dane i kolejność trafień oraz układ sekcji.

**Poprzedni pomiar listy szans 30 na c321d7f.** Względem 776edba po lewej stronie podziału przy x = 1148 px w pasie nagłówka (y = 229–266 px) ubyło 366 pikseli z dużą różnicą. W wierszach (267–905 px) przybyło 1492, a poniżej nich 123. Po prawej oraz nad nagłówkiem bilans pozostał bez zmian. Łącznie przybyło 1249 pikseli z dużą różnicą. Korektę układu wierszy i stopki sprawdzono w 297736e.

**Kontrola skrzynek 297736e.** Przy 761 px na 43 przycisk „Limity” łamał się w środku wyrazu. Po korekcie przeszły próby etykiet na 13 szerokościach od 760 do 1350 px. Od 360 do 1586 px w trzech rozmiarach okna sprawdzono otwieranie konta z diagnostyki zbiorczej i powrót klawiaturą.

**Sortowanie szans c321d7f.** Na 320, 360 i 720 px po sortowaniu fokus pozostawał na nagłówku poza widocznym obszarem tabeli. Po poprawce sprawdzono lokalnie wszystkie osiem kolumn w obu kierunkach przy 320, 360, 720, 901, 1051, 1301, 1440, 1450, 1536, 1586 i 1920 px. Przeszło 176 sprawdzeń widoczności, fokusu, kierunku sortowania i zachowania wyboru do porównania. [Test w CI](../../next/web/tests/f2-board-currency.spec.ts#L199) obejmuje trzy kolumny w obu kierunkach na 320 i 720 px.

**Próba klawiatury 776edba.** Na 61 trasach ze wspólnym przyciskiem „Nowe” sprawdzono jego nazwę dostępną, otwarcie klawiszem Enter i powrót fokusu przez Esc bez zmiany ekranu. Przeszły wszystkie 244 próby przy 320, 1051, 1301 i 1586 px. Na 53 oraz 60–64 nie występuje ten przycisk. W agendzie 04 i 67 strzałki działają w kolejności widocznej na liście, a po dojściu do jej końca fokus trafia na aktywną strzałkę. Przeszło także 16 lokalnych prób przejścia i powrotu przez Esc w niemieckiej wersji obu agend przy 320, 360, 720, 901, 1051, 1301, 1440 i 1920 px. Osobno sprawdzono 67 ekranów na 19 szerokościach i kontrast etykiet na jednolitym tle w obu motywach.

**Dodatkowe próby lokalne 8bf7ab3.** Na 26, 30 i 55 sprawdzono 57 operacji otwarcia okna i powrotu przez Esc na 19 szerokościach. Sprawdzono szerokość okna, przyciski i powrót fokusu. Na 30 przy 761 px łamała się nazwa szansy. Po zmianie szerokości przycisku przeszło 90 pomiarów, w tym 761–801 i 1001–1030 px co piksel. Przy sortowaniu test odróżnia przycisk wyboru szansy od przycisku menu w tym samym wierszu.

**Dodatkowe próby lokalne ef84958.** Na 19 szerokościach 320–1680 px sprawdzono 57 widoków po otwarciu sumy na 39, odłączeniu synchronizacji na 51 i próbie przełączenia certyfikatu na 52. Nie stwierdzono przycięć ani przesłonięć kontrolek. W osobnej próbie na 52 człon domeny o długości 63 znaków zawinął się przy 14 szerokościach. Sprawdzono tekst, widoczność oraz wymiary przycisku i nagłówka na wszystkich 19 szerokościach. Pełna nazwa pozostała dostępna.

Wyniki dziewięciu stanów po interakcji nie zmieniły się względem c321d7f. Tabela na dole strony porównuje je z pierwszym widokiem w tej samej wersji.

- F1 wymaga wspólnego menu według ekranów 01–03, jednego znaku produktu, poprawnych danych demonstracyjnych i edytora tekstowego. Test kontroluje położenie ośmiu pozycji menu przy 1586 px z tolerancją 2 px. Ekran mobilny 66 i sześć stron bez menu mają inny układ.
- Na 14 podpis jest pod treścią. Na 25 makieta przedstawia zatwierdzoną kampanię, a pierwsze wejście do symulacji pokazuje dodatkową partię przed zatwierdzeniem. Po jej uruchomieniu osobno widać kolejkę i liczbę wysyłek pierwszego kroku.
- W porównaniu parami nadal widać różnice w liczbie wpisów i rozmieszczeniu wydarzeń na 33, w wykresach i tabelach 37–39 oraz w gęstości danych i szerokości paneli 43–52. Zgodność całych ekranów 1:1 pozostaje niepotwierdzona.

## Gdzie wzrosły różnice względem [aafb67d](https://github.com/Lipskus/MailLido/actions/runs/52932534726)

Poniżej pięć największych lokalnych wzrostów na różnych ekranach. Ostatnia kolumna dotyczy całego ekranu. Po przesunięciu tabeli albo zmianie liczby wpisów różnice mogą rosnąć w jednym miejscu i maleć w innym.

|Ekran|Obszar|Zmiana w obszarze w p.p.|Zmiana na ekranie w p.p.|
|---|---|---:|---:|
|10|środkowa prawa|+7.07|-1.19|
|51|dolna lewa|+6.78|1.08|
|25|dolna prawa|+6.66|-0.02|
|50|środkowa lewa|+4.64|2.68|
|38|środkowa prawa|+3.90|0.57|

Na 10 makieta przedstawia cofanie już zapisanego importu. Pierwsze otwarcie nadal pokazuje weryfikację, zgodnie z F1. Na 11 panel ma osobny zapis współdzielonej etykiety, a na 33 próbny kalendarz zawiera mniej wydarzeń. Osobno na lokalnym Chromium sprawdzono 10 po zapisaniu kontaktów oraz po trzech zmianach. Widok przed cofnięciem zawierał 206 wierszy do usunięcia i trzy chronione. Różnica całego obrazu wyniosła 17,02% przy progu 32. Po cofnięciu zachowały się telefon, notatka i sprzeciw. Środkowa część prawego panelu ma więcej różnic przy pierwszym wejściu. Liczniki dotyczą jeszcze kandydatów i błędów, a nie chronionych zmian po zapisie.

## Dostęp do paneli

[Próba klawiatury i paneli](../../next/web/tests/f2-keyboard-routes.spec.ts) sprawdziła też całą kontrolkę potwierdzenia i przycisk scalania w oknie 1440 × 900 oraz dostęp do paneli bocznych na 08, 13, 17, 22, 23, 28 i 38 w oknie 360 × 720. Z ostatniego wiersza duplikatów przechodzi do 10. Tabele mogą wymagać przewijania wewnątrz panelu.

W trybie lokalnym Ewa ma dostęp do zadań i swojego profilu. Sprawdzono odmowę po bezpośrednim wejściu na 60 adresów, wraz z brakiem pól danych i linków poza jej zakresem. Poza kontrolą odmowy były 32, 53, 59 i 61–64. Wyniki są w `evidence/f2/task-role.json`. To pomiar widoczności interfejsu. Kontrola dostępu w Django jest opisana w [F3](f3.md).

## Pierwsze 15 wierszy przy 1440 × 900

Weryfikacja A0 dotyczy trzech list z co najmniej 15 wpisami. Pozycje w pikselach CSS zmierzono względem górnej krawędzi okna. Każdy z 45 wierszy mieścił się w całości w pionie. Surowe współrzędne są w `evidence/f2/density-1440.json`.

|Trasa|Początek wiersza 1|Koniec wiersza 15|Zapas do dołu okna|
|---|---:|---:|---:|
|kampanie/porty|367.7|838.1|61.9|
|kontakty-i-edycja-osoby|302.1|847.0|53.0|
|firmy|192.9|866.0|34.0|

## Dodatkowe próby dla 19 tras

Pełna [mapa adresów w testach](f2.md#mapa-kontroli) obejmuje wszystkie ekrany. Poniżej wybrane próby spoza głównego zestawu. Wskazanie adresu nie oznacza odbioru całego modułu. Dodatkowe przebiegi dla 23, 30, 36, 38, 50, 54, 63, 64 i 66 są w f2-other-routes.spec.ts.

|Ekran|Testy z adresem ekranu|
|---|---|
|[11](f1/11-pola-wlasne.png)|[f2-concurrent.spec.ts](../../next/web/tests/f2-concurrent.spec.ts) Sprawdzono dodanie listy, stały klucz oraz wartość w katalogu i na karcie.|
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

## Dodatkowe stany po interakcji · pomiar [297736e](https://github.com/Lipskus/MailLido/actions/runs/53045060785)

W katalogu evidence/f2/states są osobne ujęcia. Tu Δ oznacza zmianę względem otwarcia tej samej trasy w tym samym przebiegu, przy tym samym rozmiarze. W obu przypadkach wzorcem jest oryginalny PNG. Stan po akcji nie zastępuje bazowego. Plik 27-keyboard.png dotyczy próby 27 na ekranie poczty i nie jest porównywany z makietą 27.

|Ekran|Plik|Duże|Δ p.p.|
|---|---|---|---|
|2|02-delegated.png|16.54%|+1.80|
|6|06-domain.png|16.85%|+0.54|
|16|16-trash.png|12.84%|-2.90|
|34|34-clash.png|13.74%|+1.94|
|60|60-short.png|8.41%|-1.77|
|61|61-filled.png|3.96%|+0.19|
|62|62-error.png|5.67%|-3.80|
|63|63-request.png|4.28%|-3.54|
|64|64-mismatch.png|11.62%|+6.08|
