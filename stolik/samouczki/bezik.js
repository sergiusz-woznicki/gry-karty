// Bezik. Ziarno 1, jedno rozdanie (160:210); ruchy z rady bota.
export default {
  start: { wersja: 'bez' },
  kroki: [
    { z: 1, ruchy: [154], wybrane: ['k57'], t: 'Gracie dwiema taliami. Lewy dają prawo do meldunku, a punkty są głównie za meldunki. Dopóki jest talon, dokładasz, co chcesz. Atu to ♠, więc 9♠ bije 10♦, a dziesiątka jest w lewie warta 10.', pokaz: ['k57'] },
    { ruchy: [57], log: false, t: 'Kto wziął lewę, może zameldować jedną rzecz. Siódemka atu wymienia się na odkrytego K♠ i daje 10. Potem obaj dobieracie, zwycięzca pierwszy, i on wychodzi.', pokaz: ['r:m7'] },
    { ruchy: ['m7', 25, 190, 'm412', 172, 45], log: false, t: 'Cztery walety to 40. Inne meldunki: król z damą 20, w atu 40, cztery asy 100, cztery króle 80, cztery damy 60. Pięć najwyższych atutów daje 250, a bezik, czyli Q♠ z J♦, 40.', pokaz: ['r:m411'] },
    { ruchy: ['m411', 136, 9, 'mp3', 24], log: false, t: 'Zameldowane karty leżą odkryte, ale dalej nimi grasz i mogą wejść do meldunku innego rodzaju. Nie wyrzucaj więc pierwszej Q♠, J♦ ani figur atu. Lewę bierz, gdy masz co zameldować.' },
    { ruchy: [30, 139, 140, 169, 153, 28, 187, 'mp1', 156, 44, 171, 42, 'mp0', 142, 184, 167, 141, 158, 62, 40, 23, 168, 137, 41, 11, 174, 59, 26, 58, 43, 170, 155, 12, 'm7', 46, 60, 152, 39, 138, 27, 8, 10, 189, 61, 157, 183, 14, 7, 13, 56, 186, 185, 151, 188, 135, 55, 29, 173], log: false, t: 'Gdy talon się skończy, ostatnie osiem lew gracie ściśle: do koloru i bić. Typowy błąd to wydać przedtem atuty i asy. Wersja bez oczek liczy tylko rodzaje meldunków, a Pinochle to bardzo podobna gra na 48 kart.' },
  ],
};
