import assert from 'node:assert/strict'; import G, { bije, punkty, rozpoznaj, uklady, zagran } from '../gry/less3.js'; import { K } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz, zamknij } from '../wspolne/stol.js';
const [T, C, H, P] = [0, 1, 2, 3], c = (k, ...r) => r.map(x => K(k, x)), m = (...k) => rozpoznaj(k), typ = (...k) => { const x = m(...k); return x && x.t + x.n; };
// układy: ciąg w kolorze od dwóch kart, as niski, grupa 2-4
assert.deepEqual([typ(K(T, 7)), typ(K(T, 7), K(H, 7)), typ(...c(P, 1, 2, 3)), typ(...c(C, 6, 5)), typ(K(T, 5), K(H, 6)), typ(...c(P, 5, 7)), typ(...c(P, 10, 1)), typ(K(T, 4), K(C, 4), K(H, 4), K(P, 4))], ['s1', 'g2', 'c3', 'c2', null, null, null, 'g4']);
// przebijanie: ten sam rodzaj i długość, wyżej, kolor bez znaczenia; przykład z zasad
{ const a = m(...c(T, 3, 4, 5)), b = m(...c(H, 4, 5, 6)), d = m(...c(P, 8, 9, 10)); assert.ok(bije(b, a) && bije(d, b) && !bije(a, a) && !bije(a, b) && !bije(m(...c(P, 7, 8, 9, 10)), a) && !bije(m(K(T, 9), K(H, 9)), m(...c(C, 2, 3)))); }
assert.equal(zagran([...c(P, 1, 2, 3), K(T, 9), K(H, 9)]), 2);
// lista z ręki = wszystkie zestawy kart, które są układem i biją
{ const l = los(3), t = G.talia(); for (let i = 0; i < 12; i++) { const h = []; while (h.length < 9) { const k = t[Math.floor(l() * 40)]; if (!h.includes(k)) h.push(k); } const top = i % 3 ? uklady(h)[i % 7] : null, w = []; for (let b = 1; b < 512; b++) { const x = rozpoznaj(h.filter((_, j) => b >> j & 1)); if (x && bije(x, top)) w.push(x.k.join()); } assert.deepEqual(uklady(h, top).map(x => x.k.slice().sort((a, b) => (a & 15) - (b & 15) || a - b).join()).sort(), w.sort()); } }
const mecz = () => { const x = nowyMecz(G, {}, 1); x.start = 0; return x; }, ustaw = (a, b) => { const s = G.rozdaj(mecz(), los(2)); s.rece = [a, b]; return s; }, rzuc = (s, ...k) => { const r = G.zaznacz(s, k); assert.ok(r); G.graj(s, r); };
{ const s = G.rozdaj(mecz(), los(2)); assert.deepEqual([s.rece[0].length, s.rece[1].length, s.bok.length, s.miotly], [15, 15, 10, [2, 2]]); assert.ok(G.ruchy(s).every(r => typeof r !== 'string'), 'wychodzący musi zagrać'); }
// pas: wychodzi ten, kto nie spasował; miotła: wychodzi ten, kto zmiótł, jedna na rozdanie dla obu
{ let s = ustaw(c(P, 1, 4, 6, 8, 10), c(H, 2, 4, 6, 8, 10)); rzuc(s, K(P, 4)); assert.equal(G.zaznacz(s, [K(H, 4)]), null); G.graj(s, 'pas'); assert.deepEqual([s.tura, s.top, s.zagr], [0, null, [K(P, 4)]]);
  rzuc(s, K(P, 6)); assert.ok(G.ruchy(s).includes('miotla')); G.graj(s, 'miotla'); assert.deepEqual([s.tura, s.top, s.miotly, s.uzyta], [1, null, [2, 1], 1]); assert.ok(!G.ruchy(s).includes('pas')); rzuc(s, K(H, 2)); assert.ok(G.ruchy(s).includes('pas') && !G.ruchy(s).includes('miotla')); }
// pukanie tylko z 1-2 kartami, od razu po zagraniu; przykład 2 do 5 = 3; równo 0; więcej: punkty dla przeciwnika
{ let s = ustaw(c(P, 1, 3, 5, 7), c(H, 2, 4, 6, 8, 10)); rzuc(s, K(P, 1)); assert.deepEqual([s.faza, s.tura], ['gra', 1]); s = ustaw(c(P, 1, 3, 5), c(H, 2, 4, 6, 8, 10)); rzuc(s, K(P, 1)); assert.deepEqual(G.ruchy(s), ['pukam', 'dalej']); const d = structuredClone(s); G.graj(s, 'pukam'); assert.ok(s.koniec); assert.deepEqual(punkty(s), [3, 0]); G.graj(d, 'dalej'); assert.deepEqual([d.tura, d.faza, d.koniec], [1, 'gra', false]);
  for (const [b, w] of [[c(H, 2, 4), [0, 0]], [c(H, 2), [0, 1]]]) { s = ustaw(c(P, 1, 3, 5), b); rzuc(s, K(P, 1)); G.graj(s, 'pukam'); assert.deepEqual(punkty(s), w); } }
// zejście: karty przeciwnika i 5
{ const s = ustaw(c(P, 5, 6), c(H, 2, 4, 6, 8, 10)); rzuc(s, ...c(P, 5, 6)); assert.ok(s.koniec); assert.deepEqual(punkty(s), [10, 0]); }
// partia: miotły przechodzą dalej, zaczyna gorszy, przy remisie na zmianę, sześć rozdań
{ const x = mecz(), s = ustaw(c(P, 5), c(H, 2, 4)); s.miotly = [1, 2]; rzuc(s, K(P, 5)); zamknij(G, x, s); assert.deepEqual([x.miotly, x.punkty, x.nr], [[1, 2], [7, 0], 1]); const n = G.rozdaj(x, los(4)); assert.deepEqual([n.tura, n.miotly, n.uzyta, n.zost], [1, [1, 2], -1, 4]); assert.equal(G.rozdaj({ ...x, punkty: [7, 7], zacz: 1 }, los(4)).tura, 0); assert.equal(G.koniecMeczu({ ...x, nr: 5 }), null); assert.equal(G.koniecMeczu({ ...x, nr: 6 }).wygrana, true); assert.equal(G.koniecMeczu({ ...x, nr: 6, punkty: [3, 3] }).wygrana, null); }
console.log('less3: zasady OK');
