# F2 · weryfikacja po odświeżeniu 01–59

**Lokalny przebieg 880f157.** W Chromium przy 1920 × 1080 px przeszło 59/59 prób. Liczba różniących się pikseli w próbach 04, 10 i 31 wyniosła odpowiednio 14, 22 i 64.

**Lokalny przebieg cea6865.** W Chromium przy 1920 × 1080 px przeszło 59/59 prób. W 56 parach po ustabilizowaniu obrazy były identyczne. W próbie 04 różniło się 14 pikseli o jeden poziom RGB, w 10 i 31 odpowiednio 73 i 29 pikseli o najwyżej dwa poziomy kanału.

**Lokalny przebieg f0c3b7d.** Przy 1920 × 1080 px przeszło 59/59 prób. Po ustabilizowaniu 56 par było identycznych. W 04 różniło się 14 pikseli o jeden poziom RGB, w 10 i 31 po 29 pikseli o najwyżej dwa poziomy. W 30 potwierdzono nową firmę i pauzę na osobnym widoku kontaktu. Zmiany po tym przebiegu dotyczyły wyłącznie testów segmentu, archiwum i serii.

**Lokalny przebieg cf27e04.** Przy 1920 × 1080 px przeszło 59/59 prób. Po odświeżeniu i ustabilizowaniu 58 par było identycznych. W próbie 04 różniło się 14 pikseli o jeden poziom RGB w pasie y = 737–742. 

**Lokalny przebieg 297736e.** Przy 1920 × 1080 px przeszło 59/59 prób. Po odświeżeniu i ustabilizowaniu 57 par było identycznych. W 04 różniło się 14 pikseli o jeden poziom kanału, a w 13 osiem pikseli o najwyżej dwa poziomy kanału. W CI obie pary były identyczne.

**Lokalne przebiegi 776edba i c321d7f.** Przy 1920 × 1080 px przeszło 59/59 prób. Po ustabilizowaniu w 04 pozostało 14 pikseli różnicy o jeden poziom kanału. Pozostałe 58 par było identycznych.

**Lokalny przebieg ef84958.** Wszystkie 59 prób przeszło przy 1920 × 1080 px. Po ustabilizowaniu w 04 różniło się 14 pikseli, w 13 osiem. Maksymalna różnica wyniosła odpowiednio 1 i 2 poziomy kanału RGB. W artefakcie GitHub Actions dla tej samej wersji wszystkie 59 par po ustabilizowaniu było identycznych.

**Lokalna próba 04 na d193c59.** Przy 1920 × 1080 px po ponownym wczytaniu ekranu 62 różniło się 14 pikseli na górnych zaokrągleniach przycisku „Potwierdź”. Maksymalna różnica wyniosła jeden poziom na kanał RGB. Wynik powtórzył się w trzech dodatkowych uruchomieniach. W artefakcie GitHub Actions ten sam scenariusz po ustabilizowaniu miał zero różnic. Tabela dotyczy GitHub Actions.

[Zakres i luki](f2-proby.md) · [Testy 2dadbbb](https://github.com/Lipskus/MailLido/actions/runs/53285786183) · [Pomiary 67 ekranów](f2-pomiary.md)

Dla 59 prób podstawowych CI sprawdziło ten sam adres, numer i widoczność ekranu, brak błędów JavaScript podczas powrotu oraz wskazane niżej elementy. Cudzysłów oznacza szukany fragment tekstu. W 04 i 35 próba zawiera ponowienie akcji. Numer prowadzi do kodu próby. Numer ekranu wynika z końcowego adresu w artefakcie.

W katalogu evidence/scenarios otwórz odpowiednią parę, np. 11.png i 11-reload.png, oraz 11.txt z adresem. Różnica dotyczy całej strony w RGBA. Piksele poza wspólnym obszarem liczą się jako zmienione. Obrazy zmieniły się w 31 z 59 prób. Podświetlenie wiersza, przewinięcie i chwilowe powiadomienia też wpływają na wynik. Pomiar nie rozstrzyga o trwałości całego obiektu ani o uprawnieniach drugiego konta.

|Próba|Czynność|Ekran|Co sprawdzono po powrocie|Różnica RGBA|
|---|---|---|---|---|
|[01](../../next/web/tests/f2-scenarios.spec.ts#L101)|Import, wyjątek i próbka|37|„6,25%”|0%|
|[02](../../next/web/tests/f2-scenarios.spec.ts#L144)|Firma i kontakt ogólny|01|„Wysłane”|1.519%|
|[03](../../next/web/tests/f2-scenarios.spec.ts#L175)|Hasło i pominięcie skrzynki|65|„Pierwsze kroki”|0%|
|[04](../../next/web/tests/f2-scenarios.spec.ts#L198)|Kod zapasowy|62|Ponowne użycie kodu odrzucone|0%|
|[05](../../next/web/tests/f2-scenarios.spec.ts#L238)|Filtr DE i powrót|03|„Strona 3” · Filtr DE|0%|
|[06](../../next/web/tests/f2-scenarios.spec.ts#L282)|Dwie Anny|14|Adresat anna@port.example|0%|
|[07](../../next/web/tests/f2-scenarios.spec.ts#L301)|Wznowienie partii|10|„150 /”|0%|
|[08](../../next/web/tests/f2-scenarios.spec.ts#L325)|Zamrożenie składu|05|„Tester”|1.925%|
|[09](../../next/web/tests/f2-scenarios.spec.ts#L356)|Scalanie z blokadą|12|„STOP”|0.880%|
|[10](../../next/web/tests/f2-scenarios.spec.ts#L379)|Archiwizacja i sprzeciw|12|„Udział wstrzymany”|8.555%|
|[11](../../next/web/tests/f2-scenarios.spec.ts#L401)|Konflikt przy odpowiedzi|01|„Wysłano w symulacji”|1.501%|
|[12](../../next/web/tests/f2-scenarios.spec.ts#L422)|Szkic przekazania|01|„Przekazano w symulacji”|<0.001%|
|[13](../../next/web/tests/f2-scenarios.spec.ts#L449)|Archiwum i nowa odpowiedź|16|„Nie ma odłożonych”|0%|
|[14](../../next/web/tests/f2-scenarios.spec.ts#L475)|Brak tłumaczenia IT|22|„Brak tłumaczenia”|0.159%|
|[15](../../next/web/tests/f2-scenarios.spec.ts#L501)|Treść indywidualna|22|Treść indywidualna|0%|
|[16](../../next/web/tests/f2-scenarios.spec.ts#L522)|Potwierdzenie rezygnacji|12|„STOP”|0%|
|[17](../../next/web/tests/f2-scenarios.spec.ts#L549)|Pierwszeństwo kampanii|03|„Pauza”|0.950%|
|[18](../../next/web/tests/f2-scenarios.spec.ts#L573)|Nieznany wynik|27|„Rozliczono #P-1042”|1.574%|
|[19](../../next/web/tests/f2-scenarios.spec.ts#L599)|Dwie waluty|31|„Ponownie otwarta”|0.469%|
|[20](../../next/web/tests/f2-scenarios.spec.ts#L627)|Spotkanie nocne|33|„Kontynuacja”|3.926%|
|[21](../../next/web/tests/f2-scenarios.spec.ts#L649)|Pauza reguły|32|„Telefon po odpowiedzi”|0.623%|
|[22](../../next/web/tests/f2-scenarios.spec.ts#L679)|Odwołanie klucza|41|„Unieważniony”|0%|
|[23](../../next/web/tests/f2-scenarios.spec.ts#L705)|Ponowny test IMAP|43|„Połączona”|0%|
|[24](../../next/web/tests/f2-scenarios.spec.ts#L732)|Nieudane odnowienie|52|„zachowano certyfikat”|0%|
|[25](../../next/web/tests/f2-scenarios.spec.ts#L754)|Oczekująca decyzja|12|„STOP”|0%|
|[26](../../next/web/tests/f2-scenarios.spec.ts#L782)|Blokada odtworzenia|57|„Wersje niezgodne”|0.539%|
|[27](../../next/web/tests/f2-scenarios.spec.ts#L808)|Wąski ekran i motyw|01|Motyw ciemny|0.074%|
|[28](../../next/web/tests/f2-scenarios.spec.ts#L840)|Awarie integracji|40|„Zdarzenia webhooka: 1”|0%|
|[29](../../next/web/tests/f2-scenarios.spec.ts#L862)|List zewnętrzny|02|„Dopasowano do poczty”|0%|
|[30](../../next/web/tests/f2-scenarios.spec.ts#L882)|Zmiana pracodawcy|12|„Udział wstrzymany”|0%|
|[31](../../next/web/tests/f2-scenarios.spec.ts#L904)|Scalenie i stary link|12|„Udział wstrzymany”|8.554%|
|[32](../../next/web/tests/f2-scenarios.spec.ts#L930)|Awaria odbioru|43|„Połączona”|1.010%|
|[33](../../next/web/tests/f2-scenarios.spec.ts#L966)|Próba po restarcie|27|„#P-1042” · Ponów niedostępne|0%|
|[34](../../next/web/tests/f2-scenarios.spec.ts#L993)|Zatwierdzenie partii|26|„20 odbiorców”|0%|
|[35](../../next/web/tests/f2-scenarios.spec.ts#L1021)|Cofnięcie delegacji|25|Blokada startu partii|0%|
|[36](../../next/web/tests/f2-scenarios.spec.ts#L1057)|Zadanie przed regułą|32|„Omówić ofertę”|0.623%|
|[37](../../next/web/tests/f2-scenarios.spec.ts#L1082)|Przypomnienie i telefon|32|„Omówić ofertę”|0.901%|
|[38](../../next/web/tests/f2-scenarios.spec.ts#L1111)|Obciążenie konta|24|„Europe/Warsaw”|0%|
|[39](../../next/web/tests/f2-scenarios.spec.ts#L1132)|Pobranie historii|32|„Brak przydzielonych”|2.731%|
|[40](../../next/web/tests/f2-scenarios.spec.ts#L1154)|Zakres odpowiedzi|37|„1 / 20”|0%|
|[41](../../next/web/tests/f2-scenarios.spec.ts#L1178)|Otwarta szansa|21|„Pomiń”|0%|
|[42](../../next/web/tests/f2-scenarios.spec.ts#L1211)|Rezerwacja kontaktu|26|„Sprzeciw”|0%|
|[43](../../next/web/tests/f2-scenarios.spec.ts#L1235)|Przekazanie telefonu|32|„Ustalono”|0.835%|
|[44](../../next/web/tests/f2-scenarios.spec.ts#L1260)|Automat i odpowiedź|32|Brak otwartego przypomnienia|1.110%|
|[45](../../next/web/tests/f2-scenarios.spec.ts#L1291)|Personalizacja|22|„Brak pola”|0.159%|
|[46](../../next/web/tests/f2-scenarios.spec.ts#L1311)|Rezerwa ręczna|24|„38”|0.253%|
|[47](../../next/web/tests/f2-scenarios.spec.ts#L1338)|Zachowanie szkicu|01|„Klaus Weber”|1.580%|
|[48](../../next/web/tests/f2-scenarios.spec.ts#L1363)|Telefon centrali|32|„Oferta”|0%|
|[49](../../next/web/tests/f2-scenarios.spec.ts#L1386)|Źródło sprzedaży|39|„Wdrożenie”|0.142%|
|[50](../../next/web/tests/f2-scenarios.spec.ts#L1409)|Cofnięcie importu|12|„STOP”|0%|
|[51](../../next/web/tests/f2-scenarios.spec.ts#L1444)|Schemat importu|09|„Brak kolumn”|0.296%|
|[52](../../next/web/tests/f2-scenarios.spec.ts#L1470)|Dwa zaproszenia|33|Brak odwołanej prezentacji|4.302%|
|[53](../../next/web/tests/f2-scenarios.spec.ts#L1496)|Wycofanie materiału|01|„Wysłane”|1.519%|
|[54](../../next/web/tests/f2-scenarios.spec.ts#L1525)|Stan odbioru|45|„Nieaktualny”|2.615%|
|[55](../../next/web/tests/f2-scenarios.spec.ts#L1553)|Brak strefy|24|Europe/Berlin|0%|
|[56](../../next/web/tests/f2-scenarios.spec.ts#L1572)|Kalendarz regionu|24|„Brak kalendarza”|0.264%|
|[57](../../next/web/tests/f2-scenarios.spec.ts#L1594)|Zestaw po utracie praw|32|„Omówić ofertę”|0.588%|
|[58](../../next/web/tests/f2-scenarios.spec.ts#L1618)|Synchronizacja kalendarza|33|„Prezentacja”|0%|
|[59](../../next/web/tests/f2-scenarios.spec.ts#L1647)|Cztery rodzaje|19|„Zakaz całej”|0.315%|

W próbie 11 na zrzutach z 9b8051a po odświeżeniu u góry wiadomości widać pasek czynności, znika też powiadomienie o wysłaniu. Odpowiedź i pola zadania są widoczne na obu zrzutach.

## Porównanie stanu interfejsu

Przed ponowieniem czynności w 04 i 35 porównujemy tekst wewnątrz ekranu, widoczne pola, akcje i stan otwarcia paneli. Dla 59 z 59 prób wyniki są takie same. Zapisujemy jedynie kategorie zmian w plikach evidence/scenarios/NN-surface.json. Ta próba nie sprawdza niewidocznych rekordów na serwerze.

## Dodatkowy pomiar po wygaśnięciu komunikatu

[2dadbbb](https://github.com/Lipskus/MailLido/actions/runs/53285786183) · Po ustabilizowaniu identycznych par było 57 z 59. Liczba zmienionych pikseli i największa różnica w kanale RGBA wyniosły w próbie 10 odpowiednio 22 i 2, w próbie 31 odpowiednio 8 i 1. Tekst, pola i akcje były zgodne w 59 próbach. W każdej próbie porównano całe obrazy NN-settled-before.png i NN-settled-after.png bez masek, po odsunięciu kursora i wygaśnięciu komunikatu. Ponowne obliczenia RGBA potwierdziły wszystkie pliki NN-settled.json. To sprawdza powrót do tego samego stanu, a zgodność z F1 ma osobny [pomiar](f2-pomiary.md).
