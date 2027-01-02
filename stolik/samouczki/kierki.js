// Kierki. Ziarno 1 na 4 osoby, pierwsze rozdanie; ruchy z rady bota.
export default {
  kroki: [
    { z: 1, ruchy: [62, 59, 57], log: false, wybrane: ['k28'], t: 'Jedenaście rozdań, a w każdym wiadomo, czego nie brać. Pierwsze to bez lew: każda jest na minus. Najpierw podajesz trzy karty. Oddaj kolor krótki i wysoki, tu Q♦, K♦ i J♦.', pokaz: ['k28'] },
    { ruchy: [28, 29, 27, 60, 56, 13, 44, 45, 30, 53], log: false, wybrane: ['k51'], t: 'Nie masz już żadnej ♦, więc gdy ktoś wyjdzie w ten kolor, zrzucisz, co chcesz. Na 5♠ dajesz 3♠. Dokładać do koloru trzeba, ale bić nie musisz.', pokaz: ['k51'] },
    { ruchy: [51, 27, 50, 7], log: false, wybrane: ['k12'], t: 'Wysokie karty w krótkim kolorze są najgroźniejsze. Q♣ pozbądź się wcześnie, póki ktoś inny może dać wyżej. Wychodź najniższą kartą z długiego koloru.', pokaz: ['k12'] },
    { t: 'Dalej karane są kiery, damy, królowie i walety, sam K♥ oraz siódma i ostatnia lewa. Siódme rozdanie, rozbójnik, karze za wszystko naraz. Ono zwykle rozstrzyga.', ogolnie: ['K♥'] },
    { ruchy: [12, 9, 11, 8, 6, 3, 2, 37, 35, 60, 36, 39, 38, 58, 34, 54, 29, 56, 44, 4, 45, 43, 10, 19, 20, 18, 57, 21, 25, 62, 28, 5, 13, 23, 61, 26, 24, 55, 46, 22, 30, 52, 41, 40, 59, 42, 14], log: false, t: 'Cztery ostatnie rozdania są na plus: rozdający wybiera atu po pięciu kartach, a każda lewa to punkt. Typowy błąd to trzymać damy i K♥ zbyt długo: zrzuć je przy pierwszej okazji, gdy brakuje ci koloru.', ogolnie: ['K♥'] },
  ],
};
