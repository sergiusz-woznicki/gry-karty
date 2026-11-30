// Miasto Wyroczni (gry/spec-coop-klimat/coop-klimat-allin-wyrocznia.txt): Optrita: Lines na talii All In, kampania 7 sezonow.
// node wyrocznia.js N [h|X] [scenariusz 1-7|all] [role np. KB]   role: K kartografka, B brygadzista, E epigraficzka, F fotograf
// Kolory: 0 drzewo, 1 skarabeusz, 2 maska, 3 zegar. Rangi 2-14 (J 11, Q 12, K 13, A 14); dziesiatki poza gra.
const E = require('./engine.js'); const { S, R } = E;
const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
// symbole z kart (coop-klimat-karty.txt); M moneta, S spirala, O oko
const SYM = [
  { 2: 'BWW', 3: '4M', 4: 'BWM', 5: '5S', 6: 'BM', 7: 'FFS', 8: 'BWS', 9: 'FF', 11: 'FS', 12: 'BF', 13: 'FS', 14: 'B' },
  { 2: 'BMO', 3: '4M', 4: 'FFB', 5: 'FBO', 6: 'BM', 7: 'FFS', 8: 'BWS', 9: 'FF', 11: '3', 12: 'BS', 13: 'FS', 14: 'B' },
  { 2: 'FFM', 3: 'FFB', 4: '4M', 5: 'FBM', 6: '5S', 7: 'BM', 8: 'FM', 9: 'BFS', 11: 'BF', 12: 'FS', 13: 'BS', 14: 'F' },
  { 2: 'FFF', 3: 'FFB', 4: '4M', 5: 'FBM', 6: '5S', 7: 'BM', 8: '4', 9: 'BFS', 11: 'BS', 12: '3', 13: 'BS', 14: 'F' }];
const has = (c, s) => SYM[S(c)][R(c)].includes(s);
function lines() { const L = []; for (let i = 0; i < 6; i++) { const r = [], c = []; for (let j = 0; j < 6; j++) { r.push(i * 6 + j); c.push(j * 6 + i); } L.push(r, r.slice().reverse(), c, c.slice().reverse()); } return L; }
const LN = lines();
const known = g => g.up || g.kn;

// scenariusze: TP znaleziska, TG pustynia, W limit tygodni, nodiag, dunes (spirale = wydmy), tree (+1 za wygrana drzewem), mask (straznik zawsze maska), proph (przepowiednia tygodnia), coins (start)
const SC = {
  1: { TP: 26, TG: 10 },
  2: { TP: 26, TG: 10, nodiag: 1, coins: 2 },
  3: { TP: 24, TG: 12, W: 5, coins: 2 },
  4: { TP: 24, TG: 17, dunes: 1, coins: 2 },
  5: { TP: 38, TG: 9, tree: 1, coins: 2 },
  6: { TP: 31, TG: 9, mask: 1, coins: 2 },
  7: { TP: 36, TG: 8, proph: 1, coins: 2 },
};
for (const k in SC) { const v = process.env['SC' + k]; if (v) Object.assign(SC[k], JSON.parse(v)); }
const COINS = process.env.COINS === undefined ? 1 : +process.env.COINS; // monety w ogole
const EPI = +process.env.EPI || 1; // epigraficzka: przegrana o tyle rang = wygrana
const COST = +process.env.COST || 2; // sondaz za dwie monety
const EYE = process.env.EYE === undefined ? 1 : +process.env.EYE;

function est(st, c, li, unk) {
  const l = LN[li], s = S(c), n = unk.length || 1;
  const us = unk.filter(x => S(x) === s), lo = us.filter(x => R(x) < R(c) || (st.ab.E && R(x) - R(c) <= EPI && R(x) > R(c))).length;
  const ud = st.cfg.dunes ? unk.filter(x => S(x) !== s && has(x, 'S')).length : 0;
  const ut = unk.filter(x => S(x) === st.tr && S(x) !== s).length;
  let pr = 1, win = 0, seenT = 0, hid = 0;
  for (const p of l) {
    const g = st.g[p]; if (!g) continue;
    if (known(g)) {
      if (S(g.c) === s) return win + pr * (R(c) > R(g.c) || (st.ab.E && R(g.c) - R(c) <= EPI) ? 1 : 0);
      if (st.cfg.dunes && has(g.c, 'S')) return win;
      if (S(g.c) === st.tr) seenT++;
    } else { const a = us.length / n, d = ud / n; win += pr * a * (us.length ? lo / us.length : 0); pr *= Math.max(0, 1 - a - d); hid++; }
  }
  if (s === st.tr) return win + pr;
  const rest = Math.max(1, n - us.length - ud);
  const clear = seenT ? 0 : Math.pow(Math.max(0, 1 - ut / rest), hid);
  return win + pr * (clear + (1 - clear) * (st.ab.F ? 1 : 0));
}
function unkOf(st) { const u = st.deck.slice(); st.g.forEach(q => { if (q && !known(q)) u.push(q.c); }); return u; }
const full = (st, li) => LN[li].every(p => st.g[p]);
const any = (st, li) => LN[li].some(p => st.g[p]);
function moves(st) {
  const m = []; for (let i = 0; i < 24; i++) { const f = full(st, i); if (f || (st.ab.B && any(st, i))) for (const c of st.hand) m.push([c, i, !f]); } return m;
}
function capture(st, c) { // zdobyte znalezisko: symbole
  if (COINS && has(c, 'M')) st.coins++;
  if (EYE && has(c, 'O')) { const hid = []; st.g.forEach(q => { if (q && !q.up) hid.push(q); }); E.shuffle(hid); hid.slice(0, 3).forEach(q => q.up = true); }
}
function chal(st, c, li, under) { // true = znalezisko
  if (under) st.ab.B = 0;
  const l = LN[li];
  for (const p of l) {
    const g = st.g[p]; if (!g) continue; g.up = true;
    if (S(g.c) === S(c)) {
      let w = R(c) > R(g.c);
      if (!w && st.ab.E && R(g.c) - R(c) <= EPI) { w = true; st.ab.E = 0; }
      st.out.push(g.c, c); st.g[p] = null; if (w) capture(st, g.c); return w;
    }
    if (st.cfg.dunes && has(g.c, 'S')) { st.out.push(c); return false; }
  }
  const tr = l.filter(p => st.g[p] && S(st.g[p].c) === st.tr && S(c) !== st.tr);
  if (tr.length && !st.ab.F) { const p = tr.reduce((a, b) => R(st.g[a].c) < R(st.g[b].c) ? a : b); st.out.push(st.g[p].c, c); st.g[p] = null; return false; }
  if (tr.length) st.ab.F = 0;
  const ps = l.filter(p => st.g[p]);
  const p = ps.reduce((a, b) => { const v = q => (EYE && has(st.g[q].c, 'O') ? 100 : 0) + (COINS && has(st.g[q].c, 'M') ? 20 : 0) + R(st.g[q].c); return v(a) >= v(b) ? a : b; });
  st.out.push(st.g[p].c, c); capture(st, st.g[p].c); st.g[p] = null; return true;
}
const clO = st => ({ ...st, ab: { ...st.ab }, g: st.g.map(x => x && { ...x }), out: st.out.slice(), hand: st.hand.slice(), deck: st.deck.slice() });
function detO(st) { const x = clO(st), hid = []; x.g.forEach(q => { if (q && !known(q)) hid.push(q); }); const pool = hid.map(q => q.c).concat(x.deck); E.shuffle(pool); hid.forEach((q, i) => q.c = pool[i]); x.deck = pool.slice(hid.length); return x; }
function best(st, type) {
  const M = moves(st); if (!M.length) return null; const u = unkOf(st);
  let cand = M.map(m => [est(st, m[0], m[1], u) - (m[2] ? .05 : 0) - R(m[0]) * .002, m]).sort((x, y) => y[0] - x[0]);
  if (type !== 'X') return cand[0];
  cand = cand.slice(0, 8); const sc = cand.map(() => 0);
  for (let k = 0; k < 10; k++) { const w = detO(st); cand.forEach(([, mv], j) => { const x = clO(w); let s = chal(x, mv[0], mv[1], mv[2]) ? 1 : 0; x.hand.splice(x.hand.indexOf(mv[0]), 1); while (x.hand.length) { const b = best(x, 'h'); if (!b) break; if (chal(x, b[1][0], b[1][1], b[1][2])) s++; x.hand.splice(x.hand.indexOf(b[1][0]), 1); } sc[j] += s; }); }
  const j = sc.indexOf(Math.max(...sc)); return [sc[j] / 10, cand[j][1]];
}
function game(cfg, roles, type) {
  const d = E.shuffle(E.deck(2).filter(c => R(c) !== 10));
  const st = { cfg, g: d.slice(0, 36).map((c, i) => ({ c, up: !cfg.nodiag && Math.floor(i / 6) + i % 6 === 5, kn: false })), deck: d.slice(36), out: [], hand: [], tr: 0, coins: cfg.coins || 0, ab: {} };
  let me = 0, gr = cfg.startG || 0, wk = 0, proph = 0;
  while (true) {
    wk++; if (wk === 1 || !process.env.ONCE) { st.ab = {}; for (const r of roles) st.ab[r] = 1; }
    if (st.ab.K) { if (process.env.ONCE) st.ab.K = 0; const hid = []; st.g.forEach(q => { if (q && !known(q)) hid.push(q); }); E.shuffle(hid); hid.slice(0, 2).forEach(q => q.kn = true); }
    const h = st.deck.splice(0, 7); let trc;
    if (cfg.mask) { // straznik zawsze maska; odkladasz najslabsza karte
      st.tr = 2; let b = 0, bv = 1e9; h.forEach((c, i) => { st.hand = h.filter((_, j) => j !== i); const u = unkOf(st); const v = Math.max(...LN.map((_, li) => full(st, li) ? est(st, c, li, u) : 0)); if (v < bv) { bv = v; b = i; } }); trc = h[b];
    } else {
      let b = 0, bv = -1e9; h.forEach((c, i) => { st.tr = S(c); st.hand = h.filter((_, j) => j !== i); const u = unkOf(st); const v = st.hand.reduce((a, x) => a + Math.max(...LN.map((_, li) => full(st, li) ? est(st, x, li, u) : 0)), 0); if (v > bv) { bv = v; b = i; } }); trc = h[b]; st.tr = S(trc);
    }
    st.hand = h.filter(c => c !== trc); st.out = []; let won = 0, lost = 0;
    if (cfg.proph) { const u = unkOf(st); proph = Math.round(st.hand.reduce((a, x) => a + Math.max(...LN.map((_, li) => full(st, li) ? est(st, x, li, u) : 0)), 0) * .92); }
    while (st.hand.length) {
      let b = best(st, type); if (!b) { lost += st.hand.length; st.out.push(...st.hand); st.hand = []; break; }
      // moneta: sondaz pierwszej nieznanej karty w wykopie
      if (COINS && st.coins >= COST && b[0] < .7) { const p = LN[b[1][1]].find(p => st.g[p] && !known(st.g[p])); if (p !== undefined) { st.coins -= COST; st.g[p].kn = true; b = best(st, type); } }
      const m = b[1];
      if (chal(st, m[0], m[1], m[2])) { won++; if (cfg.tree && S(m[0]) === 0) me++; } else lost++;
      st.hand.splice(st.hand.indexOf(m[0]), 1);
    }
    me += won; gr += lost; if (cfg.proph && won === proph) me += 2;
    if (gr >= cfg.TG) return { w: 0, wk, coins: st.coins };
    if (me >= cfg.TP) return { w: 1, wk, coins: st.coins };
    if (cfg.W && wk >= cfg.W) return { w: 0, wk, coins: st.coins };
    const rm = new Set(); for (let i = 0; i < 24; i += 2) if (LN[i].every(p => !st.g[p] || st.g[p].up)) LN[i].forEach(p => { if (st.g[p]) rm.add(p); });
    const pool = st.deck.concat(trc, st.out, [...rm].map(p => st.g[p].c)); rm.forEach(p => st.g[p] = null); E.shuffle(pool);
    for (let p = 0; p < 36; p++) if (!st.g[p]) st.g[p] = { c: pool.pop(), up: false, kn: false }; st.deck = pool;
  }
}
const a = process.argv; const N = +a[2] || 200, type = a[3] || 'h', which = a[4] || 'all';
const PAIRS = a[5] ? [a[5]] : ['KB', 'KE', 'KF', 'BE', 'BF', 'EF'];
E.setSeed(+process.env.SEED || 7);
for (const k of (which === 'all' ? Object.keys(SC) : [which])) {
  const cfg = SC[k]; const out = [];
  for (const rp of PAIRS) { let w = 0; const wks = [], co = []; for (let i = 0; i < N; i++) { const r = game(cfg, rp.split(''), type); w += r.w; wks.push(r.wk); co.push(r.coins); } out.push(rp + ' ' + (100 * w / N).toFixed(0) + '%'); if (PAIRS.length === 1) out.push('tyg ' + avg(wks).toFixed(1) + ' monet na koniec ' + avg(co).toFixed(1)); }
  console.log('sezon', k, JSON.stringify(cfg), type, '|', out.join('  '));
}
