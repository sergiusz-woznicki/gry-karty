// Hi MiLo!. Ruchy z rady bota (ziarno 1). Zmierzone (3000 dogrywek): krok 7, A♦ 33% wygranych, 6♦ 23%; krok 8, 7♠ 90%, 3♦ 76%.
export default {
  start: { osob: '4' },
  kroki: [
    { z: 1, t: 'Gracie razem, w piątkę. Przed grą ustalacie, kto weźmie najwięcej lew, a kto najmniej. Reszta ma się zmieścić pomiędzy. Wygrywacie tylko wtedy, gdy zgodzi się u wszystkich, a remis o najwięcej albo najmniej to przegrana.' },
    { t: 'Pasek pokazuje reguły kolejnych lew. Znak koloru mówi, do czego trzeba dokładać. ▲ znaczy, że bierze najwyższa karta, a ▼, że najniższa. As jest zawsze najniższy.', pokaz: ['#srodek .znk'] },
    { t: 'Każdy mówi, ile lew się spodziewa, a role rozdajesz ty. Lewy biorą karty skrajne: wysokie przy ▲, niskie przy ▼. Masz dwie dziesiątki, 2♥ i 3♦, więc bierzesz „najwięcej”.', pokaz: ['r:h0'] },
    { ruchy: ['h0', 'l3'], t: 'Najmniej weźmie Górny 2. Teraz podajesz trzy karty Lewemu, a na końcu dostaniesz trzy od Prawego. Kto ma wziąć najmniej, chce średnich: piątek i szóstek, bo nie biorą prawie nic.' },
    { ruchy: [26, 34, 39, 3, 34, 35, 57, 6, 23, 17, 20, 21, 17, 55, 56, 23, 21], t: 'Pierwsza lewa: karo, bierze najniższa. Masz kara, więc musisz dać karo. Od razu wzięłaby ją A♦, ale taka karta przyda się jeszcze lepiej za chwilę.', pokaz: ['k17'] },
    { ruchy: [25, 26, 18, 34, 40, 36], t: 'Teraz kiery, bierze najwyższa. Masz tylko 10♥ i to ona weźmie lewę. Po jej zagraniu nie masz już kierów, a następna lewa to znowu kiery.', pokaz: ['k42'] },
    { ruchy: [42, 41], t: 'Kiery, bierze najniższa, a ty nie masz kiera. Karta spoza koloru jest niższa od każdego kiera, więc brak koloru to siła. Daj A♦, najniższą ze wszystkich: 33% wygranych, a przy 6♦ tylko 23%.', pokaz: ['k17'] },
    { ruchy: [17, 39, 35, 6, 38, 56, 58, 9, 50, 53, 5, 3, 4, 10], log: false, t: 'Udało się, masz już 2 lewy. Tę treflową weźmie 10♣, więc oddaj coś zbędnego. Ale co? Następna to trefle od najniższej. Zachowaj na nią 3♦, a teraz daj 7♠: 90% wygranych zamiast 76%.', pokaz: ['k55'] },
    { ruchy: [55, 1], t: 'I już: trefle, bierze najniższa, a ty nie masz trefla. 3♦ będzie pod wszystkimi treflami i weźmie lewę.', pokaz: ['k19'] },
    { ruchy: [19, 54, 8, 7, 22, 51, 2, 49, 33, 20, 24, 52, 37, 57], log: false, t: 'Wygrana: ty 4, Górny 2 żadnej, reszta pomiędzy. Typowy błąd: patrzeć tylko na bieżącą lewę. Czytaj pasek do przodu. W piątkę jest trudno, więc zacznij od czterech osób.' },
  ],
  warianty: [
    { z: 1, o: { osob: '3' }, ruchy: ['h2', 'l1', 50, 53, 55, 41, 52, 54, 37, 39, 41, 18, 26, 19, 20, 23, 22, 21, 24, 7, 41, 40, 9, 10, 8, 5, 37, 35, 57], log: false, t: 'Trzy osoby: dochodzi reguła ◆, bierze karta środkowa. Tu lewa była kierowa. 9♠ jest spoza koloru, więc najniższa, a z kierów niższa była 3♥. To ona jest środkowa i bierze.' },
    { z: 1, o: { osob: 's6' }, ruchy: ['h2', 'l0'], log: false, t: 'Solo: grasz za siebie i za dwóch dziadków. Widzisz ich wierzchnie karty, a +1 to karta zakryta pod spodem. Odkryje się, gdy zagrasz tę z wierzchu. Kart się nie podaje, a lewy też mają czasem regułę ◆.' },
  ],
};
