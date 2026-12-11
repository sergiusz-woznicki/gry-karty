import assert from 'node:assert/strict'; import G from '../gry/capture.js'; import { K } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const [C, D, H, P] = [0, 1, 2, 3], J = K(4, 1), stan = (reka, rzad) => Object.assign(G.rozdaj(nowyMecz(G, {}, 1), los(1)), { reka, rzad, faza: 'walka' });
const zap = (s, c) => G.ruchy(s).filter(x => x.t === 'z' && x.c === c).map(x => x.p.slice().sort((a, b) => a - b));
let s = stan([K(P, 4), K(P, 3), K(P, 2), K(H, 4)], [K(P, 7)]); assert.deepEqual(zap(s, K(P, 7)), [[K(P, 3), K(P, 4)]]); // tylko zapłata bez zbędnych kart, tylko kolor celu
s = stan([J, K(P, 4), K(H, 13)], [K(P, 8), K(H, 14)]); assert.deepEqual(zap(s, K(P, 8)), [[K(P, 4), J]]); // joker udaje 4♠
assert.deepEqual(zap(s, K(H, 14)), [[K(H, 13), J]]); // joker udaje K♥: 26 ≥ 14, sam K za mało
s = stan([K(C, 2), K(D, 13)], [K(P, 9), K(C, 5)]); const l = G.ruchy(s).find(x => x.t === 'l' && x.k === K(D, 13)); G.graj(s, l); assert.ok(s.koniec && !s.wygrana); // złapana figura = przegrana
s = stan([K(C, 2), K(D, 3)], [K(P, 9), K(C, 5), K(H, 6)]); s.wrog = [K(D, 7)]; G.graj(s, G.ruchy(s).find(x => x.t === 'l' && x.k === K(C, 2))); assert.deepEqual(s.rzad, [K(C, 5), K(H, 6), K(D, 7)]); // przesunięcie ku pozycji 1, nowa na końcu
assert.ok(!G.ruchy(stan([K(D, 13), K(D, 2)], [K(P, 9)])).some(x => x.t === 'p')); // pod spód bez figur
console.log('gra-capture: zasady OK');
