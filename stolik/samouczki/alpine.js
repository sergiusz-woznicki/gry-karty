// Alpine Solitaire. Karty: kolor * 16 + ranga (♣ 0, ♦ 1, ♥ 2, ♠ 3). Wszystkie ruchy z rady bota (ziarno 11).
export default {
  start: { poziom: 'lagodny' },
  kroki: [
    { z: 11, t: 'Wspinasz się: zagrywasz karty z ręki jako coraz wyższe trasy. Gdy opróżnisz rękę, rozbijasz obóz, a ostatnia trasa zostaje kamieniem milowym. Trzy kamienie, każdy wyższy od poprzedniego, to szczyt i wygrana.', pokaz: ['info:2'] },
    { wybrane: ['k9', 'k57'], t: 'Są trzy rodzaje tras. Wejście: kolejne karty w górę, dowolne kolory. Trawers: karty tej samej wartości, jak te dwie dziewiątki, może być jedna. Zejście: karty jednego koloru w dół, mogą być dziury.', pokaz: ['k9', 'k57'] },
    { wybrane: ['k28', 'k19'], t: 'Po trasie dobierasz karty, a to oddala obóz. Ile, mówi kolor ostatniej karty. Przy <b>♦</b> za każde karo na ręce: po zejściu Q♦ 3♦ nie masz żadnego, więc nic nie dobierasz. Przycisk zawsze pokazuje, ile wyjdzie.', pokaz: ['#panel [data-a=potwierdz]'] },
    { ruchy: [{ c: [19, 28] }], wybrane: ['k57', 'k58'], t: 'Następna trasa musi być wyższa. Liczy się najpierw liczba kart, potem rodzaj: wejście bije trawers, a trawers zejście. Na końcu wyższa ostatnia karta. Wejście 9♠ 10♠ ma też dwie karty, ale lepszy rodzaj.', pokaz: ['.trasa', 'k57', 'k58'] },
    { ruchy: [{ c: [57, 58] }, 'r2-58'], wybrane: ['k42', 'k59'], t: 'Przy <b>♠</b> dobierasz za każdy inny kolor w samej trasie, więc same piki nie kosztowały nic. Teraz 10♥ J♠ da jedną kartę, za kier. Nigdy nie dobierasz więcej, niż zagrałeś.', pokaz: ['k42', 'k59'] },
    { ruchy: [{ c: [42, 59] }], wybrane: ['k9', 'k5', 'k1'], t: 'Dobrałeś 2♥. Przy <b>♣</b> dobierasz za każdą niższą kartę na ręce, przy <b>♥</b> za każdą wyższą. Trefle kończ więc nisko, a kiery wysoko. Pod A♣ nic już nie ma: trzy karty schodzą za darmo.', pokaz: ['k1'] },
    { ruchy: [{ c: [1, 5, 9] }], t: 'Zostały dwie karty, a przebić trzeba trasę z trzech. Pora na odpoczynek: stół się czyści i bierzesz kartę zmęczenia. Nowe zmęczenie jest jednak o kartę większe, więc każdy następny odpoczynek kosztuje więcej.', pokaz: ['r:odpocznij', 'info:1'] },
    { ruchy: ['odpocznij'], wybrane: ['k39', 'k34', 'k33'], t: 'Doszedł A♥ i cała ręka jest jedną trasą: 7♥ 2♥ A♥. To będzie obóz i pierwszy kamień milowy. Planuj tak od końca: najpierw pomyśl, którą trasą opróżnisz rękę.', pokaz: ['#panel [data-a=potwierdz]'] },
    { ruchy: [{ c: [33, 34, 39] }], t: 'Obóz: masz nową rękę, pusty stół i jedną kartę zmęczenia więcej. Następny kamień musi być wyższy od tego, dlatego pierwszy dobrze jest mieć niski. Ten ma już trzy karty, a zejście to najsłabszy rodzaj.', pokaz: ['.trasa', 'info:1', 'info:2'] },
    { t: 'Przegrywasz, gdy musisz dobrać, a nie ma już talii ani zmęczenia. Typowy błąd: zagrywać długie trasy bez patrzenia na ostatnią kartę i dobierać tyle samo. Zacznij od poziomu łagodnego: tam każdy obóz daje kamień.', pokaz: ['info:0', 'info:1'] },
  ],
  warianty: [
    { z: 24, o: { wyprawa: 'nanga' }, wybrane: ['k1', 'k20', 'k7', 'k42'], t: 'Każda z 14 wypraw zmienia jedną zasadę i liczbę kamieni. Na przykład Nanga Parbat uznaje tylko wejścia, ale nie muszą być kolejne, wystarczą równe odstępy: A♣ 4♦ 7♣ 10♥. Zmianę przeczytasz w „?”, gdy wybierzesz wyprawę.', pokaz: ['info:3', '#panel [data-a=potwierdz]'] },
  ],
};
