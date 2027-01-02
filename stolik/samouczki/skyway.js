// Skyway. Ziarno 1 (wygrana); ruchy z rady bota.
export default {
  kroki: [
    { z: 1, t: 'Budujesz węzeł drogowy na dziewięciu polach. Na koniec w każdym kolorze ma być droga z pięciu rosnących kart. Co turę bierzesz jeden z trzech stosików, pozostałe odpadają.', pokaz: ['m0', 'm1', 'm2'] },
    { wybrane: ['m0', 'c0'], t: 'Stosik kładziesz na dowolnym polu. Każda następna karta drogi musi leżeć na polu obok: w bok albo w pionie. Dziury wolno robić, więc 2, 4, 5, 9, 10 to dobra droga.', pokaz: ['m0', 'c0'] },
    { ruchy: [{ a: 0, i: 0 }, { a: 0, i: 2 }, { a: 0, i: 4 }, { a: 0, i: 1 }, { a: 1, i: 3 }, { a: 0, i: 6 }, { a: 2, i: 7 }, { a: 2, i: 1 }, { a: 2, i: 3 }], log: false, wybrane: ['m0', 'c4'], t: 'Na polu mieszczą się trzy karty, starsze wypadają od spodu. Po wybraniu stosika każde pole pokazuje, co się zmieni. Środek sąsiaduje z czterema polami, więc jest najcenniejszy.', pokaz: ['m0', 'c4'] },
    { ruchy: [{ a: 0, i: 4 }, { a: 0, i: 8 }, { a: 0, i: 5 }, { a: 1, i: 5 }, { a: 0, i: 7 }, { a: 0, i: 6 }, { a: 1, i: 6 }], log: false, t: 'Wszystkie cztery drogi mają już co najmniej pięć kart, a został ostatni ruch. Teraz szukaj miejsca, gdzie nic nie zepsujesz. Stosik z jedną kartą wypycha najmniej.' },
    { ruchy: [{ a: 0, i: 2 }], log: false, t: 'Wygrana. Talię przechodzisz trzy razy, a liczy się tylko siatka na końcu. Typowy błąd to budować gotowe drogi od razu: i tak wypadną. W pierwszym przejściu szukaj dobrych miejsc.' },
  ],
};
