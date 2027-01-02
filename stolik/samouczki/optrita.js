// Optrita. Ziarno 1, pierwsza runda (2:4); ruchy z rady bota.
export default {
  kroki: [
    { z: 1, wybrane: ['k18'], t: 'Grasz sam przeciw siatce zakrytych kart. Najpierw odkładasz jedną kartę z ręki: jej kolor będzie atu, ale tylko dla siatki. Wybierz kolor, którego masz dużo i nie widać go na stole, tu ♦.', pokaz: ['k18'] },
    { ruchy: [18], log: false, wybrane: ['k39', 'l5'], t: 'Strzelasz kartą w rząd albo kolumnę, z wybranego brzegu. Karty odkrywają się po kolei, aż trafi się twój kolor, a wyższa z dwóch bierze lewę. Tu widać 5♥, więc 7♥ z prawej ma dużą szansę.', pokaz: ['k39', 'l5'] },
    { ruchy: [{ k: 39, l: 5 }], log: false, t: 'Udało się, 1 : 0. Zabrana karta zostawia dziurę, a linii z dziurą nie można już atakować. Każdy strzał odsłania też karty, więc następny masz lepiej policzony.' },
    { ruchy: [{ k: 23, l: 12 }, { k: 53, l: 10 }], log: false, wybrane: ['k24'], t: 'Gdy w linii nie ma twojego koloru, ale jest atu siatki, przegrywasz. Karty w kolorze atu są od tego wolne: brak ♦ w linii to po prostu wygrana. Dlatego 8♦ zostaw na nieznaną linię.', pokaz: ['k24'] },
    { ruchy: [{ k: 52, l: 21 }, { k: 24, l: 22 }, { k: 35, l: 3 }], log: false, t: 'Runda ma sześć strzałów. Musisz zebrać 21 lew, zanim zrobi to siatka. Typowy błąd to strzelać średnią kartą w ciemno: w nieznane linie wysyłaj asy, a średnie tam, gdzie widać niższą kartę w twoim kolorze.' },
  ],
};
