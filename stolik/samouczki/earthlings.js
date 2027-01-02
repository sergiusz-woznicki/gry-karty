// Earthlings! Ziarno 1 solo (94 punkty, dobrze od 92); ruchy z rady bota.
export default {
  kroki: [
    { z: 1, t: 'Jesteś z kosmosu i porywasz ludzi z miasteczka. Każdy porwany wchodzi do twojej talii, a na końcu daje punkty: czerwona karta tyle, ile pokazuje. Zaczynasz z czterema czarnymi, które punktów nie dają.', pokaz: ['info:0'] },
    { wybrane: ['k58', 'm10'], t: 'Najpierw przebranie. Czarna karta udaje mieszkańca o tej samej wartości, więc 10♠ zamienia się w 10♦. Mieszkaniec leży potem ogłuszony i drugi raz już się za niego nie przebierzesz.', pokaz: ['k58', 'm10'] },
    { ruchy: [{ i: 10 }], wybrane: ['m14'], t: 'Teraz porwanie: kto leży w tym samym rzędzie albo kolumnie, tego bierzesz. A♦ to tylko jeden punkt, ale mała czerwona karta będzie porywać przez całą grę. Takich szukaj na początku.', pokaz: ['m14'] },
    { ruchy: [{ j: 14 }], t: 'Solo na koniec każdej tury ucieka najwyższy mieszkaniec, tu 10♥, i przepada. Luki zapełniają figury z posterunku. To policja: porywać nie umie, ale pomaga i daje punkty zależnie od koloru.', ogolnie: ['10♥'], pokaz: ['m7', 'info:1'] },
    { ruchy: [{ i: 11 }, { j: 10 }, { u: 14 }], log: false, wybrane: ['k17', 'm2'], t: 'Czerwona karta z twojej talii potrafi więcej. Maszyna ♦ ma +6, więc A♦ udaje mieszkańców od 1 do 7. Tu udaje 2♦, żeby porwać Q♣ z tej samej kolumny.', pokaz: ['k17', 'm2'] },
    { ruchy: [{ i: 2 }, { j: 10 }], log: false, wybrane: ['k12'], t: 'Figury z ręki zagrywasz przed porwaniem. Dama dobiera dwie karty, więc łatwiej znajdziesz dobre przebranie. Król zmienia jedną kartę z ręki o 1 w górę albo w dół.', pokaz: ['k12'] },
    { ruchy: [{ d: 12 }, { i: 4 }, { j: 6 }, { i: 13 }, { j: 14 }, { i: 5 }, { j: 7 }, { i: 12 }, { j: 13 }, { u: 14 }], log: false, wybrane: ['k56'], t: 'Walet odsyła karty na statek matkę: znikają z talii, ale ich punkty zostają. Wyrzuć tak swoich czarnych, bo tylko zajmują miejsce, i duże czerwone, które już swoje dały.', pokaz: ['k56'] },
    { ruchy: [{ w: 56 }, { w: 7 }, { w: 26 }, 'pas', { w: 11 }, { d: 44 }, { w: 5 }, { i: 9 }, { j: 8 }, { i: 1 }, { j: 3 }, { d: 44 }, { w: 37 }, { w: 43 }, { d: 12 }, { i: 2 }, { j: 6 }, { i: 11 }, { j: 9 }, { u: 10 }, { d: 12 }, { d: 28 }, { i: 12 }, { j: 4 }, 'pas', { i: 11 }, { j: 7 }], log: false, t: 'Koniec, gdy żaden mieszkaniec nie ma już nikogo w rzędzie ani kolumnie. Typowy błąd to brać od razu dziesiątki: dają punkty, ale prawie nikogo nie udają. Najpierw małe karty, potem figury i duże. We dwoje nikt nie ucieka.' },
  ],
};
