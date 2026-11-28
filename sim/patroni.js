// Patroni (w strone Hanamikoji): 7 patronow = rangi 2..8, kart wg wartosci 2,2,2,3,3,4,5 (21). node patroni.js N typy [opcje]
// typy: s mocny (ocena + odpowiedz przeciwnika), p prosty (losowe akcje, bierze najcenniejsze), r losowy
// opcje: win 'pts' (11 pkt albo 4 patronow) | 'four' (tylko 4 patronow; pkt rozstrzygaja po 3 rundach) | 'cnt' (4 patronow albo 11 kart patronow = to samo co pkt, liczone kartami)
const E = require('./engine.js');
const VAL = (process.env.VAL || "2,2,3,3,3,4,4").split(",").map(Number); const DEF = { win: 'pts', maxr: 5 };
const comb = (a, k) => { const r = []; const f = (s, c) => { if (c.length === k) { r.push(c); return; } for (let i = s; i < a.length; i++) f(i + 1, c.concat(i)); }; f(0, []); return r; };
function evalSide(me, op, mark, me_i, unk) { // wartosc dla gracza me_i
  let v = 0; for (let g = 0; g < 7; g++) { const d = me[g] - op[g]; const u = unk[g]; const m = mark[g] === me_i ? 1 : mark[g] === 1 - me_i ? -1 : 0; let p = d === 0 ? m * 0.5 : Math.tanh(d / (0.6 + u * 0.45)); v += (VAL[g] + 1.5) * p; } return v; }
function round(P, mark, first, o) {
  const d = E.shuffle([].concat(...VAL.map((n, g) => Array(n).fill(g)))); d.pop();
  const H = [d.splice(0, 6), d.splice(0, 6)], side = [Array(7).fill(0), Array(7).fill(0)], sec = [null, null], used = [new Set(), new Set()];
  const unk = i => { const u = VAL.slice(); for (let j = 0; j < 2; j++) side[j].forEach((c, g) => u[g] -= c); H[i].forEach(g => u[g]--); if (sec[i] !== null) u[sec[i]]--; return u; };
  const val = (i, s0, s1) => evalSide(i === 0 ? s0 : s1, i === 0 ? s1 : s0, mark, i, unk(i));
  for (let t = 0; t < 8; t++) { const i = (first + t) % 2, j = 1 - i, h = H[i]; h.push(d.pop()); const ty = P[i];
    const acts = ['S', 'D', 'G', 'C'].filter(a => !used[i].has(a));
    let choice;
    const opPick = (opts) => { // przeciwnik j wybiera opcje (dostaje x, ja y) - zwraca indeks
      if (P[j] === 'r') return (E.rnd() * opts.length) | 0; if (P[j] === 'p') { let b = 0, bv = -1; opts.forEach(([x], k) => { const v = x.reduce((a, g) => a + VAL[g], 0); if (v > bv) { bv = v; b = k; } }); return b; }
      let b = 0, bv = -1e9; opts.forEach(([x, y], k) => { const s = side.map(a => a.slice()); x.forEach(g => s[j][g]++); y.forEach(g => s[i][g]++); const v = val(j, s[0], s[1]); if (v > bv) { bv = v; b = k; } }); return b; };
    if (ty === 's') { let best = null, bv = -1e9; const keepFlex = { S: 0.3, D: 0, G: -0.2, C: -0.3 };
      for (const a of acts) { const k = a === 'S' ? 1 : a === 'D' ? 2 : a === 'G' ? 3 : 4; for (const cs of comb(h.map((_, q) => q), k)) { const g = cs.map(q => h[q]);
          let s = side.map(x => x.slice()), v;
          if (a === 'S') { s[i][g[0]]++; v = val(i, s[0], s[1]); }
          else if (a === 'D') { v = val(i, s[0], s[1]) - g.reduce((z, x) => z + 0, 0); }
          else if (a === 'G') { const opts = g.map((x, q) => [[x], g.filter((_, w) => w !== q)]); const k2 = opPick(opts); opts[k2][0].forEach(x => s[j][x]++); opts[k2][1].forEach(x => s[i][x]++); v = val(i, s[0], s[1]); }
          else { const pairs = [[[g[0], g[1]], [g[2], g[3]]], [[g[0], g[2]], [g[1], g[3]]], [[g[0], g[3]], [g[1], g[2]]]]; let pb = -1e9; for (const [A, B] of pairs) { const opts = [[A, B], [B, A]]; const k2 = opPick(opts); const s2 = s.map(x => x.slice()); opts[k2][0].forEach(x => s2[j][x]++); opts[k2][1].forEach(x => s2[i][x]++); const vv = val(i, s2[0], s2[1]); if (vv > pb) { pb = vv; choice && 0; s = s2; } } v = pb; }
          // reszta reki: wartosc przyszla (karty, ktore zostaja na pozniejsze akcje) przyblizona przez -(liczba akcji) - pomijamy
          v += keepFlex[a] * (acts.length - 1) * 0.3;
          if (v > bv) { bv = v; best = [a, cs]; } } }
      choice = best; }
    else { const a = acts[(E.rnd() * acts.length) | 0]; const k = a === 'S' ? 1 : a === 'D' ? 2 : a === 'G' ? 3 : 4; const cs = E.shuffle(h.map((_, q) => q)).slice(0, k); choice = [a, cs]; }
    const [a, cs] = choice; const g = cs.map(q => h[q]); cs.sort((x, y) => y - x).forEach(q => h.splice(q, 1)); used[i].add(a);
    if (a === 'S') sec[i] = g[0];
    else if (a === 'G') { const opts = g.map((x, q) => [[x], g.filter((_, w) => w !== q)]); const k2 = opPick(opts); opts[k2][0].forEach(x => side[j][x]++); opts[k2][1].forEach(x => side[i][x]++); }
    else if (a === 'C') { const pairs = [[[g[0], g[1]], [g[2], g[3]]], [[g[0], g[2]], [g[1], g[3]]], [[g[0], g[3]], [g[1], g[2]]]]; let pr = pairs[0];
      if (ty === 's') { let pb = -1e9; for (const [A, B] of pairs) { const opts = [[A, B], [B, A]]; const k2 = opPick(opts); const s2 = side.map(x => x.slice()); opts[k2][0].forEach(x => s2[j][x]++); opts[k2][1].forEach(x => s2[i][x]++); const vv = val(i, s2[0], s2[1]); if (vv > pb) { pb = vv; pr = [A, B]; } } } else pr = pairs[(E.rnd() * 3) | 0];
      const opts = [[pr[0], pr[1]], [pr[1], pr[0]]]; const k2 = opPick(opts); opts[k2][0].forEach(x => side[j][x]++); opts[k2][1].forEach(x => side[i][x]++); }
  }
  for (let i = 0; i < 2; i++) side[i][sec[i]]++;
  for (let g = 0; g < 7; g++) { if (side[0][g] > side[1][g]) mark[g] = 0; else if (side[1][g] > side[0][g]) mark[g] = 1; }
}
function game(P, o) { const mark = Array(7).fill(-1); for (let r = 0; r < o.maxr; r++) { round(P, mark, r % 2, o);
    const cnt = [0, 1].map(i => mark.filter(m => m === i).length), pts = [0, 1].map(i => mark.reduce((a, m, g) => a + (m === i ? VAL[g] : 0), 0));
    if (o.win === 'pts' || o.win === 'cnt') { if (pts[0] >= 11) return [0, r]; if (pts[1] >= 11) return [1, r]; if (cnt[0] >= 4) return [0, r]; if (cnt[1] >= 4) return [1, r]; }
    else { if (cnt[0] >= 4 && cnt[1] < 4) return [0, r]; if (cnt[1] >= 4) return [1, r]; } }
  const pts = [0, 1].map(i => mark.reduce((a, m, g) => a + (m === i ? VAL[g] : 0), 0)); return [pts[0] > pts[1] ? 0 : pts[1] > pts[0] ? 1 : -1, o.maxr]; }
const a = process.argv; E.setSeed(11); const N = +a[2], ty = a[3].split(''), o = { ...DEF, ...(a[4] ? JSON.parse(a[4]) : {}) };
const W = [0, 0]; let T = 0, len = 0, st = 0; for (let g = 0; g < N; g++) { const sw = g & 1; const P = sw ? [ty[1], ty[0]] : ty; const [w, r] = game(P, o); len += r + 1; if (w < 0) T++; else { W[sw ? 1 - w : w]++; } }
console.log(a[3], a[4] || '', 'wygrane', W.map(x => (100 * x / N).toFixed(0)).join('/'), 'remis', (100 * T / N).toFixed(0) + '%', 'rund', (len / N).toFixed(1));
