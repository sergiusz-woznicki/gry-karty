// Bubble Gum. Ziarno 1, jedno rozdanie (remis 6:6); ruchy z rady bota.
export default {
  kroki: [
    { z: 1, ruchy: [34], wybrane: ['k37'], t: 'Wygrane lewy nadmuchują balon, ale przy 15 balon pęka. Po 10 lewach wygrywa pełniejszy. Dokładasz do koloru, atu to ♥, as to 1. 5♥ bije 2♥.', pokaz: ['k37'] },
    { ruchy: [37, 54], log: false, t: 'Do balonu idzie karta rywala, tu 2♥, więc masz 2 punkty. Przegrany bierze za to na rękę kartę, która go pobiła, i odrzuca jedną zakrytą. Twoja 5♥ może więc wrócić przeciwko tobie.', pokaz: [] },
    { ruchy: [3, 2, 33, 49, 52], log: false, wybrane: ['k38'], t: 'Czasem dobrze przegrać lewę. Oddałeś A♠ i bot ma tylko 1 w balonie, a ty dostałeś 4♠. Teraz odrzucasz jedną kartę, może być inna niż ta, którą dostałeś.', pokaz: ['k38'] },
    { ruchy: [38, 17, 20, 20, 53, 50, 53, 52, 5, 52, 18], log: false, t: 'Masz 12 w balonie i wychodzisz 2♦. To ryzyko: gdy bot nie ma ♦ ani atu, lewę bierzesz ty, a jego karta może przepełnić balon.', pokaz: [] },
    { ruchy: [6, 18], log: false, t: 'Stało się: bot dołożył 6♣, razem 18 i trzask, balon jest pusty. Ty możesz zrobić mu to samo. Gdy bot ma około 11, daj mu wygrać lewę z twoją czwórką albo wyższą.' },
    { ruchy: [21, 37, 19, 3, 4, 4, 37, 35], log: false, t: 'Remis 6 : 6. Liczy się balon po ostatniej lewie, więc wczesny trzask da się odrobić, a późny nie. Typowy błąd to brać każdą lewę. Gra idzie do dwóch wygranych rozdań.' },
  ],
};
