import assert from 'node:assert/strict'; import G, { OBOK, PRZY, czyja, punkty, sumy, zwyciezca } from '../gry/paparazzi.js'; import { K, R } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const [T, C, H, P] = [0, 1, 2, 3], nowa = (n = 2, z = 1) => { const m = nowyMecz(G, { osob: n }, z); m.start = 0; return G.rozdaj(m, los(z + 5)); };
// siatka: 31 miejsc, 17 między dwiema gwiazdami, każda gwiazda ma cztery
assert.equal(PRZY.length, 31); assert.equal(PRZY.filter(t => t.length === 2).length, 17); assert.ok(PRZY.every(t => t.length > 0)); assert.ok(OBOK.every(t => t.length === 4)); assert.deepEqual([PRZY[1], PRZY[5], PRZY[19], PRZY[27]], [[0, 1], [4], [0, 4], [8]]);
// karty na osobę: A-10, 2-10, 3-10
for (const [n, ile] of [[2, 10], [3, 9], [4, 8]]) { const s = nowa(n); assert.ok(s.rece.every((r, p) => r.length === 3 && r.length + s.talie[p].length === ile)); assert.equal(Math.min(...[...s.rece[0], ...s.talie[0]].map(R)), 11 - ile); assert.equal(G.ruchy(s).length, 93); }
// przykład z zasad: 9 między K♥ i D♠, przeciwnik 7 i 10
{ const s = nowa(); s.fig = [K(H, 13), K(P, 12), K(T, 11), K(C, 11), K(H, 12), K(H, 11), K(P, 13), K(P, 11), K(T, 12), K(T, 13), K(C, 12), K(C, 13)]; s.pl[1] = { k: K(P, 9), p: 0 }; s.pl[0] = { k: K(H, 7), p: 1 }; s.pl[2] = { k: K(H, 10), p: 1 }; assert.deepEqual([sumy(s, 0), sumy(s, 1), sumy(s, 2)], [[9, 7], [9, 10], [0, 10]]); assert.deepEqual(punkty(s), [5, 4 + 3]);
  // dwie i trzy gwiazdy koloru: +2, +3 (razem, nie dodatkowo); remis sum: nikt
  s.pl[6 - 0] = { k: K(P, 8), p: 0 }; assert.deepEqual(punkty(s), [5 + 4 + 3 + 3, 7]); s.pl[7] = { k: K(H, 8), p: 1 }; assert.deepEqual(sumy(s, 5), [8, 8]); assert.equal(czyja([8, 8]), -1); assert.equal(czyja([0, 0]), -1); assert.deepEqual(punkty(s), [5 + 4 + 2, 7 + 5 + 2]); }
// remis punktów: we dwoje zaczynający, we troje nikt
assert.equal(zwyciezca({ n: 2, start: 1 }, [20, 20]), 1); assert.equal(zwyciezca({ n: 3, start: 1 }, [20, 20, 3]), -1); assert.equal(zwyciezca({ n: 2, start: 1 }, [21, 20]), 0);
// do końca: we dwoje i troje leżą wszystkie karty, we czworo jedna zostaje
for (const [n, zost] of [[2, 0], [3, 0], [4, 1]]) { const s = nowa(n, 3), l = los(2); while (!s.koniec) G.graj(s, G.szybki(s, G.ruchy(s), l)); assert.equal(s.rece.flat().length, zost); }
console.log('paparazzi: zasady OK');
