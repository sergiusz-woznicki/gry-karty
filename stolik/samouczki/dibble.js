// Dibble. Ziarno 1, jedno rozdanie; ruchy z rady bota.
export default {
  kroki: [
    { z: 1, ruchy: [{ t: 0, hi: 4 }], t: 'Pozbywasz się kart, przebijając układy, a przy okazji ściągasz do siebie pięć zakrytych kart punktowych, od 1 do 5. Każda leży na torze innego układu: jedna, para, trójka, ciąg 2, ciąg 3.', pokaz: ['k4'] },
    { wybrane: ['k59'], t: 'Bot położył 4♣. Przebijasz tym samym układem, ale wyższym, tu na przykład J♠. Kolory się nie liczą, as jest najniższy. Możesz też spasować.', pokaz: ['k59'] },
    { ruchy: [{ t: 0, hi: 11 }, { t: 0, hi: 12 }, { t: 0, hi: 13 }, 'pas', { a: 'pod', i: 3 }], log: false, t: 'Po K♣ bot spasował, więc karta z toru „jedna” przyszła do twojego rzędu. Pas ma jednak nagrodę: bot od razu podejrzał jedną kartę punktową. Teraz zaczynasz dowolnym układem.', ogolnie: ['K♣'] },
    { ruchy: [{ t: 1, hi: 5 }, { t: 1, hi: 6 }, { t: 1, hi: 9 }, { t: 1, hi: 11 }, { t: 1, hi: 13 }, { j: 'o', x: 13, t: 0, hi: 13 }, 'pas'], log: false, t: 'Tym razem pas był twój i karta wróciła na środek. W zamian dotykasz jednej karty, żeby ją podejrzeć, albo dwóch, żeby je zamienić. Podejrzane widzisz już do końca rozdania.', pokaz: ['r4'] },
    { ruchy: [{ a: 'pod', i: 4 }, { t: 0, hi: 7 }, { t: 0, hi: 8 }, { t: 0, hi: 12 }, 'pas', { a: 'pod', i: 0 }, { t: 3, hi: 2 }, { t: 3, hi: 4 }, { t: 3, hi: 5 }], log: false, wybrane: ['k65', 'k38'], t: 'Joker działa raz na rozdanie. Przejmujesz nim układ bota i dokładasz kartę z ręki albo jedną zdejmujesz. Z 4♠ 5♠ i twojej 6♥ robi się ciąg 3, więc gracie teraz o inny tor.', pokaz: ['k65', 'k38'] },
    { ruchy: [{ j: 'd', x: 6, t: 4, hi: 6 }, 'pas', { a: 'pod', i: 0 }, { t: 1, hi: 2 }, { t: 1, hi: 3 }, 'pas'], log: false, wybrane: ['r0', 'r4'], t: 'Znasz wysoką kartę u bota i niską u siebie? Zamień je. Tu u bota leży 3♦, a u ciebie A♦. Karty zmieniają miejsca, tory zostają.', pokaz: ['r0', 'r4'] },
    { ruchy: [{ a: 'zam', i: 0, j: 4 }, { t: 0, hi: 9 }, { t: 0, hi: 10 }, 'pas', { a: 'zam', i: 3, j: 4 }, { t: 0, hi: 7 }], log: false, t: 'Kto pierwszy pozbędzie się kart, może zgadywać swój rząd. Wszystko trafione liczy się podwójnie, jedna pomyłka daje zero. Dlatego w trakcie podglądaj własne karty, a na oślep nie zgaduj.', pokaz: ['r:zgaduj', 'r:bez'] },
    { ruchy: ['zgaduj', 'z5'], log: false, t: 'Zgadywanie w ciemno dało zero, a bot ma 5. Typowy błąd to walczyć o każdy tor. Gdy karta z tego toru i tak leży u bota, pas nic nie kosztuje, a coś jeszcze podejrzysz. Gracie cztery rozdania.' },
  ],
};
