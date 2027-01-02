// Duck Soup. Ziarno 1, jedno rozdanie (72:63); ruchy z rady bota.
export default {
  kroki: [
    { z: 1, ruchy: [42], wybrane: ['k37'], t: 'Lewowa w dwóch częściach. W pierwszej bierze najniższa karta, w drugiej najwyższa, a na koniec punkty z obu mnożysz. Dokładasz, co chcesz, ale bije tylko kolor wyjścia. 5♥ jest niższa od 10♥, więc bierze.', pokaz: ['k37'] },
    { ruchy: [37, 52, 60, 43, 41, 3], log: false, wybrane: ['k14'], t: 'Dwie karty w jednym kolorze to 1 punkt, w dwóch kolorach 2. Zwycięzca bierze odkrytą kartę stosu, tu A♦, przegrany zakrytą. As jest teraz najniższy, a w drugiej części najwyższy.', pokaz: ['k14'] },
    { ruchy: [14, 55, 58, 45, 38, 10, 26], log: false, t: 'Dołożyłeś 10♦ tej samej wartości co 10♣. To kwak: lewa za 2 punkty jest twoja, nawet w innym kolorze. Bot może jeszcze dołożyć trzecią dziesiątkę i odebrać ci wszystko.' },
    { ruchy: ['duck', 54, 22, 'duck', 6, 4, 30, 46, 'duck', 19, 51, 35, 39, 59, 11, 'duck', 27, 18, 36, 44, 5, 8, 34, 40, 7, 12, 28, 21, 29, 23, 20, 25, 62, 53, 9, 57, 'duck', 24, 56, 'duck', 50, 61, 2, 13], log: false, t: '9 razy 8 to 72, a 9 razy 7 to 63. Typowy błąd to zbierać tylko w jednej części: 14 i 1 daje zaledwie 14. Gdy oddajesz lewę, dołóż w kolorze. Średnie karty wydawaj w pierwszej części, figury zostaw na drugą.' },
  ],
};
