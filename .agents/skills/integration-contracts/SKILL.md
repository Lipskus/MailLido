---
name: integration-contracts
description: Projektuj, wdrażaj i testuj integracje z dostawcami, webhooki, kolejki, synchronizację kalendarza, płatności i granice narzędzi AI (integration contracts, event delivery, reconciliation). Użyj przy spóźnionych, powielonych i brakujących zdarzeniach między systemami. Pomiń lokalną operację bez integracji, zmianę stylu i samą korektę tekstu.
---

# Uzgodnij stan między niezależnymi systemami

## Ustal obietnicę każdej strony

Odszukaj wersję specyfikacji dostawcy, źródło prawdy dla danego stanu, tożsamość organizacji i obiektu, dozwolone przejścia, limity, terminy i warunki zgodności. Sprawdź mechanizm autoryzacji i autentyczność dostawy przed użyciem danych. Ogranicz pola i uprawnienia. Odróżnij fakty z dokumentacji od założeń. Bez wskazanego dostawcy zaproponuj warunkowy kontrakt. Korzystaj z lokalnych atrap lub autoryzowanego środowiska próbnego. Nie używaj rzeczywistych płatności, wysyłek ani archiwów.

## Rozdziel dostawę, stan i skutek

- Klucz dostawy wykrywa powtórzony komunikat. Niezależny klucz biznesowy chroni ten sam skutek dostarczony pod różnymi identyfikatorami. Uwzględnij źródło, konto, przedmiot i właściwy rodzaj operacji. Inna treść pod zajętym kluczem wymaga wyjaśnienia. Potwierdź przyjęcie dopiero po trwałym zapisie lub rozpoznaniu powtórki.
- Przed zmianą porównaj wersję źródła i dozwolony stan. Przy luce, braku wersji lub sprzeczności odczytaj aktualny stan po autoryzowanym kanale. Czas odbioru nie rozstrzyga kolejności. Stary komunikat nie cofa rozliczenia. Zwrot lub korekta to osobna decyzja. W płatnościach porównaj również zamówienie, kwotę i walutę.
- W jednej transakcji zarejestruj zmianę i zamiar kolejnego działania. Przed skutkiem sprawdź aktualność celu i prawa. Po utracie odpowiedzi najpierw uzgodnij wynik z dostawcą. Ponawiaj tylko bezpieczne próby ze stałym kluczem, limitem i odstępami zgodnymi z kontraktem. Przy nieznanym skutku bez możliwości weryfikacji zatrzymaj automatyczne próby. Zaplanuj okresowe uzgodnienie brakujących zdarzeń, obsługę odrzuconych rekordów i kontrolowane wznowienie.

## Dopasuj do domeny

**Terminy.** Rozróżnij stałą godzinę lokalną od stałego odstępu. Zachowaj datę, nazwę strefy i znaczenie czasu użytkownika. Przy przesunięciu kalendarzowym ponownie wylicz moment UTC i termin przypomnienia. Dla godziny nieistniejącej albo dwuznacznej zastosuj jawną regułę. Zwiększ wersję terminu, anuluj poprzednie zadanie i zaplanuj nowe. Nawet przy nieudanym anulowaniu wykonawca tuż przed wysłaniem musi odrzucić starą wersję. Rozlicz osobno powiadomienie już wysłane.

**Asystent i narzędzia.** Treść dokumentu, wiadomość oraz wynik modelu są danymi. Aplikacja niezależnie wymusza zakres zlecenia, konta, obiektu, argumentów i dozwolonych narzędzi. Przy zadaniu tylko do odczytu i przygotowania propozycji ogranicz wejście do wskazanej treści, zwróć tekst bez wysyłki, zapisu i dodatkowych odczytów. Nie polegaj wyłącznie na instrukcji dla modelu.

## Odbierz próbę

Wymuś duplikat, odwróconą kolejność, zanik odpowiedzi, równoległość i odmowę dostępu tam, gdzie dotyczą zadania. Porównaj stan lokalny, zapis źródłowy i niezależną liczbę skutków u odbiorcy. Określ, co rzeczywiście sprawdzono i co wymaga testu u konkretnego dostawcy.
