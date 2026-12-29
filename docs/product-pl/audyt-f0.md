# MailLido po Sekaro — ponowny odbiór F0 przed makietami

> Zapis historyczny. Rozstrzygnięcia z 29.12.2026 wprowadzono w [F0.1](README.md) i [40 scenariuszach](scenariusze.md). Poniższe propozycje opisują punkt wyjścia.

29.12.2026 · [Spis projektu](README.md) · [Roadmapa](../roadmap.md) · [Próby 01–28](scenariusze.md)

**Decyzja audytu: F0 wymaga korekty.** Zachować kierunek produktu, podział prywatny/publiczny i gęste widoki. Wstrzymać komplet makiet do uzgodnienia poniższych ośmiu reguł. To wnioski do decyzji właściciela, nie zmiana ustaleń ani polecenie przebudowy aplikacji.

Cel dla małego zespołu: z jednego miejsca obsłużyć korespondencję i doprowadzić relację do następnego kroku, także bez kampanii. Wysyłka seryjna ma ułatwiać pozyskanie rozmów. Najważniejsza próba: **kto ma teraz zadziałać, co dokładnie wyjdzie z konta i co zatrzyma automat?** Odpowiedź powinna być taka sama w poczcie, CRM, planie i kolejce.

## Co sprawdzono

Stan [MailLido d679675](https://github.com/Lipskus/MailLido/tree/d679675885a7dc852b1110c2e8821b3f3f17f7a9) i [Sekaro 842acda](https://github.com/Lipskus/Sekaro/tree/842acda5c349b3eee21553388a477a5413e13e09). Przegląd A0–U8, 28 scenariuszy, [42 pozycji bilansu](porownanie.md) i [indeksu obu projektów](indeks.md). Porównanie z zasadami produktu oraz wybranymi ścieżkami kodu i testami. Starsza aplikacja, testowy katalog v2 i demonstrator next/web są trzema różnymi źródłami informacji. Wskazane dalej nazwy plików z numerami linii prowadzą do zamrożonych rewizji.

**Dowód:** zgodność lub sprzeczność zapisów, odczyt kodu i istniejących asercji. **Brak dowodu:** tej wersji F0 nie wdrożono; nie przeprowadzono badania z użytkownikami, prób wysyłki, odtwarzania ani ręcznego odbioru w przeglądarce. Oba przebiegi GitHub Actions dla d679675 zakończyły się powodzeniem; nie rozstrzygają jakości przyszłego produktu. Poniższe próby to plany, nie wyniki. Nie jest to ocena prawna.

## Osiem rozstrzygnięć, które zmieniają ekrany

### 1. Co właściwie zlecam: zapis, rozmowę czy kampanię?

**Sprzeczność.** [K1 i K5](kampanie.md) pozwalają wybierać „serię indywidualną” z opcjonalną rezygnacją. W [MailLido · docs/messaging-policy.md:9–19](https://github.com/Lipskus/MailLido/blob/d679675885a7dc852b1110c2e8821b3f3f17f7a9/docs/messaging-policy.md#L9-L19) oraz [MailLido · docs/restart/architecture.md:81](https://github.com/Lipskus/MailLido/blob/d679675885a7dc852b1110c2e8821b3f3f17f7a9/docs/restart/architecture.md#L81) sekwencje należą do kampanii. [P3](poczta.md) nie opisuje przełączenia celu ani zapisu historycznego. U2 mówi o opcjonalnej stopce bez rozróżnienia jej od informacji wymaganych przez dany typ wysyłki. [MailLido · backend/conversations/sending.py:65–108](https://github.com/Lipskus/MailLido/blob/d679675885a7dc852b1110c2e8821b3f3f17f7a9/backend/conversations/sending.py#L65-L108) korzysta z kontaktów i technicznego obiektu kampanii także przy zwykłym liście. To nie jest powód, by użytkownik musiał zakładać kampanię.

|Zamiar|Polecenie i miejsce|Po czym rozpoznać wynik|
|---|---|---|
|List wyszedł z Thunderbirda, chcę go tylko odnotować|„Dodaj do historii” przy osobie, firmie lub wątku. Wskaż datę, kierunek, uczestników, źródło i treść lub istniejący list. Sprawdź duplikat.|Wpis „zarejestrowano ręcznie”, bez wysyłki, kolejki, dopisanej stopki, metryki SMTP czy automatycznego zatrzymania sekwencji. Późniejszy import można powiązać.|
|Wrócę do pisania|„Zapisz szkic”|Prywatny szkic autora, zero prób wysyłki; można jeszcze zmieniać adresatów.|
|Odpowiadam na pytanie lub piszę indywidualny list niemarketingowy|„Odpowiedz” albo „Napisz” → Korespondencja. Pokaż kontekst poprzedniej kampanii.|Bez śledzenia i automatycznej rezygnacji. Zwykła stopka opcjonalna. Nie wymaga aktywnej kampanii ani tworzenia widocznej karty klienta.|
|Wysyłam ofertę marketingową do jednej osoby lub prowadzę serię|W tym samym edytorze wybierz cel marketingowy; dla serii użyj K3–K7. Dla jednego listu skrócona kontrola, bez przechodzenia całego kreatora.|Te same ograniczenia odbiorcy i kontrola rezygnacji dla każdego wejścia. Tekst zwykły nie zmienia celu. Pomiar domyślnie wyłączony.|

**Propozycja:** zachować dwa cele z dotychczasowej polityki. „Indywidualna treść” jest funkcją personalizacji. Jeśli potrzebna jest osobna seria operacyjna, zdefiniować konkretne zdarzenie, odbiorcę, zasady zatrzymania i uprawnienia przed dodaniem trzeciego trybu. Nie wybierać wyjątku na podstawie słowa „cold”. Przy subskrypcji brakuje też źródła zapisu, zakresu, daty i historii wycofania; sam brak blokady nie oznacza aktywnej subskrypcji.

### 2. Kto jest adresatem i co znaczy „już nie pisać”?

**Luka.** [C1–C4 i C8–C9](crm.md) dopuszczają firmę, osobę, skrzynkę ogólną i osobę bez adresu. K3 deduplikuje adresy, R3 mówi o ludziach. Adres biuro@ może reprezentować kilka osób. Nie można wybierać pierwszego pracownika ani udawać, że to jeden człowiek.

**Propozycja:** w wierszu odbiorcy przechowywać wybraną osobę (jeśli znana), firmę/rolę dla tej sprawy, konkretny adres i język. Skrzynka ogólna ma jeden wpis kontaktowy powiązany z firmą. Przy nieznanej tożsamości z importu dopuszczać „nierozpoznany”, jak w [Sekaro · docs/CRM.md:8–12](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/docs/CRM.md#L8-L12). Nie przypisywać płci, imienia i firmy z samej domeny. Przy dwóch firmach Marty pokaż „Marta / Port / służbowy”; treść, stopka i historia korzystają z tego wyboru, nie z nowego głównego pracodawcy. Blokada adresu, blokada osoby i zatrzymanie jednego udziału mają osobne źródła i zakresy. Pokaż wszystkie aktywne przyczyny i skutki przed odblokowaniem.

**Regresja do wykluczenia:** w [Sekaro · tests/test_crm_core.py:81–90](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/tests/test_crm_core.py#L81-L90) późna rezygnacja przez dawny adres obejmuje też pozostałe adresy scalonej osoby. [MailLido · backend/tests/test_directory_v2.py:43–71](https://github.com/Lipskus/MailLido/blob/d679675885a7dc852b1110c2e8821b3f3f17f7a9/backend/tests/test_directory_v2.py#L43-L71) potwierdza zachowanie ograniczenia powiązanego adresu, ale nie tę samą próbę późniejszą. Zachować ochronę osoby dla jednoznacznych powiązań; wspólny adres blokować jako adres, a nie automatycznie każdą prywatną skrzynkę firmy. Przy niejednoznaczności wstrzymać zależne wysyłki do decyzji. Po wpisaniu adresu ręcznie obowiązuje ta sama kontrola. Pokaż też inne aktywne kontakty z tą firmą przed startem, bez automatycznego blokowania całej domeny.

### 3. Kiedy powstaje sprawa i kto jest za nią odpowiedzialny?

**Luka.** P1 miesza foldery, przydział i status. A2 mówi „Moje”, propozycja pod scenariuszami „Dzisiaj dla zespołu”. Wspólna skrzynka może mieć pięć nieprzydzielonych spraw przy zerze własnych. „Na dziś nic więcej” byłoby mylące. [S3](sprzedaz.md) dopuszcza zadania bez daty mimo odmiennej definicji na początku rozdziału.

**Propozycja:** jedna sprawa obsługi na wątek, bez osobnego modułu zgłoszeń. Wątek może mieć wiele zadań i odnośników do szans. Nie twórz drugiej rozmowy po zmianie przypisania.

|Co|Czyje|Co zmienia stan|
|---|---|---|
|Przeczytane, gwiazdka|Jednego użytkownika|Odczyt lub osobista akcja. Nie zmienia zobowiązania.|
|Folder|Zespołu mającego skrzynkę|Archiwum i kosz lokalne. Nowa wiadomość przywraca wątek; starsza synchronizacja nie.|
|Prowadzący|Wątku|Przejęcie lub przekazanie z kontrolą wersji. Niezależny od właściciela firmy, oferty i zadania.|
|Status obsługi|Wątku|Do odpowiedzi → czekamy na klienta / zamknięta. Odłożenie do daty nie kasuje terminu. Nowa ludzka wiadomość ponownie otwiera.|
|Następny krok|Zadania, spotkania albo terminu kontroli odpowiedzi|Najbliższe otwarte działanie, link do źródła. Nie duplikować terminu rozmowy, jeśli użytkownik podpiął istniejące zadanie.|

W „Dzisiaj” pokaż własne zobowiązania i zawsze widoczną liczbę nieprzypisanych z dostępnych skrzynek. Nie mieszaj wierszy całego zespołu bez wyboru. Po upływie „Czekam do wtorku” pokaż „Sprawdź brak odpowiedzi”, bez wysyłki. Gdy wiadomość przyjdzie wcześniej, zdejmij wyłącznie powiązane oczekiwanie. Osobny telefon w piątek zostaje. „Później” i „Odłożone” ujednolicić. W starszym [MailLido · backend/conversations/models.py:10–19](https://github.com/Lipskus/MailLido/blob/d679675885a7dc852b1110c2e8821b3f3f17f7a9/backend/conversations/models.py#L10-L19) odczyt jest wspólnym polem wątku; [Sekaro · app/conversation_state.py:21–31](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/app/conversation_state.py#L21-L31) rozwiązuje powrót folderu, a nie obsługę sprawy.

### 4. Czy wiemy o odpowiedzi, zanim wyjdzie przypomnienie?

**Luka.** U1 sprawdza odbiór przy uruchomieniu, K5 oczekuje zatrzymania po odpowiedzi. Co jeśli od wczoraj SMTP działa, IMAP stoi albo odpowiedź trafiła na inny Reply-To? Starsze [MailLido · backend/conversations/sync.py:37–57](https://github.com/Lipskus/MailLido/blob/d679675885a7dc852b1110c2e8821b3f3f17f7a9/backend/conversations/sync.py#L37-L57) pobiera INBOX; [MailLido · backend/conversations/services.py:105–130](https://github.com/Lipskus/MailLido/blob/d679675885a7dc852b1110c2e8821b3f3f17f7a9/backend/conversations/services.py#L105-L130) szuka odniesień w tej samej skrzynce i dopasowuje nadawcę. To nie potwierdza obsługi zmiany adresu. W [Sekaro · app/analytics_metrics.py:29–47](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/app/analytics_metrics.py#L29-L47) przypisanie raportowe według ostatniej wysyłki jest przybliżeniem, nie dowodem z konkretnego wątku.

**Propozycja:** w K6 pokazać skąd wychodzi list, dokąd przychodzi odpowiedź, ostatni udany odbiór oraz do kiedy wynik jest aktualny. Brak monitorowanego adresu odpowiedzi blokuje start serii zależnej od odpowiedzi. Po utracie aktualności wstrzymaj zależne następne kroki, pokaż liczbę i „Sprawdź odbiór”. Po powrocie najpierw pobierz zaległe wiadomości, rozlicz dopasowania, potem przelicz plan. Nie wystarczy ponowny test hasła.

Pewna odpowiedź zatrzymuje właściwy udział; odmienny nadawca lub kilka możliwych kampanii trafia do filtra „Do powiązania” w Poczcie. Pokaż możliwe wysyłki, pozwól wskazać jedną lub „Nie dotyczy”. Nie wiąż po samym temacie. Urlop, zwrot i rezygnacja nie są tym samym. [MailLido · backend/tests/test_campaign_delivery.py:228–263](https://github.com/Lipskus/MailLido/blob/d679675885a7dc852b1110c2e8821b3f3f17f7a9/backend/tests/test_campaign_delivery.py#L228-L263) pozostawia automat w kolejce; K5 proponuje odroczenie urlopu. Uzgodnić odrębną kategorię „nieobecność” i ręczny termin powrotu. Odpowiedź w Thunderbirdzie to osobny problem: lokalne foldery nie wykluczają odczytu Wysłanych. Bez takiego odczytu zaznaczyć zakres synchronizacji i udostępnić „Obsłużono poza MailLido”.

### 5. Co dokładnie zatwierdzamy i kiedy może ruszyć wysyłka?

**Luka.** K1 nie wymienia zatwierdzonej wersji wśród stanów listy. K7 rozdziela zatwierdzenie i uruchomienie, a [MailLido · docs/restart/architecture.md:83–86](https://github.com/Lipskus/MailLido/blob/d679675885a7dc852b1110c2e8821b3f3f17f7a9/docs/restart/architecture.md#L83-L86) tworzy pracę już po zatwierdzeniu. To da się pogodzić, ale musi być jasne, co jeszcze nie może wyjść. Dodatkowo K2 pozwala zachować dawną wersję dla trwających udziałów, podczas gdy K7 wymaga sprawdzenia po zmianach. F0 nie określa, co stanie się po dodaniu 20 odbiorców do bieżących 200.

**Propozycja:** oddzielić stan kampanii, wersji i konkretnego udziału. Na karcie widoczne jednocześnie „Działa wersja 2 · 200 odbiorców” i „Szkic zmian · +20”. Przy pierwszym uruchomieniu:

1. Szkic → kontrola → zatwierdzona wersja. Można przygotować dane, ale bez prawa do wysyłki.
2. Uprawniony operator wybiera „Uruchom teraz” lub „Zaplanuj start” z datą i strefą. Start zaplanowany musi mieć osobną akcję anulowania. Odróżnić go od pierwszego wolnego terminu wysyłki.
3. Po starcie dodanie osób tworzy osobną partię do sprawdzenia. Wybór: nowa partia lub jawna zmiana przyszłych kroków wskazanych uczestników. Operacja na przyszłych krokach wymaga pauzy, podglądu różnic i zatwierdzenia. Stary krok nie może się powtórzyć po zmianie numeracji.
4. Filtr, etykieta ani pojawienie się nowych osób w segmencie nie zmieniają zatwierdzonego składu. Zmiana adresu, tożsamości nadawcy, podpisu lub blokady zatrzymuje dotknięte pozycje, nie podmienia treści. Opóźnienie w dozwolonym oknie nie jest zmianą samej polityki. Po dacie końcowej pokaż niewysłane i powód.
5. Prezentuj osobno „przygotowane”, „oczekujące”, „w trakcie”, „zatrzymane z powodem” i „zakończone”. Wynik próby nie jest stanem całej kampanii. W [MailLido · backend/campaigns/views.py:166–191](https://github.com/Lipskus/MailLido/blob/d679675885a7dc852b1110c2e8821b3f3f17f7a9/backend/campaigns/views.py#L166-L191) istnieje rozdział prepare/start; nie tracić go.

### 6. Co stanie się po cofnięciu prawa, przerwaniu wysyłki lub zmianie pracownika?

**Luka.** U4 rozdziela autora i zatwierdzającego, ale nie wskazuje czyje uprawnienia obowiązują jutro. [MailLido · backend/campaigns/services.py:240–245](https://github.com/Lipskus/MailLido/blob/d679675885a7dc852b1110c2e8821b3f3f17f7a9/backend/campaigns/services.py#L240-L245) sprawdza twórcę. [MailLido · backend/campaigns/operations.py:145–163](https://github.com/Lipskus/MailLido/blob/d679675885a7dc852b1110c2e8821b3f3f17f7a9/backend/campaigns/operations.py#L145-L163) wymaga administratora z prawem wysyłki i zapisuje notatkę o nieznanym wyniku; to nie trzy rozstrzygnięcia z K9. Przy technicznym administratorze bez poczty może zabraknąć osoby zdolnej rozliczyć próbę.

**Propozycja uprawnień przed makietami:**

|Zlecenie|Kto decyduje|Po utracie prawa i powrocie|
|---|---|---|
|Szkic i zaplanowany list osobisty|Autor z prawem do wysyłki ze wskazanego konta|Prywatny szkic nie przechodzi automatycznie na następcę. Zlecenie przed wysyłką wstrzymane, stary link odmawia dostępu.|
|Zatwierdzona seria zespołu|Osobno autor, zatwierdzający oraz operator uruchamiający wysyłkę w zakresie przyznanych skrzynek. Jedna osoba może łączyć role.|Przed próbą sprawdź aktualną delegację operatora i ważność zatwierdzenia. Utrata wymaganych praw zatrzymuje właściwą część. Przekazanie nowemu operatorowi wymaga świadomej decyzji, bez ponowienia przyjętych. Sama zmiana autora tekstu nie wyłącza zatwierdzonej serii.|
|Niepewna próba|Jawne prawo rozliczenia i dostęp do skrzynki; osobno prawo ponownej wysyłki|Pokaż ostatnie sprawdzenie, nadawcę, identyfikator i historię dowodów. Brak dowodu u dostawcy nie jest dowodem niewysłania. Jeśli rozstrzygnięcie niemożliwe: zakończ bez ponawiania jako nierozstrzygnięte, bez zawyżania wyniku.|
|Zadanie z wiadomości|Prowadzący przekazuje zadanie wskazanemu współpracownikowi|Uprawnienia do CRM, skrzynki i załącznika sprawdzane oddzielnie. Pokaż przed zapisem czego adresat nie zobaczy. Zleć z osobnym dozwolonym opisem albo wybierz innego pracownika.|
|Eksport w tle|Osoba z prawem do pól i rekordów|Kontrola przy zleceniu, wykonaniu i pobraniu. Jeśli zakres zmalał, zablokuj starą kopię i przygotuj nową po potwierdzeniu. Nie obiecuj wycofania już pobranego pliku.|

Dwie osoby mogą równocześnie zapisać osobne szkice, ale wyślij tylko pierwszą odpowiedź na ten sam stan wątku. Drugiej osobie pokaż także **oczekującą lub niepewną** wysyłkę, nie tylko już wysłaną. Przy spóźnionej odpowiedzi klienta nie zamykaj automatycznie nowszej sprawy. Po odświeżeniu odczytaj wynik istniejącego zlecenia. Ponowienie dopiero po odrębnej decyzji i aktualnych kontrolach. Zwykła poczta otwiera tę samą procedurę K9 bez wymagania dostępu do modułu Kampanie.

### 7. Jak liczymy efekt i jak wyjaśnimy użytkownikowi wynik?

**Błąd scenariusza 01.** [Opis wejścia i wyniku](scenariusze.md) podaje 200 gotowych i pięć odpowiedzi po pierwszych wysyłkach. Nie zapewnia 200 udziałów z przyjętą wiadomością, czego wymaga R3. Starszy [MailLido · backend/sales/reports.py:109–116](https://github.com/Lipskus/MailLido/blob/d679675885a7dc852b1110c2e8821b3f3f17f7a9/backend/sales/reports.py#L109-L116) używa prób, a [Sekaro · docs/ANALYTICS.md:5–15](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/docs/ANALYTICS.md#L5-L15) opiera wynik na parach kontakt–kampania. Nie wolno podpisywać obu wskaźników po prostu „Odpowiedzi %”.

|Przykład kontrolny|Wynik w interfejsie|
|---|---|
|220 pozycji źródłowych → 200 gotowych, 0 przyjętych|Postęp 0/200, wskaźnik odpowiedzi „brak podstaw”, nie 0%.|
|Przyjęte dla 80 udziałów, 5 odpowiedzi od 5 różnych uczestników|Postęp 80/200. Odpowiedziało 5/80 = 6,25%.|
|Przyjęte dla 200 udziałów, 350 listów, 7 ludzkich wiadomości od 5 uczestników, 3 automaty|Odpowiedziało 5/200 = 2,5%. Odrębnie 350 listów i 7 wiadomości. Kolejny krok nie dodaje udziału.|
|Pytanie w grudniu, odpowiedź w styczniu|„Wiadomości otrzymane w styczniu” pokazują odpowiedź. Zamknięty raport grudniowy „do 31.12” pozostaje bez niej; ewentualny wynik do dziś wyraźnie oznaczony.|

Pokaż odrębne liczniki wierszy pliku, zapisanych rekordów, kandydatów oraz udziałów. W K3 osiem duplikatów mogło zostać odrzuconych już w C6. Nie odliczaj ich drugi raz. Odróżnij odpowiedź e-mail, telefon i zainteresowanie. Jednego wspólnego adresu nie przedstawiaj jako kilku znanych osób. Ustal, czy raport dotyczy całej kampanii czy wybranych dostępnych skrzynek; w drugim przypadku tak go podpisz. Kliknięcie licznika musi odtworzyć ten sam zbiór, zakres dat i poziom dostępu.

### 8. Co jest pierwszym produktem, a co dopiero rozszerzeniem?

**Sprzeczność zakresu.** Scenariusz 02 wymaga zamknięcia szansy, której nikt nie założył. Jednocześnie podstawowa obietnica mówi, że sprzedaż jest opcjonalna. [Roadmapa](../roadmap.md) wymaga poczty już w F4, choć obsługa niepewnej wysyłki jest przypisana do K9 w F5. Próba 28 pojawia się w F6 przed wdrożeniem części dostawców w F8. Zakres kontroli odtwarzania z F3 i pełnej próby F7 też wymaga odróżnienia.

**Propozycja:** w F1 najpierw sprawdzić zwykłą pocztę oraz obsługę odpowiedzi z kampanii i kolejny krok. Nie uzależniać pierwszej decyzji o układzie od projektowania konfiguracji MCP, zapytań DNS, wszystkich dostawców czy zaawansowanych raportów. W F2 wystarczą ich oznaczone przypadki przykładowe. Przed pierwszą prawdziwą wysyłką w F4 potrzebne są stany K9, limity, uprawnienia i kontrola blokad także dla listów indywidualnych. W F3 test izolacji i wykrycia rozbieżności, F7 pełna próba odtworzenia na hostach. W F6 test umowy z atrapą, F8 test każdego faktycznie oferowanego dostawcy. Nie przesuwać ochrony danych na koniec. To propozycja kolejności, nie skreślenie funkcji Sekaro.

## Co jeszcze uzupełnić, bez dodawania modułów

|Miejsce|Brakujący szczegół i najprostsza poprawka|Kiedy|
|---|---|---|
|A0, A2, A3|Wyszukiwanie po numerze sprawy wymaga określenia, czy chodzi o rozmowę czy szansę. Wynik pokazuje typ i docelowy rekord. Zadania w tle dostępne z dzwonka także po skasowaniu powiadomienia, z postępem, autorem i wznowieniem.|F1|
|A1, U4|Pusta instalacja bez poczty technicznej: zaproszenie przez jednorazowy link skopiowany przez administratora. Nie pokazuj „wysłano”, jeśli tylko utworzono zaproszenie. Odróżnij odzyskiwanie hasła, 2FA i ostatniego właściciela.|F1|
|C1–C5, S1–S2|„Status relacji”, „zainteresowanie”, „etap szansy” i „nie pisać” to cztery różne informacje. Pierwsza opisuje relację z firmą/osobą, druga konkretną odpowiedź, trzecia konkretną sprzedaż, czwarta zakres ograniczenia. Odmowa oferty A nie zmienia B. Wspólna lista osób nie może mieć jednego nieopisanego pola „Status”.|F1|
|C6–C9|Import samych firm, nieznanych adresów i powtórek z innego pliku. Zamiast automatycznego scalenia firm o identycznej domenie: wybór firmy docelowej, podgląd relacji i archiwizacja nadmiarowej. Konflikt ukrytego pola przekazuj uprawnionej osobie, bez ujawniania wartości w raporcie błędów.|F1|
|P1–P5|Potrzebne filtry dla poczty technicznej, zwrotów i automatów. Dodaj „Nie wymaga obsługi” hurtowo z możliwością cofnięcia. Nie zakładaj spraw dla całego historycznego INBOX po pierwszym podłączeniu. Zapytaj o punkt rozpoczęcia bieżącej obsługi; starszą korespondencję można przywrócić ręcznie.|F1|
|P3, P4, K9|Przy kilku Do/DW/UDW odróżnij jeden wspólny list od osobnych wysyłek. [MailLido · backend/tests/test_group_transport.py:67–82](https://github.com/Lipskus/MailLido/blob/d679675885a7dc852b1110c2e8821b3f3f17f7a9/backend/tests/test_group_transport.py#L67-L82) przy odmowie przed przekazaniem treści oczekuje przerwania całego listu. Gdy adapter zgłasza częściowy skutek, nie powtarzaj wysyłki do już obsłużonych adresów. Ukryte adresy nie trafiają do odpowiedzi wszystkim. Pokaż, kto widzi kopię załącznika po przekazaniu.|F1/F2|
|K1–K4, K7, K10|Podgląd konkretnego adresata i skrzynki także w języku zastępczym. Próba na danych przykładowych domyślna. Faktyczna treść klienta, zmienne i załączniki nie powinny przypadkiem trafić na dowolny adres testowy. Wspólna kontrola także z poziomu szablonów i testu skrzynki.|F1|
|K6, K8, U1|Limit nadawcy i limit kampanii to różne liczniki. Przy limicie konta 50, kampanii B 10 i 20 wysyłkach z A pozostaje 30 na koncie i do 10 w B. [MailLido · backend/campaigns/services.py:274–276](https://github.com/Lipskus/MailLido/blob/d679675885a7dc852b1110c2e8821b3f3f17f7a9/backend/campaigns/services.py#L274-L276) zestawia zużycie skrzynki z mniejszym z obu limitów. Pokazać osobno dzień limitu, strefę, plan, wysyłki ręczne i pozostałe miejsca na odpowiedzi.|F1/F2|
|S1–S4|„Szansa” to sprawa sprzedażowa. „Oferta” na razie jest wysłanym dokumentem, nie nowym modułem wycen. Wersje PDF wymagają wskazania konkretnego dokumentu, nie odgadywania z nazwy. Pozwól podpiąć wybrane wiadomości jednego wątku do dwóch szans. [MailLido · backend/sales/models.py:14–18](https://github.com/Lipskus/MailLido/blob/d679675885a7dc852b1110c2e8821b3f3f17f7a9/backend/sales/models.py#L14-L18) ma jedno źródło jeden-do-jednego i wymagany kontakt. Sekaro pozwalało prowadzić sprzedaż z firmą: [Sekaro · docs/SALES.md:7–11](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/docs/SALES.md#L7-L11).|F1|
|S3–S4|Zadanie bez daty dopuszczalne w „Bez terminu”, bez automatycznego alarmu. Urodziny, cykliczne serie i kalendarze zewnętrzne nie są potrzebne do pierwszej próby. Pobranie ICS i faktyczne wysłanie zaproszenia muszą wyglądać inaczej.|F1|
|R1–R2|Reguła „gdy odpowie i jest zainteresowany” może uruchomić się przed oceną. Dodaj zdarzenie „potwierdzono zainteresowanie”, odróżnij sugestię AI. Jeśli zadanie już utworzono ręcznie, zaproponuj powiązanie. Dla propozycji po zmianie wersji reguły pokaż różnice i wymagaj ponownego sprawdzenia. [Sekaro · app/automation.py:57](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/app/automation.py#L57) odrzuca starą propozycję.|F1/F2|
|R3–R4, U4|Widok raportu po zmianie uprawnień ma odświeżyć zakres także dla zapisanych filtrów i eksportu. Ponowienie webhooka po cofnięciu nadania wymaga nowej kontroli. Treść zewnętrzna nie może sama zlecić działania, wyłączenie klasyfikacji pozostawia kolejkę ręczną.|F2|
|U1–U3|Zachować test przed i po zapisie jak w [Sekaro · docs/RELEASE_1.1.md:3–7](https://github.com/Lipskus/Sekaro/blob/842acda5c349b3eee21553388a477a5413e13e09/docs/RELEASE_1.1.md#L3-L7). Pokazać wynik osobno dla SMTP, IMAP, realnego testu wysyłki, podpisu i domeny. Nie obiecywać importu klucza z panelu tylko dlatego, że istnieje [MailLido · docs/mail-signing.md:3–5](https://github.com/Lipskus/MailLido/blob/d679675885a7dc852b1110c2e8821b3f3f17f7a9/docs/mail-signing.md#L3-L5) dla operatora.|F1|
|U4–U6|Rezygnacja z listu sprzed zmiany nadawcy lub domeny, stare linki po odłączeniu oraz wygaśnięcie. [MailLido · backend/recipient_control/services.py:63–65](https://github.com/Lipskus/MailLido/blob/d679675885a7dc852b1110c2e8821b3f3f17f7a9/backend/recipient_control/services.py#L63-L65) ustawia termin linku. Wygaśnięcie odnośnika nie wycofuje zapisanej blokady. Przy wycieku bazy publicznej rozpatruj osobno jej zawartość i bieżący ruch przez serwer. Nie nazywaj całości anonimową.|F1/F2|
|U7–U8|Oddziel stan „kopia utworzona”, „przeniesiona”, „próbnie odtworzona” oraz „można wznowić wysyłkę”. Przed odblokowaniem po odtworzeniu rozlicz też usunięcia danych po dacie kopii i próby w toku; awaria aktualizacji nie może automatycznie włączyć kolejki.|F2/F7|

## Próba na papierze: dwa obowiązkowe dni pracy

**01 — wynik niejednoznaczny.** Doprecyzować dane wejściowe: istnieje oferta Marty, Adam i Ewa widzą firmę, tylko Adam ma skrzynkę. 220 wierszy w pliku, 8 duplikatów, 3 błędne, 209 różnych pozostałych, 4 ręcznie wyłączone, 5 zablokowanych, 200 gotowych. Ustalić, na jakim etapie odjęto każdy wiersz. Zatwierdzenie nie wysyła. Po starcie operator widzi licznik z punktu 7. Na odpowiedź Marty Adam dopina wątek do szansy, tworzy jeden telefon dla Ewy z dozwolonym opisem i odpisuje. Przerywamy po wysyłce przed powrotem do listy. Adam po powrocie sprawdza istniejącą próbę, Ewa w piątek widzi zadanie i dozwolony numer, ale nie otwiera pliku ani wątku. Po otrzymaniu dostępu otwiera dokładnie ten wątek. Pozostałe cztery odpowiedzi: cennik, odmowa jednej sprawy, rezygnacja i polecenie osoby. Żadna nie powinna bez decyzji przełączać całej firmy na inny status.

**02 — niepełny początek i koniec.** Rozbić na 02a i 02b. Adam zakłada firmę bez ludzi, Ewa zapisuje telefon z centralą i tworzy zadanie. Po powrocie dodaje adres ogólny bez fikcyjnej osoby. 02a: zwykły list, odpowiedź, zakończenie zadania, zero szans i kampanii. 02b: dopiero na życzenie Ewa tworzy szansę dla firmy, planuje spotkanie, zapisuje wynik i zamyka tę konkretną szansę. Adam po powrocie widzi wynik w CRM, ale bez nadania nie czyta wiadomości. W obu wariantach bez publicznego śledzenia. Obecny eksperyment [MailLido · backend/directory/views.py:47–53](https://github.com/Lipskus/MailLido/blob/d679675885a7dc852b1110c2e8821b3f3f17f7a9/backend/directory/views.py#L47-L53) wymaga adresu podczas tworzenia osoby. Nie dopasowywać makiety do tego ograniczenia.

## Dodatkowe próby przed i po makietach

We wszystkich próbach użyj dwóch kont i powrotu po zamknięciu widoku. Oddziel kliknięcie, potwierdzony zapis prywatny i skutek u dostawcy. Dla braku prawa sprawdź także stary adres URL, wyniki wyszukiwania, załącznik i powiadomienie. Oczekiwane wyniki należy zweryfikować po wdrożeniu; obraz pokaże decyzję i jej stan, ale nie trwałość.

|Próba|Pierwsza osoba i przerwanie|Druga osoba i kontrola po powrocie|
|---|---|---|
|29 Historia|Adam rejestruje list spoza systemu, zamyka po zapisie.|Ewa z dostępem widzi jeden wpis; po synchronizacji potwierdza dopasowanie, żadnej nowej wysyłki.|
|30 Zmiana pracodawcy|Adam przygotowuje list dla Portu. Marta przechodzi do innej firmy przed startem.|Ewa widzi zatrzymaną pozycję i różnicę w danych; stare dokumenty nie trafiają do nowej firmy.|
|31 Stary link|Adam scala rekordy, przychodzi rezygnacja z wcześniejszego listu.|Ewa nie wznowi serii innym osobistym adresem. Powtórzyć dla wspólnego biuro@ bez blokowania niezwiązanej osoby.|
|32 Odbiór|Adam ustawia Reply-To na innym koncie, które przestaje odbierać przed krokiem 2.|Ewa widzi zaległość, przywraca synchronizację. Odpowiedź zatrzymuje właściwy krok przed wznowieniem.|
|33 Równoległe szkice|Adam wysyła i traci połączenie. Ewa ma otwarty szkic odpowiedzi.|Ewa widzi próbę w toku lub wynik nieznany. Adam odzyskuje jej identyfikator; bez drugiego wysłania.|
|34 Zmiana wersji|Adam zatwierdza 200, tworzy partię 20, zamyka okno.|Ewa widzi rozdzielone wersje i liczby. Żaden z 20 nie startuje bez decyzji; krok 1 nie powtarza się starym osobom.|
|35 Cofnięcie delegacji|Adam planuje wysyłkę i eksport. Ewa odbiera mu prawa przed wykonaniem.|Adam nie pobiera pliku i nie uruchamia zlecenia. Ewa po przejęciu widzi powód pauzy. Powtórzyć po przygotowaniu eksportu.|
|36 Późna klasyfikacja|Adam tworzy zadanie zanim oznaczy odpowiedź jako zainteresowanie.|Ewa widzi propozycję powiązania, po ponowieniu nadal jedno zadanie.|
|37 Powrót do sprawy|Adam odkłada kontrolę do wtorku, Ewa ustawia niezależny telefon na piątek.|Po poniedziałkowej odpowiedzi wtorkowa kontrola wygasa, piątkowy telefon pozostaje.|
|38 Wspólne limity|Adam planuje kampanię A, Ewa B z tej samej skrzynki.|Obie strony widzą to samo obciążenie i dostępne miejsca z przykładu K6. Po zmianie doby przeliczenie w jawnej strefie.|
|39 Pierwszy odbiór|Adam podłącza skrzynkę z rokiem historii. Po przerwaniu importuje dalszą część.|Ewa widzi liczbę bieżących spraw bez lawiny historycznych zadań; może otworzyć wybrany stary wątek.|
|40 Raport|Adam odbiera pięć odpowiedzi po 80 udziałach i zapisuje filtr.|Ewa porównuje wynik przy tym samym zakresie, potem przy węższym prawie. Licznik i lista odpowiadają sobie, bez ujawniania pozostałych adresów.|

## Decyzja o pierwszych makietach

Z pięciu wcześniejszych propozycji rekomenduję: Dzisiaj z własną kolejką i nieprzydzielonymi; lokalne foldery z jawnym zakresem synchronizacji; osobne prawa skrzynek i możliwość jednoosobowej akceptacji; jeden język całej serii bez cichej zamiany; pierwsza używalna wersja z pełnym przebiegiem, bez uzależnienia od dodatkowych adapterów.

Po uzgodnieniu punktów 1–8 wprowadzić je do źródłowych rozdziałów i skorygować próby 01–02. Najpierw porównać na tych samych fikcyjnych danych **trzy miejsca pracy**:

1. Poczta: lista, wiadomość, panel osoby i firmy, telefon dla Ewy, informacja o zatrzymanym kroku. Warianty: brak dostępu, odpowiedź z innego adresu, nierozliczona próba.
2. Relacja: lista osób lub firm i karta szczegółowa z historią, przypisaniem konkretnej sprawy, ofertą i planem. Warianty: firma bez osób, dwie firmy jednej osoby, tylko telefon.
3. Kampania: przegląd działającej wersji i przygotowywanych zmian, odbiorcy, następny krok i przyczyna zatrzymania. Sprowadzić liczne zakładki K2 do grup „Przegląd / Odbiorcy / Przygotowanie / Realizacja / Wyniki”, z historią pod ręką. Treść i kontrola pozostają łatwo dostępne wewnątrz przygotowania.

To próba informacji i decyzji, nie skreślenie pozostałych ekranów. Zachować 15 wierszy dla zwykłej listy w widoku zwartym 1440 × 900. Nie wymuszać ich w edytorze, porównaniu duplikatów czy widoku wątku. Przy 1920 pokazać więcej kontekstu, nie większe kafle. Nie dodawać osobnych stron dla pojedynczej decyzji.

**Kryterium przejścia:** w każdym wariancie bez podpowiedzi można wskazać dokładnego adresata i firmę, opiekuna, następny krok i termin lub powód pauzy, rodzaj zapisu i drogę powrotu. Jeśli nie, poprawić tę decyzję przed mnożeniem makiet. Przy porównaniu z Sekaro mierzyć ten sam wynik, pomyłki i powroty do listy; nie deklarować przewagi bez próby na działających widokach.
