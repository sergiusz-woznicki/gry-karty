// Mahjong karciany (dwie talie). node mahjong.js N rozdan typy [opcje JSON]   typy np. Xhhh (X mocny, h prosty, r losowe odrzucanie)
// rodzaje: 0-8 czerwone A-9, 9-17 czarne A-9, 18-25 "smoki" (10 J Q K czerwone/czarne), po 4 kopie (104 karty)
// opcje: chow 1 (sekwens od poprzedniego), furi 0 (1: furiten), pay 'all' (1 pkt za wygrana) | 'ron' (odrzucajacy placi wszystko), wall (ile kart talii po rozdaniu), nodef 1 (bez obrony); W = wiatr (solo/koop), pure 0 (jeden kolor x2), nP 4, hand 13
const E = require('./engine.js');
const DEF = { chow: 1, furi: 0, pay: 'all', pure: 0, nP: 4, hand: 13, melds: 4 };
const NT = 26, isH = t => t >= 18;
const memo = new Map();
function opts(v, seq) { // v: tablica liczebnosci; zwraca liste [m,t,p]
  const key = (seq ? 's' : 'h') + v.join(''); if (memo.has(key)) return memo.get(key);
  const out = new Set(); const w = v.slice();
  const rec = (i, m, t, p) => { while (i < w.length && !w[i]) i++; if (i >= w.length) { out.add(m * 100 + t * 10 + p); return; }
    if (w[i] >= 3) { w[i] -= 3; rec(i, m + 1, t, p); w[i] += 3; }
    if (seq && i <= w.length - 3 && w[i + 1] && w[i + 2]) { w[i]--; w[i + 1]--; w[i + 2]--; rec(i, m + 1, t, p); w[i]++; w[i + 1]++; w[i + 2]++; }
    if (w[i] >= 2) { w[i] -= 2; if (!p) rec(i, m, t, 1); rec(i, m, t + 1, p); w[i] += 2; }
    if (seq && i <= w.length - 2 && w[i + 1]) { w[i]--; w[i + 1]--; rec(i, m, t + 1, p); w[i]++; w[i + 1]++; }
    if (seq && i <= w.length - 3 && w[i + 2]) { w[i]--; w[i + 2]--; rec(i, m, t + 1, p); w[i]++; w[i + 2]++; }
    w[i]--; rec(i, m, t, p); w[i]++; };
  rec(0, 0, 0, 0); const r = [...out].map(x => [Math.floor(x / 100), Math.floor(x / 10) % 10, x % 10]); memo.set(key, r); return r;
}
function shanten(c, e, M) { // c: liczebnosci 26, e: wylozone uklady
  const A = opts(c.slice(0, 9), 1), B = opts(c.slice(9, 18), 1), H = opts(c.slice(18), 0); let best = 9;
  for (const a of A) for (const b of B) for (const h of H) { const p = a[2] + b[2] + h[2]; if (p > 1) continue; const m = a[0] + b[0] + h[0] + e; if (m > M) continue; const t = Math.min(a[1] + b[1] + h[1], M - m); const s = 2 * M - 2 * m - t - p; if (s < best) best = s; }
  return best;
}
function game(types, o, st) {
  const nP = o.nP, M = o.melds; const d = []; for (let t = 0; t < NT; t++) for (let k = 0; k < 4; k++) d.push(t); E.shuffle(d);
  const H = [], ex = [], disc = [], vis = new Array(NT).fill(0), pure = [];
  for (let p = 0; p < nP; p++) { const c = new Array(NT).fill(0); if (types[p] !== 'W') for (let i = 0; i < o.hand; i++) c[d.pop()]++; H.push(c); ex.push(0); disc.push(new Array(NT).fill(0)); pure.push([0, 0]); }
  if (o.wall) d.length = Math.min(d.length, o.wall);
  const sh = p => shanten(H[p], ex[p], M);
  const waits = p => { const w = []; for (let t = 0; t < NT; t++) { if (H[p][t] >= 4) continue; H[p][t]++; if (shanten(H[p], ex[p], M) < 0) w.push(t); H[p][t]--; } return w; };
  const unseen = (p, t) => 4 - vis[t] - H[p][t];
  const ukeire = p => { let u = 0; const s0 = sh(p); for (let t = 0; t < NT; t++) { const n = unseen(p, t); if (n <= 0) continue; H[p][t]++; if (shanten(H[p], ex[p], M) < s0) u += n; H[p][t]--; } return u; };
  let turn = 0, used = 0; const total = d.length;
  const threat = q => types[q] === 'W' ? 0 : (ex[q] >= 2 ? 1 : 0) + (1 - d.length / total > .55 ? .5 : 0);
  const danger = (p, t) => { let v = 0; for (let q = 0; q < nP; q++) { if (q === p) continue; const th = threat(q); if (!th) continue; if (o.furi && disc[q][t]) continue; const left = 4 - vis[t] - H[p][t]; let base = isH(t) ? (left >= 2 ? .6 : left === 1 ? .3 : 0) : ([.5, .7, .9, 1, 1, 1, .9, .7, .5][t % 9]) * (left === 0 ? .2 : 1); v += th * base; } return v; };
  const chooseDiscard = p => { const ty = types[p], c = H[p]; const cand = []; for (let t = 0; t < NT; t++) if (c[t]) cand.push(t);
    if (ty === 'r' || ty === 'W') return cand[E.rnd() * cand.length | 0];
    if (ty === 'h') { let b = cand[0], bv = 1e9; for (const t of cand) { let v = c[t] * 3; if (!isH(t)) { const r = t % 9; for (const k of [-2, -1, 1, 2]) { const r2 = r + k; if (r2 >= 0 && r2 < 9) v += c[t - r + r2] * (Math.abs(k) === 1 ? 2 : 1); } } v += E.rnd(); if (v < bv) { bv = v; b = t; } } return b; }
    // X: shanten, potem ukeire, obrona
    const s0 = sh(p); let b = cand[0], bv = 1e9;
    for (const t of cand) { c[t]--; const s = sh(p); const u = s <= s0 ? ukeire(p) : 0; c[t]++;
      const fold = o.nodef ? 0 : s0 >= 2 ? 25 : s0 === 1 ? 4 : 1.2; let v = s * 100 - u + danger(p, t) * fold * 10;
      if (o.pure && pure[p][0]) { const col = pure[p][1]; if (!isH(t) && Math.floor(t / 9) !== col) v -= 3; }
      if (v < bv) { bv = v; b = t; } }
    return b; };
  const wantsClaim = (p, take) => { const ty = types[p]; if (ty === 'r') return E.rnd() < .5; const s0 = sh(p); take(1); let best = 9; for (let t = 0; t < NT; t++) if (H[p][t]) { H[p][t]--; best = Math.min(best, sh(p)); H[p][t]++; } take(-1); return ty === 'h' ? best <= s0 : best < s0; };
  let p = 0, needDraw = true;
  for (let g = 0; g < 400; g++) {
    if (needDraw) { if (!d.length) { st.draw++; return null; } H[p][d.pop()]++; used++; st.turns++;
      if (types[p] !== 'W' && sh(p) < 0) { st.tsumo++; return { w: p, from: -1, pure: isPure(H[p], ex[p], pure[p]) }; } }
    const t = chooseDiscard(p); H[p][t]--; disc[p][t]++; vis[t]++;
    // ron
    let claimed = false;
    for (let k = 1; k < nP; k++) { const q = (p + k) % nP; if (types[q] === 'W' || H[q][t] >= 4) continue; H[q][t]++; const win = sh(q) < 0; H[q][t]--; if (!win) continue;
      if (o.furi && waits(q).some(w => disc[q][w])) { st.furi++; continue; } st.ron++; H[q][t]++; return { w: q, from: p, pure: isPure(H[q], ex[q], pure[q]) }; }
    // pung
    for (let k = 1; k < nP && !claimed; k++) { const q = (p + k) % nP; if (types[q] === 'W' || H[q][t] < 2) continue; const take = s => { H[q][t] -= 2 * s; ex[q] += s; };
      if (wantsClaim(q, take)) { H[q][t] -= 2; ex[q]++; vis[t] += 3; disc[p][t]; markPure(pure[q], t); st.pung++; p = q; claimed = true; } }
    if (!claimed && o.chow && !isH(t) && types[(p + 1) % nP] !== 'W') { const q = (p + 1) % nP; const r = t % 9, base = t - r; let bestSeq = null;
      for (const s of [r - 2, r - 1, r]) { if (s < 0 || s > 6) continue; const need = [s, s + 1, s + 2].filter(x => x !== r).map(x => base + x); if (need.every(x => H[q][x] > 0)) { const take = sg => { for (const x of need) H[q][x] -= sg; ex[q] += sg; }; if (wantsClaim(q, take)) { bestSeq = need; break; } } }
      if (bestSeq) { for (const x of bestSeq) { H[q][x]--; vis[x]++; } vis[t]++; ex[q]++; markPure(pure[q], t); st.chow++; p = q; claimed = true; } }
    if (claimed) { needDraw = false; continue; }
    p = (p + 1) % nP; needDraw = true;
  }
  st.draw++; return null;
}
function markPure(pp, t) { if (isH(t)) return; const col = Math.floor(t / 9); if (!pp[0]) { pp[0] = 1; pp[1] = col; } else if (pp[1] !== col) pp[1] = -1; }
function isPure(c, e, pp) { let col = -1; if (pp[0] && pp[1] < 0) return false; if (pp[0]) col = pp[1]; for (let t = 0; t < 18; t++) if (c[t]) { const k = Math.floor(t / 9); if (col < 0) col = k; else if (col !== k) return false; } return col >= 0; }
if (require.main === module) {
  const a = process.argv; E.setSeed(7); const N = +a[2], D = +a[3], T = a[4].split(''), o = { ...DEF, ...(a[5] ? JSON.parse(a[5]) : {}) }; o.nP = T.length;
  const st = { draw: 0, tsumo: 0, ron: 0, furi: 0, pung: 0, chow: 0, turns: 0, dealin: new Array(o.nP).fill(0) }; const wins = new Array(o.nP).fill(0), hands = new Array(o.nP).fill(0), purew = [0, 0];
  for (let g = 0; g < N; g++) { const sc = new Array(o.nP).fill(0); const sh = g % o.nP; // obrot miejsc
    for (let k = 0; k < D; k++) { const rot = (sh + k) % o.nP; const ty = T.map((_, i) => T[(i + rot) % o.nP]); const r = game(ty, o, st); if (!r) continue; const W = (r.w + rot) % o.nP; hands[W]++; const mult = o.pure && r.pure ? 2 : 1; if (r.pure) purew[T[W] === 'X' ? 0 : 1]++;
      if (r.from >= 0 && o.pay === 'all') st.dealin[(r.from + rot) % o.nP]++;
      if (r.from < 0 || o.pay === 'all') { for (let q = 0; q < o.nP; q++) if (q !== W) sc[q] -= mult; sc[W] += mult * (o.nP - 1); } else { const F = (r.from + rot) % o.nP; st.dealin[F]++; sc[F] -= mult * (o.nP - 1); sc[W] += mult * (o.nP - 1); } }
    const mx = Math.max(...sc), top = sc.map((x, i) => x === mx ? i : -1).filter(i => i >= 0); for (const i of top) wins[i] += 1 / top.length; }
  const R = N * D, f = x => (100 * x / N).toFixed(0);
  console.log(a[4], JSON.stringify(a[5] ? JSON.parse(a[5]) : {}), D, 'rozdan: partie', wins.map(f).join('/'), '| rozdania wygrane', hands.map(x => (100 * x / R).toFixed(0)).join('/'), 'remis', (100 * st.draw / R).toFixed(0) + '%', 'z dobrania', (100 * st.tsumo / R).toFixed(0) + '%', 'z cudzej', (100 * st.ron / R).toFixed(0) + '%', '| dal wygrana', st.dealin.map(x => (100 * x / R).toFixed(0)).join('/'), '| przejecia na rozdanie', (st.pung / R).toFixed(1), (st.chow / R).toFixed(1), 'furiten', (100 * st.furi / R).toFixed(0) + '%', 'dobran', (st.turns / R).toFixed(0), o.pure ? 'czysty X/h ' + purew.join('/') : '');
}
module.exports = { shanten, game };
