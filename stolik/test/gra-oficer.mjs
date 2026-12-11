import assert from 'node:assert/strict'; import G from '../gry/oficer.js'; import { K } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const nowe = w => { const m = nowyMecz(G, { wersja: w }, 1); m.start = 1; return G.rozdaj(m, los(4)); }; // rozdaje 1, nazywa 0
let s = nowe('oczka'); assert.deepEqual([s.tura, s.faza, s.rece[0].length], [0, 'atu', 8]); G.graj(s, 'pas'); assert.deepEqual([s.tura, s.faza], [1, 'atu']); G.graj(s, 'H'); assert.deepEqual([s.tura, s.atu, s.nazwal], [1, 2, 1]); // kto nazwał, wychodzi
const k = s.rece[1][0], spod = s.stos[1].find(x => x[0] === k)[1]; G.graj(s, k); assert.ok(!s.rece[1].includes(spod)); G.graj(s, G.ruchy(s)[0]); assert.ok(s.rece[1].includes(spod) && s.rece[1].length === 8); // odsłania się po lewie
s = nowe('oczka'); G.graj(s, 'pas'); G.graj(s, 'pas'); assert.deepEqual([s.ramsch, s.atu, s.tura], [true, 4, 0]);
const w = (o, l, x) => { Object.assign(s, { koniec: true, ramsch: false, nazwal: 0, oczka: o, lewy: l, ...x }); return G.wynik(s).punkty; };
assert.deepEqual([w([61, 59], [8, 8]), w([60, 60], [8, 8]), w([95, 25], [12, 4]), w([120, 0], [16, 0]), w([30, 90], [5, 11]), w([50, 70], [8, 8], { ramsch: true }), w([60, 60], [8, 8], { ramsch: true })], [[2, 0], [0, 2], [3, 0], [4, 0], [0, 2], [2, 0], [0, 0]]);
s = nowe('lewy'); assert.deepEqual(G.ruchy(s).slice(0, 2), ['pas', '8C']); G.graj(s, '9H'); G.graj(s, 'pas'); assert.deepEqual([s.rozgrywa, s.tura, s.K, s.atu], [0, 0, 9, 2]); assert.equal(G.kolorKarty(s, K(1, 11)), 1);
