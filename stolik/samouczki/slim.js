// Slim Tricks. Ziarno 1, jedno rozdanie (bot przegrywa miserę); ruchy z rady bota.
export default {
  kroki: [
    { z: 1, ruchy: ['7'], t: 'Licytujecie, zanim dostaniecie wszystkie karty. Masz dziesięć, a bot mówi, że weźmie 7 z 10 lew. Możesz dać więcej albo spasować i bronić. Kto wygra, wybiera atu, grę bez atu albo miserę.', pokaz: ['r:pas', 'r:8'] },
    { ruchy: ['pas', 'misera'], log: false, wybrane: ['k13', 'k14', 'k61'], t: 'Bot wybrał miserę: to ty masz wziąć co najmniej 7 lew, więc musisz ich unikać. Cała talia jest rozdana, znasz więc jego karty. Odkładasz trzy karty na ostatnie lewy, tu najgroźniejsze ♣ i K♠.', pokaz: ['k13', 'k14', 'k61'] },
    { ruchy: [13, 14, 61, 30, 25, 46, 59, 57], log: false, wybrane: ['k56'], t: 'Przez sześć lew każdy gra po dwie karty, na zmianę. Na 9♠ możesz więc dołożyć dwa razy. W miserze pozbywaj się wysokich wtedy, gdy lewa i tak nie jest twoja.', pokaz: ['k56'] },
    { ruchy: [62, 58, 56, 55, 44, 60, 42, 40, 43, 41, 24, 27, 8, 23, 7], log: false, wybrane: ['k45'], t: 'Od siódmej lewy gracie po jednej karcie, a na trzy ostatnie wracają odłożone. Gdy nie masz koloru, zrzucasz groźne wysokie karty.', pokaz: ['k45'] },
    { ruchy: [11, 45, 12, 10, 28, 9, 26, 39, 29, 25, 13, 46, 14, 30, 61], log: false, t: 'Bot pomylił się o pięć lew i dostajesz 20 punktów. Dokładne trafienie jest warte dwa razy tyle, ile wynosi zapowiedź. W zwykłej grze na koniec odkładaj nie asy, tylko karty z długiego koloru: gdy reszta zejdzie, biorą.' },
  ],
};
