# UX12c · Zespół i audyt

02.01.2027 · [Roadmapa](../../roadmap.md) · [Inwentaryzacja](../ux-ekrany.md#ux12c) · [Wymagania U4](../ustawienia.md) · [Zespół](../../../frontend/public/crm/team.js) · [Audyt](../../../frontend/public/crm/team-audit.js) · [Dostęp do skrzynek](../../../backend/accounts/team_control.py)

W menu pilota CRM wybierz **Zespół** jako właściciel lub administrator. Wybór osoby przechodzi między zakładkami Osoby i Role. Zestawienie i panel szczegółów są obok siebie od 900 px. Na telefonie wybór osoby lub zdarzenia przenosi do szczegółów pod listą. Systemowe ograniczenie animacji wyłącza przejścia panelu, dialogów i podglądu zmian.

## Porównanie

Kliknięcie miniatury otwiera plik w pełnej rozdzielczości. Porównanie obejmuje 1584 × 993 px bez skalowania. Piksel liczy się raz, gdy różnica w którymkolwiek kanale RGB przekracza 40. Wynik nie określa procentu wykonania. **Żadna z sześciu par nie jest identyczna**. Przy odbiorze trzeba porównać zwłaszcza odstępy w panelu dostępu, wysokość wierszy praw i grubość liter. Odrębnych makiet telefonu nie zatwierdzano.

### 48 · Organizacja i zespół

|Motyw|Makieta|Chromium|Pełny ekran telefonu|Różnica na komputerze|
|---|---|---|---|---:|
|Jasny|[![Makieta 48](./48-light.png)](./48-light.png)|[![Pilot 48](render/48-light-desktop.png)](render/48-light-desktop.png)|[390 px](render/48-light-390.png)|5,94%|
|Ciemny|[![Makieta 48](./48-dark.png)](./48-dark.png)|[![Pilot 48](render/48-dark-desktop.png)](render/48-dark-desktop.png)|[390 px](render/48-dark-390.png)|6,64%|

### 49 · Role i uprawnienia

|Motyw|Makieta|Chromium|Pełny ekran telefonu|Różnica na komputerze|
|---|---|---|---|---:|
|Jasny|[![Makieta 49](./49-light.png)](./49-light.png)|[![Pilot 49](render/49-light-desktop.png)](render/49-light-desktop.png)|[390 px](render/49-light-390.png)|5,49%|
|Ciemny|[![Makieta 49](./49-dark.png)](./49-dark.png)|[![Pilot 49](render/49-dark-desktop.png)](render/49-dark-desktop.png)|[390 px](render/49-dark-390.png)|6,51%|

### 50 · Dziennik audytu

|Motyw|Makieta|Chromium|Pełny ekran telefonu|Różnica na komputerze|
|---|---|---|---|---:|
|Jasny|[![Makieta 50](./50-light.png)](./50-light.png)|[![Pilot 50](render/50-light-desktop.png)](render/50-light-desktop.png)|[390 px](render/50-light-390.png)|5,25%|
|Ciemny|[![Makieta 50](./50-dark.png)](./50-dark.png)|[![Pilot 50](render/50-dark-desktop.png)](render/50-dark-desktop.png)|[390 px](render/50-dark-390.png)|6,21%|

## Obsługa

|Widok|Co sprawdzić|
|---|---|
|`/crm/#people`|Wyszukaj osobę po loginie lub roli. Sprawdź konto, ostatnie logowanie i skrzynki. Nadaj dostęp, zmień go lub odbierz. Zmiany skrzynek zapisują się łącznie. Zaproszenie pokazuje kod do skopiowania tylko raz. Można je ponowić lub cofnąć zgodnie z uprawnieniami.|
|`/crm/#roles`|Zmień rolę lub zaznacz dodatkowy eksport. Podgląd pokazuje dodatnie i ujemne zmiany, źródło praw i stan skrzynek. Cofnij przywraca stan wyjściowy. Właściciel oraz własne konto są tylko do odczytu. Administrator nie edytuje innych administratorów.|
|`/crm/#audit-log`|Szukaj po loginie, kodzie czynności lub identyfikatorze. Filtry obejmują zakres dni w strefie przeglądarki, login, kod oraz identyfikator. Z panelu szczegółów przejdź do zdarzeń tego wykonawcy lub identyfikatora. Strona zawiera do 100 wpisów.|

## Granice działania

- Baza wymusza jedną organizację na instalację. Uprawnienia i rolę sprawdza serwer. Panel pokazuje nazwy skrzynek, którymi zalogowany administrator może zarządzać. Liczba wszystkich przydziałów osoby może być większa.
- Zapis roli kończy sesje edytowanej osoby. Konflikt wersji lub zmieniony przydział wymaga odświeżenia. Podgląd praw dotyczy wbudowanych ról i eksportu. Własne definicje ról pozostają w U4.
- Zaproszenia są przekazywane ręcznie. Przed wyłączeniem konta panel ponownie pobiera liczbę otwartych zadań i szans. Zmiana właściciela spraw wymaga oddzielnej operacji w sprzedaży. Przekazanie własności organizacji pozostaje w dotychczasowym panelu.
- Źródło zdarzenia pochodzi z prefiksu kodu. Filtr obiektu porównuje sam identyfikator, który może też występować w innych modułach. Kod `membership.changed` obejmuje także zmiany aktywności i eksportu. Wpis nie zawiera poprzednich wartości.

## Odtworzenie testów

Po instalacji zależności i Chromium wykonaj z katalogu frontend

```sh
node tests/visual/ux12c.cjs
node tests/visual/ux12c-diff.cjs
UX12C_MOBILE=1 node tests/visual/ux12c.cjs
```

[Playwright](../../../frontend/tests/visual/ux12c.cjs) sprawdza 320, 360, 390, 768, 900, 1024, 1100, 1440, 1584, 1920, 2560 i 3840 px w obu motywach. Osobny przebieg na 320 px zmienia kolory systemu przy ograniczonym ruchu. Dane i odpowiedzi API są syntetyczne. Sprawdzono potwierdzenie tożsamości, usunięcie kodu z dialogu, cofnięcie zaproszenia, podgląd spraw, zapis przydziałów, konflikt wersji, filtrowanie i odmowę dostępu do trzech adresów. Ponownie przeszły scenariusze UX5–UX12b.

[Testy Django](../../../backend/tests/test_identity.py) sprawdzają m.in. odmowę odczytu zwykłemu użytkownikowi, granice widoczności skrzynek, zakaz wysyłania dla roli odczytu, odrzucenie nieaktualnych danych i brak częściowego zapisu. Bez migracji bazy.

### Dodatkowa próba W18 · odebranie roli w innej sesji

Dla wszystkich trzech widoków sprawdzono w Chromium powrót do karty po zmianie roli administratora na odczyt. Po ponownej weryfikacji sesji panel usunął dane i wyświetlił logowanie. Administrator nie mógł zaprosić kolejnego administratora. Długi login i adres skrzynki nie poszerzyły strony przy 320, 390, 900 ani 1440 px. Próba korzystała z symulowanych odpowiedzi sesji.

Aby powtórzyć tę próbę w osobnej kopii skryptu Playwright, zastąp przebieg od `if(mobile)await page.setViewportSize` do miejsca przed `assert.deepEqual(errors,[])` poniższym fragmentem i uruchom kopię z katalogu frontend.

```js
 members[0].username='a'.repeat(140)+'@test.pl'
 boxes[0].email='z'.repeat(64)+'@test.pl'
 user.role='admin'
 for (const h of ['people','roles','audit-log']){
  user.role='admin'
  await page.goto('http://localhost/crm/#'+h)
  await page.reload()
  await loc('.uxC .info9').waitFor()
  for (const width of [320,390,900,1440]){
   await page.setViewportSize({width,height:780})
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0)
  }
  if(h==='people'){
   await act('invite')
   assert.equal(await page.locator('dialog option[value=admin]').count(),0)
   await page.keyboard.press('Escape')
   await done()
  }
  user.role='viewer'
  await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
  await page.getByText('Sesja zakończona. Zaloguj się ponownie.').first().waitFor()
  assert.equal(await page.locator('.uxC').count(),0)
  console.log(h,'long names + role loss on focus OK')
 }
```

### Kontrast przy zmianie motywu

W kontroli dostępności ustawień ogólnych GitHub wykrył mieszanie tekstu i tła dwóch motywów podczas przejścia. W [stylach aplikacji](../../../frontend/src/appearance.css) zmiana kolorów tekstu i tła jest teraz równoczesna. Zachowano animacje obramowań, cieni, paneli i zaznaczenia. Dodatkowy [test przejścia](../../../frontend/tests/visual/ux12c-theme.cjs) sprawdza próbkę widoku w Chromium z arkuszami aplikacji. Polecenie `node tests/visual/ux12c-theme.cjs` uruchomione z katalogu frontend porównuje kolory podczas 48 klatek z końcowymi kolorami motywu. Pełny test dostępności ustawień nadal działa osobno w GitHub Actions.
