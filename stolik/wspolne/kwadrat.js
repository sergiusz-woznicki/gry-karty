// Kwadrat dla dwóch osób: liczenie do końca (obie ręce są znane, nie ma czego losować). Używają: gry/kwadrat.js (bot, podpowiedź), sim/kwadrat.mjs.
// Karta = kolor * 4 + liczba - 1 (0..15). Plansza 7 x 7, pierwsza karta zawsze w środku (24), więc mieści się każde położenie kwadratu 4 x 4.
export const W = 7, SRODEK = 24; const oczek = h => { let n = 0; for (let k = 0; k < 16; k++) if (h >> k & 1) n += (k & 3) + 1; return n; };
const bit = k => 1 << (k & 3) | 16 << (k >> 2); // zajęte liczby (bity 0-3) i kolory (4-7) w rzędzie albo kolumnie
// osiem obrotów i odbić to ta sama pozycja: osobny skrót dla każdego, kluczem jest najmniejszy
const SYM = Array.from({ length: 8 }, (_, q) => Array.from({ length: 49 }, (_, i) => { let r = Math.floor(i / W), c = i % W; if (q & 1) r = W - 1 - r; if (q & 2) c = W - 1 - c; if (q & 4) [r, c] = [c, r]; return r * W + c; }));
let z = 12345; const r26 = () => { z = Math.imul(z ^ z >>> 15, 2246822519) + 0x6d2b79f5 | 0; let t = Math.imul(z ^ z >>> 13, 3266489917); t ^= t >>> 16; return t & 0x3ffffff; }, ZA = Array.from({ length: 784 }, r26), ZB = Array.from({ length: 784 }, r26);
export const nowa = (h0, h1, t = 0) => ({ b: new Int8Array(49).fill(-1), h: [h0, h1], t, r0: 9, r1: -1, c0: 9, c1: -1, n: 0, wm: new Uint8Array(W), km: new Uint8Array(W), sk: new Int32Array(16), pusta: false });
/** Legalne ruchy: karta * 49 + pole. Bokiem do leżącej karty, całość w kwadracie 4 x 4, w rzędzie i kolumnie bez powtórzonej liczby i koloru. */
export function ruchy(s, p = s.t) {
  const L = [], h = s.h[p]; if (s.pusta) return L; if (!s.n) { for (let k = 0; k < 16; k++) if (h >> k & 1) L.push(k * 49 + SRODEK); return L; }
  for (let r = Math.max(0, s.r1 - 3); r <= Math.min(W - 1, s.r0 + 3); r++) for (let c = Math.max(0, s.c1 - 3); c <= Math.min(W - 1, s.c0 + 3); c++) { const i = r * W + c; if (s.b[i] >= 0 || !obok(s, r, c)) continue; const m = s.wm[r] | s.km[c]; for (let k = 0; k < 16; k++) if (h >> k & 1 && !(m & bit(k))) L.push(k * 49 + i); }
  return L;
}
export const obok = (s, r, c) => (r > 0 && s.b[(r - 1) * W + c] >= 0) || (r < W - 1 && s.b[(r + 1) * W + c] >= 0) || (c > 0 && s.b[r * W + c - 1] >= 0) || (c < W - 1 && s.b[r * W + c + 1] >= 0);
/** Nowa pozycja po ruchu. Kto wyłoży ostatnią kartę z ręki, od razu wygrywa (pusta). */
export function graj(s, m) {
  const k = Math.floor(m / 49), i = m % 49, r = Math.floor(i / W), c = i % W, d = { b: s.b.slice(), h: s.h.slice(), t: 1 - s.t, r0: Math.min(s.r0, r), r1: Math.max(s.r1, r), c0: Math.min(s.c0, c), c1: Math.max(s.c1, c), n: s.n + 1, wm: s.wm.slice(), km: s.km.slice(), sk: s.sk.slice(), pusta: false };
  d.b[i] = k; d.h[s.t] &= ~(1 << k); d.pusta = !d.h[s.t]; d.wm[r] |= bit(k); d.km[c] |= bit(k); for (let q = 0; q < 8; q++) { const x = SYM[q][i] * 16 + k; d.sk[q * 2] ^= ZA[x]; d.sk[q * 2 + 1] ^= ZB[x]; } return d;
}
const klucz = s => { let b = Infinity; for (let q = 0; q < 16; q += 2) { const x = s.sk[q] * 67108864 + s.sk[q + 1]; if (x < b) b = x; } return b; };
export class Ciezkie extends Error {}
/** Pamięć jednego liczenia (jedno rozdanie); limit: najwyżej tyle pozycji, potem wyjątek Ciezkie. */
export const licznik = (limit = 4e6) => ({ w: new Map(), v: new Map(), n: 0, limit });
const nastepne = s => ruchy(s).map(m => { const d = graj(s, m); return { m, d, ile: ruchy(d).length }; }).sort((a, b) => a.ile - b.ile);
/** Czy gracz na ruchu wygrywa przy bezbłędnej grze obu. */
export function wygrywa(s, L) {
  if (s.pusta) return false; const kl = klucz(s), y = L.w.get(kl); if (y !== undefined) return y; if (++L.n > L.limit) throw new Ciezkie('za ciężkie');
  let w = false; for (const x of nastepne(s)) if (!x.ile || !wygrywa(x.d, L)) { w = true; break; } L.w.set(kl, w); return w;
}
/** Wynik gracza na ruchu minus wynik drugiego (wygrany 4, z pustą ręką 8; przegrany minus oczka z ręki), przy bezbłędnej grze obu. */
export function wartosc(s, L, a = -99, b = 99) {
  if (s.pusta) return -(8 + oczek(s.h[s.t])); const kl = klucz(s), y = L.v.get(kl); if (y) { if (y[0] === 0 || (y[0] < 0 && y[1] <= a) || (y[0] > 0 && y[1] >= b)) return y[1]; } if (++L.n > L.limit) throw new Ciezkie('za ciężkie');
  const N = nastepne(s); if (!N.length) return -(4 + oczek(s.h[s.t])); let v = -99, a0 = a; for (const x of N) { const w = -wartosc(x.d, L, -b, -a); if (w > v) v = w; if (v > a) a = v; if (a >= b) break; }
  L.v.set(kl, [v <= a0 ? -1 : v >= b ? 1 : 0, v]); return v;
}
// od ilu kart na stole bot liczy do końca; wcześniej gra na oko (przeciwnikowi mało ruchów, sobie dużo), z szansą slepo: byle co
export const SILA = { slaby: { od: 9, slepo: .6 }, sredni: { od: 7, slepo: 0 }, mocny: { od: 0, slepo: 0 } };
/** Ruch bota. Mocny gra bezbłędnie, licząc punkty: w parze rozdań z zamianą rąk nie da się z nim wygrać, najwyżej zremisować. */
export function wybierz(s, sila, los) {
  const N = nastepne(s).map(x => ({ ...x, o: x.ile - ruchy(x.d, s.t).length + los() * 2 })); if (N.length < 2) return N[0] && N[0].m; const { od, slepo } = SILA[sila];
  if (s.n < od) return !s.n || los() < slepo ? N[Math.floor(los() * N.length)].m : N.reduce((a, b) => b.o < a.o ? b : a).m;
  N.sort((a, b) => a.o - b.o); const L = licznik(); let v = -99, m = N[0].m; for (const x of N) { const w = -wartosc(x.d, L, -99, -v); if (w > v) { v = w; m = x.m; } } return m;
}
