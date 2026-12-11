import assert from 'node:assert/strict'; import G from '../gry/polbrydz.js'; import { punktyPB } from '../wspolne/licytacja.js'; import { los } from '../wspolne/los.js'; import { nowyMecz, zamknij } from '../wspolne/stol.js';
assert.deepEqual([5, 6, 7, 4, 3].map(l => punktyPB(5, l)), [[10, 0], [5, 2], [5, 4], [0, 4], [0, 8]]); // przykład z zasad
assert.deepEqual([[5, 5], [5, 6], [5, 4], [6, 6], [6, 7]].map(([k, l]) => punktyPB(k, l, true)), [[10, 0], [11, 0], [0, 4], [17, 0], [18, 0]]);
const nowe = (sklad, punkty, z = 1) => { const m = nowyMecz(G, { sklad, punkty }, z), s = G.rozdaj(m, los(z)); return [m, s]; };
{ // wyrównanie: 6 PH przeciw 13 PH, gra 5: bierze 6 -> 11 : 7; bierze 4 -> 0 : 11
  const [, s] = nowe('2', 'por'); Object.assign(s, { ph: [6, 13], rozgrywa: 1, K: 5, atu: 2, faza: 'gra', koniec: true, lewy: [2, 6] }); assert.deepEqual(G.wynik(s).punkty, [7, 11]); s.lewy = [4, 4]; assert.deepEqual(G.wynik(s).punkty, [11, 0]);
}
{ // licytacja: starszeństwo, pas nie jest ostateczny, koniec gdy reszta spasuje, wychodzi rozgrywający
  const [, s] = nowe('3', 'zwykla'); const a = s.tura; G.graj(s, '4H'); assert.ok(!G.ruchy(s).includes('4D') && G.ruchy(s).includes('4S') && G.ruchy(s).includes('4N')); G.graj(s, 'pas'); G.graj(s, '4S'); G.graj(s, '5C'); G.graj(s, 'pas'); assert.equal(s.faza, 'licytacja'); G.graj(s, 'pas'); assert.deepEqual([s.faza, s.rozgrywa, s.tura, s.K, s.atu], ['gra', a, a, 5, 0]);
}
{ const [m, s] = nowe('4', 'zwykla'); assert.ok(!G.ruchy(s).includes('4N')); for (let i = 0; i < 4; i++) G.graj(s, 'pas'); assert.ok(s.koniec); zamknij(G, m, s); assert.deepEqual([m.nr, m.historia.length, m.punkty], [0, 0, [0, 0, 0, 0]]); }
{ // dziadek: kolejność rozgrywający - obrońca - dziadek, dziadka prowadzi rozgrywający
  const [, s] = nowe('2d', 'zwykla'); const r = s.tura; G.graj(s, '6N'); G.graj(s, 'pas'); const k = []; for (let i = 0; i < 3; i++) { k.push([s.tura, G.steruje(s, s.tura)]); G.graj(s, G.ruchy(s)[0]); } assert.deepEqual(k, [[r, r], [1 - r, 1 - r], [2, r]]);
}
{ const m = { o: { punkty: 'zwykla' }, n: 2, nr: 3, punkty: [52, 10] }; assert.equal(G.koniecMeczu(m), null); m.nr = 4; assert.equal(G.koniecMeczu(m).wygrana, true); m.punkty = [50, 50]; assert.equal(G.koniecMeczu(m), null); }
