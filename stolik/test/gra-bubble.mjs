// Bubble Gum: kto bierze lewę, karta rywala do balonu, karta zwycięzcy na rękę przegranego, trzask od 15, koniec rozdania i meczu, wiedza o ręce rywala
import assert from 'node:assert/strict'; import G, { suma } from '../gry/bubble.js'; import { K, S } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const nowe = z => { const m = nowyMecz(G, { do: '2' }, 1); m.start = 0; return G.rozdaj(m, los(z)); };
const uloz = (a, b, atu, x = {}) => Object.assign(nowe(1), { rece: [a, b], atu, tura: 0 }, x);
{ const s = nowe(3); assert.deepEqual([s.rece[0].length, s.rece[1].length, s.stos.length, s.tura], [10, 10, 3, 0]); assert.equal(s.atu, S(s.odk)); }
// w kolorze bierze wyższa; przegrany dostaje kartę zwycięzcy i odrzuca dowolną
{ const s = uloz([K(1, 3), K(2, 2)], [K(1, 5), K(3, 1)], 0); G.graj(s, K(1, 3)); assert.deepEqual(G.ruchy(s), [K(1, 5)]); G.graj(s, K(1, 5)); assert.deepEqual(s.balon, [[], [K(1, 3)]]); assert.equal(s.faza, 'odrzut'); assert.equal(s.tura, 0); assert.deepEqual(G.ruchy(s), [K(2, 2), K(1, 5)]); G.graj(s, K(2, 2)); assert.deepEqual(s.rece[0], [K(1, 5)]); assert.equal(s.tura, 1); }
// atu bije, inny kolor nie
{ const s = uloz([K(1, 6), K(2, 2)], [K(0, 1), K(3, 6)], 0); G.graj(s, K(1, 6)); assert.equal(G.ruchy(s).length, 2); const t = structuredClone(s); G.graj(s, K(0, 1)); assert.equal(s.ost.bierze, 1); assert.deepEqual(s.balon[1], [K(1, 6)]); G.graj(t, K(3, 6)); assert.equal(t.ost.bierze, 0); assert.deepEqual(t.balon[0], [K(3, 6)]); assert.ok(t.rece[1].includes(K(1, 6))); assert.ok(!t.moze[1].some(k => S(k) === 1 && k !== K(1, 6))); }
// 14 jeszcze mieści się w balonie, 15 już nie
for (const [k, n] of [[4, 14], [5, 0]]) { const s = uloz([K(1, 6), K(2, 2)], [K(1, k), K(3, 6)], 0, { balon: [[K(2, 6), K(3, 4)], []] }); G.graj(s, K(1, 6)); G.graj(s, K(1, k)); assert.equal(suma(s.balon[0]), n); assert.equal(s.co.pekl, n === 0); }
// ostatnia lewa: odrzut sam, przy równych sumach więcej kart, pełny remis liczy się obu
{ const s = uloz([K(1, 2)], [K(1, 1)], 0, { nrLewy: 9, balon: [[K(2, 5)], [K(3, 6)]] }); G.graj(s, K(1, 2)); G.graj(s, K(1, 1)); assert.ok(s.koniec); assert.deepEqual(G.wynik(s).punkty, [1, 0]); s.balon = [[K(1, 3)], [K(2, 3)]]; assert.deepEqual(G.wynik(s).punkty, [1, 1]); }
{ const m = (a, b, d = '2') => G.koniecMeczu({ punkty: [a, b], o: { do: d }, nr: 3 }); assert.equal(m(1, 1), null); assert.equal(m(2, 2), null); assert.equal(m(2, 1).wygrana, true); assert.equal(m(2, 3).wygrana, false); assert.equal(m(3, 1, '4'), null); }
// losowanie: zgadza się z tym, co widać, i nie zależy od ukrytych kart
for (let z = 1; z < 60; z++) { const l = los(z), s = nowe(z); while (!s.koniec) { const ja = s.tura, d = G.losuj(s, ja, l); assert.deepEqual(d.rece[ja], s.rece[ja]); assert.deepEqual([...G.karty(d)].sort(), [...G.karty(s)].sort()); assert.ok(d.rece[1 - ja].every(k => s.moze[1 - ja].includes(k)) && s.rece[1 - ja].every(k => s.moze[1 - ja].includes(k))); assert.ok(d.stos.every(k => !s.zeszlo.includes(k))); const L = G.ruchy(s); G.graj(s, L[Math.floor(l() * L.length)]); } assert.equal(s.nrLewy, 10); assert.equal(s.lewy[0] + s.lewy[1], 10); }
console.log('bubble: zasady OK');
