// 500. Ziarno 1 w parach, jedno rozdanie (7 kier wykonane); ruchy z rady bota.
export default {
  kroki: [
    { z: 1, ruchy: ['pas', 'pas', '6D', '6N'], log: false, t: 'Lewowa w parach. Licytujecie, ile z dziesięciu lew weźmiecie i w jakim atu, od 6 w górę. Masz pięć ♥, a partner coś dołoży, więc przebijasz 6BA odzywką 7 ♥. Pas jest ostateczny.', pokaz: ['r:7H'] },
    { ruchy: ['7H', 'pas'], log: false, wybrane: ['k59', 'k5', 'k21'], t: 'Kto wygra licytację, bierze trzy karty talonu i odkłada trzy dowolne. Pozbywasz się krótkich kolorów. Uwaga na walety: najwyższe atuty to joker, walet atu i walet drugiego koloru tej samej barwy.', pokaz: ['k59', 'k5', 'k21'] },
    { ruchy: [59, 5, 21, 29, 24], log: false, t: 'Wychodzi rozgrywający. Przy atu ♥ najwyższe są więc joker, J♥ i J♦. Dokładać trzeba do koloru, a brak koloru pozwala przebić. Partner gra sam i też zbiera lewy dla was.', ogolnie: ['J♦'] },
    { ruchy: [30, 22, 14, 9, 20, 10], log: false, wybrane: ['k43'], t: 'Partner wziął już dwie. Teraz ściągasz atuty najwyższym, jaki masz: J♥ przebija tylko joker. Gdy rywale nie mają już atutów, biorą też twoje boczne karty.', pokaz: ['k43'] },
    { ruchy: [61, 53, 62, 54, 23, 28, 27, 25, 55, 57, 26, 60, 39, 46, 42, 43, 41, 79, 56, 37, 13, 11, 44, 36, 58, 45, 8, 6, 40, 7, 12, 38], log: false, t: 'Dokładnie siedem lew. Typowy błąd to liczyć na talon: daje przeciętnie jedną lewę. W klasycznej punktacji do 500 jest jeszcze misera, czyli gra bez ani jednej lewy, samemu przeciw dwóm.' },
  ],
};
