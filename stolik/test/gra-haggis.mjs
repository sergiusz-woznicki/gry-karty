import assert from 'node:assert/strict'; import { rozpoznaj, bije } from '../gry/haggis.js'; import { K } from '../wspolne/karty.js';
const J = K(4, 11), Q = K(4, 12), KR = K(4, 13), r = (...x) => rozpoznaj(x).map(m => `${m.t}${m.n}-${m.hi}${m.w ? 'w' + m.w : ''}${m.t === 'b' ? 'b' + m.b : ''}`);
assert.deepEqual(r(K(0, 5), K(1, 5)), ['g2-5']);
assert.ok(r(K(0, 3), K(0, 4), J).includes('c3-5')); // figura uzupełnia ciąg
assert.ok(r(K(0, 4), K(1, 4), K(0, 5), K(1, 5)).includes('x4-5w2')); // schody
assert.deepEqual(r(K(0, 4), K(1, 4), K(0, 5), K(2, 5)), []); // schody w różnych kolorach: nie
assert.deepEqual(r(J, Q), ['b2-0b1']); assert.deepEqual(r(J, Q, KR), ['b3-0b4']);
assert.ok(r(K(0, 3), K(1, 5), K(2, 7), K(3, 9)).includes('b4-0b0')); assert.ok(r(K(2, 3), K(2, 5), K(2, 7), K(2, 9)).includes('b4-0b5'));
const [g, b] = [rozpoznaj([K(0, 9), K(1, 9)])[0], rozpoznaj([J, Q])[0]]; assert.ok(bije(b, g) && !bije(g, b));
