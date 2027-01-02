# UX12d · Usługi i utrzymanie

[Roadmapa](../../roadmap.md) · [Inwentaryzacja](../ux-ekrany.md#ux12d) · [Zakres U5–U8](../ustawienia.md) · [Kod pilota](../../../frontend/public/crm/services.js)

Właściciel lub administrator otwiera **Usługi** w pilocie CRM pod `/crm/#network`. Na telefonie zakładki zawijają się, szczegóły przechodzą pod listę. Wejście panelu, podgląd i alerty mają krótkie animacje respektujące ograniczenie ruchu.

**Odbiór 1:1 pozostaje otwarty.** Wszystkie 14 makiet powstało w generatorze przed wdrożeniem. Obok każdej widnieje osobny zrzut z przeglądarki. Porównanie 1584 × 993 bez skalowania liczy piksele, w których różnica przekracza 40 w przynajmniej jednym kanale RGB. Wynik nie mierzy kompletności funkcji. Żadna para nie jest identyczna. Do dopracowania pozostają położenie kolumn, krój pisma, wysokość wierszy i kontrolki natywne. Na 52, 56 i 57 w ciemnym motywie generator zachował zaproszenie osoby. W aplikacji jest tam „Odśwież”. Widoki prezentują rzeczywiste znaczenie odpowiedzi API, dlatego zapis kopii i stan manifestu mają osobne oznaczenia.

### 51 · Sieć i usługi publiczne

|Motyw|Makieta|Chromium|Pełny ekran telefonu|Różnica na komputerze|
|---|---|---|---|---:|
|Jasny|[![Makieta 51](./51-light.png)](./51-light.png)|[![Pilot 51](render/51-light-desktop.png)](render/51-light-desktop.png)|[390 px](render/51-light-390.png)|6,55%|
|Ciemny|[![Makieta 51](./51-dark.png)](./51-dark.png)|[![Pilot 51](render/51-dark-desktop.png)](render/51-dark-desktop.png)|[390 px](render/51-dark-390.png)|7,19%|

### 52 · Certyfikaty TLS

|Motyw|Makieta|Chromium|Pełny ekran telefonu|Różnica na komputerze|
|---|---|---|---|---:|
|Jasny|[![Makieta 52](./52-light.png)](./52-light.png)|[![Pilot 52](render/52-light-desktop.png)](render/52-light-desktop.png)|[390 px](render/52-light-390.png)|6,30%|
|Ciemny|[![Makieta 52](./52-dark.png)](./52-dark.png)|[![Pilot 52](render/52-dark-desktop.png)](render/52-dark-desktop.png)|[390 px](render/52-dark-390.png)|6,53%|

### 53 · Rezygnacja

|Motyw|Makieta|Chromium|Pełny ekran telefonu|Różnica na komputerze|
|---|---|---|---|---:|
|Jasny|[![Makieta 53](./53-light.png)](./53-light.png)|[![Pilot 53](render/53-light-desktop.png)](render/53-light-desktop.png)|[390 px](render/53-light-390.png)|6,09%|
|Ciemny|[![Makieta 53](./53-dark.png)](./53-dark.png)|[![Pilot 53](render/53-dark-desktop.png)](render/53-dark-desktop.png)|[390 px](render/53-dark-390.png)|6,40%|

### 54 · Stan systemu

|Motyw|Makieta|Chromium|Pełny ekran telefonu|Różnica na komputerze|
|---|---|---|---|---:|
|Jasny|[![Makieta 54](./54-light.png)](./54-light.png)|[![Pilot 54](render/54-light-desktop.png)](render/54-light-desktop.png)|[390 px](render/54-light-390.png)|6,51%|
|Ciemny|[![Makieta 54](./54-dark.png)](./54-dark.png)|[![Pilot 54](render/54-dark-desktop.png)](render/54-dark-desktop.png)|[390 px](render/54-dark-390.png)|8,31%|

### 55 · Kopie zapasowe

|Motyw|Makieta|Chromium|Pełny ekran telefonu|Różnica na komputerze|
|---|---|---|---|---:|
|Jasny|[![Makieta 55](./55-light.png)](./55-light.png)|[![Pilot 55](render/55-light-desktop.png)](render/55-light-desktop.png)|[390 px](render/55-light-390.png)|6,56%|
|Ciemny|[![Makieta 55](./55-dark.png)](./55-dark.png)|[![Pilot 55](render/55-dark-desktop.png)](render/55-dark-desktop.png)|[390 px](render/55-dark-390.png)|9,02%|

### 56 · Odtwarzanie

|Motyw|Makieta|Chromium|Pełny ekran telefonu|Różnica na komputerze|
|---|---|---|---|---:|
|Jasny|[![Makieta 56](./56-light.png)](./56-light.png)|[![Pilot 56](render/56-light-desktop.png)](render/56-light-desktop.png)|[390 px](render/56-light-390.png)|6,89%|
|Ciemny|[![Makieta 56](./56-dark.png)](./56-dark.png)|[![Pilot 56](render/56-dark-desktop.png)](render/56-dark-desktop.png)|[390 px](render/56-dark-390.png)|7,97%|

### 57 · Aktualizacje

|Motyw|Makieta|Chromium|Pełny ekran telefonu|Różnica na komputerze|
|---|---|---|---|---:|
|Jasny|[![Makieta 57](./57-light.png)](./57-light.png)|[![Pilot 57](render/57-light-desktop.png)](render/57-light-desktop.png)|[390 px](render/57-light-390.png)|6,71%|
|Ciemny|[![Makieta 57](./57-dark.png)](./57-dark.png)|[![Pilot 57](render/57-dark-desktop.png)](render/57-dark-desktop.png)|[390 px](render/57-dark-390.png)|7,85%|

## Co można sprawdzić

|Trasa po /crm/|Działanie|Granica|
|---|---|---|
|#network|Konfiguracja, test API oraz HTTPS z CRM, inicjalizacja i pobieranie zaległych zdarzeń przy pauzie|Sygnał synchronizacji pochodzi z CRM. Test nie potwierdza dostępności z każdej sieci.|
|#tls|Wybór hosta, kontrola, wydanie lub odnowienie, własny PEM i zmiana tokenu DNS, stan zadań i zaległy TXT|Wymaga agenta certyfikatów. Przyjęcie zadania wymaga późniejszego sprawdzenia wyniku.|
|#unsubscribe|Lokalny podgląd języków, potwierdzenia, nieważnego linku, ponownego użycia i anulowania|Teksty z public-service/preferences/pages.py. Publiczny formularz działa osobno. Podgląd nie wysyła decyzji.|
|#health|Sygnały usług, błędy synchronizacji, zajętość, zbiorczy raport JSON, ustawienia limitu i retencji dla właściciela|Raport pomija identyfikatory skrzynek i nazwy folderów.|
|#backups|Potwierdzenia z prywatnej instancji, lokalne porównanie dwóch manifestów, instrukcja|Archiwa i klucze zostają na hostach.|
|#restore|Kontrola pary, pauzy, odbiornika i prób wysłania, ręczna lista uzgodnień|Próba izolowana i właściwe odtwarzanie wymagają operatora. Lista nie odblokowuje wysyłki.|
|#updates|Wersja CRM, lokalny plan JSON z datą i czasem trwania. Globalna pauza wymaga potwierdzenia i obejmuje działające kampanie.|Plan nie jest harmonogramem. Operator sprawdza pakiet i uruchamia instalację na hoście.|

## Manifesty po świeżej kopii

Na obu hostach po operacji `backup` w oknie serwisowym, przed zmianą fazy instalacji, uruchom poniższy odczyt. Wskaż lokalny katalog instalacji i wspólny, unikalny identyfikator pary. Zapisz wyniki oddzielnie. Klucze odzyskiwania przechowuj osobno. Operacja tworzenia kopii zatrzymuje procesy zapisu.

```sh
python3 installer/backup_manifest.py --directory DIR --pair ID > manifest.json
```

Skrypt porównuje SHA-256 archiwum z lokalnym stanem i zapisuje tylko schemat, rolę, zadany identyfikator, wersję, rozmiar i sumę. Panel czyta JSON do 4 KB na urządzeniu, sprawdza format, role, zgodność identyfikatorów i wersji oraz różne sumy. W pamięci pilota przechowuje tylko metadane do wyczyszczenia lub przeładowania. Zgodność pól nie dowodzi autentyczności plików, poprawnego odszyfrowania ani spójności decyzji odbiorców. Wymagane są próba odtworzenia oraz uzgodnienie rezygnacji i prób wysyłki.

## Powtarzalne próby

```sh
python3 installer/test_backup_manifest.py
cd frontend
node tests/visual/ux12d.cjs
UX12D_MOBILE=1 node tests/visual/ux12d.cjs
node tests/visual/ux12d-diff.cjs
```

Chromium z danymi syntetycznymi. Sprawdzono szerokości 320, 360, 390, 768, 900, 1024, 1100, 1440, 1584, 1920, 2560 i 3840 px w obu motywach. Osobno przełączono kolory systemu przy ograniczonym ruchu na 320 px. Testy obejmują m.in. odmowę dostępu, błąd HTTPS, ponowne uwierzytelnienie przy TLS, zmianę języka, pobranie raportu, konflikt manifestów, blokadę listy, eksport planu i potwierdzaną pauzę. Test skryptu sprawdza obie role i odrzucenie zmienionego archiwum. Bez migracji i operacji na instalacji produkcyjnej.

W U5–U8 pozostają m.in. szczegółowa kolejka zdarzeń, test zewnętrznego celu kopii, historia archiwów, automatyczny wynik próby odtworzenia, wersja odbiornika i postęp instalacji. UX13 obejmie dalsze próby dostępności i odbiór wizualny.
