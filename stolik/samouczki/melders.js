// Melders High. Ziarno 1 we dwoje (wygrana 18:14); ruchy z rady bota.
export default {
  kroki: [
    { z: 1, t: 'W czterech rundach odkładasz cztery grupy: z czterech kart, trzech, dwóch i jednej. Każdą raz i każda punktuje inaczej. Jedna karta pasuje zwykle do kilku, i w tym cała zabawa.' },
    { wybrane: ['k24', 'k19', 'k34'], t: 'Kujony to trzy karty, razem dokładnie 13. Dają 3 punkty za każdy różny kolor. 8♦ 3♦ 2♥ to 13 w dwóch kolorach, czyli 6. Te punkty są pewne i nie zależą od nikogo.', pokaz: ['k24', 'k19', 'k34'] },
    { ruchy: [{ k: [19, 24, 34] }, { k: [26] }, 57], log: false, wybrane: ['k51'], t: 'Potem każdy bierze kartę z wymiany, a pierwszy wybiera ten, kto odłożył mniejszą grupę. Bot dał samotnika, więc był przed tobą. 3♠ przyda ci się, bo K♠ jest twoim nauczycielem i lubi ♠ w elicie.', pokaz: ['k51'] },
    { ruchy: [51], log: false, wybrane: ['k39', 'k51'], t: 'Elita to dwie karty. Każda daje punkt za każdą kartę swojego koloru u rywala, więc czekaj, aż widać, co zbiera. Król-nauczyciel dokłada 2 za elitę w swoim kolorze.', pokaz: ['k39', 'k51'] },
    { ruchy: [{ k: [39, 51] }, { k: [41, 52, 57, 58] }, 23, 37], log: false, wybrane: ['k42'], t: 'Samotnik to jedna karta: plus 4, gdy nic w twojej klasie nie ma jego koloru ani wartości, inaczej minus 1 za każdą taką. Tu 10♥ trafia na dwa ♥, więc odłożona za późno kosztuje.', pokaz: ['k42'] },
    { ruchy: [{ k: [42] }, { k: [3, 5, 37] }, 18, 40], log: false, wybrane: ['k25', 'k23', 'k22', 'k18'], t: 'Sportowcy: cztery karty. Liczy się suma w najliczniejszym kolorze, a gdy jest co najmniej taka jak u rywala, dostajesz punkt za każdą kartę tego koloru. Cztery ♦ to 24, bot ma ♠ za 23.', pokaz: ['k25', 'k23', 'k22', 'k18'] },
    { ruchy: [{ k: [18, 22, 23, 25] }, { k: [35, 40] }], log: false, t: '18 : 14. Typowy błąd to odkładać samotnika na koniec: wcześnie daje też pierwszy wybór z wymiany. Sportowców zostaw raczej na później, bo widzisz już, ile trzeba pobić.' },
  ],
};
