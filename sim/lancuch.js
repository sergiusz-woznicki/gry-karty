// Lancuch (draft + silnik, 2-4 os). node lancuch.js N typy(G, R, M) [opcje]
// opcje: rounds 4, start 2 (moneta trefl co produkcje), max 7, figc 4, sp 1 (pkt za monete pik), keep 0 (niewydane zostaja), fig 1, hand {2:7,3:6,4:5}
const E = require('./engine.js'); const { S, R } = E; // 0 c 1 d 2 h 3 s ; kolejnosc produkcji 0 1 2 3
const DEF = { rounds: 4, start: 2, max: 7, figc: 4, sp: 1, fig: 1, rec: 1, MC: 12, pd: 1, hand: 0 };
const HND = { 2: 7, 3: 6, 4: 5 }; const isF = c => R(c) > 10; const PREV = [0, 0, 1, 2];
const cost = (c, o) => isF(c) ? o.figc : R(c);
const mkP = () => ({ b: [], done: [0, 0, 0, 0], pts: 0, figs: [0, 0, 0, 0], sc: 0, sw: 0 });
const cp = p => ({ ...p, b: p.b.map(x => x.slice()), done: p.done.slice(), figs: p.figs.slice() });
function spend(p, s, n, o) { // n monet koloru s na budowy; zwraca reszte
  while (n > 0) { let b = null, bv = -1e9; for (const x of p.b) if (PREV[S(x[0])] === s && x[1] > 0) { const v = -x[1] * 1 + (x[1] <= n ? 6 : 0) + (isF(x[0]) ? 3 : R(x[0]) * .3); if (v > bv) { bv = v; b = x; } } if (!b) break; const k = Math.min(n, b[1]); b[1] -= k; n -= k; if (!b[1]) { p.b.splice(p.b.indexOf(b), 1); const c = b[0]; p.done[S(c)]++; if (isF(c)) p.figs[S(c)]++; else p.pts += R(c) * o.pd; } } return n; }
function produce(p, o) { for (let s = 0; s < 4; s++) { const n = p.done[s] + (s === 0 ? o.start : 0); const l = spend(p, s, n, o); if (s === 3) { p.sw += n; } } }
const score = (p, o) => { let v = p.pts + p.sw * o.sp; for (let s = 0; s < 4; s++) v += p.figs[s] * p.done[s] * o.fig; return v; };
function evalP(p, left, o) { const q = cp(p); for (let i = 0; i < left; i++) produce(q, o); let v = score(q, o); for (const x of q.b) { const t = cost(x[0], o); v += .25 * (t - x[1]); } return v; }
function plan(p, cards, left, o) { // ktore budowac, reszta przerobiona
  let best = 0, bv = -1e9; const n = cards.length; for (let m = 0; m < 1 << n; m++) { const q = cp(p); for (let i = 0; i < n; i++) if (m >> i & 1) q.b.push([cards[i], cost(cards[i], o)]); for (let i = 0; i < n; i++) if (!(m >> i & 1)) { if (S(cards[i]) === 3) q.sw += o.rec ? 1 : 0; else spend(q, S(cards[i]), 1, o); } const v = evalP(q, left, o); if (v > bv) { bv = v; best = m; } }
  for (let i = 0; i < n; i++) if (best >> i & 1) p.b.push([cards[i], cost(cards[i], o)]); for (let i = 0; i < n; i++) if (!(best >> i & 1)) { if (S(cards[i]) === 3) p.sw += 1; else spend(p, S(cards[i]), 1, o); } st.bld[left - 1] += bits(best); st.all[left - 1] += n; }
const bits = m => { let k = 0; while (m) { k += m & 1; m >>= 1; } return k; };
const st = { bld: [0, 0, 0, 0, 0, 0], all: [0, 0, 0, 0, 0, 0], done: [0, 0, 0, 0] };
function pickG(p, taken, x, left, o, w) { let b = x[0], bv = -1e9; for (const c of x) { const q = cp(p); for (const t of taken) q.b.push([t, cost(t, o)]); const b0 = evalP(q, left, o); q.b.push([c, cost(c, o)]); let v = evalP(q, left, o) - b0 + E.rnd() * .5; if (w) v += w[S(c)]; if (v > bv) { bv = v; b = c; } } return b; }
function game(ty, o) { const n = ty.length; const d = []; for (let k = 0; k < 2; k++) for (let s = 0; s < 4; s++) { for (let r = 1; r <= o.max; r++) d.push(s * 16 + r); for (let r = 11; r <= 13; r++) d.push(s * 16 + r); } E.shuffle(d); let deck = d.slice(); const P = ty.map(mkP); const per = o.hand || HND[n];
  for (let r = 0; r < o.rounds; r++) { const left = o.rounds - r; if (deck.length < n * per) deck = deck.concat(E.shuffle(DI.splice(0))); let h = ty.map(() => deck.splice(0, per)); const T = ty.map(() => []); while (h[0].length) { const ch = h.map((x, p) => ty[p] === 'R' ? x[E.rnd() * x.length | 0] : pickG(P[p], T[p], x, left, o, W[ty[p]])); ch.forEach((c, p) => { h[p].splice(h[p].indexOf(c), 1); T[p].push(c); }); const k = r % 2 ? n - 1 : 1; h = h.map((_, p) => h[(p + k) % n]); }
    P.forEach((p, i) => { if (ty[i] === 'R') T[i].forEach(c => { if (E.rnd() < .6) p.b.push([c, cost(c, o)]); else if (S(c) === 3) p.sw++; else spend(p, S(c), 1, o); }); else plan(p, T[i], left, o); produce(p, o); }); }
  P.forEach(p => p.done.forEach((x, s) => st.done[s] += x / n)); return P.map(p => score(p, o)); }
const DI = []; const W = { G: null, C: [2, 0, 0, 0], D: [0, 2, 0, 0], H: [0, 0, 2, 0], S: [0, 0, 0, 2] };
const a = process.argv; E.setSeed(15); const N = +a[2], ty = a[3].split(''), o = { ...DEF, ...(a[4] ? JSON.parse(a[4]) : {}) }; const win = ty.map(() => 0), sum = ty.map(() => 0); let gap = 0;
for (let i = 0; i < N; i++) { const k = i % ty.length; const t2 = ty.map((_, j) => ty[(j + k) % ty.length]); const s = game(t2, o); const m = Math.max(...s), w = s.filter(x => x === m).length; s.forEach((x, j) => { const id = (j + k) % ty.length; sum[id] += x; if (x === m) win[id] += 1 / w; }); const q = s.slice().sort((a, b) => b - a); gap += q[0] - q[1]; }
console.log(a[3], a[4] || '', 'wygrane', win.map(x => (100 * x / N).toFixed(0)).join('/'), 'punkty', sum.map(x => (x / N).toFixed(1)).join('/'), 'roznica 1-2', (gap / N).toFixed(1), 'ukonczone c d h s na gracza', st.done.map(x => (x / N).toFixed(1)).join(' '), 'budowane wg rund', st.bld.slice(0, o.rounds).reverse().map((x, i) => (100 * x / Math.max(1, st.all[o.rounds - 1 - i])).toFixed(0) + '%').join(' '));
