# Dzisiaj · finalne makiety A + C

02.01.2027 · [A2 w specyfikacji](../praca.md) · [Roadmapa](../../roadmap.md) · [Kontakty ciemne](../makieta-ciemna.png) · [Kontakty jasne](../makieta-jasna.png)

[Pilot UX4 · makiety, zrzuty i próby](ux4/README.md)

Adam wybrał kolejkę A z edytorem C. Oba obrazy pokazują stan po wybraniu „Odpowiedz”. Widać wszystkie dziewięć spraw, zaznaczoną wiadomość od Marty i niewysłany szkic. Dane są przykładowe.

## Motyw ciemny

![Dzisiaj z otwartą odpowiedzią do Marty w ciemnym motywie](dzisiaj-ciemny.png)

## Motyw jasny

![Dzisiaj z jasnym menu i tym samym szkicem](dzisiaj-jasny.png)

## Zachowanie i kryteria odbioru UX4

- Po wybraniu sprawy pokazać podgląd jak w A. „Odpowiedz” rozwija edytor w panelu, zwija historię i przenosi fokus do treści. „Wyślij odpowiedź” jest wtedy jedyną główną akcją.
- Rozwinąć edytor w 180 ms bez przesuwania kolejki. Przy ograniczeniu ruchu zmienić stan od razu. Powrót do podglądu przywraca fokus na „Odpowiedz”. Przed odrzuceniem zmienionego szkicu poprosić o potwierdzenie.
- Zachować wspólną siatkę obu motywów według ciemnej makiety. Na jasnym PNG granica panelu wypada około 22 px dalej w lewo. Przy przełączaniu motywu zachować pozycję panelu, zaznaczenie, szkic i kursor.

## Historia wyboru · trzy koncepcje

Jest 09:12. Adam ma dwie zaległe sprawy. O 09:08 Marta z Nordline poprosiła o przełożenie prezentacji na piątek na 11:00. Adam powinien odpowiedzieć do 10:00.

Wybraliśmy **A** jako ekran startowy. Pokazuje zaległości, rozmowy i terminy w jednym miejscu. Wybrany wiersz otwiera szczegóły tak jak w Kontaktach. Z wariantu C przejęliśmy edytor otwierany po kliknięciu „Odpowiedz”.

## A · Kolejka spraw

![Lista spraw z zaznaczoną wiadomością i historią kontaktu po prawej](dzisiaj-A-kolejka.png)

Adam wybiera Martę, sprawdza poprzedni kontakt i odpowiada z panelu. Po zamknięciu panelu wraca do tego samego wiersza. Łatwo porównać pilność spraw, trudniej dostrzec dłuższą przerwę między spotkaniami.

## B · Plan dnia

![Oś czasu z linią bieżącej godziny i sprawami po prawej](dzisiaj-B-plan.png)

Najlepszy wybór, gdy dzień wyznaczają spotkania. Adam widzi wolne okno przed rozmową o 10:30 i może odpowiedzieć z prawego panelu. Sprawy bez godziny są mniej widoczne. Przed prototypem trzeba zastąpić blok 09:08–10:00 znacznikiem „Odpowiedz do 10:00”. Godzina odbioru należy do wiadomości. Piątkowy termin czeka na potwierdzenie.

## C · Rozmowa

![Otwarta odpowiedź do Marty i boczna lista zobowiązań](dzisiaj-C-rozmowa.png)

Warto wybrać ten układ, gdy większość pracy to obsługa poczty. Adam pisze odpowiedź w głównym obszarze i przechodzi do następnej rozmowy. Pozostałe sprawy mają mniej miejsca. W edycji przycisk „Odpowiedz” powinien zniknąć, żeby jedyną główną akcją było „Wyślij odpowiedź”.

## Próba w prototypie

- Zacząć w „Moje”. Zachować licznik „Nieprzypisane” i pokazywać „Zespół” zgodnie z uprawnieniami. Przy opóźnieniu odbioru wyświetlić czas ostatniej udanej synchronizacji.
- Sprawdzić, czy użytkownik odnajdzie obie zaległości i odróżni termin odpowiedzi od terminu prezentacji bez otwierania innego modułu.
- Otworzyć wiadomość, zacząć pisać, przejść do zaległości i wrócić. Szkic, pozycja listy i zaznaczenie mają pozostać. Sam odczyt nie zamyka sprawy.
- Na telefonie otworzyć szczegóły na całym ekranie i po powrocie przywrócić fokus. Zaznaczenie i panel animować jak w Kontaktach, z wyłączeniem ruchu przy prefers-reduced-motion.

Wykonane próby pilota opisuje raport UX4. Odbiór 1:1 pozostaje otwarty.
