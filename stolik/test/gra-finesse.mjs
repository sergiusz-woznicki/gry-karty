import assert from 'node:assert/strict'; import G, { T64, zapis } from '../gry/finesse.js'; import { DRUGA, K } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const [C, D, H, P] = [0, 1, 2, 3], nowe = (z = 1) => { const m = nowyMecz(G, { do: '42' }, 1); m.start = 0; return G.rozdaj(m, los(z)); }, graj = (s, ...r) => { for (const x of r) { assert.ok(G.ruchy(s).includes(x), `${x} niedozwolone`); G.graj(s, x); } return s; };
const uloz = (rece, st, atu = -1) => Object.assign(nowe(), { rece, st, atu, tura: 0 });
{ const s = nowe(); assert.equal(new Set(T64).size, 64); assert.deepEqual([s.rece.map(r => r.length), s.st.map(r => r.length)], [[13, 13, 13, 13], [3, 3, 3, 3]]); const L = G.ruchy(s); assert.ok(s.st[2].every(k => L.includes(k)) && s.st[0].every(k => !L.includes(k))); }
// wyjście ze stołu: gra prawy (po partnerze), ty z ręki, lewy; partner tylko uzupełnia; lewę i wyjście dostaje partner
{ const s = uloz([[K(H, 3), K(C, 2)], [K(H, 9), K(C, 3)], [K(P, 5), K(C, 4)], [K(H, 13), K(C, 5)]], [[K(D, 2)], [K(D, 3)], [K(H, 14)], [K(D, 4)]]);
  graj(s, K(H, 14)); assert.deepEqual([s.atu, s.tura], [H, 3]); graj(s, K(H, 13)); assert.equal(s.tura, 0); assert.deepEqual(G.ruchy(s), [K(H, 3)]); graj(s, K(H, 3), K(H, 9)); assert.deepEqual([s.ost.bierze, s.faza, s.tura], [2, 'uzup', 2]); assert.deepEqual(G.ruchy(s), [K(P, 5), K(C, 4)]);
  graj(s, K(P, 5)); assert.deepEqual([s.st[2], s.faza, s.tura, s.koniec], [[K(P, 5)], 'gra', 2, false]); assert.ok(G.ruchy(s).includes(K(D, 2))); graj(s, K(D, 2), K(C, 3), K(C, 4), K(C, 5)); assert.equal(s.faza, 'uzup'); graj(s, K(C, 2)); assert.ok(s.koniec); assert.equal(s.lewy[0], 1); }
// z dwóch równych wygrywa pierwsza; atu bije; bez atu tylko asem
{ const s = uloz([[K(P, 13) + DRUGA], [K(P, 13)], [K(P, 2)], [K(P, 12)]], [[], [], [], []]); graj(s, K(P, 13) + DRUGA, K(P, 13), K(P, 2), K(P, 12)); assert.equal(s.ost.bierze, 0); }
{ const s = uloz([[K(P, 14)], [K(P, 13)], [K(H, 2)], [K(P, 12)]], [[], [], [], []], H); graj(s, K(P, 14), K(P, 13), K(H, 2), K(P, 12)); assert.equal(s.ost.bierze, 2); }
{ const s = uloz([[K(P, 14), K(P, 9)], [K(P, 13), K(C, 2)], [K(H, 2), K(C, 3)], [K(P, 12), K(C, 4)]], [[], [], [K(D, 14)], []]); assert.deepEqual(G.ruchy(s).filter(r => typeof r === 'string'), ['ba' + K(P, 14), 'ba' + K(D, 14)]); graj(s, 'ba' + K(P, 14)); assert.equal(s.atu, 4); graj(s, K(P, 13), K(H, 2), K(P, 12)); assert.equal(s.ost.bierze, 0); }
// zapis
const pkt = (my, ost, atu = H, st0 = [], st1 = []) => { const s = nowe(); Object.assign(s, { koniec: true, atu, lewy: [my, 13 - my, 0, 0], ost: { lewa: [], bierze: ost }, st: [st0, st1, [], []] }); return zapis(s).w; };
assert.deepEqual([[7, 0], [8, 0], [9, 0], [10, 0], [11, 0], [12, 0], [13, 0], [10, 1], [6, 0], [3, 0]].map(([a, b]) => pkt(a, b)), [[6, 0], [9, 0], [14, 0], [24, 0], [14, 0], [9, 0], [6, 0], [20, 4], [4, 2], [4, 20]]);
assert.deepEqual(pkt(8, 1, H, [K(H, 2), K(H, 5), K(P, 14)]), [0, 4]); assert.deepEqual(pkt(8, 0, H, [K(H, 2), K(H, 5)], [K(H, 3)]), [3, 0]); assert.deepEqual(pkt(10, 1, 4, [K(H, 14), K(H, 10), K(P, 11)]), [14, 4]); assert.deepEqual(pkt(10, 1, H, [], [K(H, 14)]), [20, 4]);
// mecz: 42 z przewagą 5, od 60 każda przewaga
const mecz = (a, b, o = '42') => G.koniecMeczu({ o: { do: o }, punkty: [a, b, a, b] })?.wygrana; assert.deepEqual([mecz(41, 0), mecz(42, 38), mecz(42, 37), mecz(40, 47), mecz(60, 59), mecz(60, 60), mecz(26, 20, '25')], [undefined, undefined, true, false, true, undefined, true]);
console.log('finesse: zasady OK');
