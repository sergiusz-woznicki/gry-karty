import assert from 'node:assert/strict'; import G, { meldunki } from '../gry/bezik.js'; import { K, DRUGA } from '../wspolne/karty.js';
const [C, D, H, P] = [0, 1, 2, 3], st = o => ({ rece: [[], []], lewa: [], ost: null, tura: 0, lewy: [0, 0], braki: [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0]], zeszlo: [], pauza: 0, koniec: false, pin: false, klas: true, faza: 'meld', talon: [K(C, 8), K(C, 9), K(D, 8), K(H, 9)], odkryta: K(H, 9), atu: H, n: 8, uzyte: {}, rodzaje: [[], []], meld: [0, 0], oczka: [0, 0], koncowka: [0, 0], wie: [[], []], log: [], ...o });
const ma = (s, p = 0) => Object.fromEntries(meldunki(s, p).map(m => [m.id, m.pkt]));
// bezik: wartości; para w atu 40, sekwens 250, cztery dowolne tej samej rangi
let s = st({ rece: [[14, 10, 13, 12, 11].map(r => K(H, r)).concat(K(P, 12), K(D, 11)), []] }); assert.deepEqual(ma(s), { s: 250, b: 40, p2: 40 });
s = st({ rece: [[K(C, 14), K(C, 14) + DRUGA, K(D, 14), K(P, 14)], []] }); assert.deepEqual(ma(s), { 414: 100 }); assert.deepEqual(ma(st({ ...s, pin: true })), {}); // pinochle: cztery różne kolory
// sekwens z kart pary atu: bezik pełne 250, pinochle 110; odwrotnie (para z sekwensu) nie
for (const [pin, x] of [[false, 250], [true, 110]]) { s = st({ pin, rece: [[14, 10, 13, 12, 11].map(r => K(H, r)), [K(C, 10)]] }); G.graj(s, 'mp2'); assert.deepEqual([s.meld[0], s.rece[0].length, s.talon.length, s.faza], [40, 6, 2, 'gra']); assert.deepEqual(ma(s), { s: x }); s.faza = 'meld'; G.graj(s, 'ms'); assert.equal(s.meld[0], 40 + x); assert.deepEqual(ma(s), {}); }
// podwójny bezik po pojedynczym: bezik 500, pinochle 260; dama z bezika wchodzi do czterech dam
for (const [pin, x] of [[false, 500], [true, 260]]) { s = st({ pin, rece: [[K(P, 12), K(D, 11), K(D, 11) + DRUGA, K(C, 12), K(D, 12), K(H, 12)], [K(C, 10)]] }); G.graj(s, 'mb'); assert.deepEqual(ma(s), { 412: 60 }); s.rece[0].push(K(P, 12) + DRUGA); assert.equal(ma(s).B, x); }
// siódemka atu: 10 i wymiana na odkrytą; przeciwnik wie, co wzięto; odkrytą na końcu bierze przegrany
s = st({ rece: [[K(H, 7), K(C, 14)], [K(C, 10), K(C, 11)]], talon: [K(D, 8), K(H, 13)], odkryta: K(H, 13) }); G.graj(s, 'm7'); assert.equal(s.meld[0], 10); assert.ok(s.rece[0].includes(K(H, 13)) && s.rece[0].includes(K(D, 8)) && s.rece[1].includes(K(H, 7))); assert.deepEqual(s.wie[1], [{ p: 0, k: K(H, 13) }]); assert.equal(s.talon.length, 0);
// lewa: ta sama karta nie bije; A i 10 po 10; ostatnia lewa 10; bez oczek liczą się tylko lewy końcówki
s = st({ faza: 'gra', rece: [[K(C, 10)], [K(C, 10) + DRUGA]], talon: [], odkryta: null }); G.graj(s, K(C, 10)); G.graj(s, K(C, 10) + DRUGA); assert.deepEqual([s.koniec, s.oczka, s.lewy, s.koncowka], [true, [30, 0], [1, 0], [1, 0]]);
// końcówka ścisła: bij w kolorze, bez koloru przebij; przy talonie wolno wszystko
for (const [talon, L] of [[[], [K(C, 14)]], [[K(D, 8), K(H, 9)], [K(C, 14), K(C, 9), K(H, 8)]]]) { s = st({ faza: 'gra', talon, rece: [[K(C, 10)], [K(C, 14), K(C, 9), K(H, 8)]] }); G.graj(s, K(C, 10)); assert.deepEqual(G.ruchy(s), L); }
// bez oczek: każdy rodzaj meldunku raz
s = st({ klas: false, rece: [[K(C, 13), K(C, 12), K(P, 13), K(P, 12)], [K(C, 10)]] }); assert.deepEqual(ma(s), { p0: 1, p3: 1 }); G.graj(s, 'mp0'); assert.deepEqual([s.meld[0], ma(s)], [1, {}]);
// koniec gry: bezik do 1000, pinochle do 1200, bez oczek 4 rozdania
const M = (gra, wersja, punkty, nr) => !!G.koniecMeczu({ o: { gra, wersja }, punkty, nr }); assert.deepEqual([M('bezik', 'klas', [1000, 3], 2), M('pinochle', 'klas', [1190, 3], 2), M('bezik', 'bez', [9, 3], 3), M('bezik', 'bez', [9, 3], 4)], [true, false, false, true]);
