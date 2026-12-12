import assert from 'node:assert/strict'; import G, { punkty, ruchBota, odkryta, zakrywa, RZEDY } from '../gry/lonely.js'; import { K } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const [C, D, H, P] = [0, 1, 2, 3], dama = K(P, 12);
assert.equal(RZEDY.reduce((a, b) => a + b), 39); assert.deepEqual(zakrywa(0, 0), [[1, 0]]); assert.deepEqual(zakrywa(1, 0), [[2, 0], [2, 1]]);
// czysta lewa 4, kier -1, dama -13; komplet kar: 4 za lewę + 13
assert.equal(punkty([[K(C, 2), K(C, 3), K(C, 4), K(C, 5)], [K(H, 2), K(H, 3), K(D, 4), dama]]), 4 - 2 - 13);
assert.equal(punkty([Array.from({ length: 13 }, (_, i) => K(H, i + 2)).concat([dama])]), 17);
let s = G.rozdaj(nowyMecz(G, { seria: '1', poziom: 'normalny' }, 1), los(2)); assert.equal(G.karty(s).length, 52); G.graj(s, 'bez'); assert.equal(s.pir.flat().length, 39);
// na starcie widać najbliższy rząd; bot bije najwyższą, a gdy nie może: najniższą
assert.equal(s.pir.flatMap((rz, r) => rz.filter((_, j) => odkryta(s.pir, r, j))).length, 6);
s.pir = RZEDY.map((n, r) => Array(n).fill(null)); s.pir[5] = [K(C, 3), K(C, 14), K(C, 9), dama, K(H, 5), K(D, 2)];
s.lewa = [K(C, 10)]; assert.equal(ruchBota(s).k, K(C, 14)); s.lewa = [K(C, 10), K(C, 14)]; assert.equal(ruchBota(s).k, K(C, 3)); s.pir[5][1] = s.pir[5][2] = null; s.pir[5][0] = null; s.lewa = [K(C, 10)]; assert.equal(ruchBota(s).k, dama); s.pir[5][3] = null; assert.equal(ruchBota(s).k, K(H, 5));
