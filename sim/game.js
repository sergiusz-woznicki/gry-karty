// full solo/coop game: auction + play
const E = require('./engine.js'), So = require('./solo.js'); const { S, R } = E;
const PH = h => h.reduce((a, c) => a + Math.max(0, R(c) - 10), 0);
// wyrownanie (polbrydz porownawczy): strona gracza ma mniej PH niz norma cfg.wyr: dostaje roznice, ma wiecej: dostaje automa
const wyr = (cfg, x) => cfg.wyr === undefined ? x.p : x.ph < cfg.wyr ? [x.p[0] + cfg.wyr - x.ph, x.p[1]] : [x.p[0], x.p[1] + x.ph - cfg.wyr];
const SCORE = { G5: (K, t) => t >= K ? [2 * K + t - K + (K >= 6 ? 5 : 0), 0] : [0, 4 * (K - t)], Z1: (K, t) => t >= K ? [2 * K + t - K, 0] : [0, 4 * (K - t)], P11: (K, t) => t === K ? [2 * K, 0] : t > K ? [K, 2 * (t - K)] : [0, 4 * (K - t)], S0: (K, t) => t === K ? [2 * K + 3, 0] : t > K ? [2 * K, 0] : [0, 5 + 3 * (K - t)] };
// ---- automa bid predicates: can(tops, K, s)
const F = c => R(c) >= 11;
function sila(tops, s) { let v = 0; for (const c of tops) { if (F(c)) v++; if (S(c) === s) v++; } return v; }
const CAN = {
  norm: (t, K, s) => { const m = K === 4 ? 11 : K === 5 ? 13 : 14; return tab(t, K, s, m, K <= 6 ? 1 : K - 5); },
  aggr: (t, K, s) => { const m = K === 4 ? 11 : K === 5 ? 12 : K === 6 ? 13 : 14; return tab(t, K, s, m, K <= 7 ? 1 : 2); },
  sila0: (t, K, s) => sila(t, s) >= K, // cautious
  sila1: (t, K, s) => sila(t, s) >= K - 1, // aggressive
  sila0n: (t, K, s) => s < 4 && sila(t, s) >= K, sila1n: (t, K, s) => s < 4 && sila(t, s) >= K - 1, sila0x: (t, K, s) => s < 4 && Math.min(6, sila(t, s)) >= K, sila1x: (t, K, s) => s < 4 && (Math.min(6, sila(t, s) + 1)) >= K, sila2x: (t, K, s) => s < 4 && Math.min(7, sila(t, s) + 2) >= K,
  silaM: (t, K, s) => s < 4 && sila(t, s) >= K + 1, silaC6: (t, K, s) => s < 4 && Math.min(6, sila(t, s)) >= K, silaC5: (t, K, s) => s < 4 && Math.min(5, sila(t, s)) >= K,
  silaA: (t, K, s) => sila(t, s) + (s < 4 && t.some(c => c === s * 16 + 14) ? 1 : 0) >= K,
};
function tab(t, K, s, m, need) { if (s < 4) return t.filter(c => S(c) === s && R(c) >= m).length >= need; const ss = new Set(t.filter(c => R(c) >= m).map(S)); return ss.size >= need + 1; }
function autoBid(tops, cur, can, step, Kmin, Kmax) { // step 'next' only next denomination, 'low' = lowest satisfied, 'lvl' = lowest within current-or-next level
  const lo = Math.max(cur + 1, Kmin * 5);
  if (step === 'jump') { for (let K = Kmax; K >= Math.max(Kmin, Math.floor(lo / 5)); K--) for (let x = K * 5 + 4; x >= Math.max(lo, K * 5); x--) if (can(tops, K, x % 5)) return x; return -1; }
  if (step === 'open') { if (cur < 0) return autoBid(tops, cur, can, 'jump', Kmin, Kmax); step = 'low'; }
  const hi = step === 'next' ? lo : step === 'lvl' ? lo + 4 : Kmax * 5 + 4;
  for (let b = lo; b <= Math.min(hi, Kmax * 5 + 4); b++) if (can(tops, Math.floor(b / 5), b % 5)) return b;
  return -1;
}
function dealG(cfg) {
  const d = E.shuffle(E.deck(cfg.low || 7)); const h = []; let p = 0; for (let i = 0; i < cfg.nH; i++) { h.push(d.slice(p, p + cfg.T)); p += cfg.T; }
  return { hands: h, pool: d.slice(p) };
}
// human EV table: bids as team and defending
function evHuman(cfg, hands, me, tops, allCards, N) {
  const known = new Set(hands[me].concat(tops)); const unk = allCards.filter(c => !known.has(c));
  const ev = [{}, {}]; const M = [];
  for (let i = 0; i < N; i++) { E.shuffle(unk); const hs = []; let p = 0; for (let j = 0; j < cfg.nH; j++) { if (j === me) hs.push(hands[me]); else { hs.push(unk.slice(p, p + cfg.T)); p += cfg.T; } } let rest = unk.slice(p); if (cfg.nA) rest = rest.slice(0, cfg.nA - tops.length); M.push([hs, rest]); }
  const hSeats = cfg.seats.map((x, i) => x === 'H' ? i : -1).filter(i => i >= 0), aSeat = cfg.seats.indexOf('A');
  for (let w = 0; w < 2; w++) for (let s = 0; s < 5; s++) for (let K = cfg.Kmin; K <= cfg.T; K++) {
    let tot = 0;
    for (const [hs, rest] of M) {
      const st = So.mk({ seats: cfg.seats, hands: hs, cols: So.build(tops, rest), trump: s, K, declTeam: w, lead: w ? aSeat : hSeats[me], P: cfg.P, autoF: cfg.autoF });
      E.rollout(st); const p = (w && cfg.scA || cfg.sc)(K, st.tricks[w], cfg.T); tot += w ? p[1] - p[0] : p[0] - p[1];
    }
    ev[w][K * 5 + s] = tot / N;
    if (w === 0 && tot / N < -7) { for (let k2 = K + 1; k2 <= cfg.T; k2++) ev[w][k2 * 5 + s] = -20; break; }
  }
  return ev;
}
function novEV(cfg, hand) { // novice: estimated tricks per suit
  const est = []; const cnt = [0, 0, 0, 0]; for (const c of hand) cnt[S(c)]++;
  for (let s = 0; s < 5; s++) { let e = 0; for (const c of hand) e += [0, .15, .35, .7, 1][Math.max(0, R(c) - 10)]; if (s < 4) e += Math.max(0, cnt[s] - 2) * 0.75; est.push(e * (cfg.nov || 1.3) + (cfg.nH - 1) * 1.2); }
  return est;
}
function playGame(cfg, hum) {
  const g = dealG(cfg); const all = g.hands.flat().concat(g.pool); let pool = g.pool.slice(); let tops = pool.splice(0, cfg.w0); const cap = cfg.w0 + (cfg.add === undefined ? cfg.nH : cfg.add);
  const order = ['A']; for (let i = 0; i < cfg.nH; i++) order.push(i);
  const can = typeof cfg.can === 'function' ? cfg.can : CAN[cfg.can];
  let cur = -1, owner = null, passes = 0, t = 0; const evc = {}; const np = order.length; const log = [];
  const humBid = i => {
    if (hum !== 'h') {
      const key = i + '|' + tops.length; const ev = evc[key] || (evc[key] = evHuman(cfg, g.hands, i, tops, all, hum === 'Y' ? 8 : 24));
      let base = cur < 0 ? 0 : owner === 'A' ? ev[1][cur] : ev[0][cur]; let bv = base + 0.3 + (owner !== null && owner !== 'A' ? 1 : 0), bid = -1;
      for (let b = Math.max(cur + 1, cfg.Kmin * 5); b <= cfg.T * 5 + 4; b++) if (ev[0][b] > bv) { bv = ev[0][b]; bid = b; } return bid;
    }
    const est = novEV(cfg, g.hands[i]); let best = -1, bs = -1;
    for (let s = 0; s < 5; s++) if (best < 0 || est[s] > best) { best = est[s]; bs = s; }
    if (owner !== null && owner !== 'A') return -1; let b = cfg.Kmin * 5 + bs; while (b <= cur) b += 5; return Math.floor(b / 5) <= Math.round(best) ? b : -1;
  };
  let guard = 0;
  while (guard++ < 60) {
    const who = order[t % np]; let bid = -1;
    if (who === 'A') {
      if (owner !== 'A') {
        bid = autoBid(tops, cur, can, cfg.step, cfg.Kmin, cfg.T);
        let added = 0; while (bid < 0 && cur >= 0 && tops.length < cap && added < (cfg.perTurn || 1) && pool.length) { tops.push(pool.shift()); added++; bid = autoBid(tops, cur, can, cfg.step, cfg.Kmin, cfg.T); }
        if (bid < 0 && cur < 0 && cfg.forceOpen) { let bs = 0; for (let s = 1; s < 4; s++) if (sila(tops, s) > sila(tops, bs)) bs = s; bid = cfg.Kmin * 5 + bs; }
      }
    } else bid = humBid(who);
    if (bid >= 0) { cur = bid; owner = who; passes = 0; log.push([who, bid]); } else passes++;
    t++; if ((cur >= 0 && passes >= np - 1) || passes >= np) break;
  }
  if (cur < 0) return { pass: 1, p: [0, 0], ph: PH(g.hands.flat()) };
  const K = Math.floor(cur / 5), s = cur % 5, decl = owner === 'A' ? 1 : 0;
  const hSeats = cfg.seats.map((x, i) => x === 'H' ? i : -1).filter(i => i >= 0), aSeat = cfg.seats.indexOf('A');
  let rest = pool, dead = []; if (cfg.nA) { dead = pool.slice(cfg.nA - tops.length); rest = pool.slice(0, Math.max(0, cfg.nA - tops.length)); }
  const st = So.mk({ seats: cfg.seats, hands: g.hands, cols: So.build(tops, rest), dead, trump: s, K, declTeam: decl, lead: decl ? aSeat : hSeats[owner], P: cfg.P, autoF: cfg.autoF });
  const util = (x, team) => { const p = (x.declTeam && cfg.scA || cfg.sc)(x.K, x.tricks[x.declTeam], x.T); return team === x.declTeam ? p[0] - p[1] : p[1] - p[0]; };
  while (st.done < st.T) { const q = st.turn; E.applyCard(st, q, st.own[q] ? st.autoF(st, q) : hum === 'X' ? E.mcPlay(st, q, 20, util) : hum === 'Y' ? E.mcPlay(st, q, 3, util) : E.heur(st, q)); }
  const tr = st.tricks[decl], sc = (decl && cfg.scA || cfg.sc)(K, tr, cfg.T); const p = decl ? [sc[1], sc[0]] : sc;
  return { p, K, s, decl, tr, nb: log.length, cols: tops.length, ph: PH(g.hands.flat()) };
}
function regPH(r) { const n = r.length, mx = r.reduce((a, x) => a + x.ph, 0) / n, v = x => x.p[0] - x.p[1], my = r.reduce((a, x) => a + v(x), 0) / n; let xy = 0, xx = 0; for (const x of r) { xy += (x.ph - mx) * (v(x) - my); xx += (x.ph - mx) ** 2; } return `srPH ${mx.toFixed(1)} nachyl ${(xy / xx).toFixed(2)}`; }
// szanse partii (do 50 albo "seria":8 rozdan) przy roznych forach automy: opcja "fory":[0,5,...]
function fory(cfg, r) { return (cfg.fory || []).map(h => { let w = 0; for (let i = 0; i < 6000; i++) { let a = 0, b = h, n = 0; while (cfg.seria ? n < cfg.seria : a < 50 && b < 50 && n < 99) { const x = wyr(cfg, r[(E.rnd() * r.length) | 0]); a += x[0]; b += x[1]; n++; } w += a > b ? 1 : 0; } return h + ': ' + (w / 60).toFixed(0) + '%'; }).join(' '); }
function stats(cfg, D, hum, sd) {
  E.setSeed(sd || 11); const r = []; for (let i = 0; i < D; i++) r.push(playGame(cfg, hum));
  const m = k => r.reduce((a, x) => a + x.p[k], 0) / D; const pass = r.filter(x => x.pass).length;
  const side = d => { const a = r.filter(x => !x.pass && x.decl === d); const K = {}; a.forEach(x => K[x.K] = (K[x.K] || 0) + 1); return `${(100 * a.length / D).toFixed(0)}% K${JSON.stringify(K).replace(/"/g, '')} ex/ov/dn ${[x => x.tr === x.K, x => x.tr > x.K, x => x.tr < x.K].map(f => (100 * a.filter(f).length / (a.length || 1)).toFixed(0)).join('/')}`; };
  let w = 0, len = 0; for (let i = 0; i < 6000; i++) { let a = 0, b = cfg.hA || 0, n = 0; while (a < 50 && b < 50 && n < 99) { const x = wyr(cfg, r[(E.rnd() * D) | 0]); a += x[0]; b += x[1]; n++; } w += a > b ? 1 : a === b ? .5 : 0; len += n; }
  return `${hum}: pts H ${m(0).toFixed(1)} A ${m(1).toFixed(1)} WIN ${(w / 60).toFixed(0)}% (${(len / 6000).toFixed(1)}d) | H decl ${side(0)} | A decl ${side(1)} | pass ${pass} bids ${(r.reduce((a, x) => a + (x.nb || 0), 0) / D).toFixed(1)} ${regPH(r)} ${fory(cfg, r)}`;
}
module.exports = { PH, wyr, fory, regPH, SCORE, CAN, stats, playGame, sila, autoBid, F };
if (require.main === module) {
  const SA = (K, t) => t >= K ? [2 * K, 0] : [0, 4 * (K - t)];
  const SA2 = (K, t) => t >= K ? [2 * K, 2 * (t - K)] : [0, 4 * (K - t)]; // automa bez kary, obroncy 2 za nadrobke
  const SOLO = { scA: process.env.SA ? SA : null, nH: 1, T: 8, Kmin: 4, w0: 4, seats: ['H', 'A'], P: { ...So.P, lead: 'L5' }, sc: SCORE.P11, step: 'low', perTurn: 1, forceOpen: 1 };
  const o = JSON.parse(process.argv[2]); const D = o.D || 800; const P = { ...SOLO.P, ...(o.P || {}) }; const cfg = { ...SOLO, can: 'sila0', ...o, P, sc: SCORE[o.sc || 'P11'], scA: o.SA === 0 ? null : o.SA === 2 ? SA2 : SA }; P.greedy = o.SA === 0 ? 0 : 1;
  for (const h of (o.h || 'X').split('')) console.log(o.name || process.argv[2], stats(cfg, D, h, o.sd));
}
