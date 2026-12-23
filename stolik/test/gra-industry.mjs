import assert from 'node:assert/strict'; import G, { dobiera, koszt, ma, pien, punkty } from '../gry/industry.js'; import { K, S } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const [T, C, H, P] = [0, 1, 2, 3], nowa = (v = 'org', z = 1, start = 0) => { const m = nowyMecz(G, { v }, z); m.start = start; return G.rozdaj(m, los(z + 5)); }, miasto = (h, p, t, c) => [[H, h], [P, p], [T, t], [C, c]].flatMap(([k, n]) => Array.from({ length: n }, (_, i) => K(k, i + 2)));
// start: biuro i fabryka, po 3 karty; wyrównana: dwa biura, drugi z 4 kartami
for (const st of [0, 1]) { let s = nowa('org', 2, st); assert.deepEqual([0, 1].map(p => [ma(s, p, P), ma(s, p, C), s.m[p].length, s.rece[p].length]), [[1, 1, 2, 3], [1, 1, 2, 3]]); assert.equal(s.stos.length, 42); assert.equal(s.tura, st); s = nowa('szersza', 2, st); assert.deepEqual([0, 1].map(p => [ma(s, p, P), s.m[p].length, s.rece[p].length]), [0, 1].map(p => [2, 3, p === st ? 3 : 4])); }
// pieniądze: as 1, figura 10
assert.deepEqual([K(H, 14), K(H, 7), K(H, 10), K(H, 13)].map(pien), [1, 7, 10, 10]);
// przykład z zasad: 3 biura, 2 banki, 2 fabryki
{ const s = nowa(); s.m[0] = miasto(0, 3, 2, 2); s.rece[0] = [K(C, 13), K(H, 7), K(H, 9), K(T, 4)]; assert.equal(koszt(s, 0), 8); G.graj(s, K(T, 4)); assert.deepEqual([s.faza, s.dlug, koszt(s, 0)], ['plac', 8, 7]); assert.ok(!G.ruchy(s).includes('koniec')); G.graj(s, K(C, 13)); assert.deepEqual([s.faza, s.kasa], ['buduj', 2]); assert.deepEqual(G.ruchy(s), [K(H, 7), K(H, 9), 'koniec']); G.graj(s, K(H, 7)); assert.equal(s.dlug, 5); G.graj(s, K(H, 9)); assert.deepEqual(G.ruchy(s), ['koniec']); G.graj(s, 'koniec'); assert.deepEqual([s.rece[0].length, s.tura, s.kasa, s.ile], [3, 1, 0, 0]); }
// limit fabryk; nowa fabryka działa od razu; nie stać: tylko koniec
{ const s = nowa(); s.m[0] = miasto(0, 1, 0, 1); s.rece[0] = [K(C, 10), K(H, 13), K(H, 12), K(H, 3), K(T, 13)]; G.graj(s, K(C, 10)); G.graj(s, K(H, 13)); assert.ok(G.ruchy(s).includes(K(H, 3))); G.graj(s, K(H, 3)); G.graj(s, K(H, 12)); assert.deepEqual(G.ruchy(s), ['koniec']); s.ile = 0; s.rece[0] = [K(T, 6), K(T, 5)]; assert.deepEqual(G.ruchy(s), ['koniec']); }
// punkty: przykład 20 : 25; dom za 3 w wyrównanej
{ const s = nowa(); s.m = [miasto(4, 2, 3, 2), miasto(3, 3, 3, 3)]; assert.deepEqual(punkty(s), [[15, 5], [15, 10]]); assert.deepEqual(G.wynik(s).punkty, [20, 25]); s.v = 'szersza'; assert.deepEqual(G.wynik(s).punkty, [24, 28]); }
// dobieranie: tyle, ile biur, w wyrównanej do 4; ostatnia karta stosu kończy od razu
{ const s = nowa(); s.m[0] = miasto(0, 6, 0, 1); assert.equal(dobiera(s, 0), 6); s.v = 'szersza'; assert.equal(dobiera(s, 0), 4); s.stos.length = 3; assert.equal(dobiera(s, 0), 3); G.graj(s, 'koniec'); assert.ok(s.koniec); }
// całe partie: zawsze da się dopłacić, karty się zgadzają
for (const v of ['org', 'szersza']) for (let z = 1; z < 60; z++) { const s = nowa(v, z), l = los(z); while (!s.koniec) { const L = G.ruchy(s); assert.ok(L.length); G.graj(s, L[Math.floor(l() * L.length)]); } assert.equal(G.karty(s).length, 52); assert.equal(s.dlug, 0); assert.ok(s.m.every(m => m.some(k => S(k) === C))); }
console.log('industry: zasady OK');
