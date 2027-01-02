// Remik z rynkiem. Ziarno 1 we dwoje, jedno rozdanie (wygrane); ruchy z rady bota.
export default {
  kroki: [
    { z: 1, wybrane: ['r4'], t: 'Remik bez dobierania w ciemno: wybierasz jedną z pięciu odkrytych kart. 5♥ łączy twoje 4♥ i 6♥ w ciąg. Układy to trzy równe w różnych kolorach albo co najmniej trzy po kolei w kolorze.', pokaz: ['r4'] },
    { ruchy: [{ r: 4 }], log: false, wybrane: ['k36', 'k37', 'k38'], t: 'Zaznaczasz karty i wykładasz od razu, ile chcesz. Na koniec tury odrzucasz jedną. Kto pierwszy nie ma kart, zamyka rozdanie, a pozostali tracą punkt za każdą kartę na ręce.', pokaz: ['k36', 'k37', 'k38'] },
    { ruchy: [{ m: [36, 37, 38] }, { d: 28 }, { r: 1 }, { m: [40, 41, 42] }, { m: [50, 18, 34] }, { d: 12 }, { r: 1 }], log: false, t: 'Do każdego układu na stole możesz dokładać, także do cudzego. Możesz też zabrać z niego skrajną kartę, jeśli to, co zostanie, jest poprawne, a ty od razu użyjesz jej u siebie.', pokaz: ['u0', 'u1', 'u2'] },
    { ruchy: [{ m: [53, 54, 55] }, { d: 60 }, { r: 4 }, { d: 59 }, 'odrz', { m: [27, 11, 59] }, { d: 7 }, { r: 0 }, { d: 26 }, { r: 4 }, { k: 2, u: 2 }, { d: 51 }, { r: 4 }, { k: 43, u: 1 }, { d: 9 }], log: false, t: 'Zamknięte, bot zostaje z trzema kartami. Typowy błąd to brać z rynku kartę, która pasuje tylko do jednej: szukaj takich, które łączą się z dwiema. Gracie cztery rozdania.' },
  ],
};
