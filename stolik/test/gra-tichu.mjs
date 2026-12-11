import assert from 'node:assert/strict'; import G, { rozpoznaj, bije, kombinacje, PIES, MJ, FEN, SMOK } from '../gry/tichu.js'; import { K } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const r = (t, top) => rozpoznaj(t, top).map(m => `${m.t}${m.n}-${m.hi}`), [C, D, H, P] = [0, 1, 2, 3];
assert.deepEqual(r([K(C, 7), FEN]), ['p2-7']); assert.deepEqual(r([FEN]), ['s1-1.5']); assert.deepEqual(r([FEN], { t: 's', hi: 20 }), []); assert.deepEqual(r([FEN], { t: 's', hi: 9 }), ['s1-9.5']);
assert.deepEqual(r([MJ, K(C, 2), K(D, 3), K(H, 4), K(C, 5)]), ['c5-5']); assert.deepEqual(r([K(C, 3), K(C, 4), K(C, 5), K(C, 6), K(C, 7)]), ['b5-7']);
assert.deepEqual(r([K(C, 9), K(D, 9), K(H, 9), K(P, 9)]), ['b4-9']); assert.deepEqual(r([K(C, 9), K(D, 9), K(C, 10), FEN]), ['pp4-10']);
assert.deepEqual(r([K(C, 9), K(D, 9), K(C, 4), K(D, 4), FEN]), ['f5-9', 'f5-4']); assert.deepEqual(r([K(C, 10), K(D, 11), K(H, 12), K(C, 13), FEN]), ['c5-14']);
assert.deepEqual(r([K(C, 10), K(D, 11), K(H, 12), K(C, 13), K(C, 14), FEN]), ['c6-14']); // Feniks na dole (9)
const [czw, sf] = [rozpoznaj([K(C, 2), K(D, 2), K(H, 2), K(P, 2)])[0], rozpoznaj([K(C, 3), K(C, 4), K(C, 5), K(C, 6), K(C, 7)])[0]]; assert.ok(bije(sf, czw) && !bije(czw, sf) && bije(czw, rozpoznaj([SMOK])[0]));
assert.ok(kombinacje([K(C, 3), K(C, 4), K(C, 5), K(C, 6), K(C, 7), K(D, 5)]).some(m => m.t === 'c')); assert.ok(!kombinacje([K(C, 3), K(C, 4), K(C, 5), K(C, 6), K(C, 7)]).some(m => m.t === 'c'));
// gra: ustawiona ręka
const stan = (rece, o = {}) => { const s = G.rozdaj(nowyMecz(G, { liczenie: 'proste' }, 1), los(1)); Object.assign(s, { faza: 'gra', rece, reszta: [[], [], [], []], tura: 0, mj: -1, ...o }); return s; };
let s = stan([[PIES, K(C, 2)], [K(C, 3)], [K(C, 4), K(C, 5)], [K(C, 6)]]); G.graj(s, rozpoznaj([PIES])[0]); assert.equal(s.tura, 2); // Pies: wyjście partnera
s = stan([[MJ, K(C, 2)], [K(C, 7), K(C, 3)], [K(C, 4), K(C, 5)], [K(C, 6), K(D, 6)]]); G.graj(s, rozpoznaj([MJ])[0]); assert.equal(s.faza, 'zyczenie'); G.graj(s, 'z7'); assert.equal(s.tura, 1);
assert.deepEqual(G.ruchy(s).map(m => m.k ? m.k.join() : m), [String(K(C, 7)), 'tichu']); // musi spełnić życzenie, nie może pasować
G.graj(s, G.ruchy(s)[0]); assert.equal(s.zyczenie, 0);
s = stan([[SMOK, K(C, 2)], [K(C, 7), K(C, 3)], [K(C, 4), K(C, 5)], [K(C, 6), K(D, 6)]]); G.graj(s, rozpoznaj([SMOK])[0]); G.graj(s, 'pas'); G.graj(s, 'pas'); G.graj(s, 'pas'); assert.equal(s.faza, 'smok'); G.graj(s, 'smok3'); assert.ok(s.wziete[3].includes(SMOK)); assert.equal(s.tura, 0);
// podwójne wyjście pary
s = stan([[K(C, 2)], [K(C, 9), K(C, 3)], [K(C, 4)], [K(C, 6), K(D, 6)]]); G.graj(s, rozpoznaj([K(C, 2)])[0]); G.graj(s, 'pas'); G.graj(s, rozpoznaj([K(C, 4)])[0]); assert.ok(s.koniec); assert.deepEqual(G.wynik(s).punkty, [3, 0, 3, 0]);
s.tichu[1] = true; assert.deepEqual(G.wynik(s).punkty, [3, -1, 3, -1]);
