// Poker równoległy. Ziarno 1, jedno rozdanie (12:7); ruchy z rady bota.
export default {
  kroki: [
    { z: 1, t: 'Obaj macie te same 25 kart. Układasz z nich w ciemno pięć pakietów po pięć i porównujecie pierwszy z pierwszym, drugi z drugim. Pokazy są warte 3, 4, 5, 6 i 7 punktów, wystarczy 13 z 25.' },
    { ruchy: [{ k: 7 }, { k: 24 }, { k: 39 }, { k: 40 }, { k: 55 }], log: false, t: 'Klikasz kartę i trafia do pakietu. Full w pierwszym kosztuje tylko karty, których szkoda do mocniejszych układów. Najpierw policz pokery, czyli pięć kolejnych w kolorze: tu są aż trzy.' },
    { ruchy: [{ k: 14 }, { k: 25 }, { k: 26 }, { k: 30 }, { k: 41 }, { k: 8 }, { k: 9 }, { k: 10 }, { k: 11 }, { k: 12 }, { k: 42 }, { k: 43 }, { k: 44 }, { k: 45 }, { k: 46 }, { k: 57 }, { k: 58 }, { k: 59 }, { k: 60 }, { k: 61 }], log: false, t: 'Od najsłabszego do najmocniejszego: to pierwsze, co przychodzi do głowy. Bot zna dokładnie te same możliwości, więc takie ułożenie łatwo przewidzieć.', pokaz: ['r:gotowe'] },
    { ruchy: ['gotowe', { u: [[9, 14, 25, 41, 57], [7, 30, 39, 55, 61], [10, 11, 26, 58, 59], [42, 43, 44, 45, 46], [8, 12, 24, 40, 60]] }], log: false, t: '12 : 7, wygrywasz. Remis pokazu nie daje punktów nikomu. Dobrze jest oddać jeden pokaz śmieciami, a resztę wygrać o włos. Typowy błąd to chcieć wygrać wszystko.' },
  ],
};
