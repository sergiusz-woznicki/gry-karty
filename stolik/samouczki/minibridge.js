// MiniBridge. Ziarno 1, solo (3BA wykonane); ruchy z rady bota.
export default {
  start: { tryb: 'solo' },
  kroki: [
    { z: 1, t: 'Brydż bez licytacji. Rozgrywa para, która ma więcej punktów: as 4, król 3, dama 2, walet 1. Widzisz obie swoje ręce i sam wybierasz kontrakt. Macie 26, a od 25 warto grać dograną, tu 3BA, czyli 9 lew.', pokaz: ['r:3N'] },
    { t: 'Osiem kart w kierach albo pikach razem? Wybierz ten kolor na atu. Tu pików jest siedem, kierów pięć, więc lepsze jest BA, gra bez atu. Poniżej 25 punktów wybieraj częściówkę: wystarczy 7 lew.' },
    { ruchy: ['3N', 62, 51, 56], log: false, wybrane: ['k50'], t: 'Grasz z obu rąk, z ręki N i ze swojej. Dokładasz do koloru, bierze najwyższa karta. Na A♠ dajesz najniższą, bo K♠ weźmie później.', pokaz: ['k50'] },
    { ruchy: [50, 59, 52, 60, 58, 46, 44, 34, 39, 13, 14, 2, 8, 45, 36, 37, 35, 22], log: false, wybrane: ['k28'], t: 'Kara to wasz kolor roboczy: masz K♦ Q♦ J♦, a N ma A♦ i długi kolor. Najpierw zgraj figury z krótszej ręki, a potem przejdź do dłuższej. Tak powstają dodatkowe lewy.', pokaz: ['k28'] },
    { ruchy: [23, 28, 19, 61, 5, 30, 53, 54, 6, 11, 57, 25, 29, 38, 20, 27, 41, 21, 18, 43, 42, 4, 40, 12, 9, 3, 7, 55, 10, 26, 24], log: false, t: 'Dziewięć lew, kontrakt wykonany, 400 punktów. Za brakującą lewę przeciwnicy dostają 50. Typowy błąd to od razu zgrywać asy. Policz najpierw pewne lewy i zastanów się, skąd wziąć resztę. Solo to osiem rozdań.' },
  ],
};
