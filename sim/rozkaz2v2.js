// 2 NA 2: partnerzy dziela armie (talia, stos, oddzialy), kazdy ma swoja reke; kolejnosc A1 B1 A2 B2
// Rozkaz (bitewniak, 2 os, 4 kolumny x 3 rzedy). node rozkaz.js N typ1 typ2 frakcja1 frakcja2 [opcje]
// typ: g zachlanny, M Monte Carlo ; frakcja: liczba kart c d h s np. 3343 (suma 13) ; opcje: hand 4, rep 1 (odpieranie), act 1 (kart na ture), cap 3, win 3, pik 1
const E = require('./engine.js');
const DEF = { hand: 4, rep: 1, act: 1, cap: 3, win: 3, pik: 1, MC: 10, deep: 10, first: 1, heart: 2, hA: 0, hB: 0, shuf: 99, back: 1 };
// karta: s*16+r ; figura r>=11 ; pola 0..11 (rzad*4+kol), rzad 0 = baza gracza 0, rzad 2 = baza gracza 1
function mkDeck(f) { const d = []; const L = Math.max(...f); const ls = f.indexOf(L); for (let s = 0; s < 4; s++) { const rs = [2, 4, 6, 8, 10, 3, 5, 7, 9]; for (let i = 0; i < f[s]; i++) d.push(s * 16 + (s === ls && i === 0 ? 13 : rs[(i - (s === ls ? 1 : 0)) % 9])); } return d; }
const adj = (a, b) => Math.abs((a >> 2) - (b >> 2)) + Math.abs((a & 3) - (b & 3)) === 1;
const line2 = (a, b) => ((a >> 2) === (b >> 2) && Math.abs(a - b) === 2) || ((a & 3) === (b & 3) && Math.abs(a - b) === 8);
const ADJ = [], L2 = []; for (let a = 0; a < 12; a++) { ADJ.push([]); L2.push([]); for (let b = 0; b < 12; b++) { if (adj(a, b)) ADJ[a].push(b); if (line2(a, b)) L2[a].push(b); } }
const clone = S => ({ ...S, b: S.b.map(u => u && { p: u.p, s: u.s, n: u.n, c: u.c.slice() }), h: S.h.map(x => x.slice()), d: S.d.map(x => x.slice()), x: S.x.map(x => x.slice()), sh: S.sh.slice(), w: S.w.slice() });
function refill(S, p, o, w) { if (w === undefined) w = S.w[p]; const H = o.hand, h = S.h[p + 2 * w]; while (h.length < H) { if (!S.d[p].length) { if (!S.x[p].length || S.sh[p] >= o.shuf) return; S.sh[p]++; S.d[p] = E.shuffle(S.x[p]); S.x[p] = []; } h.push(S.d[p].pop()); } }
function acts(S, p, o) { const A = []; const home = p === 0 ? 0 : 8; const seen = new Set();
  for (const c of S.h[p + 2 * S.w[p]]) { const s = c >> 4, fig = (c & 15) >= 11 || (o.heart && s === 2);
    for (let k = home; k < home + 4; k++) if (!S.b[k] && !(o.heart === 2 && s === 2)) { A.push([0, c, k]); }
    for (let k = 0; k < 12; k++) { const u = S.b[k]; if (!u || u.p !== p) continue; if (u.s === s && u.n < o.cap) A.push([1, c, k]); if (u.s !== s && !fig) continue;
      if (u.s === 1) { for (const t of ADJ[k]) if (!S.b[t]) A.push([2, c, k, t, -1]); for (const t of L2[k]) if (S.b[t] && S.b[t].p !== p) A.push([2, c, k, k, t]); }
      else if (u.s === 3 || (o.heart && u.s === 2)) { for (const t of ADJ[k]) if (!S.b[t]) A.push([2, c, k, t, -1]); else if (S.b[t].p !== p) A.push([2, c, k, k, t]); }
      else if (u.s === 2) { for (const t of ADJ[k]) if (!S.b[t]) A.push([2, c, k, t, -1]); else if (S.b[t].p === p && S.lost[p][S.b[t].s]) A.push([3, c, k, t]); }
      else { const r = new Map([[k, 0]]); for (const t of ADJ[k]) if (!S.b[t]) { r.set(t, 1); for (const q of ADJ[t]) if (!S.b[q] && !r.has(q)) r.set(q, 2); } for (const [t, dd] of r) { if (dd) A.push([2, c, k, t, -1]); for (const q of ADJ[t]) if (S.b[q] && S.b[q].p !== p) A.push([2, c, k, t, q]); } }
    } }
  A.push([4]); return A; }
function hit(S, k, o) { const u = S.b[k]; const c = u.c.pop(); u.n--; if (o.back) S.x[u.p].push(c); S.lost[u.p] = S.lost[u.p].slice(); S.lost[u.p][u.s]++; if (!u.n) S.b[k] = null; }
function apply(S, p, a, o, st) { if (a[0] === 4) { const h0 = S.h[p + 2 * S.w[p]]; if (h0.length) S.x[p].push(...h0.splice(0, 1)); refill(S, p, o); S.w[p] ^= 1; return; } const c = a[1], h = S.h[p + 2 * S.w[p]]; h.splice(h.indexOf(c), 1);
  if (a[0] === 0) { S.b[a[2]] = { p, s: c >> 4, n: 1, c: [c] }; if (st) st.dep++; }
  else if (a[0] === 1) { S.b[a[2]].n++; S.b[a[2]].c.push(c); if (st) st.rein++; }
  else if (a[0] === 3) { S.x[p].push(c); const u = S.b[a[3]]; S.lost[p] = S.lost[p].slice(); S.lost[p][u.s]--; S.x[p].push(u.s * 16 + 5); if (st) st.heal++; }
  else { S.x[p].push(c); const u = S.b[a[2]]; if (a[3] !== a[2]) { S.b[a[3]] = u; S.b[a[2]] = null; }
    if (a[4] >= 0) { const t = S.b[a[4]], q = 1 - p; if (st) st.atk++; let rep = null, wq = 0; if (o.rep) { const R = [0, 1].map(z => S.h[q + 2 * z].filter(x => (x >> 4) === t.s && (x & 15) > (c & 15))).reduce((x, y, z) => y.length > x.length ? (wq = z, y) : x, []); if (R.length && (t.n <= 2 || R.length > 1)) rep = R.reduce((x, y) => (x & 15) < (y & 15) ? x : y); }
      if (rep) { S.h[q + 2 * wq].splice(S.h[q + 2 * wq].indexOf(rep), 1); S.x[q].push(rep); refill(S, q, o, wq); if (st) st.rep++; } else { const s = t.s; hit(S, a[4], o); }
      if (o.pik && t.s === 3 && u.s !== 1 && (o.pik === 1 || S.b[a[4]]) && adj(a[3], a[4])) hit(S, a[3], o); } }
  refill(S, p, o); S.w[p] ^= 1; }
const goals = (S, p) => { let g = 0; for (let k = 4; k < 8; k++) if (S.b[k] && S.b[k].p === p) g++; return g; };
function ev(S, p) { let v = 0; for (let k = 0; k < 12; k++) { const u = S.b[k]; if (!u) continue; const z = u.p === p ? 1 : -1; v += z * (1 + .55 * (u.n - 1)); if ((k >> 2) === 1) v += z * 1.1; } const g = goals(S, p), q = goals(S, 1 - p); if (g >= 3) v += 3; if (q >= 3) v -= 4; v -= .25 * 0; const cards = x => S.h[x].length + S.h[x + 2].length + S.d[x].length + S.x[x].length; v += .18 * (cards(p) - cards(1 - p)); return v + E.rnd() * .25; }
function greedy(S, p, o) { const A = acts(S, p, o); let b = A[0], bv = -1e9; for (const a of A) { const T = clone(S); apply(T, p, a, o); const v = ev(T, p); if (v > bv) { bv = v; b = a; } } return b; }
function fast(S, p, o) { const A = acts(S, p, o); let b = A[0], bv = -1e9; for (let i = 0; i < 4; i++) { const a = A[E.rnd() * A.length | 0]; const T = clone(S); apply(T, p, a, o); const v = ev(T, p); if (v > bv) { bv = v; b = a; } } return b; }
function mc(S, p, o) { const A = acts(S, p, o).map(a => { const T = clone(S); apply(T, p, a, o); return [a, ev(T, p)]; }).sort((x, y) => y[1] - x[1]).slice(0, 10).map(x => x[0]); const tot = A.map(() => 0); const q = 1 - p; for (let m = 0; m < o.MC; m++) { const B = clone(S); const pool = E.shuffle(B.h[q].concat(B.h[q + 2], B.d[q])); B.h[q] = pool.splice(0, B.h[q].length); B.h[q + 2] = pool.splice(0, B.h[q + 2].length); B.d[q] = pool; const me = p + 2 * S.w[p], pa = p + 2 * (1 - S.w[p]); const pl = E.shuffle(B.h[pa].concat(B.d[p])); B.h[pa] = pl.splice(0, B.h[pa].length); B.d[p] = pl; A.forEach((a, i) => { const T = clone(B); apply(T, p, a, o); let t = q, w = -1; for (let z = 0; z < o.deep; z++) { if (goals(T, t) >= o.win) { w = t; break; } apply(T, t, fast(T, t, o), o); t = 1 - t; } tot[i] += w === p ? 8 : w === q ? -8 : ev(T, p); }); } let b = 0; for (let i = 1; i < A.length; i++) if (tot[i] > tot[b]) b = i; return A[b]; }
function game(ty, f, o, st) { const S = { b: new Array(12).fill(null), w: [0, 0], h: [[], [], [], []], d: f.map(x => E.shuffle(mkDeck(x))), x: [[], []], sh: [0, 0], lost: [[0, 0, 0, 0], [0, 0, 0, 0]] }; for (const p of [0, 1]) for (const z of [0, 1]) refill(S, p, o, z); let t = 0; while (t < 240) { const p = t & 1;  if (goals(S, p) >= o.win) return [p, t]; const a = ty[p] === 'M' ? mc(S, p, o) : greedy(S, p, o); apply(S, p, a, o, st); t++; } return [goals(S, 0) === goals(S, 1) ? -1 : goals(S, 0) > goals(S, 1) ? 0 : 1, t, 1]; }
const a = process.argv; E.setSeed(8); const N = +a[2], ty = [a[3], a[4]], f = [a[5], a[6]].map(x => x.split('').map(Number)), o = { ...DEF, ...(a[7] ? JSON.parse(a[7]) : {}) }; let w = [0, 0, 0], fm = 0, len = 0, lim = 0; const st = { atk: 0, rep: 0, dep: 0, rein: 0, heal: 0 };
for (let i = 0; i < N; i++) { const k = i & 1; const r = game(k ? [ty[1], ty[0]] : ty, k ? [f[1], f[0]] : f, o, st); len += r[1]; if (r[2]) lim++; if (r[0] < 0) w[2]++; else { w[k ? 1 - r[0] : r[0]]++; if (r[0] === 0) fm++; } }
console.log(a.slice(3).join(' '), 'wygrane', w.map(x => (100 * x / N).toFixed(0)).join('/'), 'zaczynajacy', (100 * fm / N).toFixed(0) + '%', 'tur razem', (len / N).toFixed(0), 'bez konca', (100 * lim / N).toFixed(0) + '%', 'na partie: ataki', (st.atk / N).toFixed(1), 'odparte', (100 * st.rep / Math.max(1, st.atk)).toFixed(0) + '%', 'wystawien', (st.dep / N).toFixed(1), 'wzmocnien', (st.rein / N).toFixed(1), 'leczen', (st.heal / N).toFixed(1));
