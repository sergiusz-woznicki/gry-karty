// Cardbury. c0-c3: miejsca pod wieżowce od lewej (4, 3, 2 i 1 karta). Ruchy z rady bota (ziarno 5). Rady zmierzone: krok 2: 49% wygranych, inne otwarcia najwyżej 32%; krok 6: 80% i 71%; krok 7: 79%, 72%, 51%, 14%.
export default {
  start: { miasto: 'm' },
  kroki: [
    { z: 5, t: 'Budujesz cztery wieżowce: z czterech, trzech, dwóch i jednej karty, każdy w innym kolorze. Wygrywasz, gdy stoją wszystkie. Po drodze karty na ręce grożą smogiem i tłokiem, a talia się kończy.', pokaz: ['.cardb', 'info:2'] },
    { wybrane: ['k18'], t: 'Karty w wieżowcu muszą rosnąć, ale mogą być dziury. Zacznij więc nisko tam, gdzie pięter będzie najwięcej: 2♦ na miejsce z czterema kartami. Zaczęcie od Q♥ dużo rzadziej kończy się wygraną.', pokaz: ['k18', 'c0'] },
    { ruchy: [{ k: 18, j: 0 }], t: 'Pod każdym miejscem leży zakryta karta. Gdy zaczynasz tam wieżowiec, bierzesz ją na rękę, tutaj 4♠, i od razu grasz dalej. To cztery tury bez dobierania z talii.', pokaz: ['c0', 'k52'] },
    { ruchy: [{ k: 19, j: 0 }], t: '3♦ stanęła na dwójce, więc dobrałeś dwie karty. Ludność wzrosła o 1, bo na ręce są pary w dwóch kolorach. Jedna para nic nie kosztuje, każda następna tak, a komplet czterech kolorów też.', pokaz: ['info:1', 'c0'] },
    { ruchy: [{ k: 49, j: 1 }, { k: 52, j: 1 }], log: false, t: 'Smog: trzy karty jednego koloru na ręce i tracisz je wszystkie, tutaj Q♥, 10♥ i 2♥. Szósty stos smogu kończy grę. Przegrywasz też, gdy smog zabierze ci całą rękę, więc nie trzymaj samego jednego koloru.', pokaz: ['info:0'] },
    { ruchy: [{ k: 5, j: 2 }, { k: 56, j: 1 }], log: false, t: 'Ludzi nie może być więcej niż najwyższa karta na szczycie, teraz <b>8</b>. Masz dwie ósemki. Postaw 8♥ na wolnym miejscu: dom na jedną kartę od razu jest gotowy, a tura jest bez dobierania. 8♦ zdąży za chwilę.', pokaz: ['info:1', 'c3'] },
    { ruchy: [{ k: 40, j: 3 }, { k: 24, j: 0 }, { k: 10, j: 2 }], log: false, t: 'Nic nie pasuje: A♥ i 3♣ są za niskie. Musisz burzyć wybrany wieżowiec od góry, aż coś się zmieści. Najtaniej ♥: tracisz jedną kartę, stawiasz A♥ i wieżowiec znów jest gotowy.', pokaz: ['c3'] },
    { ruchy: [{ b: 3 }, { k: 33, j: 3 }, { b: 0 }, { k: 21, j: 0 }, { b: 1 }, { k: 51, j: 1 }], log: false, t: 'Po kilku burzeniach brakuje dwóch kart i obie są na ręce. Najpierw K♦: król na szczycie to najwięcej miejsca dla ludzi. Wysokie karty dawaj na ostatnie piętro, bo nad nimi już mało co się zmieści.', pokaz: ['c0', 'c1'] },
    { ruchy: [{ k: 29, j: 0 }, { k: 59, j: 1 }], log: false, t: 'Miasto stoi. Typowy błąd: kłaść wysoką kartę, gdy nad nią mają być jeszcze piętra. Drugi: trzymać dwie karty jednego koloru i prawie nic poza nimi, bo wtedy smog zabiera całą rękę. Zacznij od małego miasta.', pokaz: ['.cardb', 'info:0'] },
  ],
};
