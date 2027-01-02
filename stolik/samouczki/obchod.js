// Nocny obchód. Pola: 0 1 2 / 3 4 5 / 6 7 8. Rady zmierzone: wypuszczenie K♠ w kroku 3 daje ok. 87% wygranych, innego Koszmara 60-69%.
export default {
  kroki: [
    { z: 12, t: 'Jesteś strażnikiem lochu we śnie. Sen popęka na wszystkich dziewięciu polach i to jest pewne. Wygrywasz, jeśli w chwili ostatniego pęknięcia wszystkie korytarze są odkryte i żaden Koszmar nie krąży.', pokaz: ['info:0', 'info:1', 'info:2'] },
    { ruchy: [{ m: 5 }], t: 'Zacząłeś na asie ♦. Na każdym polu od góry: karta pola, zamknięty Koszmar i korytarz. Twoje pole jest puste, więc zamykasz na nim jednego z trzech pierwszych krążących. Tak ich ubywa.', pokaz: ['m5', 'w0', 'w1', 'w2'] },
    { ruchy: [{ w: 0 }], t: 'Zamknięty od razu krzyczy. Dama wypuszcza Koszmara z pola obok, a ty wybierasz którego. Najlepiej K♠ z pola 7♣: zaraz tam pójdziesz, pole będzie puste i zamkniesz na nim kogoś innego.', pokaz: ['m5', 'm8'] },
    { ruchy: [{ m: 8 }], t: 'Teraz idziesz korytarzem spod nóg. Napis <b>→ 5 ↓</b> znaczy: na pole z piątką albo na pole niżej. Dziesiątka prowadzi na wszystkie pola swojego koloru. Plansza się zawija: pod dolnym rzędem jest górny.', pokaz: ['m5', 'm4', 'm8'] },
    { ruchy: [{ m: 8 }, { w: 0 }, { m: 6 }], t: 'Na 7♣ zamknąłeś waleta. Walet zamienia korytarz pod tobą z sąsiednim i przy okazji go odkrywa. Jedną wizytą odkryłeś więc dwa korytarze, a tego potrzebujesz do wygranej.', pokaz: ['m8', 'm6'] },
    { t: 'Król przyciąga: skoro korytarz prowadzi do K♦, musisz iść do niego. Możesz się oprzeć i pójść na 2♠, ale wtedy tamto pole pęka. Tutaj obie drogi są prawie równie dobre. Gdy król krzyczy, też pęka jakieś pole.', pokaz: ['m3', 'm2'] },
    { ruchy: [{ m: 2 }, { m: 1 }, 'zostaw'], t: 'Oparłeś się. Znak ⚡ to pęknięte pole. Kto kończy na nim turę, wybiera jeszcze jedno pole do pęknięcia. Nie bój się tego, tylko licz: pęknięć ma wystarczyć do czasu, aż zrobisz resztę.', pokaz: ['m2', 'info:0'] },
    { ruchy: [{ m: 0 }, { m: 6 }, { m: 8 }, 'zostaw', { m: 7 }, { w: 2 }, { m: 4 }, { m: 8 }, { w: 0 }, { m: 6 }, { m: 3 }, { m: 5 }, 'zostaw', { m: 0 }, { w: 0 }, { m: 1 }, { m: 3 }], log: false, t: 'Kilka tur później: wszystko odkryte i nikt nie krąży. Od tej chwili pęknięcia są już dobre i chcesz ich jak najwięcej. Wcześniej oszczędzaj je: najpierw korytarze i Koszmary, na końcu pękanie.', pokaz: ['info:0', 'info:1', 'info:2'] },
    { ruchy: [{ m: 7 }, { m: 1 }, 'zostaw', { m: 4 }, { m: 8 }, { m: 8 }], log: false, t: 'Pękło dziewiąte pole i to jest wygrana. Gdyby brakowało choć jednego korytarza, byłaby przegrana. Typowy błąd: kilka razy wracać na pęknięte pola, bo każda wizyta to kolejne pęknięcie. Zacznij bez pęknięć na starcie.', pokaz: ['info:0'] },
  ],
  start: { start: '0' },
};
