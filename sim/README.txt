Symulator, z którego są liczby w tt-polbrydz.txt (sekcja 4). Wymaga tylko Node.

 engine.js   silnik lew, gracz heurystyczny i Monte Carlo
 solo.js     automa z kolumnami (podmianka, wychodzenie)
 comp.js     kompetytywny 2 os
 three.js    kompetytywny 3-4 os (progi)
 game.js     całe partie solo/koop, zwykła talia
 marked.js   całe partie solo/koop, talia znaczona
 exp1, exp2  pomocnicze: kształt ręki automy, wychodzenie, SIŁA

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

Przykłady są dla Git Bash; PowerShell 5.1 inaczej traktuje cudzysłowy w JSON.

 SA 0 = automa punktuje jak gracz; minus = X z sekcji 3; dot = od której rangi kropka; low = najniższa karta;
 add = ile kolumn wolno dołożyć; nA = ile kart ma automa.
