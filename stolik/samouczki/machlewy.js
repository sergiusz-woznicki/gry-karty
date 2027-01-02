// Machiavelli z lewami. Ziarno 1 we dwoje (wygrana); ruchy z rady bota rozpisane na etapy.
export default {
  kroki: [
    { z: 1, ruchy: [51], wybrane: ['k52'], t: 'Machiavelli, w którym o turę trzeba się bić. Najpierw lewa: dokładasz do koloru, bierze wyższa karta albo atu ♥. 4♠ bije 3♠. Kto weźmie lewę, może przebudować cały stół.', pokaz: ['k52'] },
    { ruchy: [52, 'koniec', 'koniec', 2, 5, { t: 43 }, { t: 27 }, { t: 59 }, 'wyłóż', 'koniec'], log: false, t: 'Tę lewę wziął bot i wyłożył trzy walety. Przegrany może tylko dokładać z ręki do gotowych układów, bez przebudowy. Nic nie pasuje? Dobierasz kartę.', pokaz: ['r:koniec'] },
    { ruchy: ['koniec', 8, 12, 'koniec', 'koniec', 18, 34, 'koniec', 'koniec', 13, 39, { t: 13 }, { t: 29 }, { t: 61 }, { t: 39 }, { t: 55 }, { t: 23 }], log: false, t: 'Teraz lewa jest twoja. Karty z lewy też możesz użyć: K♣ i 7♥ razem z ręką dają trzy króle i trzy siódemki. Zaznaczasz karty, a Stolik sam je układa. Nieużyte karty lewy odpadają.', pokaz: ['r:wyłóż'] },
    { ruchy: ['wyłóż', 'koniec', 'koniec', 53, 62, 'koniec', 'koniec', 24, 28, { t: 7 }, 'wyłóż', 'koniec', 'koniec', 20, 25, { t: 11 }, 'wyłóż', 'koniec', 'koniec', 50, 54, 'koniec', 'koniec', 4, 36, 'koniec', 'koniec', 58, 57, 'koniec', { t: 22 }, { t: 45 }, { t: 22 }, { t: 22 }, { t: 45 }, { t: 45 }, { t: 22 }, 'dołóż', 'koniec', 30, 22], log: false, t: 'Pusta ręka, wygrana. Typowy błąd to oszczędzać atuty: czasem dajesz wysokie ♥ tylko po to, żeby dostać turę z przebudową. Liczy się dobra chwila, nie silna karta.' },
  ],
};
