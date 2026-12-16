import assert from 'node:assert/strict'; import G, { uklady, punktyKat } from '../gry/pikieta.js'; import { K, talia, bez } from '../wspolne/karty.js'; import { nowyMecz } from '../wspolne/stol.js'; import { los } from '../wspolne/los.js';
const [C, D, H, P] = [0, 1, 2, 3], ciag = (c, a, b) => { const t = []; for (let r = a; r <= b; r++) t.push(K(c, r)); return t; }, pkt = h => uklady(h).map((u, c) => u.length ? punktyKat(c, u) : 0);
// wartości układów: 3 3, 4 4, 5 15, 6 16, 8 18; trójka 3, czwórka 14; dziewiątki się nie liczą
for (const [n, x] of [[3, 3], [4, 4], [5, 15], [6, 16], [8, 18]]) assert.equal(pkt(ciag(H, 7, 6 + n))[1], x); assert.equal(pkt([C, D, H, P].map(c => K(c, 14)))[2], 14); assert.equal(pkt([C, D, H].map(c => K(c, 10)))[2], 3); assert.equal(pkt([C, D, H, P].map(c => K(c, 9)))[2], 0);
assert.deepEqual(pkt([...ciag(H, 12, 14), ...ciag(C, 7, 10)]), [4, 7, 0]); assert.equal(uklady([K(H, 14), K(H, 13), K(H, 10), K(H, 9), K(H, 7)])[0][0].w, 47); // wygrany liczy wszystkie sekwensy; as 11, figury 10
// ustawione rozdanie: ręce po wymianie jednej karty
function ust(A, B, wersja = 'klas') { const s = G.rozdaj(nowyMecz(G, { wersja }, 1), los(3)), a = s.starszy, r = bez(talia(7), [...A, ...B]); s.biala = [false, false]; s.dek = [0, 0]; const oa = r.pop(), ob = r.pop(); s.rece[a] = [...A.slice(1), oa]; s.rece[1 - a] = [...B.slice(1), ob]; s.talon = [A[0], B[0], ...r]; G.graj(s, { o: [oa] }); assert.equal(s.widzi.length, 4); assert.equal(s.widzi[0], B[0]); G.graj(s, { o: [ob] }); assert.ok(s.wie[a].some(x => x.k === B[0])); return [s, a, 1 - a]; }
const X = [...ciag(H, 7, 14), K(P, 14), K(C, 14), K(D, 14), K(P, 7)], Y = [...ciag(P, 8, 11), ...ciag(C, 7, 9), ...ciag(D, 7, 9), K(C, 11), K(D, 11)];
// starszy: kolor 8 + sekwens 18 + czwórka asów 14 = 40, młodszy nic: repik 60 po pierwszej karcie; wyjście 1
let [s, a, b] = ust(X, Y); assert.deepEqual([s.dek[a], s.dek[b], s.prem[a]], [40, 0, 0]); G.graj(s, K(H, 14)); assert.deepEqual([s.repik, s.prem[a], s.gra[a], s.pik], [a, 60, 1, false]);
[s, a, b] = ust(X, Y, 'prosta'); G.graj(s, K(H, 14)); assert.equal(s.prem[a], 0);
// młodszy z tym samym: punkty i repik dopiero po pierwszej karcie starszego (jego punkt za wyjście nie przeszkadza)
[s, a, b] = ust(Y, X); assert.deepEqual([s.dek[a], s.dek[b]], [0, 0]); G.graj(s, K(P, 11)); assert.deepEqual([s.dek[b], s.repik, s.prem[b], s.gra[a]], [40, b, 60, 1]);
// pik: 8 + 16 bez repiku (młodszy nic nie ma), potem wyjścia i lewy do 30
const X2 = [...ciag(H, 9, 14), K(P, 14), K(P, 13), K(P, 12), K(C, 14), K(C, 10), K(D, 8)], Y2 = [K(H, 7), K(H, 8), K(P, 7), K(P, 8), K(P, 10), K(C, 7), K(C, 8), K(C, 11), K(D, 9), K(D, 10), K(D, 12), K(D, 13)]; [s, a, b] = ust(X2, Y2);
assert.equal(s.dek[a], 6 + 16 + 3 + 3); for (const k of [K(H, 14), K(H, 7)]) G.graj(s, k); assert.equal(s.pik, false); G.graj(s, K(H, 13)); assert.deepEqual([s.gra[a], s.dek[b], s.pik, s.prem[a]], [2, 0, true, 30]);
// lewy do końca: wyjście 1, wzięcie z cudzego wyjścia 1, ostatnia 1; więcej lew 10, wszystkie 40
while (!s.koniec) { const L = G.ruchy(s); G.graj(s, s.tura === a ? L.reduce((x, y) => (y & 15) > (x & 15) ? y : x) : L[0]); } assert.equal(s.gra[0] + s.gra[1] >= 13, true); assert.equal(s.karty[s.lewy[0] > 6 ? 0 : 1], Math.max(...s.lewy) === 12 ? 40 : Math.max(...s.lewy) > 6 ? 10 : 0);
// partia: 6 rozdań, remis gra dalej do 8; rubikon z przykładu pagata: 99 : 120 daje 319, 101 : 120 daje 119
const M = (p, nr = 6, wersja = 'klas') => G.koniecMeczu({ o: { wersja }, punkty: p, nr }); assert.match(M([120, 99]).tekst, /319/); assert.match(M([101, 120]).tekst, /119/); assert.doesNotMatch(M([120, 99], 6, 'prosta').tekst, /319/); assert.deepEqual([M([5, 4], 5), M([90, 90]), M([95, 90], 7)], [null, null, null]); assert.equal(M([90, 90], 8).wygrana, null);
// wymiana: starszy 1-5, młodszy do tylu, ile zostało
s = G.rozdaj(nowyMecz(G, { wersja: 'klas' }, 1), los(9)); assert.equal(G.ruchy(s).length, 12 + 66 + 220 + 495 + 792); G.graj(s, { o: s.rece[s.tura].slice(0, 5) }); assert.equal(Math.max(...G.ruchy(s).map(r => r.o.length)), 3);
