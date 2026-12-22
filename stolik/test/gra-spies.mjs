import assert from 'node:assert/strict'; import G from '../gry/spies.js'; import { K, R } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const [T, C, H, P] = [0, 1, 2, 3], nowa = z => G.rozdaj(nowyMecz(G, {}, z), los(z)), zest = (s, t) => G.ruchy(s).filter(m => m.t === t).map(m => m.k.slice().sort((a, b) => a - b).join()).sort(), z = (...k) => k.sort((a, b) => a - b).join();
// stan z podaną ręką i szpiegiem; reszta własnych kart w talii, reszta szpiegów pod spodem
const stan = (reka, c) => { const s = nowa(1), w = [...s.talia, ...s.reka, ...s.sz].filter(k => !reka.includes(k) && k !== c); s.reka = reka.slice(); s.talia = w.filter(k => R(k) < 5); s.sz = [...w.filter(k => R(k) > 10), ...w.filter(k => R(k) > 4 && R(k) < 11), c]; s.faza = 'szpieg'; return s; };
{ const s = nowa(3); assert.equal(s.reka.length, 5); assert.equal(s.sz.length, 36); assert.deepEqual([35, 24, 23, 12, 11, 0].map(i => Math.ceil((R(s.sz[i]) - 4) / 3)), [1, 1, 2, 2, 3, 3]); }
// pobicie piątki: 3+4 wolno, 3+4+2 nie (przykład z zasad)
{ const s = stan([K(P, 3), K(C, 4), K(T, 2)], K(H, 5)); assert.deepEqual(zest(s, 'p'), [z(K(P, 3), K(C, 4)), z(K(P, 3), K(T, 2)), z(K(C, 4), K(T, 2))].sort()); assert.deepEqual(zest(s, 'w'), []); }
// werbunek 7♥ za 3♥ i 5♥; szpieg w odrzuconych
{ const s = stan([K(H, 3), K(H, 5), K(P, 2)], K(H, 7)); assert.deepEqual(zest(s, 'w'), [z(K(H, 3), K(H, 5))]); G.graj(s, G.ruchy(s).find(m => m.t === 'w')); assert.ok(s.odrz.includes(K(H, 7)) || s.talia.includes(K(H, 7)) || s.reka.includes(K(H, 7))); assert.equal(s.reka.length, 5); }
// as przemalowuje: 9♣ za A♣ i dowolne karty; sam as innego koloru nie; as potrzebny do koloru, choć nie do sumy
{ const s = stan([K(T, 1), K(T, 4), K(P, 4), K(C, 1)], K(T, 9)); assert.deepEqual(zest(s, 'w'), [z(K(T, 1), K(T, 4), K(P, 4))]); const d = stan([K(T, 1), K(P, 9)], K(T, 9)); assert.deepEqual(zest(d, 'w'), [z(K(T, 1), K(P, 9))]); assert.deepEqual(zest(d, 'p'), [String(K(P, 9))]); }
// emerytura: po 9♦ dwie albo trzy dwójki; raz; do stosu straconych
{ const s = stan([K(T, 2), K(H, 2), K(P, 2), K(P, 3), K(C, 9)], K(H, 6)); G.graj(s, G.ruchy(s).find(m => m.t === 'p' && m.k.length === 1)); assert.equal(s.faza, 'emerytura'); assert.equal(G.ruchy(s).length, 3 + 1 + 1); G.graj(s, G.ruchy(s).find(m => m.k?.length === 3)); assert.notEqual(s.faza, 'emerytura'); assert.ok([T, H, P].every(c => s.stos.includes(K(c, 2)))); assert.equal(s.reka.length, 5); }
// zabicie tylko z musu, as z dowolnego miejsca, reszta ręki do odrzuconych; bez asów przegrana
{ const s = stan([K(T, 2), K(H, 2)], K(H, 13)); s.faza = 'zabij'; assert.equal(G.ruchy(s).length, 4); G.graj(s, { t: 'z', a: K(H, 1) }); assert.deepEqual(s.zabite, [K(H, 1)]); assert.ok(s.odrz.includes(K(T, 2)) && s.stos.includes(K(H, 13)) && s.reka.length === 5); }
{ const s = stan([K(P, 9), K(C, 4)], K(H, 9)); s.talia = []; s.odrz = []; s.sz = [K(H, 13), K(H, 9)]; G.graj(s, { t: 'p', k: [K(P, 9)] }); assert.ok(!s.koniec); assert.equal(s.reka.length, 2); /* 9 i 4 wracają: 13 starcza na króla */ s.sz = [K(H, 13), K(H, 9)]; s.reka = [K(P, 9), K(P, 2)]; s.odrz = []; G.graj(s, { t: 'p', k: [K(P, 9)] }); assert.ok(s.koniec && !s.wygrana); }
// koniec: 7 figur wygrywa, 6 nie
for (const n of [6, 7]) { const f = [T, C, H, P].flatMap(c => [11, 12, 13].map(r => K(c, r))), s = stan([K(P, 9)], K(H, 5)); s.sz = [K(H, 5)]; s.talia = f.slice(0, n); s.odrz = []; s.stos = f.slice(n); G.graj(s, { t: 'p', k: [K(P, 9)] }); if (s.faza === 'emerytura') G.graj(s, 'bez'); assert.ok(s.koniec); assert.equal(s.wygrana, n === 7); }
console.log('gra-spies: zasady OK');
