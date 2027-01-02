// 3-5-8. Ziarno 1, pierwsze rozdanie (4 lewy przy normie 3); ruchy z rady bota.
export default {
  kroki: [
    { z: 1, ruchy: [21, 19, 26, 56, 'H'], log: false, t: 'Lewowa na trzech. Każdy ma inną normę: rozdający 8 lew, następny 5, ostatni 3. Ty masz 3. Każda lewa ponad normę to punkt, każda brakująca minus. Rozdający bierze talon i wybiera atu, tu ♥.' },
    { ruchy: [30], log: false, wybrane: ['k29'], t: 'Dokładasz do koloru, bić nie musisz. Na A♦ dajesz jedną z trzech kolejnych, K♦ Q♦ J♦, bo są równo warte. Lewy i tak przebija atutem, bo nie ma już ♦.', pokaz: ['k29'] },
    { ruchy: [29, 38, 46, 36, 37, 45, 23], log: false, wybrane: ['k39'], t: 'Rozdający wyciąga atuty. Masz ich sporo, więc dawaj najniższe, a J♥ i 10♥ zostaw: gdy spadną wyższe, wezmą lewy. Norma to nie granica, zbieraj dalej.', pokaz: ['k39'] },
    { ruchy: [39, 44, 53, 43, 14, 7, 5, 3, 11, 13, 42, 41, 50, 27, 34, 18, 9, 4, 12, 55, 59, 62, 57, 61, 60, 54, 40, 58, 10, 20, 8, 6, 25, 28, 2, 22, 51, 35, 24, 52], log: false, t: 'Cztery lewy, czyli plus 1. W następnym rozdaniu ten, kto był na plusie, wymienia karty z przegranym: dajesz dowolną, a on musi oddać najwyższą w tym kolorze. Typowy błąd to odpuścić po zrobieniu normy.' },
  ],
};
