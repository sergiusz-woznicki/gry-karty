// Delfy. Ziarno 1 solo, łatwa reguła (25 z 25); ruchy z rady bota.
export default {
  kroki: [
    { z: 1, t: 'Wyrocznia ma tajną regułę, a ty ją odgadujesz. Przed każdą kartą mówisz, czy pasuje. Trafienie daje żeton, pomyłka go zabiera. Na początku po prostu zgadujesz. Wygrana to 17 żetonów.', pokaz: ['r:tak', 'r:nie'] },
    { ruchy: ['tak', 'tak', 'tak', 'nie'], log: false, t: 'Dobra karta idzie na koniec rzędu, zła leży pod ostatnią dobrą. 9♠ nie pasuje na J♠. Co mają wspólnego? Oba to ♠. Pierwszy pomysł: karta musi mieć inny kolor niż poprzednia.' },
    { ruchy: ['tak', 'tak', 'tak', 'tak', 'tak', 'tak'], log: false, t: 'Sprawdzaj pomysł na każdej następnej karcie. Teraz 9♦ po 8♦, ten sam kolor, więc powinna nie pasować. Jedna sprzeczność wystarczy, żeby pomysł odrzucić. Nie ratuj go wyjątkami.', pokaz: ['r:nie'] },
    { ruchy: ['nie', 'tak', 'tak', 'tak', 'tak', 'tak', 'tak', 'tak', 'tak', 'tak', 'nie', 'tak', 'nie', 'tak', 'nie'], log: false, t: 'Reguła to inny kolor niż poprzednia. Najpierw sprawdź, czy wystarczy sama karta: barwa, parzystość, wysokość. Potem pary. Typowy błąd to patrzeć tylko na dobre karty: złe mówią tyle samo.' },
  ],
};
