import assert from 'node:assert/strict'; import G, { JOKER, jokerem, kombinacje, rodzaj, znane } from '../gry/dibble.js'; import { K } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz, podziel } from '../wspolne/stol.js';
const [C, D, H, P] = [0, 1, 2, 3], mecz = nowyMecz(G, { dl: '4' }, 1), nowe = (a, b, tura = 0) => { const s = G.rozdaj(mecz, los(2)); s.rece = [a, b]; s.tura = tura; s.pkt = [1, 2, 3, 4, 5]; return s; }, typ = (...r) => rodzaj(r)?.t ?? null, rzuc = (s, ...k) => { const r = G.zaznacz(s, k); assert.ok(r, 'układ ' + k); G.graj(s, r); };
// rozdanie: po 16, siedem na boku, 39 kart i pięć karo
{ const s = G.rozdaj(mecz, los(2)); assert.deepEqual([s.rece[0].length, s.rece[1].length, s.bok.length, G.karty(s).length], [16, 16, 7, 44]); assert.ok(!G.ruchy(s).includes('pas'), 'wychodzący musi zagrać'); assert.notEqual(G.rozdaj({ ...mecz, nr: 1 }, los(3)).tura, s.tura); }
// układy: A 2 3 tak, K A nie, dłuższych ciągów i czwórek nie ma
assert.deepEqual([typ(7), typ(7, 7), typ(7, 7, 7), typ(4, 5), typ(1, 2, 3), typ(1, 13), typ(4, 6), typ(4, 5, 6, 7), typ(7, 7, 7, 7), typ(4, 4, 5)], [0, 1, 2, 3, 4, null, null, null, null, null]); assert.equal(kombinacje([K(C, 1), K(H, 2), K(P, 2)]).length, 4);
// przebijanie: ten sam rodzaj, wyżej; ciąg liczy się od najwyższej karty
{ const s = nowe([K(C, 4), K(C, 5), K(H, 9)], [K(P, 4), K(P, 5), K(P, 6), K(H, 6)]); rzuc(s, K(C, 4), K(C, 5)); assert.equal(G.zaznacz(s, [K(P, 4), K(P, 5)]), null); assert.equal(G.zaznacz(s, [K(P, 6), K(H, 6)]), null); rzuc(s, K(P, 5), K(P, 6)); assert.equal(s.tura, 0); }
// joker: dołożenie albo zdjęcie jednej karty zawsze zmienia rodzaj; do trójki i ciągu 3 dołożyć nie można, z jednej zdjąć nie można
const J = (h, t, hi) => jokerem(h.map(r => K(C, r)), { t, hi }).map(m => `${m.j}${m.x}>${m.t}:${m.hi}`).sort();
assert.deepEqual(J([6, 7, 8, 9], 0, 7), ['d6>3:7', 'd7>1:7', 'd8>3:8']); assert.deepEqual(J([7, 8], 1, 7), ['d7>2:7', 'o7>0:7']); assert.deepEqual(J([3, 6, 7], 3, 5), ['d3>4:5', 'd6>4:6', 'o4>0:5', 'o5>0:4']); assert.deepEqual(J([7, 8], 2, 7), ['o7>1:7']); assert.deepEqual(J([3, 7], 4, 6), ['o4>3:6', 'o6>3:5']);
{ const s = nowe([K(C, 7), K(C, 2)], [K(H, 8), K(H, 3)]); rzuc(s, K(C, 7)); assert.equal(G.zaznacz(s, [JOKER]), null); rzuc(s, JOKER, K(H, 8)); assert.deepEqual([s.top.t, s.top.hi, s.kto, s.tura, s.jok], [3, 8, 1, 0, [true, false]]); assert.ok(G.zaznaczalne(s).includes(K(C, 7))); rzuc(s, JOKER, K(H, 8)); assert.deepEqual([s.top.t, s.top.hi, s.zagr], [0, 7, [K(H, 8)]]); // zdjęta odpada
  G.graj(s, 'pas'); assert.deepEqual([s.poz, s.faza, s.tura], [[0, -1, -1, -1, -1], 'pas', 1]); G.graj(s, { a: 'pod', i: 0 }); assert.deepEqual([s.tura, s.faza, s.top], [0, 'gra', null]); }
// pas: krok do tego, kto nie spasował: środek -> jego rząd, mój rząd -> środek, u niego zostaje
for (const [byla, bedzie] of [[-1, 0], [1, -1], [0, 0]]) { const s = nowe([K(C, 7), K(C, 9)], [K(H, 8), K(H, 3)]); s.poz[0] = byla; rzuc(s, K(C, 7)); G.graj(s, 'pas'); assert.equal(s.poz[0], bedzie); }
// podgląd zostaje z kartą po zamianie, tory zostają na miejscu; cztery znane = znana piąta; drugi gracz nic z tego nie wie
{ const s = nowe([K(C, 7), K(C, 9), K(C, 11)], [K(H, 8), K(H, 3)]); rzuc(s, K(C, 7)); G.graj(s, 'pas'); G.graj(s, { a: 'pod', i: 4 }); rzuc(s, K(C, 9)); G.graj(s, 'pas'); const poz = s.poz.slice(); G.graj(s, { a: 'zam', i: 0, j: 4 }); assert.deepEqual([s.pkt, s.poz, s.wie[1], znane(s, 0).some(x => x)], [[5, 2, 3, 4, 1], poz, [true, false, false, false, false], false]);
  for (let z = 0; z < 20; z++) assert.equal(G.losuj(s, 1, los(z)).pkt[0], 5); assert.ok(Array.from({ length: 20 }, (_, z) => G.losuj(s, 0, los(z)).pkt[0]).some(v => v !== 5)); s.wie[1] = [true, true, true, true, false]; assert.ok(znane(s, 1).every(x => x)); s.faza = 'pas'; s.tura = 1; assert.ok(G.ruchy(s).includes('nic') && !G.ruchy(s).some(r => r.a === 'pod')); }
// podgląd i zamiana przez dotknięcie pól
{ const s = nowe([K(C, 7), K(C, 9)], [K(H, 8), K(H, 3)], 1); rzuc(s, K(H, 8)); G.graj(s, 'pas'); const L = G.ruchy(s); assert.deepEqual(podziel(G, s, L, ['r2']).gotowy.r, { a: 'pod', i: 2 }); assert.deepEqual(podziel(G, s, L, ['r3', 'r1']).gotowy.r, { a: 'zam', i: 1, j: 3 }); }
// koniec: kończący zgaduje pierwszy, trafione podwójnie, jedna pomyłka daje zero; ostatnie zagranie niczego nie przesuwa
const kon = (poz, wie0 = [], wie1 = []) => { const s = nowe([K(C, 7)], [K(H, 8), K(H, 3)]); s.poz = poz; for (const i of wie0) s.wie[0][i] = true; for (const i of wie1) s.wie[1][i] = true; rzuc(s, K(C, 7)); return s; }, P2 = s => { assert.ok(s.koniec); return G.wynik(s).punkty; };
{ const s = kon([-1, 0, 0, 1, -1], [1]); assert.deepEqual([s.faza, s.tura], ['czy', 0]); G.graj(s, 'zgaduj'); assert.ok(!G.ruchy(s).includes('z2'), 'znana już odkryta'); G.graj(s, 'z3'); assert.deepEqual(P2(s), [10, 4]); }
{ const s = kon([-1, 0, 0, 1, -1], [1]); G.graj(s, 'zgaduj'); G.graj(s, 'z5'); assert.deepEqual(P2(s), [0, 4]); }
{ const s = kon([-1, 0, 0, 1, -1], [1]); G.graj(s, 'bez'); assert.deepEqual([s.faza, s.tura], ['czy', 1]); G.graj(s, 'zgaduj'); G.graj(s, 'z4'); assert.deepEqual(P2(s), [5, 8]); }
{ const s = kon([-1, 0, 0, 1, -1]); G.graj(s, 'bez'); G.graj(s, 'bez'); assert.deepEqual(P2(s), [5, 4]); }
assert.deepEqual(P2(kon([-1, 0, 0, 1, -1], [1, 2], [3])), [10, 4]); // znany rząd: podwójnie od razu, drugi już nie zgaduje
assert.deepEqual(P2(kon([-1, -1, -1, 1, 1], [], [3, 4])), [0, 9]); // pusty rząd kończącego blokuje rywala
{ const s = kon([0, -1, -1, 1, 1], [], [3, 4]); G.graj(s, 'bez'); assert.deepEqual(P2(s), [1, 18]); }
// mecz: cztery rozdania
assert.equal(G.koniecMeczu({ ...mecz, nr: 3, punkty: [9, 1] }), null); assert.equal(G.koniecMeczu({ ...mecz, nr: 4, punkty: [9, 1] }).wygrana, true); assert.equal(G.koniecMeczu({ ...mecz, nr: 4, punkty: [5, 5] }).wygrana, null);
console.log('dibble: zasady OK');
