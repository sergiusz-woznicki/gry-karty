// Trzy zamki. Karty: kolor * 16 + ranga (♣ 0, ♦ 1, ♥ 2, ♠ 3), np. 22 = 6♦, 54 = 6♠.
export default {
  start: { zamki: '1' },
  kroki: [
    { z: 1772, t: 'Zdobywasz zamek: 25 zakrytych kart, po których chodzisz. Gdzieś w środku siedzi Władca ★. Zabij go, zanim stracisz całe życie. W pełnej grze zamki są trzy, a Władca w każdym następnym jest silniejszy.', pokaz: ['.zamek5', 'info:1'] },
    { t: 'To twoja ręka. Każda karta może być krokiem albo zagraniem w swojej roli: <b>♣</b> bije, <b>♠</b> osłania, <b>♦</b> przekupuje. W swojej roli karta liczy się w całości, w cudzej tylko jako 2, a okup płaci samo ♦.', pokaz: ['k6', 'k54', 'k22'] },
    { ruchy: [{ m: 1, k: 22 }], t: 'Krok: odrzucasz kartę i wchodzisz na pole obok, na początku na dowolne z brzegu. Wszedłeś za 6♦ na damę, a pola obok się odkryły. Po ♦ następny krok w tej turze jest za darmo, więc ♦ najlepiej nadaje się na krok.', pokaz: ['m1'] },
    { ruchy: [{ l: 51 }], t: 'Łup: oddałeś słabe 3♠ i wziąłeś damę. Tak budujesz talię: gorsza karta za lepszą. Dama to ktoś więcej: zostaje twoją towarzyszką i odtąd każde ♦ liczy się w całości także w ciosie i w bloku.', pokaz: ['info:3'] },
    { ruchy: [{ m: 6 }], wybrane: ['k5', 'k6'], t: 'Darmowy krok do potwora. Pod 7♠ widać siłę i obronę: <b>7/11</b>. Dwie trefle dają razem 11, więc to wystarczy. Zaznaczasz je i dotykasz „Cios”. Siła liczy się dopiero wtedy, gdy potwór atakuje.', pokaz: ['m6', 'bij'] },
    { ruchy: [{ a: [5, 6] }, 'koniec'], t: 'Zabity. Koniec tury dobrał ci karty do pięciu. Teraz decyzja: odejść czy wziąć łup? Wziąć, bo zostawiony potwór przepada, a 7♠ to dobra tarcza. Najlepiej oddać za niego 2♣, najsłabszą kartę z ręki.', pokaz: ['lup', 'k2'] },
    { ruchy: [{ l: 2 }, { m: 7, k: 3 }], wybrane: ['k54', 'k18'], t: 'Znak ❗ to potwór czujny: atakuje od razu, gdy wejdziesz. Zwykłe atakują dopiero na koniec tury. 8♠ bije za <b>8</b>, a 6♠ i 2♦ razem to zatrzymają. Czego nie zablokujesz, tyle życia stracisz.', pokaz: ['m7', 'blok'] },
    { ruchy: [{ b: [54, 18] }], t: 'Blok był pełny, więc ♠ użyte w obronie jeszcze zraniły potwora. Brakuje już tylko <b>2</b>: wystarczy 4♦. Do czujnych idź z kartami na blok, do zwykłych z kartami na cios. K♥ z obroną 15 zostaw na później.', pokaz: ['k20', 'm5'] },
    { z: 1530, ruchy: [{ m: 0, k: 21 }], t: 'A oto Władca: siła 15, obrona 23. Przekupić go nie można, ale biją go w całości ♣ i ♦. Nie ucieknie, więc najpierw zbierz lepsze karty. Nie krąż jednak bez końca: każde tasowanie talii zabiera 2 życia.', pokaz: ['m5'] },
    { t: 'Kartę możesz też na zawsze usunąć, żeby się wyleczyć albo uciec przed potworem. Walety i króle mają własne zasady: opis jest w „?”. Typowy błąd to zużyć całą rękę i stanąć obok potwora bez osłony. Zacznij od jednego zamku.', pokaz: ['r:koniec'] },
  ],
};
