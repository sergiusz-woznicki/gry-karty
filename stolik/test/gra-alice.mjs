// Alice's Nightmares: siły, asy, jokery, kolejność rozliczenia, wygnanie, REM, koniec
import assert from 'node:assert/strict'; import G, { JK, JC, sila, skutek, wart, kosz, as, fig } from '../gry/alice.js'; import { K } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const [C, D, H, P] = [0, 1, 2, 3], nowe = (z = 3, zycie = '40') => G.rozdaj(nowyMecz(G, { zycie }, 1), los(z)), ma = (s, r) => G.ruchy(s).some(x => JSON.stringify(x) === JSON.stringify(r));
// stół od prawej, ręka; reszta kart tam, gdzie leżała (te testy nie pilnują kompletu kart)
const uloz = (b, reka, x = {}) => Object.assign(nowe(), { b, reka, ...x });
// przygotowanie: 9 strażników (2-5 i as), na stole trzy zwykłe karty, w talii snu reszta z figurami i jokerami
{ const s = nowe(); assert.equal(s.reka.length, 4); assert.equal(s.g.length, 5); assert.equal(s.t.length, 42); assert.ok(s.b.every(k => k !== JK && k !== JC && !as(k) && !fig(k))); assert.ok([JK, JC, K(P, 13), K(D, 1)].every(k => s.t.includes(k))); assert.equal(new Set(G.karty(s)).size, 54); assert.equal(nowe(3, '50').zycie, 50); }
// koszmar: suma większa od wartości, równa zabiera 0; najwyżej dwie karty, as trzecią; strażnik: wystarczy równa, dowolnie wiele kart
{ const s = uloz([K(C, 6), K(D, 8), K(P, 13)], []); const x = (i, ...m) => skutek(s, s.b[i], m);
  assert.deepEqual(x(0, K(H, 4), K(D, 3)), { zb: true, ob: 0 }); assert.deepEqual(x(0, K(H, 4), K(D, 2)), { zb: false, ob: 0 }); assert.deepEqual(x(0, K(H, 4)), { zb: false, ob: 2 }); assert.equal(x(0, K(H, 4), K(D, 2), K(H, 2)), null); assert.deepEqual(x(2, K(H, 4), K(D, 3), K(H, 1)), { zb: true, ob: 0 });
  assert.deepEqual(x(1, K(H, 4), K(H, 1)), { zb: true, ob: 0 }); assert.equal(x(1, K(H, 4), K(D, 3)), null); assert.deepEqual(x(1, K(H, 3), K(D, 3), K(H, 2)), { zb: true, ob: 0 }); assert.equal(x(0, K(H, 1)), null); assert.equal(x(2, K(H, 5), K(H, 1), K(D, 1)), null); }
// czarny as: połowa w dół, as znosi połowę; asa bierze jedna figura albo as
{ assert.deepEqual([sila([K(H, 4), K(D, 3)], true), sila([K(H, 4), K(H, 1)], true), sila([K(H, 4), K(H, 1)], false)], [3, 4, 8]); const s = uloz([K(C, 1), K(D, 1), K(P, 3)], []);
  for (const i of [0, 1]) { assert.equal(skutek(s, s.b[i], [K(H, 5)]), null); assert.ok(skutek(s, s.b[i], [K(H, 1)]).zb); assert.ok(skutek(s, s.b[i], [K(H, 11)]).zb); assert.equal(skutek(s, s.b[i], [K(H, 11), K(H, 2)]), null); } assert.deepEqual(skutek(s, s.b[2], [K(H, 5)]), { zb: false, ob: 1 }); assert.equal(skutek(s, s.b[0], []).ob, 0); }
// jokery: wartość z wierzchu usuniętych; czerwony daje tę kartę i znika; czarny z figurą nie leczy, pusty stos to 0
{ const s = uloz([JC, JK, K(P, 2)], [K(H, 5), K(D, 4), K(H, 3), K(D, 2)], { uS: [K(D, 9)], uK: [K(C, 11)], zycie: 20 }); assert.deepEqual([wart(s, JC), wart(s, JK)], [9, 11]); G.graj(s, { p: 0, k: [K(H, 5), K(D, 4)] }); G.graj(s, 'koniec'); assert.ok(s.jok.includes(JC)); assert.deepEqual(s.uS, []); assert.equal(s.zycie, 20 - 11 - 2);
  const t = uloz([JC, JK, K(P, 2)], [K(H, 13)], { uS: [], uK: [], zycie: 20 }); assert.equal(skutek(t, JC, [K(H, 13)]), null); G.graj(t, { p: 1, k: [K(H, 13)] }); G.graj(t, 'koniec'); assert.ok(t.jok.includes(JK) && t.jok.includes(JC)); assert.equal(t.zycie, 18); assert.deepEqual(t.uK, []);
  const u = uloz([JC, K(P, 2), K(P, 3)], [], { uS: [K(D, 1)], uK: [K(C, 1)] }); assert.equal(skutek(u, JC, [K(H, 9)]), null); assert.ok(skutek(u, JC, [K(H, 12)]).zb); assert.ok(skutek(u, JK, [K(H, 2)]).zb); }
// rozliczenie od prawej: figura leczy, zanim uderzy następny; śmierć przerywa; prawa odchodzi, reszta przesuwa się o jedno pole
{ const s = uloz([K(P, 12), K(C, 5), K(H, 9)], [K(H, 13)], { zycie: 4, t: [K(P, 7), K(P, 8)], uK: [], uS: [] }); G.graj(s, { p: 0, k: [K(H, 13)] }); G.graj(s, 'koniec'); assert.equal(s.zycie, 2); assert.ok(!s.koniec); assert.deepEqual(s.b, [K(C, 5), K(H, 9), K(P, 8)]); assert.equal(s.reka.length, 3);
  const t = uloz([K(C, 5), K(P, 12), K(H, 9)], [K(H, 13)], { zycie: 4 }); G.graj(t, { p: 1, k: [K(H, 13)] }); G.graj(t, 'koniec'); assert.ok(t.koniec && !t.wygrana);
  const u = uloz([K(H, 9), K(P, 2), K(H, 8)], [K(D, 2)], { t: [K(P, 7)], o: [], uS: [] }); G.graj(u, 'koniec'); assert.deepEqual(u.uS, [K(H, 9)]); assert.equal(u.reka.length, 4); const v = uloz([K(P, 2), K(H, 9), K(H, 8)], [], { t: [K(P, 7)], o: [] }); G.graj(v, 'koniec'); assert.deepEqual(v.o, [K(P, 2)]); assert.equal(v.reka.length, 3);
  const z = uloz([K(P, 13), K(H, 9), K(H, 8)], [K(H, 7), K(D, 7)], { zycie: 39 }); G.graj(z, { p: 0, k: [K(H, 7), K(D, 7)] }); G.graj(z, 'koniec'); assert.equal(z.zycie, 40); }
// wygnanie: raz na turę, przy co najmniej 6 życia, nie strażnik; odrzucenie karty tylko, gdy nic nie leży
{ const s = uloz([K(P, 13), K(C, 1), K(H, 8)], [K(H, 5), K(D, 2)], { zycie: 30, o: [] }); assert.ok(!ma(s, { w: 2, k: K(D, 2) })); assert.ok(ma(s, { d: K(D, 2) })); G.graj(s, { w: 1, k: K(D, 2) }); assert.equal(s.zycie, 25); assert.deepEqual(s.o, [K(C, 1)]); assert.ok(!G.ruchy(s).some(r => r.w !== undefined)); G.graj(s, { p: 0, k: [K(H, 5)] }); assert.equal(G.etykieta(s, 'koniec'), 'Koniec tury (−8 życia)'); assert.ok(!G.ruchy(s).some(r => r.d !== undefined));
  assert.ok(!G.ruchy(uloz([K(P, 13), K(C, 1), K(H, 8)], [K(H, 5)], { zycie: 5 })).some(r => r.w !== undefined)); }
// REM: do 10 życia, raz, zanim coś położysz; cały komplet kart zostaje
{ const s = nowe(); assert.ok(!ma(s, 'rem')); s.zycie = 10; assert.ok(ma(s, 'rem')); G.graj(s, 'rem'); assert.equal(s.reka.length, 4); assert.ok(s.b.every(k => k !== null)); assert.equal(new Set(G.karty(s)).size, 54); assert.ok(!ma(s, 'rem')); }
// koniec: ostatni koszmar wygrywa, choć zostają czarne asy i joker; szósta czerwona figura przegrywa
{ const wsz = []; for (const c of [C, P]) for (let r = 2; r < 14; r++) wsz.push(K(c, r)); const s = uloz([K(H, 8), K(C, 1), K(P, 13)], [K(H, 13)], { uK: wsz.filter(k => k !== K(P, 13)), t: [], o: [JK], uS: [] }); s.b[1] = null; s.reka = [K(H, 13), K(D, 2)]; G.graj(s, { p: 2, k: [K(H, 13), K(D, 2)] }); G.graj(s, 'koniec'); assert.ok(s.koniec && s.wygrana);
  const t = uloz([K(H, 13), K(H, 2), K(H, 3)], [], { uS: [K(H, 11), K(H, 12), K(D, 11), K(D, 12), K(D, 13), K(D, 1)] }); G.graj(t, 'koniec'); assert.ok(t.koniec && !t.wygrana); }
// ruchy bota są zawsze wśród dozwolonych
{ for (let z = 0; z < 20; z++) { const l = los(z), s = nowe(z); while (!s.koniec) { const L = new Set(G.ruchy(s).map(x => JSON.stringify(x))); for (const r of G.bot.ruchy(s)) assert.ok(L.has(JSON.stringify(r)), JSON.stringify(r)); G.graj(s, G.szybki(s, null, l)); } } }
console.log('alice: zasady OK');
