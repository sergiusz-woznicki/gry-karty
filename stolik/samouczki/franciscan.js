// The Franciscan Diamond. Ziarno 1 we dwoje, pierwsze rozdanie; ruchy z rady bota.
export default {
  kroki: [
    { z: 1, ruchy: [49, 50, 1], log: false, t: 'Masz tajną rolę na całą partię. Jesteś Policją: każda zdobyta ♣ to dla ciebie plus 10, każda ♦ minus 20. Bot ma inną rolę i musisz ją odgadnąć z tego, co zbiera.', pokaz: ['info:0', 'info:1'] },
    { wybrane: ['k52'], t: 'Przed grą podajecie sobie karty trzy razy: trzy, dwie i jedną. Oddaj to, co ci niepotrzebne, a zatrzymaj 5♣. Dostane karty możesz podać dalej.', pokaz: ['k52'] },
    { ruchy: [52, 36, 51, 51, 2, 49, 50, 50, 18, 6], log: false, wybrane: ['k5'], t: 'Lewę bierze najniższa karta. Na 6♣ dajesz 5♣ i bierzesz dwie ♣, czyli 20 punktów. Dokładasz do koloru albo kolor, który go bije.', pokaz: ['k5'] },
    { ruchy: [5, 50], log: false, t: 'Każdy kolor ma wroga: ♠ bije ♦, ♥ bije ♠, ♣ bije ♥, ♦ bije ♣. Wyszedłeś 2♠, a bot może ją pobić dowolnym ♥. Gdy nikt nie da wroga, bierze najniższa w kolorze wyjścia.' },
    { ruchy: [36, 4, 1, 51, 52, 2, 49, 19], log: false, t: 'Wychodzisz 3♦, bo nie chcesz wziąć żadnej ♦. To najwyższa ♦ w talii, więc każda inna weźmie lewę za ciebie. Wysokie karty pozwalają się wymigać, niskie biorą.' },
    { ruchy: [18, 33, 35], log: false, t: 'Masz pięć ♣ i żadnej ♦. Przed tobą jeszcze trzy rozdania, a role odkrywacie dopiero na końcu. Typowy błąd to patrzeć tylko na siebie: bot zebrał tu ♥, więc następnym razem mu ich nie oddawaj.' },
  ],
};
