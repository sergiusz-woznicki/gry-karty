import assert from 'node:assert/strict'; import { dokladka } from '../gry/machlewy.js'; import { K } from '../wspolne/karty.js';
const bieg = [K(0, 5), K(0, 6), K(0, 7)], gr = [K(0, 9), K(1, 9), K(2, 9)];
assert.ok(dokladka([bieg, gr], [K(0, 8), K(0, 4), K(3, 9)])); assert.ok(dokladka([bieg], [K(0, 9), K(0, 8)])); // łańcuch: 8 potem 9
assert.equal(dokladka([bieg, gr], [K(1, 8)]), null); assert.equal(dokladka([gr], [K(0, 9)]), null); // zły kolor; ten sam kolor w grupie
assert.ok(dokladka([[K(2, 2), K(2, 3), K(2, 4)]], [K(2, 14)])); assert.ok(dokladka([[K(2, 12), K(2, 13), K(2, 14)]], [K(2, 11)])); // as nisko i wysoko
