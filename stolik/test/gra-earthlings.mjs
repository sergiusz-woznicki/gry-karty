// Earthlings!: przygotowanie, przebranie (obcy, maszyna, król), porwanie, figury, ucieczka solo, budzenie, końce, wynik z instrukcji
import assert from 'node:assert/strict'; import G, { UKLADY, cel, kim, punkty, wszystkie, zakres } from '../gry/earthlings.js'; import { K, R, S } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const T = 0, D = 1, H = 2, P = 3, nowa = (z, o = {}) => G.rozdaj(nowyMecz(G, { osob: '1', uklad: 'los', talia: 'odrzucone', ...o }, z), los(z)), I = s => G.ruchy(s).filter(r => r.i !== undefined).map(r => r.i), J = s => G.ruchy(s).map(r => r.j);
// przygotowanie: cztery karty punktów (wyższe czerwone), dwie maszyny (niższe), 16 mieszkańców, po czterech obcych
for (let z = 1; z < 150; z++) { const n = 1 + z % 2, s = nowa(z, { osob: String(n) }); assert.equal(s.m.length, 16); assert.ok(s.m.every(k => [1, 2].includes(S(k)) && R(k) < 11)); assert.ok(s.ma[1] < s.pkt[1] && s.ma[2] < s.pkt[2]); assert.equal(s.pol.length, 12); for (const g of s.g) { assert.equal(g.r.length, 4); assert.ok(wszystkie(g).every(k => [0, 3].includes(S(k)))); } assert.equal(s.rez.length, 18 - 4 * n); if (n === 1) assert.equal(R(s.cel), Math.max(...s.m.map(R))); }
for (const u in UKLADY) { const s = nowa(3, { uklad: u }); assert.deepEqual([s.pkt, s.ma.slice(1, 3)], UKLADY[u]); assert.equal(new Set(G.karty(s)).size, 52); }
// miasto do przykładów: 7♦ na polu 0, reszta znana
const M = [K(D, 7), K(H, 3), K(P, 13), K(D, 10), K(H, 5), K(D, 2), K(H, 9), K(D, 8), K(H, 6), K(D, 5), K(H, 8), K(D, 9), K(H, 2), K(D, 3), K(H, 7), K(D, 6)];
const stan = (r, x = {}, o = {}) => { const s = nowa(7, o); Object.assign(s, { m: M.slice(), l: Array(16).fill(0), pol: [K(T, 12), K(T, 11)], ma: [0, 3, 1, 0], pkt: [6, 9, 10, 7], cel: K(D, 10), tura: 0 }, x); Object.assign(s.g[0], { r, t: [K(T, 1), K(T, 2), K(P, 1), K(P, 2)], o: [], st: [], wid: [], jo: [] }); return s; };
// obcy: tylko ta sama wartość; przykład z instrukcji: czarna 7 udaje czerwoną 7
{ const s = stan([K(P, 7)]); assert.deepEqual(I(s), [0, 14]); G.graj(s, { i: 0 }); assert.equal(s.l[0], 1); assert.deepEqual(J(s), [1, 2, 3, 4, 8, 12], 'rząd i kolumna'); G.graj(s, { j: 2 }); assert.ok(wszystkie(s.g[0]).includes(K(P, 13))); assert.ok(wszystkie(s.g[0]).includes(K(P, 7))); assert.equal(s.m[2], K(T, 11), 'z posterunku w lukę'); assert.ok(!s.m.includes(K(D, 10)), 'zaznaczony uciekł'); assert.ok(s.go.includes(K(D, 10))); assert.equal(s.nr, 1); assert.equal(s.g[0].r.length, 4); assert.ok(!I({ ...s, g: [{ ...s.g[0], r: [K(P, 7)] }] }).includes(0), 'ogłuszonego nie udajesz'); }
// maszyna: 4♦ przy maszynie 3 udaje 4-7; kier 4 przy maszynie 1: 4-5; nigdy mniejszego
{ const s = stan([K(D, 4)]), g = s.g[0]; assert.deepEqual(zakres(s, g, K(D, 4)), [4, 7]); assert.deepEqual(I(s).map(i => R(M[i])).sort(), [5, 5, 6, 6, 7, 7]); assert.deepEqual(zakres(s, g, K(H, 4)), [4, 5]); assert.deepEqual(zakres(s, g, K(T, 4)), [4, 4]); }
// król ±1 (dwa: ±2), także dla obcego; figura nikogo nie udaje
{ const s = stan([K(P, 7), K(H, 13)]), g = s.g[0]; assert.deepEqual(zakres(s, g, K(P, 7)), [6, 8]); g.r.push(K(D, 13)); assert.deepEqual(zakres(s, g, K(P, 7)), [5, 9]); g.r = [K(H, 13), K(D, 12)]; assert.deepEqual(I(s), []); assert.ok(G.ruchy(s).includes('pas')); }
// udaje karta najbliższa wartością
{ const s = stan([K(D, 4), K(P, 7)]); assert.equal(kim(s, s.g[0], 0), K(P, 7)); assert.equal(kim(s, s.g[0], 8), K(D, 4)); }
// dama: dwie karty, każda dama raz; walet: dowolnie wiele, punkty zostają; bez waleta nie wolno
{ const s = stan([K(H, 12), K(D, 9)]); assert.ok(!G.ruchy(s).some(r => r.w)); G.graj(s, { d: K(H, 12) }); assert.equal(s.g[0].r.length, 4); assert.ok(!G.ruchy(s).some(r => r.d)); }
{ const s = stan([K(H, 11), K(D, 9), K(P, 4)]), p = punkty(s, 0); assert.equal(p, 19); G.graj(s, { w: K(D, 9) }); G.graj(s, { w: K(P, 4) }); assert.deepEqual(s.g[0].st, [K(D, 9), K(P, 4)]); assert.equal(punkty(s, 0), p); G.graj(s, { w: K(H, 11) }); assert.ok(!G.ruchy(s).some(r => r.w)); }
// solo: zaznaczony porwany, więc wybór: najpierw figury, bez figur dowolny mieszkaniec
{ const s = stan([K(P, 7)]); G.graj(s, { i: 0 }); G.graj(s, { j: 3 }); assert.equal(s.faza, 'usun'); assert.deepEqual(G.ruchy(s), [{ u: 2 }, { u: 3 }]); G.graj(s, { u: 2 }); assert.equal(s.faza, 'tura'); assert.equal(s.m[2], K(T, 12)); }
{ const m = M.slice(); m[2] = 0; const s = stan([K(P, 7)], { m, pol: [] }); G.graj(s, { i: 0 }); G.graj(s, { j: 3 }); assert.equal(G.ruchy(s).length, 14); }
// solo bez porwania: i tak ktoś ucieka
{ const s = stan([K(P, 10), K(H, 12)]); s.m[3] = K(D, 1); s.cel = K(H, 9); assert.deepEqual(I(s), []); G.graj(s, 'pas'); assert.ok(s.go.includes(K(H, 9))); assert.equal(s.nr, 1); }
// luka nie przerywa rzędu; wszyscy śpią: budzą się
{ const m = Array(16).fill(0); m[0] = K(D, 7); m[3] = K(H, 3); m[12] = K(H, 5); m[13] = K(D, 2); const s = stan([K(P, 7)], { m, pol: [], cel: K(D, 7), l: m.map((k, i) => i ? 1 : 0) }); G.graj(s, { i: 0 }); assert.deepEqual(J(s), [3, 12]); G.graj(s, { j: 3 }); assert.ok(!s.m.includes(K(D, 7))); assert.ok(!s.l.some(Boolean)); assert.ok(!s.koniec); }
// koniec solo: żaden mieszkaniec nie ma nikogo w rzędzie ani kolumnie
{ const m = Array(16).fill(0); m[0] = K(D, 7); m[1] = K(H, 3); m[6] = K(H, 5); const s = stan([K(P, 7)], { m, pol: [], cel: K(D, 7) }); G.graj(s, { i: 0 }); G.graj(s, { j: 1 }); assert.ok(s.koniec); }
// we dwoje: nikt nie ucieka; obaj bez porwania: budzenie, a przy pustym posterunku koniec
{ const s = stan([K(P, 10)], { cel: 0, pas: 1 }, { osob: '2' }); s.m[3] = K(D, 1); s.l[5] = 1; G.graj(s, 'pas'); assert.equal(s.go.length, 0); assert.ok(!s.l.some(Boolean)); assert.ok(!s.koniec); assert.equal(s.tura, 1); const q = stan([K(P, 10)], { cel: 0, pas: 1, pol: [] }, { osob: '2' }); q.m[3] = K(D, 1); G.graj(q, 'pas'); assert.ok(q.koniec); }
// przykład punktacji z instrukcji: 84
{ const s = stan([], { pkt: [6, 9, 10, 7] }); Object.assign(s.g[0], { t: [K(D, 5), K(H, 5), K(D, 7), K(D, 8)], o: [K(H, 9), K(H, 10), K(T, 13), K(P, 3)], st: [K(H, 13), K(H, 11), K(P, 12), K(P, 11)] }); assert.equal(punkty(s, 0), 84); }
// premia dla drugiego gracza; próg dobrego wyniku solo
{ const s = nowa(4, { osob: '2' }); assert.equal(punkty(s, s.zacz), 0); assert.equal(punkty(s, 1 - s.zacz), 3); assert.equal(cel(nowa(1, { uklad: 'zwykly' })), 90); const q = nowa(2); assert.equal(cel(q), 40 + 2 * q.pkt.reduce((a, b) => a + b)); }
console.log('earthlings: zasady OK');
