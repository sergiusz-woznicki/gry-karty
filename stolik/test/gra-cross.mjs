import assert from 'node:assert/strict'; import G, { sila } from '../gry/cross.js'; import { K } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
assert.deepEqual([8, 7, 2, 14, 13, 9].map(r => sila(8, r)), [13, 12, 7, 6, 5, 1]); // 8 7 ... 2 A K ... 9
const nowe = (osob, wynik = 'iloczyn') => { const m = nowyMecz(G, { osob, wynik }, 1); m.start = 1; return G.rozdaj(m, los(2)); }, graj = (s, ...r) => { for (const x of r) G.graj(s, x); return s; };
let s = nowe('2'); assert.equal(s.tura, 0); assert.equal(G.ruchy(s).length, 17); graj(s, 'H'); assert.deepEqual(G.ruchy(s), Array.from({ length: 13 }, (_, i) => 'r' + (i + 2))); graj(s, 'r8'); assert.deepEqual([s.faza, s.atu, s.top, s.tura], ['gra', 2, 8, 0]);
while (s.etapGry === 1) graj(s, G.ruchy(s)[0]); assert.deepEqual([s.tura, s.faza, s.rece.map(r => r.length)], [1, 'wybor', [13, 13]]); assert.equal(G.ruchy(s).length, 4); graj(s, 'C'); assert.equal(G.ruchy(s).length, 13); // kto wtedy dopowiadał rangę, mówi teraz atu
Object.assign(s, { koniec: true, lewy1: [5, 8], lewy: [7, 6] }); assert.deepEqual(G.wynik(s).punkty, [42, 54]); s.wyn = 'suma'; assert.deepEqual(G.wynik(s).punkty, [12, 14]);
// 4 osoby: powtórzenie cudzej propozycji tworzy parę, reszta zgadza się co do drugiej rzeczy
s = nowe('4'); assert.equal(s.tura, 2); graj(s, 'r9', 'S', 'H', 'S'); assert.deepEqual([s.para.gracze, s.atu, s.tura], [[3, 1], 3, 2]); assert.equal(G.ruchy(s).length, 13); graj(s, 'r10', 'r11', 'r12'); assert.equal(s.faza, 'wybor'); graj(s, 'r10'); assert.deepEqual([s.faza, s.top, s.pary, s.tura], ['gra', 10, [[3, 1], [0, 2]], 2]);
Object.assign(s, { koniec: true, lewy: [4, 2, 3, 4] }); assert.deepEqual(G.wynik(s).punkty, [20, 15, 20, 15]);
