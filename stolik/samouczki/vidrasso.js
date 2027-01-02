// Vidrasso. Ziarno 1, jedno rozdanie (57:123); ruchy z rady bota.
export default {
  kroki: [
    { z: 1, ruchy: ['k3'], t: 'Karta jest warta tyle, ile pokazuje, ale bije odwrotnie: as najmocniejszy, dziewiątka najsłabsza. Atu to kolor i jeszcze jedna wartość. Bot wybrał ♠, więc ty wybierasz wartość, a pod odkrytymi kartami leżą zakryte.' },
    { t: 'Masz trzy siódemki, więc atu 7 pasuje. Karty tej wartości biją wszystko, nawet atutowy kolor. Zwykle najlepsza jest 8 albo 9: najsłabsze stają się wtedy najmocniejsze i nie są łupem dla rywala.', pokaz: ['r:w7'] },
    { ruchy: ['w7', 24, 3, 4], log: false, wybrane: ['k39'], t: 'Dokładasz do koloru albo atut, nawet gdy masz kolor. Grasz z ręki lub z odkrytych na stole. 7♥ bierze 4♣, a punkty to suma obu kart, czyli 11.', pokaz: ['k39'] },
    { ruchy: [39, 19, 55, 6, 7, 50, 49, 5, 23, 37], log: false, t: 'Karta zagrana ze stołu odsłania następną, której nikt nie znał. Zanim wyjdziesz, spójrz, czym bot może bić ze swoich odkrytych, bo to widać.' },
    { ruchy: [36, 51, 52, 20, 18, 34, 57, 2, 1, 33, 56, 17, 25, 53, 54, 8, 9, 21, 41, 22, 40, 38, 35], log: false, t: 'Bot wygrał 123 : 57. Typowy błąd to trzymać dziewiątki na koniec: same nie biorą, a dają rywalowi najwięcej. Wysokie karty atutowego koloru to za to dobre przebitki. Gracie cztery rozdania.' },
  ],
};
