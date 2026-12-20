STOLIK
Gry karciane w przeglądarce, solo: brakujących graczy zastępują boty. Każda gra to jeden plik HTML bez konta (Brydż: strona i dwa pliki wątków).

czwarty/     brydż (własny opis: czwarty/README.txt)
gry/         pozostałe gry: sam zestaw zasad i opis ekranu, jeden plik na grę; spis.js = kolejność na stronie głównej
wspolne/     stol.js (przebieg, ekran, cofanie, zapis, podpowiedź; opis pól gry na górze pliku), bot.js (jeden bot do wszystkich gier),
             lewy.js (gry lewowe), licytacja.js (odzywki, punktacja półbrydża, wycena ręki i wnioski z cudzych odzywek dla bota), karty.js, los.js, ekran.js i styl.css (także dla Czwartego), gra.html (wzór strony)

Kolekcje Muminki i All In: spec/ (osobne strony dist/mumin/, dist/allin/). Adaptacja (wersja tematyczna gry z kolekcji głównej): w pliku zasad sekcja "Zmiany względem pierwowzoru (nazwa, plik)" przed "Skąd te liczby"; zmiana zasad adaptacji albo pierwowzoru = poprawić tę sekcję. Budowa: node spec/build.mjs [mumin|allin] [id...]; testy: SPEC=mumin node test/gry.mjs [id], tak samo diagnoza.mjs i ekran.mjs (npm test uruchamia wszystko); testy szczegółowe test/spec-<id>.mjs.
Budowa:  npm ci ; node build.mjs [id...]      -> dist/<id>/index.html, dist/index.html (spis), dist/sw.js
Strona główna: filtry (czas, tryb, osoby, mechanika, ocena), „?” = legenda skrótów mechanik (z linii „Mechaniki” w info/_spis.txt, wstrzykiwana przez build.mjs); moja ocena gry 0-5 gwiazdek tylko lokalnie (localStorage stolik-oceny, bez eksportu).
Aplikacja (PWA): jedna na cały Stolik, manifest.webmanifest + ikony/ (ikona.svg; PNG 192 i 512 z niej przez Chrome), start ze spisu; bez internetu: sw.js.
Testy:   npm test                             każda gra: zasady, karty się zgadzają, bot i ekran nie znają cudzych kart, mecz się kończy, bot lepszy od losowego
         node test/ekran.mjs [id...]          Chrome: klikanie całych rozdań, rozmiary ekranów, kontrast; KAT=katalog zrzutów, N=rozdań, ADRES=https://...
         node test/historia.mjs               wstecz i ×: podstrona Menu -> Menu, Menu na wejściu -> spis (nie przez stół), Menu przy stole -> stół; linki w zasadach
         test/gra-<id>.mjs                    przykłady z zasad danej gry (uruchamia je npm test)

Bot: losuje ukryte karty zgodnie z tym, co widać z jego miejsca, i rozgrywa z nich drzewo (ISMCTS).
     Licytacja: sam ISMCTS przelicytowuje (rywale w próbach licytują na oślep, partnera uważa za losową rękę). Dlatego w grach z licytacją:
     odzywki ograniczone wyceną ręki (regresja lew z szybkich dogrywek, wagi w pliku gry), a losowanie wybiera z kilku układów ten, który pasuje do odzywek.
     Sprawdzian: ile kontraktów boty wykonują między sobą (Półbrydż 60-90%, Skat odchudzony 70%). Zasady gier: katalog gry/ w głównym katalogu, ten sam tekst jest w aplikacji (Menu, Zasady).
Bez drzewa: gra z G.rada(s, los) (bot.js zwraca ją od razu) liczy ruch sama. Poker: gry/poker.js liczy ruch z widoku własnego gracza (pub: jego karty, stół, wpłaty, odkryte karty rywali): szansa Monte Carlo przeciw rękom rywali (zawężonym po podbiciach) i kursy puli, hold'em przed flopem z tabeli Chen. Test: sam widok decyzji nie zmienia się po wymianie cudzych ukrytych kart; siła bota (przeciw losowym, 4 odmiany) i styl (VPIP, rodzaje ruchów) w test/gra-poker.mjs.
Pomoc: przycisk „?” w nagłówku: G.wyjasnij(s) (co znaczy to, co na ekranie) i „Zapytaj Claude'a” (Claude Code z tym repozytorium, w prompcie opis ekranu, przebieg bieżącego rozdania i pytanie; przebieg: przebieg() w stol.js, z T.ruchy: pełne lewy, ruchy z G.opis albo G.jawny(s, r, p), własne; cudze inne jako „ruch niejawny”; po końcu rozdania wszystko, ręce z początku i wynik; link do 7000 znaków, dłuższy bez przebiegu, wtedy Kopiuj), „Zapytaj Gemini” (Gemini nie bierze promptu z linku: kopiuje prompt z pełnym tekstem zasad do schowka i otwiera gemini.google.com/app).
Ruchy botów: dziennik pod stołem (każdy ruch bota, „lewę bierze”), postój z Dalej / Cofnij, gdy s.pauza wzrosła (koniec lewy, koniec tury bota), także przed twoim ruchem. Menu = strona główna gry (ze spisu wchodzi się zawsze do Menu): Wznów, opcje i Nowa gra (przy trwającej z potwierdzeniem), Przebieg rozdania, Zapis gry, Wyniki, Zasady (zamknięcie i wstecz wracają do Menu); pod znacznikami gry, nad przyciskami: Podobne i Wersja tematyczna (wspolne/pokrewne.mjs, linki). Nawigacja jak stos: × i wstecz zdejmują szczyt (podstrona -> Menu, Menu z wejścia -> spis, Menu przy stole -> stół); Wznów -> stół; strona ze stołem to strona grywalna.
Zasady w aplikacji: tekst z gry/*.txt; nazwy plików zasad w tekście (xxx.txt) stają się linkami do strony tej gry z otwartymi zasadami (adres#zasady), dodatek (plik <plik gry>-coś.txt, który nie jest grą, np. tt-polbrydz-ext.txt) jest wklejony pod zasadami swojej gry (#zasady:plik). Mapa linków: zasadyGry w wspolne/pokrewne.mjs, przy budowie.
Diagnoza: node test/diagnoza.mjs [id...]   czy każdy legalny ruch da się wyklikać, i jak często rodzaje ruchów są dostępne i wybierane w partiach szybkich botów (rodzaj z kodu nigdy niedostępny = reguła martwa, jak kupno w dawnym Pograniczu)
ZASADA NACZELNA EKRANU (wszystkie gry): informacja o ruchu bota i o stanie gry ma być pojedyncza i wyczerpująca: w jednym miejscu, raz, ze wszystkim, co się stało (co zagrał, kupił, zabrał, ile to dało). Ruch bota opisuje dziennik pod stołem; nie powtarzać go w środku ani przy graczu.
Twardo: o każdym ruchu nie-gracza gracz ma wiedzieć tyle, co przy prawdziwym stole (kto, czym, w co, z jakim skutkiem; o zakrytej karcie tylko to, że padła). Pilnuje tego test/audyt.mjs w npm test: gra, która coś ukrywa albo powtarza, nie przechodzi.
Sprawdzanie ręczne: node test/audyt.mjs [id...] (podejrzane miejsca: ruch bez wpisu, zakryty, powtórzony na ekranie), node test/dziennik.mjs id (partia jako tekst).
Nowa gra: plik w gry/, wpis w spis.js, test/gra-<id>.mjs z przykładami z zasad.
Publikacja: push do main buduje i testuje wszystko (.github/workflows/stolik.yml).
