// Saint Poker. Ziarno 1 we dwoje (13:23); ruchy z rady bota.
export default {
  kroki: [
    { z: 1, wybrane: ['k55'], t: 'Osiem rund pokera z jednej ręki. Na stole leżą wspólne karty i każdy dokłada do nich jedną. Wybierz taką, która pomoże tobie: masz kilka ♠, więc 7♠ zbiera kolor razem z 8♠.', pokaz: ['k55'] },
    { ruchy: [55, 51], log: false, wybrane: ['k54', 'k61'], t: 'Teraz dwie karty z ręki. Liczy się najlepsze pięć z siedmiu: pięciu na stole i twoich dwóch. 6♠ i K♠ robią kolor. Pierwsza runda daje 1 punkt, druga 2, ostatnia aż 8.', pokaz: ['k54', 'k61'] },
    { ruchy: [{ k: [54, 61] }, { k: [19, 41] }, 61], log: false, wybrane: ['k19'], t: 'Karty wracają na ręce. Pierwszy wybiera ten, kto miał słabszy układ, każdy bierze po dwie. Przegrana też więc coś daje. 3♦ z tej rundy może zbudować trójkę w następnej.', pokaz: ['k19'] },
    { ruchy: [19, 6, 41, 19, 60], log: false, t: 'Karty na następną rundę widać z góry, a to, co ktoś wziął ze stołu, jest znane. Zbieraj pary na koniec: cztery ostatnie rundy to 26 punktów, cztery pierwsze tylko 10.', pokaz: ['k41', 'k39'] },
    { ruchy: [{ k: [39, 41] }, { k: [6, 27] }, 60, 27, 39, 46, 12, 39, { k: [27, 29] }, { k: [5, 10] }, 12, 29, 27, 14, 37, 61, { k: [28, 29] }, { k: [12, 13] }, 13, 44, 29, 28, 14, 13, { k: [46, 52] }, { k: [43, 60] }, 43, 60, 30, 52, 60, 30, { k: [28, 44] }, { k: [29, 42] }, 28, 11, 42, 50, 8, 50, { k: [42, 52] }, { k: [11, 43] }, 8, 11, 43, 42, 8, 42, { k: [28, 43] }, { k: [11, 27] }], log: false, t: '13 : 23. Typowy błąd to wydać najlepsze karty na początku. Gdy rundy i tak nie wygrasz, pokaż słabe karty i weź potem najlepszą ze stołu.' },
  ],
};
