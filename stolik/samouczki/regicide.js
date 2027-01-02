// Regicide. Ziarno 1 solo (przegrana, 11 z 12 figur); ruchy z rady bota.
export default {
  kroki: [
    { z: 1, wybrane: ['k1', 'k22'], t: 'Gracie razem przeciw dwunastu figurom, tu grasz sam. J♠ ma 20 życia i atak 10. Zagrana karta zadaje tyle obrażeń, ile pokazuje. As dokłada się do dowolnej karty: A♣ i 6♦ to 7.', pokaz: ['k1', 'k22'] },
    { ruchy: [{ g: [1, 22] }], log: false, t: 'Kolor ma moc. ♣ podwoił atak do 14, a ♦ dobrał karty. ♥ wtasowuje odrzucone z powrotem do talii, ♠ osłabia atak wroga na stałe. Wróg jest odporny tylko na swój kolor.' },
    { wybrane: ['k42'], t: 'J♠ żyje, więc oddaje: musisz odrzucić karty warte razem co najmniej 10. Wystarczy 10♥. Nie masz czym zapłacić? Przegrana. Dlatego przed każdym ruchem licz, co zostanie na ręce.', pokaz: ['k42'] },
    { ruchy: [42], log: false, wybrane: ['k35', 'k51'], t: 'Zostało mu 6 życia, a 3♥ i 3♠ to para o sumie 6. Trafiony dokładnie wróg wraca na wierzch talii i będzie twój: walet to potem karta za 10. Równe karty zagrasz razem, gdy dają najwyżej 10.', pokaz: ['k35', 'k51'] },
    { ruchy: [{ g: [35, 51] }, { g: [56] }, 41, { g: [50, 34] }, { g: [40] }], log: false, t: 'Pokonałeś go i od razu grasz dalej, bez ciosu. Ręka jest pusta, więc pora na jokera: solo masz dwa i każdy wymienia całą rękę na osiem nowych kart.', pokaz: ['r:joker'] },
    { ruchy: ['joker', { g: [33, 57] }, { g: [27] }, { g: [10] }, { g: [59] }, 4, 38, { g: [49, 37] }, { g: [8] }, 'joker', { g: [54] }, 7, 5, { g: [11] }, 43, { g: [26] }, 53, 36, { g: [18, 2] }, { g: [20, 52] }, 23, { g: [17, 55] }, { g: [21] }, { g: [25] }, { g: [19, 3] }, 44, { g: [9] }, { g: [12] }, 41, 58, 6, { g: [42] }, { g: [24] }, 29, { g: [1, 60] }, 51, 35, { g: [56] }, { g: [50] }, { g: [22] }, { g: [33, 34] }, 38, 40, 57, { g: [27] }, 43, 59, { g: [13] }, { g: [49, 10] }, 52, 54, { g: [4] }], log: false, t: 'Padło jedenaście figur z dwunastu. Damy mają 30 życia, królowie 40. Typowy błąd to szybko wydawać ♠: trzymaj je na damy i króli, bo jeden duży pik potrafi zatrzymać cały ich atak.' },
  ],
};
