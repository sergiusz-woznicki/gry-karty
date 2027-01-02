// Brydż z automą. Ziarno 1, pierwsze rozdanie robra (3 karo, 13 lew); ruchy z rady bota.
export default {
  start: { zapis: 'porownawczy', ile: 4 },
  kroki: [
    { z: 1, t: 'Brydż w pojedynkę. Jesteś S, partner to N. Licytację zastępuje bilans: twoje punkty honorowe plus te, które zdradzają kropki na koszulkach partnera. Kropka oznacza kartę od 9 w górę.' },
    { t: 'Wasze 24 punkty przeciw 16, więc gracie wy, a bilans proponuje 2BA. Możesz zagrać właśnie to albo podbić na dowolny wyższy kontrakt. Na koszulkach widać też kolory, więc znasz rozkład każdej ręki.', pokaz: ['r:gram'] },
    { ruchy: ['3D', 42, 45, 34], log: false, wybrane: ['k39'], t: 'Kontrakt 3 ♦, czyli 9 lew. Partner wyłożył karty i jest dziadkiem: grasz z obu rąk. K♥ dziadka już bierze, więc ze swojej ręki dokładasz kartę, której nie potrzebujesz.', pokaz: ['k39'] },
    { ruchy: [39, 20, 18, 27, 19, 8], log: false, t: 'Karty E i W są zakryte, ale kolory znasz z koszulek. Policz, ile atutów jeszcze mają, i wyciągnij je, zanim zagrasz swoje długie kolory. Automa gra według stałych reguł, więc da się ją przewidzieć.' },
    { ruchy: [6, 4, 7, 37, 35, 44, 40, 14, 2, 12, 5, 50, 53, 61, 60, 43, 38, 58, 36, 52, 56, 22, 57, 3, 24, 29, 13, 54, 46, 21, 62, 30, 23, 28, 9, 26, 25, 51, 41, 11, 59, 55, 10], log: false, t: 'Trzynaście lew przy zapowiedzianych dziewięciu: kontrakt był za niski. W robrze warto takie ręce podbijać. Na początek wybierz zapis porównawczy: liczy, ile lew wziąłeś ponad normę, więc słabe karty nie przegrywają.' },
  ],
};
