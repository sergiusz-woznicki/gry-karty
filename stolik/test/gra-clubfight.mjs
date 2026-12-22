import assert from 'node:assert/strict'; import G, { blokady, zabrania, rada } from '../gry/clubfight.js'; import { K } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const k = K.bind(null, 1), h = K.bind(null, 2), p = K.bind(null, 3), J = K(4, 1), nowa = (z, jokery = '1') => G.rozdaj(nowyMecz(G, { jokery }, z), los(z)), m = (...i) => i.reduce((a, x) => a | 1 << x, 0), co = (g, v, ...i) => zabrania(g, v).get(m(...i));
assert.equal(G.karty(nowa(1)).length, 53); assert.equal(G.karty(nowa(1, '2')).length, 54); assert.equal(nowa(1).reka.length, 4); assert.equal(nowa(1).talia.length, 31);
// siatka bez blokad: 5♦ 2♥ ★ / 3♠ 5♠ 9♥ / 6♦ W♠ puste
{ const g = [k(5), h(2), J, p(3), p(5), h(9), k(6), p(11), 0]; assert.deepEqual(blokady(g), [false, false, false, true, false]); // trzy piki
  g[7] = 0; assert.ok(!blokady(g).some(x => x)); assert.equal(co(g, 5, 0, 4), 'rowne'); assert.equal(co(g, 5, 0, 1, 2), 'rzad'); assert.equal(co(g, 5, 0, 3, 6), 'rzad'); assert.equal(co(g, 5, 1, 4), 'rzad', 'kolumna z pustym polem'); assert.equal(co(g, 5, 1, 3), 'nizsze'); assert.equal(co(g, 5, 6), 'ciag'); assert.equal(co(g, 4, 0, 3), 'ciag'); assert.equal(co(g, 4, 0, 1, 3, 6), 'ciag'); assert.equal(co(g, 4, 0, 4, 3), undefined, 'z każdej wartości jedna'); assert.equal(co(g, 4, 0, 6), 'ciag'); assert.equal(co(g, 4, 1, 3), 'nizsze'); assert.equal(co(g, 4, 1), 'jedna', 'dziura w ciągu');
  assert.equal(co(g, 10, 0, 4), 'suma'); assert.equal(co(g, 10, 0, 1, 3), 'suma'); assert.equal(co(g, 10, 2), 'jedna', 'joker tylko sam'); assert.equal(co(g, 8, 5), 'wyzsze'); assert.equal(co(g, 7, 5), 'wyzsze'); assert.equal(co(g, 7, 0, 1, 3, 4, 6), 'nizsze'); assert.equal(co(g, 8, 0, 1, 3, 4, 6), undefined, 'ósemka nie zbiera niższych'); assert.equal(co(g, 6, 5), 'jedna', 'szóstka nie zbiera wyższych'); }
// blokady: ♦ rząd, ♥ ciąg, ♠ niższe i wyższe; król z asem się nie łączy
{ const g = [k(5), k(2), k(9), 0, 0, 0, 0, 0, 0]; assert.equal(co(g, 5, 0, 1, 2), undefined); g[2] = h(9); assert.equal(co(g, 5, 0, 1, 2), 'rzad'); }
{ const g = [h(5), h(6), h(9), 0, 0, 0, 0, 0, 0]; assert.equal(co(g, 4, 0, 1), undefined); g[2] = k(9); assert.equal(co(g, 4, 0, 1), 'ciag'); }
{ const g = [p(3), p(4), p(9), 0, 0, 0, 0, 0, 0]; assert.equal(co(g, 6, 0, 1), undefined); g[2] = k(9); assert.equal(co(g, 6, 0, 1), 'nizsze'); }
{ const g = [k(1), h(12), p(2), 0, 0, 0, 0, 0, 0]; assert.equal(co(g, 13, 0, 1), 'suma'); assert.equal(co(g, 13, 0, 1, 2), undefined); }
// uzupełnianie, wygrana, przegrana
{ const s = nowa(3), r = G.ruchy(s).find(x => x.m === 1), w = s.talia.at(-1); G.graj(s, r); assert.equal(s.g[0], w); assert.equal(s.reka.length, 4); assert.equal(s.talia.length, 30); }
{ const s = nowa(3); s.talia = []; s.g = [k(5), h(5), 0, 0, 0, 0, 0, 0, 0]; s.reka = [K(0, 5)]; s.trefle = []; const t = structuredClone(s); G.graj(s, { k: K(0, 5), m: 3 }); assert.ok(s.koniec && s.wygrana); G.graj(t, { k: K(0, 5), m: 1 }); assert.ok(t.koniec && !t.wygrana); assert.equal(G.wynik(t).punkty[0], -1); }
// podpowiedź nie zależy od kolejności zakrytych kart, bo gracz jej nie zna; zwykle wygrywa
{ const s = nowa(5), t = structuredClone(s); t.talia.reverse(); t.trefle.reverse(); assert.deepEqual(rada(s, 10), rada(t, 10)); }
{ let w = 0; for (let z = 1; z <= 12; z++) { const s = nowa(z); while (!s.koniec) G.graj(s, rada(s, 20)); w += s.wygrana; } assert.ok(w >= 6, `wygrane ${w} z 12`); }
