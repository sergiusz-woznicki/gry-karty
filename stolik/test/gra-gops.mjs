import assert from 'node:assert/strict'; import G from '../gry/gops.js'; import { K } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const [C, D, H, P] = [0, 1, 2, 3], nowe = (osob, wariant) => G.rozdaj(nowyMecz(G, { osob, wariant }, 1), los(2)), graj = (s, ...r) => { for (const x of r) G.graj(s, x); return s; };
let s = nowe('2', 'zwykly'); s.nagrody = [K(D, 5), K(D, 9), ...s.nagrody.filter(k => k !== K(D, 5) && k !== K(D, 9))]; graj(s, K(P, 7), K(C, 7)); assert.deepEqual([s.pkt, s.pula], [[0, 0], [K(D, 5)]]); graj(s, K(P, 2), K(C, 14)); assert.deepEqual(s.pkt, [14, 0]); // remis: nagroda przechodzi, as = 1
assert.equal(G.losuj(graj(nowe('2', 'zwykly'), K(P, 13)), 1, los(1)).wyb[0] !== undefined, true);
s = nowe('3', 'zwykly'); s.nagrody[0] = K(D, 6); s.nagrody = [K(D, 6), ...s.nagrody.filter(k => k !== K(D, 6))]; graj(s, K(P, 13), K(C, 13), K(H, 9)); assert.deepEqual(s.pkt, [0, 0, 6]); // najwyższa jedyna
s = nowe('2', 'moce'); s.nagrody = [K(D, 11), ...s.nagrody.filter(k => k !== K(D, 11))]; graj(s, K(P, 13), K(C, 2)); assert.deepEqual([s.pkt, s.faza, s.tura], [[0, 0], 'odzysk', 0]); graj(s, K(P, 13)); assert.ok(s.rece[0].includes(K(P, 13)));
assert.equal(nowe('2', 'krotki').nagrody.length, 7);
