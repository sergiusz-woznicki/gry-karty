// Dilemma. Ziarno 1, jedno rozdanie (42:42); ruchy z rady bota.
export default {
  kroki: [
    { z: 1, ruchy: [19], t: 'Lewa to cztery karty, po jednej z każdego koloru i po dwie od gracza. Bierze ją wyższa suma, ale punkty daje tylko ostatnia, czwarta karta. Cały spór jest więc o to, kto zagra ostatni.' },
    { wybrane: ['k12'], t: 'Bot wyszedł 3♦, a ty dajesz inny kolor. Karta wyższa od jego: od razu grasz też trzecią, a on czwartą. Niższa albo równa: trzecią gra on, a ty ostatnią.', pokaz: ['k12'] },
    { ruchy: [12, 39, 51, 54, 6, 29, 46, 5, 52, 42], log: false, wybrane: ['k28'], t: 'Tym razem ostatnia karta jest twoja. Bot ma 15, ty masz 4 i Q♦, czyli 16: bierzesz lewę i 12 punktów. Nie da się wygrać? Daj najniższą i oddaj lewę prawie za darmo.', pokaz: ['k28'] },
    { ruchy: [28], log: false, t: 'Po lewie każdy dobiera dwie karty, póki jest stos. Trzymaj po karcie w każdym kolorze: gdy któregoś zabraknie, prosisz rywala, a on da ci najgorszą.' },
    { ruchy: [27, 56, 43, 3, 55, 7, 44, 20, 25, 14, 41, 50, 22, 45, 8, 53, 57, 21, 11, 35, 59, 23, 9, 36, 34, 4, 60, 18, 26, 37, 10, 58, 62, 38, 13, 30, 2, 24, 61, 40], log: false, t: '42 : 42, a partia idzie do 100. Typowy błąd to przebijać bez potrzeby: oddajesz wtedy rywalowi ostatnią kartę. Dobre wyjście to średnia karta, bo stawia najtrudniejsze pytanie.' },
  ],
};
