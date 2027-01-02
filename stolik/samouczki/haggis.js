// Haggis. Ziarno 1, jedno rozdanie (15:71); ruchy z rady bota.
export default {
  start: { do: '100' },
  kroki: [
    { z: 1, t: 'Pozbądź się kart pierwszy. Zagrywasz pojedyncze, grupy równych, ciągi w jednym kolorze i schody, czyli kolejne pary. Rywal bije tym samym rodzajem i liczbą kart, tylko wyżej, albo pasuje.' },
    { ruchy: ['z30', { t: 'x', n: 12, hi: 7, k: [18, 3, 4, 20, 5, 21, 6, 22, 7, 203, 204, 205], w: 2 }, 'pas', { t: 's', n: 1, hi: 2, k: [50] }, 'pas', { t: 's', n: 1, hi: 9, k: [9] }], log: false, wybrane: ['k77'], t: 'Każdy ma swojego waleta, damę i króla, odkryte od początku. Sama figura to 11, 12 albo 13, więc król bierze tu lewę i daje ci wyjście. Zakład 30 mówi, że bot chce skończyć pierwszy.', pokaz: ['k77'] },
    { ruchy: [{ t: 's', n: 1, hi: 13, k: [77] }, 'pas'], log: false, wybrane: ['k23', 'k24', 'k40', 'k25', 'k41', 'k75'], t: 'W układzie figura zastępuje dowolną kartę od 2 do 10. Walet dopełnia schody 7, 8, 9 w dwóch kolorach i znika sześć kart naraz. Same figury razem to bomba, która bije wszystko.', pokaz: ['k23', 'k24', 'k40', 'k25', 'k41', 'k75'] },
    { ruchy: [{ t: 'x', n: 6, hi: 9, k: [23, 24, 40, 25, 41, 75], w: 2 }, 'pas', { t: 'c', n: 4, hi: 6, k: [51, 52, 54, 76] }, 'pas', { t: 'g', n: 2, hi: 8, k: [8, 56] }, { t: 'g', n: 2, hi: 10, k: [58, 42] }, 'pas', { t: 's', n: 1, hi: 7, k: [39] }], log: false, t: 'Za każdą kartę u przegranego jest 5 punktów, do tego 3, 5, 7, 9 i figury w lewach, i zakład. Typowy błąd to spalić figury na początku: każda potrafi raz odzyskać wyjście. Lewę wziętą bombą dostaje rywal.' },
  ],
};
