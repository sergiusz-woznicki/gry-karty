import assert from 'node:assert/strict'; import G from '../gry/duel52.js'; import { K } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const [C, D] = [0, 1], nowe = () => G.rozdaj(nowyMecz(G, { gra: 'zwykla' }, 1), los(4)), karta = (s, t, p, k, o = {}) => { const c = { u: s.uid++, k, odk: true, widzi: [0, 1], dmg: 0, atak: 0, baza: false, tura: -1, ...o }; s.tory[t][p].push(c); return c; };
// rozdanie: po 5 na ręce, 6 bazowych, 10 odpada; rozpoczynający dobiera i ma 2 akcje
let s = nowe(); assert.deepEqual([s.rece[s.tura].length, s.rece[1 - s.tura].length, s.zabrane.length, s.talia.length, s.akcji], [6, 5, 10, 25, 2]); assert.equal(G.karty(s).length, 52);
// atak: 2 życia; 8 oddaje 1; 9 ignoruje 8
s = nowe(); s.tura = 0; s.akcji = 3; let a = karta(s, 0, 0, K(C, 5)), b = karta(s, 0, 1, K(C, 8)); G.graj(s, { a: a.u, c: b.u }); assert.equal(a.dmg, 1); assert.equal(b.dmg, 1); a = karta(s, 0, 0, K(C, 9)); G.graj(s, { a: a.u, c: b.u }); assert.equal(a.dmg, 0); assert.ok(!s.tory[0][1].includes(b));
// walet: najpierw on; para zadaje 2
s = nowe(); s.tura = 0; s.akcji = 3; a = karta(s, 1, 0, K(C, 4)); const a2 = karta(s, 1, 0, K(D, 4)); b = karta(s, 1, 1, K(C, 11)); karta(s, 1, 1, K(C, 7)); assert.ok(G.ruchy(s).every(r => !(r.a === a.u) || r.c === b.u)); G.graj(s, { p: [a.u, a2.u], c: b.u }); assert.equal(b.dmg, 2); assert.ok(s.tory[1][1].includes(b));
// zakryta trójka wraca odkryta; szóstka zamraża tor
s = nowe(); s.tura = 0; s.akcji = 3; a = karta(s, 2, 0, K(C, 5)); b = karta(s, 2, 1, K(C, 3), { odk: false, widzi: [1], dmg: 1 }); G.graj(s, { a: a.u, c: b.u }); assert.ok(b.odk && b.dmg === 0 && s.tory[2][1].includes(b));
const six = karta(s, 2, 0, K(C, 6), { odk: false, widzi: [0] }); G.graj(s, { o: six.u }); assert.equal(s.zamr[1][2], 1);
// as daje akcję
s = nowe(); s.tura = 0; s.akcji = 3; a = karta(s, 0, 0, K(C, 14), { odk: false, widzi: [0] }); G.graj(s, { o: a.u }); assert.equal(s.akcji, 3);
