// Patroni. Ziarno 1, pierwsza runda (3:2); ruchy z rady bota.
export default {
  kroki: [
    { z: 1, ruchy: [{ a: 'O', k: [19, 38] }], t: 'W stronę Hanamikoji. Siedmiu patronów to wartości od 2 do 8. Każdy idzie do tego, kto pokaże więcej jego kart. Kto ma czterech, wygrywa. Kreski mówią, ile kart danego patrona jest w grze.' },
    { t: 'Co turę dobierasz kartę i robisz jedną z czterech akcji, każdą raz na rundę. Schowaj jedną kartę na koniec albo odrzuć dwie. Dwie pozostałe akcje dają wybór rywalowi.', pokaz: ['aS', 'aO', 'aD', 'aP'] },
    { wybrane: ['aO', 'k56', 'k3'], t: 'Odrzucenie to spokojny początek: nic nie zdradzasz i nic nie oddajesz. Idą karty patronów, o których nie chcesz walczyć, tu 8♠ i 3♣.', pokaz: ['aO', 'k56', 'k3'] },
    { ruchy: [{ a: 'O', k: [56, 3] }, { a: 'P', k: [21, 18, 39, 8] }, 'p0'], log: false, t: 'Bot zaczął spór: cztery karty w dwóch parach. Jedną bierzesz, druga zostaje jemu. Piątka i dwójka mają mało kart, więc pojedyncza znaczy tam więcej niż przy siódemce albo ósemce.', pokaz: ['r:w0', 'r:w1'] },
    { ruchy: ['w0', { a: 'P', k: [23, 40, 6, 55] }], log: false, t: 'Teraz dzielisz ty. Zrób to tak, żeby obie części były ci prawie obojętne. Dwie siódemki trzymasz razem: bot weźmie albo obie, albo żadnej.', pokaz: ['r:p2'] },
    { ruchy: ['p2', 'w1', { a: 'S', k: [2] }, { a: 'S', k: [36] }, { a: 'D', k: [22, 4, 24] }], log: false, t: 'Dar: z trzech kart bierzesz jedną, a dwie zostają dawcy. Schowałeś 4♥, więc 4♣ da ci przewagę u patrona 4. Dar i spór oddają dużo, dlatego nie zaczynaj od nich rundy.', pokaz: ['r:w1'] },
    { ruchy: ['w1', { a: 'D', k: [5, 37, 20] }, 'w2'], log: false, t: 'Koniec rundy: ty masz trzech patronów, bot dwóch. Przy remisie patron zostaje, gdzie był. Gracie dalej, aż ktoś ma czterech. Typowy błąd to zostawić sobie na koniec dar albo spór bez dobrych kart.' },
  ],
};
