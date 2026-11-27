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
 rozkaz2v2.js  Rozkaz 2 na 2     gabinet2.js  Gabinet snów, gracz planujący i oko
 sasiedzi.js Sąsiedzi                rozkaz.js   Rozkaz
 kapelusz.js Kapelusz Czarodzieja    kometa.js   Kometa
 list.js     List w butelce (czyta plik gry)   melodia.js  Melodia Włóczykija
 rok.js      Rok w Dolinie           tysiac.js   Tysiąc (meldunek, los, bez oczek)
 teoria.js, krok.js   dane do _teoria.txt
 lewowe.js   358 i Kierki (partia, rozdanie; opcje np, v proste, seq, swap 0)
 tryby.js    tryby dopisane: Oh Hell koop, The Emissary kompet., Turnover i Skat oficerski solo (stosiki), Skat solo
 autopuz.js  zadania z automą półbrydża (decl: rozgrywasz, obr: bronisz), do _teoria-polbrydz.txt
 tryby2.js   tryby dopisane nielewowe: Kanasta koop, Scopa solo (oba odrzucone)
 dd.js       półbrydż w otwarte karty: zasady kolejności, zadania i partie do _teoria-polbrydz.txt (stat, kryt, szukaj, obrona, mniejsze, partie)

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
 node zielnik.js gra 200 2 3 20 '{"mi":1,"retry":2,"comp":1}'   Zielnik: graczy, widocznych kart ścieżki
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

Przykłady są dla Git Bash; PowerShell 5.1 inaczej traktuje cudzysłowy w JSON.

 SA 0 = automa punktuje jak gracz (teraz zasada), SA 2 = bez kary, obrońcy po 2 za nadróbkę; hA = punkty automy na start; minus = X z sekcji 3; dot = od której rangi kropka; low = najniższa karta;
 add = ile kolumn wolno dołożyć; nA = ile kart ma automa.
