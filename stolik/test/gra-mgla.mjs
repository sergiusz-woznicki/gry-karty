import assert from 'node:assert/strict'; import G, { starcie } from '../gry/mgla.js'; import { K } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const k = r => K(3, r);
assert.deepEqual([starcie(k(9), k(5)), starcie(k(5), k(9)), starcie(k(7), k(7)), starcie(k(1), k(13)), starcie(k(13), k(1)), starcie(k(1), k(2)), starcie(k(10), k(1))], [1, -1, 0, 1, -1, -1, 1]);
// po czterech oddziałach każdego zaczyna się ruch; trzy cele na początku własnej tury wygrywają
const s = G.rozdaj(nowyMecz(G, { widok: 'mgla', wejscie: 'stoi' }, 1), los(1)); assert.equal(G.ruchy(s).length, 13 * 4); assert.equal(G.karty(s).length, 26);
for (let i = 0; i < 8; i++) G.graj(s, G.ruchy(s)[0]); assert.deepEqual(s.wystawione, [4, 4]);
s.pole = Array(12).fill(null); s.tura = 1; for (const i of [4, 5, 6]) s.pole[i] = { k: k(i), p: 0, odk: false }; s.pole[0] = { k: K(2, 3), p: 1, odk: false };
G.graj(s, { z: 0, na: 1 }); assert.ok(s.koniec && s.zwyc === 0);
