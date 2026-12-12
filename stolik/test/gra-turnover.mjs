import assert from 'node:assert/strict'; import G from '../gry/turnover.js'; import { K } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
let s = G.rozdaj(nowyMecz(G, { talia: '52', atu: 'piki', do: '5' }, 1), los(2)); assert.deepEqual([s.stosy[0].length, s.rece[0].length, s.cel, s.atu], [12, 2, 14, 3]); assert.equal(G.karty(s).length, 52); assert.equal(s.tura, 1 - s.rozd);
// po lewie odkrywa się karta spod spodu
const p = s.tura, k = s.stosy[p][0].o, pod = s.stosy[p][0].d; G.graj(s, k); assert.equal(s.stosy[p][0].o, null); G.graj(s, G.ruchy(s)[0]); assert.equal(s.stosy[p][0].o, pod);
s = G.rozdaj(nowyMecz(G, { talia: '32', atu: 'wybor', do: '1' }, 1), los(2)); assert.deepEqual([s.stosy[0].length, s.cel, s.faza], [7, 9, 'atu']); G.graj(s, 'aH'); assert.deepEqual([s.atu, s.tura], [2, s.rozd]);
