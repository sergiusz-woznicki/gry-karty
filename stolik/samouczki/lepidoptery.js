// Lepidoptery. Ziarno 1 (przegrana); ruchy z rady bota.
export default {
  kroki: [
    { z: 1, ruchy: [{ t: 3, r: 1, j: 0 }], t: 'Każdy rodzaj układu ma na planszy swoją kolumnę: ciąg 3, ciąg 2, jedna, para, trójka. Zagrany układ wrzuca tam twój żeton. Wygrywa, kto ma cztery w linii albo pozbędzie się całej talii.' },
    { wybrane: ['k2', 'k65'], t: 'Musisz przebić. Liczy się najniższa karta układu: ma być wyższa niż na stole, albo równa, ale przy większej liczbie kart. Rodzaj może być inny, więc 2♣ z jokerem jako 3 bije parę asów.', pokaz: ['k2', 'k65'] },
    { ruchy: [{ t: 1, r: 2, j: 3 }, { t: 1, r: 5, j: 0 }], log: false, wybrane: ['k21', 'k37', 'k53'], t: 'Na stole leży ciąg od 5. Trójka piątek go bije, bo ma więcej kart. Nie wolno ci zagrać dwa razy z rzędu tego samego rodzaju, więc po ciągu 2 i tak potrzebujesz czegoś innego.', pokaz: ['k21', 'k37', 'k53'] },
    { ruchy: [{ t: 4, r: 5, j: 0 }, { t: 3, r: 7, j: 0 }], log: false, t: 'Pary siódemek nie masz czym przebić, więc pas. Wraca wtedy twój joker, obaj dobieracie do 12 kart i znowu wolno ci zagrać każdy rodzaj. Zaczyna jednak bot i wrzuca żeton, gdzie chce.', pokaz: ['r:pas'] },
    { ruchy: ['pas', { t: 1, r: 5, j: 0 }, { t: 3, r: 6, j: 6 }, { t: 0, r: 8, j: 0 }, 'pas', { t: 1, r: 5, j: 0 }, { t: 1, r: 7, j: 7 }, { t: 3, r: 8, j: 0 }, 'pas', { t: 2, r: 5, j: 0 }, { t: 0, r: 6, j: 8 }, 'pas'], log: false, wybrane: ['k18', 'k34', 'k50'], t: 'Zaczynasz kolejkę. Najlepiej nisko: wysokie karty zostaną ci do przebijania. Trójka dwójek pozbywa się trzech słabych kart naraz.', pokaz: ['k18', 'k34', 'k50'] },
    { ruchy: [{ t: 4, r: 2, j: 0 }, { t: 2, r: 10, j: 0 }, 'pas', { t: 3, r: 1, j: 1 }], log: false, t: 'Znak ! na planszy ostrzega: żeton bota w tym polu da mu cztery w linii. Sprawdzaj to przed każdym ruchem. Tego samego rodzaju nie zagra dwa razy z rzędu, ale ostatnio dał parę, więc pojedynczą może.' },
    { ruchy: [{ t: 3, r: 10, j: 10 }, 'pas', { t: 2, r: 8, j: 0 }, { t: 2, r: 10, j: 0 }, 'pas', { t: 4, r: 2, j: 0 }, { t: 4, r: 3, j: 0 }, { t: 0, r: 6, j: 8 }, { t: 2, r: 7, j: 0 }, { t: 4, r: 9, j: 0 }, 'pas', { t: 0, r: 2, j: 0 }], log: false, t: 'Bot ułożył cztery w linii. Typowy błąd to patrzeć tylko na karty, a nie na planszę. Jokera trzymaj na kolumnę, której naprawdę potrzebujesz. Gdy zapełni się druga kolumna, pierwsza pełna się opróżnia.' },
  ],
};
