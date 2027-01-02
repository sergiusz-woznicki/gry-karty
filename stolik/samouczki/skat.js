// Skat odchudzony. Ziarno 3, jedno rozdanie (6 kier wykonane); ruchy z rady bota.
export default {
  start: { wersja: 'lekki' },
  kroki: [
    { z: 3, ruchy: ['pas'], t: 'Jeden gra przeciw dwóm. Licytujecie, ile lew z dziesięciu weźmie samotny i w jakim atu. Walety to zawsze najwyższe atuty: ♣, ♠, ♥, ♦. Masz dwa i mocne ♥, więc 6 ♥ jest rozsądne.', pokaz: ['r:6H'] },
    { ruchy: ['6H', 'pas', 'pas'], log: false, wybrane: ['k8', 'k7'], t: 'Wygrałeś licytację, więc bierzesz dwie karty ze środka, czyli skat, i odkładasz dwie dowolne. Oddajesz słabe 8♣ i 7♣, a z boku zostają ci same asy i dziesiątki.', pokaz: ['k8', 'k7'] },
    { ruchy: [8, 7, 57, 60, 62, 58, 61, 45], log: false, wybrane: ['k43'], t: 'Wychodzisz waletem. J♥ zbiera atuty rywali, zanim zaczną przebijać twoje asy. Wyższy jest tylko J♠, którego sam masz, i J♣. Dokładać trzeba do koloru, a walety liczą się jako atu.', ogolnie: ['J♣'], pokaz: ['k43'] },
    { ruchy: [43, 40, 11, 13, 14, 12, 26, 25, 28, 30, 24, 44, 55, 46, 23, 59, 42, 27, 10, 41, 9, 29, 56, 39], log: false, t: 'Dokładnie sześć lew, 12 punktów. Typowy błąd to grać samemu bez pięciu atutów i asa z boku. Jako obrońca dorzucaj partnerowi, gdy jego lewa jest pewna.' },
  ],
  warianty: [
    { z: 1, ruchy: ['Null', 'pas', 'pas', 43, 42, 24, 30], log: false, t: 'Null to gra odwrotna: samotny nie może wziąć ani jednej lewy, nie ma też atutów, a walety są zwykłymi kartami. Obrońcy grają nisko i próbują wcisnąć mu choć jedną.' },
    { z: 3, o: { wersja: 'pelny' }, t: 'Pełny Skat liczy oczka: as 11, dziesiątka 10, król 4, dama 3, walet 2. Samotny potrzebuje 61 ze 120, a dziesiątka jest starsza od króla. Licytacja to liczby, czyli wartości gry. Zacznij od wersji odchudzonej.' },
  ],
};
