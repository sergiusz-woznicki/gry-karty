// Eleusis. Ziarno 1 we dwoje, łatwa reguła (wygrane); ruchy z rady bota.
export default {
  start: { reka: '12' },
  kroki: [
    { z: 1, ruchy: [9], wybrane: ['k28'], t: 'Ktoś wymyślił tajną regułę, która mówi, co pasuje na ostatnią kartę. Próbujesz kartami z ręki. Na 8♥ weszła 9♣, a ty próbujesz Q♦. Nie wiesz jeszcze nic, więc zmień naraz jak najwięcej.', pokaz: ['k28'] },
    { ruchy: [28, 14, 42, 3, 29, 6], log: false, wybrane: ['k27'], t: 'Dobre karty tworzą rząd, złe wracają do ciebie jako omyłki. Siedem kart pasowało po kolei, a żadne dwie sąsiednie nie mają tego samego koloru. To dobry pomysł do sprawdzenia.', pokaz: ['k27'] },
    { ruchy: [27, 10, 39, 56, 37, 58, 43, 38], log: false, t: 'Bot próbował 6♥ i nie pasowała. Cudze omyłki uczą za darmo, patrz na nie tak samo jak na swoje. Gdy skończą się karty z ręki, trzeba jeszcze dołożyć omyłki.' },
    { ruchy: [12, 19, 8, 35, 13, 26, 5, 44, 55, 41, 54, 45, 61, 46, 52, 21, 51, 30, 60], log: false, t: 'Reguła: inny kolor niż poprzednia. Kto pozbędzie się omyłek, dostaje 6 punktów i po 1 za cudze. Typowy błąd to dokładać wciąż to, co działa: raz sprawdź kartę, która według twojego pomysłu nie powinna pasować.' },
  ],
};
