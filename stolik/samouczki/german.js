// German Whist. Ziarno 1, jedno rozdanie (11:2); ruchy z rady bota.
export default {
  kroki: [
    { z: 1, ruchy: [46], wybrane: ['k39'], t: 'Dwie fazy. Najpierw 13 lew, które się nie liczą: zwycięzca bierze odkrytą kartę, przegrany następną zakrytą. Potem gracie zebraną ręką 13 lew na serio i wygrywa 7. Atu to ♦.', pokaz: ['k39'] },
    { ruchy: [39, 41], log: false, wybrane: ['k43'], t: 'Bot wyszedł 9♥, a do wzięcia jest A♣. Takiej karty chcesz, więc bijesz J♥. O słabą kartę się nie bij: lepiej oddać lewę niską i wziąć zakrytą.', pokaz: ['k43'] },
    { ruchy: [43, 54, 56, 44, 45], log: false, t: 'Masz już A♦ i A♣. Karty wzięte z wierzchu obaj znacie: przy bocie widać, co na pewno trzyma. Zapamiętuj też, które kolory mu się kończą.' },
    { ruchy: [52, 58, 6, 8, 28, 19, 30, 26, 25, 24, 29, 23, 61, 60, 62, 57, 37, 34], log: false, wybrane: ['k14'], t: 'Faza druga, teraz liczą się lewy. Masz pięć atutów, a bot może ich już nie mieć wcale. Zgraj pewne karty i przebijaj, gdy nie masz koloru.', pokaz: ['k14'] },
    { ruchy: [20, 11, 53, 10, 22, 4, 51, 42, 55, 3, 59, 38, 50, 35, 2, 9, 36, 21, 18, 5, 27, 40, 12, 13, 7, 14], log: false, t: '11 : 2. Typowy błąd to w pierwszej fazie brać każdą lewę. Asa wydanego na byle jaką kartę zabraknie później. Bierz atuty, asy i króle oraz karty do swojego długiego koloru.' },
  ],
};
