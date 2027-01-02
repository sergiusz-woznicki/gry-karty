// Kwadrat. Ziarno 1, jedno rozdanie (wygrane); ruchy z rady bota.
export default {
  start: { bot: 'slaby' },
  kroki: [
    { z: 1, ruchy: [{ k: 34, i: 24 }], wybrane: ['k4', 'p25'], t: 'Dokładacie na zmianę karty do kwadratu cztery na cztery. W żadnym rzędzie ani kolumnie nie może się powtórzyć liczba ani kolor. Kto nie ma ruchu, przegrywa. 4♣ obok 2♥ jest w porządku.', pokaz: ['k4', 'p25'] },
    { ruchy: [{ k: 4, i: 25 }, { k: 17, i: 18 }, { k: 3, i: 19 }, { k: 20, i: 12 }, { k: 49, i: 13 }, { k: 1, i: 31 }], log: false, wybrane: ['k36', 'p20'], t: 'Karta musi dotykać bokiem leżących. Kratki pokazują, gdzie możesz coś położyć. Znasz też całą rękę bota, więc licz nie tylko swoje ruchy, ale i jego.', pokaz: ['k36', 'p20'] },
    { ruchy: [{ k: 36, i: 20 }, { k: 51, i: 32 }], log: false, wybrane: ['k19', 'p27'], t: 'Bot ma jeszcze 2♠, 4♠ i 2♣. Po 3♦ pod 4♥ żadna z nich nigdzie nie pasuje. Tak się wygrywa: zostawiasz sobie ruch w zapasie, a rywalowi zabierasz ostatni.', ogolnie: ['2♠', '4♠', '2♣'], pokaz: ['k19', 'p27'] },
    { ruchy: [{ k: 19, i: 27 }], log: false, t: 'Dostajesz 4 punkty za ostatni ruch, a 8, gdy wyłożysz wszystko. Bot traci sumę kart z ręki. Potem gracie tymi samymi kartami z zamienionymi rękami. Typowy błąd to wydać na początku pole, które pasuje tylko tobie.' },
  ],
};
