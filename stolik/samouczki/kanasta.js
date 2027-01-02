// Kanasta odchudzona. Ziarno 1 w parach, jedno rozdanie (2:0); ruchy z rady bota.
export default {
  kroki: [
    { z: 1, ruchy: ['r0', { d: 38 }, 'r0', { m: [167, 23, 39] }, { d: 133 }], log: false, t: 'W parach zbieracie po siedem kart tej samej wartości, to kanasta. Kolory się nie liczą. W turze bierzesz jedną z pięciu odkrytych kart, wykładasz, co chcesz, i jedną odrzucasz.' },
    { ruchy: ['r0'], log: false, wybrane: ['k43', 'k139', 'k187', 'k171'], t: 'J♥ z rynku i masz cztery walety. Nowy układ to co najmniej trzy równe karty. Układy są wspólne z partnerem: on dołoży swoje walety, gdy na nie trafi.', pokaz: ['k43', 'k139', 'k187', 'k171'] },
    { ruchy: [{ m: [43, 139, 187, 171] }], log: false, wybrane: ['k189'], t: 'Odrzucasz kartę, której nie zbieracie. Każdej wartości jest w dwóch taliach osiem, więc licz, ile jeszcze krąży. Wartość, którą zbierają rywale, zatrzymuj u siebie.', pokaz: ['k189'] },
    { ruchy: [{ d: 189 }, 'r2', { m: [36, 148, 180] }, { m: [151, 135] }, { d: 147 }, 'r1', { d: 60 }, 'r0', { d: 6 }, 'r0', { m: [153, 57, 25] }, { d: 8 }, 'r0', { d: 22 }, 'r3', { m: [185, 169, 137] }, { d: 10 }, 'r3', { m: [4] }, { d: 170 }, 'r4', { m: [9] }, { d: 30 }, 'r4', { m: [164] }, { d: 154 }, 'r0', { d: 130 }, 'r3', { m: [55] }, { d: 152 }, 'r3', { m: [11] }, { d: 142 }, 'r2', { m: [28, 172, 140] }, { d: 45 }, 'r0', { d: 178 }, 'r4', { m: [12] }, { d: 13 }, 'r2', { m: [50, 162, 34] }], log: false, t: 'Kanasta i zamknięcie: 2 punkty. Zamknąć wolno dopiero, gdy para ma kanastę. Typowy błąd to zaczynać zbyt wiele układów naraz. Gracie trzy rozdania.' },
  ],
  warianty: [
    { z: 1, o: { wersja: 'klasyczna' }, t: 'Klasyczna: zamiast rynku jest stos odrzuconych, który bierze się w całości, gdy wierzchnia karta pasuje do pary z ręki. Dwójki i jokery są dzikie. Karty i kanasty mają punkty, a gra idzie do 5000.' },
  ],
};
