import assert from 'node:assert/strict'; import G, { punkty } from '../gry/eleusis.js'; import { K } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const [C, D, H, P] = [0, 1, 2, 3], nowe = (x = {}, z = 2) => { const s = G.rozdaj(nowyMecz(G, { osob: '2', poz: 'mix', reka: '17', bot: 'sredni', ...x }, 1), los(z)); s.tura = 0; return s; };
let s = nowe(); assert.deepEqual([s.rece.map(x => x.length), s.reszta.length], [[17, 17], 17]); s = nowe({ osob: '3' }); assert.equal(s.reszta.length, 0); s = nowe({ osob: '3', reka: '12' }); assert.equal(s.reszta.length, 15);
// ręka, potem omyłki; dobra w rzędzie, zła przed graczem; nie drugi raz na tę samą
const ust = (r0, r1) => { s = nowe(); s.reg = 'n-cz'; s.linia = [{ k: K(H, 5), zle: [] }]; s.rece = [r0, r1]; };
ust([K(D, 9), K(D, 8)], [K(C, 2), K(H, 2)]); G.graj(s, K(D, 9)); assert.deepEqual([s.om[0], s.linia[0].zle, s.tura], [[K(D, 9)], [K(D, 9)], 1]); assert.deepEqual(G.ruchy(s), [K(C, 2), K(H, 2)]);
G.graj(s, K(H, 2)); assert.deepEqual(G.ruchy(s), [K(D, 8)]); /* omyłki dopiero po ręce */ G.graj(s, K(D, 8)); G.graj(s, K(C, 2)); assert.equal(s.faza, 'omylki'); assert.ok(s.ost.faza && !s.koniec); assert.deepEqual(G.ruchy(s), [K(D, 9), K(D, 8)]);
G.graj(s, K(D, 9)); assert.ok(s.koniec && s.blokada); assert.deepEqual([s.om.map(x => x.length), punkty(s)], [[1, 1], [0, 0]]); // czerwona na wierzchu, zostały czerwone
// pozbycie się omyłek: 6 + omyłki innych; blokada: omyłki innych − własne; remis: każdy
for (const [om, w] of [[[0, 4], [10, 0]], [[2, 5], [3, 0]], [[0, 3, 5], [14, 0, 0]], [[0, 0, 5], [11, 11, 0]], [[3, 3, 8], [8, 8, 0]]]) { const d = { om: om.map(n => Array(n).fill(0)) }; assert.deepEqual(punkty(d), w); }
// pas: każda omyłka już tu nie pasowała
ust([K(D, 9)], [K(H, 3)]); s.om = [[], [K(C, 4)]]; G.graj(s, K(D, 9)); G.graj(s, K(H, 3)); assert.equal(s.faza, 'omylki'); assert.ok(!s.koniec); assert.equal(s.tura, 1); assert.deepEqual(s.ost.pas, [0]); assert.deepEqual(G.ruchy(s), [K(C, 4)]); assert.match(G.zdarzenia(s, 0, null).join(), /Ty: pas/); G.graj(s, K(C, 4)); assert.ok(!s.koniec); assert.deepEqual(G.ruchy(s), [K(D, 9)]); G.graj(s, K(D, 9)); assert.ok(s.koniec && !s.blokada); assert.deepEqual(punkty(s), [7, 0]);
// bot nie czyta reguły ani cudzych kart
for (let z = 1; z < 40; z++) { s = nowe({}, z); for (let i = 0; i < z && !s.koniec; i++) G.graj(s, G.rada(s)); if (s.koniec) continue; const a = G.rada(s), d = { ...s, rece: s.rece.slice() }; Object.defineProperty(d, 'reg', { get() { throw new Error('bot czyta regułę'); } }); Object.defineProperty(d.rece, 1 - s.tura, { get() { throw new Error('bot czyta cudzą rękę'); } }); assert.equal(G.rada(d), a); }
