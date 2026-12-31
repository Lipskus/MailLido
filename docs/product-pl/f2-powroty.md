# F2 · weryfikacja po odświeżeniu 01–59

[Zakres i luki](f2-proby.md) · [Testy 0f0a14f](https://github.com/Lipskus/MailLido/actions/runs/52896891869) · [Pomiary 67 ekranów](f2-pomiary.md)

Dla 59 prób podstawowych CI sprawdziło ten sam adres, numer i widoczność ekranu, brak błędów JavaScript podczas powrotu oraz wskazane niżej elementy. Cudzysłów oznacza szukany fragment tekstu. W 04 i 35 próba zawiera ponowienie akcji. Numer prowadzi do kodu próby. Numer ekranu wynika z końcowego adresu w artefakcie.

W katalogu evidence/scenarios otwórz odpowiednią parę, np. 11.png i 11-reload.png, oraz 11.txt z adresem. Różnica dotyczy całej strony w RGBA. Piksele poza wspólnym obszarem liczą się jako zmienione. Obrazy zmieniły się w 34 z 59 prób. Podświetlenie wiersza, przewinięcie i chwilowe powiadomienia też wpływają na wynik. Pomiar nie rozstrzyga o trwałości całego obiektu ani o uprawnieniach drugiego konta.

|Próba|Czynność|Ekran|Co sprawdzono po powrocie|Różnica RGBA|
|---|---|---|---|---|
|[01](../../next/web/tests/f2-scenarios.spec.ts#L101)|Import, wyjątek i próbka|37|„6,25%”|0%|
|[02](../../next/web/tests/f2-scenarios.spec.ts#L143)|Firma i kontakt ogólny|01|„Wysłane”|1.519%|
|[03](../../next/web/tests/f2-scenarios.spec.ts#L174)|Hasło i pominięcie skrzynki|65|„Pierwsze kroki”|0%|
|[04](../../next/web/tests/f2-scenarios.spec.ts#L197)|Kod zapasowy|62|Ponowne użycie kodu odrzucone|0%|
|[05](../../next/web/tests/f2-scenarios.spec.ts#L236)|Filtr DE i powrót|03|„Strona 3” · Filtr DE|0%|
|[06](../../next/web/tests/f2-scenarios.spec.ts#L279)|Dwie Anny|14|Adresat anna@port.example|0%|
|[07](../../next/web/tests/f2-scenarios.spec.ts#L298)|Wznowienie partii|10|„150 /”|0.343%|
|[08](../../next/web/tests/f2-scenarios.spec.ts#L322)|Zamrożenie składu|05|„Tester”|1.911%|
|[09](../../next/web/tests/f2-scenarios.spec.ts#L353)|Scalanie z blokadą|12|„STOP”|0.935%|
|[10](../../next/web/tests/f2-scenarios.spec.ts#L376)|Archiwizacja i sprzeciw|12|„Udział wstrzymany”|8.442%|
|[11](../../next/web/tests/f2-scenarios.spec.ts#L398)|Konflikt przy odpowiedzi|01|„Wysłano w symulacji”|1.501%|
|[12](../../next/web/tests/f2-scenarios.spec.ts#L419)|Szkic przekazania|01|„Przekazano w symulacji”|<0.001%|
|[13](../../next/web/tests/f2-scenarios.spec.ts#L446)|Archiwum i nowa odpowiedź|16|„Nie ma odłożonych”|0%|
|[14](../../next/web/tests/f2-scenarios.spec.ts#L472)|Brak tłumaczenia IT|22|„Brak tłumaczenia”|0.154%|
|[15](../../next/web/tests/f2-scenarios.spec.ts#L497)|Treść indywidualna|22|Treść indywidualna|0%|
|[16](../../next/web/tests/f2-scenarios.spec.ts#L518)|Potwierdzenie rezygnacji|12|„STOP”|0%|
|[17](../../next/web/tests/f2-scenarios.spec.ts#L545)|Pierwszeństwo kampanii|03|„Pauza”|0.972%|
|[18](../../next/web/tests/f2-scenarios.spec.ts#L569)|Nieznany wynik|27|„Rozliczono #P-1042”|1.603%|
|[19](../../next/web/tests/f2-scenarios.spec.ts#L595)|Dwie waluty|31|„Ponownie otwarta”|0.479%|
|[20](../../next/web/tests/f2-scenarios.spec.ts#L622)|Spotkanie nocne|33|„Kontynuacja”|2.897%|
|[21](../../next/web/tests/f2-scenarios.spec.ts#L644)|Pauza reguły|32|„Telefon po odpowiedzi”|0.656%|
|[22](../../next/web/tests/f2-scenarios.spec.ts#L673)|Odwołanie klucza|41|„Unieważniony”|0%|
|[23](../../next/web/tests/f2-scenarios.spec.ts#L698)|Ponowny test IMAP|43|„Połączona”|0.326%|
|[24](../../next/web/tests/f2-scenarios.spec.ts#L725)|Nieudane odnowienie|52|„zachowano certyfikat”|0%|
|[25](../../next/web/tests/f2-scenarios.spec.ts#L747)|Oczekująca decyzja|12|„STOP”|0%|
|[26](../../next/web/tests/f2-scenarios.spec.ts#L775)|Blokada odtworzenia|57|„Wersje niezgodne”|0.547%|
|[27](../../next/web/tests/f2-scenarios.spec.ts#L800)|Wąski ekran i motyw|01|Motyw ciemny|0%|
|[28](../../next/web/tests/f2-scenarios.spec.ts#L831)|Awarie integracji|40|„Zdarzenia webhooka: 1”|0%|
|[29](../../next/web/tests/f2-scenarios.spec.ts#L853)|List zewnętrzny|02|„Dopasowano do poczty”|0%|
|[30](../../next/web/tests/f2-scenarios.spec.ts#L873)|Zmiana pracodawcy|12|„Udział wstrzymany”|0%|
|[31](../../next/web/tests/f2-scenarios.spec.ts#L895)|Scalenie i stary link|12|„Udział wstrzymany”|7.803%|
|[32](../../next/web/tests/f2-scenarios.spec.ts#L921)|Awaria odbioru|43|„Połączona”|1.398%|
|[33](../../next/web/tests/f2-scenarios.spec.ts#L956)|Próba po restarcie|27|„#P-1042” · Ponów niedostępne|0%|
|[34](../../next/web/tests/f2-scenarios.spec.ts#L983)|Zatwierdzenie partii|26|„20 odbiorców”|0.139%|
|[35](../../next/web/tests/f2-scenarios.spec.ts#L1011)|Cofnięcie delegacji|25|Blokada startu partii|0%|
|[36](../../next/web/tests/f2-scenarios.spec.ts#L1045)|Zadanie przed regułą|32|„Omówić ofertę”|0.656%|
|[37](../../next/web/tests/f2-scenarios.spec.ts#L1070)|Przypomnienie i telefon|32|„Omówić ofertę”|0.946%|
|[38](../../next/web/tests/f2-scenarios.spec.ts#L1099)|Obciążenie konta|24|„Europe/Warsaw”|0%|
|[39](../../next/web/tests/f2-scenarios.spec.ts#L1120)|Pobranie historii|32|„Brak przydzielonych”|2.686%|
|[40](../../next/web/tests/f2-scenarios.spec.ts#L1142)|Zakres odpowiedzi|37|„1 / 20”|0%|
|[41](../../next/web/tests/f2-scenarios.spec.ts#L1165)|Otwarta szansa|21|„Pomiń”|0%|
|[42](../../next/web/tests/f2-scenarios.spec.ts#L1196)|Rezerwacja kontaktu|26|„Sprzeciw”|0.716%|
|[43](../../next/web/tests/f2-scenarios.spec.ts#L1220)|Przekazanie telefonu|32|„Ustalono”|0.680%|
|[44](../../next/web/tests/f2-scenarios.spec.ts#L1245)|Automat i odpowiedź|32|Brak otwartego przypomnienia|1.179%|
|[45](../../next/web/tests/f2-scenarios.spec.ts#L1276)|Personalizacja|22|„Brak pola”|0.154%|
|[46](../../next/web/tests/f2-scenarios.spec.ts#L1296)|Rezerwa ręczna|24|„38”|0.295%|
|[47](../../next/web/tests/f2-scenarios.spec.ts#L1323)|Zachowanie szkicu|01|„Klaus Weber”|1.609%|
|[48](../../next/web/tests/f2-scenarios.spec.ts#L1348)|Telefon centrali|32|„Oferta”|0%|
|[49](../../next/web/tests/f2-scenarios.spec.ts#L1371)|Źródło sprzedaży|39|„Wdrożenie”|0.171%|
|[50](../../next/web/tests/f2-scenarios.spec.ts#L1394)|Cofnięcie importu|12|„STOP”|1.515%|
|[51](../../next/web/tests/f2-scenarios.spec.ts#L1429)|Schemat importu|09|„Brak kolumn”|0.311%|
|[52](../../next/web/tests/f2-scenarios.spec.ts#L1454)|Dwa zaproszenia|33|Brak odwołanej prezentacji|2.834%|
|[53](../../next/web/tests/f2-scenarios.spec.ts#L1480)|Wycofanie materiału|01|„Wysłane”|1.519%|
|[54](../../next/web/tests/f2-scenarios.spec.ts#L1509)|Stan odbioru|45|„Nieaktualny”|0%|
|[55](../../next/web/tests/f2-scenarios.spec.ts#L1536)|Brak strefy|24|Europe/Berlin|0%|
|[56](../../next/web/tests/f2-scenarios.spec.ts#L1555)|Kalendarz regionu|24|„Brak kalendarza”|0.297%|
|[57](../../next/web/tests/f2-scenarios.spec.ts#L1577)|Zestaw po utracie praw|32|„Omówić ofertę”|0.619%|
|[58](../../next/web/tests/f2-scenarios.spec.ts#L1601)|Synchronizacja kalendarza|33|„Prezentacja”|0%|
|[59](../../next/web/tests/f2-scenarios.spec.ts#L1630)|Cztery rodzaje|19|„Zakaz całej”|0.326%|

W próbie 11 na zrzutach z 9b8051a po odświeżeniu u góry wiadomości widać pasek czynności, znika też powiadomienie o wysłaniu. Odpowiedź i pola zadania są widoczne na obu zrzutach.

## Porównanie stanu interfejsu

Przed ponowieniem czynności w 04 i 35 porównujemy tekst wewnątrz ekranu, widoczne pola, akcje i stan otwarcia paneli. Dla 59 z 59 prób wyniki są takie same. Zapisujemy jedynie kategorie zmian w plikach evidence/scenarios/NN-surface.json. Ta próba nie sprawdza niewidocznych rekordów na serwerze.

## Dodatkowy pomiar po wygaśnięciu komunikatu

[0f0a14f](https://github.com/Lipskus/MailLido/actions/runs/52896891869) · 59/59 identycznych par. W tym przebiegu nie powtórzyła się różnica w narożniku edytora w próbie 47. W każdej próbie porównano całe obrazy NN-settled-before.png i NN-settled-after.png bez masek, po odsunięciu kursora i wygaśnięciu komunikatu. Ponowne obliczenia RGBA potwierdziły wszystkie pliki NN-settled.json. To sprawdza powrót do tego samego stanu, a zgodność z F1 ma osobny [pomiar](f2-pomiary.md).


Dla 0f0a14f dodatkowe porównanie po zniknięciu komunikatu i przesunięciu wskaźnika poza elementy aktywne potwierdziło 59/59 identycznych par RGBA. Tabela zachowuje pierwszy pomiar. Wynik dotyczy powrotu do własnego widoku, a zgodność z F1 ma osobną tabelę.
