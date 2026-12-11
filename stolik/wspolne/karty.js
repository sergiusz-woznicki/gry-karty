// Karty jako liczby: kolor * 16 + ranga, druga talia + 128 (DRUGA). Kolory: 0 trefl, 1 karo, 2 kier, 3 pik, 4 jokery. Rangi 2-14 (as 14, gdzie as jest niski: 1).
export const K = (s, r) => s * 16 + r, S = k => k >> 4 & 7, R = k => k & 15, DRUGA = 128;
export const ZNAK = ['♣', '♦', '♥', '♠'], BA = 4;
export const NAZWY = ['trefl', 'karo', 'kier', 'pik', 'BA'];
export function talia(od = 2, doo = 14, kolory = [0, 1, 2, 3]) { const t = []; for (const s of kolory) for (let r = od; r <= doo; r++) t.push(K(s, r)); return t; }
export const usun = (t, k) => { const i = t.indexOf(k); if (i < 0) throw new Error('nie ma karty ' + k); t.splice(i, 1); return k; };
export const bez = (t, u) => { const m = new Map(); for (const k of u) m.set(k, (m.get(k) || 0) + 1); return t.filter(k => { const n = m.get(k); if (n) { m.set(k, n - 1); return false; } return true; }); };
export const sortuj = t => t.slice().sort((a, b) => S(b) - S(a) || R(b) - R(a));
export const ile = (t, f) => { let n = 0; for (const x of t) if (f(x)) n++; return n; };
export const maxPo = (t, f) => { let b = t[0], v = -Infinity; for (const x of t) { const w = f(x); if (w > v) { v = w; b = x; } } return b; };
export const minPo = (t, f) => maxPo(t, x => -f(x));
let FIG = 'JQKA'; export const ustawFigury = f => { FIG = f || 'JQKA'; };
export const ranga = r => r === 1 ? 'A' : r <= 10 ? String(r) : FIG[r - 11];
export const kolor = s => s === BA ? 'BA' : `<span class="k${s}">${ZNAK[s]}</span>`;
export const karta = k => S(k) === 4 ? '<span class="k3">★</span>' : `<span class="k${S(k)}">${ranga(R(k))}${ZNAK[S(k)]}</span>`;
export const karty = t => t.map(karta).join(' ');
export const ile_ = (n, a, b, c) => `${n} ${n === 1 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? b : c}`;
export const lew = n => ile_(n, 'lewa', 'lewy', 'lew'), kart = n => ile_(n, 'karta', 'karty', 'kart'), pkt = n => ile_(n, 'punkt', 'punkty', 'punktów');
