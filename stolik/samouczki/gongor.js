// Gongor Whist. Ziarno 1. Zmierzone (3000-4000 dogrywek), trafienia: zapowiedź 2 52%, 3 44%, 5 21%; krok 3, J♦ 60%, 7♦ 53%; krok 6, następny as 83%, zostawić 58%; krok 7, 97% i 52%.
export default {
  start: { cel: '4' },
  kroki: [
    { z: 1, t: 'Grasz siedem lew przeciw zakrytej ręce. Ona nie myśli: zawsze wychodzi kartą z wierzchu. Ty najpierw zapowiadasz, ile lew weźmiesz, i musisz trafić dokładnie.' },
    { t: 'Rozdań jest osiem, a każdą liczbę od 0 do 7 zapowiadasz tylko raz. Przy tej ręce najlepiej powiedzieć 2: trafia się w 52% przypadków, a 5 tylko w 21%. Wygrywasz grę, gdy trafisz pięć razy.', pokaz: ['r:z2'] },
    { ruchy: ['z2'], t: 'Dokładasz do koloru, ale bić nie musisz. Q♦ i tak weźmie lewę, więc oddaj J♦, a nie 7♦. Pozbywasz się karty, która mogłaby później wziąć lewę, gdy nie będziesz jej chcieć.', pokaz: ['k27'] },
    { ruchy: [27, 'nie', 41, 'nie'], t: 'Masz już pierwszą lewę, bo kier pobił kiera. Teraz wyszła 7♠, a piki to atu. Pika nie masz, więc wolno dać cokolwiek i lewa przepadnie. Dobry moment, by oddać J♣.', pokaz: ['k11', 'info:0'] },
    { ruchy: [11, 'nie', 26], t: 'Po każdej swojej karcie możesz odkryć następnego asa. Jego kolor od razu staje się atu, jeszcze w tej lewie. W grze nazywa się to Twiddle. Asy są cztery, a po ostatnim gra się bez atu.', pokaz: ['r:krec'] },
    { t: 'Kiedy warto? Brakuje ci jednej lewy, a pików nie masz. Nowe atu może być karem, a kara masz na ręce dwa. Z następnym asem trafisz w 83% przypadków, bez niego w 58%.', pokaz: ['r:krec'] },
    { ruchy: ['krec', 8], t: 'Przyszedł kier i niewiele zmienił. Zostały ci 9♦ i 7♦, a w stosie są jeszcze karo i trefl. Odkryj następnego asa: 97% zamiast 52%.', pokaz: ['r:krec'] },
    { ruchy: ['krec'], t: 'Jest A♦, więc atu to karo. Zakryta ręka wyszła K♥, kierów nie masz i możesz przebić. 9♦ weźmie drugą lewę.', pokaz: ['k25', 'info:0'] },
    { ruchy: [25, 'nie', 23], t: 'Masz już swoje dwie lewy, a 7♦ jako atu weźmie trzecią i zepsuje zapowiedź. Ratunek ten sam: ostatni as. Atu przejdzie na trefl, a wtedy lewę weźmie 10♣.', pokaz: ['r:krec'] },
    { ruchy: ['krec'], t: 'Trafione. Następne rozdanie idzie z reszty tej samej talii, więc pamiętaj, co już zeszło. Odkryte asy wrócą dopiero z nową talią, w trzecim rozdaniu. Typowy błąd: wydać je wszystkie na początku. Na pierwszą grę ustaw cel 4 trafienia.', pokaz: ['info:1'] },
  ],
};
