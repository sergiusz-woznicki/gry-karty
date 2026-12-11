import assert from 'node:assert/strict'; import G, { uloz, najwiecej } from '../gry/machiavelli.js'; import { K } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz, obraz } from '../wspolne/stol.js';
const [C, D, H, P] = [0, 1, 2, 3], D2 = 128, ok = t => { const w = uloz(t); return !!w && w.flat().length === t.length && w.every(u => u.length >= 3); };
assert.ok(ok([K(C, 14), K(C, 2), K(C, 3)]) && ok([K(C, 12), K(C, 13), K(C, 14)]) && !ok([K(C, 13), K(C, 14), K(C, 2)]) && !ok([K(C, 5), K(D, 5)]) && !ok([K(C, 5), K(C, 5 + D2), K(D, 5)]));
assert.ok(ok([K(C, 5), K(D, 5), K(H, 5), K(P, 5), K(C, 6), K(C, 7)]) && ok([K(C, 5), K(C, 5 + D2), K(C, 6), K(C, 6 + D2), K(C, 7), K(C, 7 + D2)]) && ok([K(C, 14), K(C, 2), K(C, 3), K(C, 12), K(C, 13), K(C, 14 + D2)]));
assert.deepEqual(najwiecej([K(C, 5), K(D, 5), K(H, 5)], [K(P, 5), K(C, 9), K(C, 6), K(C, 7)]).sort(), [K(P, 5), K(C, 6), K(C, 7)].sort()); // 5♣ przechodzi do ciągu 5-6-7♣
// zaznaczanie i wykładanie przez człowieka
const s = G.rozdaj(nowyMecz(G, { tryb: '2', poziom: '1' }, 1), los(2)); Object.assign(s, { stol: [K(C, 5), K(D, 5), K(H, 5)], uklady: [], tura: 0 }); s.rece[0] = [K(P, 5), K(C, 9), K(C, 6), K(C, 7)];
assert.ok(G.ruchy(s).includes('dobierz')); G.graj(s, { t: K(C, 6) }); assert.ok(!G.ruchy(s).includes('wyłóż') && !G.ruchy(s).includes('dobierz')); G.graj(s, { t: K(C, 7) }); assert.ok(!G.ruchy(s).includes('wyłóż')); G.graj(s, { t: K(P, 5) }); assert.ok(G.ruchy(s).includes('wyłóż')); G.graj(s, 'wyłóż'); assert.deepEqual([s.stol.length, s.rece[0].length, s.tura, s.uklady.length], [6, 1, 1, 2]);
// widok: losowanie nie zmienia tego, co gracz widzi
const m = nowyMecz(G, { tryb: '3', poziom: '1' }, 4), t = G.rozdaj(m, los(5)); G.graj(t, G.automat(t)); for (let p = 0; p < 3; p++) { const d = G.losuj(t, p, los(p)), w = x => JSON.stringify(obraz(G, x, m, p)); assert.equal(w(d), w(t)); }
