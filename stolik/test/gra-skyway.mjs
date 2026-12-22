import assert from 'node:assert/strict'; import G, { ciagi, drogi, poloz, rada } from '../gry/skyway.js'; import { K } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const T = 0, C = 1, H = 2, P = 3, nowa = z => G.rozdaj(nowyMecz(G, {}, z), los(z)), pole = o => Array.from({ length: 9 }, (_, i) => o[i] || []), rowno = (a, b) => assert.deepEqual(a.slice().sort((x, y) => x - y), b.slice().sort((x, y) => x - y));
// przykład z oryginału: wygrana siatka (pola: 0-2 góra, 3-5 środek, 6-8 dół), cztery drogi po 5
{ const g = pole({ 0: [K(P, 7)], 1: [K(H, 10), K(C, 5), K(C, 10)], 2: [K(C, 4), K(C, 9), K(T, 1)], 3: [K(H, 6), K(P, 5)], 4: [K(H, 5), K(H, 8)], 5: [K(C, 2), K(T, 3)], 6: [K(P, 4), K(T, 10)], 7: [K(H, 2), K(P, 3), K(T, 8)], 8: [K(P, 1), K(T, 5)] }); assert.deepEqual(drogi(g).map(d => d.map(k => k & 15)), [[1, 3, 5, 8, 10], [2, 4, 5, 9, 10], [2, 5, 6, 8, 10], [1, 3, 4, 5, 7]]); }
// droga: sąsiednie pola, nie po skosie, nie to samo pole, wolno wracać
assert.equal(ciagi(pole({ 0: [K(H, 1), K(H, 2)] }))[H], 1, 'to samo pole'); assert.equal(ciagi(pole({ 0: [K(H, 1)], 4: [K(H, 2)] }))[H], 1, 'po skosie'); assert.equal(ciagi(pole({ 2: [K(H, 1)], 3: [K(H, 2)] }))[H], 1, 'przez krawędź'); assert.equal(ciagi(pole({ 0: [K(H, 1), K(H, 4), K(H, 9)], 1: [K(H, 2), K(H, 7)] }))[H], 5, 'tam i z powrotem'); assert.deepEqual(ciagi(pole({ 0: [K(T, 9)], 1: [K(C, 10)] })), [1, 1, 0, 0]);
// najdłuższa, a nie pierwsza z brzegu; drogi() zgadza się z ciagi() i jest poprawna
for (let z = 1; z < 60; z++) { const s = nowa(z), l = los(z); while (!s.koniec) { const L = G.ruchy(s); G.graj(s, L[l() * L.length | 0]); const w = ciagi(s.g), D = drogi(s.g), gdzie = k => s.g.findIndex(x => x.includes(k)); D.forEach((d, c) => { assert.equal(d.length, w[c]); d.forEach((k, i) => { assert.equal(k >> 4, c); if (i) { const a = gdzie(d[i - 1]), b = gdzie(k); assert.ok(k > d[i - 1]); assert.equal(Math.abs(a % 3 - b % 3) + Math.abs((a / 3 | 0) - (b / 3 | 0)), 1); } }); }); rowno(G.karty(s), G.talia); assert.ok(s.g.every(x => x.length <= 3)); } }
// przykład z oryginału: 7♥ 6♣ na 4♥ 2♦ 3♣ daje 3♣ 7♥ 6♣
assert.deepEqual(poloz(pole({ 5: [K(H, 4), K(C, 2), K(T, 3)] }), [K(H, 7), K(T, 6)], 5)[5], [K(T, 3), K(H, 7), K(T, 6)]);
// rynek 2, 2, 1; odrzucone (niewybrane i wypchnięte) wracają; trzy przejścia; ostatni rynek dopełniony czwartym tasowaniem
{ const s = nowa(3); assert.deepEqual(s.m.map(x => x.length), [2, 2, 1]); assert.equal(s.talia.length, 35); s.g[4] = [s.talia.pop(), s.talia.pop(), s.talia.pop()]; const [a, b] = s.g[4], m = s.m.slice(); G.graj(s, { a: 0, i: 4 }); rowno(s.odl, [a, b, ...m[1], ...m[2]]); }
for (let z = 1; z < 40; z++) { const s = nowa(z), l = los(z + 5); let t = 0, r = 1; while (!s.koniec) { const ost = s.r > 3 || (s.r === 3 && !s.talia.length); G.graj(s, { a: l() * 3 | 0, i: l() * 9 | 0 }); t++; assert.equal(s.koniec, ost); assert.ok(s.r >= r && s.r <= 4); r = s.r; } assert.ok(t >= 14 && t <= 22, 'tur ' + t); }
// wynik: wygrana to suma dróg ponad 20, przegrana to brakujące karty
{ const s = nowa(1); s.koniec = true; s.g = pole({ 0: [K(H, 1), K(H, 4), K(H, 9)], 1: [K(H, 2), K(H, 7)] }); assert.equal(G.wynik(s).punkty[0], -15); }
// powtórka tych samych ruchów daje to samo; podpowiedź nie zna talii ani przyszłego tasowania
{ const a = nowa(9), b = nowa(9); while (!a.koniec) { const m = { a: a.talia.length % 3, i: a.odl.length % 9 }; G.graj(a, m); G.graj(b, m); } assert.deepEqual(a, b); }
{ const s = nowa(7), t = structuredClone(s); t.talia.reverse(); t.zi++; assert.deepEqual(rada(s, 10), rada(t, 10)); }
// cel 6: pusta siatka to 24 brakujące karty
{ const s = G.rozdaj(nowyMecz(G, { cel: 6 }, 1), los(1)); s.koniec = true; s.g = pole({}); assert.equal(G.wynik(s).punkty[0], -24); }
{ let w = 0; for (let z = 1; z <= 8; z++) { const s = nowa(z); while (!s.koniec) G.graj(s, rada(s, 8)); w += s.wygrana; } assert.ok(w >= 3, `wygrane ${w} z 8`); }
