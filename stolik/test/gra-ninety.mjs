import assert from 'node:assert/strict'; import G, { zapowiedz } from '../gry/ninety.js'; import { K } from '../wspolne/karty.js';
assert.equal(zapowiedz([K(1, 7), K(3, 7), K(2, 9)]), 3); assert.equal(zapowiedz([K(0, 7), K(0, 8), K(0, 9)]), 9);
const kar = [K(1, 7), K(1, 8), K(1, 9)], s = { lewy: [0, 4, 5], odl: [kar, [K(3, 6), K(0, 6), K(1, 6)], [K(2, 6), K(2, 7), K(3, 7)]] }; assert.deepEqual(G.wynik(s).punkty, [10, 14, 15]); s.lewy = [0, 3, 6]; assert.deepEqual(G.wynik(s).punkty, [30, 3, 6]); s.lewy = [0, 4, 5]; s.lewy = [1, 4, 4]; assert.deepEqual(G.wynik(s).punkty, [1, 34, 4]);
// premie: udana dla grającego, nieudana dla każdego przeciwnika; łagodna: o jedną lewę obok połowa premii, jaką dostałby, gdyby trafił
s.lewy = [0, 4, 5]; s.prem = { p: 0, typ: 'odkr' }; assert.deepEqual(G.wynik(s).punkty, [40, 14, 15]); s.lewy = [1, 4, 4]; s.prem = { p: 0, typ: 'reka' }; assert.deepEqual(G.wynik(s).punkty, [1, 94, 64]);
s.prem = null; s.lag = 1; assert.deepEqual(G.wynik(s).punkty, [11, 34, 14]); s.lag = 0;
{ const { los } = await import('../wspolne/los.js'), { nowyMecz } = await import('../wspolne/stol.js'), m = nowyMecz(G, { lag: 'nie', premie: 'tak' }, 3), d = G.rozdaj(m, los(3)); while (d.faza === 'zapowiedz') G.graj(d, G.ruchy(d)[0]);
  assert.equal(d.faza, 'premia'); assert.deepEqual(G.ruchy(d), ['nic', 'odkr', 'reka']); G.graj(d, 'odkr'); assert.deepEqual(G.ruchy(d), ['nic', 'reka']); G.graj(d, 'reka'); assert.deepEqual(G.ruchy(d), ['nic']); G.graj(d, 'nic'); assert.equal(d.faza, 'gra'); assert.equal(d.prem.typ, 'reka');
  const p = d.prem.p, x = G.losuj(d, (p + 1) % 3, los(9)); assert.deepEqual(x.rece[p], d.rece[p], 'odkryta ręka zostaje przy losowaniu'); assert.deepEqual(x.odl[p], d.odl[p]); }
