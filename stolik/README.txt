STOLIK
Gry karciane w przeglądarce, solo: brakujących graczy zastępują boty. Każda gra to jeden plik HTML bez serwera i konta.

czwarty/     brydż (własny opis: czwarty/README.txt)
gry/         pozostałe gry: sam zestaw zasad i opis ekranu, jeden plik na grę; spis.js = kolejność na stronie głównej
wspolne/     stol.js (przebieg, ekran, cofanie, zapis, podpowiedź; opis pól gry na górze pliku), bot.js (jeden bot do wszystkich gier),
             lewy.js (gry lewowe), karty.js, los.js, ekran.js i styl.css (także dla Czwartego), gra.html (wzór strony)

Budowa:  npm ci ; node build.mjs [id...]      -> dist/<id>/index.html, dist/index.html (spis), dist/sw.js
Testy:   npm test                             każda gra: zasady, karty się zgadzają, bot i ekran nie znają cudzych kart, mecz się kończy, bot lepszy od losowego
         node test/ekran.mjs [id...]          Chrome: klikanie całych rozdań, rozmiary ekranów, kontrast; KAT=katalog zrzutów, N=rozdań, ADRES=https://...
         test/gra-<id>.mjs                    przykłady z zasad danej gry (uruchamia je npm test)

Bot: losuje ukryte karty zgodnie z tym, co widać z jego miejsca, i rozgrywa z nich drzewo (ISMCTS). Zasady gier: katalog gry/ w głównym katalogu, ten sam tekst jest w aplikacji (Menu, Zasady).
Nowa gra: plik w gry/, wpis w spis.js, test/gra-<id>.mjs z przykładami z zasad.
Publikacja: push do main buduje i testuje wszystko (.github/workflows/stolik.yml).
