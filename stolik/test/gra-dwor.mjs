import assert from 'node:assert/strict'; import G, { asy, figury, punkty } from '../gry/dwor.js'; import { K } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const Z = { T: 0, C: 1, H: 2, P: 3, J: 4 }, k = t => K(Z[t[0]], +t.slice(1)), t = a => a ? a.split(' ').map(k) : [], nowa = (osob, z = 1) => G.rozdaj(nowyMecz(G, { osob }, z), los(z));
// figury po kolei, asy
assert.deepEqual(['P13 H12', 'P13 H11', 'P12 H11', 'P13 H13', 'P13', 'P13 H13 T12 C11', 'P13 T5 H12 C11'].map(x => figury(t(x)).pkt), [5, 4, 3, 0, 0, 3, 5]); assert.equal(figury(t('P13 T5 H12 C11')).sama, k('C11')); assert.deepEqual(['', 'P14', 'P14 H14', 'P14 H14 T14', 'P14 H14 T14 C14'].map(x => asy(t(x))), [0, 5, 3, 1, 0]);
// przykład z zasad; remis w kolorze 2 + 2, we troje 1; kolor bez kart nic nie daje
{ const x = punkty([t('P13 H12 T14 P9 P7'), t('P10 J1')]); assert.deepEqual(x.map(y => y.razem), [15, 0]); assert.deepEqual(punkty([t('P10'), t('P7 P3')]).map(y => y.razem), [2, 2]); assert.deepEqual(punkty([t('P5'), t('P2 P3'), t('P5')]).map(y => y.razem), [1, 1, 1]); }
for (const [o, n] of [['2', 9], ['3', 8], ['4', 7]]) { const s = nowa(o); assert.ok(s.rece.length === +o && s.rece.every(h => h.length === n)); assert.equal(G.karty(s).length, 54); }
// naraz, potem ręka w lewo: moja trafia do następnego
{ const s = nowa('3'), r = s.rece.map(h => h.slice()); for (let p = 0; p < 3; p++) { assert.equal(s.tura, p); G.graj(s, r[p][0]); } for (let p = 0; p < 3; p++) { assert.deepEqual(s.rece[(p + 1) % 3], r[p].slice(1)); assert.deepEqual(s.lezy[p], [r[p][0]]); } assert.deepEqual([s.pauza, s.nrR], [1, [2, 0, 1]]); }
// joker: dopiero gdy leży, dwie karty, wraca na oddawaną rękę; nie przy ostatniej karcie; lepsza para najpierw
{ const s = nowa('2'); s.rece = [t('J1 H12 H11 T5'), t('C2 C3 C4 C5')]; s.bok = []; assert.ok(G.ruchy(s).every(r => typeof r === 'number')); G.graj(s, k('J1')); G.graj(s, k('C2')); s.rece = [t('H12 H11 T5'), t('C3 C4 C5')]; s.lezy[0].push(k('P13')); const L = G.ruchy(s), r = L.find(x => typeof x !== 'number' && x.k.includes(k('H12')) && x.k.includes(k('H11'))); assert.equal(L.length, 6); G.graj(s, r); G.graj(s, k('C3')); assert.deepEqual(s.lezy[0], t('P13 H12 H11')); assert.deepEqual(s.rece[1], t('T5 J1')); assert.deepEqual(figury(s.lezy[0]).pkt, 5); s.rece[0] = t('T9'); s.lezy[0].push(k('J2')); assert.equal(G.ruchy(s).length, 1); }
// wiedza: nieznana ręka się miesza, a ręka, którą już miałem, zostaje; wybór przeciwnika jest losowany
{ const s = nowa('2', 3), a = s.rece[1].slice(); let inna = 0; for (let i = 0; i < 9; i++) if (G.losuj(s, 0, los(i)).rece[1].join() !== a.join()) inna++; assert.equal(inna, 9); G.graj(s, s.rece[0][0]); G.graj(s, s.rece[1][0]); for (let i = 0; i < 9; i++) assert.deepEqual(G.losuj(s, 0, los(i)).rece, s.rece); }
// trzy rundy
assert.equal(G.koniecMeczu({ nr: 2, punkty: [9, 1] }), null); assert.equal(G.koniecMeczu({ nr: 3, punkty: [9, 1] }).wygrana, true); assert.equal(G.koniecMeczu({ nr: 3, punkty: [9, 9] }).wygrana, null);
// całe rundy we wszystkich składach
for (const o of ['2', '3', '4']) for (let z = 0; z < 25; z++) { const s = nowa(o, z), l = los(z); while (!s.koniec) { const L = G.ruchy(s); G.graj(s, z & 1 ? G.szybki(s, L, l) : L[Math.floor(l() * L.length)]); assert.ok(s.rece.every(h => h.length === s.rece[0].length) || s.tura); } assert.equal(G.karty(s).length, 54); }
console.log('dwor: zasady OK');
