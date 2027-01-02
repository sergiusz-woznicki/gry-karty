// Półbrydż. Ziarno 1, jedno rozdanie (bot bez czterech); ruchy z rady bota.
export default {
  kroki: [
    { z: 1, ruchy: ['4N'], t: 'Brydż we dwoje na ośmiu kartach. Licytujesz, ile lew weźmiesz z ośmiu i w jakim atu. Starszeństwo: trefle, kara, kiery, piki, BA. Osiem odkrytych kart nie gra, ale mówi, czego bot na pewno nie ma.', pokaz: ['r:pas', 'r:5D'] },
    { t: 'Bot zapowiedział 4BA. Masz silne ♦, więc możesz dać 5 ♦ albo spasować i bronić. Liczy się dokładność: trafione 5 to 10 punktów, ale z nadróbką już tylko 5, a rywal dostaje po 2.' },
    { ruchy: ['pas', 10], log: false, wybrane: ['k13'], t: 'Spasowałeś, więc rozgrywa bot. Dokładasz do koloru, bierze najwyższa karta albo atu. K♣ bije 10♣. Kto wziął lewę, wychodzi.', pokaz: ['k13'] },
    { ruchy: [13, 27, 24, 28, 26], log: false, wybrane: ['k29'], t: 'Trzy lewy z rzędu. Bot nie pobił żadnej ♦, więc pewnie nie ma asa i K♦ też weźmie. Obrońca ma dwa plany: obalić, a jeśli się nie da, wcisnąć rywalowi nadróbki.', pokaz: ['k29'] },
    { ruchy: [23, 55, 62, 61, 29, 39, 40, 8, 56, 12], log: false, t: 'Bot bez czterech, 16 punktów dla ciebie, po 4 za lewę. Gracie do 50. Typowy błąd to pasować ze strachu: odważna zapowiedź na 4 albo 5 zwykle się opłaca. Słaba ręka też gra o punkty.' },
  ],
  warianty: [
    { z: 1, o: { sklad: '2d' }, t: 'We dwoje z dziadkiem: odkryta ósemka to druga ręka, o którą się licytuje. Kto wygra licytację, gra nią razem ze swoją, więc zapowiadacie wyżej, od 6. Obrońca ma tylko jedną rękę.' },
    { z: 1, o: { odmiana: 'przetarg' }, t: 'Inne odmiany zmieniają drogę do kontraktu. Przetarg to tajne oferty, wyższa rozgrywa. W Dwóch tajemnicach każdy ma własny ukryty kontrakt. Fotorewanż to te same rozdania z zamienionymi rękami. Resztę opisuje Menu.' },
  ],
};
