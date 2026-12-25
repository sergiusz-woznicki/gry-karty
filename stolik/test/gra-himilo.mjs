import assert from 'node:assert/strict'; import G, { REGULY, bierzeM, brakuje, pewne, poziom } from '../gry/himilo.js'; import { K } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { mysl } from '../wspolne/bot.js'; import { nowyMecz } from '../wspolne/stol.js';
const [C, D, H, P] = [0, 1, 2, 3], nowe = (osob, trud = 'n', z = 1) => G.rozdaj(nowyMecz(G, { osob, trud, dl: '5' }, z), los(z));
// ile lew i kart
for (const [o, lew, kart] of [['5', 8, 8], ['4', 10, 10], ['3', 12, 12]]) { const s = nowe(o); assert.equal(s.W.length, lew); assert.ok(s.rece.every(r => r.length === kart)); } assert.equal(REGULY(4).filter(w => w[0] < 0).length, 2); assert.ok(!G.talia({ n: 3 }).some(k => (k & 15) === 1));
// kto bierze (przykład z zasad: lewa ♥, najniższa) i kolejność: kolor lewy nad innymi, w innych sama wartość, z równych wyższa wcześniejsza
assert.equal(bierzeM([K(H, 5), K(H, 2), K(H, 9)], [H, 'L']), 1); assert.equal(bierzeM([K(H, 5), K(H, 2), K(H, 9)], [H, 'M']), 0); assert.equal(bierzeM([K(H, 5), K(H, 2), K(H, 9)], [H, 'H']), 2);
assert.equal(bierzeM([K(H, 2), K(C, 10), K(D, 3)], [H, 'H']), 0); assert.equal(bierzeM([K(H, 2), K(C, 10), K(D, 3)], [H, 'L']), 2); assert.equal(bierzeM([K(H, 2), K(C, 10), K(D, 3)], [H, 'M']), 1);
assert.equal(bierzeM([K(C, 7), K(D, 7), K(P, 3)], [-1, 'H']), 0); assert.equal(bierzeM([K(C, 7), K(D, 7), K(P, 9)], [-1, 'L']), 1);
// wynik: jedno maksimum, jedno minimum, środek dowolnie
assert.equal(brakuje([5, 4, 3], 0, 2), 0); assert.equal(brakuje([4, 4, 3], 0, 2), 1); assert.equal(brakuje([0, 0, 0, 0, 0], 0, 1), 5); assert.equal(brakuje([3, 1, 1, 1, 1], 0, 1), 3); assert.equal(brakuje([2, 0, 1, 1, 3], 0, 1), 2);
for (let i = 0, l = los(3); i < 3000; i++) { // porównanie z pełnym przeglądem dalszych lew
  const n = 3 + Math.floor(l() * 3), x = Array.from({ length: n }, () => Math.floor(l() * 4)), hi = Math.floor(l() * n), lo = (hi + 1 + Math.floor(l() * (n - 1))) % n, r = Math.floor(l() * 4), ok = a => a.every((v, p) => (p === hi || v < a[hi]) && (p === lo || v > a[lo])); let da = false, zaw = true;
  const f = (a, z) => { if (!z) { if (ok(a)) da = true; else zaw = false; return; } for (let p = 0; p < n; p++) { a[p]++; f(a, z - 1); a[p]--; } }; f(x, r); assert.equal(brakuje(x, hi, lo) <= r, da, `${x} ${hi} ${lo} ${r}`); assert.equal(pewne(x, hi, lo, r), zaw, `${x} ${hi} ${lo} ${r}`); }
// obowiązek koloru reguły, nie karty wyjścia; bez koloru wolno wszystko
{ const s = nowe('5', 'l'); s.rece[s.tura] = [K(H, 3), K(H, 8), K(C, 2)]; s.W[0] = [H, 'L']; assert.deepEqual(G.ruchy(s), [K(H, 3), K(H, 8)]); s.W[0] = [D, 'H']; assert.equal(G.ruchy(s).length, 3); const q = nowe('4', 'l'); q.W[0] = [-1, 'H']; assert.equal(G.ruchy(q).length, 10); }
// podawanie: zaczyna najwyższy, po trzy karty w lewo, każdy po obejrzeniu dostanych; na koniec wszyscy mają tyle samo
{ const s = nowe('5'); G.graj(s, 'h3'); assert.ok(!G.ruchy(s).includes('l3')); G.graj(s, 'l0'); assert.equal(s.faza, 'podaj'); assert.equal(s.tura, 3); const t = s.rece[3].slice(0, 3); for (const k of t) G.graj(s, k); assert.equal(s.tura, 4); assert.ok(t.every(k => s.rece[4].includes(k) && G.ruchy(s).includes(k))); while (s.faza === 'podaj') G.graj(s, G.ruchy(s)[0]); assert.ok(s.rece.every(r => r.length === 8)); assert.equal(s.tura, s.wychodzi); }
{ const s = nowe('5', 'b'); G.graj(s, 'h1'); G.graj(s, 'l2'); assert.equal(s.faza, 'gra'); const q = nowe('5', 'l'); assert.ok(q.faza === 'gra' && q.hi !== q.lo && q.mowi === null); }
// kto podał karty, wie o nich, póki sąsiad nie podał dalej
{ const s = nowe('5'); G.graj(s, 'h1'); G.graj(s, 'l3'); while (s.tura !== 0) G.graj(s, G.ruchy(s)[0]); const t = s.rece[0].slice(0, 3); for (const k of t) G.graj(s, k); assert.equal(s.faza, 'gra'); for (let z = 0; z < 20; z++) assert.ok(t.every(k => G.losuj(s, 0, los(z)).rece[1].includes(k))); } // sąsiad (najwięcej) podawał pierwszy: karty ma na pewno
// solo: dziadkowie po 6 stosów z dwóch kart albo 4 z trzech, zagrana odkrywa następną
for (const [o, x, y] of [['s6', 6, 2], ['s4', 4, 3]]) { const s = nowe(o); assert.ok(s.st[1].length === x && s.st[2].every(a => a.length === y) && s.rece[1].length === x); G.graj(s, 'h1'); G.graj(s, 'l0'); assert.equal(s.faza, 'gra'); while (s.tura !== 1 || s.lewa.length) { if (s.koniec) break; G.graj(s, G.ruchy(s)[0]); } if (!s.koniec) { const k = G.ruchy(s)[0], a = s.st[1].find(b => b.at(-1) === k), pod = a.at(-2); G.graj(s, k); if (pod !== undefined) assert.ok(s.rece[1].includes(pod)); } }
// zapowiedzi: dwie dziesiątki i asy to więcej niż same średnie
{ const W = REGULY(5); assert.ok(poziom([K(C, 1), K(C, 10), K(D, 1), K(D, 10), K(H, 1), K(H, 10), K(P, 5), K(P, 6)], W, 5) > poziom([K(C, 5), K(C, 6), K(D, 5), K(D, 6), K(H, 5), K(H, 6), K(P, 5), K(P, 6)], W, 5)); }
// mecz do trzech
{ const m = nowyMecz(G, { osob: '5', trud: 'n', dl: '5' }, 1); G.zamknij(m, { ok: true }); G.zamknij(m, { ok: false }); G.zamknij(m, { ok: true }); assert.equal(G.koniecMeczu(m), null); G.zamknij(m, { ok: true }); assert.equal(G.koniecMeczu(m).wygrana, true); }
assert.ok(mysl(nowe('5') && G, nowe('5'), { prob: 60, los: los(2) }).r);
