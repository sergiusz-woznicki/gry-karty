import assert from 'node:assert/strict'; import { sila, kategoria } from '../gry/rzedy.js'; import { K } from '../wspolne/karty.js';
const [C, D, H, P] = [0, 1, 2, 3];
assert.equal(kategoria([K(C, 14), K(D, 2), K(H, 3), K(P, 4), K(C, 5)]), 4); assert.equal(kategoria([K(C, 9), K(C, 10), K(C, 11), K(C, 12), K(C, 13)]), 8);
assert.ok(sila([K(C, 12), K(D, 12), K(H, 2)]) > sila([K(C, 9), K(D, 9), K(H, 14), K(P, 13), K(C, 3)])); // para dam w przodzie bije parę dziewiątek
assert.ok(sila([K(C, 6), K(D, 6), K(H, 6), K(P, 2), K(C, 2)]) > sila([K(C, 2), K(C, 5), K(C, 7), K(C, 9), K(C, 11)])); // full > kolor
assert.ok(sila([K(C, 9), K(D, 9), K(H, 14), K(P, 3), K(C, 2)]) >= sila([K(C, 9), K(D, 9), K(H, 14)])); // środek z tą samą parą i kickerem nie słabszy od przodu
