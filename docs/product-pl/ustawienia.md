# U. Ustawienia i utrzymanie

[Spis treści](README.md) · [Dalej: scenariusze](scenariusze.md)

Ustawienia otwierają ostatnią dostępną sekcję, początkowo Skrzynki lub Moje konto. Po lewej wyszukiwany spis, obok właściwe dane, testy i ostatnie zdarzenia. Wpisanie „certyfikat” rozróżnia certyfikat serwera i podpis listu. Nie twórz ekranu pośredniego tylko z kafelkami. Wszystkie sekrety mają „ustawiono / brak”, Zastąp i osobne Usuń. Puste pole przy edycji nie nadpisuje sekretu.

## U1. Skrzynki → lista, dodawanie i obsługa

Każdy wiersz to oddzielne konto, również gdy pięć kont ma tego samego dostawcę. Widać adres, typ, współpracowników, stan odbioru i wysyłki osobno, ostatnią synchronizację, dzisiejszy limit, liczbę oczekujących, przypisane kampanie i zależności publiczne. Wybierz wiersz, aby otworzyć zakładki Połączenie, Nadawca, Limity, Dostęp, Archiwum i Diagnostyka.

1. **Dodaj skrzynkę.** Wpisz adres i nazwę wyświetlaną. Wybierz SMTP i IMAP, Google lub Microsoft 365. Obok pokazuj wynik każdego etapu i brakujące dane. Nie ograniczaj wyboru do jednego konta dostawcy.
2. **SMTP/IMAP.** Dwie sekcje obok siebie: serwer, port, rodzaj zabezpieczenia, login i hasło. „Te same dane logowania” nie kopiuje portu. SMTP wysyła, IMAP odbiera. Podpowiedź nie jest testem. „Testuj oba” i osobne testy **przed zapisem**, bez wysłania listu. Wynik przy każdym: nie sprawdzono, trwa, działa, błąd lub wynik nieaktualny. Np. „SMTP działa. IMAP odrzucił logowanie. Sprawdź login lub hasło aplikacji”. Zachowaj formularz.
3. **Google/Microsoft.** Wyjaśnij potrzebne uprawnienia, wybór konta i powrót z autoryzacji. Opcjonalny jednorazowy odnośnik dla właściciela skrzynki z terminem. Pokaż faktycznie wybrane konto. Odmowa lub zły adres pozwala spróbować ponownie. W szczegółach widać uprawnienia, odnowienie, ostatnią synchronizację i stan powiadomień dostawcy, jeśli używane. Przy braku bezpiecznego odbioru powiadomień wybierz okresowe pobieranie.
4. **Zapisz nieaktywną** albo przetestuj zapisaną konfigurację i aktywuj. Po zmianie serwera lub danych dostępu stary wynik traci ważność. „Ponów test” przy każdej zapisanej skrzynce. „Wyślij wiadomość testową” to osobne świadome polecenie z konkretnym odbiorcą. Przy nieczynnym odbiorze nie uruchamiaj kampanii zależnej od odpowiedzi.
5. **Synchronizacja.** Określ od kiedy i jak często pobierać. Pokaż postęp, pominięte foldery, ostatni sukces i ponowienie. **Limity:** liczba na godzinę i dzień, odstęp, dodatkowe przesunięcie, stopniowe zwiększanie i pauza. Pokaż wspólne obciążenie i prognozę. **Dostęp:** kto czyta, odpisuje, wysyła jako to konto lub zmienia ustawienia. Ustaw granicę historii P1 oraz monitorowane konta odpowiedzi K6. Osobno pokaż SMTP, IMAP, test wysyłki, podpis i domenę, przed zapisem i przy ponownym teście.
6. **Pauza** zatrzymuje wychodzące, a odbiór może dalej działać. **Odłącz** pokazuje aktywne kampanie, szkice, oczekujące odpowiedzi i skutki cofnięcia autoryzacji. Brak automatycznej zmiany nadawcy. **Archiwum techniczne** pokazuje okres przechowywania, zajęte miejsce, datę ostatniej kopii i pobranie surowego EML. To nie folder Archiwum użytkownika.

Przy limitach U1 ustaw rezerwę na korespondencję ręczną od zera do limitu dziennego, pokaż wyliczenie K6 i skutki zmiany dla kolejki. Test nie jest zwolniony z limitu.

## U2. Nadawca i podpis

Wybierz skrzynkę, wpisz nazwę zespołu lub osoby, adres odpowiedzi i ewentualny zweryfikowany alias. Podgląd pokazuje to, co zobaczy odbiorca. Stopka opcjonalna. Wariant domyślny, językowy i ewentualny krajowy w obrębie języka. Kolejność: język + kraj → język → jawnie dozwolona domyślna → brak lub blokada, jeśli wymagana. Nigdy nie doklej dwóch stopek. Oddzielny tekst i HTML, zmienne, podgląd na przykładzie adresata, test. Powiadom o zmianie wpływającej na zatwierdzoną kampanię.

**S/MIME** to cyfrowy podpis wiadomości, nie stopka, nie szyfrowanie listu i nie TLS strony. Wgraj materiał podpisujący w prywatnym panelu, podaj hasło do importu, sprawdź adres, ważność i odcisk. Wybierz bez podpisu lub wymagaj podpisu. Przetestuj, wymień przed wygaśnięciem lub usuń po sprawdzeniu zależności. Błąd wymaganego podpisu wstrzymuje wysyłkę. Nie pokazuj klucza po zapisie. Konfiguracja klucza przez operatora nie oznacza dostępności importu w panelu.

## U3. Domeny i diagnostyka

Lista domen nadawców pokazuje skrzynki, ostatni pomiar i problemy. Wybierz domenę, uzupełnij selektor DKIM oraz opcjonalnie rzeczywisty publiczny adres serwera wysyłającego. „Sprawdź” pokazuje SPF, DKIM, DMARC, MX i wynik dla obsługiwanej listy blokad. Obok każdego: co sprawdzono, odpowiedź, czas, ograniczenie pomiaru, co może zrobić administrator i ponowny test. Brak selektora, błąd DNS i brak rekordu to różne stany. Sama obecność rekordu nie gwarantuje dostarczenia.

Osobno domena publicznych linków: przypisane skrzynki, sprawdzenie adresu, certyfikatu, synchronizacji i próbnej rezygnacji. Wskazówki dotyczą konkretnego problemu. **Własne testy** oznaczaj identyfikatorem testu, pomijaj w wynikach. Nie przenoś do publicznej bazy list domowych IP z Sekaro. Nie dopisuj sztucznych otwarć do statystyk produkcyjnych.

## U4. Organizacja, zespół i audyt

**Ogólne**: nazwa, domyślna strefa, język, sposób dzielenia kolejki między kampanie (priorytety lub równomiernie), domyślne zasady kontaktu, prywatność, okresy przechowywania i kanał powiadomień. Pokaż, które zmiany dotyczą tylko nowych szkiców. Ustawienia osobiste A3 nie zmieniają organizacji.

**Ludzie**: zaproś pod adres, wybierz rolę, zespół i skrzynki, obejrzyj efektywne prawa. Zaproszenia można ponowić lub cofnąć. Dezaktywacja pokazuje otwarte sprawy do przekazania, kończy sesje i odwołuje klucze, zachowuje autorstwo. Nie da się wyłączyć ostatniego właściciela. Przekazanie własności wymaga świeżego potwierdzenia tożsamości i przyjęcia przez aktywnego następcę. Rezygnacja przed przyjęciem nie pozostawia instalacji bez właściciela.

**Role i zespoły**: wybierz moduł, potem odczyt, zmianę, eksport, wysyłkę, zatwierdzenie kampanii lub zarządzanie. Określ zakres swoich, zespołowych lub wszystkich rekordów. Członkostwo w zespole samo nie otwiera każdej skrzynki. Pokaż skąd pochodzi każde prawo, w tym nadal działające po usunięciu jednej roli. Brak nadania oznacza brak dostępu. Przy odbieraniu roli pokaż zależności, potem wycofaj nieużywaną definicję. Kontrola obejmuje też wyszukiwarkę, pliki, bezpośredni adres, eksport i raporty.

|Przykładowy zestaw startowy|Może|Dodatkowego nadania wymaga|
|---|---|---|
|Obsługa poczty|Czytać i odpowiadać w przydzielonych skrzynkach, tworzyć zadania|Eksport bazy, zmiana konfiguracji|
|Handlowiec|Prowadzić swoje kontakty, szanse i plan|Wgląd w inną skrzynkę, uruchomienie kampanii|
|Autor kampanii|Przygotować treść i odbiorców w przyznanym zakresie|Start i zmiana globalnych ograniczeń|
|Kierownik|Przydzielać pracę, raportować zespół, zatwierdzać w swoim zakresie|Kopie serwera i dostęp do prywatnej poczty|
|Administrator techniczny|Utrzymywać system i konta|Czytanie treści w panelu oraz przekazanie własności|

Właściciel zarządza nadaniami; dostęp administracyjny do samego hosta to oddzielna granica zaufania. **Dziennik** filtruje czas, wykonawcę, obiekt, działanie i wynik. Szczegóły: przed, po, źródło, powód i numer operacji, bez sekretów. Nie zastępuje osi kontaktu. Zgłoszenie usunięcia danych wymaga wyszukania zależności, decyzji dotyczącej retencji i odnotowania zakresu wykonania, nie samego przeniesienia do archiwum.

|Zlecenie|Kto decyduje|Po utracie prawa i powrocie|
|---|---|---|
|Szkic i zaplanowany list osobisty|Autor z prawem do wysyłki ze wskazanego konta|Prywatny szkic nie przechodzi automatycznie na następcę. Zlecenie przed wysyłką wstrzymane, stary link odmawia dostępu.|
|Zatwierdzona seria zespołu|Osobno autor, zatwierdzający oraz operator uruchamiający wysyłkę w zakresie przyznanych skrzynek. Jedna osoba może łączyć role.|Przed próbą sprawdź aktualną delegację operatora i ważność zatwierdzenia. Utrata wymaganych praw zatrzymuje właściwą część. Przekazanie nowemu operatorowi wymaga świadomej decyzji, bez ponowienia przyjętych. Sama zmiana autora tekstu nie wyłącza zatwierdzonej serii.|
|Niepewna próba|Jawne prawo rozliczenia i dostęp do skrzynki; osobno prawo ponownej wysyłki|Pokaż ostatnie sprawdzenie, nadawcę, identyfikator i historię dowodów. Brak dowodu u dostawcy nie jest dowodem niewysłania. Jeśli rozstrzygnięcie niemożliwe: zakończ bez ponawiania jako nierozstrzygnięte, bez zawyżania wyniku.|
|Zadanie z wiadomości|Prowadzący przekazuje zadanie wskazanemu współpracownikowi|Uprawnienia do CRM, skrzynki i załącznika sprawdzane oddzielnie. Pokaż przed zapisem czego adresat nie zobaczy. Zleć z osobnym dozwolonym opisem albo wybierz innego pracownika.|
|Eksport w tle|Osoba z prawem do pól i rekordów|Kontrola przy zleceniu, wykonaniu i pobraniu. Jeśli zakres zmalał, zablokuj starą kopię i przygotuj nową po potwierdzeniu. Nie obiecuj wycofania już pobranego pliku.|

Przekazanie zapisuje kto, komu, kiedy i w jakim zakresie nadał uprawnienie. Oddziel odzyskanie hasła, reset drugiego składnika oraz odzyskanie ostatniego właściciela przez operatora instalacji. Zaproszenie A1 nie zastępuje żadnej z tych procedur.

**Zasady kontaktu.** Uprawniony administrator określa zakresy kontaktu, zasady K3 i wymagane potwierdzenia K5. Przed zapisem pokaż różnice i wpływ na oczekujące wysyłki. Zapisz wersję i autora. Oddziel uprawnienia do wyjątków K3, cofania importów, publikowania materiałów i zapraszania uczestników. Wyjątki nie uchylają blokad. W R4 nadawaj dostęp do kalendarza oddzielnie od poczty.

## U5. Instalator, sieć, usługi publiczne i TLS

**Instalator w terminalu** sprawdza zależności, zajęte porty, miejsce i istniejącą instalację. Wybierz nową, odtworzenie lub aktualizację. Jedna maszyna: osobne usługi, sieci, bazy, wolumeny i konta dla CRM i części publicznej, ale wspólny host. Dwie maszyny: wyraźnie oznaczone kroki dla prywatnej i publicznej, jednorazowe parowanie, test z obu stron. Można uruchomić sam prywatny CRM. Podsumowanie przed zastosowaniem pokazuje adresy nasłuchu, domeny i co będzie dostępne. Nie kasuj istniejących danych. Po przerwaniu wróć do ostatniego testu.

**Dostęp do panelu** przez sieć lokalną, VPN/NetBird lub Cloudflare Tunnel z Access. Wybierz istniejący reverse proxy lub zarządzany. Sprawdź dostęp administracyjny przed odłączeniem starej drogi. Wskaż zasady zapory, bez cichych zmian. Publiczna domena nie prowadzi do panelu, logowania ani prywatnego API. Serwer publiczny nie ma poświadczeń CRM. CRM inicjuje wymianę przez chroniony kanał. Powiadomienia dostawców poczty nie trafiają do bazy rezygnacji.

**Usługi publiczne**: nie skonfigurowano → sparowano → ostatni test → ostatnie pobranie i potwierdzenie zdarzeń. Widać zaległości, skrzynki, rezygnacje, pomiar otwarć i kliknięć osobno. Połącz, sprawdź fikcyjnym zdarzeniem, ponów synchronizację, wymień dane parowania lub odłącz po pokazaniu skutków dla istniejących linków. Jeśli nie można sprawdzić możliwych rezygnacji, wstrzymaj zależne wysyłki. Nie wyłączaj obsługi dawnych linków tylko dlatego, że nowe kampanie nie śledzą.

**Certyfikaty w panelu** osobno dla domeny prywatnej i publicznej. Wybierz zakończenie TLS we własnym proxy, certyfikat własny z łańcuchem i kluczem, certyfikat origin dla Cloudflare albo Let's Encrypt. HTTP-01 wymaga publicznie dostępnej ścieżki weryfikacyjnej na porcie 80 danej domeny. DNS-01: wskaż strefę Cloudflare i ograniczony token; pokaż dodanie TXT, oczekiwanie, weryfikację i usunięcie tylko utworzonej wartości, także po błędzie. Nie otwieraj CRM do weryfikacji. Przed przełączeniem sprawdź nazwę, daty i kompletność. Pokaż kolejne odnowienie, możliwość ponowienia i alarm. Błąd zachowuje poprzednią działającą konfigurację. Rozróżnij TLS przeglądarka–Cloudflare i Cloudflare–serwer.

## U6. Jedyna strona odbiorcy i pomiary

Kliknięcie linku rezygnacji otwiera krótkie pytanie w języku wysłanej wiadomości. Wejście przeglądarką nie zmienia decyzji. Przycisk potwierdza. Osobno obsłuż przewidziane żądanie rezygnacji jednym kliknięciem z klienta poczty. Wynik: zapisano, już zapisano, link nieważny albo chwilowo nie można potwierdzić. Po awarii najpierw sprawdź stan. Nie pokazuj danych odbiorcy ani odnośnika do panelu. Przed zmianą nadawcy, domeny lub odłączeniem usługi pokaż ważne stare linki. Zapewnij obsługę starej domeny do ich wygaśnięcia; przy utracie obsługi zatrzymaj zależny marketing i pokaż awarię. Wygaśnięcie nie usuwa ograniczenia C8.

Publicznie przechowuj losowe identyfikatory, stan, rodzaj zdarzenia, język i minimalne dane techniczne. Bez adresu, nazwiska, tematu, listy firm i treści. To pseudonimizacja: mapowanie istnieje wyłącznie w CRM. Ogranicz logi aplikacji i proxy, bez tokenów i trwałej historii IP. Otwarcia bez strony pośredniej; kliknięcia tylko do zatwierdzonych publicznych celów bez danych osobowych. Jeśli nie da się spełnić warunku, zachowaj oryginalny nieśledzony link. Zapis decyzji i zdarzenia razem; ponowne pobranie nie powiela skutku. Rozpatruj osobno wyciek bazy oraz dostęp do bieżących żądań i logów sieciowych. Nie obiecuj anonimowości ruchu.

## U7. Stan systemu, miejsce, kopie i odzyskiwanie

**Stan** pokazuje bazę, kolejkę, procesy wysyłające, harmonogram, synchronizację, skaner, wolne miejsce, kopie i usługi publiczne. Przy każdej ostatni sygnał, opóźnienie, konsekwencje i działanie. „Wstrzymaj wysyłki” wymaga powodu, pokazuje próby w toku. Pakiet diagnostyczny do pobrania po podglądzie, bez treści i sekretów. **Miejsce**: rozmiary poczty, plików, archiwów i kopii. Ustaw okresy, zobacz symulację usunięcia i wyjątki przed zatwierdzeniem.

**Kopie**: ręczna lub harmonogram, zakres każdej bazy, pliki i konfiguracja, szyfrowanie, liczba zachowanych wersji, ostatni potwierdzony transfer. Klucze odzyskiwania przechowuj oddzielnie. Lokalnie lub poza serwerem: S3 i zgodne, SFTP ze sprawdzeniem odcisku hosta, FTPS z kontrolą certyfikatu. Zapis nie jest testem. „Testuj cel” sprawdza zapis, odczyt i usunięcie próbki. „Utwórz teraz” pokazuje kolejne etapy. Lista plików: pobierz, sprawdź integralność, ponów transfer, obejrzyj historię. Błąd transferu nie usuwa ostatniej dobrej kopii.

**Odtwarzanie** z pierwszego uruchomienia lub podczas konserwacji. Wybierz plik lub zdalną kopię. Pokaż wersję, czas, zakres, wymagane klucze i wynik sprawdzenia. Próbne odtworzenie w izolacji bez wysyłki. Dopiero po kontroli bazy, plików i powiązań zrób kopię bezpieczeństwa i potwierdź zamianę. Osobno sprawdź przywrócenie publicznych decyzji, zgodność identyfikatorów, brakujące rezygnacje i nierozliczone próby. Niepewna luka pozostawia wysyłkę zablokowaną. Po powodzeniu osobne wznowienie. Bez importu dawnego formatu Sekaro. Oddziel etapy: utworzono kopię → przeniesiono → próbnie odtworzono → dopuszczono wysyłkę. Przed ostatnią decyzją rozlicz usunięcia po dacie kopii oraz próby w toku (K9). Brak dowodów utrzymuje pauzę.

## U8. Aktualizacje

Pokaż wersje obu części, wydanie GitHub, opis zmian, wymagania, zgodność starych linków, kolejność i możliwość cofnięcia. Sprawdź pochodzenie pakietu, miejsce, kopię i gotowość. Operator uruchamia aktualizację lokalnym narzędziem; panel pokazuje plan i postęp bez swobodnego dostępu do Dockera. Wstrzymaj nowe wysyłki, rozlicz rozpoczęte, zaktualizuj części w kolejności wydania i wykonaj kontrole. Awaria → pokaż etap, log bez sekretów i ścieżkę powrotu z uwzględnieniem zmian bazy. Wznowienie świadome. GitHub Actions weryfikuje wydanie, nie loguje się samodzielnie na serwer klienta. Nieudana aktualizacja ani powrót do poprzedniej wersji nie wznawiają kolejki.
