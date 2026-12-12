import assert from 'node:assert/strict'; import G, { rozlicz, wycena } from '../gry/spades.js'; import { K } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const s = (zap, lewy) => ({ n: 4, zap, lewy });
// wykonany 10 za zapowiedzianą + 1 za nadróbkę; wpadka -10; dziesiąty worek -100
assert.equal(rozlicz(s([4, 3, 3, 3], [5, 2, 4, 2]), 0, false, 0).pkt, 72); assert.equal(rozlicz(s([4, 3, 3, 3], [2, 4, 3, 4]), 0, false, 0).pkt, -70); assert.deepEqual([rozlicz(s([4, 3, 3, 3], [5, 2, 4, 2]), 0, false, 8).pkt, rozlicz(s([4, 3, 3, 3], [5, 2, 4, 2]), 0, false, 8).worki], [-28, 0]);
// null: lewy gracza z nullem tylko jako nadróbki
assert.equal(rozlicz(s(['null', 3, 4, 3], [0, 5, 4, 4]), 0, false, 0).pkt, 140); assert.equal(rozlicz(s(['null', 3, 4, 3], [1, 4, 4, 4]), 0, false, 0).pkt, 40 + 1 - 100);
// prosta
assert.equal(rozlicz(s([4, 3, 3, 3], [5, 2, 4, 2]), 0, true, 0).pkt, 5);
assert.ok(wycena([K(3, 14), K(3, 13), K(0, 14)]) >= 2.5);
// 3 os: pierwsze wyjście najniższym treflem; piki dopiero po zrzuceniu
let m = G.rozdaj(nowyMecz(G, { osob: '3', cel: '500' }, 1), los(2)); assert.equal(m.rece[0].length, 17); assert.equal(G.karty(m).length, 52); for (let i = 0; i < 3; i++) G.graj(m, 'z3'); assert.deepEqual(G.ruchy(m), [m.pierwsza ?? G.ruchy(m)[0]]); assert.ok(m.rece[m.tura].includes(K(0, 2)) || m.rece[m.tura].includes(K(0, 3)));
// 2 os: dociąganie po 13
m = G.rozdaj(nowyMecz(G, { osob: '2', cel: '40' }, 1), los(2)); while (m.faza === 'ciag') G.graj(m, 'bierz'); assert.deepEqual([m.rece[0].length, m.rece[1].length, m.zbite.length], [13, 13, 26]);
