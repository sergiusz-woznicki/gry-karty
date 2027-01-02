// Lonely Hearts. Ziarno 3, ruchy z rady bota. Zmierzone (2000-3000 dogrywek), średni wynik rozdania: krok 6, K♠ 7,5 pkt, 7♣ 5,6; krok 7, 5♠ najlepsza.
export default {
  start: { seria: '1', poziom: 'latwy' },
  kroki: [
    { z: 3, t: 'To kierki w pojedynkę. Lewa bez kierów i bez damy pik daje 4 punkty. Każdy wzięty kier to minus 1, a dama pik minus 13. Atu nie ma, a lewy bota się nie liczą.' },
    { t: 'Raz, przed grą, możesz wymienić do dwóch kart. Najpierw oddawaj damę pik i wysokie kiery. Tu z groźnych masz tylko J♥, więc wymiana niewiele zmieni.', pokaz: ['r:bez'] },
    { ruchy: [{ x: [58, 26] }], log: false, t: 'Ręka bota to piramida: widzisz i on może zagrać tylko karty odkryte, na których nic już nie leży. Ty wychodzisz zawsze, a bot dokłada trzy karty. Kierem wyjdziesz dopiero, gdy jakiś kier już spadnie.', pokaz: ['#srodek .pir'] },
    { ruchy: [22, 27, 45, 60], t: 'Bot nie myśli, ma stałe reguły. Na twoją 6♦ dał J♦, bo bije najwyższą, jaką może. Potem nie miał już kara, więc zrzucił najwyższego kiera, a na koniec damę pik, która się właśnie odsłoniła. Wszystko spadło na niego.', pokaz: ['#srodek .wynik'] },
    { ruchy: [43, 44, 3, 5, 14, 9, 13, 23], t: 'Lewę bierze najwyższa karta w kolorze wyjścia. Zanim wyjdziesz, policz w głowie trzy karty bota. Ma odkryte 9♠ i 10♠, więc na K♠ najpierw pójdą piki, a nie kiery.', pokaz: ['k61'] },
    { t: 'K♠ to najlepsze wyjście: średnio 7,5 punktu na koniec, przy 7♣ tylko 5,6. Ogólnie: wysoka karta w kolorze, który bot ma odkryty, to czysta lewa. W kolorze, którego mu brakuje, zaprasza kiery.', pokaz: ['k61'] },
    { ruchy: [61, 57, 58, 59, 6, 10, 36, 54, 7, 2, 56, 26], t: 'Masz <b>12</b> punktów, a bot ma odkryte J♣, K♦ i Q♦: ani pika, ani kiera. Wyjdź więc niską 5♠. Gdy bot nie ma koloru ani kierów, daje najniższą kartę i nawet piątka bierze lewę.', pokaz: ['k53'] },
    { ruchy: [53, 11, 52, 28], t: 'Lewa czysta, jest 16. Teraz bot ma odkryte 8♥ i 6♥, więc brać nie chcesz. Wyjdź 4♦: bot musi pobić K♦, a kiery zrzuci sam na siebie.', pokaz: ['k20'] },
    { ruchy: [20, 29, 42, 40], t: 'Udało się: 10♥ i 8♥ poszły do niego, a ty masz dalej <b>16</b>. Jest jeszcze strzał w księżyc: kto zbierze wszystkie kiery i damę pik, nie traci nic i dostaje 13 punktów więcej. Zdarza się rzadko.', pokaz: ['info:1'] },
    { ruchy: [41, 38, 39, 37, 4, 18, 51, 21, 25, 30, 24, 35, 62, 50, 55, 19, 8, 12, 46, 34], t: 'Koniec: <b>20</b> punktów, bardzo dobry wynik. Typowy błąd to zostać na koniec z samymi wysokimi kartami, gdy z piramidy schodzą kiery. Na pierwszą grę wybierz jedno rozdanie i łatwy cel: 0 punktów lub więcej.' },
  ],
};
