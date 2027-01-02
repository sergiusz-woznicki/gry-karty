// Mahjong karciany. Ziarno 1 na 4 osoby, jedno rozdanie; ruchy z rady bota.
export default {
  kroki: [
    { z: 1, wybrane: ['k42'], t: 'Zbierasz cztery układy i parę, razem 14 kart. Układ to trzy takie same albo trzy kolejne liczby. Liczy się tylko barwa: 7♥ i 7♦ to ta sama karta. Samotną 10♥ możesz oddać.', ogolnie: ['7♥', '7♦'], pokaz: ['k42'] },
    { ruchy: [{ d: 42 }, 'trojka', { d: 173 }, { d: 29 }, { d: 45 }, { d: 157 }, { d: 44 }, { d: 141 }, { d: 59 }, { d: 58 }], log: false, t: 'Co turę dobierasz i odrzucasz. Cudzą odrzuconą kartę możesz porwać poza kolejką. Masz 10♣ i 10♠, więc 10♠ od Górnego daje trójkę. Ciąg wolno porwać tylko od gracza przed tobą.', pokaz: ['r:trojka'] },
    { ruchy: ['trojka'], log: false, wybrane: ['k188'], t: 'Porwany układ leży odkryty i już się nie zmienia. Dziesiątki i figury to smoki: pasują tylko do trójek, więc samotną Q♠ oddaj. Napis u góry mówi, ilu kart brakuje ci do wygranej.', pokaz: ['k188'] },
    { ruchy: [{ d: 139 }, { d: 153 }, { d: 10 }, { d: 156 }, { d: 188 }, { d: 179 }, 'trojka', { d: 38 }, 'trojka', { d: 12 }, { d: 11 }, { d: 155 }, 'trojka', { d: 162 }, { sek: [163, 164] }, { d: 131 }, 'nie', { d: 20 }, { d: 152 }, 'wygrana'], log: false, t: 'Prawy skończył pierwszy, na twojej karcie. Typowy błąd to czekać na jedną kartę: dwie sąsiednie, jak 5 i 6, czekają na dwie różne, a para albo dziura tylko na jedną. Gracie osiem rozdań.' },
  ],
};
