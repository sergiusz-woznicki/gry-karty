import assert from 'node:assert/strict'; import G, { bije, dostepne, wolno } from '../gry/vidrasso.js'; import { K, R } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const [T, C, H, P] = [0, 1, 2, 3], nowa = (z = 1, punkty = [0, 0]) => { const m = nowyMecz(G, { ile: '4' }, z); m.start = 0; m.punkty = punkty; return G.rozdaj(m, los(z)); };
// kto bierze: atu kier i 5; w kolorze niższa, wartość atutowa bije wszystko, z dwóch druga
{ const s = { atuK: H, atuR: 5 }, b = (x, y) => bije(s, x, y); assert.deepEqual([b(K(P, 4), K(P, 1)), b(K(P, 4), K(P, 9)), b(K(P, 1), K(T, 1)), b(K(P, 1), K(H, 9)), b(K(H, 3), K(H, 2)), b(K(H, 1), K(T, 5)), b(K(P, 5), K(H, 1)), b(K(P, 5), K(T, 5)), b(K(H, 5), K(H, 1))], [true, false, false, true, true, true, false, true, false]);
  // do koloru albo atut; karta wartości atutowej to też jej kolor; bez koloru wszystko
  const h = [K(P, 9), K(T, 5), K(H, 9), K(C, 1)]; assert.deepEqual(wolno(s, h, K(P, 2)), [K(P, 9), K(T, 5), K(H, 9)]); assert.deepEqual(wolno(s, h, K(T, 2)), [K(T, 5), K(H, 9)]); assert.deepEqual(wolno(s, [K(P, 9), K(C, 1)], K(T, 2)), [K(P, 9), K(C, 1)]); }
// kto wybiera atu: mniej punktów, przy równych nierozdający; drugi wybiera to, co zostało
{ assert.deepEqual([nowa().tura, nowa(1, [90, 80]).tura, nowa(1, [10, 80]).tura], [0, 1, 0]); const s = nowa(); assert.equal(G.ruchy(s).length, 13); G.graj(s, 'w7'); assert.deepEqual([s.tura, G.ruchy(s)], [1, ['k3', 'k2', 'k1', 'k0']]); G.graj(s, 'k1'); assert.deepEqual([s.atuK, s.atuR, s.faza, s.tura], [1, 7, 'oddaj', 0]);
  // oddana karta to punkty przeciwnika, tylko z ręki; wychodzi nierozdający
  const a = s.rece[0][0], b = s.rece[1][0]; assert.equal(G.ruchy(s).length, 8); G.graj(s, a); assert.equal(s.dane, null); G.graj(s, b); assert.deepEqual([s.pkt, s.faza, s.tura, s.rece.map(x => x.length)], [[R(b), R(a)], 'gra', 0, [7, 7]]); assert.equal(dostepne(s, 0).length, 12);
  // karta ze stołu odsłania zakrytą dopiero po lewie
  const g = s.gora[0][0], z = g.z; G.graj(s, g.j); assert.deepEqual([g.j, g.z], [null, z]); G.graj(s, G.ruchy(s)[0]); assert.deepEqual([g.j, g.z], [z, null]); }
// partia: 4 rozdania albo 300 punktów
{ const f = (ile, nr, punkty) => G.koniecMeczu({ o: { ile }, nr, punkty }); assert.equal(f('4', 3, [300, 240]), null); assert.equal(f('4', 4, [400, 320]).wygrana, true); assert.equal(f('300', 4, [299, 200]), null); assert.equal(f('300', 4, [200, 310]).wygrana, false); }
// całe rozdania: 17 lew, razem 180 punktów; losowanie z miejsca gracza zachowuje to, co widać
for (let z = 1; z < 60; z++) { const s = nowa(z), l = los(z); while (!s.koniec) { const L = G.ruchy(s), d = G.losuj(s, s.tura, l); assert.deepEqual(G.ruchy(d), L); assert.deepEqual(d.gora.flat().map(x => x.j), s.gora.flat().map(x => x.j)); assert.deepEqual(G.karty(d).sort((a, b) => a - b), G.karty(s).sort((a, b) => a - b)); G.graj(s, z % 2 ? G.szybki(d, L, l) : L[Math.floor(l() * L.length)]); } assert.deepEqual([s.pkt[0] + s.pkt[1], s.lewy[0] + s.lewy[1]], [180, 17]); }
console.log('vidrasso: zasady OK');
