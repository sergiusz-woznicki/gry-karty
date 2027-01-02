// Paparazzi. Ziarno 1 we dwoje (29:29); ruchy z rady bota.
export default {
  kroki: [
    { z: 1, ruchy: [{ k: 39, i: 11 }], t: 'Dwanaście figur to gwiazdy. Kładziesz obok nich karty od asa do 10, a gwiazdę bierze ten, kto ma przy niej większą sumę. Król daje 5 punktów, dama 4, walet 3.' },
    { wybrane: ['k58', 'm23'], t: 'Karta między dwiema gwiazdami liczy się przy obu, dlatego te miejsca są najlepsze. 10♠ pracuje naraz dla J♠ i K♥. Przy K♥ bije leżącą już 7♥ bota.', pokaz: ['k58', 'm23'] },
    { ruchy: [{ k: 58, i: 23 }, { k: 40, i: 26 }], log: false, wybrane: ['k55'], t: 'Liczby przy gwieździe to twoja suma i suma bota. Obaj macie te same karty, więc licz, które wysokie już leżą. Niską możesz zająć miejsce, którego bot potrzebuje.', pokaz: ['k55'] },
    { ruchy: [{ k: 55, i: 8 }, { k: 37, i: 22 }, { k: 56, i: 9 }, { k: 34, i: 3 }, { k: 52, i: 21 }, { k: 42, i: 2 }, { k: 57, i: 17 }, { k: 35, i: 24 }, { k: 53, i: 1 }, { k: 36, i: 20 }, { k: 51, i: 13 }, { k: 41, i: 19 }, { k: 54, i: 15 }, { k: 38, i: 27 }, { k: 50, i: 5 }, { k: 33, i: 14 }], log: false, wybrane: ['k49'], t: 'Ostatnia karta to as, czyli tylko 1. Przy K♠ prowadzisz 15 do 13, przy Q♦ 11 do 9. Gwiazda z jednym wolnym miejscem należy do tego, kto ma na nie dość wysoką kartę.', pokaz: ['k49'] },
    { ruchy: [{ k: 49, i: 29 }], log: false, t: '29 : 29, a remis wygrywa ten, kto zaczynał. Dwie gwiazdy jednego koloru dają jeszcze 2 punkty, trzy 3. Typowy błąd to wydać wysokie karty na początku: trzymaj je na odpowiedź.' },
  ],
};
