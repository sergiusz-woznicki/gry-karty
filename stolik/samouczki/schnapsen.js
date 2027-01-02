// Schnapsen. Ziarno 1, jedno rozdanie (wygrane); ruchy z rady bota.
export default {
  kroki: [
    { z: 1, ruchy: [46], wybrane: ['k27'], t: 'Kto pierwszy zbierze 66 oczek, wygrywa. As to 11, dziesiątka 10, król 4, dama 3, walet 2. Dopóki jest talon, dokładasz, co chcesz. A♥ to atu, więc dajesz najtańszą kartę, J♦.', pokaz: ['k27'] },
    { ruchy: [27, 26, 45], log: false, t: 'Wziąłeś lewę i wychodzisz. Masz J♥, czyli waleta atu, więc przed wyjściem możesz wymienić go na odkrytą 10♥ spod talonu. To prawie zawsze dobry ruch.', pokaz: ['r:wymień'] },
    { ruchy: ['wymień'], log: false, wybrane: ['k60'], t: 'Król i dama jednego koloru to para: wychodząc jedną z nich, dostajesz 20 oczek, a w atu 40. Trzymaj więc króla albo damę, póki druga może jeszcze przyjść.', pokaz: ['k60'] },
    { ruchy: [60, 62, 12, 13], log: false, t: 'Najważniejsza decyzja: zamknięcie talonu. Nikt już nie dobiera, trzeba dokładać do koloru i bić. Zamykaj, gdy z kart na ręce policzysz 66 albo prawie. Masz A♦ K♦ K♠ 10♥ i 41 oczek.', pokaz: ['r:zamknij'] },
    { ruchy: ['zamknij', 30, 28, 61, 58, 10, 42], log: false, t: '75 oczek, dwa punkty do siedmiu. Kto zamknie i nie dojdzie do 66, oddaje punkty rywalowi. Typowy błąd to w otwartej grze wychodzić dziesiątkami prosto pod asy. W 66 są 24 karty i po sześć na ręce.' },
  ],
};
