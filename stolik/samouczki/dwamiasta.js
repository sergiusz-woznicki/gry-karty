// Dwa miasta. Pola mapy 0-48 wierszami po 7; karty: kolor * 16 + ranga, druga talia + 128 (61 = K♠, 44 = Q♥, 155 = J♦). Rady z bota: K♠ w kroku 2 (149 do 80 za Q♥), J♦ w kroku 6.
export default {
  start: { poziom: '2' },
  kroki: [
    { z: 3, t: 'Budujesz miasto i ściągasz do niego ludzi 🧍. Rywalka, Valdrada 🏰, robi to samo. Po 12 rundach musisz mieć więcej miejscowych niż ona i spełnić cele wypisane nad mapą: na łatwym poziomie dwa z czterech.', pokaz: ['.vald', 'info:2', '#srodek > .opis:first-child'] },
    { t: 'Twoje miasto to pola w grubej ramce. Najwyższa karta koloru to jego wartość, patrz tabela. <b>♣</b> zasięg: przez jakie karty przejdziesz. <b>♦</b> jedzenie dla ludzi. <b>♥</b> pomniki. <b>♠</b> zakupy z targu i obrona.', pokaz: ['m29', 'm30', 'm36', 'm37', '.dwat'] },
    { wybrane: ['k61'], t: 'Runda zaczyna się od wyboru: jedna karta dla ciebie, druga dla Valdrady. Bierzemy K♠, bo figura pasuje wszędzie i od razu powiększy miasto. Kładziesz ją na polu, które styka się z miastem bokiem.', pokaz: ['k61', 'm43'] },
    { ruchy: [{ k: 0, d: 43 }], t: 'Figura jest o 1 większa od najwyższego sąsiada: obok 3♠ ma wartość <b>4</b>. Teraz masz dwie akcje, bo ludzi przybywa z miastem. Najpierw przesiedlenie: dotykasz karty z 🧍 i miejscowy jest twój.', pokaz: ['m43', 'm25', 'info:3'] },
    { ruchy: [{ m: 25 }, { m: 26 }], t: 'Każde przesiedlenie dokłada kartę na targ. Trzecia w jednym kolorze wywołuje kłopot, a ♣ leżą już dwie. Kupno z targu go oddala. Valdrada zagrała Q♥, więc postawiła pomnik na 6♥, a każdy miejscowy z mapy idzie ku niej.', pokaz: ['.targ', 'm21'] },
    { ruchy: [{ k: 0, d: 44 }, { m: 26 }, { b: 32, d: 45 }], log: false, wybrane: ['k155'], t: 'Runda trzecia. W mieście leżą 6♦ i Q♦, a J♦ zmieści się między nimi. Trzy karty jednego koloru, które stykają się bokami, to dzielnica 🏘. Jest celem i daje premię: przy ♦ jedzenie większe o 3.', pokaz: ['k155', 'm38', 'm37', 'm45'] },
    { ruchy: [{ k: 1, d: 38 }, 'koniec', { k: 1, d: 39 }, { b: 47, d: 31 }], log: false, wybrane: ['m14'], t: 'Budowa: bierzesz odkrytą kartę z mapy, z zasięgu, i kładziesz w mieście. Liczba musi się różnić o 1 od każdego sąsiada w mieście. 5♠ pasuje w rogu, bo obok leży tylko K♠ o wartości <b>4</b>.', pokaz: ['m14', 'm42', 'm43'] },
    { ruchy: [{ b: 14, d: 42 }, { b: 40, d: 46 }], t: 'Koniec epoki, a jej święto było w ♦. Miałeś <b>11</b> do <b>4</b>, więc przyszło do ciebie dwóch ludzi. Valdrada z wyższym ♠ zabrała ci jednego. Kolory trzech świąt widać od początku u góry.', pokaz: ['info:1', 'info:2', '.dwat'] },
    { t: 'Zawsze patrz na obie karty pary: czasem bierzesz gorszą, żeby Valdrada nie dostała tej, która teraz boli. ♠ zabiera ludzi, ♣ karty z twojego zasięgu, ♦ miejscowych z mapy. Następne pary są jawne, więc planuj naprzód.', pokaz: ['#S .karty', '#S .opis'] },
    { t: 'Typowy błąd: zaniedbać ♦. Bez jedzenia nie ma ani ludzi, ani miejsca na nowe karty. Zacznij na poziomie łatwym i najpierw wybierz dwa cele, do których ci najbliżej. Co robią zdarzenia z targu, przeczytasz w „?”.', pokaz: ['#srodek > .opis:first-child'] },
  ],
};
