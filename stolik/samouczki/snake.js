// Black Snake. Ziarno 1 we dwoje (wygrana 33:31); ruchy z rady bota.
export default {
  kroki: [
    { z: 1, ruchy: [{ r: 36 }, 'talia'], t: 'Na środku leżą wspólne tory. Kładziesz na nie ciągi kart, a dłuższy ciąg daje dużo więcej punktów: 1, 3, 5, a za cztery karty aż 7. Kto pierwszy dojdzie do 30, kończy grę.', pokaz: ['t0', 't1'] },
    { wybrane: ['r7'], t: 'W turze albo bierzesz dwie karty, odkryte lub z talii, albo kładziesz jeden ciąg. Bierz takie, które pasują do toru albo do tego, co masz. 7♣ pasuje do szóstki.', pokaz: ['r7'] },
    { ruchy: ['talia', { r: 7 }, { t: 1, k: [36, 51, 60, 1] }, { r: 42 }, 'talia', { r: 56 }, { r: 58 }], log: false, wybrane: ['t1', 'k42', 'k28', 'k27', 'k7'], t: 'Ciąg zaczyna się kartą o jeden wyższą albo niższą od wierzchu i idzie dalej w tę samą stronę. Po asie jest 10, a figura zastępuje dowolną liczbę. Od A♣: 10♥, 9, 8 i 7♣, czyli 7 punktów.', pokaz: ['t1', 'k42', 'k28', 'k27', 'k7'] },
    { ruchy: [{ t: 1, k: [42, 28, 27, 7] }, 'talia', 'talia', 'talia', 'talia', { r: 61 }, { r: 35 }, 'talia', { r: 19 }, { t: 1, k: [38, 61, 52, 35] }, { r: 6 }, { r: 39 }, 'talia', 'talia'], log: false, wybrane: ['t0', 'k23', 'k24', 'k11', 'k10'], t: 'Teraz w górę od 6♠: 7♦, 8♦, J♣ jako 9 i 10♣. Ostatnia karta ciągu nie może być figurą. Figury oszczędzaj na taką brakującą kartę w środku.', pokaz: ['t0', 'k23', 'k24', 'k11', 'k10'] },
    { ruchy: [{ t: 0, k: [23, 24, 11, 10] }, { r: 3 }, { r: 44 }, { r: 43 }, { r: 2 }, { r: 13 }, { r: 49 }, { r: 20 }, { r: 21 }, { r: 37 }, { r: 45 }, { r: 25 }, { r: 8 }, { t: 1, k: [29, 49, 58, 57] }, { t: 0, k: [33, 2, 19, 20] }, { t: 0, k: [37, 22, 44, 56] }, { t: 0, k: [25, 43, 17] }, { t: 0, k: [13, 3] }, { t: 1, k: [8, 39, 6, 21] }], log: false, t: '33 : 31. Typowy błąd to kłaść pojedyncze karty: kosztują całą turę za jeden punkt. Zbieraj cztery, piąta nic już nie dodaje. Tor, na który rywal czeka, możesz mu zmienić krótkim ciągiem.' },
  ],
};
