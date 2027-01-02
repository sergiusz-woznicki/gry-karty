// Puzzle Poker. Ziarno 1 (przegrana 6:14); ruchy z rady bota.
export default {
  kroki: [
    { z: 1, ruchy: [{ k: 26, i: 4 }, { k: 19, i: 10 }, { k: 25, i: 7 }, { k: 42, i: 0 }, { k: 39, i: 10 }, { k: 35, i: 8 }], log: false, wybrane: ['k34', 'p12'], t: 'Kładziesz karty na swojej połowie siatki, a środkowy rząd jest wspólny. Trzy karty w linii mogą zrobić układ. 2♥ domyka po skosie kolor z 7♥ i 3♥ bota.', pokaz: ['k34', 'p12'] },
    { ruchy: [{ k: 34, i: 12 }], log: false, t: 'Układ! Musisz od razu dołożyć następną kartę. Jeśli zrobi układ innego rodzaju, dokładasz jeszcze jedną i tak dalej. Potem karty z układów znikają, a punkty się sumują.' },
    { ruchy: [{ k: 22, i: 9 }], log: false, t: 'Dwa punkty: jeden za kolor i jeden za to, że w układzie była karta ze środkowego rzędu. Trójka daje 2, kolor i strit po 1. Strit nie po kolei, jak 8 6 7, daje tylko następną kartę.', pokaz: ['info:0'] },
    { ruchy: [{ k: 38, i: 8 }, { k: 53, i: 10 }, { k: 41, i: 1 }, { k: 1, i: 13 }, { k: 33, i: 4 }, { k: 55, i: 7 }, { k: 21, i: 8 }, { k: 50, i: 4 }, { k: 17, i: 2 }, { k: 24, i: 11 }, { k: 20, i: 5 }, { k: 66, i: 7 }, { k: 18, i: 6 }, { k: 40, i: 0 }, { k: 2, i: 14 }, { k: 23, i: 7 }, { k: 49, i: 10 }, { k: 10, i: 6 }, { k: 9, i: 3 }, { k: 7, i: 6 }, { k: 4, i: 0 }], log: false, wybrane: ['k65', 'p8'], t: 'Joker to dowolna karta, jeden na grę. Obok dwóch siódemek w środkowym rzędzie robi trójkę. Najwięcej jest wart w środku łańcucha, gdy od razu daje inny rodzaj układu.', pokaz: ['k65', 'p8'] },
    { ruchy: [{ k: 65, i: 8 }, { k: 5, i: 14 }, { k: 57, i: 3 }, { k: 8, i: 12 }, { k: 52, i: 7 }], log: false, t: 'Bot wygrał, bo raz zrobił łańcuch z pięcioma punktami naraz. Typowy błąd to zostawić w środkowym rzędzie dwie pasujące karty: rywal też może dołożyć trzecią. Koniec, gdy zabraknie kart do dobrania.' },
  ],
};
