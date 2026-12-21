import assert from 'node:assert/strict'; import G from '../gry/trzy58.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js'; import { S, R } from '../wspolne/karty.js';
const m = nowyMecz(G, { wym: 'tak' }, 1), s = G.rozdaj(m, los(1)), d = s.rozd; assert.deepEqual([s.norma[d], s.norma[(d + 1) % 3], s.norma[(d + 2) % 3], s.faza, s.rece[d].length], [8, 5, 3, 'talon', 20]); for (let i = 0; i < 4; i++) G.graj(s, G.ruchy(s)[0]); G.graj(s, 'H'); assert.deepEqual([s.atu, s.tura, s.faza, s.rece[d].length], [2, (d + 1) % 3, 'gra', 16]);
m.poprz = [3, -1, -2]; m.nr = 1; const t = G.rozdaj(m, los(2)); assert.deepEqual(t.wym, [[0, 2], [0, 2], [0, 1]]); // najpierw z większym minusem
const k = t.rece[0].find(x => t.rece[2].some(y => S(y) === S(x))), naj = Math.max(...[...t.rece[2], k].filter(x => S(x) === S(k))); G.graj(t, k); assert.ok(t.rece[0].includes(naj) && (naj === k || t.rece[2].includes(k))); assert.equal(t.rece[0].length, 16); void R;
// wyrównanie PH: 1 lewa za każde pełne 4 PH mniej od najsilniejszego; PH z 16 rozdanych kart
{ const m = nowyMecz(G, { wym: 'nie', wyr: 'tak' }, 2), s = G.rozdaj(m, los(2)); assert.deepEqual(s.ph, s.rece.map(r => r.slice(0, 16)).map(r => r.reduce((a, k) => a + Math.max(0, R(k) - 10), 0)));
  Object.assign(s, { ph: [10, 20, 13], lewy: s.norma.slice() }); assert.deepEqual(G.wynik(s).punkty, [2, 0, 1]); }
// z wyrównaniem wymiana idzie wg lew ponad normę (suma zero), nie wg punktów
{ const m = nowyMecz(G, { wym: 'tak', wyr: 'tak' }, 2), s = G.rozdaj(m, los(2)); Object.assign(s, { ph: [10, 20, 13], lewy: [s.norma[0] + 2, s.norma[1] - 2, s.norma[2]] }); G.zamknij(m, s, G.wynik(s)); assert.deepEqual(m.poprz, [2, -2, 0]); }
