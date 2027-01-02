// Brydż we dwoje. Ziarno 1, półodkryte dziadki (bot bez trzech); ruchy z rady bota.
export default {
  kroki: [
    { z: 1, t: 'Brydż dla dwóch osób. Każdy ma swoją rękę i dziadka naprzeciwko, z którego też gra. Połowa kart dziadka jest na razie zakryta. Licytujesz od razu liczbę lew, od 7 do 13, oraz kolor atutowy albo BA.' },
    { ruchy: ['8S', '9H'], log: false, t: 'Bot dał 9 ♥. Żeby przebić, dajesz więcej lew albo tyle samo w starszym kolorze: trefle, kara, kiery, piki, BA. Twoja ręka i dziadek to za mało na 9 ♠, więc pas i bronisz.', pokaz: ['r:pas'] },
    { ruchy: ['pas'], log: false, wybrane: ['k20'], t: 'Wychodzisz z ręki dziadka N, a potem dokładasz też ze swojej. Zakryte karty dziadka odsłaniają się w trakcie gry, po jednej. Dokładać trzeba do koloru, a bierze najwyższa karta albo atu.', pokaz: ['k20'] },
    { ruchy: [20, 23, 29, 19, 28, 42, 30, 24, 46, 44, 34, 39, 56, 50, 62, 54, 36, 37, 35, 45, 58, 53, 61, 60, 43, 41, 4, 40, 27, 5, 22, 18, 8, 13, 14, 2, 26, 57, 12, 38, 6, 11, 7, 52, 3, 59, 51, 9, 10, 21, 25, 55], log: false, t: 'Bot wziął 6 lew z 9, czyli bez trzech: 12 punktów dla ciebie, po 4 za lewę. Kto trafi dokładnie, dostaje dwa razy tyle, ile zapowiedział, a nadróbki dają punkty rywalowi. Typowy błąd to liczyć tylko własną rękę.' },
  ],
  warianty: [
    { z: 1, o: { odmiana: 'dob' }, t: 'Odmiana dobierana: przez 13 lew walczycie o karty z talonu, bez atu i bez obowiązku koloru. Te lewy się nie liczą, służą do zbudowania ręki. Dopiero potem jest licytacja i zwykła rozgrywka.' },
    { z: 1, o: { odmiana: 'odrz' }, t: 'Odmiana z odrzucaniem: oglądasz wierzch talii. Bierzesz kartę, a następną odrzucasz, albo odwrotnie: odrzucasz tę i musisz wziąć następną. Tak każdy zbiera 13 kart. Dwie pozostałe odmiany różnią się tylko tym, co widać u dziadków.' },
  ],
};
