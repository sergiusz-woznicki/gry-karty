// Concerto. Ziarno 1, jedno rozdanie (40:30); ruchy z rady bota.
export default {
  kroki: [
    { z: 1, ruchy: [20], wybrane: ['k52'], t: 'Z partnerem budujecie wspólny układ pokerowy, kartę po karcie, i nie wolno wam rozmawiać. To, co kładziesz, jest całą rozmową. Partner zaczął 4♦, a ty mówisz 4♠: mam taką samą wartość.', pokaz: ['k52'] },
    { ruchy: [52, 4, 'pas', 'pas'], log: false, wybrane: ['k55'], t: 'Są trzy czwórki. Możesz dołożyć albo spasować, czyli powiedzieć, że nic więcej nie masz. Po dwóch pasach pierwszy pasujący musi dołożyć, dlatego kładziesz 7♠ z pary siódemek.', pokaz: ['k55'] },
    { ruchy: [55, 'pas'], log: false, wybrane: ['k39'], t: 'Druga siódemka domyka fulla za 8 punktów. Strit daje 5, kolor 6, trójka 3. Kareta i poker liczą się najwyżej, gdy karty pochodzą z obu rąk. Przycisk „Partner kończy sam” oddaje mu resztę.', pokaz: ['k39'] },
    { ruchy: [39, 34, 35, 'pas', 'pas', 36, 46, 'pas', 'pas', 53, 27, 26, 28, 30, 29, 6, 7, 5, 'pas', 'pas', 2, 13, 11, 8, 14, 12, 3, 25, 9, 57, 41, 23, 54, 'pas', 51, 58, 61, 50, 42, 40, 'pas', 'pas', 38, 'pas', 'pas', 24, 56], log: false, t: 'Każda para robi cztery układy. Potem słabsza odkrywa sześć kart, które jej zostały, a rywale dostają za nie 10 razy tyle. Typowy błąd to zachować dobre karty na koniec: zostaną w ręce.' },
  ],
};
