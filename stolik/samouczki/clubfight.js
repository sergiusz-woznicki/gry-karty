// Club♣Fight. Ruchy z rady bota (ziarno 1). Zmierzone (2000 dogrywek): krok 5, pięć kart za 8♣ 60% wygranych, te same za 7♣ 46%. Zawsze najwięcej kart 34%, mocny gracz 87% (zasady).
export default {
  start: { jokery: '1' },
  kroki: [
    { z: 1, t: 'Masz trzynaście trefli przeciw całej reszcie talii. Każdym treflem zabierasz karty z siatki, a puste pola od razu się uzupełniają. Wygrywasz, gdy znikną siatka i talia, zanim skończą się trefle.', pokaz: ['info:0', 'info:1'] },
    { wybrane: ['k6', 'c6', 'c7', 'c8'], t: 'Kart jest 40, więc trefl musi brać średnio trochę ponad trzy. Pierwszy sposób to rząd: w siatce leży 6♥, równa twojej 6♣, i zabierasz cały jej rząd. Może to być też kolumna.', pokaz: ['k6', 'c6', 'c7', 'c8'] },
    { ruchy: [{ k: 6, m: 448 }], wybrane: ['k4', 'c1', 'c4', 'c7'], t: 'Drugi sposób: niższe. 4♣ zabiera wszystko poniżej czwórki, czyli A♠, 3♥ i A♦. As to tutaj 1. Niższe biorą trefle od 2 do 7.', pokaz: ['k4', 'c1', 'c4', 'c7'] },
    { ruchy: [{ k: 4, m: 146 }], t: 'Trzy karty jednego koloru w siatce blokują sposób. Przyszły piki i jest ich teraz trzy, więc niższe i wyższe odpadają. Karo blokuje rząd, a kier ciąg. Przekreślone znaczy zablokowane.', pokaz: ['.blok'] },
    { ruchy: [{ k: 13, m: 292 }, { k: 11, m: 7 }, { k: 2, m: 7 }], wybrane: ['k8', 'c1', 'c4', 'c5', 'c6', 'c7'], t: 'Pików ubyło i wyższe znów działają: 8♣ zabiera pięć kart. Te same pięć wzięłaby 7♣, ale ona umie też niższe, więc się jeszcze przyda. Z 8♣ wygrywa się w 60% przypadków, z 7♣ w 46%.', pokaz: ['k8'] },
    { ruchy: [{ k: 8, m: 242 }], wybrane: ['k12', 'c1', 'c3', 'c7', 'c8'], t: 'Suma działa zawsze, nawet gdy kolory blokują resztę. 2♠, 5♥, 4♥ i A♥ dają razem 12, czyli tyle, ile warta jest Q♣. Zawsze wolno też zabrać karty równe treflowi albo jedną dowolną.', pokaz: ['k12'] },
    { ruchy: [{ k: 12, m: 394 }, { k: 7, m: 472 }], wybrane: ['k1', 'c0', 'c1', 'c2', 'c5', 'c6', 'c7', 'c8'], t: 'Ciąg: karty, które razem z treflem idą po kolei, po jednej z każdej wartości. Najsłabszy A♣ zabiera tu siedem kart, od dwójki do ósemki. Rząd jest teraz zablokowany, a ciąg nie, bo kierów nie ma.', pokaz: ['k1'] },
    { ruchy: [{ k: 1, m: 487 }], wybrane: ['k3', 'c0', 'c1'], t: 'Joker nie ma wartości. Sam kosztuje całego trefla, więc najlepiej schodzi przy okazji rzędu. 3♠ leży obok niego i 3♣ zabiera oba.', pokaz: ['k3', 'c0', 'c1'] },
    { ruchy: [{ k: 3, m: 3 }, { k: 10, m: 24 }], t: 'Siatka i talia są puste: wygrana. Typowy błąd to brać zawsze najwięcej kart, tak wygrywa się co trzecią partię. Najpierw sprawdź, jakie kolory zostaną i co zablokują. Zacznij od jednego jokera.' },
  ],
};
