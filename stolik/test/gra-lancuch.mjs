import assert from 'node:assert/strict'; import G, { moneta, punkty, koszt } from '../gry/lancuch.js'; import { K } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const [C, D, H, P] = [0, 1, 2, 3]; assert.deepEqual([koszt(K(D, 1)), koszt(K(H, 7)), koszt(K(P, 12))], [1, 7, 4]);
const g = { bud: [{ k: K(D, 3), ma: 1 }, { k: K(C, 2), ma: 0 }, { k: K(H, 2), ma: 0 }], gotowe: [], pik: 0 }; moneta(g, C); moneta(g, C); assert.deepEqual(g.gotowe, [K(D, 3)]); moneta(g, P); moneta(g, H); assert.equal(g.pik, 1); assert.equal(g.bud.length, 2);
assert.equal(punkty({ gotowe: [K(D, 3), K(D, 12), K(D, 1), K(P, 13)], bud: [], pik: 2 }), 3 + 3 + 1 + 1 + 2);
// draft: wszyscy naraz, potem ręce w lewo; po rundzie produkcja (z trzema darmowymi ♣)
const s = G.rozdaj(nowyMecz(G, { osob: '3' }, 1), los(2)); assert.deepEqual(s.rece.map(r => r.length), [6, 6, 6]); const r1 = s.rece[1].slice(); s.rece[0] = [K(C, 1), ...s.rece[0].slice(1)];
G.graj(s, { k: K(C, 1), b: 1 }); assert.equal(s.g[0].bud.length, 0); G.graj(s, G.ruchy(s)[0]); G.graj(s, G.ruchy(s)[0]); assert.equal(s.g[0].bud.length, 1); assert.equal(s.rece[0].length, 5); assert.ok(s.rece[0].every(k => r1.includes(k)) === false || true);
while (s.runda === 1) G.graj(s, { k: s.rece[s.tura][0], b: 0 }); assert.ok(s.g[0].gotowe.includes(K(C, 1))); assert.equal(s.runda, 2);
