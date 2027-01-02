// Base of Spades. b0-b8: bohaterowie, c0-c8: królestwa. Ruchy z rady bota (ziarno 1). Zmierzone w kroku 7: 3♥ o 1 w lewo 89% wygranych (atak przepada), 5♥ o 2 w lewo 100%.
export default {
  kroki: [
    { z: 1, t: 'Zdobywasz bazę. Jej obrony to sześć pików na górze. Zburz trzy, zanim skończą się rozkazy, a masz ich <b>21</b>. Jeden rozkaz to jeden ruch.', pokaz: ['info:0', 'info:1'] },
    { t: 'Górny rząd to królestwa, które nie zmieniają się przez całą grę. Pod nimi stoją bohaterowie. Ptaszek znaczy, że kolor bohatera zgadza się z królestwem. Siódemka znaczy, że razem dają 7, jak 2♦ i 5♦.', pokaz: ['c0', 'b0'] },
    { ruchy: [{ a: 4, b: 1 }], t: 'Rozkaz K♥ pozwalał przesunąć jednego bohatera: kiera o 3 pola, trefla o 1 albo karo o 2. A♥ poszedł o 3 w lewo, a trzej, których minął, przesunęli się o jedno miejsce w prawo. Zgodnych kolorów przybyło.', pokaz: ['b1'] },
    { ruchy: [{ a: 2, b: 4 }, { a: 4, b: 6 }, { a: 3, b: 4 }], log: false, wybrane: ['b7'], t: 'Kolory zgadzają się już na siedmiu polach z dziewięciu. Dwaj ostatni bohaterowie stoją odwrotnie. Rozkaz daje teraz kierom 1 pole, więc 3♥ pójdzie o jedno w prawo i zamieni się miejscem z A♣.', pokaz: ['b7', 'c8'] },
    { ruchy: [{ a: 7, b: 8 }], t: 'Gdy zgodzą się wszystkie kolory, następuje atak. Liczy się, ile par dawało 7. Były dwie, więc padła obrona 2♠. Potem bohaterowie są tasowani i układasz od nowa, a królestwa zostają.', pokaz: ['#srodek .duza[style]', 'info:1'] },
    { ruchy: [{ a: 2, b: 5 }, { a: 6, b: 8 }, { a: 2, b: 5 }], log: false, t: 'Po pierwszej zburzonej obronie rozkaz daje też zmianę dla jednej wartości, tutaj piątki +1. Kiery chodzą o 1, więc 5♥ może iść o 1 albo o 2. Po drugiej obronie dojdzie jeszcze jedna zmiana.', pokaz: ['b3'] },
    { t: 'Kolory zgrasz tu na dwa sposoby. 3♥ o 1 w lewo daje dwie siódemki, ale dwójka już leży i atak przepada. 5♥ o 2 w lewo daje cztery siódemki, więc pada 4♠. Dlatego przed atakiem zawsze policz siódemki.', pokaz: ['b3', 'b2'] },
    { ruchy: [{ a: 3, b: 1 }, { a: 8, b: 6 }, { a: 3, b: 0 }, { a: 3, b: 4 }, { a: 6, b: 4 }, { a: 7, b: 8 }], log: false, wybrane: ['b5'], t: 'Brakuje jednej obrony i dwóch kolorów. A♣ o 1 w prawo zamieni się z 3♦ i wszystko się zgodzi. Siódemki będą trzy, a 3♠ jeszcze stoi, więc to ruch po wygraną.', pokaz: ['b5', 'c6'] },
    { ruchy: [{ a: 5, b: 6 }], log: false, t: 'Baza zdobyta. Typowy błąd: układać same kolory. Kto tak gra, prawie zawsze przegrywa, a kto najpierw wybiera obronę i liczy siódemki, prawie zawsze wygrywa. Trzy obrony w 21 rozkazach to po siedem rozkazów na atak.', pokaz: ['#srodek .duza[style]'] },
  ],
};
