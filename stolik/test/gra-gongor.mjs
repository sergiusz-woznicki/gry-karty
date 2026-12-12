import assert from 'node:assert/strict'; import G, { bije } from '../gry/gongor.js'; import { K } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz, zamknij } from '../wspolne/stol.js';
assert.ok(bije(K(0, 9), K(0, 10), 2) && bije(K(0, 9), K(2, 7), 2) && !bije(K(0, 9), K(1, 13), 2) && !bije(K(0, 9), K(1, 13), 4));
let m = nowyMecz(G, { cel: '5' }, 1); const s = G.rozdaj(m, los(3)); assert.deepEqual([s.rece.length, s.automa.length, s.reszta.length, s.asy.length], [7, 7, 14, 4]);
G.graj(s, 'z3'); const wyj = s.wyj; assert.ok(wyj !== null); while (!s.koniec) G.graj(s, G.ruchy(s)[0]); zamknij(G, m, s); assert.deepEqual(m.uzyte, [3]);
// drugie rozdanie z reszty, liczba 3 już zużyta
const t = G.rozdaj(m, los(4)); assert.deepEqual(t.rece.concat(t.automa).sort(), m.para.reszta.slice().sort()); assert.ok(!G.ruchy(t).includes('z3'));
