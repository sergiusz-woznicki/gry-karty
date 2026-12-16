import assert from 'node:assert/strict'; import G, { zagrane } from '../gry/revolt.js'; import { K, R } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js'; import { domyslne } from '../wspolne/stol.js';
const [C, D, H, P] = [0, 1, 2, 3], M = nowyMecz(G, domyslne(G), 1);
const stan = o => Object.assign(G.rozdaj(M, los(1)), { tab: [[], [], [], []], tower: [], fig: [], chl: [], seq: [], reka: [], talia: [], odrz: [], zbite: [], wyz: [], faza: 'gra', szturm: false, koniec: false }, o);
const t = (s, k) => G.graj(s, { t: 'graj', k }), w = (s, k) => G.graj(s, { t: 'wyzwanie', k }), ma = (s, x) => G.ruchy(s).some(y => JSON.stringify(y) === JSON.stringify(x));

// przygotowanie: 7 liczbowych w poparciu, 10 w talii (5 na ręce), figury odkryte w Tower
for (let i = 1; i <= 50; i++) { const s = G.rozdaj(M, los(i)); assert.equal(s.tab.flat().length, 7); assert.equal(s.talia.length + s.reka.length + s.odrz.length, 10); assert.ok([...s.tab.flat(), ...s.talia, ...s.reka].every(k => R(k) <= 10)); assert.ok(s.tower.every(k => R(k) > 10)); }
const st = G.rozdaj(nowyMecz(G, { poparcie: '7', przyg: 'stale' }, 1), los(3)); assert.equal(st.tower.length, 6); assert.equal(st.fig.length, 0); assert.ok(st.wyz.slice(-4).every(k => R(k) <= 10));

// przykład autora (s. 5): 5♥ i K, J: cel 7; sekwens 3♥ 3♦ 3♠ 3♣ 4♦ 5♥ 6♠ 6♣ 7♠
let s = stan({ fig: [K(P, 13), K(P, 11)], chl: [K(H, 3), K(H, 5)], cel: 7, reka: [K(D, 3), K(P, 3), K(C, 3), K(D, 4), K(P, 6), K(C, 6), K(P, 7)] });
assert.ok(!ma(s, { t: 'graj', k: K(D, 3) }), 'zaczyna karta wyzwania'); assert.ok(!ma(s, 'pas'), 'wojska porzucić nie wolno');
w(s, K(H, 3)); t(s, K(D, 3)); t(s, K(P, 3)); t(s, K(C, 3)); t(s, K(D, 4)); w(s, K(H, 5)); t(s, K(P, 6)); assert.equal(zagrane(s), 5); assert.ok(!ma(s, 'koniec')); t(s, K(C, 6)); t(s, K(P, 7)); assert.equal(zagrane(s), 7); assert.ok(ma(s, 'koniec'));
s.wyz = [K(C, 9)]; G.graj(s, 'koniec'); assert.deepEqual(s.zbite, [K(P, 13), K(P, 11)], 'pobite figury wypadają'); assert.equal(s.odrz.length, 7, 'środek sekwensu na odrzucone'); G.graj(s, 'tower'); G.graj(s, 'poparcie'); assert.deepEqual(s.tower, [K(H, 3)]); assert.deepEqual(s.tab[P], [K(P, 7)]); assert.deepEqual(s.chl, [K(C, 9)]);

// cel: premie się sumują (dwie damy i dwa asy: 3)
s = stan({ wyz: [K(C, 1), K(D, 1), K(D, 12), K(C, 12)] }); G.graj(Object.assign(s, { fig: [], chl: [K(C, 2)], seq: [] }), 'pas'); assert.equal(s.cel, 3); assert.equal(s.fig.length, 2); assert.equal(s.chl.length, 2);

// dobieranie: tyle, ile kart tej rangi w poparciu; karta z wyzwania nie dobiera; z poparcia bierze się tylko dolną
s = stan({ tab: [[K(C, 9), K(C, 1)], [K(D, 3)], [], [K(P, 3)]], chl: [K(H, 3)], cel: 3, reka: [K(H, 3 + 0) - 1], talia: [K(D, 5), K(D, 6), K(D, 7)] });
s.reka = [K(C, 3)]; w(s, K(H, 3)); assert.equal(s.reka.length, 1); t(s, K(C, 3)); assert.equal(s.reka.length, 2); assert.ok(ma(s, { t: 'bierz', k: K(C, 1) }) && !ma(s, { t: 'bierz', k: K(C, 9) }));
// porzuceni chłopi i zagrane karty na odrzucone
s.wyz = [K(P, 8)]; G.graj(s, 'pas'); assert.deepEqual(s.odrz.sort(), [K(C, 3), K(H, 3)].sort());

// wymiana: odrzuca, potem dobiera tyle samo (także właśnie odrzucone po przetasowaniu)
s = stan({ faza: 'wymiana', ile: 0, chl: [K(H, 3)], reka: [K(C, 9), K(D, 9)] }); G.graj(s, { t: 'wymien', k: K(C, 9) }); G.graj(s, 'dosc'); assert.deepEqual(s.reka, [K(D, 9), K(C, 9)]); assert.equal(s.faza, 'gra');

// szturm: za mało liczbowych = przegrana; figura z dna talii dochodzi do Tower
s = stan({ chl: [K(H, 2)], wyz: [K(P, 12)], tower: [K(D, 2), K(C, 11)] }); G.graj(s, 'pas'); assert.ok(s.koniec && !s.wygrana, '1 liczbowa na 2 figury');
s = stan({ chl: [K(H, 2)], wyz: [], tower: [K(D, 2), K(C, 3), K(C, 13)], reka: [K(P, 2), K(P, 3), K(P, 4), K(H, 4), K(D, 4)] }); G.graj(s, 'pas'); assert.ok(s.szturm && s.cel === 5 && !ma(s, 'pas'));
G.graj(s, 'dosc'); w(s, K(D, 2)); t(s, K(P, 2)); w(s, K(C, 3)); for (const k of [K(P, 3), K(P, 4), K(H, 4), K(D, 4)]) t(s, k); G.graj(s, 'koniec'); assert.ok(s.koniec && s.wygrana);

// częstość wygranych gracza z szybkiego planu: przygotowanie 7 i 10
for (const [pop, min] of [['7', 10], ['10', 28]]) { let n = 0, sz = 0; const m = nowyMecz(G, { poparcie: pop, przyg: 'zwykle' }, 1); for (let i = 0; i < 300; i++) { const g = G.rozdaj(m, los(i + 1)); let q = 0; while (!g.koniec) { G.graj(g, G.szybki(g, G.ruchy(g), los(i))); assert.ok(q++ < 3000); } n += g.wygrana; sz += g.szturm; } console.log(`revolt poparcie ${pop}: wygrane ${(n / 3).toFixed(0)}%, szturm ${(sz / 3).toFixed(0)}%`); assert.ok(n / 3 >= min); }
console.log('gra-revolt: zasady OK');
