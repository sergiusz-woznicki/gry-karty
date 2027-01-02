// Equilibriscola. Ziarno 1, jedno rozdanie (kontrakt prawego); ruchy z rady bota.
export default {
  start: { do: '250' },
  kroki: [
    { z: 1, ruchy: ['38S', '39N'], t: 'Lewowa w parach z licytacją. Licytujesz rodzaj gry i ile z 72 punktów zbierze twoja para, co najmniej 37. Król to 4, dama 3, walet 2, każda inna karta 1. Po licytacji dostaniesz jeszcze cztery karty.' },
    { t: 'Rodzaje od najniższego: kolor atutowy, BA czyli bez atu, WA czyli wszystkie atu. Przebijasz większą liczbą albo tą samą w wyższym rodzaju. Po 39 BA możesz dać 39 WA albo 40 w kolorze.', pokaz: ['r:42D', 'r:39A'] },
    { ruchy: ['pas', '40S', '41C', '44C', 'pas', 'pas', 'pas', 45, 34], log: false, wybrane: ['k46'], t: 'Prawy gra 44 ♣. Dokładasz do koloru. Poza atu siła idzie tak: król, walet, dama, 9 w dół, a as jest najsłabszy. A♥ nie pobije więc K♥, ale to karta partnera i na razie ona bierze.', pokaz: ['k46'] },
    { ruchy: [46, 41, 56, 59], log: false, wybrane: ['k61'], t: 'Walet bije tu damę. Na J♠ kładziesz K♠ i bierzesz lewę: król z boku jest i najsilniejszy, i wart najwięcej punktów.', pokaz: ['k61'] },
    { ruchy: [61, 62, 22, 24, 25, 29, 14, 9, 28, 5, 2], log: false, wybrane: ['k7'], t: 'W atu wszystko stoi na głowie: as i dwójka są najsilniejsze, a król najsłabszy. 2♣ weźmie, więc dokładasz 7♣, a nie figurę za punkty. Nie masz koloru wyjścia? Wtedy musisz dać atu.', pokaz: ['k7'] },
    { ruchy: [7, 55, 8, 21, 27, 23, 19, 30, 38, 18, 13, 3, 12, 37, 6, 4, 11, 57, 35, 44, 36, 54, 39, 43, 20, 53, 60, 40, 51, 52, 50], log: false, t: 'Oni zebrali 52 z 44: liczą 36 za kontrakt i 52 z lew. Wy macie swoje 20. Gdyby zabrakło, liczylibyście tylko wy. Na atu wybieraj kolor z asem i dwójką, na BA dwa albo trzy króle. Typowy błąd to licytować 55 na nadzieję.' },
  ],
};
