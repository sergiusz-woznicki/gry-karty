Symulator, z którego są liczby w tt-polbrydz.txt, tt-polbrydz-ext.txt, _teoria.txt i sekcjach "Skąd te liczby" innych plików. Wymaga tylko Node.

 engine.js   silnik lew, gracz heurystyczny i Monte Carlo
 solo.js     automa z kolumnami (podmianka, wychodzenie)
 comp.js     kompetytywny 2 os
 three.js    kompetytywny 3-4 os (progi)
 game.js     całe partie solo/koop, zwykła talia
 marked.js   całe partie solo/koop, talia znaczona
 exp1, exp2  pomocnicze: kształt ręki automy, wychodzenie, SIŁA
 ext.js      dziadek, drabina, tajny kontrakt (przetarg, dwie tajemnice), drabina w ciemno
 drabsolo.js drabina przeciw automie
 zamki.js    8 Zamków; wizyty z The Emissary (solo, koop)
 zamki2.js   8 Zamków ze wszystkimi mocami osobno (node zamki2.js M solo|koop2|koop3 tPOZ; wielkie litery = moce obecne, male = dawne; START=1 moce na start, GAIN=any moc za kazdy zamek)
 emissary.js The Emissary, oryginał: cała gra z doradcami i mocami władców (node emissary.js N solo|koop2 '{"miss":1}'; WV visit, HF: próby mocniejszych władców). Obecne zasady liczy zielnik.js (ta sama talia)
 whist.js    German Whist solo, Open Whist solo/koop
 machi.js    Machiavelli solo/koop (solver przebudów)
 reszta.js   Ninety-Nine, Spades, MiniBridge, draft, połówki
 samotne.js  Lonely Hearts, Optrita: Lines
 crew.js     The Crew: wycena zadań, misje za punkty, dwa warianty solo
 randki.js   Randki w Dolinie        zima.js     Słońce wraca
 zielnik.js  Zielnik Paszczaka       teatr.js    Teatr
 bukiety.js  Bukiety Mamusi          gabinet.js  Gabinet snów
 maszyna.js  Maszyna czasu           sen.js      Wspólny sen
 wyspy.js    Wyspy Tatusia           zaciag.js   Zaciąg (i koop)
 lancuch.js  Łańcuch                 mgla.js     Mgła
 pogranicze.js  Pogranicze (deckbuilder na mapie)   front.js  Front (uklady pokerowe na flagach)
 packs.mjs   Packs Kingdoms (gra, solo, los)   court.mjs  Court & Crown
 mahjong.js  Mahjong karciany (kompet, solo i koop z wiatrami)   mj-pasjans.js  Mahjong pasjans (solver)
 rozkaz2v2.js  Rozkaz 2 na 2     gabinet2.js  Gabinet snów, gracz planujący i oko
 ratunek.js  Scoundrel, Area 52, Gridcannon: próby ratunku; też Przyjęcie w ogrodzie (gridcannon z opcjami mum)
 powodz.js   Powódź (Russian Bank)   park.js     Noc świętojańska (Front)
 pamietnik.js  Pamiętniki Tatusia (Peasant's Revolt)   listopad.js  Listopad (Cztery stosy)
 wyprawa.js  Wyprawa do obserwatorium (Scoundrel)   goscie.js  Zimowi goście (Area 52)
 perly.js  Korale Mamusi (Black Hole, solver)
 pary.js     Pary do tańca (Mahjong pasjans, solver)   buka.js  Buka (Lonely Hearts)
 przepowiednie.js  Przepowiednie (Ninety-Nine, All In)   porzadki.js  Beleaguered Castle we dwoje (porzucony)
 sasiedzi.js Sąsiedzi                rozkaz.js   Rozkaz
 kapelusz.js Kapelusz Czarodzieja    kometa.js   Kometa
 list.js     List w butelce (czyta plik gry)   melodia.js  Melodia Włóczykija
 rok.js      Rok w Dolinie           tysiac.js   Tysiąc (meldunek, los, bez oczek)
 polbrydz-por.js  półbrydż porównawczy (nadróbki nie szkodzą, wyrównanie za PH): dane (P11 zwykły, G5 = obecna zasada, inne punktacje odrzucone), analiza, norma (bez licytacji, odrzucone), progi (ile licytować)
 polbrydz-por-n.js  to samo dla 3 os (1v2), 4 os (1v3, pary) i z dziadkiem (dz, dzc)
 polbrydz-por-5.js  porównawczy: od ilu pkt licytować 5, gdy przeciwnik (10-19 pkt) ma 4 w starszym kolorze (wynik: od 6)
 teoria.js, krok.js   dane do _teoria.txt
 lewowe.js   358 i Kierki (partia, rozdanie; opcje np, v proste, seq, swap 0)
 tryby.js    tryby dopisane: Oh Hell koop, The Emissary kompet., Turnover i Skat oficerski solo (stosiki), Skat solo
 autopuz.js  zadania z automą półbrydża (decl: rozgrywasz, obr: bronisz), do _teoria-polbrydz.txt
 tryby2.js   tryby dopisane nielewowe: Kanasta koop, Scopa solo (oba odrzucone)
 dd.js       półbrydż w otwarte karty: zasady kolejności, zadania i partie do _teoria-polbrydz.txt (stat, kryt, szukaj, obrona, mniejsze, partie)
 dd4.js      brydż w otwarte karty, 4 ręce, 52 karty (wolny: od 1 s do 90 s na pełne rozdanie, końcówki ms)
 brydz-nauka.js  do gry/odrzucone/brydz-nauka-koncepcja.txt: "obrona N" (automy obrońców na talii znaczonej, DOT=7/9/10, DEFS=...), "rozgr N" (automa rozgrywająca)
 zaslona.js  licytacja pod zasłoną: S i N z rozdań, E i W losowo (pasujący), kontrakty w otwarte karty (node zaslona.js nr próby)
 kombinacje.js  Zakłady o kolor: dokładne szanse sposobów rozegrania koloru, obrońcy najlepiej, i jak często dwa sposoby różnią się wynikiem
 wist.js     wist pod zasłoną: rozkłady zgodne z licytacją, średnia lew obrony po każdym wiście (node wist.js nr ile seed)
 brydz-automa.js  Brydż z automą (stara automa, przed 2026-12-09): cała gra (kto gra, kontrakt z bilansu, rozgrywka/obrona, zapis), do gry/wybrane/solo-brydz-z-automa.txt
 automa2.js  automa z karty pomocy Brydża z automą: obrońca defA, rozgrywająca declA, każda reguła z przełącznikiem ("obrona N", "rozgr N"; WAR=warianty;...). DEF_FLAGS / DECL_FLAGS = reguły z karty
 brydz-dane.js    baza rozdań dla Brydża z automą (AUTOMA=2: nowa automa): lewy w kilku mianach obu stron, mocny i prosty; jsonl
 brydz-analiza.js na bazie z brydz-dane.js: ktogra (która strona gra: PH czy punkty z krótkościami; KTO=ph daje starą zasadę w każdym trybie), bilans (krótkości), podbicie, przebicie (kontra), rober (polityki podbijania), sesje / seria (zapis porównawczy, norma), chicago (chicago vs porównawczy, 4 i 8 rozdań), szacunek
 kontrakt-test.js  kontrakt z koszulek partnera (kropki) a z odkrytym partnerem
 koncowki.js zadania-końcówki w otwarte karty z jednym rozwiązaniem
 zaklady.js  Zakłady o kolor: dwa sposoby rozegrania koloru na tych samych rozkładach

 pomfw.js    wspólny szkielet do sprawdzania pomysłów: mocny = PIMC (losowanie ukrytych kart, dogrywka heurystyką), słaby = heurystyka
 pom-lew.js  pomysły lewowe: german, cross, spades, ohhell, schnapsen, stosiki (Turnover, Skat oficerski), skat3, slim, f500, pikieta, bezik
 pom-pb.js   do półbrydża: rank (Cross Purposes, odrzucony), etapy (licytacja w trakcie rozdawania, Slim Tricks); base = zwykły 2 os 32 karty
 pom-solo.js Gongor (32/52 karty, FULL=1 liczy trafienia z 8), Gorus na zwykłej talii (odrzucony)
 pom-inne.js gops, gin, remiklew (odrzucony), remikrynek (RMK = rozmiar rynku), kanasta (stos/rynek), cuttle, area52 (kompet odrzucony), conquian
 pom-machi.js Machiavelli 2 os: base / rynek (MID=1: obaj przebudowują), lewy (Machiavelli + lewy; NOTR=1 bez atu)
 pom-wsp.js  wspinaczkowe, model bez dzikich i specjalnych: haggis3 (5k / 1t), tichu (base / male)

Przykłady (gracze: X mocny, Y średni; w comp.js: X mocny, o odważny, m średni, n ostrożny początkujący):

 node comp.js open8 P11 2000 X o        nowa punktacja, pula półotwarta; S0 = stara
 node game.js '{"nA":16,"h":"XY","D":1000}'                                             solo normalny
 node game.js '{"nA":16,"SA":0,"h":"XY","D":1000}'                                      solo łatwy
 node game.js '{"nA":16,"P":{"peek":0},"h":"XY","D":1000}'                              solo średni
 node game.js '{"add":1,"nH":2,"seats":["H","A","H","A"],"h":"XY","D":500}'             koop 2 os
 node game.js '{"add":1,"low":5,"nH":3,"seats":["H","A","H","A","H"],"h":"XY","D":500}' koop 3 os
 node marked.js '{"nA":12,"minus":4}'                                                   znaczona solo
 node marked.js '{"minus":11,"nH":2,"seats":["H","A","H","A"],"low":5,"nA":24,"D":500}' znaczona koop 2 os
 node marked.js '{"minus":17,"dot":9,"low":2,"nH":3,"seats":["H","A","H","A","H"],"nA":28,"D":500}'  znaczona koop 3 os

 node ext.js dziadek 500 jawny 0 6 XX             dziadek (jawny / ukryty; wychodzi 0 rozgrywający, 1 obrońca; próg)
 node ext.js drabina 120 a XX                     drabina; a-h to nagrody za nadróbki i wpadki (lista w pliku)
 node ext.js tajny 800 flat XX                    dwie tajemnice
 node ext.js przetarg 600 XX                      przetarg; z half / one na końcu: drabina w ciemno
 node drabsolo.js 60 solo X 2                     drabina z automą
 GE=1 node zamki.js zamki 80 solo X 1 3,4,5,6     8 Zamków (GE=1: co najmniej tyle lew)
 node zamki.js wizyta 150 obaj                    The Emissary koop
 node whist.js german 300 X 4 1 1                 German Whist solo
 node whist.js open 100 b 2                       Open Whist
 node machi.js 100 5 99 1                         Machiavelli: partie, ręka, limit, graczy
 node reszta.js nn 300 solo X 3                   Ninety-Nine (solo, koop2, koop3)
 node reszta.js spades 150 koop2 X 2 .5           Spades
 node reszta.js mini 150 X                        MiniBridge solo
 node samotne.js hearts 200 X 1                   Lonely Hearts (1 = z wymianą)
 node samotne.js optrita 200 X hard 14            Optrita: siatka wygrywa przy 14
 node crew.js misja 4 600 80 3,5,7                The Crew: 4 os, cele (też: fit, drony, dwie)
 node randki.js 600 7 HHOO X 0 '{"kamp":1,"hat":1,"bob":1}'                    Randki: od siódemek, ręce (H zakryta, O odkryta), z bilecikiem 1
 node zima.js 3000 2 '{"snow":6,"months":3}'      Słońce wraca
 node zielnik.js gra 200 2 3 20 '{"mi":1,"retry":2,"comp":1}'   Zielnik: graczy, widocznych kart ścieżki  opcja "rand":1 krolestwa w losowych kolorach (Emissary), "kp":1 Muminek wymienia ze sciezka takze w koop (obecna zasada), "off":"mkqj" wylacza towarzyszy (Mi, Muminek, Migotka, Tatus)
 node teatr.js 150 4 3 20                         Teatr: graczy, rekwizytów
 node bukiety.js 60 5 13 2 1                      Bukiety: ręka, limit, graczy
 node gabinet.js 3000 2 '{"seats":4,"kick":1,"candles":10}'   Gabinet snów
 node maszyna.js 300 2 4 '{"info":1}'                          Maszyna czasu: graczy, skoków
 node sen.js 200 HHOO 25 1 2                      Wspólny sen
 node sasiedzi.js 400 MGGG                        Sąsiedzi
 node gabinet2.js 400 2 40 1 9                    Gabinet planujący: graczy, MC, oko (0 1 2), cierpliwość; EL=1 oko na kolejkę
 node bukiety.js 80 5 13 2 1 '{"per":1}'          ogród doskonały
 node kapelusz.js 1000 2                          Kapelusz: graczy
 node kometa.js 150 2 '{"hand":5,"lens":[5,5,4,4]}' Kometa
 node list.js 3000 2                              List w butelce; lights, hand, up, wl, ry
 node melodia.js 60 2 '{"goal":"back","L":5,"hi":8,"figs":2,"items":3,"fr":3,"maxR":10}'  Melodia: scenariusz 4
 node wyspy.js 120 koop2 X '{"ros":3,"ry":1,"wl":1}'   Wyspy
 node zaciag.js 2000 1315 r                       Zaciąg: priorytety ♣♦♥♠ albo r
 node zaciag.js koop 2000 2 1315 '{"ev":1,"elife":60}'
 node lancuch.js 200 GRRR '{"start":3}'           Łańcuch
 node mgla.js 150 M g '{"adv":0}'                  Mgła
 node pogranicze.js 400 Xg                         Pogranicze; '{"W":5}' mapa 5x5
 node packs.mjs gra 160 '[{"w":"popr","tal":3}]' 800,200   Packs Kingdoms: w oryg|popr, tal 3 = 44 karty, a1 1 = jedna akcja w pierwszej turze; solo 210 '[{"w":"oryg","ai":2}]' 400
 node court.mjs 100 '[{"lo":6}]' 400,100           Court & Crown; "cel":1 do jednej twierdzy, "ban":"ulepsz" itp.
  node stolik.mjs olm 60 200,50 '{}' 'atakuje|totem'   dowolna gra ze Stolika jej własnym botem: siła, zaczynający, długość, częstość wyrazów w opisach ruchów (Olm, Quarters, Crisps!)
 node solo-mocni.mjs spies 100                     Deck of Spies botem Stolika (z katalogu głównego: node sim/solo-mocni.mjs)
node slabszy.mjs 60 schnapsen hex                słabszy przeciwnik Stolika: wygrane ze słabszym i ze zwykłym (z katalogu głównego: node sim/slabszy.mjs; LIMIT sekund, PROB)
node gin-stolik.mjs 1200 bez rada prosty       Gin: bot Stolika z prostym graczem, całe mecze (bez|oczka; gracze: rada, prosty, drzewo)
 node cardello.mjs 80 150 zakryta                  Cardello: gracz bez jednego mechanizmu (zakryta|oddzial|podkradnij|pas|brak) przeciw pełnemu
 node soluna.mjs 60 100 normalny 1                 Soluna: partii, prób, tryb (latwy|normalny|trudny), ziarno
 node szpiedzy.mjs 40 40 1                         Deck of Spies: gier mocnego, prób, ziarno
 node jacks.mjs 200 200000                         Jacks' Dream: rozdań, limit szukania
 node seven.mjs 60 200                             Seven Waters solo: partii, prób; ile wygranych przy 20, 17, 14, 11 punktach automy na start
 node uczta.mjs 100 500                            Feast Regale solo: rozdań, szerokość szukania
 TYLKO=mocny node trefl.mjs 25 40 1 7              Club♣Fight: partii mocnego, prób, jokery, ziarno (bez TYLKO wszyscy gracze); dzielić na części z różnym ziarnem
 TYLKO=mocny node bagno.mjs 25 25 7                Swamp: partii mocnego, prób, ziarno
 node tury.mjs puzzlepoker 500 60 '{"koniec":"org"}'   dowolna gra Stolika we dwoje: ile tur ma zaczynający, kto kończy i kto wtedy wygrywa (partii, prób, opcje)
 node puzzle.mjs 24 150 1                          Puzzle Poker: bot Stolika przeciw chciwemu (partii, prób, ziarno)
 TYLKO=mocny node alpy.mjs 25 8 zwykly 11           Alpine Solitaire: partii, prób, tryb (lagodny|zwykly|ostry), ziarno
 TYLKO=mocny node skyway.mjs 40 10 21              Skyway: partii, prób, ziarno
 MS=60000 node alpine-stolik.mjs 30 6 zwykly makalu,k2 9   Alpine: podpowiedź Stolika; partii, prób, poziom, wyprawy, ziarno
 MS=45000 node skyway-stolik.mjs 100 30 1 5        Skyway: podpowiedź Stolika; partii, prób, ziarno, cel (5|6)
 MS=45000 node loot.mjs 1000 3 10 1               Loot the Loop: podpowiedź Stolika; partii, głębokość (0 = na oślep), prób, ziarno
 MS=45000 TYLKO=mocny node rats.mjs 2 100 12 1    River Rats: graczy, partii, prób, ziarno (TRYB=1: zaawansowany)
 node rats-stolik.mjs 2 16 zwykly 1               River Rats: podpowiedź Stolika; graczy, prób, poziom, ziarno
 node industry.mjs [partie] [d|n] [r|k] [limit ręki] [warianty]   Industry: czy jest kilka dróg (najlepsze wagi kolorów i najlepszy gracz stawiający na dany kolor), ile daje przewaga po 3 turach; opis wariantów w pliku
 MS=45000 node hex.mjs 150 1                     Hex: równi gracze Stolika; prób, ziarno: czy jakaś klasa albo karta życia rozstrzyga, zaczynający, rodzaje ciosów (JSON)
 node kni54ts.mjs 1000 3 prosty latwy 1              Kni54ts: partii, szerokość planu, gracz (los|prosty|mocny; M=prób ILE=ruchów H=tur), poziom, ziarno
 node kni54ts-akcje.mjs 400 latwy [w]              Kni54ts: jak często zachodzi każda reguła; w = bez awansów; W='{"zbroja":10}' zmienia wagi gracza
 node dibble.mjs 2000 200,200 [zgad|pod|zam|joker] 1   Dibble: rozdań, próby A,B, czego A nie używa, ziarno: siła, jak często zachodzi każda reguła
 node deprived.mjs 250 60,60 miecze 2 33            Deprived! na bocie Stolika: partii, próby A,B, czego A nie robi (- = nic), osoby (2-4), ziarno; MIECZE=jeden: oryginał na 3-4 os; ZEGAR=0, ZYCIE=-5, DAMA=1, PROG=1: warianty
 node finesse.mjs 400 100,100 - 1                   Finesse: rozdań, próby pary A,B, czego A nie robi (stol|ba|-), ziarno, wątków; „mecz 40 50 42 1”: długość meczu
 node sacrifice.mjs 160 60,60 wiele 14 5 6            Sacrifice: partii, próby A,B, czego A nie robi (kup|asy|wiele|trofea|male|-), długość 14|8, ziarno, wątków (160 partii na 6 wątkach ok. pół minuty)
 node skyline54.mjs 200 60,60 joker 2 pelna 1 6        Skyline 54: partii, próby A,B, czego A nie robi (ulica|joker|talia|duzo|odklada|wysoko|-), graczy 2-4, pelna|krotka, ziarno, wątków
 node spandauer.mjs 160 60,60 dodaj nie 1 6            Spandauer: rozdań, próby A,B, czego A nie robi (dodaj|wez|przestaw|uklady|kostka|-), kostka tak|nie, ziarno, wątków; MECZ=5 całe mecze, KAL=1 trafność oceny rąk, ODD=1 oddane rozdania dograne na próbę
 node across.mjs 60 mocny mocny 1 6                Across the Night, boty Stolika: partii, zbieg (mocny|prosty|losowy), detektyw (mocny|bezpytan|bezskoku|losowy), ziarno, wątków; PYT=oryg: pytania za darmo, MAPA=park|centrum, ILE=dogrywek zbiega na ruch
 node kamienice-pas.mjs 4 20000 '{}' '{"cap":6}'          Kamienice: które miejsce zajmuje gracz pasujący przez całe kupno; osób, partii, zasady (cap limit po kupnie, pol połowa przepada, fee0 płatny pas, ref, pays); boty stroją się pod każde zasady
 node farmer.mjs 300 120 - 20 rok 1 4              The Farmer and the Deal, rada Stolika: partii, prób, czego nie robi (spod|gleba|losowy|-), czynsz 20|15, rok|lata, ziarno, wątków
 node teutons.mjs 200 1000,0 - 2 1 4               Teutons, bot Stolika: par rozdań (te same karty z każdego miejsca), próby A,B (p300: bez drzewa, 0: prosty), czego A nie robi (figury|pula|losowy|prosty|-), osoby 2-4, ziarno, wątków; ZEGAR=99: bez karty z talii po okrążeniu
 node realms.mjs 40 400,0 - 2 1 4                 Realms & Royals, bot Stolika: par partii, próby A,B (0: prosty), czego A nie robi (figury|rynek|talia|losowy|-), figury|rynek|talia|losowy|-), osoby 2-4, ziarno, wątków; DOD=0: we dwoje bez karty na start dla zaczynającego, JOK=1: jokery od zaczynającego
 node alice.mjs 100 400 40 - 1 6                 Alice's Nightmares, bot Stolika: partii, prób (0: prosty, -1: przypadkowy), życie 40|50, czego nie robi (kupuje|zabija|broni|wygnanie|rem|-), ziarno, wątków
 node crypt.mjs 12 200 lag - 1 4                  The Sixth Crypt (Ranicide), bot Stolika: partii, prób (0: prosty, -1: przypadkowy), zasady lag|oryg, czego nie robi (blok|leczy|karo|trefl|dokladnie|joker|-), ziarno, wątków; STROJ=1: strojenie wag szybkiego gracza
 node mancarda.mjs 100 0,0 mankala 5 1 talia        Mancarda Rummy, bot Stolika: par rozdań (te same karty z obu stron), prób A,B (0: dwa ruchy naprzód, -1: losowy, -2: prosty), czego A nie robi (reka|jedna|mankala|figury|joker|-), ziarno, wątków, koniec talia|7; 200 prób: 4 pary na wątek to ok. 2 min
 node bubble.mjs 400 300,300 karta 5 2                Bubble Gum, bot Stolika: par rozdań (te same karty z obu stron), prób A,B (-1: losowy, -2: prosta reguła, -10-T: bierze od lewy T), czego A nie robi (oddaje|karta|niska|wysoka|-), ziarno, wątków; INFO=1: rywal wie o odrzucaniu wziętej karty
 node cardbury.mjs 600 1000 m 5 4                     Cardbury, bot Stolika: partii, prób (-1: losowy, -2: prosta reguła), miasto m|o, ziarno, wątków
 node jackjill.mjs 300 1000 2 nie - 5 6               Jack and Jill, bot Stolika: partii, prób (-1: losowy, -2: prosta reguła), pionki 2|1, korona nie|tak, czego nie robi (joker|odp|jill|pkt|-), ziarno, wątków, punkty na ±1 (tak|nie)
 node 2cities.mjs 100 plan - 20 6                  A Game of 2 Cities, prototyp na siatce: partii, bot plan|mocny|losowy|bierny, bez (V Valdrada, Z zdarzenia, P planowanie, H handel, N przeciąganie, O pomniki; C: gracz wraca do 2 ludzi), ziarno, wątków; MOCNY=próby,rundy,ruchy,kandydaci dla mocnego; WAGI=ludzie,kara obok Valdrady,pomniki
 node dwamiasta.mjs 160 mocny 3 - 21 6               Dwa miasta, na module Stolika: partii, bot prosty|mocny|losowy|stolik, ile celów trzeba, bez (M moce dzielnic, T targ, Z zdarzenia, V ruchy Valdrady, P wybór karty z pary), ziarno, wątków; MOCNY=próby,kandydatów; „stroj” zamiast bota: strojenie WAG
 node zagon.mjs 90 plan 8 5 6                         Świat bez mapy, czołg (szkic, info/szkice/_swiat-bez-mapy.txt): partii, bot losowy|prosty|mocny|plan, próby albo szerokość, ziarno, wątków; CELE, PALIWO, KRAJE, BEZ=litery reguł
 node zagon-stolik.mjs 196 12 '{"cel":"zwiad"}' 1 7           Zagon, na module Stolika: partii, szerokość planu, opcje, ziarno, wątków; BEZ=litery wyłączonych reguł (spis na górze pliku; M: wrogowie nie wpadają na miny), U='{"pole USTAW":liczba}', T=losowań na plan, KROTKO=1, SLAD=1
 node zagon-swiat.mjs 156 12 '{"kraj":"petla"}' '{}' 2 6         Zagon, przymiarka większego kraju ('petla', 'dalej', 'dluzej') i losowych starć ({"los":[-1,1]}): partii, szerokość, wariant, opcje gry, ziarno, wątków
 node crawler.mjs                                     Card Crawler i wariant Trzy zamki, prototyp: argumenty i ustawienia na górze pliku
 node trzyzamki.mjs 160 18 - - 3 2 1 8                Trzy zamki, bot Stolika: partii, prób (0: prosta reguła, -1: losowy), czego nie robi (litery na górze pliku), zbierany kolor (0 ♣, 1 ♦, 3 ♠, -), zamki 3|2|1, Władca +2|+4, ziarno, wątków; WIECEJ=1: akcje i przyczyny przegranych
 node nightdungeon.mjs 60 plan 90 1 6                 Night Dungeon, prototyp: partii, bot losowy|prosty|plan, prób, ziarno, wątków; PLANSZA=3x3|3x4, LEKKO=litery lżejszych reguł
 node obchod.mjs 200 120 0 1 6                        Nocny obchód, bot Stolika: partii, prób (0: prosta reguła, -1: losowy), pęknięć na starcie 0|1|2, ziarno, wątków
 node planeta.mjs 120 plan 8 3 6                      Świat bez mapy, badacz (szkic): partii, bot losowy|plan, szerokość, ziarno, wątków; DNI, BEZ=litery reguł
 node earthlings.mjs 200 300 los odrzucone - 1 6      Earthlings!, bot Stolika: partii, prób (-1: losowy, -2: prosta reguła; A,B: pojedynek, plansza dwa razy), układ los|zwykly|bogaty|biedny, talia odrzucone|cala, bez figury W|D|K|-, ziarno, wątków; LOS=1: ta sama plansza 12 razy, inne ręce
 node franciscan.mjs 2 400 200 role 2 2               The Franciscan Diamond: graczy, partii, próby gracza 0 i reszty po przecinku (-1: losowy), tryb (role|slepy|wie|odkryty|udaje), ziarno, wątków, mnożniki o|w albo ♣,♦,♥,♠
 node lepidoptery.mjs 30 400,0 - 1 6                Lepidoptery, bot Stolika: par rozdań (te same karty z obu stron), próby A,B (0: prosty, -1: losowy), czego A nie robi (plansza|talia|spas|joker|-), ziarno, wątków
 node clearing.mjs 200 300 trzy 32 - 1 6            Clearing, bot Stolika: partii, prób (0: prosty, -1: przypadkowy), wrogowie trzy|ostatnia|oryg, start 32|32a|22, czego nie robi (figury|dobiera|premia|-), ziarno, wątków
 node chapel.mjs 200 20 - zwykly 1 6              Chapel, rada Stolika: partii, prób na ruch, czego nie robi (prosto|mysli|losowy|-), zwykly|zeal|schizma|oba, ziarno, wątków
 node android.mjs 200 600,600 - 1 4               Android Whist, bot Stolika: par rozdań (te same karty z obu stron), próby A,B, czego A nie robi (bij|kolor|zawszebij|slepy|losowy|prosty|-), ziarno, wątków; MECZ=5: całe mecze
 node sandcastle.mjs 200 100 zwykly - 1 6          Sandcastle Solitaire, rada Stolika: partii, prób, zwykly|ozdoby, czego nie robi (odwraca|ile|kolumna|losowy|-), ziarno, wątków
 node equi.mjs 1200 100 4 1                       Equilibriscola: rozdań, prób, osoby (4|2), ziarno: co wygrywa licytację, ile wykonanych (LIC=oryg: oryginalna); „wagi 1500”: wycena ręki
 node himilo-stolik.mjs gra 5 400 200 1 mysli mysli n   Hi MiLo! na bocie Stolika: osoby (5|4|3|s6|s4), rozdań, prób, ziarno, gracze, role, trudność; „wagi 5 6000”: wycena ręki
 node himilo.mjs 5 400 25 1                       Hi MiLo!, pierwsza wersja, zastąpiona (zapowiedzi były w niej prawie losowe): tryb (solo|solo4|3|4|5), partii, prób, ziarno, [podaj] = bez podawania kart
 node kni54ts-trzon.mjs 200 '[{"n":"mana","o":{"mana":"tak"}}]'   Kni54ts: ile razy co się robi, z dodatkami i zakazami (opis w pliku)
 node kni54ts-strojenie.mjs 1 55 40 zwykly         Kni54ts: strojenie wag na wszystkich wątkach (ziarno, sekund, partii na zestaw, poziom, wagi JSON, rozrzut)
 node front.js 200 Xg; node front.js 200 XA '{"all":1}'   Front; solo do konca
 node mahjong.js 600 8 Xhhh                       Mahjong 4 os; XWW '{"wall":40}' solo, XWXW '{"wall":32}' koop
 node mj-pasjans.js 1000 4,4,4,4,4,4,4,4,4,4,4,4,4 1   Mahjong pasjans, 1 schowek
 node rozkaz2v2.js 100 M M 1426 6223 '{"hand":2}'
 node rozkaz.js 120 M M 1426 6223   Rozkaz: frakcje ♣♦♥♠
 node tysiac.js partia 200 '{"np":2}'           Tysiąc we dwoje (fit: wycena ręki)
 node lewowe.js 358 partia 300 '{"swap":0}'      358 bez wymiany
 node lewowe.js kierki partia 200 '{"np":3,"v":"proste"}'   Kierki 3 os bez oczek
 node game.js '{"nA":16,"SA":0,"hA":20,"h":"XY","D":2000}'                         solo normalny: automa punktuje jak gracz, start 20
 node marked.js '{"nA":12,"minus":4,"SA":0,"hA":20}'                                  znaczona solo normalny
 node drabsolo.js 200 solo X 1 4                  drabina z automą: nadróbki pół, automa z gotowymi 4 i 5
 node reszta.js mini 400 X koop                   MiniBridge koop 2 os
 SAME=1 node samotne.js hearts 300 X 1            to samo rozdanie (do porównania graczy)
 node tryby.js skat 300 X ; stosiki 200 turnover X ; stosiki 200 oficer X ; emissary 200 X h ; ohhell 150 X 4
 node tryby2.js kanasta 300 X 2 13 ; scopa 2000 X
 node teoria.js wycena 3000                       wycena ręki (też: kontrakt 1, wyjscia 500)
 node teoria.js punkty-dane 1500 1 > p1.jsonl ; node teoria.js punkty p1.jsonl ...   wycena punktami brydżowymi (PH + krótkości + atuty), progi kontraktów
 node teoria.js reka 800 "AKT8 A9 K7 -" 3         jedna ręka: lewy i netto przy 4-8 (miano 0-3 trefl..pik, 4 BA)

 node polbrydz-por.js dane 2500 1 G5 Xo > a.jsonl ; node polbrydz-por.js analiza a.jsonl ...     progi: pliki z teoria.js punkty-dane
 node polbrydz-por-n.js 1v2 2500 4 6 Xzz    3 os: próg 4, dograna od 6 (0 = zwykła punktacja)
 node polbrydz-por-5.js 1500 1 > a.jsonl ; node polbrydz-por-5.js 700 51 9 > b.jsonl (tylko ręce do 9 pkt) ; node polbrydz-por-5.js analiza a.jsonl b.jsonl
 node game.js '{"nA":16,"SA":0,"sc":"G5","P":{"feed":0},"wyr":10,"seria":8,"fory":[0,10,20],"h":"XY","D":3000}'   porównawczy solo: wyr = norma PH, fory = start automy; marked.js tak samo
 node pom-lew.js german 200 bid 12 ; cross 200 proste 12 ; stosiki 150 kontrakt 10 ; skat3 150 10 ; slim 300 proste 10 ; f500 300 lzej 8 (G5=60) ; pikieta 600 prosta 10 ; bezik 300 kryt 10
 node pom-pb.js etapy 2000 ; node pom-solo.js gongor 1000 32 X (FULL=1) ; node pom-inne.js cuttle 400 4 8 ; node pom-machi.js rynek 400 (MID=1) ; node pom-wsp.js tichu 100 male 8
 MB_SC=pb MB_LOW=7 node reszta.js mini 400 X      MiniBridge: punktacja półbrydża, 32 karty
 OW_LOW=7 OW_T=8 OW_SH=1,2,3,2 node whist.js open 400 b 2 ; OW_HALF=1 node whist.js open 200 b 2   Open Whist: 32 karty, półotwarta

Przykłady są dla Git Bash; PowerShell 5.1 inaczej traktuje cudzysłowy w JSON.

 SA 0 = automa punktuje jak gracz (teraz zasada), SA 2 = bez kary, obrońcy po 2 za nadróbkę; hA = punkty automy na start; minus = X z sekcji 3; dot = od której rangi kropka; low = najniższa karta;
 add = ile kolumn wolno dołożyć; nA = ile kart ma automa.
