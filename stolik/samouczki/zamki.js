// 8 Zamków. z0-z7: zamki. Rozdanie 7: 6♥ bez mocy zdobywa się w 93%. Rozdanie 214: 5♥ bez mocy 48%, z Taranem 88%, 4♥ bez mocy 85% (po 60 rozgrywek bota).
export default {
  start: { tryb: 'solo' },
  kroki: [
    { z: 7, t: 'Osiem zamków, na każdy jeden szturm. Zamek zdobywasz lewami. Cała gra to osiem krótkich rozdań, a wygrywasz, gdy padnie co najmniej sześć zamków. Każdy szturmujesz raz, w kolejności, którą sam wybierasz.', pokaz: ['#srodek > .opis:first-child'] },
    { wybrane: ['z2'], t: 'Karta zamku to cel i atu. 6♥: weź co najmniej sześć lew z ośmiu, a kiery biją wszystko. Ręka z A♥, K♥, Q♥ i dwoma innymi asami uniesie to prawie zawsze. Szóstki są najtrudniejsze, więc bierz je z taką ręką.', pokaz: ['z2'] },
    { ruchy: ['z2', 'bez', 'bez', 'bez', 26, 39], log: false, t: 'Rywalem jest automa: cztery kolumny kart, widzisz tylko wierzchy. Do koloru dokłada tylko wtedy, gdy ma go na wierzchu. Karo tam nie było, więc twoją 10♦ przebiła atutem 7♥.', pokaz: ['#srodek .karty'] },
    { ruchy: [41, 44, 40, 23], log: false, t: 'Masz <b>2</b> lewy z sześciu. Zanim automa zagra, zagląda pod kartę z wierzchu i daje spodnią, jeśli jest lepsza, tak jak wtedy siódemkę. Póki brakuje ci do celu, chce brać lewy. Gdy go osiągniesz, zacznie ci je wciskać.', pokaz: ['#srodek .karty', 'info:0'] },
    { ruchy: [58, 61, 28, 45, 62, 55, 46, 24, 14, 9], log: false, t: 'Sześć lew przy celu sześć, czyli na styk. Zamek jest zdobyty i daje moc swojego koloru, tu ♥. Gdybyś wziął więcej, zamek też byłby twój, ale bez mocy. Przy mniejszej liczbie lew przepada.', pokaz: ['info:0', 'info:1'] },
    { z: 214, ruchy: ['z0'], log: false, t: 'Inna ręka i zamek 5♥: bez pomocy udaje się co drugi raz. Masz cztery moce, każdą na jedno użycie. Taran ♣ zmienia cel o 1, a przy celu 4 wygrywasz prawie dziewięć razy na dziesięć. Podobnie dobry i bez mocy byłby tu zamek 4♥.', pokaz: ['r:cel-1', 'info:1'] },
    { ruchy: ['bez'], t: 'Posłaniec ♥: dobierasz dwie odłożone karty i odkładasz dwie dowolne, więc poprawiasz słabą rękę. Potem będzie Szpieg ♠: wymieniasz swoją kartę na wierzch kolumny automy, najlepiej na atut albo asa.', pokaz: ['r:posl', 'info:1'] },
    { ruchy: ['bez', 'bez', 46, 40, 9, 42, 43, 45, 12, 13, 61, 55, 62, 41, 11, 8], log: false, t: 'Ostatnia lewa, masz 4, cel 5. Zostało 10♦, a automa je pewnie przebije. Przekupstwo ♦ odwraca jedną lewę: przegrana liczy się jak wygrana. Ogłaszasz je przed wyjściem, najlepiej pod sam koniec.', pokaz: ['r:przekup', 'info:0'] },
    { ruchy: ['przekup', 26, 27], t: 'Przegrana lewa policzyła się jako twoja i zamek padł na styk. Typowy błąd: brać najłatwiejsze zamki z najlepszą ręką. Trójki i czwórki zostaw na słabe karty, bo na końcu musisz wziąć to, co zostało. Zacznij solo.', pokaz: ['info:0', 'info:1'] },
  ],
  warianty: [
    { z: 3, o: { tryb: '2' }, t: 'We dwóch: każdy ma osiem kart, a lewy liczycie razem. Wódz zmienia się co szturm i on wybiera zamek. Kart sobie nie mówicie. Automa gra dwa razy w lewie, a Posłaniec to wymiana dwóch kart z partnerem.', pokaz: ['#srodek > .opis:first-child'] },
  ],
};
