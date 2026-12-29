# Bilans Sekaro → MailLido → projekt docelowy

[Spis treści](README.md) · [Indeks operacji i wszystkich wejść](indeks.md)

Przegląd źródeł [Sekaro 842acda](https://github.com/Lipskus/Sekaro/tree/842acda5c349b3eee21553388a477a5413e13e09) i [MailLido 5ca251f](https://github.com/Lipskus/MailLido/tree/5ca251f550ae9b233b4c8ea7de346e717b6b1728). Pierwsza kolumna funkcji obejmuje także opcje warunkowe i techniczne, nie certyfikuje pracy z dostawcą. [Starsza aplikacja](../verification/roadmap-closeout.md) i [niezależny prototyp oraz eksperymentalne API](../restart/offline-status.md) nie są jednym systemem. „—” oznacza brak potwierdzonego odpowiednika w badanej warstwie. Nie oznacza braku wszystkich fragmentów kodu. [Wcześniejsza analiza techniczna](../restart/assessment.md) uzupełnia ten wykaz. Porównanie statyczne, nie test serwerów.

## Relacje i organizacja pracy

|Sekaro: co użytkownik mógł zrobić|MailLido: starsza ścieżka|Prototyp next/web lub próby v2|Decyzja|
|---|---|---|---|
|Powitanie, rejestracja pierwszego konta, odtworzenie podczas instalacji, demo|bootstrap właściciela, lista startowa i zbiór demo|22–23, 58 próbki|A1, U7: odtworzenie także bez istniejącego właściciela|
|Pulpit, aktywność kampanii, nawigacja CRM|Dzisiaj z API|01 liczy nieprzeczytane|A2: odpowiedzialność i termin niezależne od odczytu|
|Powiadomienia, licznik, przeczytanie, usunięcie, konfiguracja e-mail|przypomnienia|etykiety w planie|A3: jedna historia i kanały|
|Kontakty i osobne narzędzia, wyszukanie, filtry, zmiana statusu i zainteresowania|lista i operacje zbiorcze|02 formularz bez adresu, przykładowe adresy|C1: jedna lista z pełną obsługą, bez wymyślonych danych|
|Typ kontaktu, kilka adresów, relacje z firmami i notatki|jedna tożsamość adresowa, firma i notatki|03, 41 oraz osobne próby API osób|C2–C4: wiele adresów i firm, historia związana ze sprawą|
|Firmy: lista, karta, edycja, archiwizacja|API firm|30 relacje przykładowe, nowy list wybiera pierwszą osobę|C4: samodzielny moduł, jawny wybór|
|Grupy, członkostwo i usuwanie grupy, tagi z reguł|segmenty i tagi|31 i definicje v2 z kontrolą wersji|C5: rozdziel ręczne listy, reguły i etykiety|
|CSV/XLSX, podgląd, import, eksport, odzyskanie po imporcie|sesje, korekty, arkusze|04, 59, v2 przyjmuje partie zmapowanych wierszy|C6: schemat, wklejanie, wznowienie, kontrolowane cofanie i eksport całego filtra|
|Pola własne, usunięcie definicji lub danych|definicje i wartości|33 ukrycie w interfejsie nie nadaje ochrony serwerowej|C7: sprawdzaj widoczność również w eksporcie|
|Język zbiorczo i z dawnego pola, ograniczenie eksportu z filtrem|preferencje|wybór języka|C3, C6: nieznany język i poprawny eksport|
|Blokady, zwroty, odzyskanie, ręczny zapis odpowiedzi|blokady kontaktu|28 i wspólna lista zatrzymań|C8, K5: oddziel adres, osobę, udział i wynik odbioru|
|Archiwum, historia operacji, ograniczenie kasowania, scalanie z podglądem|historia kontaktu|40, API konfliktów pól|C8–C9: zachowaj ograniczenia, pokaż wszystkie skutki|

## Poczta i kampanie

|Sekaro|Starsze MailLido|Prototyp / próby|Decyzja|
|---|---|---|---|
|Wspólna poczta, odczyt, starsze wiadomości, synchronizacja, nowe zdarzenia|wątki i synchronizacja|11, 25, 26, 37; ograniczone dane przykładowe|P1–P2: wiele wątków osoby, obsługa przez zespół|
|Odpowiedź, wysyłka, utworzenie kontaktu z poczty|korespondencja, szkice, pliki|38, szkice sesyjne; przekazanie może zatrzymać udział|P2–P4: cztery odrębne czynności i trwałe szkice|
|Wspólne archiwum i kosz wątków, powrót po aktywności, bez trwałego kasowania|usunięcie wiadomości, znaczniki|12 przywracanie i lokalne usuwanie|P5: rozdziel wiadomość, wątek i fizyczne usunięcie|
|Sekaro obsługuje pliki zależnie od adaptera|pliki szkiców i załączniki|45 stan kwarantanny|P4: wspólne zasady, uprawnienia i wersje materiałów|
|Lista kampanii, kolejność, duplikat, szczegóły, pauza, archiwum|szkic i przejścia stanów|05 prowadzi w stronę kreatora|K1–K2: centrum obsługi istniejącej kampanii|
|Grupy, import i eksport odbiorców, edycja udziału, weryfikacja i rozpoznawanie dostawcy|przygotowanie odbiorców|06 współdzieli zaznaczenie z kontaktami|K1–K5: cztery rodzaje, oddzielny skład, kontrola kolizji i ochrony klienta|
|Kroki, kolejność, odstępy, tekst pierwszego lub wszystkich, warianty A/B|dane kampanii i podgląd|07 edycja z ograniczoną liczbą kroków|K4: dowolne kroki i warianty ze sprawdzeniem każdej treści|
|Własny tekst dla osoby i kroku, oczekiwanie na komplet lub gotowych|— pełnego przebiegu|— pełnego przebiegu|K4: kolejka tekstów do napisania i porównanie zmian|
|Wielojęzyczność i wariant zastępczy kroku|wybór dla całej serii|kontrola szkicu nie odpowiada zakresowi odbiorców|K4: świadomie jeden język całej serii|
|Zatrzymanie po odpowiedzi, rezygnacja, otwarcia, kliknięcia|zdarzenia i publiczna usługa|wspólny znacznik zatrzymania, przykładowe liczniki|K5: skutki według rodzaju zdarzenia, niewykonane pomiary bez liczb|
|Wiele skrzynek, limity, stopniowe obciążenie, godziny, dni, priorytet|mechanizmy kolejki i prób|08 parametry na przykładowych danych|K6: widoczne współdzielenie limitów i prognoza|
|Kontrola przed startem, podgląd i test|osobne operacje kontroli i testu|09 sprawdza pierwszą treść i dostęp publiczny uproszczonym warunkiem|K7: sprawdzaj wymagane zależności, zatwierdź dokładny skład|
|Globalny kalendarz wysyłek i historia, kontrola i przeliczenie, rozliczenie próby|outbox i review|10, 46 wyniki demonstracyjne|K8–K9: rozliczenie na podstawie dowodu|
|Wersje szablonów, nazwa, podgląd, test i kasowanie|— pełnej biblioteki|39 rewizje sesyjne|K10: trwałe wersje i wycofanie zamiast utraty historii|

## Sprzedaż, operacje i integracje

|Sekaro|Starsze MailLido|Prototyp / próby|Decyzja|
|---|---|---|---|
|Wiele procesów, konfiguracja etapów, tablica, lista, sumy pobranej strony|szanse, zadania|13, 14 przykłady|S1–S2: sumy wszystkich wyników, niezależne sprawy|
|Wygrana, przegrana z powodem, ponowne otwarcie, archiwum, historia|operacje szans|przykładowe wartości na profilu|S2: wartość wyłącznie z wybranej sprawy|
|Zadania, spotkania, następny krok, odraczanie, masowe zakończenie, kalendarz miesięczny|zadania i przypomnienia|32, 60 daty i ICS|S3–S4: delegowanie, alerty, osobne zaproszenia i aktualizacje, opcjonalna zajętość w F8|
|Reguły, warunki, zdarzenia, podgląd, zgody, limity, rewizje, audyt, ponowienia|procesy w tle|— edytora reguł|R1–R2: przywróć samodzielną obsługę obu trybów|
|Raport odbiorców, dni, kroków, skrzynek i pól, raport CRM, źródła|raporty z prób|15 inne dane niż API|R3: mianownik, dowody, jedno główne źródło sprzedaży, rozdzielone waluty|
|Klucze API, webhooki z testowym zdarzeniem, MCP, dodatek n8n|prywatny kontrakt API|— odpowiednika pakietu|R4: własne umowy dostępu, osobna decyzja dla dodatków|
|Opcjonalna klasyfikacja AI, modele, sprawdzenie klucza, weryfikator adresów|— pełnego przebiegu|—|R4: jawne przekazanie danych, domyślnie wyłączone|
|SMTP/IMAP, test przed i po zapisie, archiwum EML, okres retencji|testy protokołów, uprawnienia|16–18 symulują połączenie|U1: wynik powiązany z wersją ustawień|
|Google i Microsoft, autoryzacja, odłączenie, synchronizacja, subskrypcje Graph|[macierz dostawców](../provider-matrix.md)|35–36 ilustracje|U1: osobne odbiory dla obu dostawców|
|Podpisy językowe, HTML i tekst, S/MIME|podpis i obsługa operatora|18 stopki bez instalacji certyfikatu|U2: jawny wybór i kontrola ważności|
|Badania domen, wskazówki, znane IP i symulowane otwarcia|diagnostyka połączenia|— pełnego zestawu|U3: zachowaj testy domen, sztuczne zdarzenia tylko w demo|
|Języki interfejsu PL/EN/DE/RU, motywy, zmiana hasła|PL/EN, sesje i 2FA|część etykiet w czterech językach|A1, A3: pełne tłumaczenia i opcjonalne 2FA|
|Role, zespoły, prawa modułowe bez izolacji zespołów, historia|role i prawa skrzynek|19, 29, 42–44, 47|U4: węższy zakres danych, jawne prawa eksportu|
|Tryb prywatny, parowanie publicznego serwisu, śledzenie, synchronizacja i potwierdzanie|oddzielny serwis i kanał sterowania|20, 24, 51–54 oraz niezależne testy HTML|U5–U6: bez publicznego CRM, spójność po awarii|
|Stan serwera, test mode, kopie lokalne i zdalne, skanowanie, odtwarzanie|instalator, kopie, transfer na zamontowany zasób|21, 48 przykłady|U7: zdalne cele i dowód odtworzenia obu części|
|Skrypt instalacji, aktualizacji i kopia przed zmianą|plan wydania i agent certyfikatów|49–50 scenariusze|U5, U8: kontrolowane wydania i wymiana TLS|

## Granice

Nie kopiujemy kodu forka, starych nazw integracji, lokalnych identyfikatorów, formatu .qbk ani danych Sekaro. Nie odtwarzamy starszych równoległych adresów API, oddzielnego starego listenera rezygnacji, atrap statystyk, automatycznego dopasowania nadawcy do dostawcy kontaktu ani trybu testowego na danych produkcyjnych. Zachowujemy zastosowania, nie zgodność techniczną. Nie zakładamy obsługi POP, szyfrowania treści S/MIME, księgowości, dwukierunkowej synchronizacji kalendarzy ani budowania strony WWW w edytorze listów. To nie są kryteria obecnego projektu.
