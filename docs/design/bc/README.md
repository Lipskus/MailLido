# MailLido · B + C

> [Current visual review: original B + C image boards](../generator/README.md). Previous HTML studies document coverage only. Visual acceptance is pending.

Selected direction: emerald horizontal navigation and right-hand context from B, compact records and local navigation from C. Full screen review pending. Static design proposals only. [Experience contract](../../restart/experience.md) · [Earlier studies](../r1/README.md)

01–34 map to the original inventory; 35–60 cover additional flows. Open any numbered link at full resolution. The public pages have no private navigation. The phone keyboard is illustrated, not a device test.

## CRM i kampanie

![Overview](preview-1.png)

[01 Dzisiaj](01.png) · [02 Kontakty](02.png) · [03 Anna Nowak](03.png) · [04 Import kontaktów](04.png) · [05 Kampanie](05.png) · [06 Partnerzy DACH](06.png) · [07 Edytor kampanii](07.png) · [08 Partnerzy DACH](08.png) · [09 Partnerzy DACH](09.png)

## Rozmowy, sprzedaż i raporty

![Overview](preview-2.png)

[10 Dystrybutorzy PL](10.png) · [11 Rozmowy](11.png) · [12 Kosz](12.png) · [13 Sprzedaż](13.png) · [14 Oferta dla Northline](14.png) · [15 Raporty](15.png) · [16 Skrzynki pocztowe](16.png) · [17 Dodaj skrzynkę](17.png) · [18 Profil nadawcy](18.png)

## Administracja i dostęp

![Overview](preview-3.png)

[19 Zespół i dostęp](19.png) · [20 Usługi publiczne](20.png) · [21 Kopie i odtwarzanie](21.png) · [22 Zaloguj się](22.png) · [23 Pierwsze uruchomienie](23.png) · [24 Zrezygnować z wiadomości?](24.png) · [25 Rozmowy · ciemny motyw](25.png) · [26 Odpowiedź mobilna](26.png) · [27 Ustawienia ogólne](27.png)

## Organizacja pracy

![Overview](preview-4.png)

[28 Wykluczenia](28.png) · [29 Dziennik zdarzeń](29.png) · [30 Firmy](30.png) · [31 Grupy i segmenty](31.png) · [32 Kalendarz](32.png) · [33 Pola własne](33.png) · [34 Stany interfejsu](34.png)

## Korespondencja i konta

![Overview](preview-5.png)

[35 Połącz konto](35.png) · [36 Odłącz konto Microsoft](36.png) · [37 Współpraca w regionie DACH](37.png) · [38 Nowa wiadomość](38.png) · [39 Szablony wiadomości](39.png) · [40 Scal kontakty](40.png) · [41 Powiązania z firmami](41.png) · [42 Zaproszenie do zespołu](42.png)

## Bezpieczeństwo i utrzymanie

![Overview](preview-6.png)

[43 Weryfikacja dwuetapowa](43.png) · [44 Odzyskaj dostęp](44.png) · [45 Załącznik w kwarantannie](45.png) · [46 Niepewny wynik SMTP](46.png) · [47 Przekaż własność](47.png) · [48 Weryfikacja kopii](48.png) · [49 Wymień certyfikat TLS](49.png) · [50 Aktualizacje](50.png)

## Rezygnacja i pierwsze kroki

![Overview](preview-7.png)

[51 Rezygnacja zapisana](51.png) · [52 Rezygnacja jest już aktywna](52.png) · [53 Nieprawidłowy link](53.png) · [54 Nie zapisano decyzji](54.png) · [55 Potwierdź logowanie](55.png) · [56 Sesja wygasła](56.png) · [57 Logowanie wstrzymane](57.png) · [58 Witaj w MailLido](58.png) · [59 Import częściowy](59.png) · [60 Nowe zadanie](60.png)

## Reproduction

Install the existing frontend dependencies with npm ci in frontend. From this directory run `node render.cjs` then `node gallery.cjs` with CHROMIUM set to the browser executable. Rendering uses the common R1 helpers, the brand assets and harbour.png. Browser and system font versions can affect geometry. The size checks do not replace design review.
