// Shadow Market. Ziarno 1 na 3 osoby, początek gry; ruchy z rady bota.
export default {
  kroki: [
    { z: 1, ruchy: [{ a: 'lic', k: 29 }], t: 'Zbierasz karty z rynku, a wygrywa ich najwyższa suma. As to 0, walet 11, dama 12, król 13. Lewy wystawił K♦ na licytację, więc wszyscy naraz stawiają zakryte karty z ręki.' },
    { wybrane: ['k61', 'k52', 'k2'], t: 'Możesz położyć, ile chcesz. Liczy się suma: K♠, 4♠ i 2♣ to 19. Wygrany bierze kartę z rynku, ale traci całą stawkę. Przegrani zabierają swoje karty z powrotem.', pokaz: ['k61', 'k52', 'k2'] },
    { ruchy: [{ z: 61 }, { z: 52 }, { z: 2 }, 'gotowe', { z: 37 }, { z: 43 }, { z: 51 }, { z: 34 }, 'gotowe', { z: 13 }, { z: 5 }, { z: 19 }, 'gotowe'], log: false, t: 'Dwie stawki po 21, a remis rozstrzyga najwyższa karta, więc Prawy wziął K♦ i stracił trzy karty. Ty nie straciłeś nic, a wiesz już, co Lewy trzyma na ręce.' },
    { ruchy: [{ a: 'lic', k: 55 }, { z: 61 }, 'gotowe', { z: 43 }, { z: 34 }, 'gotowe', { z: 10 }, { z: 36 }, 'gotowe'], log: false, t: 'Zaczynasz rundę: dobierasz kartę i wybierasz jedno z trzech. Pas to jeszcze jedna karta. Karta 6-10 ma moc, na przykład 7♥ dobiera dwie. Możesz też wystawić kartę na licytację.', pokaz: ['k54', 'k39', 'k40'] },
    { t: 'Moce: ♠ dobierz trzy i zostaw jedną, ♥ dobierz dwie, ♦ zabierz komuś losową kartę, ♣ dobierz cztery i zostaw dwie. Typowy błąd to przebijać z dużym zapasem. Na koniec jest jedna licytacja o cały rynek.' },
  ],
};
