// Sandcastle Solitaire (Austin Palmer, 2023), solo, PROTOTYP zasad i pierwszy bot. node sim/sandcastle.mjs [partii] [prób na ruch] [czego nie robi: odwraca|ile|kolumna|-] [ziarno]
// Zasady (_ref/zasady/nieznane/pdf/sandcastle.pdf, tylko obraz): dobierz 1-7 kart, wolno raz odwrócić ich kolejność, pierwsza na niepustą kolumnę, każda następna na sąsiednią, cały czas w jedną stronę (też na puste i zawalone).
// Kolumna stoi, gdy karta jest wyższa od poprzedniej odkrytej albo w tym samym kolorze; inaczej cała się zakrywa. Potem przypływ: z talii odpada połowa liczby stojących kolumn (w górę), brakujące z odkrytych kart zamku. Talia pusta na koniec tury: wygrana, gdy odkrytych jest więcej niż odrzuconych.
// Stan: k: kolumny [{ r, c: wierzch, n: ile odkrytych }] (n = 0 zawalona), t: talia, o: ile odrzuconych. Dekoracji (wariant) i jokerów nie ma.
import { los, tasuj } from '../stolik/wspolne/los.js';
const nowa = l => ({ k: [], t: tasuj([...Array(52).keys()], l), o: 0 }), R = x => x % 13 + 1, C = x => x / 13 | 0, odkr = k => k.reduce((a, x) => a + x.n, 0), kopia = s => ({ k: s.k.slice(), t: s.t.slice(), o: s.o });
function poloz(k0, h, st, kier) { const k = k0.slice(); let i = st; for (const x of h) { if (i < 0) { k.unshift({ r: 0, c: 0, n: 0 }); i = 0; } else if (i >= k.length) k.push({ r: 0, c: 0, n: 0 }); const q = k[i]; k[i] = !q.n || R(x) > q.r || C(x) === q.c ? { r: R(x), c: C(x), n: q.n + 1 } : { r: 0, c: 0, n: 0 }; i += kier; } return k; }
const jakosc = k => { let v = 0, st = 0; for (const x of k) if (x.n) { st++; const p = (4 * (13 - x.r) + x.r - 1) / 52; v += x.n * (.75 + .25 * p) + p * .6; } return v - st * .25; };
const ukladania = (k, h, bez) => { const L = []; for (const g of bez === 'odwraca' || h.length < 2 ? [h] : [h, h.slice().reverse()]) for (let i = 0; i < Math.max(1, k.length); i++) for (const d of h.length > 1 ? [1, -1] : [1]) L.push(poloz(k, g, i, d)); return L; };
function przyplyw(s) { let m = Math.ceil(s.k.filter(x => x.n).length / 2); const z = Math.min(m, s.t.length); s.t.length -= z; s.o += z; m -= z; if (m) { s.zabr = m; s.o += m; } }
const najl = (L, l) => { let b = null, bv = -99; for (const k of L) { const v = jakosc(k) + l() * .2; if (v > bv) { bv = v; b = k; } } return b; };
function dograj(s, l) { while (s.t.length) { const n = Math.min(s.t.length, 3 + Math.floor(l() * 4)); s.k = najl(ukladania(s.k, s.t.splice(-n)), l); przyplyw(s); } return odkr(s.k) - (s.zabr || 0) - s.o; }
const wart = x => (x > 0 ? 1 : 0) + x * .01;
export function partia(z, prob, bez) {
  const l = los(z), s = nowa(l), hist = Array(8).fill(0); let tur = 0, zaw = 0, wyb = 0;
  while (s.t.length) {
    tur++; const mx = Math.min(7, s.t.length); let n = Math.min(4, mx); if (bez !== 'ile' && prob) { let bv = -99; for (let m = 1; m <= mx; m++) { let v = 0; for (let i = 0; i < prob; i++) { const d = kopia(s); tasuj(d.t, l); d.k = najl(ukladania(d.k, d.t.splice(-m), bez), l); przyplyw(d); v += wart(dograj(d, l)); } if (v > bv) { bv = v; n = m; } } } else if (bez === 'losowy') n = 1 + Math.floor(l() * mx);
    hist[n]++; const h = s.t.splice(-n); let L = ukladania(s.k, h, bez); wyb += L.length; if (bez === 'losowy' || bez === 'kolumna') s.k = L[Math.floor(l() * L.length)]; else if (!prob) s.k = najl(L, l); else { L = L.map(k => ({ k, v: jakosc(k) })).sort((a, b) => b.v - a.v).slice(0, 6); let bv = -99, b; for (const x of L) { let v = 0; for (let i = 0; i < prob; i++) { const d = { k: x.k.slice(), t: tasuj(s.t.slice(), l), o: s.o }; przyplyw(d); v += wart(dograj(d, l)); } if (v > bv) { bv = v; b = x.k; } } s.k = b; } const przed = odkr(s.k); zaw += s.k.filter(x => !x.n).length > 0; przyplyw(s);
  }
  return { x: odkr(s.k) - (s.zabr || 0) - s.o, tur, hist, wyb: wyb / tur, kol: s.k.length };
}
const [, , N = 200, prob = 40, bez = '-', Z = 1] = process.argv, X = Array.from({ length: +N }, (_, i) => partia(Z * 1e5 + i, +prob, bez)), sr = f => X.reduce((a, x) => a + f(x), 0) / X.length;
console.log(`prób ${prob}, bez ${bez}: wygrywa ${(100 * sr(x => +(x.x > 0))).toFixed(0)}% (${N}, ± ${(50 / Math.sqrt(N)).toFixed(0)}), przewaga ${sr(x => x.x).toFixed(1)}, tur ${sr(x => x.tur).toFixed(1)}, sposobów ułożenia ${sr(x => x.wyb).toFixed(0)}, kolumn ${sr(x => x.kol).toFixed(1)}, dobiera 1-7: ${[1, 2, 3, 4, 5, 6, 7].map(i => sr(x => x.hist[i]).toFixed(1)).join(' ')}`);
