# K. Kampanie, kolejka i szablony

[Spis treści](README.md) · [Dalej: sprzedaż i plan](sprzedaz.md)

Kampania to zaplanowana praca z wieloma adresatami. **Krok** to jedna wiadomość w serii. **Udział** przechowuje przebieg dla jednej osoby. **Kolejka** to plan konkretnych wysyłek. Zmiana planu nie zmienia historii.

## K1. Lista i nowy szkic

Wiersz: nazwa, odpowiedzialny, stan, wybrane skrzynki, języki, ilu rozpoczęło / ilu zakwalifikowano, odpowiedzi ludzi, błędy i najbliższa czynność. Filtry po tych polach, dacie i autorze. Aktywne, szkice, wstrzymane, zakończone, archiwalne. Zmień priorytet w kolejce lub przejdź do problemów. Kliknięcie nazwy zawsze otwiera K2.

„Nowa” pyta o nazwę, odpowiedzialnego i cel: marketing lub marketing subskrypcyjny. Indywidualna treść to personalizacja, nie wyjątek od zasad. Zwykła pojedyncza wiadomość prowadzi do P3. Zapisz szkic i zacznij od ludzi lub treści. Pozycje do uzupełnienia widoczne na karcie. Duplikuj kopiuje treść i ustawienia, proponuje ponowny wybór skrzynek i opcjonalne źródła odbiorców. Nie kopiuje akceptacji, wysłanych listów ani wyników. Domyślnie brak adresatów.

## K2. Karta kampanii

Stały nagłówek: nazwa, stan i powód, opiekun, wersja, następna wysyłka, przyciski właściwe dla stanu. Pod spodem zakładki:

- **Przegląd**: ile osób czeka, ile otrzymało przynajmniej jedną wysyłkę przyjętą przez serwer, ile odpowiedziało, ile zakończyło serię i co wymaga uwagi. Kliknij liczbę, by zobaczyć dane składowe. Obok najbliższe wysyłki, ostatnie odpowiedzi i obciążenie skrzynek.
- **Odbiorcy** K3 i **Przygotowanie** (treść i kroki K4, zasady K5, nadawcy i czas K6, kontrola K7) pozostają dostępne również po starcie.
- **Realizacja**: kolejka i wysłane K8 z filtrem kampanii. **Odpowiedzi** to P1 z filtrem tej kampanii, a nie druga kopia poczty. Po odpowiedzi wróć do tej samej listy. **Wyniki** to R3 z podziałem na kroki i warianty. **Historia** pokazuje zmiany wersji, zgody na start, pauzy i błędy z osobą i czasem.

Kampania może działać, gdy kolejna wersja jest szkicem. Pokaż obok siebie „Działa wersja 2 · 200 odbiorców” i „Szkic zmian · +20”. Przy każdym udziale pokaż osobno wersję, partię, ostatni wynik i następny krok lub przyczynę zatrzymania.

Pauza wstrzymuje nowe próby, rozpoczęte trzeba rozliczyć. Nowa partia nie wymaga pauzy dotychczasowej. Zmiana przyszłości trwających udziałów wymaga pauzy. Pokaż różnice i wpływ na trwające udziały; domyślnie zachowują starą wersję. Przeniesienie wymaga podglądu pozostałych kroków i ponownej kontroli, nigdy powtórki wysłanych. „Zakończ” anuluje oczekujące kroki po potwierdzeniu. Archiwizacja zatrzymuje pracę, przywrócenie nie uruchamia. Usuwamy tylko nieużywany szkic.

## K3. Odbiorcy

Źródła obok tabeli: wybrane osoby, grupa, segment, plik przez C6 albo ręcznie dodany adres. Każde źródło ma licznik. Z listy kontaktów wybierasz istniejący szkic albo nowy; system dopisuje kopię wyboru. Nie pobiera późniejszych zaznaczeń z CRM. „Odśwież skład” pokazuje dodanych, usuniętych i zmienionych przed zastosowaniem.

W tabeli: osoba, firma, wybrany adres, źródła, język, skrzynka, status sprawdzenia, krok i powód pominięcia. Jeden domyślny adres na osobę. Ten sam adres z kilku źródeł liczy się raz. Wspólny adres różnych osób → rozstrzygnij nazwę i treść. Pokaż także udział w innych kampaniach. Możesz wykluczyć ręcznie, sprawdzić adresy, odszukać dostawcę, poprawić dane, dodać wyjątek treści, zatrzymać lub zakończyć udział, wyeksportować wynik z przyczynami.

Pokaż drogę od pliku do udziału. C6: 220 wierszy − 8 powtórek − 3 błędne adresy = 209 różnych kandydatów (pokaż oddzielnie utworzone i istniejące rekordy). K3: 209 − 4 ręcznie wyłączonych − 5 zablokowanych = 200 gotowych. Łącząc kolejne źródła, sprawdź ponownie unikalność adresów, ale nie odejmuj ponownie odrzuconych wierszy. Każdy odpada raz, przy pierwszym powodzie; pokaż też pozostałe przyczyny, w tym archiwum, brak treści lub nadawcy. Wyłączenie nie usuwa osoby. Pokaż inne aktywne kontakty z tą firmą bez blokowania domeny.

## K4. Treść i kroki

Po lewej uporządkowana seria, pośrodku temat i treść, obok podgląd dla wybranego rzeczywistego odbiorcy. Dodaj kolejny krok, wybierz nową wiadomość lub odpowiedź w wątku, ustaw opóźnienie **od faktycznego wysłania poprzedniej**, dni robocze lub kalendarzowe. Przesuń, skopiuj, wyłącz albo usuń krok szkicu. Obok każdego widać, ile brakuje tłumaczeń i wyjątków.

- **Treść**: wpisz tekst lub wstaw wersję szablonu. Tryb tekstowy pierwszego kroku lub wszystkich; w formatowanym link, wyróżnienie, listy, bezpieczny podgląd HTML i wersji tekstowej. Dodaj plik według P4. Wstaw pole kontaktu, firmy lub nadawcy. Dla pustej wartości ustaw tekst zastępczy albo wymagaj uzupełnienia. Pokaż gotowe zdanie zamiast niepodstawionego znacznika.
- **Języki**: jeden język dla wszystkich lub język osoby. Pokaż liczby odbiorców dla każdego języka. Sprawdź wszystkie włączone kroki i warianty potrzebne tym osobom. Brak wersji → uzupełnij, jawnie pomiń osobę albo zatwierdź kompletną wersję zastępczą dla całej serii. Nie mieszaj języków w połowie. Pokaż też stopkę i tekst rezygnacji. Kampania tylko PL nie wymaga DE.
- **Warianty A/B**: dodaj alternatywny temat lub treść, określ proporcje sumujące się do 100%. Przypisanie odbiorcy dla kroku pozostaje stałe po ponowieniu. Podgląd pokazuje wybrany wariant. Wyłączony wariant nie blokuje startu.
- **Treść indywidualna**: wybierz osobę i krok, zmień temat lub tekst tylko tutaj. Wróć do wspólnej wersji albo porównaj ją po zmianach. Widok „Do napisania” przechodzi po kolei po adresatach. Wybierz „Czekaj na komplet” albo „Tylko gotowe”. W drugim wariancie późniejsze uzupełnienia wymagają osobnego zatwierdzenia partii.

## K5. Zasady kontaktu i odpowiedzi

|Rodzaj|Co zobaczy odbiorca|Zależność od usługi publicznej|
|---|---|---|
|Korespondencja niemarketingowa P3|Opcjonalna stopka, bez rezygnacji i śledzenia|Nie wymaga usługi publicznej. Obowiązuje zakaz całej wysyłki, jeśli nałożony|
|Marketing z P3, kampania lub seria|Zatwierdzona tożsamość i stopka w języku listu, obowiązkowa rezygnacja także w tekście zwykłym|Wymagaj aktualnej kontroli ograniczeń oraz dostępnej rezygnacji|
|Marketing subskrypcyjny|Jak wyżej|Dodatkowo potwierdź aktywny zapis w tym zakresie (C8)|

Format tekstowy nie zmienia celu. Pomiar otwarć i kliknięć osobno, domyślnie wyłączone; czysty tekst bez piksela. Przy wyłączonym pomiarze nie przerabiaj linków. Nie wolno zmieniać typu po to, by zignorować blokadę. Jeśli instancja nigdy nie używała publicznych funkcji, prywatna wysyłka może działać samodzielnie.

Odpowiedź człowieka powiązana z konkretną wysyłką zatrzymuje następne kroki tego udziału. Sprawdź identyfikatory wiadomości i kontekst wysyłki. Sam temat lub inny adres nie rozstrzyga dopasowania. Wiadomość niejednoznaczna → „Do powiązania” w P1; wstrzymaj potencjalnie powiązane kroki do decyzji, bez globalnego wykluczenia. Urlop → odłóż do kontroli, zaproponuj datę. Automat nie liczy się jako człowiek. Twardy zwrot blokuje błędny adres, tymczasowy podlega limitowi prób. Rezygnacja blokuje dalsze kampanie w określonym zakresie, także przy ponownym imporcie. Przekazanie wiadomości koledze nigdy nie udaje odpowiedzi klienta.

## K6. Nadawcy i czas

Zaznacz konkretne skrzynki. Przy każdej widać adres, nazwę nadawcy, adres odpowiedzi, stopkę, stan wysyłki i odbioru, wolny limit oraz inne kampanie korzystające z konta. Wybierz kolejność lub równomierny podział. Jedna osoba pozostaje przy tej samej skrzynce w danej serii. Awaria nie powoduje cichej zmiany nadawcy.

**Odbiór odpowiedzi.** Wskaż monitorowane konto Reply-To (może być inne niż nadawca). Pokaż ostatni pełny odbiór i ważność do dwóch okresów synchronizacji od niego. Brak monitorowania lub nieaktualny odbiór blokuje start zależnej serii i kolejne zależne próby. Pokaż liczbę zatrzymanych i „Sprawdź odbiór”. Najpierw pobierz zaległości i rozlicz dopasowania, potem przelicz plan. Udany test hasła nie usuwa zaległości.

**Limity.** W U1, K6 i K8 pokazuj wykorzystane i zarezerwowane miejsca, plan oraz pozostałe miejsca na odpowiedzi. Licz odbiorców, także ręcznych i testowych, wspólnie na skrzynce. Kampania zużywa dodatkowo własny limit. Rezerwuj oba razem, nie licz rezerwacji ponownie po przyjęciu. Przy 50 miejscach i 20 wykorzystanych przez A pozostaje 30 na koncie, z czego B z własnym limitem 10 wykorzysta najwyżej 10. Reset doby o 00:00 UTC pokaż również lokalnie, niezależnie od okna wysyłki.

Ustaw strefę, datę startu i końca, dni tygodnia, godziny, wyłączone daty, limit kampanii, odstępy. Limity godzinowe i dzienne skrzynki, łagodne zwiększanie obciążenia i dodatkowe opóźnienie obowiązują łącznie dla jej kampanii. Pokaż prognozę pierwszych terminów, ostatniej wysyłki i zmianę czasu. Niewykonalny termin → podaj ile zabraknie miejsc i zaproponuj zmianę okna. Nie ściskaj zaległości po awarii.

## K7. Kontrola, test i start

1. Lista problemów z odnośnikami: adresy, ograniczenia, języki, każdy krok i wariant, pliki, uprawnienia, skrzynki, harmonogram, niezbędne usługi publiczne. Rozdziel błędy blokujące od ostrzeżeń i od niewykonanych badań domeny.
2. Przejrzyj gotowy list dla osoby z końcowej listy: Od, Do, odpowiedzi, temat, treść, język, źródło stopki, wariant, pliki, pomiary, planowany czas. Filtr „Pokaż wyjątki”. Test idzie na jawnie wybrany adres testowy, bez aktywnej rezygnacji klienta i bez wpływu na wyniki. Uwzględnij wybraną skrzynkę i język zastępczy. W K7, K10 i U1 domyślnie używaj fikcyjnych danych bez plików klienta. Prawdziwe dane i pliki wymagają uprawnienia, dozwolonego adresu testowego i potwierdzenia podglądu.
3. Zatwierdź wersję oraz skład. Pokaż osobno liczbę udziałów i maksymalną liczbę listów. Zmiana treści, odbiorców, istotnych danych personalizacji, nadawcy lub planu wymaga ponownej kontroli. „Uruchom” jest osobnym poleceniem. Dwuklik nie tworzy drugiej kolejki. Zatwierdzenie zamraża skład i treść, lecz nie dopuszcza prób. Operator wybiera „Uruchom teraz” lub „Zaplanuj start” z datą i strefą. Zaplanowany start można anulować przed wykonaniem. Osobno pokaż pierwszy możliwy termin listu. Nowa partia wymaga własnego zatwierdzenia i startu.
4. Przed każdą próbą sprawdź ponownie blokady, odpowiedzi, uprawnienia, wersję, termin i stan zależności. Nowe ryzyko zatrzymuje wysyłkę, nigdy nie dodaje odbiorców. Sprawdź również aktualność podpisu i odbioru przy starcie i wznowieniu. Przesunięcie w dozwolonym oknie nie zmienia wersji. Po końcu planu pokaż niewysłane i powód. Zmiana numeracji nie powtarza wykonanego kroku.

## K8. Kolejka wszystkich kampanii

Tabela lub kalendarz dnia, tygodnia i miesiąca. Filtr kampanii, nadawcy, odbiorcy, daty i wyniku. Zakładki Plan, W toku, Wysłane, Pominięte, Problemy. Wiersz: kiedy, kto, do kogo, kampania, krok, próba, powód odroczenia. Rozwiń, aby porównać plan z faktycznie wysłaną kopią. Osobno zdarzenia i ich pochodzenie. Sprawdź spójność, przelicz przyszłe terminy z podglądem różnic, zatrzymaj kampanię, skrzynkę lub wszystkie wysyłki zgodnie z uprawnieniami. Wznowienie jednego poziomu nie znosi pozostałych pauz.

## K9. Nie wiadomo, czy wysłano

Gdy serwer przyjął połączenie, ale odpowiedź zaginęła, nie wysyłaj ponownie w ciemno. Pokaż godzinę, skrzynkę, identyfikator wiadomości, historię próby i sposób sprawdzenia u dostawcy. Uprawniona osoba zapisuje dowód i wybiera „Potwierdzono wysłanie”, „Potwierdzono brak wysyłki — ponów po kontroli” lub „Nadal nie wiem”. Ostatni wybór utrzymuje blokadę. Sam restart, archiwizacja i przeliczenie kolejki niczego tu nie rozstrzygają. Tak samo po awarii procesu w trakcie przekazywania. Brak śladu u dostawcy nie potwierdza braku wysyłki. Można zakończyć jako nierozstrzygnięte bez ponowienia i bez zaliczenia do przyjętych. Uprawnienia: U4.

## K10. Szablony

Lista z folderami prywatnymi i zespołowymi, językiem, autorem, wersją i ostatnim użyciem. Utwórz, skopiuj, wyszukaj, przenieś lub wycofaj. W edytorze K4 zapisz nazwę, temat, treść, zmienne, wersje językowe i przykład. Testuj bez kampanii. Porównaj rewizje, przywróć starą jako nową wersję. Wstawienie do poczty lub kampanii tworzy kopię treści. Zmiana oryginału nie zmienia wysłanych ani zaakceptowanych listów. Pobranie nowszej wersji pokazuje różnice i wymaga decyzji o lokalnych poprawkach.
