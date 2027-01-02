// Poker, Texas Holdem. Ziarno 1 na 4 osoby, jedno rozdanie (wygrane); ruchy z rady bota.
export default {
  start: { gracze: '3' },
  kroki: [
    { z: 1, t: 'Masz dwie własne karty, a na stole pojawi się pięć wspólnych. Liczy się najlepsze pięć z siedmiu. Przed kartami są obowiązkowe zakłady, 1 i 2 żetony. Możesz spasować, sprawdzić, czyli dopłacić, albo podbić.', pokaz: ['r:pas', 'r:sprawdzam'] },
    { ruchy: ['p7', 'pas', 'pas', 'sprawdzam', 'p2'], log: false, t: 'Podbicie zostawiło jednego rywala. Trzy karty na stole dały ci parę ósemek. Ekran pokazuje układ i szansę wygranej: 69%. Dopłacić trzeba 2, a w puli jest 17, więc sprawdzenie jest tanie.', pokaz: ['r:sprawdzam'] },
    { ruchy: ['sprawdzam', 'czekam'], log: false, t: 'Czwarta karta i masz dwie pary. Nikt nic nie postawił, więc czekasz za darmo albo stawiasz. Zakład ma dwa cele: wyciągnąć żetony, gdy jesteś mocny, albo zmusić rywala do pasa.', pokaz: ['r:czekam'] },
    { ruchy: ['czekam', 'czekam', 'czekam'], log: false, t: 'Dwie pary biją jedną, pula jest twoja. Układy rosną tak: para, dwie pary, trójka, strit, kolor, full, kareta, poker. Typowy błąd to grać zbyt wiele rąk: słabe karty pasuj od razu, to nic nie kosztuje.' },
  ],
  warianty: [
    { z: 1, o: { wariant: 'omaha' }, t: 'Omaha: cztery karty na ręce, ale układ to zawsze dokładnie dwie z ręki i trzy ze stołu. Cztery ♠ na ręce i jeden na stole to więc nie kolor. Podbić wolno najwyżej o wielkość puli.' },
    { z: 1, o: { wariant: 'draw' }, t: 'Pokera dobieranego gra się bez wspólnych kart: dostajesz pięć, licytujesz, wymieniasz dowolne i licytujesz jeszcze raz. W studzie jest siedem własnych kart, z czego część widzą wszyscy.' },
  ],
};
