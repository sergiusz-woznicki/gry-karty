import assert from 'node:assert/strict'; import G, { bije, lepsza, meldunki, uklady } from '../gry/galapagos.js'; import { K, R } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const [T, C, H, P] = [0, 1, 2, 3], nowa = (z = 1) => G.rozdaj(nowyMecz(G, { do: 1 }, z), los(z + 5)), suma = (h, a) => meldunki(h, a).reduce((x, y) => x + y.n, 0), ciag = (c, a, b) => { const t = []; for (let r = a; r <= b; r++) t.push(K(c, r)); return t; };
// licytacja: wyższa, potem kolor, barwa, ♠♥ przeciw ♣♦ (przykład z zasad: 6♥, W♠ bije W♣)
assert.equal(lepsza(K(T, 9), K(P, 8), K(P, 2)), 0); assert.equal(lepsza(K(P, 11), K(T, 11), K(H, 6)), 0); assert.equal(lepsza(K(T, 11), K(P, 11), K(H, 6)), 1); assert.equal(lepsza(K(P, 11), K(H, 11), K(H, 6)), 1); assert.equal(lepsza(K(P, 11), K(C, 11), K(H, 6)), 1); assert.equal(lepsza(K(H, 5), K(C, 5), K(T, 6)), 1); for (let t = 0; t < 4; t++) for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) if (a !== b) assert.equal(lepsza(K(a, 9), K(b, 9), K(t, 2)), 1 - lepsza(K(b, 9), K(a, 9), K(t, 2)));
// meldunki: 3 10, 4 20, 5 50, 6 60, 13 130; as z obu stron, bez zawijania
for (const [n, x] of [[2, 0], [3, 10], [4, 20], [5, 50], [6, 60]]) assert.equal(suma(ciag(H, 5, 4 + n), T), x); assert.equal(suma(ciag(H, 2, 14), T), 130); assert.equal(suma([K(P, 12), K(P, 13), K(P, 14), K(P, 2)], T), 10); assert.equal(suma([K(P, 12), K(P, 13), K(P, 14), K(P, 2), K(P, 3)], T), 20);
// trójka 15, 30 gdy brakuje karty w atucie; czwórki 40, trójki 60, dwójki 80; karta naraz w obu rodzajach
{ const t = r => [C, H, P].map(c => K(c, r)); assert.deepEqual([suma(t(8), T), suma(t(8), H)], [30, 15]); const q = r => [T, C, H, P].map(c => K(c, r)); assert.deepEqual([9, 14, 3, 2].map(r => suma(q(r), T)), [40, 40, 60, 80]); assert.equal(suma([...t(8), K(H, 9), K(H, 10)], P), 25); }
// lewy: własne atuty; atut przeciwnika bije tylko wyższy
assert.equal(bije(K(H, 5), K(H, 6), T, P), true); assert.equal(bije(K(H, 14), K(P, 2), T, P), true); assert.equal(bije(K(H, 5), K(C, 14), T, P), false); assert.equal(bije(K(T, 7), K(P, 7), T, P), false); assert.equal(bije(K(T, 7), K(P, 8), T, P), true);
// zrzut: ten sam rodzaj i liczba, wyżej; as po obu stronach; kolory dowolne
{ const h = [K(T, 14), K(C, 2), K(H, 3), K(P, 9), K(T, 9), K(C, 10), K(H, 11)], ile = (t, n, p) => uklady(h, p).filter(u => u.t === t && u.n === n).length; assert.deepEqual([ile('x', 1), ile('x', 2), ile('s', 3)], [7, 1, 3]); assert.equal(uklady(h, { t: 's', n: 3, r: 3 }).length, 2); assert.equal(uklady(h, { t: 'x', n: 2, r: 9 }).length, 0); assert.equal(uklady(h, { t: 'x', n: 1, r: 10 }).length, 2); }
// wybór: biorę odkrytą albo oddaję; przeciwnik dostaje drugą
for (const co of ['biore', 'oddaje']) { const s = nowa(3), [a, b] = s.stos; G.graj(s, s.rece[0][0]); G.graj(s, s.rece[1][0]); const w = s.tura; assert.deepEqual(G.ruchy(s), ['biore', 'oddaje']); G.graj(s, co); assert.ok(s.rece[co === 'biore' ? w : 1 - w].includes(a)); assert.ok(s.rece[co === 'biore' ? 1 - w : w].includes(b)); assert.deepEqual([s.rece[0].length, s.rece[1].length, s.lic[0].length, s.stos.length], [13, 13, 1, 24]); }
// lewy 7:6 to 70:30, 8:5 to 40:50; setka po lewach +50, po meldunkach +100, obaj naraz: nic
const lewy = (l0, pkt = [0, 0]) => { const s = nowa(); s.faza = 'lewy'; s.atu = [H, H]; s.pkt = pkt; s.lic = [[K(P, 9)], [K(P, 10), K(C, 4)]]; s.lewy = [l0 - 1, 13 - l0]; s.rece = [[K(H, 14)], [K(H, 2)]]; s.tura = 0; G.graj(s, K(H, 14)); G.graj(s, K(H, 2)); return s; };
assert.deepEqual(lewy(7).cz[1], [70, 30]); assert.deepEqual(lewy(8).cz[1], [40, 50]); assert.deepEqual(lewy(7, [30, 0]).pkt, [150, 30]); assert.deepEqual(lewy(7, [30, 70]).pkt, [100, 100]);
const meld = B => { const s = nowa(); s.faza = 'atut'; s.stos = []; s.ostatni = s.tura = 1; s.rece = [ciag(H, 2, 14), B]; G.graj(s, 'atu0'); G.graj(s, 'atu0'); return s; }; { const s = meld(ciag(P, 5, 7)); assert.deepEqual([s.pkt, s.pr, s.tura, s.faza], [[230, 10], 0, 1, 'lewy']); assert.deepEqual(meld(ciag(P, 2, 14)).pkt, [130, 130]); }
// zrzut: zaczyna zwycięzca ostatniej lewy, 10 za kartę przeciwnika, setka +30
{ const s = lewy(7, [10, 0]); assert.deepEqual([s.faza, s.tura, s.pkt], ['zrzut', 0, [80, 30]]); G.graj(s, G.ruchy(s)[0]); assert.deepEqual([s.koniec, s.pkt, s.cz[2]], [true, [130, 30], [20, 0]]); }
// pas: drugi zaczyna od nowa
{ const s = lewy(7); s.lic = [[K(P, 9), K(P, 4)], [K(P, 10), K(C, 4)]]; G.graj(s, G.ruchy(s).find(r => r.k[0] === K(P, 9))); assert.ok(G.ruchy(s).includes('pas')); G.graj(s, 'pas'); assert.deepEqual([s.tura, s.pod], [0, null]); assert.ok(!G.ruchy(s).includes('pas')); }
// partia do 1000: krotność wg wyniku przegranego
{ const t = p => G.koniecMeczu({ o: { do: 1000 }, nr: 5, punkty: p }); assert.equal(t([990, 900]), null); assert.deepEqual([[1100, 1000], [1100, 999], [1100, 749], [1100, 499]].map(p => (t(p).tekst.split(', ')[1] || '')), ['', 'podwójna', 'potrójna', 'poczwórna']); }
// całe rozdania: po licytacji 13 i 13
for (let z = 1; z < 30; z++) { const s = nowa(z), l = los(z); let byl = 0; while (!s.koniec) { if (s.faza === 'atut' && !byl++) assert.deepEqual([...s.rece, ...s.lic].map(t => t.length), [13, 13, 13, 13]); G.graj(s, G.szybki(s, G.ruchy(s), l)); } assert.equal(s.lewy[0] + s.lewy[1], 13); }
console.log('galapagos: zasady OK');
