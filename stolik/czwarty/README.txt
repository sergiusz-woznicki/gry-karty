CZWARTY
Brydż w przeglądarce: ty (S) i trzy boty. Bez konta; spod adresu, po pierwszym wejściu także bez internetu (sw.js Stolika).

Budowa:  npm install ; node build.mjs            -> dist/index.html (strona), dist/licytacja.js (wątek licytacji z Z3, ok. 4 MB po kompresji serwera), dist/gra.js; wszystkie trzy razem do brydz/
Testy:   npm test                                zasady, zapis, licytacja, bot nie podgląda, kolejka wątków (analiza w tle ustępuje pilnym) (też na GitHubie przed publikacją)
         node test/ekran.mjs rober 12            przeglądarka (Chrome) gra całą grę; [rober|chicago|porownawczy|pojedyncze] [rozdań] [http|adres] [katalog zrzutów], Z=ziarno
         node test/pomoc-ekran.mjs               „?” w roberze i chicago: okno od razu, znaczenia odzywek w tle, potem w pytaniu do Claude'a
         node test/tutor-ekran.mjs               historia, analiza, przegląd, ćwiczenie, GitHub i Claude (atrapy)
         node test/porownawczy-ekran.mjs         cały mecz porównawczy, boczne stoły i przegląd ich gry
         node test/nowa-ekran.mjs                Nowa gra pyta, gdy trwa inna gra
         node test/motyw.mjs                     jasny i ciemny: przełącznik, kontrast tekstu
         node test/rozmiary.mjs                  13 rozmiarów ekranu, każdy etap: wszystko widać bez przewijania
         node test/malpa.mjs 400 1               klikanie na oślep, także w oknach i gdy boty myślą
         node test/offline.mjs                   bez internetu i aktualizacja po odświeżeniu; [adres]
         node test/tutor.mjs 6                   analiza i opis dla Claude'a w Node
         node test/narzedzia.mjs                 narzędzia tutora na przykładzie test/opis.txt (też w npm test)
         node test/boczne.mjs 24 16              boczne stoły: siła i czas (rozdań, losowań na kartę); krótka wersja w npm test
         node test/sam.mjs 40 1                  cztery boty licytują
         node test/gracz.mjs gra 20 400          cztery boty grają (ms na kartę); "dziwny 150": człowiek licytuje poza systemem

src/gra.js        zasady: rozdanie, licytacja, lewy, zapis
src/systemy/      systemy licytacyjne (SAYC, 2/1, Wspólny Język, Naturalny (Jassem); wybór w menu); nowy system = plik z funkcjami z index.ts + wpis tam i w SYSTEMY_LISTA w app.js.
                  SAYC i 2/1 to ten sam silnik vendor/yarborough (silnik.ts); reguły 2/1: vendor/.../z3b/dwanajeden.ts, WJ: z3b/wj.ts, Naturalny: z3b/naturalny.ts (test zadaniami z podręcznika: node test/naturalny.mjs), przełączanie z3b/active.ts
                  porównanie systemów na tych samych rozdaniach (lewy z otwartych kart, IMP): node test/systemy.mjs 300, B=wj dla WJ (po node build.mjs test)
src/awaryjna.js   odzywka, gdy system milczy
src/bot.js        rozgrywka: losowe rozkłady zgodne z licytacją i zagranymi kartami, każdy rozwiązany w otwarte karty, najlepszy średni zapis
src/boczne.js     porównawczy: 3 stoły samych botów grają to samo rozdanie w tle (16 losowań na kartę: lewy jak w otwarte karty, ok. 4 s na laptopie)
src/zapis.js      rober, chicago, porównawczy (8 rozdań, IMP ze średnią bocznych stołów), rozdania pojedyncze: wszystko liczone z listy rozdań
src/tutor.js      analiza własnych kart i odzywek, statystyka, opis rozdania i link do Claude'a
narzedzia/        dla Claude'a (skill .claude/skills/brydz-tutor): rozdanie, karta, odzywka, historia; opis: node narzedzia/tutor.mjs
src/baza.js       historia: IndexedDB, opcjonalnie prywatne repo na GitHubie (połączenie i bieżąca gra: ../wspolne/synchro.js; rozdania/<rok-miesiąc>/<id>.json); usunięte pamiętane w localStorage czwarty-usuniete, żeby nie wróciły z GitHuba
src/reguly-pl.js  nazwy reguł SAYC, 2/1 i WJ po polsku
src/app.js        ekran i przebieg; stan = ziarno rozdania, lista odzywek, lista zagrań (napisy.js: karty i odzywki jako tekst)
src/styl.css      rozmiary z --u, dobieranego do ekranu; kolor kart na tle (e-ink); jasny i ciemny jako zmienne na górze pliku, wybór w localStorage stolik-motyw, wspólny dla Stolika
src/watki.js      wątki; zadania w tle (fn.tlo: analiza, boczne stoły) dopiero, gdy nic pilnego (boty, „?”, podpowiedź) nie czeka
src/watek-*.js    obliczenia poza ekranem (zwykłe skrypty, nie moduły: inaczej nie działa z dysku)
vendor/           obcy kod z licencjami

Pierwszy wist: z podręcznika (250 rozdań: strata 0,21 lewy, losowania 0,24).
