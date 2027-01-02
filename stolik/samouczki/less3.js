// Less Than Three. Ziarno 1, jedno rozdanie (puk za 1 punkt); ruchy z rady bota.
export default {
  kroki: [
    { z: 1, ruchy: [{ t: 's', n: 1, hi: 1, k: [17] }], wybrane: ['k52'], t: 'Pozbywasz się kart układami: pojedyncze, grupy równych i ciągi w jednym kolorze, nawet z dwóch kart. Rywal musi dać taki sam, wyższy, albo spasować. Tu as jest najniższy.', pokaz: ['k52'] },
    { t: 'Gdy nie masz czym przebić, jest jeszcze miotła: zmiata karty ze stołu i sam wychodzisz, czym chcesz. Masz dwie na całe sześć rozdań, a w jednym rozdaniu może paść tylko jedna, twoja albo bota.', pokaz: ['r:miotla'] },
    { ruchy: [{ t: 's', n: 1, hi: 4, k: [52] }, { t: 's', n: 1, hi: 7, k: [23] }, { t: 's', n: 1, hi: 8, k: [24] }, { t: 's', n: 1, hi: 9, k: [57] }, { t: 's', n: 1, hi: 10, k: [42] }, 'pas'], log: false, wybrane: ['k3', 'k19', 'k35', 'k51'], t: 'Bot spasował i zaczynasz, czym chcesz. Cztery trójki naraz to cztery słabe karty mniej. Grając pierwszy, pozbywaj się dużych układów: pojedyncze łatwo przebić.', pokaz: ['k3', 'k19', 'k35', 'k51'] },
    { ruchy: [{ t: 'g', n: 4, hi: 3, k: [3, 19, 35, 51] }, 'pas', { t: 's', n: 1, hi: 7, k: [39] }, { t: 's', n: 1, hi: 8, k: [40] }, { t: 's', n: 1, hi: 10, k: [26] }, 'miotla', { t: 'c', n: 3, hi: 9, k: [7, 8, 9] }, 'pas', { t: 'g', n: 3, hi: 2, k: [2, 18, 50] }, 'pas', { t: 'g', n: 2, hi: 5, k: [21, 37] }, { t: 'g', n: 2, hi: 9, k: [25, 41] }, 'pas', { t: 's', n: 1, hi: 10, k: [58] }, 'pas', { t: 's', n: 1, hi: 2, k: [34] }, 'pukam'], log: false, t: 'Zostały dwie karty, więc pukasz i kończysz: dostajesz różnicę, tu 1. Gdybyś zszedł do zera, byłoby jeszcze 5 premii. Typowy błąd to pukać za wcześnie, gdy rywal też ma mało kart. Gracie sześć rozdań.' },
  ],
};
