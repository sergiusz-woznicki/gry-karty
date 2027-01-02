// Cross Purposes. Ziarno 1 we dwoje (24:81); ruchy z rady bota.
export default {
  start: { wynik: 'suma' },
  kroki: [
    { z: 1, t: 'Jeden wybiera atu, drugi wartość, która będzie najstarsza. Dalej idzie w dół i w koło: gdy najstarsze są ósemki, po dwójce jest as, potem król. Mówisz pierwszy jedno albo drugie, a bot dokłada resztę.', pokaz: ['r:r13'] },
    { ruchy: ['r13', 'H'], log: false, wybrane: ['k39'], t: 'Wybrałeś króle, więc as jest teraz najsłabszy. Bot dodał atu ♥. Masz tylko trzy ♥, dlatego wychodzisz atutem, żeby bot szybciej się ich pozbył. Gracie 13 lew, do koloru.', pokaz: ['k39'] },
    { ruchy: [39, 41, 9, 12, 54, 56, 42, 43], log: false, wybrane: ['k61'], t: 'Twoje króle biorą na pewno, chyba że bot przebije. Zgraj je, póki ma karty w tych kolorach. Długi kolor to powód, żeby wybierać atu, kilka kart tej samej wartości: żeby wybierać wartość.', pokaz: ['k61'] },
    { ruchy: [61, 60, 27, 19, 29, 35, 13, 8, 10, 37, 28, 46, 6, 52, 5, 51, 38, 55, 'r9', 'C', 53, 58, 57, 50, 36, 44, 34, 45, 7, 14, 62, 11, 3, 2, 21, 25, 40, 4, 22, 24, 59, 26, 18, 20, 30, 23], log: false, t: 'Dwie fazy po 13 lew, a w drugiej role wyboru się zamieniają. Wynik to lewy z drugiej fazy razy lewy z pierwszej plus 1. Typowy błąd to odpuścić jedną fazę. Na początek wybierz prostą sumę lew.' },
  ],
};
