// Spades. Ziarno 1 w parach, pierwsze rozdanie (8 z 6); ruchy z rady bota.
export default {
  start: { cel: '300' },
  kroki: [
    { z: 1, ruchy: ['z2'], t: 'Lewowa w parach, atu to zawsze ♠. Każdy mówi, ile lew weźmie, a zapowiedzi partnerów się sumują. Licz asy i króle oraz każdego pika od czwartego w górę. Masz K♠, długie piki i K♦, więc 3.', pokaz: ['r:z3'] },
    { ruchy: ['z3', 'z2', 'z3', 40], log: false, wybrane: ['k37'], t: 'Razem macie wziąć 6. Dokładasz do koloru. Nie masz czym pobić, więc dajesz najniższą, a reszta należy do partnera. Patrz na jego lewy tak samo jak na swoje.', pokaz: ['k37'] },
    { ruchy: [37, 42, 44, 14, 7, 8, 6, 3, 2, 12, 13, 46, 45, 36, 39, 19, 30], log: false, wybrane: ['k27'], t: 'Partner gra A♦, więc lewa jest wasza i dajesz najniższe karo. Pikiem wolno wyjść dopiero, gdy ktoś wcześniej przebił nim inny kolor.', pokaz: ['k27'] },
    { ruchy: [18, 27, 11, 53, 54, 9, 61, 56, 50, 62, 57, 52, 60, 58, 10, 4, 34, 55, 43, 35, 22, 59, 23, 29, 38, 20, 28, 41, 26, 24, 51, 5, 21, 25], log: false, t: 'Osiem lew przy sześciu: 60 i 2 za nadróbki. Uwaga, dziesięć nadróbek to minus 100, a niewykonany kontrakt minus 10 za każdą zapowiedzianą lewę. Typowy błąd to liczyć każdą nadzieję: zapowiadajcie o jedną mniej.' },
  ],
};
