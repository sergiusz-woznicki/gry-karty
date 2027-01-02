// Finesse. Ziarno 1, jedno rozdanie (3:10); ruchy z rady bota.
export default {
  start: { do: '25' },
  kroki: [
    { z: 1, ruchy: [41, 36], wybrane: ['k46'], t: 'Lewowa w parach bez licytacji. Partner wyszedł w 9♥, a kolor pierwszej karty to atu. Dokładasz do koloru, a gdy go nie masz, dajesz cokolwiek. As jest najwyższy, więc A♥ bierze.', pokaz: ['k46'] },
    { ruchy: [46, 39], log: false, wybrane: ['k61'], t: 'Przed każdym leżą trzy odkryte karty, ale zagrywa nimi jego partner. Wychodzisz więc z ręki albo jedną z trzech leżących przed partnerem, na przykład K♠. Swoich trzech nie możesz zagrać.', pokaz: ['k61'] },
    { ruchy: [38, 45, 40, 173, 34, 171, 44, 54, 51, 7, 8, 14, 139, 43, 21, 22, 55, 155, 4, 13, 10, 12, 27, 23, 157, 20], log: false, wybrane: ['k58'], t: 'Partner wyszedł twoim J♦ ze stołu. Lewa liczy się z twojego miejsca, a ty uzupełniasz lukę kartą z ręki. Połóż kolor, którego tam brakuje, żeby partner miał wybór.', pokaz: ['k58'] },
    { ruchy: [58, 140, 9], log: false, wybrane: ['k29'], t: 'W talii są po dwa króle, damy i walety każdego koloru. Z dwóch równych kart wygrywa zagrana wcześniej. Nie masz już ♣ ani atu, więc dokładasz, co chcesz.', pokaz: ['k29'] },
    { ruchy: [29, 141, 42, 24, 35, 50, 53, 37, 59, 5, 62, 188, 6, 187, 3, 28, 11, 30, 57, 156, 53, 189, 172, 52, 19], log: false, t: 'Najwięcej, bo 20 punktów, daje równo 10 lew: 9 i 11 tylko 10, a 7 i 13 po 2. Ostatnia lewa to jeszcze 4. Za atu, które zostało na waszym stole, jest minus 3.' },
    { t: 'Typowy błąd to brać wszystko. Macie dziesięć lew? Resztę oddaj, byle nie ostatnią. Rywale mają dziesięć? Wciśnij im jedenastą, a stracą połowę. Słabe karty: zachowaj coś na ostatnią lewę.' },
  ],
};
