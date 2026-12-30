# F2 · weryfikacja po odświeżeniu 01–59

[Zakres i luki](f2-proby.md) · [Testy 7d571e8](https://github.com/Lipskus/MailLido/actions/runs/52817489323) · [Pomiary 67 ekranów](f2-pomiary.md)

Dla 59 prób podstawowych CI sprawdziło ten sam adres, numer i widoczność ekranu, brak błędów JavaScript podczas powrotu oraz wskazane niżej elementy. Cudzysłów oznacza szukany fragment tekstu. W 04 i 35 próba zawiera ponowienie akcji. Numer prowadzi do kodu próby. Numer ekranu wynika z końcowego adresu w artefakcie.

W katalogu evidence/scenarios otwórz odpowiednią parę, np. 11.png i 11-reload.png, oraz 11.txt z adresem. Różnica dotyczy całej strony w RGBA. Piksele poza wspólnym obszarem liczą się jako zmienione. Obrazy zmieniły się w 39 z 59 prób. Podświetlenie wiersza, przewinięcie i chwilowe powiadomienia też wpływają na wynik. Pomiar nie rozstrzyga o trwałości całego obiektu ani o uprawnieniach drugiego konta.

|Próba|Czynność|Ekran|Co sprawdzono po powrocie|Różnica RGB|
|---|---|---|---|---|
|[01](../../next/web/tests/f2-scenarios.spec.ts#L97)|Import, wyjątek i próbka|37|„6,25%”|0%|
|[02](../../next/web/tests/f2-scenarios.spec.ts#L134)|Firma i kontakt ogólny|01|„Wysłane”|1.522%|
|[03](../../next/web/tests/f2-scenarios.spec.ts#L165)|Hasło i pominięcie skrzynki|65|„Pierwsze kroki”|0.213%|
|[04](../../next/web/tests/f2-scenarios.spec.ts#L188)|Kod zapasowy|62|Ponowne użycie kodu odrzucone|0%|
|[05](../../next/web/tests/f2-scenarios.spec.ts#L217)|Filtr DE i powrót|03|„Strona 3” · Filtr DE|0%|
|[06](../../next/web/tests/f2-scenarios.spec.ts#L254)|Dwie Anny|14|Adresat anna@port.example|0.106%|
|[07](../../next/web/tests/f2-scenarios.spec.ts#L273)|Wznowienie partii|10|„150 /”|0.343%|
|[08](../../next/web/tests/f2-scenarios.spec.ts#L297)|Zamrożenie składu|05|„Tester”|1.908%|
|[09](../../next/web/tests/f2-scenarios.spec.ts#L328)|Scalanie z blokadą|12|„STOP”|1.147%|
|[10](../../next/web/tests/f2-scenarios.spec.ts#L351)|Archiwizacja i sprzeciw|12|„Udział wstrzymany”|8.442%|
|[11](../../next/web/tests/f2-scenarios.spec.ts#L373)|Konflikt przy odpowiedzi|01|„Wysłano w symulacji”|14.734%|
|[12](../../next/web/tests/f2-scenarios.spec.ts#L394)|Szkic przekazania|01|„Przekazano w symulacji”|<0.001%|
|[13](../../next/web/tests/f2-scenarios.spec.ts#L421)|Archiwum i nowa odpowiedź|16|„Nie ma odłożonych”|0.213%|
|[14](../../next/web/tests/f2-scenarios.spec.ts#L447)|Brak tłumaczenia IT|22|„Brak tłumaczenia”|0.154%|
|[15](../../next/web/tests/f2-scenarios.spec.ts#L468)|Treść indywidualna|22|Treść indywidualna|0%|
|[16](../../next/web/tests/f2-scenarios.spec.ts#L489)|Potwierdzenie rezygnacji|12|„STOP”|0%|
|[17](../../next/web/tests/f2-scenarios.spec.ts#L516)|Pierwszeństwo kampanii|03|„Pauza”|0.905%|
|[18](../../next/web/tests/f2-scenarios.spec.ts#L540)|Nieznany wynik|27|„Rozliczono #P-1042”|1.024%|
|[19](../../next/web/tests/f2-scenarios.spec.ts#L566)|Dwie waluty|31|„Ponownie otwarta”|0.442%|
|[20](../../next/web/tests/f2-scenarios.spec.ts#L587)|Spotkanie nocne|33|„Kontynuacja”|2.897%|
|[21](../../next/web/tests/f2-scenarios.spec.ts#L609)|Pauza reguły|32|„Telefon po odpowiedzi”|0.677%|
|[22](../../next/web/tests/f2-scenarios.spec.ts#L635)|Odwołanie klucza|41|„Unieważniony”|0%|
|[23](../../next/web/tests/f2-scenarios.spec.ts#L654)|Ponowny test IMAP|43|„Połączona”|0.352%|
|[24](../../next/web/tests/f2-scenarios.spec.ts#L681)|Nieudane odnowienie|52|„zachowano certyfikat”|0%|
|[25](../../next/web/tests/f2-scenarios.spec.ts#L703)|Oczekująca decyzja|12|„STOP”|0%|
|[26](../../next/web/tests/f2-scenarios.spec.ts#L731)|Blokada odtworzenia|57|„Wersje niezgodne”|0.629%|
|[27](../../next/web/tests/f2-scenarios.spec.ts#L753)|Wąski ekran i motyw|01|Motyw ciemny|0.774%|
|[28](../../next/web/tests/f2-scenarios.spec.ts#L780)|Awarie integracji|40|„Zdarzenia webhooka: 1”|0%|
|[29](../../next/web/tests/f2-scenarios.spec.ts#L802)|List zewnętrzny|02|„Dopasowano do poczty”|0%|
|[30](../../next/web/tests/f2-scenarios.spec.ts#L822)|Zmiana pracodawcy|12|„Udział wstrzymany”|0%|
|[31](../../next/web/tests/f2-scenarios.spec.ts#L844)|Scalenie i stary link|12|„Udział wstrzymany”|7.803%|
|[32](../../next/web/tests/f2-scenarios.spec.ts#L870)|Awaria odbioru|43|„Połączona”|1.510%|
|[33](../../next/web/tests/f2-scenarios.spec.ts#L902)|Próba po restarcie|27|„#P-1042” · Ponów niedostępne|0%|
|[34](../../next/web/tests/f2-scenarios.spec.ts#L929)|Zatwierdzenie partii|26|„20 odbiorców”|0%|
|[35](../../next/web/tests/f2-scenarios.spec.ts#L957)|Cofnięcie delegacji|25|Blokada startu partii|2.678%|
|[36](../../next/web/tests/f2-scenarios.spec.ts#L985)|Zadanie przed regułą|32|„Omówić ofertę”|0.677%|
|[37](../../next/web/tests/f2-scenarios.spec.ts#L1010)|Przypomnienie i telefon|32|„Omówić ofertę”|0.976%|
|[38](../../next/web/tests/f2-scenarios.spec.ts#L1039)|Obciążenie konta|24|„Europe/Warsaw”|0%|
|[39](../../next/web/tests/f2-scenarios.spec.ts#L1060)|Pobranie historii|32|„Brak przydzielonych”|0%|
|[40](../../next/web/tests/f2-scenarios.spec.ts#L1082)|Zakres odpowiedzi|37|„1 / 20”|0%|
|[41](../../next/web/tests/f2-scenarios.spec.ts#L1102)|Otwarta szansa|21|„Pomiń”|0.967%|
|[42](../../next/web/tests/f2-scenarios.spec.ts#L1127)|Rezerwacja kontaktu|26|„Sprzeciw”|0%|
|[43](../../next/web/tests/f2-scenarios.spec.ts#L1151)|Przekazanie telefonu|32|„Ustalono”|0.698%|
|[44](../../next/web/tests/f2-scenarios.spec.ts#L1176)|Automat i odpowiedź|32|Brak otwartego przypomnienia|1.171%|
|[45](../../next/web/tests/f2-scenarios.spec.ts#L1207)|Personalizacja|22|„Brak pola”|0.154%|
|[46](../../next/web/tests/f2-scenarios.spec.ts#L1227)|Rezerwa ręczna|24|„38”|0.253%|
|[47](../../next/web/tests/f2-scenarios.spec.ts#L1254)|Zachowanie szkicu|01|„Klaus Weber”|1.613%|
|[48](../../next/web/tests/f2-scenarios.spec.ts#L1279)|Telefon centrali|32|„Oferta”|0%|
|[49](../../next/web/tests/f2-scenarios.spec.ts#L1302)|Źródło sprzedaży|39|„Wdrożenie”|0.178%|
|[50](../../next/web/tests/f2-scenarios.spec.ts#L1325)|Cofnięcie importu|12|„STOP”|0.213%|
|[51](../../next/web/tests/f2-scenarios.spec.ts#L1360)|Schemat importu|09|„Brak kolumn”|0.327%|
|[52](../../next/web/tests/f2-scenarios.spec.ts#L1381)|Dwa zaproszenia|33|Brak odwołanej prezentacji|3.562%|
|[53](../../next/web/tests/f2-scenarios.spec.ts#L1407)|Wycofanie materiału|01|„Wysłane”|1.522%|
|[54](../../next/web/tests/f2-scenarios.spec.ts#L1436)|Stan odbioru|45|„Nieaktualny”|0.213%|
|[55](../../next/web/tests/f2-scenarios.spec.ts#L1459)|Brak strefy|24|Europe/Berlin|0%|
|[56](../../next/web/tests/f2-scenarios.spec.ts#L1478)|Kalendarz regionu|24|„Brak kalendarza”|0.270%|
|[57](../../next/web/tests/f2-scenarios.spec.ts#L1500)|Zestaw po utracie praw|32|„Omówić ofertę”|0.639%|
|[58](../../next/web/tests/f2-scenarios.spec.ts#L1524)|Synchronizacja kalendarza|33|„Prezentacja”|0%|
|[59](../../next/web/tests/f2-scenarios.spec.ts#L1553)|Cztery rodzaje|19|„Zakaz całej”|0.326%|

W próbie 11 na zrzutach z 9b8051a po odświeżeniu u góry wiadomości widać pasek czynności, znika też powiadomienie o wysłaniu. Odpowiedź i pola zadania są widoczne na obu zrzutach.
