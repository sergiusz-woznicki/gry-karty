import assert from 'node:assert/strict'; import G, { wart, uklad, najlepszy } from '../gry/front.js'; import { K } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const [C, D, H, P] = [0, 1, 2, 3], u = (...t) => uklad(t);
assert.deepEqual([u(K(C, 5), K(C, 6), K(C, 7)), u(K(C, 5), K(D, 5), K(H, 5)), u(K(C, 2), K(C, 9), K(C, 13)), u(K(C, 14), K(D, 2), K(H, 3)), u(K(C, 12), K(D, 13), K(H, 14)), u(K(C, 4), K(D, 4), K(H, 9)), u(K(C, 4), K(D, 6), K(H, 9))], ['poker', 'trójka', 'kolor', 'strit', 'strit', 'para', 'nic']);
assert.ok(wart([K(C, 12), K(D, 13), K(H, 14)]) > wart([K(C, 14), K(D, 2), K(H, 3)])); assert.ok(wart([K(C, 9), K(D, 9), K(H, 2)]) > wart([K(C, 8), K(D, 8), K(H, 14)]));
assert.equal(najlepszy([K(C, 5), K(C, 6)], [K(C, 7), K(D, 9)]), wart([K(C, 5), K(C, 6), K(C, 7)]));
// flaga z dowodem: trójka asów, a przeciwnik ma 2♣ 3♦ i w puli nic na trójkę ani pokera
const nowe = tryb => G.rozdaj(nowyMecz(G, { tryb, cel: 'zwykly' }, 1), los(2));
let s = nowe('2'); s.str[0][0] = [K(C, 14), K(D, 14)]; s.str[1][0] = [K(C, 2), K(D, 3)]; s.rece[0] = [K(H, 14), ...s.rece[0].slice(1)]; s.tura = 0; s.rece[1] = s.rece[1].filter(k => k !== K(P, 14)); s.talia = s.talia.filter(k => k !== K(P, 14) && k !== K(C, 4) && k !== K(D, 4)); G.graj(s, { k: K(H, 14), f: 0 }); assert.equal(s.flaga[0], 0);
// remis układów: wygrywa ten, kto pierwszy dołożył trzecią
s = nowe('2'); s.str[1][1] = [K(C, 9), K(D, 9), K(H, 2)]; s.trzecia[1] = 1; s.str[0][1] = [K(P, 9), K(H, 9)]; s.rece[0][0] = K(C, 2); s.tura = 0; G.graj(s, { k: K(C, 2), f: 1 }); assert.equal(s.flaga[1], 1);
// talia: kładzie przy pierwszej fladze z tym samym kolorem albo rangą
s = nowe('solo'); s.str[1][3] = [K(H, 5)]; s.talia.push(K(H, 9)); s.tura = 1; G.graj(s, 'talia'); assert.deepEqual(s.str[1][3], [K(H, 5), K(H, 9)]);
