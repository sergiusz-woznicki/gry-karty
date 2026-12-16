import assert from 'node:assert/strict'; import G, { wartosc, zPremia } from '../gry/lampart.js'; import { K, DRUGA } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const [C, D, H, P] = [0, 1, 2, 3], nowe = (wersja = 'nowa') => { const s = G.rozdaj(nowyMecz(G, { wersja, partia: '4' }, 1), los(2)); s.tura = 0; return s; }, kw = t => t.map(k => k === null ? [] : [{ k, z: false }]);
let s = nowe(); assert.deepEqual([s.rece[0].length + s.rece[1].length, s.talia.length], [17, 87]);
// wartość: cały czerwony kwadrat, dół karo, przekątna karo (przykład z Pijanowskiego, ryc. 147: 10 pkt, premia 5, minus 1 = 14 w wersji pierwotnej)
const X = kw([K(D, 14), K(H, 2), K(D, 3), K(H, 4), K(D, 5), K(H, 6), K(D, 7), K(D, 8), K(D, 9)]); assert.deepEqual([wartosc(X, 2), wartosc(X, 3)], [5 + 3 * 2, 5 + 3 * 3]);
const v10 = kw([K(D, 14), K(H, 2), K(H, 3), K(H, 4), K(D, 5), K(D, 6), K(D, 7), K(D, 8), K(D, 9)]); assert.equal(wartosc(v10, 2), 10); assert.equal(zPremia(10, 5) - 1, 14);
assert.deepEqual([7, 8, 9, 24].map(x => zPremia(x, 7)), [7, 9, 11, 41]); // tabela Abbotta
// gdzie wolno kłaść
const pola = (k, q) => { s.rece[0] = [k]; return G.ruchy(s).filter(x => x.q === q).map(x => x.i); };
s.kw = [kw([null, null, null, null, K(P, 5), null, null, null, null]), kw([K(C, 14), null, null, null, null, null, null, null, null])]; s.kw[1][1] = [{ k: K(H, 2), z: false }, { k: K(C, 11), z: true }];
assert.deepEqual([pola(K(H, 5), 0), pola(K(H, 5), 1)], [[], [4]]); assert.deepEqual([pola(K(H, 14), 0), pola(K(H, 14), 1)], [[0], []]); assert.deepEqual(pola(K(C, 2), 1), [1]); // na zakrytego waleta wolno
assert.deepEqual([pola(K(H, 10), 0).length, pola(K(H, 10), 1).length], [8, 0]); assert.deepEqual([pola(K(H, 13), 0).length, pola(K(H, 13), 1).length], [9, 0]);
assert.deepEqual([pola(K(H, 11), 0), pola(K(H, 11), 1)], [[4], [0]]); assert.deepEqual([pola(K(H, 12), 0), pola(K(H, 12), 1)], [[4], []]);
// walet zakrywa: linia znika; kończenie tylko na początku tury i od progu, kończący traci 1
s = nowe(); s.kw[0] = X; assert.equal(G.ruchy(s)[0], 'koniec'); s.kw[1] = kw(Array(9).fill(null)); G.graj(s, 'koniec'); assert.deepEqual(G.wynik(s).punkty, [14 + 7 - 1, 0]);
s = nowe(); s.kw[1] = kw([K(C, 14), K(C, 2), K(C, 3), null, null, null, null, null, null]); s.rece[0] = [K(D, 11) + DRUGA]; assert.equal(wartosc(s.kw[1], 3), 3); assert.ok(!G.ruchy(s).includes('koniec')); G.graj(s, { k: K(D, 11) + DRUGA, q: 1, i: 1 }); assert.equal(wartosc(s.kw[1], 3), 0);
s = nowe('stara'); s.kw[0] = kw([K(C, 14), K(C, 2), K(C, 3), K(P, 4), K(C, 5), K(P, 6), null, null, null]); assert.equal(wartosc(s.kw[0], 2), 3); assert.ok(!G.ruchy(s).includes('koniec'));
// pusta talia: gra się do ostatniej karty, nikt nie płaci za koniec
s = nowe(); s.zrz.push(...s.talia); s.talia = []; while (!s.koniec) { const L = G.ruchy(s); G.graj(s, L.find(x => x.o)); } assert.equal(s.konczy, null); assert.deepEqual(G.wynik(s).punkty, [0, 0]);
// obie takie same karty da się zagrać; bot rozważa jedną
s = nowe(); s.rece[0] = [K(C, 3), K(C, 3) + DRUGA]; { const L = G.ruchy(s); assert.equal(new Set(L.map(x => x.k)).size, 2); assert.equal(new Set(G.kandydaci(s, L).map(x => x.k)).size, 1); }
