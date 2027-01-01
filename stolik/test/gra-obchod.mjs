// Nocny obchód: korytarze i zawijanie, król przyciąga i opór, krzyki, pęknięcia, kolejka krążących, końce
import assert from 'node:assert/strict'; import G, { KORYT, KOSZ, POLA, SAS, dokad, obok, polaczone } from '../gry/obchod.js'; import { K, R, S } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const nowa = (z, start = '0') => G.rozdaj(nowyMecz(G, { start }, z), los(z)), T = K(0, 0), D = K(1, 0), P = K(3, 0), J = 11, Q = 12, KR = 13;
assert.deepEqual([POLA.length, KORYT.length, KOSZ.length, new Set([...POLA, ...KORYT, ...KOSZ]).size], [9, 9, 9, 27]);
for (let z = 1; z < 200; z++) { const s = nowa(z, String(z % 3)); assert.deepEqual([s.pola[0], s.pola[5], s.pola[7]], [P + 1, D + 1, T + 1]); assert.deepEqual(s.kr.map(R).sort(), [J, Q, KR]); s.pola.forEach((p, i) => assert.equal(s.kos[i] === null, R(p) === 1)); assert.equal(s.pek.filter(Boolean).length, z % 3); assert.equal(G.ruchy(s).length, 3); }
// plansza z liczbami po kolei: A♠ 2♠ 3♠ / 4♦ 5♦ A♦ / 6♣ A♣ 7♣
const stan = x => Object.assign(nowa(1), { pola: [P + 1, P + 2, P + 3, D + 4, D + 5, D + 1, T + 6, T + 1, T + 7], kor: [P + 6, T + 4, D + 2, P + 10, D + 3, T + 5, P + 7, D + 10, T + 10], odk: Array(9).fill(true), kos: Array(9).fill(null), kr: [], pek: Array(9).fill(false), poz: 0, faza: 'ruch' }, x);
assert.deepEqual([obok(0, 0), obok(2, 1), obok(7, 2), obok(3, 3)], [6, 0, 1, 5]); assert.deepEqual(SAS[0], [1, 2, 3, 6]);
{ const s = stan(); assert.deepEqual(polaczone(s), [6], '6♠ z A♠: szóstka i w górę to to samo pole'); assert.deepEqual(polaczone(s, 1), [3, 4]); assert.deepEqual(polaczone(s, 2), [0, 1], '2♦ z prawej kolumny zawija'); assert.deepEqual(polaczone(s, 3), [0, 1, 2]); assert.deepEqual(polaczone(s, 8), [6, 7], 'bez własnego pola'); }
// król przyciąga; opór: pole pęka, a zaraz potem, na koniec tury, jeszcze jedno; na pęknięte oprzeć się nie da
{ const s = stan({ poz: 1, kos: [null, null, null, K(3, KR), K(3, J), null, null, null, null] }); assert.deepEqual(dokad(s), [{ i: 3, opor: false }, { i: 4, opor: true }]); G.graj(s, { m: 4 }); assert.ok(s.pek[4] && s.faza === 'J'); G.graj(s, { m: 1 }); assert.equal(s.faza, 'zostaw'); G.graj(s, 'zostaw'); assert.equal(s.faza, 'pek'); assert.equal(G.ruchy(s).length, 8); G.graj(s, { m: 0 }); assert.equal(s.faza, 'ruch'); }
{ const s = stan({ poz: 1, kos: [null, null, null, K(3, KR), null, null, null, null, null] }); s.pek[4] = true; assert.deepEqual(G.ruchy(s), [{ m: 3 }]); }
// dwóch króli: do każdego wolno bez oporu
{ const s = stan({ poz: 1, kos: [null, null, null, K(3, KR), K(0, KR), null, null, null, null] }); assert.ok(dokad(s).every(x => !x.opor)); }
// puste pole: jeden z trzech pierwszych, ten sam rodzaj raz; walet odkrywa zakryty korytarz obok
{ const s = stan({ poz: 1, kr: [K(0, J), K(1, J), K(0, Q), K(0, KR)] }); s.odk[5] = false; G.graj(s, { m: 4 }); assert.equal(s.faza, 'wstaw'); assert.deepEqual(G.ruchy(s), [{ w: 0 }, { w: 2 }]); G.graj(s, { w: 0 }); assert.deepEqual(G.ruchy(s).map(r => r.m), SAS[4]); const a = s.kor[4], b = s.kor[5]; G.graj(s, { m: 5 }); assert.deepEqual([s.kor[4], s.kor[5], s.odk[5], s.faza], [b, a, true, 'ruch']); assert.deepEqual(s.kr, [K(1, J), K(0, Q), K(0, KR)]); }
// dama: sąsiad na koniec kolejki; bez sąsiadów nic; z zajętego pola można wypuścić
{ const s = stan({ poz: 1, kos: [null, K(3, J), null, null, K(3, Q), null, null, null, K(1, J)], kr: [K(0, KR)] }); G.graj(s, { m: 4 }); assert.deepEqual(G.ruchy(s), [{ m: 1 }], 'pole 8 jest po skosie'); G.graj(s, { m: 1 }); assert.deepEqual(s.kr, [K(0, KR), K(3, J)]); G.graj(s, 'wypusc'); assert.deepEqual(s.kr, [K(0, KR), K(3, J), K(3, Q)]); assert.equal(s.kos[4], null); }
{ const s = stan({ poz: 1, kr: [K(0, Q)] }); G.graj(s, { m: 4 }); G.graj(s, { w: 0 }); assert.equal(s.faza, 'ruch'); assert.equal(s.kr.length, 0); }
// król: pole obok, a gdy wszystkie pękły, dowolne całe
{ const s = stan({ poz: 1, kr: [K(0, KR)] }); G.graj(s, { m: 4 }); G.graj(s, { w: 0 }); assert.deepEqual(G.ruchy(s).map(r => r.m), SAS[4]); for (const i of SAS[4]) s.pek[i] = true; assert.deepEqual(G.ruchy(s).map(r => r.m), [0, 2, 4, 6, 8]); G.graj(s, { m: 4 }); assert.equal(s.faza, 'pek', 'stoi na polu, które właśnie pękło'); }
// koniec: wygrana tylko, gdy wszystko odkryte i nikt nie krąży
for (const [kr, odk, w] of [[[], true, true], [[K(1, J)], true, false], [[], false, false]]) { const s = stan({ faza: 'pek', poz: 0, kr, pek: [true, true, true, true, true, true, true, true, false] }); s.odk[3] = odk; G.graj(s, { m: 8 }); assert.ok(s.koniec); assert.equal(s.wygrana, w); }
console.log('obchod: zasady OK');
