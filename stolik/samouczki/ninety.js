// Ninety-Nine. Ziarno 1, jedno rozdanie (pudło 0 z 2); ruchy z rady bota.
export default {
  start: { lag: 'pm' },
  kroki: [
    { z: 1, ruchy: [25, 59, 42], log: false, wybrane: ['k39', 'k29', 'k27'], t: 'Masz trafić dokładnie, ile lew weźmiesz z dziewięciu. Zapowiadasz trzema odłożonymi kartami, liczy się tylko ich kolor: ♦ 0, ♠ 1, ♥ 2, ♣ 3. Tu 7♥ K♦ J♦ to razem 2.', pokaz: ['k39', 'k29', 'k27'] },
    { ruchy: [39, 29, 27, 26, 22, 43, 46], log: false, wybrane: ['k44'], t: 'Odłożone karty już nie grają, więc oddawaj środkowe, a zostawiaj pewne: wysokie albo całkiem niskie. Dalej to zwykłe lewy do koloru. Na A♥ dajesz Q♥, bo K♥ może jeszcze wziąć.', pokaz: ['k44'] },
    { ruchy: [44, 41, 14, 12, 7, 30, 23, 9, 6, 58, 11, 10, 24, 60], log: false, t: 'Została połowa gry, a ty masz 0 lew z 2. Asy rywali zebrały po drodze twoje figury, a teraz nikt już nie wychodzi w ♦ ani ♥. Środkowe karty zagrywaj jak najwcześniej.' },
    { ruchy: [62, 57, 55, 13, 40, 28, 8, 54, 56, 61, 38, 45], log: false, t: 'Lewa to zawsze punkt, a trafienie daje 30, gdy trafiłeś tylko ty, 20, gdy dwaj, 10, gdy wszyscy. Od liczby trafień zależy też atu następnego rozdania. Nie wiesz, co zapowiedzieć? Mów 3. Zacznij od punktacji łagodnej.' },
  ],
};
