---
name: system-design
description: Projektuj lub oceniaj architekturę aplikacji, bibliotek, usług i narzędzi. Ustalaj odpowiedzialność modułów, źródła prawdy, granice zaufania, koszty, skalowanie, przejście ze starej wersji i plan diagnozy wydajności. Pomiń przy korekcie tekstu, stylu, samym projekcie wizualnym lub opisie jednego wywołania bez decyzji o podziale systemu. Software architecture, trade-offs, performance diagnosis.
---

# Wybierz architekturę na podstawie zadania

## Odtwórz jedną rzeczywistą drogę

Rozpoznaj odbiorcę, skutek, wielkość danych, środowisko i najdroższą awarię. Przejdź istniejącą operację od wejścia przez reguły i zapis do odczytu wyniku. W zastanym projekcie znajdź miejsca użycia, testy, pliki wdrożeniowe i format danych. Oddziel ustalenia od hipotez. Bez pomiaru nie zakładaj, który element jest wąskim gardłem.

## Wyznacz odpowiedzialność

Dla każdej istotnej decyzji ustal jeden moduł egzekwujący regułę, źródło prawdy, dozwolonego autora zapisu i odbiorców. Odnotuj kopie, widoki i cache oraz sposób ich odświeżenia. Sprawdź, co dzieje się po zmianie roli, przerwaniu i równoczesnym zapisie.

Rozróżnij moduł kodu, proces, granicę uprawnień i jednostkę wdrożenia. Zacznij od najprostszego wariantu pasującego do istniejącego stosu. W bibliotece zachowaj interfejs wywołującego, sposób iteracji i odpowiedzialność za zasoby. Wydzielenie procesu uzasadnij mierzalną potrzebą izolacji, niezależnej skali, niezawodności lub dystrybucji. Nie dodawaj sieci do lokalnego zadania bez powodu.

Przy decyzji z istotnym kosztem porównaj stan obecny z minimalną zmianą. Sprawdź skutki dla instalacji, obsługi awarii, migracji, prywatności i osoby utrzymującej system. Wskaż warunek, po którym warto wrócić do odłożonego wariantu.

## Przy spowolnieniu najpierw ustal punkt odniesienia

1. Zamroź wersję, sprzęt, rozkład danych i scenariusz. Porównaj małą i reprezentatywnie dużą próbę, rozdziel pierwsze i kolejne uruchomienia. Określ czas do użytecznego wyniku oraz koszt pamięci i I/O.
2. Rozłóż pomiar na źródło danych, liczbę operacji, kolejki, przetwarzanie, wielkość wyniku i prezentację. Rozpatrz kilka przyczyn. Dla każdej wskaż, jaki wynik ją podważy.
3. Zmień jeden element potwierdzony pomiarem. Powtórz serię w tych samych warunkach, porównaj rozkład czasów, wartości skrajne, koszt i poprawność danych. Bez uruchomienia oddaj plan pomiaru, nie obietnicę przyspieszenia.

## Oddaj decyzję odpowiednią do skali

Podaj wybraną granicę, uzasadnienie, koszt odrzuconej alternatywy, pierwszą sprawdzalną zmianę i drogę wycofania. Dla istniejących klientów zaplanuj okres współpracy wersji. Przy zleceniu wdrożenia wykonaj zmianę i zweryfikuj zachowanie na starym oraz nowym wejściu. Przy samym projekcie wskaż test odbioru. Szczegóły protokołu oprzyj na tych samych właścicielach i regułach.
