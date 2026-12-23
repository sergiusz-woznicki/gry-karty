import assert from 'node:assert/strict'; import G, { pasuje, kop } from '../gry/gauntlet.js'; import { K, R, S } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js';
const Z = { T: 0, C: 1, H: 2, P: 3 }, k = x => K(Z[x[0]], +x.slice(1)), t = a => a ? a.split(' ').map(k) : [];
// loch: pierwsza z lewej wychodzi pierwsza, na spodzie 10♠
const stan = (reka, A, loch, x = {}) => { const s = G.rozdaj({ o: { tryb: 'smialek', trud: 'prosty' } }, los(1)); return Object.assign(s, { reka: t(reka), A: t(A).reverse(), ao: [], L: [k('P10'), ...t(loch).reverse()], kom: [], ser: [], dia: [], lo: [], proba: null, log: [] }, x); };
const nast = s => { s.proba = k('T1'); s.faza = 'proba'; s.reka.unshift(k('H10'), k('C10')); G.graj(s, { a: 'p', k: k('H10'), l: k('C10') }); return s; }, pary = s => G.ruchy(s).filter(x => x.a === 'p').length;
// przykłady z zasad: stwór 7 i czar 5
assert.deepEqual([[4, 5], [8, 8], [4, 6], [2, 3]].map(([a, b]) => pasuje(0, 7, a, b)), [true, true, false, false]); assert.deepEqual([[1, 4], [3, 8], [2, 6]].map(([a, b]) => pasuje(3, 5, a, b)), [true, true, false]);
// brak pary: dobierz, odrzuć, znowu; z parą dobierać nie wolno
{ const s = nast(stan('H1 H2 H3 H6', 'C2 C7', 'T9')); assert.equal(R(s.proba), 9); assert.deepEqual(G.ruchy(s), ['dobierz', 'mikstura']); G.graj(s, 'dobierz'); assert.equal(s.faza, 'odrzuc'); assert.equal(G.ruchy(s).length, 5); G.graj(s, { a: 'o', k: k('H1') }); assert.equal(pary(s), 0); G.graj(s, 'dobierz'); G.graj(s, { a: 'o', k: k('C2') }); assert.equal(pary(s), 1); assert.ok(!G.ruchy(s).includes('dobierz')); }
// figury: ♣ każe odrzucić (♥ zamiast karty), ♠ podnosi do 10, ♦ obniża i zostaje na później
{ const s = nast(stan('H1 H2 H3 H6', 'C2', 'T11 H12 P13 C11 P4')); assert.equal(s.faza, 'trefl'); assert.ok(G.ruchy(s).includes('serce')); G.graj(s, 'serce'); assert.deepEqual([s.faza, s.reka.length, s.pik, s.dia.length, s.ser.length], ['proba', 4, 1, 1, 0]); assert.equal(pary(s), 2); /* poziom 5: 6-1 i 2+3 */ }
{ const s = nast(stan('H1 H9', '', 'P12 C13 T10', { mik: 0 })); assert.equal(s.koniec, false); G.graj(s, 'karo'); assert.ok(s.koniec && !s.wygrana); }
// mikstura: ręka i odrzucone wracają, cztery nowe
{ const s = nast(stan('H1 H2 H3 H6', 'C2', 'T9')); G.graj(s, 'mikstura'); assert.deepEqual([s.reka.length, s.A.length, s.ao.length, s.mik], [4, 3, 0, 1]); }
// ostatnia próba: 10♠
{ const s = nast(stan('H1 H9', '', '')); assert.equal(s.proba, k('P10')); G.graj(s, { a: 'p', k: k('H1'), l: k('H9') }); assert.ok(s.wygrana); assert.equal(G.punkty(s), 0); }
// mistrz prób: para najbliżej prawej, potem zostają dwie; ♥ ratuje kartę; bez mikstur pada
{ const m = (rzad, A, x = {}) => { const s = G.rozdaj({ o: { tryb: 'mistrz', trud: 'prosty' } }, los(2)); return Object.assign(s, { reka: t(rzad), A: t(A).reverse(), ao: [], ser: [], rece: [t('P5 T9')], L: [k('P10')], ...x }); }; // rzad: od prawej
  let s = m('H1 H4 H2 H7', 'C3'); G.graj(s, k('P5')); assert.deepEqual(s.log[0], ['para', k('H1'), k('H4')]); assert.deepEqual(s.reka, t('H2 H7 C3'));
  s = m('H9 H8 H3 H2', 'C1', { ser: t('H11') }); G.graj(s, k('P5')); /* 8-3 */ assert.deepEqual(s.log, [['para', k('H8'), k('H3')]]);
  s = m('H9 H8 H7 H1 H6', '', { ser: t('H11') }); G.graj(s, k('P5')); assert.deepEqual(s.log, [['para', k('H1'), k('H6')], ['serce', k('H11')]]); assert.equal(s.reka.length, 3);
  s = m('H1 H2 H9', 'H5', { mik: 0 }); G.graj(s, k('T9')); assert.ok(s.koniec && s.wygrana); assert.equal(G.punkty(s), 20 - s.zbite);
  s = m('H1 H2 H9', '', { zle: t('T11 P12') }); G.graj(s, { a: 'z', k: k('T11') }); G.graj(s, { a: 'z', k: k('P12') }); assert.deepEqual([s.reka, s.pik], [t('H2 H9'), 1]); }
// całe partie: karty się zgadzają, rada nie zna kolejności talii
for (const tryb of ['smialek', 'mistrz']) for (const trud of ['zwykly', 'latwy', 'prosty', 'trudny']) for (let z = 0; z < 60; z++) { const l = los(z), s = G.rozdaj({ o: { tryb, trud } }, l), n = G.karty(s).length; while (!s.koniec) { const L = G.ruchy(s); assert.ok(L.length); G.graj(s, L[Math.floor(l() * L.length)]); assert.equal(new Set(G.karty(s)).size, n); } }
{ const s = G.rozdaj({ o: { tryb: 'smialek', trud: 'zwykly' } }, los(5)), d = kop(s); d.A.reverse(); d.L = [d.L[0], ...d.L.slice(1).reverse()]; const a = JSON.stringify(G.ruchy(s)); assert.equal(JSON.stringify(G.ruchy(d)), a); assert.equal(G.losuj(s, 0, los(3)).L[0], k('P10')); assert.ok(S(s.proba) % 3 === 0); }
console.log('gauntlet: zasady OK');
