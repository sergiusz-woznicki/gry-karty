// GOPS. Ziarno 1 we dwoje (42:49); ruchy z rady bota.
export default {
  start: { wariant: 'krotki' },
  kroki: [
    { z: 1, t: 'Obaj macie te same karty, od asa do króla. Odkrywa się nagroda, tu J♦ za 11, i obaj kładziecie zakrytą kartę. Wyższa bierze nagrodę, a obie zagrane przepadają. As to tylko 1.' },
    { ruchy: [61, 12], log: false, wybrane: ['k62'], t: 'Wziąłeś J♦, ale kosztowało to króla. O Q♦ nie warto teraz walczyć, bo bot ma jeszcze swojego, więc oddaj ją najsłabszą kartą. Oddawać trzeba tanio, wygrywać o jeden.', ogolnie: ['J♦'], pokaz: ['k62'] },
    { ruchy: [62, 2, 51, 3], log: false, t: 'Remis: nagroda zostaje i dołącza do następnej. Druga runda jest wtedy warta więcej. Cały czas widać, co jeszcze ma bot, więc licz, czym może cię przebić.' },
    { ruchy: [56, 7, 58, 10, 50, 4, 55, 6, 54, 5, 52, 8, 60, 11, 57, 9, 53, 14, 59, 13], log: false, t: '42 : 49. Typowy błąd to kłaść kartę równą nagrodzie: kto to zauważy, przebija cię o 1 przez całą grę. Zmieniaj zwyczaj. Na początek weź krótki wariant, od asa do siódemki.' },
  ],
};
