// Spandauer. Ziarno 1, jedno rozdanie (wygrane); ruchy z rady bota.
export default {
  start: { kostka: 'nie' },
  kroki: [
    { z: 1, wybrane: ['k54'], t: 'Pozbądź się kart pierwszy. Haczyk: kart na ręce nie wolno przestawiać, a układ to karty leżące obok siebie. Na początek oddajesz jedną botowi. 6♠ leży między A♠ a 5♣ i do sąsiadów nie pasuje.', pokaz: ['k54'] },
    { ruchy: [{ o: 54 }, { o: 39 }], log: false, t: '7♥ od bota wstawiasz, gdzie chcesz. Wybierz miejsce obok karty, z którą utworzy układ: równe wartości albo kolejne w jednym kolorze. Uwaga, w talii nie ma 2, 8 ani 9.', pokaz: ['m12'] },
    { ruchy: [{ v: 12 }, { v: 6 }, { g: [44] }], log: false, wybrane: ['k29'], t: 'Przebijasz tym samym rodzajem i taką samą liczbą kart, byle wyżej. Na Q♥ idzie K♦, a Q♥ zbierasz na swój stos. Gdy K♦ zniknie, A♥ i A♦ będą leżeć obok siebie i zrobi się para.', pokaz: ['k29'] },
    { ruchy: [{ g: [29] }, { w: 29, za: 13 }, { g: [53] }, { g: [23] }, { g: [46] }, { p: 11, za: -1 }, { g: [28] }, { d: 60 }], log: false, t: 'Bot nie przebił, tylko dołożył Q♠ do twojej Q♦ i teraz para jest jego. Możesz zrobić to samo jedną kartą z dowolnego miejsca ręki, na przykład Q♣. To dobry sposób na pozbycie się samotnych kart.', pokaz: ['stol', 'r:pas'] },
    { ruchy: [{ w: 28, za: 58 }, 'x2', 'tak', { g: [19] }, { g: [37] }, { g: [11] }, { p: 21, za: 62 }, { g: [13] }, { w: 13, za: 39 }, { g: [4, 20] }], log: false, t: 'Ten sam pomysł: do 4♣ 4♦ dołóż 4♥, a powstanie trójka. W ciągu też możesz dokładać z jednego albo drugiego końca, do pięciu kart.', pokaz: ['k36'] },
    { ruchy: [{ d: 36 }, { d: 52 }], log: false, wybrane: ['k4'], t: 'Pas to nie strata. Bierzesz jedną kartę ze stołu albo przestawiasz swoją. 4♣ wstawiona za 5♣ utworzy ciąg. Kto grał ostatni, zbiera resztę i wychodzi.', pokaz: ['k4'] },
    { ruchy: [{ w: 4, za: 5 }, { g: [14] }, { d: 13 }, { w: 13, za: 29 }, { g: [21, 5] }, { g: [29, 13] }, { d: 61 }, { w: 13, za: 27 }, 'x2', 'tak', { g: [39] }, { g: [13] }, { w: 13, za: 45 }, 'x2', 'tak', { g: [51] }, { g: [4] }, { g: [55] }, { g: [26] }, { d: 10 }, { d: 58 }, { p: 6, za: 22 }, { g: [28, 12] }, { p: 54, za: 6 }, { g: [45] }, { w: 45, za: -1 }, { g: [7] }, { d: 6 }, { p: 30, za: 62 }, { g: [22, 54, 38] }, { p: 43, za: 13 }, { g: [27] }, { d: 43 }, 'pas', { g: [62, 30] }, { w: 62, za: 45 }, { g: [13] }], log: false, t: 'Bez kart: 1 punkt, a 2, gdy zebrałeś 25 kart, 3 od 30. Typowy błąd to grać najwyższe zamiast tych, które rozdzielają pasujące do siebie. Podwajanie stawki zostaw na później: przyjęte mnoży wynik, tu aż przez 8.' },
  ],
};
