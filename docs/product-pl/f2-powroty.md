# F2 · weryfikacja po odświeżeniu 01–59

[Zakres i luki](f2-proby.md) · [Testy ecdb979](https://github.com/Lipskus/MailLido/actions/runs/52872057010) · [Pomiary 67 ekranów](f2-pomiary.md)

Dla 59 prób podstawowych CI sprawdziło ten sam adres, numer i widoczność ekranu, brak błędów JavaScript podczas powrotu oraz wskazane niżej elementy. Cudzysłów oznacza szukany fragment tekstu. W 04 i 35 próba zawiera ponowienie akcji. Numer prowadzi do kodu próby. Numer ekranu wynika z końcowego adresu w artefakcie.

W katalogu evidence/scenarios otwórz odpowiednią parę, np. 11.png i 11-reload.png, oraz 11.txt z adresem. Różnica dotyczy całej strony w RGBA. Piksele poza wspólnym obszarem liczą się jako zmienione. Obrazy zmieniły się w 38 z 59 prób. Podświetlenie wiersza, przewinięcie i chwilowe powiadomienia też wpływają na wynik. Pomiar nie rozstrzyga o trwałości całego obiektu ani o uprawnieniach drugiego konta.

|Próba|Czynność|Ekran|Co sprawdzono po powrocie|Różnica RGBA|
|---|---|---|---|---|
|[01](../../next/web/tests/f2-scenarios.spec.ts#L101)|Import, wyjątek i próbka|37|„6,25%”|0%|
|[02](../../next/web/tests/f2-scenarios.spec.ts#L138)|Firma i kontakt ogólny|01|„Wysłane”|1.522%|
|[03](../../next/web/tests/f2-scenarios.spec.ts#L169)|Hasło i pominięcie skrzynki|65|„Pierwsze kroki”|0%|
|[04](../../next/web/tests/f2-scenarios.spec.ts#L192)|Kod zapasowy|62|Ponowne użycie kodu odrzucone|0%|
|[05](../../next/web/tests/f2-scenarios.spec.ts#L221)|Filtr DE i powrót|03|„Strona 3” · Filtr DE|0%|
|[06](../../next/web/tests/f2-scenarios.spec.ts#L258)|Dwie Anny|14|Adresat anna@port.example|0.106%|
|[07](../../next/web/tests/f2-scenarios.spec.ts#L277)|Wznowienie partii|10|„150 /”|0.343%|
|[08](../../next/web/tests/f2-scenarios.spec.ts#L301)|Zamrożenie składu|05|„Tester”|1.911%|
|[09](../../next/web/tests/f2-scenarios.spec.ts#L332)|Scalanie z blokadą|12|„STOP”|1.147%|
|[10](../../next/web/tests/f2-scenarios.spec.ts#L355)|Archiwizacja i sprzeciw|12|„Udział wstrzymany”|8.442%|
|[11](../../next/web/tests/f2-scenarios.spec.ts#L377)|Konflikt przy odpowiedzi|01|„Wysłano w symulacji”|1.505%|
|[12](../../next/web/tests/f2-scenarios.spec.ts#L398)|Szkic przekazania|01|„Przekazano w symulacji”|<0.001%|
|[13](../../next/web/tests/f2-scenarios.spec.ts#L425)|Archiwum i nowa odpowiedź|16|„Nie ma odłożonych”|0.213%|
|[14](../../next/web/tests/f2-scenarios.spec.ts#L451)|Brak tłumaczenia IT|22|„Brak tłumaczenia”|0.154%|
|[15](../../next/web/tests/f2-scenarios.spec.ts#L472)|Treść indywidualna|22|Treść indywidualna|0%|
|[16](../../next/web/tests/f2-scenarios.spec.ts#L493)|Potwierdzenie rezygnacji|12|„STOP”|0%|
|[17](../../next/web/tests/f2-scenarios.spec.ts#L520)|Pierwszeństwo kampanii|03|„Pauza”|0.967%|
|[18](../../next/web/tests/f2-scenarios.spec.ts#L544)|Nieznany wynik|27|„Rozliczono #P-1042”|1.550%|
|[19](../../next/web/tests/f2-scenarios.spec.ts#L570)|Dwie waluty|31|„Ponownie otwarta”|0.479%|
|[20](../../next/web/tests/f2-scenarios.spec.ts#L591)|Spotkanie nocne|33|„Kontynuacja”|2.897%|
|[21](../../next/web/tests/f2-scenarios.spec.ts#L613)|Pauza reguły|32|„Telefon po odpowiedzi”|0.656%|
|[22](../../next/web/tests/f2-scenarios.spec.ts#L639)|Odwołanie klucza|41|„Unieważniony”|0%|
|[23](../../next/web/tests/f2-scenarios.spec.ts#L658)|Ponowny test IMAP|43|„Połączona”|0.326%|
|[24](../../next/web/tests/f2-scenarios.spec.ts#L685)|Nieudane odnowienie|52|„zachowano certyfikat”|0%|
|[25](../../next/web/tests/f2-scenarios.spec.ts#L707)|Oczekująca decyzja|12|„STOP”|0%|
|[26](../../next/web/tests/f2-scenarios.spec.ts#L735)|Blokada odtworzenia|57|„Wersje niezgodne”|0.474%|
|[27](../../next/web/tests/f2-scenarios.spec.ts#L757)|Wąski ekran i motyw|01|Motyw ciemny|0.770%|
|[28](../../next/web/tests/f2-scenarios.spec.ts#L784)|Awarie integracji|40|„Zdarzenia webhooka: 1”|0%|
|[29](../../next/web/tests/f2-scenarios.spec.ts#L806)|List zewnętrzny|02|„Dopasowano do poczty”|0%|
|[30](../../next/web/tests/f2-scenarios.spec.ts#L826)|Zmiana pracodawcy|12|„Udział wstrzymany”|0%|
|[31](../../next/web/tests/f2-scenarios.spec.ts#L848)|Scalenie i stary link|12|„Udział wstrzymany”|7.803%|
|[32](../../next/web/tests/f2-scenarios.spec.ts#L874)|Awaria odbioru|43|„Połączona”|1.398%|
|[33](../../next/web/tests/f2-scenarios.spec.ts#L906)|Próba po restarcie|27|„#P-1042” · Ponów niedostępne|0%|
|[34](../../next/web/tests/f2-scenarios.spec.ts#L933)|Zatwierdzenie partii|26|„20 odbiorców”|0.106%|
|[35](../../next/web/tests/f2-scenarios.spec.ts#L961)|Cofnięcie delegacji|25|Blokada startu partii|0%|
|[36](../../next/web/tests/f2-scenarios.spec.ts#L989)|Zadanie przed regułą|32|„Omówić ofertę”|0.656%|
|[37](../../next/web/tests/f2-scenarios.spec.ts#L1014)|Przypomnienie i telefon|32|„Omówić ofertę”|0.946%|
|[38](../../next/web/tests/f2-scenarios.spec.ts#L1043)|Obciążenie konta|24|„Europe/Warsaw”|0%|
|[39](../../next/web/tests/f2-scenarios.spec.ts#L1064)|Pobranie historii|32|„Brak przydzielonych”|2.686%|
|[40](../../next/web/tests/f2-scenarios.spec.ts#L1086)|Zakres odpowiedzi|37|„1 / 20”|0%|
|[41](../../next/web/tests/f2-scenarios.spec.ts#L1106)|Otwarta szansa|21|„Pomiń”|0.967%|
|[42](../../next/web/tests/f2-scenarios.spec.ts#L1131)|Rezerwacja kontaktu|26|„Sprzeciw”|0.689%|
|[43](../../next/web/tests/f2-scenarios.spec.ts#L1155)|Przekazanie telefonu|32|„Ustalono”|0.680%|
|[44](../../next/web/tests/f2-scenarios.spec.ts#L1180)|Automat i odpowiedź|32|Brak otwartego przypomnienia|1.179%|
|[45](../../next/web/tests/f2-scenarios.spec.ts#L1211)|Personalizacja|22|„Brak pola”|0.154%|
|[46](../../next/web/tests/f2-scenarios.spec.ts#L1231)|Rezerwa ręczna|24|„38”|0.253%|
|[47](../../next/web/tests/f2-scenarios.spec.ts#L1258)|Zachowanie szkicu|01|„Klaus Weber”|1.613%|
|[48](../../next/web/tests/f2-scenarios.spec.ts#L1283)|Telefon centrali|32|„Oferta”|0%|
|[49](../../next/web/tests/f2-scenarios.spec.ts#L1306)|Źródło sprzedaży|39|„Wdrożenie”|0.171%|
|[50](../../next/web/tests/f2-scenarios.spec.ts#L1329)|Cofnięcie importu|12|„STOP”|1.727%|
|[51](../../next/web/tests/f2-scenarios.spec.ts#L1364)|Schemat importu|09|„Brak kolumn”|0.311%|
|[52](../../next/web/tests/f2-scenarios.spec.ts#L1385)|Dwa zaproszenia|33|Brak odwołanej prezentacji|2.834%|
|[53](../../next/web/tests/f2-scenarios.spec.ts#L1411)|Wycofanie materiału|01|„Wysłane”|1.522%|
|[54](../../next/web/tests/f2-scenarios.spec.ts#L1440)|Stan odbioru|45|„Nieaktualny”|0%|
|[55](../../next/web/tests/f2-scenarios.spec.ts#L1463)|Brak strefy|24|Europe/Berlin|0%|
|[56](../../next/web/tests/f2-scenarios.spec.ts#L1482)|Kalendarz regionu|24|„Brak kalendarza”|0.270%|
|[57](../../next/web/tests/f2-scenarios.spec.ts#L1504)|Zestaw po utracie praw|32|„Omówić ofertę”|0.619%|
|[58](../../next/web/tests/f2-scenarios.spec.ts#L1528)|Synchronizacja kalendarza|33|„Prezentacja”|0%|
|[59](../../next/web/tests/f2-scenarios.spec.ts#L1557)|Cztery rodzaje|19|„Zakaz całej”|0.326%|

W próbie 11 na zrzutach z 9b8051a po odświeżeniu u góry wiadomości widać pasek czynności, znika też powiadomienie o wysłaniu. Odpowiedź i pola zadania są widoczne na obu zrzutach.

## Porównanie stanu interfejsu

Przed ponowieniem czynności w 04 i 35 porównujemy tekst wewnątrz ekranu, widoczne pola, akcje i stan otwarcia paneli. Dla 59 z 59 prób wyniki są takie same. Zapisujemy jedynie kategorie zmian w plikach evidence/scenarios/NN-surface.json. Ta próba nie sprawdza niewidocznych rekordów na serwerze.

## Dodatkowy pomiar po wygaśnięciu komunikatu

[ecdb979](https://github.com/Lipskus/MailLido/actions/runs/52872057010) · 53 z 59 par identycznych po ustawieniu kursora w rogu i wygaśnięciu powiadomienia. Zrzuty obejmują całą stronę, bez maskowania. W próbach 04 i 35 drugi pomiar poprzedza ponowienie akcji. Przeliczenie z plików NN-settled-before.png i NN-settled-after.png potwierdziło 59 wyników z NN-settled.json. Porównanie widocznego tekstu, pól, akcji i paneli nie wykazało zmian w żadnej z 59 par.

|Próba|Zmienione piksele|Miejsce zmiany|
|---|---:|---|
|04|8 884|Obramowanie i stan pola po odmowie użycia kodu|
|06|1 672|Jeden wiersz obrysu głównej części strony|
|09|3 344|Dwa wiersze obrysu|
|13|3 344|Dwa wiersze obrysu|
|27|16 020|Fragmenty tekstu w ciemnej skrzynce i inicjały po zmianie szerokości|
|50|3 344|Dwa wiersze obrysu|

To porównanie dwóch stanów aplikacji. Zgodność z makietami mierzymy oddzielnie.
