// Open Whist. Ziarno 1, solo (12 lew przy celu 8); ruchy z rady bota.
export default {
  start: { tryb: 'solo', cel: 'latwy' },
  kroki: [
    { z: 1, ruchy: [7], t: 'Whist, w którym wszystkie karty leżą odkryte w kolumnach. Zagrać możesz tylko kartę z wierzchu kolumny. Prowadzisz ręce N i S, a przeciw tobie gra automa. Tu trzeba wziąć 8 lew z 13.' },
    { wybrane: ['k39'], t: 'Do koloru dokładasz tylko wtedy, gdy masz go na wierzchu. Żadna twoja wierzchnia karta nie jest ♣, więc możesz dać cokolwiek. A♣ na wierzchu ręki N i tak pobije 7♣. Atu to ♦.', pokaz: ['k39'] },
    { ruchy: [39, 5, 14], log: false, wybrane: ['k45'], t: 'Lewa wasza, wychodzi N. Zagrana karta odsłania następną, od razu do użycia. Zanim zagrasz, sprawdź dwie rzeczy: co odsłonisz sobie i czego nie chcesz jeszcze pokazać.', pokaz: ['k45'] },
    { ruchy: [45, 40, 37, 42, 20, 24, 29, 56, 8, 9, 11, 2, 44, 34, 51, 35, 3, 25], log: false, wybrane: ['k28'], t: 'E dał 9♦, a ty możesz przebić Q♦. Atu na wierzchu trzymaj, póki przeciwnik ma czym bić, a zakopane wysokie atu odkop przed końcem.', pokaz: ['k28'] },
    { ruchy: [28, 6, 27, 19, 22, 59, 43, 38, 4, 57, 55, 10, 50, 62, 18, 54, 41, 21, 26, 23, 12, 60, 58, 53, 52, 13, 30, 36, 61, 46], log: false, t: 'Dwanaście lew. Nie ma tu niczego ukrytego, decyduje tylko kolejność. Typowy błąd to opróżniać krótkie kolumny bez planu: mniej wierzchów to mniejszy wybór. We dwoje każdy prowadzi dwie ręce naprzeciw siebie.' },
  ],
};
