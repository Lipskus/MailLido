# F1 · Korekty do 67 makiet · obowiązujące w prototypie

To obrazy koncepcyjne. Przy rozbieżności pierwszeństwo ma [F0.2](../README.md), a nie tekst na bitmapie. Kierunek 01–67 zaakceptowany. Poniższe reguły zastępują sprzeczne szczegóły w oryginalnych PNG. Nie są dowodem wdrożenia. Dane i kwoty są ilustracyjne. Nie używać adresów z PNG do testowej wysyłki. [Galeria](galeria.md).

## Wspólny wzorzec

Jedna belka jak w 01–03 z produkcyjnym znakiem z assets/brand, bez powtarzania nawigacji niżej. Port = firma, Porty = kampania, Marta Nowak = odbiorczyni, nie nadawca, właściciel danych ani użytkownik panelu. Adam prowadzi, Ewa realizuje telefon. Kwota 12 000 EUR dotyczy szansy, nie całej kampanii. Usuń kontekst Marty ze stron ogólnych. Stosuj spójne etykiety, bez angielskich zamienników. Panel zamykany Esc wraca do wiersza, zachowuje filtr i szkic. Wąski ekran: lista → szczegóły → akcja → powrót. Bez animacji opóźniających akcję.

## CRM i poczta

- 04: mieszane przypisania pod „Zespół”, nie „Moje”. Prawo do zadania nie odsłania wątku.
- 05–07: firma wymaga nazwy, nie telefonu i domeny. Adres ogólny e-mail i adres pocztowy to dwa pola. Osoba może mieć tylko telefon i nazwę. Następny krok ma termin i wykonawcę.
- 08–11: kraj i język to różne filtry. Dla próby 01 plik ma 220 wierszy, 209 kandydatów. Nie cofaj trwającej weryfikacji jak gotowego importu. Licz operacje na podstawie faktycznych zapisów; potwierdzenie domyślnie odznaczone. Klucz użytego pola jest stały.
- 12–13: biuro@ należy do wpisu ogólnego. Wykluczenia zachowują moc po scaleniu. Nie wybiera się korzystniejszej zgody radiobuttonem. Pokazać oba adresy, źródła i ograniczenia.
- 14: w oknie kontroli „Ustaw przypomnienie”, nie „Wyślij”. Tylko główna wysyłka nadaje list. Ukryć formatowanie HTML w tekście zwykłym. DW puste do świadomego wyboru.
- 15–17: oddziel dostęp zespołu od kopii u odbiorcy; plik w kwarantannie niedostępny. Jeden zestaw folderów. „Powiąż” bez automatycznego wznowienia; odpowiedź człowieka zatrzymuje właściwą sekwencję.

## Kampanie i sprzedaż

- 18–23: tylko cztery rodzaje z 19. Follow-up to krok. „Nowa kampania” wymaga nazwy i prowadzącego, nie paska klienta. Brak zapisu na newsletter to informacja. Nie wyłączaj wymaganych zabezpieczeń. Konflikt otwartej szansy wymaga powodu, domyślnie bez wyjątku. Szkic +20: 0/20, „Sprawdź partię”, osobno zatwierdzenie i start. 80/200 oraz 5/80 w aktywnej wersji. Podgląd tekstowy: pełny URL i odpowiedź STOP, bez stylów. 
- 24–26: dwa konta, limit 50 i rezerwa 10 na każde, do 40 dla kampanii na konto przed innymi ograniczeniami. Nie wznawiać ponad limitem. Nie pokazywać udanego testu tej wersji jako niewykonanego. 600 to maksimum, nie obietnica.
- 27: pokazać zerwanie po przekazaniu treści przed otrzymaniem końcowego wyniku. Potwierdzone przyjęcie nie staje się nieznanym wynikiem z powodu braku potwierdzenia doręczenia. Ponowienie wyłącznie po rozliczeniu K9.
- 29: w pokazanej kolumnie Oferta widoczne wartości to 12 + 10 + 9 + 7 + 5 = 43 tys. EUR. Nagłówek liczyć z danych, nie z wybranej karty. Nie przeliczać domyślnie walut.

- 24: brak strefy odbiorcy wymaga jawnego wyboru strefy zastępczej lub wstrzymania, bez zgadywania.
- 30–34: Adam prowadzi szansę, Ewa ma telefon do Marty w piątek o 12:30, bez automatycznego dostępu do poczty. W kalendarzu odróżnić rozmowę od prezentacji. Zapis terminu, pobranie ICS i wysłanie zaproszeń to osobne czynności.
- 35–36: przed utworzeniem sprawdź istniejące zadanie. „Zleć telefon” tworzy zadanie, nie zmienia numeru w karcie. Symulacja nie uruchamia reguły.
- 37–39: przy wyłączonym śledzeniu otwarcia i kliknięcia to „Nie mierzono”, nie zero ani wykres. Odpowiedzi ludzi: 5/80 = 6,25%. Filtr skrzynki wskazuje konto nadawcze. Wartość szansy licz raz, nawet przy wielu kampaniach wspierających.

## Integracje i administracja

- 40–42: bez podświetlenia „Plan” w ustawieniach. Test webhooka używa wyłącznie danych syntetycznych. Pola kontaktu tylko przy przyznanym zakresie. Klucze należą do kont wewnętrznych; bez użycia po wygaśnięciu. „Unieważnij” z potwierdzeniem zamiast nieopisanego kosza. Przy tworzeniu brak domyślnych uprawnień, sekret widoczny raz.
- 39: po kliknięciu kwoty pokaż jej składowe. 16 500 EUR w negocjacjach nie może wejść do wygranych. Oddziel etap otwarty od wyniku końcowego.
- 42: dla obcych wpisów w trybie zajętości wyłącznie zakres i „Zajęty”, bez nazw i osób. Pokaż obie strony kolizji oraz kierunek synchronizacji.
- 43–45: zamiast kontekstu CRM i rozliczeń pokaż diagnostykę. Rezerwa to wiadomości/dzień, nie GB. „Testuj połączenie” przed zapisem i „Ponów test” po zapisie bez wysyłania listu. Osobna wysyłka próbna. Po błędzie IMAP pozwól zapisać nieaktywną skrzynkę. Przy braku aktualnego odbioru pokaż przyczynę blokady także w kampanii. Nie uruchamiaj automatyzacji na historii.
- 46: w podglądzie tekstu bez logo, ikon, formatowania i HTML. Pokaż podpis w języku wiadomości, tożsamość oraz treść wymaganą dla danego rodzaju wysyłki.
- 47: pokaż nazwę rekordu osobno od wartości i wynik testu po zmianie. Brak DKIM to ostrzeżenie, nie zielone potwierdzenie. Nie kopiować danych DNS z grafiki.
- 48–50: bez limitów płatnego planu, faktur i nieuzgodnionych modułów. Utworzenie zaproszenia ≠ wysłanie. Pokaż faktyczne uprawnienia do firmy, nie „edycja”, jeśli jest tylko odczyt. Rozdziel zatwierdzanie od wykonywania. Zmiana roli nie powinna ujawniać skrzynki. W audycie akcje użytkownika dopiero po utworzeniu konta. Powiązać tylko faktycznie wstrzymane zadania.
- 51–53: diagnostyka wyłącznie w prywatnym panelu. Zamiast danych osoby i sprzedaży pokaż zaległe zdarzenia i ostatnie potwierdzenie. Po awarii samo HTTP 200 nie odblokowuje kampanii. W TLS pokaż nazwę poświadczenia, bez odczytu i kopiowania sekretu. Dziennik uwzględnia usunięcie własnego TXT także po niepowodzeniu. Na stronie publicznej bez danych odbiorcy, śledzenia i menu CRM. Przejście na stronę nie potwierdza rezygnacji. Nie dodawać tej strony automatycznie do zwykłego tekstu bez subskrypcji. Sprzeciw nadal zatrzymuje dalszy kontakt zgodnie z F0.2.
- 54–57: usuń kontekst CRM z diagnostyki. Restart usługi nie ponawia nierozliczonych prób. Kopia CRM zawiera pocztę i klientów. Kopia usługi rezygnacji tylko losowe identyfikatory i zdarzenia; powiązania pozostają prywatne. Nie obiecywać pełnej anonimowości. Usuń angielskie objaśnienie w 55. Weryfikacja pliku i próba odtworzenia to różne wyniki. Niezgodności usunięć, rezygnacji oraz prób wysyłki blokują wznowienie. Wersje przykładowe. Wynik kontroli aktualizacji pochodzi z systemu, nie z ręcznie zaznaczonego pola; rozróżnij pauzę zaplanowaną od faktycznej.

## Dostęp i warianty

- 58–59: wyniki, liczniki i powiadomienia tylko w zakresie dostępu. Przy trzech pracach w tle oznaczyć, czy licznik dotyczy wszystkich czy niezakończonych. Skróty nie działają w polach tekstowych. Kody zapasowe po włączeniu opcjonalnego 2FA.
- 60–65: start od pustej bazy albo odtwarzanie. Walidacja przy polu. Krok 62 tylko po włączeniu 2FA. Reset bez potwierdzania istnienia konta. Zaproszenie otwiera osobną stronę, nie formularz w wiadomości. W 64 użyć nazwy organizacji z 60. Pierwsze kroki można pominąć. Nie wymuszać telefonu dla każdego kontaktu, jeżeli podano inny dopuszczalny kanał.
- 66–67: Ewa ma otrzymać zadanie bez automatycznego dodania do DW. W 66 po zapisie wróć do tej samej wiadomości. W 67 nie zmieniaj danych, sortowania ani uprawnień przy zmianie motywu.

## Próby kontrolne F2

1. 01: 09 → 10 → 13 → 21 → 25. Wskaż duplikat, zachowaną blokadę, liczbę zakwalifikowanych i przyczynę wykluczenia.
2. 02a/b: 01 → 02 → 32 → 33 → 04. Wskaż kto dzwoni, kiedy, co widzi Ewa oraz jak Adam wróci do wątku po wykonaniu zadania albo braku odpowiedzi.
3. 59: 19 → 22 → 23 → 25 → 17 → 12. Sprawdź zwykły tekst bez zapisu na newsletter, reakcję na sprzeciw i zatrzymanie następnego kroku.
4. 44 → 43 → 45: wskaż niedziałający odbiór i sposób ponowienia testu. 51 → 55 → 56 → 27: wyjaśnij dlaczego kolejka stoi i co trzeba uzgodnić przed wznowieniem.

To plan oceny, nie wyniki testów. W kolejnej iteracji powtórzyć próby na spójnych danych i porównać liczbę powrotów i pomyłek z Sekaro.
