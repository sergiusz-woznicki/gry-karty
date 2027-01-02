// Russian Bank. Ziarno 1, początek partii; ruchy z rady bota.
export default {
  kroki: [
    { z: 1, ruchy: [{ k: 12, z: 'c2', d: 'c4' }, { k: 131, z: 'c7', d: 'c6' }, { k: 151, z: 'z', d: 'c2' }, { k: 173, z: 'z', d: 'c7' }, 'odkryj', 'koniec'], log: false, t: 'Dwa pasjanse na jednym stole, na wyścigi. Kolumny i bazy są wspólne, a twoje są zapas i talia. Kto pierwszy się ich pozbędzie, wygrywa. W kolumnie kładziesz o jeden niżej i w przeciwnej barwie.' },
    { t: 'Ruszasz wierzchnie karty, ile chcesz. Gdy nic już nie idzie, odkrywasz kartę z talii. Jeśli i jej nie zagrasz, trafia na odrzucone i tura się kończy. Dlatego najpierw zrób wszystko inne.', pokaz: ['r:odkryj'] },
    { ruchy: ['odkryj', 'koniec', 'odkryj', { k: 171, z: 't', d: 'c4' }, 'odkryj', 'koniec', { k: 151, z: 'c2', d: 'ro' }, { k: 26, z: 'z', d: 'c2' }], log: false, wybrane: ['k42', 'zo'], t: 'Możesz zawalać bota: na jego zapas albo odrzucone kładziesz kartę tego samego koloru, o jeden wyższą lub niższą. 10♥ z twojego zapasu pasuje na jego 9♥. Ty masz mniej, on więcej.', pokaz: ['k42', 'zo'] },
    { ruchy: [{ k: 42, z: 'z', d: 'zo' }, { k: 41, z: 'c1', d: 'zo' }, { k: 36, z: 'z', d: 'c1' }, 'odkryj', { k: 1, z: 't', d: 'b0' }, 'odkryj', { k: 33, z: 't', d: 'c0' }, { k: 33, z: 'c0', d: 'b2' }], log: false, t: 'As zaczyna bazę, a dalej rośnie ona w kolorze do króla. Puste miejsce w kolumnie zajmie każda karta, więc trzymaj je na coś z zapasu.' },
    { t: 'Zapas jest ważniejszy niż talia: każda karta z niego to krok do wygranej. Typowy błąd to odkrywać talię za szybko. Przed odkryciem sprawdź jeszcze raz kolumny, bazy i stosy bota.' },
  ],
};
