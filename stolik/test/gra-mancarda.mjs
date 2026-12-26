// Mancarda Rummy: meldunki, damy i króle w stosie, ruch kolorem i mankalą, figury, joker, zakaz odsyłania, dobieranie, koniec, składanie ruchu etapami
import assert from 'node:assert/strict'; import G, { meld, pelne, zbior, zwyciezca } from '../gry/mancarda.js'; import { DRUGA, K } from '../wspolne/karty.js'; import { klucz } from '../wspolne/bot.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const J = K(4, 1), J2 = K(4, 2), nowe = (z = 1, o = {}) => { const m = nowyMecz(G, { cel: 'talia', ...o }, 1); m.start = 0; return G.rozdaj(m, los(z)); };
// stół z podanymi stosami (reszta: dwójki i dziewiątki na zmianę, nic się nie składa)
const uloz = (P, x = {}) => { const s = nowe(); s.p = Array.from({ length: 12 }, (_, i) => P[i] || [K(i % 4, i % 2 ? 9 : 2)]); s.rece = [[K(0, 6)], [K(1, 6)]]; return Object.assign(s, x); }, jest = (s, r) => pelne(s).some(x => klucz(x) === klucz(r));
{ const s = nowe(); assert.equal(G.talia.length, 108); assert.equal(new Set(G.talia).size, 108); assert.deepEqual([s.t.length, s.rece[0].length, s.p.length, s.tura], [84, 6, 12, 0]); }
// meldunki
assert.ok(meld(K(1, 7), K(2, 7), K(1, 7) + DRUGA) && meld(K(2, 7), K(2, 5), K(2, 6)) && meld(K(2, 1), K(2, 2), K(2, 3)) && meld(K(2, 13), K(2, 1), K(2, 12))); assert.ok(!meld(K(2, 13), K(2, 1), K(2, 2)) && !meld(K(2, 5), K(1, 6), K(2, 7)) && !meld(K(2, 5), K(2, 5) + DRUGA, K(2, 6)));
assert.ok(meld(J, K(2, 5), K(2, 7)) && meld(J, K(2, 5), K(1, 5)) && meld(J, J2, J + DRUGA)); assert.ok(!meld(J, J2, K(2, 5)) && !meld(J, K(2, 5), K(2, 8)));
// dama i król między kartami meldunku albo na nim nie przeszkadzają, inna karta tak
assert.deepEqual(zbior([K(0, 5), K(1, 5), K(3, 12), K(2, 5), K(3, 13)]), [0, 1, 3]); assert.equal(zbior([K(0, 5), K(1, 5), K(3, 10), K(2, 5)]), null); assert.equal(zbior([K(0, 5), K(1, 5)]), null);
// pojedyncza karta: ♠ 1, ♥ 2, ♣ 3, ♦ 4 pola, w obie strony, w koło; cudzego stosu nie ruszysz
{ const s = uloz({ 0: [K(3, 4)], 1: [K(2, 4)], 2: [K(0, 8)], 3: [K(1, 8)] }); for (const [i, n] of [[0, 1], [1, 2], [2, 3], [3, 4]]) for (const d of [1, -1]) { const t = structuredClone(s), k = t.p[i][0], c = (i + d * n + 12) % 12; assert.ok(jest(t, { s: i, d })); G.graj(t, { s: i, d }); assert.equal(t.p[c].at(-1), k); assert.equal(t.p[i].length, 1); } assert.ok(!pelne(s).some(r => r.s > 5 || r.m > 5 || r.i > 5)); }
// mankala: kolejność dowolna, po jednej na stos; puste pole z talii
{ const a = K(0, 3), b = K(1, 10), c = K(2, 8), s = uloz({ 4: [a, b, c] }); G.graj(s, { m: 4, d: 1, o: [b, c, a] }); assert.deepEqual([s.p[5].at(-1), s.p[6].at(-1), s.p[7].at(-1)], [b, c, a]); assert.equal(s.p[4].length, 1); assert.equal(s.t.length, 82); assert.equal(s.tura, 1); }
// meldunek tylko z własnego rzędu; ręka uzupełniana po zebraniu
{ const s = uloz({ 0: [K(0, 7), K(1, 7)], 11: [K(0, 7) + DRUGA, K(1, 7) + DRUGA, K(3, 7)] }, { rece: [[K(2, 7)], [K(1, 6)]] }); G.graj(s, { h: K(2, 7), i: 0 }); assert.equal(s.zeb[0].length, 3); assert.equal(s.zeb[1].length, 0); assert.equal(s.p[11].length, 3); assert.equal(s.rece[0].length, 1); assert.equal(s.t.length, 82); }
// walet przeskakuje; dama bierze z naprzeciwka, chyba że leży tam król; król wyłożony po drodze też broni
{ const w = K(3, 11), s = uloz({}, { rece: [[w], []] }); assert.ok(jest(s, { h: w, i: 2, f: 0 })); G.graj(s, { h: w, i: 2, f: 1 }); assert.equal(s.p[9].at(-1), w); assert.equal(s.p[2].length, 1);
  const q = K(3, 12), t = uloz({ 9: [K(0, 5), K(1, 5)], 8: [K(1, 13), K(0, 5)] }, { rece: [[q], []] }); assert.ok(jest(t, { h: q, i: 3 }) && !jest(t, { h: q, i: 3, f: 1 })); G.graj(t, { h: q, i: 2, f: 1 }); assert.deepEqual(t.p[2].slice(-2), [q, K(1, 5)]); assert.deepEqual(t.p[9], [K(0, 5)]);
  const u = uloz({ 4: [K(0, 4), K(1, 13), q] }); assert.ok(jest(u, { m: 4, d: 1, o: [K(1, 13), q] })); assert.ok(!jest(u, { m: 4, d: 1, o: [K(1, 13), q], f: 1 })); }
// joker nie idzie sam: zamiana z wierzchnią kartą dowolnego stosu
{ const s = uloz({ 1: [K(0, 4), J] }); assert.ok(!pelne(s).some(r => r.s === 1)); const x = s.p[8].at(-1); G.graj(s, { j: 1, q: 8 }); assert.equal(s.p[8].at(-1), J); assert.equal(s.p[1].at(-1), x); }
// karty przysłanej przez rywala pojedynczym ruchem nie wolno od razu odesłać tam, skąd przyszła
{ const k = K(3, 4), s = uloz({ 5: [K(0, 3), k] }); G.graj(s, { s: 5, d: 1 }); assert.equal(s.p[6].at(-1), k); assert.ok(!jest(s, { s: 6, d: -1 }) && jest(s, { s: 6, d: 1 })); G.graj(s, { h: K(1, 6), i: 9 }); G.graj(s, { h: s.rece[0][0], i: 0, ...(pelne(s).find(r => r.h === s.rece[0][0] && r.i === 0).f === undefined ? {} : { f: 0 }) }); assert.ok(jest(s, { s: 6, d: -1 })); }
// koniec: ostatnia karta talii, przy remisie wygrywa ten, kto ją dobrał; 7 meldunków; 20 ruchów bez dobierania
{ const s = uloz({}, { t: [K(0, 10)] }); G.graj(s, { h: K(0, 6), i: 0 }); assert.ok(s.koniec); assert.equal(zwyciezca(s), 0); assert.deepEqual(G.wynik(s).punkty, [0, 0]);
  const t = nowe(1, { cel: '7' }); t.zeb[0] = Array(18).fill(J); t.p[0] = [K(0, 7), K(1, 7)]; t.rece[0][0] = K(2, 7); G.graj(t, { h: K(2, 7), i: 0 }); assert.ok(t.koniec && t.t.length === 84); assert.equal(zwyciezca(t), 0);
  const u = uloz({ 0: [K(0, 2), K(3, 4)] }, { cisza: 19, rece: [[8, 9, 10, 4, 5, 3], [K(1, 6)]] }); G.graj(u, { s: 0, d: 1 }); assert.ok(u.koniec); }
// etapy: każdy pełny ruch da się złożyć i daje to samo co ruch w całości; „Od nowa” nic nie zmienia
for (let z = 0; z < 6; z++) { const l = los(z), s = nowe(z); for (let n = 0; n < 60 && !s.koniec; n++) { const L = pelne(s), r = L[Math.floor(l() * L.length)], a = structuredClone(s), b = structuredClone(s); assert.equal(new Set(L.map(klucz)).size, L.length); G.graj(a, r); let e = 0; while (b.tur === s.tur) { const M = G.ruchy(b), c = b.wyb.map(klucz), dobry = M.find(x => x !== 'wroc' && (y => { const t = structuredClone(b); G.graj(t, x); return t.tur > b.tur ? klucz(t.p) === klucz(a.p) && klucz(t.rece) === klucz(a.rece) && klucz(t.zeb) === klucz(a.zeb) : G.bot.ruchy(t).some(v => klucz(v) === klucz(r)); })()); assert.ok(dobry, `etap ${c} ruchu ${klucz(r)}`); assert.equal(G.bot.ruchy(b).some(v => klucz(v) === klucz(r)), true); G.graj(b, dobry); assert.ok(e++ < 8); } const p = structuredClone(s); G.graj(p, G.ruchy(p)[0]); if (p.tur === s.tur) { G.graj(p, 'wroc'); assert.deepEqual(p, s); } G.graj(s, r); } }
console.log('mancarda: zasady OK');
