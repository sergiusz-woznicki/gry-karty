// Pikieta. Ziarno 1, pierwsze rozdanie (43:6); ruchy z rady bota.
export default {
  start: { wersja: 'prosta' },
  kroki: [
    { z: 1, ruchy: [{ o: [9, 24, 25, 55, 57] }], wybrane: ['k56', 'k40', 'k39'], t: 'Punkty są za układy na ręce i za lewy. Najpierw wymiana: możesz odrzucić do trzech kart i wziąć nowe. Zostawiasz długi kolor ♦ i wysokie, a oddajesz niepotrzebne 7♥, 8♥ i 8♠.', pokaz: ['k56', 'k40', 'k39'] },
    { ruchy: [{ o: [39, 40, 56] }], log: false, t: 'Potem porównanie. Kolor: kto ma najwięcej kart jednego koloru. Sekwens: karty po kolei. Grupa: trzy albo cztery równe od dziesiątki w górę. Punkty w każdej kategorii bierze tylko ten, kto ma najlepszy układ.', pokaz: [] },
    { ruchy: [58], log: false, wybrane: ['k62'], t: 'Wygrałeś wszystkie trzy: 6 za ♦, 15 za sekwens i 3 za trójkę królów. Sekwens z pięciu kart jest najcenniejszy. Teraz dwanaście lew bez atu, dokładać trzeba do koloru.', pokaz: ['k62'] },
    { ruchy: [62], log: false, wybrane: ['k29'], t: 'Punkt jest za każde wyjście i za lewę z wyjścia rywala, a 10 za większość lew. Masz całe ♦ od asa w dół, więc wychodzisz i bierzesz lewę za lewą.', pokaz: ['k29'] },
    { ruchy: [29, 8, 28, 59, 30, 11, 27, 60, 23, 12, 26, 41, 61, 42, 13, 14, 46, 43, 45, 10, 44, 7], log: false, t: '43 : 6, a partia to sześć rozdań. Typowy błąd to wymieniać za mało kart. Kto wychodzi pierwszy, może wziąć aż pięć. Na początek wybierz prostą punktację, bez premii pik i repik.' },
  ],
};
