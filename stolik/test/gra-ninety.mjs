import assert from 'node:assert/strict'; import G, { zapowiedz } from '../gry/ninety.js'; import { K } from '../wspolne/karty.js';
assert.equal(zapowiedz([K(1, 7), K(3, 7), K(2, 9)]), 3); assert.equal(zapowiedz([K(0, 7), K(0, 8), K(0, 9)]), 9);
const kar = [K(1, 7), K(1, 8), K(1, 9)], s = { lewy: [0, 4, 5], odl: [kar, [K(3, 6), K(0, 6), K(1, 6)], [K(2, 6), K(2, 7), K(3, 7)]] }; assert.deepEqual(G.wynik(s).punkty, [10, 14, 15]); s.lewy = [0, 3, 6]; assert.deepEqual(G.wynik(s).punkty, [30, 3, 6]); s.lewy = [0, 4, 5]; s.lewy = [1, 4, 4]; assert.deepEqual(G.wynik(s).punkty, [1, 34, 4]);
