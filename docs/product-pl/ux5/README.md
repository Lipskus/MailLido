# MailLido · UX5 · poczta

02.01.2027 · [Roadmapa](../../roadmap.md) · [Inwentaryzacja](../ux-ekrany.md#ux5) · [Wymagania](../poczta.md)

![Poczta w ciemnym motywie, zrzut z pilota](render/01-dark-1586.png)

|Widok|Motyw|Makieta|1586 × 992|390 × 840|Różnica na komputerze|
|---|---|---|---|---|---:|
|01 · Poczta|Jasny|[Wzorzec](01-light.png)|[Komputer](render/01-light-1586.png)|[Telefon](render/01-light-390.png)|12,78%|
|01 · Poczta|Ciemny|[Wzorzec](01-dark.png)|[Komputer](render/01-dark-1586.png)|[Telefon](render/01-dark-390.png)|13,32%|
|16 · Kosz i archiwum|Jasny|[Wzorzec](16-light.png)|[Komputer](render/16-light-1586.png)|[Telefon](render/16-light-390.png)|13,19%|
|16 · Kosz i archiwum|Ciemny|[Wzorzec](16-dark.png)|[Komputer](render/16-dark-1586.png)|[Telefon](render/16-dark-390.png)|13,59%|
|17 · Do powiązania|Jasny|[Wzorzec](17-light.png)|[Komputer](render/17-light-1586.png)|[Telefon](render/17-light-390.png)|9,50%|
|17 · Do powiązania|Ciemny|[Wzorzec](17-dark.png)|[Komputer](render/17-dark-1586.png)|[Telefon](render/17-dark-390.png)|10,01%|

## Jak sprawdzić

Po migracji Django i zalogowaniu otwórz pilot CRM. W menu konta wybierz motyw. W trybie systemowym wygląd zależy od preferencji urządzenia.

- **01** · `/crm/#mail`. Wybierz skrzynkę, wyszukaj rozmowę i rozwiń starszą wiadomość. Wpisz odpowiedź, zmień wątek i wróć. Szkic pozostaje w pamięci bieżącego pilota. Przed wysyłką sprawdź adres w potwierdzeniu. W menu wiersza zmień gwiazdkę lub stan odczytu. Są prywatne dla użytkownika.
- **16** · `/crm/#trash` oraz `/crm/#archive`. Przełącz okres w koszu, zaznacz wątki i przywróć. Sprawdź wynik oraz cofnięcie. Zmiana folderu dotyczy zespołu w MailLido. Okres 7 lub 30 dni dotyczy ostatniej aktualizacji rozmowy. Nie wyznacza terminu kasowania.
- **17** · `/crm/#unlinked`. Wybierz osobę, firmę lub szansę, wyszukaj rekord, zaznacz go i potwierdź. Po udanym zapisie rozmowa opuszcza listę oczekujących. Nie ma automatycznego wyboru ani wznowienia kampanii.

Na szerokim ekranie widoczne jest do 12 wierszy na stronie i podgląd obok listy. Poniżej 900 px lista i rozmowa zajmują kolejno tę samą przestrzeń. Powrót działa przyciskiem lub klawiszem Escape. Wejście treści, menu i wyników trwa 160 ms. Ograniczenie ruchu wyłącza animacje.

## Weryfikacja

W katalogu frontend z dostępnymi modułami Playwright i pngjs oraz Chromium uruchom kolejno

```sh
node tests/visual/ux5.cjs
node tests/visual/ux5-diff.cjs
```

Dla własnego Chromium ustaw PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH. Zrzuty trafiają do test-results/ux5. Test przechwytuje ruch API. Dane są fikcyjne. Lokalna próba objęła 320, 360, 390, 768, 900, 1024, 1100, 1440, 1586 i 1920 px, oba motywy i trzy widoki. Sprawdzono szerokość dokumentu, szkic, żądanie wysyłki z plikiem i bez, częściową odmowę przywrócenia oraz cofnięcie, trzy rodzaje powiązań, gwiazdkę, filtr plików, archiwum, powrót na telefonie, ograniczenie ruchu i rolę tylko do odczytu. Regresje UX4 i Kontaktów przeszły lokalnie.

**Odbiór 1:1 pozostaje otwarty.** Pomiar liczy piksele, dla których różnica przekracza 40 w co najmniej jednym kanale RGB, na wspólnym obszarze obu obrazów bez skalowania. Niektóre makiety mają 1585 px szerokości. Różnią się krój i metryki liter, ikony, łamanie tekstu, odległości między elementami oraz położenie kontrolek. Liczba stron wynika z liczby wyników i rozmiaru strony. Przykładowe 24 rozmowy dają dwie strony, a sześć rozmów jedną. Na telefonie zrzuty pokazują otwartą rozmowę.

## Granice pilota

Przed odbiorem sprawdzić na trwałych danych dwa konta, odebranie uprawnień w trakcie pracy, dostarczenie wiadomości, załączniki oraz wynik powiązań. W edytorze pilota można dołączyć jeden plik do 5 MB. Przeładowanie strony usuwa lokalny tekst. Obsługa zapisanych szkiców i rozbudowana edycja pozostają w zakresie UX6. Wspólne stany W09, w tym etykiety, odłożenie i zamykanie, wymagają osobnego odbioru. Pilot nie zastępuje głównego klienta.
