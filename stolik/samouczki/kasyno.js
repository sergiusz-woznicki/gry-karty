// Kasyno. Ziarno 1 we dwoje, jedno rozdanie (5:6); ruchy z rady bota.
export default {
  start: { do: '11' },
  kroki: [
    { z: 1, ruchy: [{ k: 34, b: [55], v: 9 }, { k: 2 }, { k: 57, z: ['b34'] }], log: false, wybrane: ['k18', 'k2'], t: 'Zagrana karta zabiera ze stołu równą sobie albo kilka o tej sumie. 2♦ bierze 2♣. Figura bierze tylko jedną taką samą figurę. Nic nie pasuje? Karta zostaje na stole.', pokaz: ['k18', 'k2'] },
    { ruchy: [{ k: 18, z: ['k2'] }, { k: 36 }, { k: 59 }, { k: 40 }, { k: 62 }, { k: 7, b: [62], v: 8 }], log: false, wybrane: ['k20', 'k36'], t: 'Bot buduje: położył 7♣ na A♠ i zapowiedział 8, bo ma ósemkę na ręce. Taką budowlę zabierze każdy, kto ma 8, także ty. Ty bierzesz na razie 4♥ swoją 4♦.', pokaz: ['k20', 'k36'] },
    { t: 'Buduj tylko wtedy, gdy masz kartę, którą to zabierzesz. Przyciski Na stół i Buduj są pod stołem. Dobierasz cztery karty, gdy obaj skończycie poprzednie.', pokaz: ['bud', 'stol'] },
    { ruchy: [{ k: 20, z: ['k36'] }, { k: 24, z: ['k40', 'b7'] }, { k: 25 }, { k: 11, z: ['k59'] }, { k: 50 }, { k: 23 }, { k: 53 }, { k: 3, b: [50, 53], v: 10 }, { k: 44, z: ['k12'] }, { k: 58, z: ['b3'] }, { k: 4 }, { k: 45, z: ['k29'] }, { k: 14 }, { k: 22 }, { k: 30, z: ['k14'] }, { k: 35, b: [22], v: 9 }, { k: 6, b: [4], v: 10 }, { k: 9, z: ['k25', 'b35'] }, { k: 26, z: ['b6'] }, { k: 21 }, { k: 38 }, { k: 46 }, { k: 56, z: ['k23', 'k46'] }, { k: 19, b: [38], v: 9 }, { k: 60, z: ['k28'] }, { k: 5, z: ['k21'] }, { k: 51 }, { k: 41, z: ['b19'] }, { k: 13 }, { k: 42 }, { k: 10, z: ['k42'] }, { k: 52, b: [51], v: 7 }, { k: 43 }, { k: 39, z: ['b52'] }, { k: 61 }, { k: 27 }, { k: 54 }, { k: 37 }, { k: 8 }], log: false, t: 'Najwięcej kart daje 3 punkty, najwięcej ♠ jeden, 10♦ dwa, 2♠ i każdy as po jednym. Typowy błąd to zostawić na stole asa albo 10♦. Gdy nic nie bierzesz, wyrzucaj figury: trudniej je zabrać.' },
  ],
};
