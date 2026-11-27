// warianty polbrydza: dziadek, tajny kontrakt, drabina
// node ext.js dziadek N jawny|ukryty wychodzi(0 rozgr,1 obr) prog XX [kara]
// node ext.js tajny N pol|flat|blob|simple|exact XX
// node ext.js drabina M a|b|c|d|e|f XX 4,5,6
const E = require('./engine.js'); const { S, R } = E; const C = require('./comp.js');
const base = C.SC.P11; // 2K / K + 2 za nadrobke / 4 za brakujaca
const hc = h => h.reduce((a, c) => a + Math.max(0, R(c) - 10), 0);
function stat(d) { const n = d.length, m = d.reduce((a, b) => a + b, 0) / n; return [m, Math.sqrt(d.reduce((a, b) => a + (b - m) ** 2, 0) / n)]; }
function corr(x, y) { const [mx, sx] = stat(x), [my, sy] = stat(y); let s = 0; for (let i = 0; i < x.length; i++) s += (x[i] - mx) * (y[i] - my); return (s / x.length / sx / sy).toFixed(2); }
const hp = h => h.reduce((a, c) => a + (R(c) === 14 ? 1 : R(c) === 13 ? .7 : R(c) === 12 ? .35 : R(c) === 11 ? .15 : 0), 0);
const len = (h, s) => h.filter(c => S(c) === s).length;

// ---------- DZIADEK: miejsca 0 rozgrywajacy, 1 obronca, 2 dziadek
function dzState(me, opp, dum, dead, trump, K, lead) {
  return { n: 3, own: [0, 0, 0], team: [0, 1, 0], hands: [me.slice(), opp.slice(), dum.slice()], cols: [null, null, null], dead: dead.slice(), trump, K, declTeam: 0, tricks: [0, 0], trick: [], turn: lead, done: 0, T: 8, voids: [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], open: [0, 0, 1] };
}
function dziadek(D, jawny, lead, Kmin, types, pen) {
  const sc = pen ? ((K, t) => t === K ? [2 * K, 0] : t > K ? [K, 2 * (t - K)] : [0, pen * (K - t)]) : base;
  const Kc = {}; let ex = 0, ov = 0, dn = 0, pass = 0; const pd = [], po = [], x = [], y = [], diff = [], P = [];
  for (let g = 0; g < D; g++) {
    const d = E.shuffle(E.deck(7)), H = [d.slice(0, 8), d.slice(8, 16)], A = d.slice(16, 24), B = d.slice(24);
    const tab = me => {
      const t = [{}, {}], N = 20, unk = H[1 - me].concat(B);
      for (let w = 0; w < 2; w++) for (let s = 0; s < 5; s++) for (let K = Kmin; K <= 8; K++) {
        let tot = 0;
        for (let i = 0; i < N; i++) {
          E.shuffle(unk); const o = unk.slice(0, 8), dm = jawny ? A : unk.slice(8, 16);
          const st = w === 0 ? dzState(H[me], o, dm, [], s, K, lead) : dzState(o, H[me], dm, [], s, K, lead);
          E.rollout(st); const p = sc(K, st.tricks[0]); tot += (w === 0 ? 1 : -1) * (p[0] - p[1]);
        }
        t[w][K * 5 + s] = tot / N;
      }
      return t;
    };
    const ev = [0, 1].map(p => types[p] === 'X' ? tab(p) : null);
    let cur = -1, owner = -1, passes = 0, turn = g & 1;
    for (let q = 0; q < 40; q++) {
      let bid = -1;
      if (types[turn] === 'X') { const t = ev[turn]; let bv = (cur >= 0 ? t[1][cur] : 0) + .3; for (let b = Math.max(cur + 1, Kmin * 5); b < 45; b++) if (t[0][b] > bv) { bv = t[0][b]; bid = b; } }
      else {
        const h = H[turn].concat(jawny ? A : []); let best = 0, bs = 0;
        for (let s = 0; s < 5; s++) { const e = hp(h) * (jawny ? 1.1 : 1.7) + (s < 4 ? Math.max(0, len(h, s) - 3) * .6 : .3) + (jawny ? .5 : .5); if (e > best) { best = e; bs = s; } }
        const k = Math.min(8, Math.round(best)); let b = Kmin * 5 + bs; while (b <= cur) b += 5; if (b <= k * 5 + bs) bid = b;
      }
      if (bid >= 0) { cur = bid; owner = turn; passes = 0; } else { passes++; if ((cur >= 0 && passes >= 1) || passes >= 2) break; }
      turn = 1 - turn;
    }
    if (cur < 0) { pass++; P.push([0, 0]); continue; }
    const K = Math.floor(cur / 5), st = dzState(H[owner], H[1 - owner], jawny ? A : B, jawny ? B : [], cur % 5, K, lead);
    const util = (z, tm) => { const p = sc(K, z.tricks[0]); return tm === 0 ? p[0] - p[1] : p[1] - p[0]; };
    while (st.done < 8) {
      const s = st.turn, pl = s === 1 ? 1 - owner : owner; st.open = s === 2 ? [1, 0, 1] : [0, 0, 1];
      E.applyCard(st, s, types[pl] === 'X' ? E.mcPlay(st, s, 20, util) : E.heur(st, s));
    }
    const t = st.tricks[0], p = sc(K, t); Kc[K] = (Kc[K] || 0) + 1; t === K ? ex++ : t > K ? ov++ : dn++; pd.push(p[0]); po.push(p[1]);
    const q = owner === 0 ? p : [p[1], p[0]]; P.push(q); diff.push(q[0] - q[1]); x.push(hc(H[0]) - hc(H[1])); y.push(q[0] - q[1]);
  }
  console.log('dziadek', jawny ? 'jawny' : 'ukryty', 'lead', lead, 'prog', Kmin, types, 'K', JSON.stringify(Kc), 'ex/ov/dn', ex, ov, dn, 'pass', pass, 'pkt rozgr/obr', stat(pd)[0].toFixed(1), stat(po)[0].toFixed(1), 'corrHCP', corr(x, y), 'p0-p1', stat(diff)[0].toFixed(2), 'sd', stat(diff)[1].toFixed(2), 'do 50:', to50(P));
}
function to50(P) { let w = 0, l = 0; for (let i = 0; i < 5000; i++) { let a = 0, b = 0, n = 0; while (a < 50 && b < 50 && n < 99) { const p = P[(E.rnd() * P.length) | 0]; a += p[0]; b += p[1]; n++; } w += a > b ? 1 : a === b ? .5 : 0; l += n; } return (w / 50).toFixed(0) + '% ' + (l / 5000).toFixed(1) + ' rozd'; }

// ---------- TAJNY B: dwie zapowiedzi naraz (w symulacji jawne w rozgrywce)
const TS = {
  pol: (b, t) => t === b ? [2 * b, 0] : t > b ? [b, 2 * (t - b)] : [0, 4 * (b - t)],
  flat: (b, t) => t === b ? [10, 0] : t > b ? [5, 2 * (t - b)] : [0, 4 * (b - t)],
  blob: (b, t) => t === b ? [10 + b, 0] : [0, 0],
  simple: (b, t) => t === b ? [5 + b, 0] : [0, 0],
  exact: (b, t) => t === b ? [5 + b, 0] : [0, 2 * Math.abs(t - b)],
};
function tajny(D, rule, types) {
  const f = TS[rule], X = [], bidc = {}, diff = [], res = { oba: 0, jeden: 0, zero: 0 }, sum = {}, P = [];
  for (let g = 0; g < D; g++) {
    const d = E.shuffle(E.deck(7)), H = [d.slice(0, 8), d.slice(8, 16)], hid = d.slice(24);
    const chooser = g & 1, lead = 1 - chooser;
    const mk = (hs, dead, tr, bids) => { const st = C.mkState(hs, dead, tr, 9, 0, 8, lead); st.bids = bids; return st; };
    const est = (me, tr) => { const unk = H[1 - me].concat(hid), a = []; for (let i = 0; i < 24; i++) { E.shuffle(unk); const hs = []; hs[me] = H[me]; hs[1 - me] = unk.slice(0, 8); const st = mk(hs, [], tr, [9, 9]); E.rollout(st); a.push(st.tricks[me]); } return a; };
    const nov = (h, tr) => hp(h) * 1.35 + (tr < 4 ? Math.max(0, len(h, tr) - 2) * .6 : .3);
    let tr = 0, bv = -1; for (let s = 0; s < 5; s++) { const a = types[chooser] === 'X' ? stat(est(chooser, s))[0] : nov(H[chooser], s); if (a > bv) { bv = a; tr = s; } }
    const bids = [0, 1].map(me => { const c = x => Math.max(2, Math.min(6, Math.round(x))); if (types[me] !== 'X') return c(nov(H[me], tr)); const a = est(me, tr); let b = 4, best = -99; for (let k = 2; k <= 6; k++) { const v = a.reduce((q, t) => { const p = f(k, t); return q + p[0] - p[1]; }, 0); if (v > best) { best = v; b = k; } } return b; });
    const st = mk(H, hid, tr, bids);
    const score = t => { const p0 = f(bids[0], t[0]), p1 = f(bids[1], t[1]); return [p0[0] + p1[1], p1[0] + p0[1]]; };
    const util = (z, tm) => { const p = score(z.tricks); return p[tm] - p[1 - tm]; };
    while (st.done < 8) { const s = st.turn; E.applyCard(st, s, types[s] === 'X' ? E.mcPlay(st, s, 20, util) : E.heur(st, s)); }
    const p = score(st.tricks); P.push(p); diff.push(p[0] - p[1]); X.push(hc(H[0]) - hc(H[1])); bids.forEach(b => bidc[b] = (bidc[b] || 0) + 1); const s2 = bids[0] + bids[1]; sum[s2] = (sum[s2] || 0) + 1;
    const h = (st.tricks[0] === bids[0]) + (st.tricks[1] === bids[1]); res[h === 2 ? 'oba' : h ? 'jeden' : 'zero']++;
  }
  const [m, sd] = stat(diff); console.log('tajny', rule, types, 'zapowiedzi', JSON.stringify(bidc), 'suma', JSON.stringify(sum), JSON.stringify(res), 'corrHCP', corr(X, diff), 'mean', m.toFixed(2), 'sd', sd.toFixed(2), 'do 50:', to50(P));
}

// ---------- DRABINA: postep w polowkach szczebla
function drabina(M, types, half, rungs) {
  const win = [0, 0], lens = []; let cap = 0; const why = { ex: 0, ov: 0, dn: 0, pass: 0 };
  for (let g = 0; g < M; g++) {
    const L = [0, 1].map(() => Object.fromEntries(rungs.map(r => [r, 0])));
    const left = p => rungs.reduce((a, r) => a + 2 - L[p][r], 0);
    const add = (p, r, q, sim) => {
      const order = r === null ? rungs.slice().sort((a, b) => L[p][b] - L[p][a] || b - a).filter(x => L[p][x] < 2) : [r]; let done = 0;
      const tmp = { ...L[p] }; for (const x of order) while (q > 0 && tmp[x] < 2) { tmp[x]++; q--; done++; } if (!sim) L[p] = tmp; return done;
    };
    const top = rungs[rungs.length - 1];
    const pay = (decl, K, t, sim) => {
      if (t < K) return [0, half.dn(K - t) ? add(1 - decl, null, half.dn(K - t), sim) : 0];
      if (K < rungs[0]) return [0, 0];
      const r = K > top ? null : K;
      if (t === K) return [add(decl, r, 2, sim), 0];
      return [half.ov ? add(decl, r, half.ov, sim) : 0, half.od ? add(1 - decl, null, half.od, sim) : 0];
    };
    let n = 0;
    while (left(0) && left(1) && n < 40) {
      n++; const d = E.shuffle(E.deck(7)), H = [d.slice(0, 8), d.slice(8, 16)], hid = d.slice(24);
      const tab = me => {
        const t = [{}, {}], unk = H[1 - me].concat(hid), N = 16;
        for (let w = 0; w < 2; w++) for (let s = 0; s < 5; s++) for (let K = 4; K <= 8; K++) {
          let tot = 0; const dc = w ? 1 - me : me;
          for (let i = 0; i < N; i++) { E.shuffle(unk); const hs = []; hs[me] = H[me]; hs[1 - me] = unk.slice(0, 8); const st = C.mkState(hs, unk.slice(8), s, K, dc, 8, dc); E.rollout(st); const p = pay(dc, K, st.tricks[dc], true); tot += w ? p[1] - p[0] : p[0] - p[1]; }
          t[w][K * 5 + s] = tot / N;
        }
        return t;
      };
      const tb = [0, 1].map(p => types[p] === 'X' ? tab(p) : null);
      const novb = p => { let best = [0, 0]; for (let s = 0; s < 5; s++) { const e = hp(H[p]) * 1.45 + (s < 4 ? Math.max(0, len(H[p], s) - 2) * .75 : .3); if (e > best[0]) best = [e, s]; } return [Math.round(best[0]), best[1]]; };
      let cur = -1, owner = -1, passes = 0, turn = (n + g) & 1;
      for (let q = 0; q < 40; q++) {
        let bid = -1;
        if (types[turn] === 'X') { const t = tb[turn]; let bv = (cur >= 0 ? t[1][cur] : 0) + .05; for (let b = Math.max(cur + 1, 20); b < 45; b++) if (t[0][b] > bv) { bv = t[0][b]; bid = b; } }
        else { const [k, s] = novb(turn); const cand = rungs.filter(r => L[turn][r] < 2 && r * 5 + s > cur && r <= k); if (cand.length) bid = cand[0] * 5 + s; }
        if (bid >= 0) { cur = bid; owner = turn; passes = 0; } else { passes++; if ((cur >= 0 && passes >= 1) || passes >= 2) break; }
        turn = 1 - turn;
      }
      if (cur < 0) { why.pass++; continue; }
      const K = Math.floor(cur / 5), st = C.mkState(H, hid, cur % 5, K, owner, 8, owner);
      const util = (z, tm) => { const p = pay(owner, K, z.tricks[owner], true); return (tm === owner ? 1 : -1) * (p[0] - p[1]); };
      while (st.done < 8) { const s = st.turn; E.applyCard(st, s, types[s] === 'X' ? E.mcPlay(st, s, 16, util) : E.heur(st, s)); }
      const t = st.tricks[owner]; why[t === K ? 'ex' : t > K ? 'ov' : 'dn']++; pay(owner, K, t, false);
    }
    if (n >= 40) cap++; lens.push(n); if (!left(0)) win[0]++; else if (!left(1)) win[1]++;
  }
  lens.sort((a, b) => a - b); console.log('drabina', types, 'szczeble', rungs.join(), half.name, 'wygrane', win.join('/'), 'rozdan sr.', stat(lens)[0].toFixed(1), 'med', lens[M >> 1], 'p90', lens[(M * .9) | 0], 'limit', cap, JSON.stringify(why));
}
const HV = {
  a: { name: 'nadr 1/2, wpadka 1/2 za kazda', ov: 1, dn: m => m },
  b: { name: 'nadr 0, wpadka 1/2 za kazda', ov: 0, dn: m => m },
  c: { name: 'nadr 1/2, wpadka 1/2 raz', ov: 1, dn: () => 1 },
  d: { name: 'nadr 0, wpadka 0', ov: 0, dn: () => 0 },
  e: { name: 'nadr 0, wpadka caly', ov: 0, dn: () => 2 },
  f: { name: 'nadr 0, wpadka 1/2 raz', ov: 0, dn: () => 1 },
  h: { name: 'nadr 1/2, wpadka 1/2 (1) caly (2+)', ov: 1, dn: m => m > 1 ? 2 : 1 },
  k: { name: 'bez polowek: nadr caly, wpadka caly raz', ov: 2, dn: () => 2 },
};
// ---------- PRZETARG: zakryte liczby 4-8, wyzsza rozgrywa i nazywa atu; remis: rem 'o' otwierajacy, 'p' drugi. Drabina w ciemno: szczeble z reki
function trickTable(me, H, hid, N) { // srednie wyniki: tab[s][k] = lista lew gdy rozgrywam K=k atu s
  const unk = H[1 - me].concat(hid), t = [];
  for (let s = 0; s < 5; s++) { t.push({}); for (let K = 4; K <= 8; K++) { const a = []; for (let i = 0; i < N; i++) { E.shuffle(unk); const hs = []; hs[me] = H[me]; hs[1 - me] = unk.slice(0, 8); const st = C.mkState(hs, unk.slice(8), s, K, me, 8, me); E.rollout(st); a.push(st.tricks[me]); } t[s][K] = a; } }
  return t;
}
function przetarg(M, types, ladder) {
  const P = [], Kc = {}; let ex = 0, ov = 0, dn = 0, tie = 0, win = [0, 0]; const lens = [], x = [], y = [];
  const games = ladder ? M : 1;
  for (let g = 0; g < games; g++) {
    const L = [[4, 5, 6], [4, 5, 6]], halfs = [{}, {}]; let n = 0;
    while (ladder ? L[0].length && L[1].length && n < 60 : n < M) {
      n++; const d = E.shuffle(E.deck(7)), H = [d.slice(0, 8), d.slice(8, 16)], hid = d.slice(24), op = n & 1, choice = [], trump = [];
      for (let p = 0; p < 2; p++) {
        const opts = ladder ? L[p] : [4, 5, 6, 7, 8], oo = ladder ? L[1 - p] : [4, 5, 6, 7, 8];
        if (types[p] !== 'X') { let b = [0, 0]; for (let s = 0; s < 5; s++) { const e = hp(H[p]) * 1.45 + (s < 4 ? Math.max(0, len(H[p], s) - 2) * .75 : .3); if (e > b[0]) b = [e, s]; } const k = Math.round(b[0]); choice[p] = opts.reduce((q, o) => Math.abs(o - k) < Math.abs(q - k) ? o : q, opts[0]); trump[p] = b[1]; continue; }
        const t = trickTable(p, H, hid, 16); let best = -1e9;
        const v = {}; // EV jako rozgrywajacy przy K (najlepsze atu)
        const val = (K, tr) => ladder ? (tr === K ? 2 : tr > K ? 0 : -1 * (K - tr) * .7) : (q => q[0] - q[1])(base(K, tr));
        for (const K of [4, 5, 6, 7, 8]) { v[K] = [-1e9, 0]; for (let s = 0; s < 5; s++) { const m = stat(t[s][K].map(z => val(K, z)))[0]; if (m > v[K][0]) v[K] = [m, s]; } }
        for (const o of opts) { let e = 0; for (const q of oo) e += q < o || (q === o && op === p) ? v[o][0] : -(ladder ? .6 : 2); if (e > best) { best = e; choice[p] = o; trump[p] = v[o][1]; } }
      }
      if (choice[0] === choice[1]) tie++;
      const ow = choice[0] === choice[1] ? op : choice[0] > choice[1] ? 0 : 1, K = choice[ow];
      const st = C.mkState(H, hid, trump[ow], K, ow, 8, ow), util = (z, tm) => { const q = base(K, z.tricks[ow]); return (tm === ow ? 1 : -1) * (q[0] - q[1]); };
      while (st.done < 8) { const s = st.turn; E.applyCard(st, s, types[s] === 'X' ? E.mcPlay(st, s, 16, util) : E.heur(st, s)); }
      const t = st.tricks[ow], q = base(K, t); Kc[K] = (Kc[K] || 0) + 1; t === K ? ex++ : t > K ? ov++ : dn++;
      const z = ow ? [q[1], q[0]] : q; P.push(z); x.push(hc(H[0]) - hc(H[1])); y.push(z[0] - z[1]);
      if (ladder) {
        const drop = (p, k) => { L[p] = L[p].filter(o => o !== k); };
        if (t === K) drop(ow, K); else if (t > K) { if (ladder === 'half') { if (halfs[ow][K]) drop(ow, K); else halfs[ow][K] = 1; } }
        else { const o = 1 - ow; let m = ladder === 'one' ? 1 : K - t; if (ladder === 'half') { while (m-- > 0 && L[o].length) { const k = L[o].find(k => halfs[o][k]) || L[o][L[o].length - 1]; if (halfs[o][k]) drop(o, k); else halfs[o][k] = 1; } } else if (choice[o] !== undefined) drop(o, choice[o]); }
      }
    }
    if (ladder) { lens.push(n); if (!L[0].length) win[0]++; else if (!L[1].length) win[1]++; }
  }
  console.log(ladder ? 'drabina w ciemno ' + ladder : 'przetarg', types, 'K', JSON.stringify(Kc), 'ex/ov/dn', ex, ov, dn, 'remisy', tie, 'corrHCP', corr(x, y), ladder ? 'wygrane ' + win.join('/') + ' rozdan ' + stat(lens)[0].toFixed(1) : 'do 50: ' + to50(P), 'p0-p1', stat(y)[0].toFixed(2));
}
if (require.main === module) {
  if (process.argv[2] === 'przetarg') { E.setSeed(7); przetarg(+process.argv[3], process.argv[4], process.argv[5]); }
  const [, , cmd, ...a] = process.argv; E.setSeed(7);
  if (cmd === 'dziadek') dziadek(+a[0], a[1] === 'jawny', +a[2], +a[3], a[4], +a[5] || 0);
  if (cmd === 'tajny') tajny(+a[0], a[1], a[2]);
  if (cmd === 'drabina') drabina(+a[0], a[2], HV[a[1]], (a[3] || '4,5,6').split(',').map(Number));
}
