// marked-back deck: automa holds nA cards face down, public: suit + dot (rank>=dot)
const E = require('./engine.js'), So = require('./solo.js'); const { S, R } = E; const G = require('./game.js');
function autoM(st, seat) {
  const trump = st.trump, dot = st.dot, P = st.P, H = st.cols[seat].map(c => c[0]); const d = c => R(c) >= dot ? 1 : 0;
  const cnt = [0, 0, 0, 0]; for (const c of H) cnt[S(c)]++;
  const t = st.tricks[st.declTeam]; const want = t < st.K || (P.greedy && st.declTeam === 1) || P.feed === 0;
  const pick = (arr, f) => { let b = arr[0], bv = -1e9; for (const c of arr) { const v = f(c); if (v > bv) { bv = v; b = c; } } return b; };
  if (!st.trick.length) {
    if (!want) return pick(H, c => -d(c) * 10 - (S(c) === trump ? 20 : 0) + cnt[S(c)]);
    const decl = st.declTeam === 1;
    if (P.mlead === 'T' || (P.mlead === 'TD' && decl)) return pick(H, c => (S(c) === trump ? 100 : 0) + d(c) * 10 + cnt[S(c)]);
    if (P.mlead === 'TM') return pick(H, c => (S(c) === trump && d(c) ? 100 : 0) + d(c) * 10 + cnt[S(c)] - (S(c) === trump ? 5 : 0));
    return pick(H, c => d(c) * 10 + cnt[S(c)] - (S(c) === trump ? 50 : 0));
  }
  const led = S(st.trick[0].c); let win = st.trick[0]; for (const x of st.trick) if (x !== win && E.beats(x.c, win.c, trump)) win = x;
  const pw = st.team[win.seat] === 1; const L = H.filter(c => S(c) === led);
  if (L.length) {
    const hopeless = S(win.c) !== led || R(win.c) === 14;
    const hi = want ? !hopeless && !pw : hopeless;
    if (want && hi && P.econ && R(win.c) <= P.econ) { const lo = L.filter(c => !d(c)); if (lo.length) return lo[0]; }
    return pick(L, c => hi ? d(c) : -d(c));
  }
  if (want && !pw) { const T = H.filter(c => S(c) === trump); if (T.length) { const ov = S(win.c) === trump; return pick(T, c => ov ? d(c) : -d(c)); } }
  return pick(H, c => (S(c) === trump ? -100 : 0) + (want ? -d(c) : d(c)) * 10 - cnt[S(c)] * .5);
}
function play(cfg, hum) {
  const dot = cfg.dot || 11; const d = E.shuffle(E.deck(cfg.low || 7)); const hands = []; let p = 0;
  for (let i = 0; i < cfg.nH; i++) { hands.push(d.slice(p, p + cfg.T)); p += cfg.T; }
  const A = d.slice(p, p + cfg.nA), dead = d.slice(p + cfg.nA); const cols = A.map(c => [c]);
  const dd = c => R(c) >= dot ? 1 : 0; const dots = A.filter(dd).length; const len = [0, 0, 0, 0]; A.forEach(c => len[S(c)]++);
  const ld = [0, 0, 0, 0]; A.forEach(c => ld[S(c)] += dd(c));
  const limit = s => len[s] + dots - cfg.minus;
  const hS = cfg.seats.map((x, i) => x === 'H' ? i : -1).filter(i => i >= 0), aS = cfg.seats.indexOf('A');
  const mk = (K, s, decl, lead) => { const st = So.mk({ seats: cfg.seats, hands, cols, dead, trump: s, K, declTeam: decl, lead, P: cfg.P, autoF: autoM }); st.dot = dot; return st; };
  const util = (x, team) => { const q = (x.declTeam && cfg.scA || cfg.sc)(x.K, x.tricks[x.declTeam], x.T); return team === x.declTeam ? q[0] - q[1] : q[1] - q[0]; };
  if (cfg.feat) {
    const s = (E.rnd() * 4) | 0, st = mk(5, s, 1, aS);
    while (st.done < st.T) { const q = st.turn; E.applyCard(st, q, st.own[q] ? autoM(st, q) : E.mcPlay(st, q, 16, util)); }
    return { len: len[s], ld: ld[s], dots, t: st.tricks[1] };
  }
  const order = ['A']; for (let i = 0; i < cfg.nH; i++) order.push(i);
  let cur = -1, owner = null, passes = 0, t = 0, nb = 0; const ev = {};
  const calc = who => {
    const ee = [{}, {}], N = hum === 'Y' ? 8 : 24; const base = mk(4, 0, 0, hS[who]); const dets = [];
    for (let i = 0; i < N; i++) dets.push(E.determinize(base, hS[who]));
    for (let w = 0; w < 2; w++) for (let s = 0; s < 5; s++) for (let K = cfg.Kmin; K <= cfg.T; K++) {
      let tot = 0;
      for (const x of dets) { const st = E.cloneSt(x); st.K = K; st.trump = s; st.declTeam = w; st.turn = w ? aS : hS[who]; E.rollout(st); const q = (w && cfg.scA || cfg.sc)(K, st.tricks[w], cfg.T); tot += w ? q[1] - q[0] : q[0] - q[1]; }
      ee[w][K * 5 + s] = tot / N;
    }
    return ee;
  };
  while (t < 60) {
    const who = order[t % order.length]; let bid = -1;
    if (who === 'A') {
      if (owner !== 'A') {
        for (let b = Math.max(cur + 1, cfg.Kmin * 5); b <= cfg.T * 5 + 3; b++) if (b % 5 < 4 && limit(b % 5) >= Math.floor(b / 5)) { bid = b; break; }
        if (bid < 0 && cur < 0) { let bs = 0; for (let s = 1; s < 4; s++) if (limit(s) > limit(bs)) bs = s; bid = cfg.Kmin * 5 + bs; }
      }
    } else {
      const e = ev[who] || (ev[who] = calc(who));
      let bv = (cur < 0 ? 0 : owner === 'A' ? e[1][cur] : e[0][cur] + 1) + .3;
      for (let b = Math.max(cur + 1, cfg.Kmin * 5); b <= cfg.T * 5 + 4; b++) if (e[0][b] > bv) { bv = e[0][b]; bid = b; }
    }
    if (bid >= 0) { cur = bid; owner = who; passes = 0; nb++; } else passes++;
    t++; if ((cur >= 0 && passes >= order.length - 1) || passes >= order.length) break;
  }
  const ph = G.PH(hands.flat()); if (cur < 0) return { pass: 1, p: [0, 0], ph };
  const K = Math.floor(cur / 5), s = cur % 5, decl = owner === 'A' ? 1 : 0; const st = mk(K, s, decl, decl ? aS : hS[owner]);
  while (st.done < st.T) { const q = st.turn; E.applyCard(st, q, st.own[q] ? autoM(st, q) : E.mcPlay(st, q, hum === 'X' ? 20 : 3, util)); }
  const tr = st.tricks[decl], sc = (decl && cfg.scA || cfg.sc)(K, tr, cfg.T); return { p: decl ? [sc[1], sc[0]] : sc, K, s, decl, tr, nb, ph };
}
const SA = (K, t) => t >= K ? [2 * K, 0] : [0, 4 * (K - t)];
const o = JSON.parse(process.argv[2]);
const cfg = { nH: 1, T: 8, Kmin: 4, nA: 8, minus: 1, seats: ['H', 'A'], scA: o.SA === 0 ? null : SA, ...o, sc: G.SCORE[o.sc || 'P11'], P: { greedy: o.SA === 0 ? 0 : 1, mlead: 'T', ...(o.P || {}) } };
const D = o.D || 600; E.setSeed(21);
if (o.feat) {
  const tab = {};
  for (let i = 0; i < D; i++) { const r = play(cfg, 'X'); for (const k of ['l+d ' + String(r.len + r.dots).padStart(2), 'len' + r.len, 'dots' + r.dots]) (tab[k] = tab[k] || []).push(r.t); }
  for (const k of Object.keys(tab).sort()) { const a = tab[k]; if (a.length > 8) console.log(o.nA, k.padEnd(9), a.length, (a.reduce((x, y) => x + y, 0) / a.length).toFixed(2), [4, 5, 6, 7].map(q => '>=' + q + ' ' + (a.filter(x => x >= q).length / a.length).toFixed(2)).join(' ')); }
} else for (const h of (o.h || 'XY').split('')) {
  const r = []; for (let i = 0; i < D; i++) r.push(play(cfg, h)); const m = k => r.reduce((a, x) => a + x.p[k], 0) / D;
  const side = q => { const a = r.filter(x => !x.pass && x.decl === q), K = {}; a.forEach(x => K[x.K] = (K[x.K] || 0) + 1); return (100 * a.length / D).toFixed(0) + '% K' + JSON.stringify(K).replace(/"/g, '') + ' ex/ov/dn ' + [x => x.tr === x.K, x => x.tr > x.K, x => x.tr < x.K].map(f => (100 * a.filter(f).length / (a.length || 1)).toFixed(0)).join('/'); };
  let w = 0, len = 0; for (let i = 0; i < 6000; i++) { let a = 0, b = cfg.hA || 0, n = 0; while (a < 50 && b < 50 && n < 99) { const x = G.wyr(cfg, r[(E.rnd() * D) | 0]); a += x[0]; b += x[1]; n++; } w += a > b ? 1 : 0; len += n; }
  console.log(o.name, h, 'pts H', m(0).toFixed(1), 'A', m(1).toFixed(1), 'WIN', (w / 60).toFixed(0) + '% (' + (len / 6000).toFixed(1) + 'd) | H', side(0), '| A', side(1), 'bids', (r.reduce((a, x) => a + (x.nb || 0), 0) / D).toFixed(1), G.regPH(r), G.fory(cfg, r));
}
