// Kwadrat dla dwóch osób (L. Pijanowski, Przewodnik gier, s. 332): 16 kart A-4, po 8, dokładanie bokiem, w rzędzie i kolumnie (najwyżej 4 x 4) bez powtórzeń liczby i koloru. Kto nie może dołożyć, przegrywa.
// node sim/kwadrat.mjs [rozdań] [próg kart na stole, od którego liczymy dokładnie]. Karta = kolor * 4 + liczba (0..3); plansza 7 x 7, pierwsza karta w środku.
import { los, tasuj } from '../stolik/wspolne/los.js';
const N = +process.argv[2] || 40, W = 7, CIEZKIE = 4e6;
const nowy = (h0, h1) => ({ b: new Int8Array(49).fill(-1), h: [h0, h1], t: 0, r0: 9, r1: -1, c0: 9, c1: -1, n: 0, wm: new Uint8Array(W), km: new Uint8Array(W) }); // wm, km: maski zajętych liczb (bity 0-3) i kolorów (4-7) w wierszu i kolumnie
const bit = k => 1 << (k & 3) | 16 << (k >> 2);
export function ruchy(s, p = s.t) {
  const L = []; if (!s.n) { for (let k = 0; k < 16; k++) if (s.h[p] >> k & 1) L.push(k * 49 + 24); return L; }
  for (let r = Math.max(0, s.r1 - 3); r <= Math.min(W - 1, s.r0 + 3); r++) for (let c = Math.max(0, s.c1 - 3); c <= Math.min(W - 1, s.c0 + 3); c++) { const i = r * W + c; if (s.b[i] >= 0) continue;
    if (!((r && s.b[i - W] >= 0) || (r < W - 1 && s.b[i + W] >= 0) || (c && s.b[i - 1] >= 0) || (c < W - 1 && s.b[i + 1] >= 0))) continue; const z = s.wm[r] | s.km[c]; for (let k = 0; k < 16; k++) if (s.h[p] >> k & 1 && !(z & bit(k))) L.push(k * 49 + i); }
  return L;
}
export function graj(s, m) { const k = Math.floor(m / 49), i = m % 49, r = Math.floor(i / W), c = i % W, d = { b: s.b.slice(), h: s.h.slice(), t: 1 - s.t, r0: Math.min(s.r0, r), r1: Math.max(s.r1, r), c0: Math.min(s.c0, c), c1: Math.max(s.c1, c), n: s.n + 1, wm: s.wm.slice(), km: s.km.slice() }; d.b[i] = k; d.h[s.t] &= ~(1 << k); d.wm[r] |= bit(k); d.km[c] |= bit(k); return d; }
// pozycja = sama plansza (rozdanie stałe, pierwsza karta zawsze w środku); symetrie pominięte
const klucz = s => { let a = ''; for (let i = 0; i < 49; i++) a += String.fromCharCode(66 + s.b[i]); return a; };
let memo, wezly; export const reset = () => { memo = new Map(); wezly = 0; };
export function wygrywa(s) { // czy gracz na ruchu wygrywa (bez ruchu: przegrywa)
  const kl = klucz(s), z = memo.get(kl); if (z !== undefined) return z; if (++wezly > CIEZKIE) throw new Error('za ciężkie');
  const D = ruchy(s).map(m => { const d = graj(s, m); return [ruchy(d).length, d]; }).sort((a, b) => a[0] - b[0]); let w = false; for (const [n, d] of D) if (!n || !wygrywa(d)) { w = true; break; } memo.set(kl, w); return w;
}
const rozdaj = l => { const t = tasuj([...Array(16).keys()], l), m = x => x.reduce((a, k) => a | 1 << k, 0); return nowy(m(t.slice(0, 8)), m(t.slice(8))); };
if (process.argv[1] && process.argv[1].endsWith('kwadrat.mjs')) {
  const l = los(5), R = a => a[Math.floor(l() * a.length)]; let dl = {}, szer = {}, ile = {}, pierwszy = 0, puste = 0; const G = 4000;
  for (let i = 0; i < G; i++) { let s = rozdaj(l); for (;;) { const L = ruchy(s); (szer[s.n] ??= 0); szer[s.n] += L.length; ile[s.n] = (ile[s.n] || 0) + 1; if (!L.length) break; s = graj(s, R(L)); } dl[s.n] = (dl[s.n] || 0) + 1; if (s.t === 1) pierwszy++; if (!s.h[0] || !s.h[1]) puste++; }
  console.log('losowi: długość', JSON.stringify(dl), 'wygrywa zaczynający', (pierwszy / G * 100).toFixed(0) + '%', 'pusta ręka', puste); console.log('ruchów do wyboru wg kart na stole', Object.keys(szer).map(n => `${n}:${(szer[n] / ile[n]).toFixed(1)}`).join(' '));
  for (const od of [5, 4, 3, 2, 1, 0]) { let w = 0, n = 0, ciez = 0, dobre = 0, wsz = 0, t = Date.now(), mx = 0; for (let i = 0; i < N && Date.now() - t < 90000; i++) { let s = rozdaj(l); while (s.n < od) s = graj(s, R(ruchy(s))); reset(); try { const L = ruchy(s); if (!L.length) continue; const g = L.filter(m => { const d = graj(s, m); return !wygrywa(d); }).length; n++; if (g) { w++; dobre += g; wsz += L.length; } mx = Math.max(mx, wezly); } catch { ciez++; } }
    console.log(`od ${od} kart: pozycji ${n} (za ciężkich ${ciez}), na ruchu wygrywa ${(w / n * 100).toFixed(0)}%, dobrych ruchów ${(dobre / wsz * 100).toFixed(0)}% z ${(wsz / Math.max(1, w)).toFixed(1)}, węzłów maks. ${mx}, ${((Date.now() - t) / 1000).toFixed(0)} s`); }
}
