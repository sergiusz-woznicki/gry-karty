CZWARTY
Brydż w przeglądarce: ty (S) i trzy boty. Jeden plik HTML, bez serwera i bez konta; działa z dysku i z adresu.

Budowa:  npm install ; node build.mjs            -> dist/index.html
Testy:   npm test                                zapis, licytacja, lewy, bot nie podgląda
         node test/ekran.mjs 10                  przeglądarka (Chrome) klika 10 rozdań; [spowolnienie] [http|file] [katalog zrzutów], Z=ziarno
         node test/malpa.mjs 350 1               klikanie na oślep, także gdy boty myślą
         node test/offline.mjs                   bez internetu i aktualizacja po odświeżeniu; [adres]
         node test/sam.mjs 40 1                  cztery boty licytują
         node test/gracz.mjs gra 20 400          cztery boty grają (ms na kartę); "dziwny 150": człowiek licytuje poza systemem

src/gra.js        zasady: rozdanie, licytacja, lewy, zapis
src/systemy/      systemy licytacyjne; nowy system = plik z pięcioma funkcjami + wpis w index.ts (opis na górze pliku)
src/awaryjna.js   odzywka, gdy system milczy
src/bot.js        rozgrywka: losowe rozkłady zgodne z licytacją i zagranymi kartami, każdy rozwiązany w otwarte karty, najlepszy średni zapis
src/app.js        ekran i przebieg; stan = numer i ziarno rozdania, lista odzywek, lista zagrań
src/watek-*.js    obliczenia poza ekranem (zwykłe skrypty, nie moduły: inaczej nie działa z dysku)
vendor/           obcy kod z licencjami

Pierwszy wist: z podręcznika (250 rozdań: strata 0,21 lewy, losowania 0,24).
