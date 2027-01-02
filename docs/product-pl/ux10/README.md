# UX10 · Plan i terminy

02.01.2027 · [Roadmapa](../../roadmap.md) · [Inwentaryzacja](../ux-ekrany.md#ux10) · [Wymagania S3 i S4](../sprzedaz.md)

W menu pilota wybierz **Plan**. Na liście `/crm/#plan` kliknij tytuł, żeby zobaczyć szczegóły. Zegar pozwala przełożyć zadanie. W kalendarzu `/crm/#calendar` wybierz numer dnia, aby zobaczyć wszystkie wpisy. Na małych ekranach kropki oznaczają zadania i spotkania. Przycisk **Spotkanie** otwiera formularz dla wybranego dnia. Wcześniejsza agenda kontaktów pozostaje pod `/crm/#tasks`.

### 32 · Zadania

|Motyw|Makieta|Chromium|Pełny ekran telefonu|Różnica na komputerze|
|---|---|---|---|---:|
|Jasny|[![Makieta 32](./32-light.png)](./32-light.png)|[![Pilot 32](render/32-light-desktop.png)](render/32-light-desktop.png)|[390 px](render/32-light-390.png)|7,65%|
|Ciemny|[![Makieta 32](./32-dark.png)](./32-dark.png)|[![Pilot 32](render/32-dark-desktop.png)](render/32-dark-desktop.png)|[390 px](render/32-dark-390.png)|10,71%|

### 33 · Kalendarz

|Motyw|Makieta|Chromium|Pełny ekran telefonu|Różnica na komputerze|
|---|---|---|---|---:|
|Jasny|[![Makieta 33](./33-light.png)](./33-light.png)|[![Pilot 33](render/33-light-desktop.png)](render/33-light-desktop.png)|[390 px](render/33-light-390.png)|11,59%|
|Ciemny|[![Makieta 33](./33-dark.png)](./33-dark.png)|[![Pilot 33](render/33-dark-desktop.png)](render/33-dark-desktop.png)|[390 px](render/33-dark-390.png)|15,65%|

### 34 · Spotkanie i zaproszenia

|Motyw|Makieta|Chromium|Pełny ekran telefonu|Różnica na komputerze|
|---|---|---|---|---:|
|Jasny|[![Makieta 34](./34-light.png)](./34-light.png)|[![Pilot 34](render/34-light-desktop.png)](render/34-light-desktop.png)|[390 px](render/34-light-390.png)|5,74%|
|Ciemny|[![Makieta 34](./34-dark.png)](./34-dark.png)|[![Pilot 34](render/34-dark-desktop.png)](render/34-dark-desktop.png)|[390 px](render/34-dark-390.png)|7,21%|

## Jak czytać wynik

W każdej parze występują różnice. Pomiar dotyczy wspólnego obszaru obrazów w natywnej rozdzielczości. Liczymy piksele, dla których różnica w co najmniej jednym kanale RGB przekracza 40. Wynik obejmuje też dane i tekst. Makiety przypisują różne osoby do listy „Moje”, a liczby i godziny wpisów różnią się między obrazami. Pilot we wszystkich widokach korzysta z jednego zestawu danych. W najgęstszych dniach miesiąca po dwóch widocznych wpisach można rozwinąć resztę. Na szczegółach widać też wykonawców i przyciski zmiany stanu.

## Weryfikacja

W katalogu `frontend` z zależnościami i Chromium uruchom kolejno

```sh
node tests/visual/ux10.cjs
node tests/visual/ux10-diff.cjs
UX10_MOBILE=1 node tests/visual/ux10.cjs
```

- Symulowane API i zegar 15.01.2027 w strefie Europe/Warsaw. Kontrola poziomego przewijania strony przy 320, 360, 390, 768, 900, 1024, 1100, 1440, 1920, 2560, 3840 px i szerokości makiety. Dwa motywy, zmiana kolorów systemu przy 320 px, ograniczenie animacji. Zrzuty znajdują się w `test-results/ux10`.
- Próby obejmują zmianę zakresu i strony, miesiąca i rodzaju kalendarza, wpis przez północ, konflikt wersji, przełożenie i ukończenie, kolizję, błędny koniec i obie zmiany czasu oraz tryb odczytu. Eksport sprawdza czas UTC, składanie długich wierszy UTF-8 i kodowanie znaków specjalnych. Próba zaproszenia kończy się w edytorze bez wysyłki.
- [Testy backendu](../../../backend/tests/test_sales.py) obejmują zakres widoczności wpisów po utracie dostępu do skrzynki. Flaga `plan=1` rozszerza dane o wykonawcę, klienta i przypisanie do użytkownika. Formularz używa wersji wpisu i klucza powtórzenia przy tworzeniu. Nie zmieniono schematu bazy.

## Zakres odbioru

- Wpis z czasem trwania od 1 do 1440 minut jest spotkaniem. Kolizje są ostrzeżeniem na podstawie widocznych danych o wykonawcy. Strefa zmienia wyświetlanie i interpretację formularza w bieżącym pulpicie. Lista pobiera wszystkie strony po 100 wpisów. Pozostaje próba wydajności z dużą historią oraz odbiór na rzeczywistych kontach.
- ICS zawiera stały identyfikator i numer wersji. Pobranie pliku nie wysyła zaproszeń. „Przygotuj e-mail” przenosi jeden adres i treść do edytora. Użytkownik sprawdza skrzynkę i zatwierdza wysyłkę osobno. Plik ICS pobiera się niezależnie. Adresaci nie są zapisywani jako lista uczestników spotkania.
- Poza pilotem pozostają historia ostatnich rozesłanych zaproszeń, automatyczne aktualizacje, odwołania i odpowiedzi uczestników, integracje z zewnętrznymi kalendarzami, przypomnienia serwerowe, terminy bez daty, priorytety i operacje grupowe. Przełożenie telefonu nie rejestruje osobnego wyniku rozmowy.
