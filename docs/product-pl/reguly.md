# R. Automatyzacje, raporty i połączenia z innymi programami

[Spis treści](README.md) · [Dalej: ustawienia](ustawienia.md)

## R1. Narzędzia → Automatyzacje → Reguły

Przykład: **kiedy potwierdzono zainteresowanie** w odpowiedzi z kampanii X, zaproponuj opiekunowi telefon na jutro. Sam odbiór i sugestia AI to inne zdarzenia. Gdy zadanie już istnieje, zaproponuj powiązanie. Ponowienie tego samego zdarzenia nie tworzy drugiego zadania.

Na liście widać nazwę, zdarzenie, tryb, autora, wersję, ostatni wynik, błędy i oczekujące decyzje. Filtruj, kopiuj jako wyłączoną, zatrzymaj, edytuj, podejrzyj historię. Tworzenie i test są obok siebie:

1. Wskaż zdarzenie: odpowiedź, potwierdzenie zainteresowania, zakończenie udziału jednej osoby, zmiana etapu lub wyniku szansy, zaległe zadanie, utworzenie spotkania. Zakończenie udziału nie znaczy końca całej kampanii.
2. Ogranicz do konkretnej kampanii, procesu, etapu, tagu, opiekuna lub wartości pola. Ustal, czy mają pasować wszystkie warunki, czy dowolny. Pokaż zdanie streszczające.
3. Wybierz skutki: dodaj tag, utwórz zadanie z terminem względem zdarzenia, przypisz opiekuna lub zmień etap powiązanej szansy. Gdy możliwe są dwie szanse, wymagaj rozstrzygnięcia zamiast wybrać pierwszą. Brak uprawnień, archiwalny cel lub nieistniejący etap zatrzymuje zmianę.
4. „Sprawdź na przykładzie” pokazuje dane przed, po i przyczynę pominięcia, niczego nie zapisuje w CRM. Ustaw limit działań na uruchomienie i dzień. Domyślnie wymagaj decyzji człowieka. Tryb automatyczny tylko po odrębnym wyborze.
5. Zapis daje wyłączoną wersję. Włącz od teraz, bez odtwarzania całej historii. Nowe wersje nie zmieniają już przygotowanych propozycji. W tym zakresie reguły nie wysyłają poczty, nie dopisują ludzi do kampanii i nie zdejmują blokad.

## R2. Do zatwierdzenia, wykonania i historia

Zakładka „Do zatwierdzenia” otwiera źródło i plan konkretnych zmian. Zatwierdź lub odrzuć z powodem. Sprawdź aktualność i prawa jeszcze raz przed wykonaniem. Po pauzie nie zatwierdzisz starych propozycji, dopóki reguły nie wznowiono i ponownie nie sprawdzono celu. Po zmianie wersji reguły zablokuj starą propozycję, pokaż różnice i wymagaj ponownego sprawdzenia.

„Wykonania” pokazują czas, regułę, wersję, źródło, wynik, zmienione rekordy i przyczynę. „Sprawdź nowe zdarzenia” nadrabia kolejkę od ostatniego miejsca. Ponawianie błędu nie powiela zadania. Jedno zdarzenie uruchamia daną regułę najwyżej raz skutecznie. Zmiany wykonane przez regułę nie wywołują kolejnej pętli. W „Historii reguły” porównaj wersje i decyzje operatorów. Błędne skutki popraw na konkretnym rekordzie, nie przez usunięcie dziennika.

## R3. Raporty

Stały pasek: zakres czasu, strefa, znaczenie daty, porównanie z poprzednim okresem, opiekun, kampania, skrzynka, język, kraj, pole własne lub proces zależnie od raportu. Pod wykresem zawsze tabela źródłowa. Kliknięcie liczby otwiera dokładnie pasujący zakres. Eksport CSV zachowuje filtry, definicję dat i zakres uprawnień. Raport jest liczony dla wszystkich wyników, nie tylko pierwszej strony. Brak pomiaru to „nie mierzono”, zerowy mianownik to „brak podstaw”, nie 0%.

- **Kampanie → odbiorcy**: wybierz udziały, do których serwer przyjął co najmniej jedną wysyłkę w danej kampanii w okresie. Jeden odbiorca w dwóch kampaniach to dwa udziały; osobno pokaż unikalnych ludzi. Do końca okresu licz najwyżej jedną ludzką odpowiedź na udział powiązaną z taką wysyłką. Widok „Otrzymane w okresie” wybiera po dacie wpływu bez tego mianownika.
- **Kroki i warianty**: dla każdej wersji liczba przyjętych wysyłek, odbiorców, pierwszych odpowiedzi, zwrotów i rezygnacji. Pokazuj małe próby bez automatycznego ogłaszania zwycięzcy. Osobno otwarcia i kliknięcia, jeśli włączone, z rozróżnieniem zdarzeń i adresatów. Mogły je wywołać automaty. Brak jednoznacznego powiązania pokazuj w „Do sprawdzenia”.
- **Skrzynki i dostarczanie**: dzienny wolumen, wykorzystane limity, oczekujące, odroczenia, zwroty, wynik nieznany i błędy synchronizacji. Kliknięcie godziny prowadzi do K8. Próba nie jest wiadomością doręczoną.
- **Obsługa poczty**: zaległe rozmowy, czas do pierwszej odpowiedzi zespołu, sprawy bez opiekuna, zamknięte bez odpowiedzi. Samo otwarcie lub automat nie kończy pomiaru.
- **Sprzedaż**: liczba i wartość na etapach, sprawy otwarte, wygrane i przegrane, powody utraty. Skuteczność = wygrane / (wygrane + przegrane). Datę utworzenia i rozstrzygnięcia wybierz jawnie. Waluty oddzielnie. Wartość szans nie jest przychodem księgowym. Źródło: potwierdzone powiązanie ze sprawą, w braku tylko sugestia ostatniej wcześniejszej wysyłki do zatwierdzenia. Jedno źródło główne albo „Nieprzypisane”.
- **Aktywność**: zadania wykonane, zaległe, odwołane spotkania, osoby bez kolejnego kroku i oferty bez aktywności przez wskazaną liczbę dni. Pokaż które działania liczą się do okresu bezczynności. Otwórz listę i przydziel pracę.

|Przykład kontrolny|Wynik w interfejsie|
|---|---|
|220 pozycji źródłowych → 200 gotowych, 0 przyjętych|Postęp 0/200, wskaźnik odpowiedzi „brak podstaw”, nie 0%.|
|Przyjęte dla 80 udziałów, 5 odpowiedzi od 5 różnych uczestników|Postęp 80/200. Odpowiedziało 5/80 = 6,25%.|
|Przyjęte dla 200 udziałów, 350 listów, 7 ludzkich wiadomości od 5 uczestników, 3 automaty|Odpowiedziało 5/200 = 2,5%. Odrębnie 350 listów i 7 wiadomości. Kolejny krok nie dodaje udziału.|
|Pytanie w grudniu, odpowiedź w styczniu|„Wiadomości otrzymane w styczniu” pokazują odpowiedź. Zamknięty raport grudniowy „do 31.12” pozostaje bez niej; ewentualny wynik do dziś wyraźnie oznaczony.|

Pokaż odrębne liczniki wierszy pliku, zapisanych rekordów, kandydatów oraz udziałów. W K3 osiem duplikatów mogło zostać odrzuconych już w C6. Nie odliczaj ich drugi raz. Odróżnij odpowiedź e-mail, telefon i zainteresowanie. Jednego wspólnego adresu nie przedstawiaj jako kilku znanych osób. Ustal, czy raport dotyczy całej kampanii czy wybranych dostępnych skrzynek; w drugim przypadku tak go podpisz. Kliknięcie licznika musi odtworzyć ten sam zbiór, zakres dat i poziom dostępu. Po zmianie praw przelicz również zapisane filtry i eksport.

**Wynik biznesowy kampanii.** Przy zakładaniu lub wiązaniu szansy pokaż źródło: kampania, udział, krok i wariant wiadomości, na którą odpowiedziano. Potwierdź jedno źródło główne lub pozostaw „nieustalone”. Pozostałe oznacz jako wspierające. Powiązanie istniejącej szansy Marty nie tworzy nowej sprzedaży i nie przepisuje źródła. Korekta z powodem i historią.

Pokaż potwierdzone zainteresowania według udziałów, unikalne umówione spotkania, nowe szanse, wysłane oferty według dokumentu, wartość otwartych szans i wygrane według identyfikatora szansy. Dwa warianty ani ponowna wysyłka PDF nie mnożą wyników. Kwoty tylko przy źródle głównym, osobno według waluty; nieznana wartość osobno. Filtruj zdarzenia po dacie zdarzenia, stan otwartych na koniec okresu. Pokaż zakres praw i przejście do rekordów. Źródła wspierające w osobnym zestawieniu bez sumowania przychodów.

## R4. Ustawienia → Integracje

Integracje są opcjonalne. Każda ma właściciela, dostępne dane, ostatnie użycie, wynik testu, wyłącznik i historię. Tworzenie technicznego dostępu nie wymaga udostępniania panelu CRM w internecie.

- **Klucze API**: nazwij zastosowanie, wybierz dozwolone działania i termin, skopiuj sekret raz. Lista pokazuje tylko identyfikator, daty i zakres. Wymień, sprawdź nowy, odwołaj stary. Klucz nie przekracza praw jego właściciela.
- **Webhooki**: wybierz zdarzenia, adres odbiorcy i minimalny zakres pól. Obejrzyj przykładowy komunikat, wyślij fikcyjny test, dopiero potem włącz. Historia pokazuje numer zdarzenia, czas, odpowiedź i ponowienia bez sekretów. Ten sam numer służy wykryciu powtórki. Można wstrzymać, naprawić, ponowić i usunąć konfigurację. Każda powtórka ponownie sprawdza aktualne nadanie.
- **n8n**: pokaż działający przykład „nowy kontakt z formularza → sprawdź duplikaty → dopisz do grupy”, wybór poświadczeń, adres prywatnego API, mapowanie pól, próbę i wynik. Najpierw dostęp przez API, osobny dodatek później. Nie obiecujemy zgodności starego dodatku.
- **MCP**: opcjonalny dostęp asystenta. Administrator wybiera narzędzia i widzi przykład konfiguracji bez klucza. Odczyt i wyszukiwanie osobno od edycji, usuwania i dodawania do szkicu. Operacja zmieniająca dane wymaga podglądu, uprawnień i zatwierdzenia. Domyślnie wyłączone.
- **Klasyfikacja odpowiedzi**: wybierz dostawcę i model, sprawdź połączenie na fikcyjnej wiadomości, pokaż zakres przekazywanej treści. Po włączeniu wynik jest sugestią dostępną do poprawy. Awaria zostawia „Do oceny”, nie wysyła odpowiedzi ani nie znosi rezygnacji. Treść zewnętrzna nie zleca działań. Po wyłączeniu usługi pozostaje ręczna ocena.
- **Weryfikacja adresów**: wybierz usługę wbudowaną lub skonfiguruj zewnętrzną, wskaż sposób odczytu wyniku i przetestuj na danych testowych. Przed przekazaniem adresów pokaż cel i liczbę. Brak konfiguracji nie blokuje ręcznego CRM.
