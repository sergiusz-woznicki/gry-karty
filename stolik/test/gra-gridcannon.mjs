import assert from 'node:assert/strict'; import G, { sila, miejscaFigury, MIEJSCA, zycie } from '../gry/gridcannon.js'; import { K } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const [C, D, H, P] = [0, 1, 2, 3];
// J liczy obie, Q tylko barwę, K tylko kolor
assert.deepEqual([sila(K(P, 11), [K(H, 5), K(C, 6)]), sila(K(H, 12), [K(D, 5), K(C, 6)]), sila(K(C, 13), [K(C, 9), K(P, 9)])], [11, 5, 9]);
assert.equal(MIEJSCA.length, 12);
let s = G.rozdaj(nowyMecz(G, {}, 1), los(5)); assert.equal(G.karty(s).length, 54); assert.equal(s.siatka.length, 9);
// figura stoi przy najwyższej karcie swojego koloru
s.siatka = [[K(C, 2)], [K(H, 9)], [K(C, 3)], [K(D, 4)], [K(C, 8)], [K(D, 5)], [K(P, 6)], [K(C, 5)], [K(D, 2)]]; s.figury = Array(12).fill(null); assert.deepEqual(miejscaFigury(s, K(H, 13)), [1]);
// strzał: karta na dole kolumny 0 i figura nad nią: liczą się dwie bliższe figury
s.figury = Array(12).fill(null); s.figury[0] = { k: K(C, 11), pancerz: [], martwa: false }; s.siatka[0] = [K(C, 5)]; s.siatka[3] = [K(D, 6)]; s.karta = K(P, 6); s.talia = [K(P, 10)]; G.graj(s, { c: 6 }); assert.ok(s.figury[0].martwa);
// pancerz z progiem i zapasem
s = G.rozdaj(nowyMecz(G, {}, 1), los(5)); s.figury = Array(12).fill(null); s.figury[0] = { k: K(C, 11), pancerz: [], martwa: false }; s.karta = K(C, 9); s.zapas = [K(C, 1)]; G.graj(s, 'pancerz'); assert.equal(s.zapas.length, 0); assert.equal(zycie(s.figury[0]), 11);
