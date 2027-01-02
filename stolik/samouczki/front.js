// Front. Ziarno 1 we dwoje (wygrana); ruchy z rady bota.
export default {
  kroki: [
    { z: 1, ruchy: [{ k: 43, f: 6 }], t: 'W stronę Battle Line. Między wami jest siedem flag. Przy każdej kładziesz do trzech kart, a lepszy układ ją bierze. Wygrywasz czterema flagami albo trzema sąsiednimi.' },
    { wybrane: ['k61', 'f0'], t: 'W turze kładziesz jedną kartę po swojej stronie dowolnej flagi i dobierasz jedną. Jeszcze niczego nie wiesz, więc zacznij od jednej karty na fladze i czekaj, co przyjdzie.', pokaz: ['k61', 'f0'] },
    { ruchy: [{ k: 61, f: 0 }, { k: 27, f: 4 }, { k: 54, f: 0 }, { k: 8, f: 0 }, { k: 12, f: 1 }, { k: 34, f: 6 }, { k: 2, f: 1 }, { k: 37, f: 6 }, { k: 62, f: 6 }, { k: 42, f: 1 }, { k: 53, f: 6 }, { k: 24, f: 0 }], log: false, wybrane: ['k59', 'f6'], t: 'Układy od najsilniejszego: trzy kolejne w jednym kolorze, trójka, kolor, trzy kolejne, para, nic. Przy fladze 7 masz A♠ i 5♠, a bot kolor ♥. J♠ da ci też kolor, ale wyższy, bo z asem.', pokaz: ['k59', 'f6'] },
    { ruchy: [{ k: 29, f: 4 }, { k: 40, f: 0 }, { k: 28, f: 5 }, { k: 11, f: 2 }, { k: 18, f: 4 }, { k: 57, f: 5 }, { k: 25, f: 5 }, { k: 7, f: 2 }], log: false, t: 'Bot wziął flagę 1 trójką ósemek, choć leżały tam tylko dwie twoje karty. Wolno zabrać flagę wcześniej, gdy żadna niewidziana karta nie mogłaby już pomóc rywalowi.', pokaz: ['.flaga.jego'] },
    { ruchy: [{ k: 59, f: 6 }, { k: 58, f: 3 }], log: false, wybrane: ['k20', 'f4'], t: 'Przy fladze 5 masz K♦ i 2♦. Dokładając 4♦, kończysz kolor. Trzecia karta jest najważniejsza: dwie dobre i czekanie bywa lepsze niż trzy przeciętne.', pokaz: ['k20', 'f4'] },
    { ruchy: [{ k: 20, f: 4 }, { k: 36, f: 1 }, { k: 30, f: 5 }, { k: 3, f: 2 }, { k: 14, f: 1 }, { k: 9, f: 5 }, { k: 39, f: 2 }, { k: 51, f: 3 }, { k: 44, f: 2 }, { k: 52, f: 3 }, { k: 38, f: 2 }], log: false, t: 'Cztery flagi, wygrana. Typowy błąd to walczyć o wszystkie. Przegrana flaga to dobre miejsce na niepotrzebne karty. Licz, co już zeszło, i pilnuj środka, bo trzy sąsiednie kończą grę szybciej.' },
  ],
  warianty: [
    { z: 1, o: { tryb: 'solo' }, ruchy: [{ k: 61, f: 4 }, 'talia', { k: 55, f: 4 }, 'talia', { k: 12, f: 1 }, 'talia', { k: 57, f: 4 }, 'talia', { k: 29, f: 3 }], log: false, t: 'Solo gra przeciw tobie talia. Po każdej twojej turze odkrywa kartę i kładzie ją przy pierwszej fladze, gdzie ma już ten sam kolor albo wartość. Gdy takiej nie ma, przy kolejnej. Możesz więc przewidzieć, gdzie się wzmocni.' },
  ],
};
