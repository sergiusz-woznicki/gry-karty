// pomysly lewowe: node pom-lew.js german N wariant (base|bid|k32) M
const F = require('./pomfw.js'); const { E, S, R, shuffle, pimc, playDeal, pct, ci, avg, tHeur, tPlay, tLegal, fillHidden, tWinner } = F;

// ===== German Whist (2 os) =====
const GW = {
  toMove: st => st.bidTurn >= 0 ? st.bidTurn : st.turn,
  legal: st => { if (st.bidTurn >= 0) { const a = []; for (let k = 0; k <= st.T2; k++) a.push({ bid: k }); return a; } return tLegal(st, st.hands[st.turn]); },
  clone: st => ({ ...st, hands: st.hands.map(h => h.slice()), trick: st.trick.slice(), taken: st.taken.slice(), known: st.known.map(k => new Set(k)), gone: new Set(st.gone), voids: st.voids.map(v => v.slice()), bids: st.bids.slice(), stock: st.stock.slice() }),
  apply(st, m) {
    if (m && m.bid !== undefined) { st.bids[st.bidTurn] = m.bid; st.bidTurn = st.bids[1 - st.bidTurn] < 0 ? 1 - st.bidTurn : -1; return; }
    const p = st.turn; const w = tPlay(st, p, m);
    if (w < 0) return;
    if (st.phase === 1) {
      const up = st.stock[st.ptr], hid = st.stock[st.ptr + 1];
      st.hands[w].push(up); st.hands[1 - w].push(hid); st.known[1 - w].add(up); st.ptr += 2;
      if (st.ptr >= st.stock.length) { st.phase = 2; st.done = 0; st.voids = [[0, 0, 0, 0], [0, 0, 0, 0]]; if (st.v === 'bid') st.bidTurn = w; }
    } else st.taken[w]++;
  },
  det(st, me) {
    const x = GW.clone(st), o = 1 - me; const kn = [...st.known[me]].filter(c => st.hands[o].includes(c));
    const vis = new Set([...st.hands[me], ...st.gone, ...kn]); if (st.phase === 1) vis.add(st.stock[st.ptr]);
    const pool = st.univ.filter(c => !vis.has(c));
    const nh = st.hands[o].length - kn.length, ns = st.phase === 1 ? st.stock.length - st.ptr - 1 : 0;
    const r = fillHidden(st, pool, [{ p: o, n: nh }]);
    x.hands[o] = kn.concat(r.out[o]); if (ns) { const rest = r.rest; for (let i = 0; i < ns; i++) x.stock[st.ptr + 1 + i] = rest[i]; }
    return x;
  },
  heur(st) {
    if (st.bidTurn >= 0) return { bid: gwEst(st, st.bidTurn) };
    const p = st.turn; let want = true;
    if (st.phase === 1) { const up = st.stock[st.ptr]; want = S(up) === st.trump || R(up) >= 11; }
    else if (st.v === 'bid') want = st.taken[p] < st.bids[p];
    return tHeur(st, p, st.hands[p], want);
  },
  over: st => st.phase === 2 && st.done >= st.T2,
  val(st, me) {
    if (st.v === 'bid') { const hit = q => st.taken[q] === st.bids[q] ? 1 : 0; return hit(me) - hit(1 - me); }
    const t = st.taken[me]; return (2 * t > st.T2 ? 1 : 2 * t === st.T2 ? .5 : 0) + t * .01;
  },
};
function gwEst(st, p) { let e = 0; for (const c of st.hands[p]) { if (S(c) === st.trump) e += R(c) >= 11 ? 1 : .55; else e += R(c) === 14 ? .9 : R(c) === 13 ? .4 : 0; } return Math.max(0, Math.min(st.T2, Math.round(e))); }
function gwDeal(v, lead) {
  const low = v === 'k32' ? 7 : 2, n = v === 'k32' ? 8 : 13; const d = shuffle(E.deck(low));
  const st = { n: 2, v, hands: [d.slice(0, n), d.slice(n, 2 * n)], stock: d.slice(2 * n), ptr: 0, phase: 1, trump: S(d[2 * n]), trick: [], turn: lead, done: 0, T2: n, taken: [0, 0], known: [new Set(), new Set()], gone: new Set(), univ: d.slice(), voids: [[0, 0, 0, 0], [0, 0, 0, 0]], bids: [-1, -1], bidTurn: -1 };
  return st;
}
function german(N, v, M) {
  let wins = 0, ties = 0, deals = 0;
  for (let g = 0; g < N; g++) {
    const sc = [0, 0]; let k = 0; const types = g % 2 ? ['h', 'X'] : ['X', 'h']; const X = g % 2;
    for (; ; k++) {
      const st = playDeal(GW, gwDeal(v, k % 2), types, M);
      if (v === 'bid') { for (const q of [0, 1]) if (st.taken[q] === st.bids[q]) sc[q] += 10; if (Math.max(...sc) >= 50 && sc[0] !== sc[1]) break; if (k > 40) break; }
      else { const t = st.taken; if (2 * t[0] > n2(v)) sc[0]++; else if (2 * t[1] > n2(v)) sc[1]++; if (Math.max(...sc) >= 3) break; }
    }
    deals += k + 1; if (sc[X] > sc[1 - X]) wins++; else if (sc[X] === sc[1 - X]) ties++;
  }
  console.log('german', v, 'mocny wygrywa', pct(wins, N), ci(wins, N), 'remis', pct(ties, N), 'rozdan na partie', (deals / N).toFixed(1));
}
const n2 = v => v === 'k32' ? 8 : 13;

// ===== Cross Purposes (2 os): base (iloczyn, do 100) | proste (suma lew, do 3 wygranych rozdan) =====
const cpStr = T => c => (R(c) - T - 1 + 26) % 13;
function cpOptVal(h, kind, val) { // heurystyczna sila reki przy atu / randze
  if (kind === 't') { const cnt = [0, 0, 0, 0]; h.forEach(c => cnt[S(c)]++); return cnt[val] * 3 + h.filter(c => S(c) === val && R(c) >= 12).length; }
  const f = cpStr(val); return h.reduce((a, c) => a + Math.max(0, f(c) - 8), 0);
}
function cpHeurChoice(h, first, forcedKind, fixed) {
  // first: wybiera rodzaj sam (albo forcedKind); inaczej dopelnia drugi rodzaj
  const opts = [];
  const kinds = first ? (forcedKind ? [forcedKind] : ['t', 'r']) : [fixed.t >= 0 ? 'r' : 't'];
  for (const k of kinds) { const n = k === 't' ? 4 : 13; for (let v = 0; v < n; v++) opts.push({ k, v: k === 't' ? v : v + 2 }); }
  let b = opts[0], bv = -1e9; for (const o of opts) { let x = cpOptVal(h, o.k, o.v); if (o.k === 't' && first) x -= 8; if (x > bv) { bv = x; b = o; } } return b;
}
const CP = {
  toMove: st => st.ch ? st.ch.p : st.turn,
  legal(st) {
    if (!st.ch) return tLegal(st, st.hands[st.turn]);
    const c = st.ch, kinds = c.first ? (c.forced ? [c.forced] : ['t', 'r']) : [st.fix.t >= 0 ? 'r' : 't']; const o = [];
    for (const k of kinds) { const n = k === 't' ? 4 : 13; for (let v = 0; v < n; v++) o.push({ k, v: k === 't' ? v : v + 2 }); } return o;
  },
  clone: st => ({ ...st, hands: st.hands.map(h => h.slice()), trick: st.trick.slice(), t1: st.t1.slice(), t2: st.t2.slice(), gone: new Set(st.gone), voids: st.voids.map(v => v.slice()), rest: st.rest.slice(), fix: { ...st.fix }, ch: st.ch && { ...st.ch } }),
  apply(st, m) {
    if (st.ch) {
      if (m.k === 't') st.fix.t = m.v; else st.fix.r = m.v;
      if (st.ch.first) { if (st.phase === 1) st.firstKind = m.k; st.ch = { p: 1 - st.ch.p, first: false }; }
      else { st.ch = null; st.trump = st.fix.t; st.str = cpStr(st.fix.r); }
      return;
    }
    const w = tPlay(st, st.turn, m); if (w < 0) return;
    (st.phase === 1 ? st.t1 : st.t2)[w]++;
    if (st.phase === 1 && st.done === 13) {
      st.phase = 2; st.done = 0; st.hands = [st.rest.slice(0, 13), st.rest.slice(13)]; st.rest = []; st.voids = [[0, 0, 0, 0], [0, 0, 0, 0]];
      const nd = st.dealer; // pierwotny rozdajacy jest teraz nierozdajacym
      st.fix = { t: -1, r: -1 }; st.ch = { p: nd, first: true, forced: st.firstKind }; st.turn = nd; st.trump = 4; st.str = null;
    }
  },
  det(st, me) {
    const x = CP.clone(st), o = 1 - me; const vis = new Set([...st.hands[me], ...st.gone]);
    const pool = st.univ.filter(c => !vis.has(c)); const r = fillHidden(st, pool, [{ p: o, n: st.hands[o].length }]);
    x.hands[o] = r.out[o]; if (st.phase === 1) x.rest = r.rest; return x;
  },
  heur(st) {
    if (st.ch) return cpHeurChoice(st.hands[st.ch.p], st.ch.first, st.ch.forced, st.fix);
    return tHeur(st, st.turn, st.hands[st.turn], true);
  },
  over: st => st.phase === 2 && st.done === 13,
  val(st, me) { const o = 1 - me; if (st.v === 'proste') { const a = st.t1[me] + st.t2[me], b = st.t1[o] + st.t2[o]; return (a > b ? 1 : a === b ? .5 : 0) + a * .01; } return (st.t2[me] * (st.t1[me] + 1) - st.t2[o] * (st.t1[o] + 1)) / 50; },
};
function cpDeal(v, dealer) {
  const d = shuffle(E.deck(2)); const nd = 1 - dealer; const hands = []; hands[nd] = d.slice(0, 13); hands[dealer] = d.slice(13, 26);
  return { n: 2, v, dealer, hands, rest: d.slice(26), univ: d.slice(), phase: 1, trump: 4, str: null, trick: [], turn: nd, done: 0, t1: [0, 0], t2: [0, 0], gone: new Set(), voids: [[0, 0, 0, 0], [0, 0, 0, 0]], fix: { t: -1, r: -1 }, ch: { p: nd, first: true }, firstKind: null };
}
function cross(N, v, M) {
  let wins = 0, ties = 0, deals = 0;
  for (let g = 0; g < N; g++) {
    const sc = [0, 0]; const X = g % 2; const types = X ? ['h', 'X'] : ['X', 'h']; let k = 0;
    for (; ; k++) {
      const st = playDeal(CP, cpDeal(v, k % 2), types, M);
      if (v === 'proste') { const a = st.t1[0] + st.t2[0], b = st.t1[1] + st.t2[1]; if (a > b) sc[0]++; else if (b > a) sc[1]++; if (Math.max(...sc) >= 3) break; }
      else { for (const q of [0, 1]) sc[q] += st.t2[q] * (st.t1[q] + 1); if (Math.max(...sc) >= 100 && sc[0] !== sc[1]) break; }
      if (k > 30) break;
    }
    deals += k + 1; if (sc[X] > sc[1 - X]) wins++; else if (sc[X] === sc[1 - X]) ties++;
  }
  console.log('cross', v, 'mocny wygrywa', pct(wins, N), ci(wins, N), 'remis', pct(ties, N), 'rozdan na partie', (deals / N).toFixed(1));
}

// ===== Spades 4 os w parach: base (do 500, worki) | proste (do 40, nadrobka -1) =====
function spBid4(h) { let e = 0; const cnt = [0, 0, 0, 0]; h.forEach(c => cnt[S(c)]++); for (const c of h) { if (S(c) === 3) e += R(c) >= 12 ? 1 : R(c) >= 10 ? .6 : 0; else e += R(c) === 14 ? .95 : R(c) === 13 ? (cnt[S(c)] > 1 && cnt[S(c)] < 6 ? .6 : .2) : R(c) === 12 && cnt[S(c)] > 2 ? .2 : 0; } e += Math.max(0, cnt[3] - 3) * .7; return Math.max(1, Math.round(e)); }
function spDealScore(v, b, t) { if (v === 'proste') return t >= b ? b - (t - b) : -b; return t >= b ? 10 * b + (t - b) : -10 * b; }
function spadesK(N, v, M) {
  let wins = 0, deals = 0;
  for (let g = 0; g < N; g++) {
    const X = g % 2; const s = [0, 0], bag = [0, 0]; let k = 0; const goal = v === 'proste' ? 40 : 500;
    for (; k < 60; k++) {
      const d = shuffle(E.deck(2)), H = [0, 1, 2, 3].map(i => d.slice(i * 13, i * 13 + 13));
      const b = H.map(spBid4); const tb = [b[0] + b[2], b[1] + b[3]];
      if (M > 0) { // mocna para: drugi z pary dobiera zapowiedz pary z rozkladu lew (losowanie cudzych rak, dogrywka heurystyka)
        const first = k % 4, sec = [0, 1, 2, 3].map(i => (first + i) % 4).filter(i => i % 2 === X)[1];
        const dist = Array(14).fill(0);
        for (let m = 0; m < 3 * M; m++) { const pool = d.filter(c => !H[sec].includes(c)); const pa = (sec + 2) % 4; let H2;
          for (let tr = 0; tr < 60; tr++) { shuffle(pool); H2 = []; let q = 0; for (let i = 0; i < 4; i++) H2[i] = i === sec ? H[sec].slice() : pool.slice(q, (q += 13)); if (spBid4(H2[pa]) === b[pa] && spBid4(H2[(sec + 1) % 4]) === b[(sec + 1) % 4]) break; }
          const b2 = H2.map(spBid4); const z = { n: 4, own: [0, 0, 0, 0], team: [0, 1, 0, 1], hands: H2, cols: [], trump: 3, bids: [b2[0] + b2[2], b2[1] + b2[3]], tricks: [0, 0], trick: [], turn: first, done: 0, T: 13, voids: null, dead: [], K: 99, declTeam: 0 }; E.rollout(z); dist[z.tricks[X]]++; }
        let bb = tb[X], bv = -1e9; for (let B = 1; B <= 13; B++) { let e = 0; for (let t = 0; t <= 13; t++) e += dist[t] * (spDealScore(v, B, t) - (v === 'proste' ? 0 : 9 * Math.max(0, t - B))); if (e > bv) { bv = e; bb = B; } } tb[X] = bb;
      }
      const st = { n: 4, own: [0, 0, 0, 0], team: [0, 1, 0, 1], hands: H.map(h => h.slice()), cols: [], trump: 3, bids: tb, tricks: [0, 0], trick: [], turn: k % 4, done: 0, T: 13, voids: H.map(() => [0, 0, 0, 0]), dead: [], K: 99, declTeam: 0 };
      const util = (z, tm) => { const o = 1 - tm; let a = spDealScore(v, tb[tm], z.tricks[tm]) - spDealScore(v, tb[o], z.tricks[o]); if (v !== 'proste') a -= 9 * Math.max(0, z.tricks[tm] - tb[tm]) - 9 * Math.max(0, z.tricks[o] - tb[o]); return a; };
      while (st.done < 13) { const q = st.turn; E.applyCard(st, q, st.team[q] === X ? E.mcPlay(st, q, M, util) : E.heur(st, q)); }
      for (const q of [0, 1]) { s[q] += spDealScore(v, tb[q], st.tricks[q]); if (v !== 'proste') { bag[q] += Math.max(0, st.tricks[q] - tb[q]); if (bag[q] >= 10) { bag[q] -= 10; s[q] -= 100; } } }
      if (Math.max(...s) >= goal && s[0] !== s[1]) break;
    }
    deals += k + 1; if (s[X] > s[1 - X]) wins++;
  }
  console.log('spades', v, 'mocna para wygrywa', pct(wins, N), ci(wins, N), 'rozdan na partie', (deals / N).toFixed(1));
}

// ===== Oh Hell 4 os: jawne zapowiedzi z hakiem | tajne (bez haka) =====
function ohEst(hand, trump, nP) { let e = 0; const cnt = [0, 0, 0, 0]; for (const c of hand) cnt[S(c)]++;
  for (const c of hand) { const r = R(c); if (S(c) === trump) e += r >= 12 ? .9 : r >= 9 ? .55 : .35; else e += r === 14 ? (cnt[S(c)] <= 4 ? .85 : .6) : r === 13 ? (cnt[S(c)] >= 2 && cnt[S(c)] <= 4 ? .45 : .2) : 0; }
  return e * (4 / nP + 1) / 2; }
function ohK(N, v, M) {
  const nP = 4; let wins = 0, ties = 0, hitX = 0, hitO = 0, nd = 0;
  for (let g = 0; g < N; g++) {
    const X = g % nP; const tot = [0, 0, 0, 0];
    for (let n = 10, r = 0; n >= 1; n--, r++) {
      const dealer = (g + r) % nP; const d = shuffle(E.deck(2)); const H = []; for (let i = 0; i < nP; i++) H.push(d.slice(i * n, i * n + n));
      const rest = d.slice(nP * n); const trump = S(rest[0]); const bids = []; let sum = 0;
      for (let k = 0; k < nP; k++) { const i = (dealer + 1 + k) % nP; const e = ohEst(H[i], trump, nP); let b = Math.max(0, Math.min(n, Math.round(e)));
        if (v === 'jawne' && k === nP - 1 && sum + b === n) b = e > b ? b + 1 : Math.max(0, b - 1) === b ? b + 1 : b - 1;
        if (b > n) b = n - 1; bids[i] = b; sum += b; }
      const st = { n: nP, own: [0, 0, 0, 0], team: [0, 1, 2, 3], hands: H.map(h => h.slice()), cols: [], dead: rest.slice(1), trump, bids, tricks: [0, 0, 0, 0], trick: [], turn: (dealer + 1) % nP, done: 0, T: n, voids: H.map(() => [0, 0, 0, 0]), declTeam: 0, K: 99 };
      const util = (z, tm) => z.tricks[tm] === z.bids[tm] ? 1 : 0;
      while (st.done < n) { const s = st.turn; let c;
        if (s === X) { let z = st; if (v === 'tajne') { z = E.cloneSt(st); z.voids = st.voids; z.bids = st.bids.map((b, i) => i === X ? b : Math.round(n / nP * .9)); } c = E.mcPlay(z, s, M, util); }
        else c = E.heur(st, s); E.applyCard(st, s, c); }
      for (let i = 0; i < nP; i++) if (st.tricks[i] === bids[i]) { tot[i] += 10 + n; if (i === X) hitX++; else hitO++; }
      nd++;
    }
    const mx = Math.max(...tot); if (tot[X] === mx) { if (tot.filter(x => x === mx).length > 1) ties++; else wins++; }
  }
  console.log('ohhell', v, 'mocny wygrywa', pct(wins, N), ci(wins, N), '(sam remis na 1. miejscu', pct(ties, N) + ')', 'trafienia mocny', pct(hitX, nd), 'slabi', pct(hitO, 3 * nd));
}

// ===== Schnapsen: base (66 oczek, meldunki) | kryt (tylko A i 10: kto 5, bez meldunkow) =====
const SCH_STR = { 11: 1, 12: 2, 13: 3, 10: 4, 14: 5 }, SCH_PV = { 11: 2, 12: 3, 13: 4, 10: 10, 14: 11 };
const SCH = {
  toMove: st => st.turn,
  legal(st) {
    const p = st.turn, h = st.hands[p]; const strict = st.closed >= 0 || st.stock.length === 0;
    if (!st.trick.length) { const o = h.slice(); if (!strict && st.stock.length >= 3) o.push('close'); return o; }
    if (!strict) return h.slice();
    const l = st.trick[0].c; const f = h.filter(c => S(c) === S(l)); if (f.length) { const b = f.filter(c => SCH_STR[R(c)] > SCH_STR[R(l)]); return b.length ? b : f; }
    const t = h.filter(c => S(c) === st.trump); return t.length ? t : h.slice();
  },
  clone: st => ({ ...st, hands: st.hands.map(h => h.slice()), stock: st.stock.slice(), trick: st.trick.slice(), pts: st.pts.slice(), pend: st.pend.slice(), tricks: st.tricks.slice(), ace: st.ace.slice(), pub: st.pub.map(x => new Set(x)), gone: new Set(st.gone) }),
  apply(st, m) {
    const p = st.turn;
    if (m === 'close') { st.closed = p; st.closeOpp = st.v === 'kryt' ? st.ace[1 - p] : st.pts[1 - p]; st.closeOppTr = st.tricks[1 - p]; return; }
    const h = st.hands[p]; h.splice(h.indexOf(m), 1); st.gone.add(m); st.pub[p].delete(m);
    if (!st.trick.length) {
      // meldunek: wychodzac K albo Q, gdy druga z pary na rece (tylko base)
      if (st.v !== 'kryt' && (R(m) === 12 || R(m) === 13)) { const mate = S(m) * 16 + (R(m) === 12 ? 13 : 12); if (h.includes(mate)) { const v = S(m) === st.trump ? 40 : 20; if (st.tricks[p]) st.pts[p] += v; else st.pend[p] += v; st.pub[p].add(mate); } }
      st.trick.push({ p, c: m }); st.turn = 1 - p; schCheck(st, p); return;
    }
    st.trick.push({ p, c: m });
    const a = st.trick[0], b = st.trick[1]; const bw = S(b.c) === S(a.c) ? SCH_STR[R(b.c)] > SCH_STR[R(a.c)] : S(b.c) === st.trump; const w = bw ? b.p : a.p;
    st.tricks[w]++; st.pts[w] += SCH_PV[R(a.c)] + SCH_PV[R(b.c)] + st.pend[w]; st.pend[w] = 0;
    st.ace[w] += (R(a.c) === 14 || R(a.c) === 10 ? 1 : 0) + (R(b.c) === 14 || R(b.c) === 10 ? 1 : 0);
    st.trick = []; st.turn = w; st.lastW = w;
    if (st.closed < 0 && st.stock.length) { st.hands[w].push(st.stock.shift()); const c2 = st.stock.shift(); st.hands[1 - w].push(c2); if (!st.stock.length) st.pub[1 - w].add(c2); }
    // wymiana waleta atu (automatycznie, gdy wychodzisz i talon otwarty)
    const jt = st.trump * 16 + 11; const h2 = st.hands[w];
    if (st.closed < 0 && st.stock.length >= 2 && h2.includes(jt)) { const tc = st.stock[st.stock.length - 1]; st.stock[st.stock.length - 1] = jt; h2.splice(h2.indexOf(jt), 1, tc); st.pub[w].add(tc); }
    schCheck(st, w);
    if (!st.res && !st.hands[0].length && !st.hands[1].length) schEnd(st, null);
  },
  det(st, me) {
    const x = SCH.clone(st), o = 1 - me; const kn = [...st.pub[o]].filter(c => st.hands[o].includes(c));
    const vis = new Set([...st.hands[me], ...st.gone, ...kn]); if (st.stock.length) vis.add(st.stock[st.stock.length - 1]);
    const pool = st.univ.filter(c => !vis.has(c)); shuffle(pool); let q = 0;
    x.hands[o] = kn.concat(pool.slice(q, (q += st.hands[o].length - kn.length)));
    for (let i = 0; i < st.stock.length - 1; i++) x.stock[i] = pool[q++];
    return x;
  },
  heur(st) {
    const p = st.turn, h = st.hands[p], L = SCH.legal(st).filter(c => c !== 'close'); const strict = st.closed >= 0 || !st.stock.length; const t = st.trump;
    const v = c => SCH_PV[R(c)] + (S(c) === t ? 20 : 0);
    const lo = A => A.reduce((a, b) => v(b) < v(a) ? b : a), hi = A => A.reduce((a, b) => v(b) > v(a) ? b : a);
    if (!st.trick.length) {
      if (st.v !== 'kryt' && !strict) { const mar = L.filter(c => (R(c) === 12 || R(c) === 13) && h.includes(S(c) * 16 + (R(c) === 12 ? 13 : 12))); if (mar.length) return mar.find(c => R(c) === 12) || mar[0]; }
      if (strict) return hi(L);
      const nt = L.filter(c => S(c) !== t && R(c) !== 14 && R(c) !== 10); return lo(nt.length ? nt : L);
    }
    const l = st.trick[0].c; const W = L.filter(c => S(c) === S(l) ? SCH_STR[R(c)] > SCH_STR[R(l)] : S(c) === t);
    if (W.length && (SCH_PV[R(l)] >= 10 || strict || W.some(c => S(c) === S(l)))) return lo(W);
    return lo(L);
  },
  over: st => !!st.res,
  val(st, me) { const r = st.res; return r.w === me ? r.g : -r.g; },
};
function schCheck(st, p) { // p moze ogloszic wygrana
  if (st.res) return; const ok = st.v === 'kryt' ? st.ace[p] >= 5 : st.pts[p] >= 66 && st.tricks[p] > 0; if (!ok) return;
  const o = 1 - p; let g = 1;
  if (st.v !== 'kryt') { const op = st.closed === p ? st.closeOpp : st.pts[o], ot = st.closed === p ? st.closeOppTr : st.tricks[o]; g = ot === 0 ? 3 : op < 33 ? 2 : 1; }
  st.res = { w: p, g };
}
function schEnd(st) { // rece puste, nikt nie oglosil
  if (st.closed >= 0) { const o = 1 - st.closed; st.res = { w: o, g: st.v === 'kryt' ? 2 : (st.closeOppTr === 0 ? 3 : 2) }; return; }
  st.res = { w: st.lastW, g: 1 };
}
function schDeal(v, lead) {
  const d = shuffle([0, 1, 2, 3].flatMap(s => [10, 11, 12, 13, 14].map(r => s * 16 + r)));
  const hands = [d.slice(0, 5), d.slice(5, 10)]; const stock = d.slice(10); const trump = S(stock[stock.length - 1]);
  return { v, n: 2, hands, stock, trump, univ: d.slice(), trick: [], turn: lead, closed: -1, pts: [0, 0], pend: [0, 0], tricks: [0, 0], ace: [0, 0], pub: [new Set(), new Set()], gone: new Set(), res: null, lastW: lead };
}
function schnapsen(N, v, M) {
  let wins = 0, deals = 0;
  for (let g = 0; g < N; g++) { const X = g % 2, types = X ? ['h', 'X'] : ['X', 'h']; const sc = [0, 0]; let k = 0;
    for (; k < 60; k++) { const st = playDeal(SCH, schDeal(v, k % 2), types, M); if (!st.res) schEnd(st); sc[st.res.w] += st.res.g; if (Math.max(...sc) >= 7) break; }
    deals += k + 1; if (sc[X] > sc[1 - X]) wins++; }
  console.log('schnapsen', v, 'mocny wygrywa', pct(wins, N), ci(wins, N), 'rozdan na partie', (deals / N).toFixed(1));
}

// ===== stosiki "odkryta na zakrytej" we dwoje: Turnover (base, atuw, kontrakt, k32), Skat oficerski na lewy (ofic, arlekin, admiral) =====
const stkAv = sd => sd.pl.filter(x => x.c.length && !x.pend).map(x => x.c[0]).concat(sd.h);
const STK = {
  toMove: st => st.ph === 'bid' ? st.bidTurn : st.ph === 'trump' ? st.chooser : st.ph === 'disc' ? st.decl : st.turn,
  legal(st) {
    if (st.ph === 'trump') return [0, 1, 2, 3].map(t => ({ t }));
    if (st.ph === 'bid') { const o = [{ pass: 1 }]; const lo = st.bid ? st.bid.k + 1 : st.thr; for (let k = lo; k <= Math.min(st.T, lo + 4); k++) for (let t = 0; t < 4; t++) o.push({ k, t }); return o; }
    if (st.ph === 'disc') { const h = st.sd[st.decl].h; const o = []; for (let i = 0; i < h.length; i++) for (let j = i + 1; j < h.length; j++) o.push({ d: [h[i], h[j]] }); return o; }
    return tLegal(st, stkAv(st.sd[st.turn]));
  },
  clone: st => ({ ...st, sd: st.sd.map(s => ({ pl: s.pl.map(x => ({ c: x.c.slice(), pend: x.pend })), h: s.h.slice() })), trick: st.trick.slice(), tricks: st.tricks.slice(), gone: new Set(st.gone), voids: st.voids.map(v => v.slice()), bid: st.bid && { ...st.bid }, skat: st.skat.slice() }),
  apply(st, m) {
    if (st.ph === 'trump') { st.trump = m.t; st.ph = 'play'; return; }
    if (st.ph === 'bid') {
      if (m.pass) st.passes++; else { st.bid = { k: m.k, t: m.t, p: st.bidTurn }; st.passes = 0; }
      if ((st.bid && st.passes >= 1) || st.passes >= 2) {
        if (!st.bid) { st.ph = 'end'; return; }
        st.decl = st.bid.p; st.trump = st.bid.t; st.K = st.bid.k; st.turn = st.decl;
        if (st.skat.length) { st.sd[st.decl].h.push(...st.skat); st.skat = []; st.ph = 'disc'; } else st.ph = 'play';
        return;
      }
      st.bidTurn = 1 - st.bidTurn; return;
    }
    if (st.ph === 'disc') { const h = st.sd[st.decl].h; for (const c of m.d) { h.splice(h.indexOf(c), 1); st.gone.add(c); } st.ph = 'play'; return; }
    const p = st.turn, sd = st.sd[p]; const i = sd.h.indexOf(m);
    if (i >= 0) sd.h.splice(i, 1); else { const x = sd.pl.find(x => x.c.length && !x.pend && x.c[0] === m); x.pend = true; }
    st.gone.add(m);
    st.trick.push({ p, c: m });
    if (st.trick.length < 2) { st.turn = 1 - p; return; }
    const w = tWinner(st).p; st.tricks[w]++; st.trick = []; st.turn = w; st.done++;
    for (const s of st.sd) for (const x of s.pl) if (x.pend) { x.c.shift(); x.pend = false; }
  },
  det(st, me) {
    const x = STK.clone(st), o = 1 - me; const vis = new Set(st.gone);
    for (const s of st.sd) for (const p of s.pl) if (p.c.length) vis.add(p.c[0]);
    st.sd[me].h.forEach(c => vis.add(c)); if (st.arl) st.sd[o].pl.forEach(p => p.c.forEach(c => vis.add(c)));
    const pool = st.univ.filter(c => !vis.has(c)); shuffle(pool); let q = 0;
    x.sd[o].h = pool.slice(q, (q += st.sd[o].h.length));
    for (const p of [me, o]) { if (st.arl && p === o) continue; for (const pl of x.sd[p].pl) for (let j = 1; j < pl.c.length; j++) pl.c[j] = pool[q++]; }
    if (x.skat.length) x.skat = pool.slice(q, q + x.skat.length);
    return x;
  },
  heur(st) {
    if (st.ph === 'trump') return { t: stkBestT(st, st.chooser) };
    if (st.ph === 'bid') { const p = st.bidTurn; const t = stkBestT(st, p); const e = Math.floor(stkEst(st, p, t)); const lo = st.bid ? st.bid.k + 1 : st.thr; return e >= lo ? { k: lo, t } : { pass: 1 }; }
    if (st.ph === 'disc') { const h = st.sd[st.decl].h; const v = c => R(c) + (S(c) === st.trump ? 20 : 0); const s = h.slice().sort((a, b) => v(a) - v(b)); return { d: [s[0], s[1]] }; }
    const p = st.turn; let want = true;
    if (st.K) want = st.tricks[st.decl] < st.K;
    return tHeur(st, p, stkAv(st.sd[p]), want);
  },
  over: st => st.ph === 'end' || st.done >= st.T,
  val(st, me) {
    if (st.ph === 'end') return 0;
    if (!st.K) { const t = st.tricks[me]; return (t >= st.goal ? 1 : st.tricks[1 - me] >= st.goal ? 0 : .5) + t * .01; }
    const s = stkScore(st); return s[me] - s[1 - me];
  },
};
function stkScore(st) { const d = st.decl, o = 1 - d, t = st.tricks[d], K = st.K; const s = [0, 0];
  if (t === K) s[d] = 2 * K; else if (t > K) { s[d] = K; s[o] = 2 * (t - K); } else s[o] = 4 * (K - t); return s; }
function stkBestT(st, p) { const v = [0, 0, 0, 0]; stkAv(st.sd[p]).forEach(c => v[S(c)] += 1 + (R(c) >= 12 ? 1 : 0)); return v.indexOf(Math.max(...v)); }
function stkEst(st, p, t) { const av = stkAv(st.sd[p]); let e = 0; for (const c of av) e += S(c) === t ? (R(c) >= 12 ? 1 : .6) : R(c) === 14 ? .9 : R(c) === 13 ? .4 : 0; return e * st.T / av.length; }
const STK_CF = {
  base: { low: 2, np: 12, nh: 2, T: 26, goal: 14, trump: 3 }, atuw: { low: 2, np: 12, nh: 2, T: 26, goal: 14, trump: -1 }, k32: { low: 7, np: 7, nh: 2, T: 16, goal: 9, trump: 3 },
  kontrakt: { low: 2, np: 12, nh: 2, T: 26, thr: 14, bid: 1 }, ofic: { low: 7, np: 8, nh: 0, T: 16, thr: 8, bid: 1 }, arlekin: { low: 7, np: 8, nh: 0, T: 16, thr: 8, bid: 1, arl: 1 }, admiral: { low: 7, np: 5, nh: 5, T: 15, thr: 8, bid: 1, skat: 2 },
};
function stkDeal(v, dealer) {
  const cf = STK_CF[v]; const d = shuffle(E.deck(cf.low)); let q = 0; const sd = [];
  for (let p = 0; p < 2; p++) { const s = { pl: [], h: [] }; for (let i = 0; i < cf.np; i++) { s.pl.push({ c: [d[q], d[q + 1]], pend: false }); q += 2; } s.h = d.slice(q, q + cf.nh); q += cf.nh; sd.push(s); }
  const nd = 1 - dealer;
  const st = { v, n: 2, sd, univ: d.slice(), trick: [], tricks: [0, 0], gone: new Set(), voids: [[0, 0, 0, 0], [0, 0, 0, 0]], done: 0, T: cf.T, goal: cf.goal, K: 0, skat: d.slice(q, q + (cf.skat || 0)), arl: cf.arl, thr: cf.thr };
  if (cf.bid) { st.ph = 'bid'; st.bidTurn = nd; st.bid = null; st.passes = 0; st.trump = 4; }
  else if (cf.trump < 0) { st.ph = 'trump'; st.chooser = nd; st.turn = dealer; st.trump = 4; }
  else { st.ph = 'play'; st.trump = cf.trump; st.turn = nd; }
  return st;
}
function stosiki(N, v, M) {
  let wins = 0, ties = 0, deals = 0, dw = 0, dn = 0, made = 0, nb = 0, pass = 0;
  for (let g = 0; g < N; g++) { const X = g % 2, types = X ? ['h', 'X'] : ['X', 'h']; const sc = [0, 0]; let k = 0;
    for (; k < 80; k++) { const st = playDeal(STK, stkDeal(v, k % 2), types, M);
      if (st.ph === 'end') { pass++; continue; }
      if (st.K) { const s = stkScore(st); sc[0] += s[0]; sc[1] += s[1]; nb++; if (st.tricks[st.decl] >= st.K) made++; if (Math.max(...sc) >= 100 && sc[0] !== sc[1]) break; }
      else { const t = st.tricks; dn++; if (t[X] >= st.goal) dw++; if (t[0] >= st.goal) sc[0]++; else if (t[1] >= st.goal) sc[1]++; if (Math.max(...sc) >= 5) break; } }
    deals += k + 1; if (sc[X] > sc[1 - X]) wins++; else if (sc[X] === sc[1 - X]) ties++; }
  console.log('stosiki', v, 'mocny wygrywa partie', pct(wins, N), ci(wins, N), 'remis', pct(ties, N), 'rozdan na partie', (deals / N).toFixed(1), dn ? 'pojedyncze rozdanie mocny ' + pct(dw, dn) : '', nb ? 'kontrakty wykonane ' + pct(made, nb) + ' pasow ' + pct(pass, nb + pass) : '');
}

// ===== Skat odchudzony 3 os: lewy (6-10), walety najwyzsze, Grand, Null; punktacja polbrydza =====
const SK3V = [0, 0, 0, 0, 0, 0, 0, 2, 3, 4, 7, 0, 5, 6, 8];
const sk3Ord = b => b.nul ? 85 : b.k * 10 + b.t;
function sk3Set(st) { // ustaw suit/str wg gry
  const t = st.game.t;
  if (st.game.nul) { st.trump = 5; st.suit = c => S(c); st.str = c => R(c); return; }
  st.trump = t; st.suit = c => R(c) === 11 ? t : S(c); st.str = c => R(c) === 11 ? 20 + [3, 0, 1, 2][S(c)] : SK3V[R(c)];
}
function sk3Est(h, t) { let e = 0; for (const c of h) { if (R(c) === 11) e += .9; else if (t < 4 && S(c) === t) e += R(c) === 14 || R(c) === 10 ? .9 : .55; else e += R(c) === 14 ? .85 : R(c) === 10 && h.includes(S(c) * 16 + 14) ? .6 : 0; } return e; }
function sk3Null(h) { return h.filter(c => R(c) >= 11).length === 0 && h.filter(c => R(c) >= 10).length <= 1; }
const SK3 = {
  noPimc: st => st.ph !== 'play',
  toMove: st => st.ph === 'bid' ? st.bidTurn : st.ph === 'disc' ? st.decl : st.turn,
  legal(st) {
    if (st.ph === 'bid') { const o = [{ pass: 1 }]; const cur = st.bid ? sk3Ord(st.bid) : 0; for (let k = 6; k <= 10; k++) for (let t = 0; t <= 4; t++) if (k * 10 + t > cur && k * 10 + t <= cur + 12) o.push({ k, t }); if (85 > cur) o.push({ nul: 1, k: 0 }); return o; }
    if (st.ph === 'disc') { const h = st.hands[st.decl]; const o = []; for (let i = 0; i < h.length; i++) for (let j = i + 1; j < h.length; j++) o.push({ d: [h[i], h[j]] }); return o; }
    return tLegal(st, st.hands[st.turn]);
  },
  clone: st => ({ ...st, hands: st.hands.map(h => h.slice()), trick: st.trick.slice(), tricks: st.tricks.slice(), gone: new Set(st.gone), voids: st.voids.map(v => v.slice()), out: st.out.slice(), skat: st.skat.slice(), disc: st.disc.slice() }),
  apply(st, m) {
    if (st.ph === 'bid') {
      if (m.pass) st.out[st.bidTurn] = 1; else { st.bid = m; st.bidder = st.bidTurn; }
      const act = [0, 1, 2].filter(i => !st.out[i]);
      if (act.length === 0 || (act.length === 1 && st.bid && act[0] === st.bidder)) {
        if (!st.bid) { st.ph = 'end'; return; }
        st.decl = st.bidder; st.game = st.bid; st.K = st.bid.nul ? 0 : st.bid.k; sk3Set(st);
        st.hands[st.decl].push(...st.skat); st.skat = []; st.ph = 'disc'; return;
      }
      let n = (st.bidTurn + 1) % 3; while (st.out[n]) n = (n + 1) % 3; st.bidTurn = n; return;
    }
    if (st.ph === 'disc') { const h = st.hands[st.decl]; for (const c of m.d) h.splice(h.indexOf(c), 1); st.disc = m.d.slice(); st.ph = 'play'; return; }
    const w = tPlay(st, st.turn, m); if (w >= 0) st.tricks[w]++;
  },
  det(st, me) {
    const x = SK3.clone(st); const vis = new Set([...st.hands[me], ...st.gone]); if (st.decl === me) st.disc.forEach(c => vis.add(c));
    const pool = st.univ.filter(c => !vis.has(c)); const others = [0, 1, 2].filter(i => i !== me);
    const r = fillHidden(st, pool, others.map(p => ({ p, n: st.hands[p].length })));
    for (const p of others) x.hands[p] = r.out[p];
    if (st.ph === 'bid') x.skat = r.rest.slice(0, 2); else if (st.decl !== me) x.disc = r.rest.slice(0, 2);
    return x;
  },
  heur(st) {
    if (st.ph === 'bid') { const h = st.hands[st.bidTurn]; const cur = st.bid ? sk3Ord(st.bid) : 0; let best = null;
      for (let t = 0; t <= 4; t++) { const e = Math.floor(sk3Est(h, t) + 1.2); for (let k = 6; k <= Math.min(10, e); k++) if (k * 10 + t > cur && (!best || k * 10 + t < sk3Ord(best))) best = { k, t }; }
      if (!best && sk3Null(h) && cur < 85) best = { nul: 1, k: 0 }; return best || { pass: 1 }; }
    if (st.ph === 'disc') { const h = st.hands[st.decl]; const g = st.game; const v = c => g.nul ? -R(c) : (R(c) === 11 || S(c) === g.t ? 100 : 0) + SK3V[R(c)] * 3 - h.filter(x => S(x) === S(c)).length; const s = h.slice().sort((a, b) => v(a) - v(b)); return { d: [s[0], s[1]] }; }
    const p = st.turn, d = st.decl; const isD = p === d;
    if (st.game.nul) { st.team = [1, 1, 1]; st.team[d] = 0; return tHeur(st, p, st.hands[p], !isD ? false : false) ; }
    st.team = [1, 1, 1]; st.team[d] = 0;
    const want = isD ? st.tricks[d] < st.K : st.tricks[d] < st.K;
    return tHeur(st, p, st.hands[p], want);
  },
  over: st => st.ph === 'end' || st.done >= 10,
  val(st, me) { if (st.ph === 'end') return 0; const s = sk3Score(st); const o = s.filter((_, i) => i !== me); return s[me] - (o[0] + o[1]) / 2; },
};
function sk3Score(st) { const d = st.decl, s = [0, 0, 0]; const t = st.tricks[d];
  if (st.game.nul) { if (t === 0) s[d] = 15; else for (let i = 0; i < 3; i++) if (i !== d) s[i] = 10; return s; }
  const K = st.K; if (t === K) s[d] = 2 * K; else if (t > K) { s[d] = K; for (let i = 0; i < 3; i++) if (i !== d) s[i] = 2 * (t - K); } else for (let i = 0; i < 3; i++) if (i !== d) s[i] = 4 * (K - t);
  return s; }
function sk3Deal(dealer) {
  const d = shuffle(E.deck(7)); const hands = [d.slice(0, 10), d.slice(10, 20), d.slice(20, 30)];
  const st = { n: 3, hands, skat: d.slice(30), disc: [], univ: d.slice(), trick: [], tricks: [0, 0, 0], gone: new Set(), voids: hands.map(() => [0, 0, 0, 0, 0, 0]), done: 0, ph: 'bid', bidTurn: (dealer + 1) % 3, out: [0, 0, 0], bid: null, turn: (dealer + 1) % 3, trump: 5, team: [0, 1, 2] };
  return st;
}
function skat3(N, M) {
  let wins = 0, ties = 0, decl = 0, made = 0, nd = 0, pass = 0, nul = 0;
  for (let g = 0; g < N; g++) { const X = g % 3; const types = ['h', 'h', 'h']; types[X] = 'X'; const sc = [0, 0, 0];
    for (let k = 0; k < 9; k++) { const st = playDeal(SK3, sk3Deal((g + k) % 3), types, M); if (st.ph === 'end') { pass++; continue; }
      nd++; if (st.decl === X) decl++; if (st.game.nul) nul++; const s = sk3Score(st); if (st.game.nul ? st.tricks[st.decl] === 0 : st.tricks[st.decl] >= st.K) made++; s.forEach((x, i) => sc[i] += x); }
    const mx = Math.max(...sc); if (sc[X] === mx) { if (sc.filter(x => x === mx).length > 1) ties++; else wins++; } }
  console.log('skat odchudzony 3 os: mocny wygrywa', pct(wins, N), ci(wins, N), '(remis na 1. miejscu', pct(ties, N) + ')', 'rozgrywa', pct(decl, nd), 'wykonane', pct(made, nd), 'null', pct(nul, nd), 'pasow', pct(pass, nd + pass));
}

// ===== Slim Tricks (2 os, 32 karty): base (10 x zapowiedz + nadrobki - 50) | proste (polbrydz, prog 6) =====
const SLIM = {
  noPimc: st => st.ph === 'aside' || st.ph === 'trump',
  toMove: st => st.ph === 'bid' ? st.bidTurn : st.ph === 'trump' ? st.decl : st.ph === 'aside' ? st.asTurn : st.seq[st.trick.length],
  legal(st) {
    if (st.ph === 'bid') { const lo = st.bid ? st.bid + 1 : 6; const o = [{ pass: 1 }]; if (lo <= 10) o.push({ k: lo }); if (lo + 1 <= 10) o.push({ k: lo + 1 }); return o; }
    if (st.ph === 'trump') return [0, 1, 2, 3, 4].map(t => ({ t }));
    if (st.ph === 'aside') return [{ aside: 1 }];
    const p = st.seq[st.trick.length]; return tLegal(st, st.hands[p]);
  },
  clone: st => ({ ...st, hands: st.hands.map(h => h.slice()), aside: st.aside.map(a => a.slice()), stock: st.stock.slice(), trick: st.trick.slice(), tricks: st.tricks.slice(), gone: new Set(st.gone), voids: st.voids.map(v => v.slice()) }),
  apply(st, m) {
    if (st.ph === 'bid') {
      const p = st.bidTurn;
      if (m.pass) { if (!st.bid) { if (st.firstPass) { st.ph = 'end'; return; } st.firstPass = 1; st.bidTurn = 1 - p; return; } st.decl = 1 - p; st.K = st.bid; slimDealRest(st); st.ph = 'trump'; return; }
      st.bid = m.k; st.bidder = p; st.nb++;
      if (st.bid >= 10) { st.decl = p; st.K = 10; slimDealRest(st); st.ph = 'trump'; return; }
      if (st.nb % 2 === 0 && st.stock.length) { st.hands[0].push(...st.stock.splice(0, 2)); st.hands[1].push(...st.stock.splice(0, 2)); }
      st.bidTurn = 1 - p; return;
    }
    if (st.ph === 'trump') { st.trump = m.t; st.ph = 'aside'; st.asTurn = 0; return; }
    if (st.ph === 'aside') { const p = st.asTurn; const h = st.hands[p]; const v = c => R(c) + (S(c) === st.trump ? 10 : 0) + 3 * h.filter(x => S(x) === S(c)).length; const s = h.slice().sort((a, b) => v(b) - v(a));
      // odloz 3 karty "na koniec": z najdluzszego koloru, nie asy
      const nonA = s.filter(c => R(c) !== 14); st.aside[p] = nonA.slice(0, 3); for (const c of st.aside[p]) h.splice(h.indexOf(c), 1);
      if (p === 0) st.asTurn = 1; else { st.ph = 'play'; const df = 1 - st.decl; st.seq = [df, st.decl, df, st.decl]; } return; }
    const p = st.seq[st.trick.length]; const h = st.hands[p]; h.splice(h.indexOf(m), 1); st.gone.add(m);
    if (st.trick.length && S(m) !== S(st.trick[0].c) && !h.some(c => S(c) === S(st.trick[0].c))) st.voids[p][S(st.trick[0].c)] = 1;
    st.trick.push({ p, c: m });
    if (st.trick.length < st.seq.length) return;
    const w = tWinner(st).p; st.tricks[w]++; st.done++; st.trick = [];
    if (st.done === 7) { for (const q of [0, 1]) { st.hands[q].push(...st.aside[q]); st.aside[q] = []; } st.voids = [[0, 0, 0, 0], [0, 0, 0, 0]]; }
    st.seq = st.done < 6 ? [w, 1 - w, w, 1 - w] : [w, 1 - w];
  },
  det(st, me) {
    const x = SLIM.clone(st), o = 1 - me; const vis = new Set([...st.hands[me], ...st.aside[me], ...st.gone]);
    const pool = st.univ.filter(c => !vis.has(c)); shuffle(pool);
    const nh = st.hands[o].length, na = st.aside[o].length;
    if (st.ph === 'play' && st.done < 7) { // przeciwnik: reka (z renonsami) + 3 odlozone
      const r = fillHidden(st, pool, [{ p: o, n: nh }]); x.hands[o] = r.out[o]; x.aside[o] = r.rest.slice(0, na); return x; }
    let q = 0; x.hands[o] = pool.slice(q, (q += nh)); x.aside[o] = pool.slice(q, (q += na)); x.stock = pool.slice(q); return x;
  },
  heur(st) {
    if (st.ph === 'bid') { const h = st.hands[st.bidTurn]; const e = slimEst(h) * 16 / h.length * .62 + 1; const lo = st.bid ? st.bid + 1 : 6; return e >= lo + .3 ? { k: lo } : { pass: 1 }; }
    if (st.ph === 'trump') { const h = st.hands[st.decl]; const v = [0, 0, 0, 0]; h.forEach(c => v[S(c)] += 1 + (R(c) >= 12 ? .7 : 0)); const t = v.indexOf(Math.max(...v)); return { t: v[t] >= 6 ? t : 4 }; }
    if (st.ph === 'aside') return { aside: 1 };
    const p = st.seq[st.trick.length]; const want = st.v === 'proste' ? st.tricks[st.decl] < st.K : true;
    return tHeur(st, p, st.hands[p], want);
  },
  over: st => st.ph === 'end' || st.done >= 10,
  val(st, me) { if (st.ph === 'end') return 0; const s = slimScore(st); return s[me] - s[1 - me]; },
};
function slimEst(h) { const v = [0, 0, 0, 0]; h.forEach(c => v[S(c)]++); const t = v.indexOf(Math.max(...v)); let e = 0; for (const c of h) e += S(c) === t ? (R(c) >= 12 ? 1 : .55) : R(c) === 14 ? .9 : R(c) === 13 ? .4 : 0; return e; }
function slimScore(st) { const d = st.decl, o = 1 - d, t = st.tricks[d], K = st.K, s = [0, 0];
  if (st.v === 'proste') { if (t === K) s[d] = 2 * K; else if (t > K) { s[d] = K; s[o] = 2 * (t - K); } else s[o] = 4 * (K - t); return s; }
  if (t >= K) s[d] = 10 * K + (t - K) - 50; else s[o] = 5 * (K - t); return s; }
function slimDealRest(st) { while (st.stock.length) { st.hands[0].push(...st.stock.splice(0, 2)); st.hands[1].push(...st.stock.splice(0, 2)); } }
function slimDeal(v, dealer) { const d = shuffle(E.deck(7));
  return { v, n: 2, hands: [d.slice(0, 10), d.slice(10, 20)], stock: d.slice(20), aside: [[], []], univ: d.slice(), trick: [], tricks: [0, 0], gone: new Set(), voids: [[0, 0, 0, 0], [0, 0, 0, 0]], done: 0, ph: 'bid', bidTurn: dealer, bid: 0, nb: 0, trump: 4, K: 0, seq: [] }; }
function slim(N, v, M) {
  let wins = 0, deals = 0, made = 0, nd = 0;
  for (let g = 0; g < N; g++) { const X = g % 2, types = X ? ['h', 'X'] : ['X', 'h']; const sc = [0, 0];
    for (let k = 0; k < 4; k++) { const st = playDeal(SLIM, slimDeal(v, k % 2), types, M); if (st.ph === 'end') continue; nd++; if (st.tricks[st.decl] >= st.K) made++; const s = slimScore(st); sc[0] += s[0]; sc[1] += s[1]; }
    if (sc[X] > sc[1 - X]) wins++; else if (sc[0] === sc[1]) wins += .5; }
  console.log('slim', v, 'mocny wygrywa (4 rozdania)', pct(wins, N), ci(wins, N), 'kontrakty wykonane', pct(made, nd));
}

// ===== 500 (4 os w parach, 43 karty z jokerem): base (tabela, do 500) | lzej (polbrydz, prog 6, do 100); bez misery w obu =====
const JOK = 4 * 16 + 15; const SRK = [1, 2, 3, 0, 4]; // starszenstwo licytacji: pik < trefl < karo < kier < BA (t: 0C 1D 2H 3S 4NT)
const f5Val = (k, t) => [60, 80, 100, 40, 120][t] + 100 * (k - 6);
function f5Set(st, t, jokSuit) {
  st.trump = t; const same = s => s === t ? -1 : (s ^ 1) === t ? 1 : 0; // ♣(0)~♠(3)? kolory tej samej barwy: C(0)-S(3), D(1)-H(2)
  const mate = t === 0 ? 3 : t === 3 ? 0 : t === 1 ? 2 : t === 2 ? 1 : -1;
  st.suit = c => c === JOK ? (t < 4 ? t : jokSuit) : (t < 4 && R(c) === 11 && S(c) === mate) ? t : S(c);
  st.str = c => c === JOK ? 40 : (t < 4 && R(c) === 11 && S(c) === t) ? 30 : (t < 4 && R(c) === 11 && S(c) === mate) ? 29 : R(c);
}
function f5Est(h, t) { const st = {}; f5Set(st, t, 0); let e = 0; const cnt = [0, 0, 0, 0, 0]; h.forEach(c => cnt[st.suit(c)]++);
  for (const c of h) { const s = st.suit(c), r = st.str(c); if (t < 4 && s === t) e += r >= 29 ? 1 : r >= 13 ? .85 : .5; else e += r === 40 ? 1 : R(c) === 14 ? .85 : R(c) === 13 && cnt[s] >= 2 ? .4 : 0; }
  if (t === 4) e += Math.max(0, Math.max(...cnt.slice(0, 4)) - 4) * .5; return e + .7; }
const F5 = {
  noPimc: st => st.ph !== 'play',
  toMove: st => st.ph === 'bid' ? st.bidTurn : st.ph === 'disc' ? st.decl : st.turn,
  legal(st) { if (st.ph === 'bid') return [F5.heur(st)]; if (st.ph === 'disc') return [{ disc: 1 }]; return tLegal(st, st.hands[st.turn]); },
  clone: st => ({ ...st, hands: st.hands.map(h => h.slice()), trick: st.trick.slice(), tricks: st.tricks.slice(), gone: new Set(st.gone), voids: st.voids.map(v => v.slice()), out: st.out.slice(), kitty: st.kitty.slice(), disc: st.disc.slice() }),
  apply(st, m) {
    if (st.ph === 'bid') { const p = st.bidTurn; if (m.pass) st.out[p] = 1; else { st.bid = m; st.bidder = p; }
      const act = [0, 1, 2, 3].filter(i => !st.out[i]);
      if (!act.length || (act.length === 1 && st.bid && act[0] === st.bidder)) { if (!st.bid) { st.ph = 'end'; return; }
        st.decl = st.bidder; st.K = st.bid.k; const h = st.hands[st.decl]; const cnt = [0, 0, 0, 0]; h.forEach(c => c !== JOK && cnt[S(c)]++);
        f5Set(st, st.bid.t, cnt.indexOf(Math.max(...cnt))); h.push(...st.kitty); st.kitty = []; st.ph = 'disc'; return; }
      let n = (p + 1) % 4; while (st.out[n]) n = (n + 1) % 4; st.bidTurn = n; return; }
    if (st.ph === 'disc') { const h = st.hands[st.decl]; const v = c => (st.suit(c) === st.trump ? 100 : 0) + st.str(c) * 2 + h.filter(x => st.suit(x) === st.suit(c)).length; const s = h.slice().sort((a, b) => v(a) - v(b)); st.disc = s.slice(0, 3); for (const c of st.disc) h.splice(h.indexOf(c), 1); st.ph = 'play'; st.turn = st.decl; st.team = [0, 1, 0, 1]; return; }
    const w = tPlay(st, st.turn, m); if (w >= 0) st.tricks[w % 2]++;
  },
  det(st, me) { const x = F5.clone(st); const vis = new Set([...st.hands[me], ...st.gone]); if (st.decl === me) st.disc.forEach(c => vis.add(c));
    const pool = st.univ.filter(c => !vis.has(c)); const others = [0, 1, 2, 3].filter(i => i !== me); const r = fillHidden(st, pool, others.map(p => ({ p, n: st.hands[p].length })));
    for (const p of others) x.hands[p] = r.out[p]; return x; },
  heur(st) {
    if (st.ph === 'bid') { const h = st.hands[st.bidTurn]; const cur = st.bid ? st.bid.k * 5 + SRK[st.bid.t] : 0; let best = null;
      for (let t = 0; t <= 4; t++) { const e = Math.floor(f5Est(h, t) + 2.2); for (let k = 6; k <= Math.min(10, e); k++) { const o = k * 5 + SRK[t]; if (o > cur && (!best || o < best.k * 5 + SRK[best.t])) best = { k, t }; } }
      return best || { pass: 1 }; }
    if (st.ph === 'disc') return { disc: 1 };
    const p = st.turn; const want = st.v === 'lzej' ? st.tricks[st.decl % 2] < st.K : true; return tHeur(st, p, st.hands[p], want);
  },
  over: st => st.ph === 'end' || st.done >= 10,
  val(st, me) { if (st.ph === 'end') return 0; const s = f5Score(st); return s[me % 2] - s[1 - me % 2]; },
};
function f5Score(st) { const d = st.decl % 2, o = 1 - d, t = st.tricks[d], K = st.K, s = [0, 0];
  if (st.v === 'lzej') { if (t === K) s[d] = 2 * K; else if (t > K) { s[d] = K; s[o] = 2 * (t - K); } else s[o] = 4 * (K - t); return s; }
  const v = f5Val(K, st.bid.t); s[d] = t >= K ? (t === 10 ? Math.max(250, v) : v) : -v; s[o] = 10 * st.tricks[o]; return s; }
function f5Deck() { const d = []; for (let s = 0; s < 4; s++) for (let r = s === 0 || s === 3 ? 5 : 4; r <= 14; r++) d.push(s * 16 + r); d.push(JOK); return d; }
function f5Deal(v, dealer) { const d = shuffle(f5Deck()); const hands = [0, 1, 2, 3].map(i => d.slice(i * 10, i * 10 + 10));
  return { v, n: 4, hands, kitty: d.slice(40), disc: [], univ: d.slice(), trick: [], tricks: [0, 0], gone: new Set(), voids: hands.map(() => [0, 0, 0, 0, 0]), done: 0, ph: 'bid', bidTurn: (dealer + 1) % 4, out: [0, 0, 0, 0], bid: null, trump: 4, team: [0, 1, 0, 1] }; }
function f500(N, v, M) {
  let wins = 0, deals = 0, made = 0, nd = 0;
  for (let g = 0; g < N; g++) { const X = g % 2; const types = [0, 1, 2, 3].map(i => i % 2 === X ? 'X' : 'h'); const sc = [0, 0]; let k = 0; const goal = v === 'lzej' ? +(process.env.G5 || 100) : 500;
    for (; k < 60; k++) { const st = playDeal(F5, f5Deal(v, k % 4), types, M); if (st.ph === 'end') continue; nd++; if (st.tricks[st.decl % 2] >= st.K) made++;
      const s = f5Score(st); sc[0] += s[0]; sc[1] += s[1]; if (Math.max(...sc) >= goal && sc[0] !== sc[1]) break; if (Math.min(...sc) <= -500 && v !== 'lzej') break; }
    deals += k + 1; if (sc[X] > sc[1 - X]) wins++; }
  console.log('500', v, 'mocna para wygrywa', pct(wins, N), ci(wins, N), 'rozdan na partie', (deals / N).toFixed(1), 'wykonane', pct(made, nd));
}

// ===== Pikieta: base (pik, repik, rubikon) | prosta (suma 6 rozdan) =====
const pkVal = c => R(c) === 14 ? 11 : R(c) >= 10 ? 10 : R(c);
function pkDecl(h) { // [punkt, punktWartosc, sekwens(dl, najwyzsza), grupa(liczba, ranga), punkty za wszystkie sekwensy/grupy]
  let pt = 0, pv = 0; for (let s = 0; s < 4; s++) { const a = h.filter(c => S(c) === s); const v = a.reduce((x, c) => x + pkVal(c), 0); if (a.length > pt || (a.length === pt && v > pv)) { pt = a.length; pv = v; } }
  const seqs = []; for (let s = 0; s < 4; s++) { const rs = h.filter(c => S(c) === s).map(R).sort((a, b) => a - b); let run = 1; for (let i = 1; i <= rs.length; i++) { if (i < rs.length && rs[i] === rs[i - 1] + 1) run++; else { if (run >= 3) seqs.push([run, rs[i - 1]]); run = 1; } } }
  const sets = []; for (let r = 10; r <= 14; r++) { const n = h.filter(c => R(c) === r).length; if (n >= 3) sets.push([n, r]); }
  const seqPts = l => l === 3 ? 3 : l === 4 ? 4 : 10 + l; const setPts = n => n === 3 ? 3 : 14;
  return { pt, pv, seqs, sets, seqBest: seqs.reduce((a, b) => b[0] > a[0] || (b[0] === a[0] && b[1] > a[1]) ? b : a, [0, 0]), setBest: sets.reduce((a, b) => b[0] > a[0] || (b[0] === a[0] && b[1] > a[1]) ? b : a, [0, 0]),
    seqSum: seqs.reduce((a, x) => a + seqPts(x[0]), 0), setSum: sets.reduce((a, x) => a + setPts(x[0]), 0) };
}
function pkDeclScore(h0, h1) { const a = pkDecl(h0), b = pkDecl(h1); const s = [0, 0];
  const cmp = (x, y) => x[0] !== y[0] ? x[0] - y[0] : x[1] - y[1];
  const pc = a.pt !== b.pt ? a.pt - b.pt : a.pv - b.pv; if (pc > 0) s[0] += a.pt; else if (pc < 0) s[1] += b.pt;
  const sq = cmp(a.seqBest, b.seqBest); if (sq > 0) s[0] += a.seqSum; else if (sq < 0) s[1] += b.seqSum;
  const st = cmp(a.setBest, b.setBest); if (st > 0) s[0] += a.setSum; else if (st < 0) s[1] += b.setSum;
  return s; }
function pkKeepScore(h) { const d = pkDecl(h); return d.pt * 2 + d.pv * .05 + d.seqSum * .8 + d.setSum * .8 + h.filter(c => R(c) >= 13).length * 1.2; }
function pkExchange(h, talon, n, strong) { // odrzuc n, dobierz n z talonu (nieznane przy decyzji)
  let disc;
  if (!strong) { const cnt = [0, 0, 0, 0]; h.forEach(c => cnt[S(c)]++); disc = h.slice().sort((a, b) => (cnt[S(a)] * 3 + R(a) * .3) - (cnt[S(b)] * 3 + R(b) * .3)).slice(0, n); }
  else { let cur = h.slice(); disc = []; for (let k = 0; k < n; k++) { let best = null, bv = -1e9; for (const c of cur) { const v = pkKeepScore(cur.filter(x => x !== c)); if (v > bv) { bv = v; best = c; } } disc.push(best); cur = cur.filter(x => x !== best); } }
  return { h: h.filter(c => !disc.includes(c)).concat(talon.slice(0, n)), disc, rest: talon.slice(n) };
}
// rozgrywka 12 lew bez atu; punkty: 1 za wyjscie, 1 za wziecie lewy z wyjscia przeciwnika, 1 za ostatnia; wiecej lew 10, wszystkie 40
const PK = {
  toMove: st => st.turn, legal: st => tLegal(st, st.hands[st.turn]),
  clone: st => ({ ...st, hands: st.hands.map(h => h.slice()), trick: st.trick.slice(), tr: st.tr.slice(), pts: st.pts.slice(), gone: new Set(st.gone), voids: st.voids.map(v => v.slice()) }),
  apply(st, c) { const p = st.turn; const lead = !st.trick.length; if (lead && R(c) >= 10) st.pts[p]++; if (lead) st.leader = p;
    const w = tPlay(st, p, c); if (w < 0) return; st.tr[w]++; if (w !== st.leader) st.pts[w]++; if (st.done === 12) { st.pts[w]++; if (st.tr[w] === 12) st.pts[w] += 40; else if (st.tr[w] > 6) st.pts[w] += 10; } },
  det(st, me) { const x = PK.clone(st), o = 1 - me; const vis = new Set([...st.hands[me], ...st.gone, ...st.known[me]]); const pool = st.univ.filter(c => !vis.has(c)); const r = fillHidden(st, pool, [{ p: o, n: st.hands[o].length }]); x.hands[o] = r.out[o]; return x; },
  heur: st => tHeur(st, st.turn, st.hands[st.turn], true),
  over: st => st.done >= 12,
  val: (st, me) => st.pts[me] - st.pts[1 - me],
};
function pkDeal(v, types, elder, M) {
  const d = shuffle(E.deck(7)); const H = []; H[elder] = d.slice(0, 12); H[1 - elder] = d.slice(12, 24); let talon = d.slice(24);
  const e = pkExchange(H[elder], talon, 5, types[elder] === 'X'); H[elder] = e.h; talon = e.rest;
  const y = pkExchange(H[1 - elder], talon, talon.length, types[1 - elder] === 'X'); H[1 - elder] = y.h;
  const ds = pkDeclScore(H[0], H[1]); const pts = ds.slice();
  // repik: 30+ z samych deklaracji, przeciwnik nic
  let bonus = [0, 0]; if (v === 'base') for (const p of [0, 1]) if (ds[p] >= 30 && ds[1 - p] === 0) bonus[p] += 60;
  const known = [[...e.disc], [...y.disc]]; // kazdy zna swoje odrzucone
  const st = { n: 2, hands: H.map(h => h.slice()), univ: d.slice(), trick: [], turn: elder, done: 0, tr: [0, 0], pts: [0, 0], gone: new Set(), voids: [[0, 0, 0, 0], [0, 0, 0, 0]], trump: 4, known };
  // pik: starszy 30 (deklaracje + gra), zanim mlodszy cokolwiek zdobedzie
  let pik = false; const yo = 1 - elder;
  while (st.done < 12) { const p = st.turn; const c = types[p] === 'X' ? F.pimc(PK, st, M) : PK.heur(st); PK.apply(st, c);
    if (v === 'base' && !pik && !bonus[elder] && ds[yo] === 0 && st.pts[yo] === 0 && ds[elder] + st.pts[elder] >= 30) { bonus[elder] += 30; pik = true; } }
  return [pts[0] + st.pts[0] + bonus[0], pts[1] + st.pts[1] + bonus[1]];
}
function pikieta(N, v, M) {
  let w = 0, t = 0; const diffs = [];
  for (let g = 0; g < N; g++) { const X = g % 2, types = X ? ['h', 'X'] : ['X', 'h']; const sc = [0, 0];
    for (let k = 0; k < 6; k++) { const r = pkDeal(v, types, k % 2, M); sc[0] += r[0]; sc[1] += r[1]; }
    let fin = sc.slice(); if (v === 'base') { const wi = sc[0] >= sc[1] ? 0 : 1, lo = 1 - wi; fin = [0, 0]; fin[wi] = sc[lo] >= 100 ? sc[wi] - sc[lo] + 100 : sc[wi] + sc[lo] + 100; }
    diffs.push(fin[X] - fin[1 - X]); if (sc[X] > sc[1 - X]) w++; else if (sc[0] === sc[1]) t++; }
  const m = avg(diffs), sd = Math.sqrt(avg(diffs.map(x => (x - m) ** 2)));
  console.log('pikieta', v, 'mocny wygrywa', pct(w, N), ci(w, N), 'remis', pct(t, N), 'srednia przewaga / sd', (m / sd).toFixed(2));
}

// ===== Bezik 2 os (64 karty): base (meldunki i oczka) | kryt (liczba roznych meldunkow + 1 za lewe) =====
const bS = c => (c >> 4) & 3, bR = c => c & 15; // 7..14; 10 ma sile 13.5 -> str
const BSTR = { 7: 0, 8: 1, 9: 2, 11: 3, 12: 4, 13: 5, 10: 6, 14: 7 };
const MELD = [ // [nazwa, punkty, test(rece) -> karty]
  ['seq', 250], ['para', 20], ['bez', 40], ['4A', 100], ['4K', 80], ['4Q', 60], ['4J', 40]];
function bzFind(h, t, used) { // lista mozliwych meldunkow {k, pts, cards}
  const o = []; const has = (s, r) => h.filter(c => bS(c) === s && bR(c) === r);
  for (let s = 0; s < 4; s++) { const K = has(s, 13), Q = has(s, 12); for (const k of K) for (const q of Q) if (!used.has(k + 'p') && !used.has(q + 'p')) { o.push({ k: s === t ? 'paraT' : 'para', pts: s === t ? 40 : 20, cards: [k, q], tag: 'p' }); break; } }
  { const sq = [14, 10, 13, 12, 11].map(r => has(t, r)[0]); if (sq.every(x => x !== undefined) && !sq.some(c => used.has(c + 's'))) o.push({ k: 'seq', pts: 250, cards: sq, tag: 's' }); }
  { const q = has(3, 12), j = has(1, 11); if (q.length && j.length) { const qq = q.find(c => !used.has(c + 'b')), jj = j.find(c => !used.has(c + 'b')); if (qq !== undefined && jj !== undefined) o.push({ k: 'bez', pts: q.length === 2 && j.length === 2 ? 500 : 40, cards: q.length === 2 && j.length === 2 ? [...q, ...j] : [qq, jj], tag: 'b' }); } }
  for (const [r, p] of [[14, 100], [13, 80], [12, 60], [11, 40]]) { const four = [0, 1, 2, 3].map(s => has(s, r).find(c => !used.has(c + 'f' + r))); if (four.every(x => x !== undefined)) o.push({ k: '4' + r, pts: p, cards: four, tag: 'f' + r }); }
  return o;
}
const BZ = {
  toMove: st => st.turn,
  legal(st) { const p = st.turn, h = st.hands[p]; const strict = !st.stock.length; if (!st.trick.length || !strict) return h.slice();
    const l = st.trick[0].c; const f = h.filter(c => bS(c) === bS(l)); if (f.length) { const b = f.filter(c => BSTR[bR(c)] > BSTR[bR(l)]); return b.length ? b : f; } const t = h.filter(c => bS(c) === st.trump); return t.length ? t : h.slice(); },
  clone: st => ({ ...st, hands: st.hands.map(h => h.slice()), stock: st.stock.slice(), trick: st.trick.slice(), pts: st.pts.slice(), tr: st.tr.slice(), kinds: st.kinds.map(k => new Set(k)), used: st.used.map(u => new Set(u)), gone: new Set(st.gone), pub: st.pub.map(x => new Set(x)) }),
  apply(st, m) {
    const p = st.turn, h = st.hands[p]; h.splice(h.indexOf(m), 1); st.gone.add(m); st.pub[p].delete(m); st.trick.push({ p, c: m });
    if (st.trick.length < 2) { st.turn = 1 - p; return; }
    const a = st.trick[0], b = st.trick[1]; const bw = bS(b.c) === bS(a.c) ? BSTR[bR(b.c)] > BSTR[bR(a.c)] : bS(b.c) === st.trump; const w = bw ? b.p : a.p;
    st.tr[w]++; st.done++; const pv = c => bR(c) === 14 || bR(c) === 10 ? 10 : 0; st.pts[w] += pv(a.c) + pv(b.c); if (st.done === 32) st.pts[w] += 10;
    st.trick = []; st.turn = w;
    if (st.stock.length) { // meldunek zwyciezcy (zachlannie najwyzszy), potem dobranie
      const ms = bzFind(st.hands[w], st.trump, st.used[w]); if (ms.length) { const m2 = ms.reduce((x, y) => y.pts > x.pts ? y : x); st.pts[w] += m2.pts; st.kinds[w].add(m2.k); for (const c of m2.cards) { st.used[w].add(c + m2.tag); st.pub[w].add(c); } }
      st.hands[w].push(st.stock.shift()); const c2 = st.stock.shift(); st.hands[1 - w].push(c2); if (!st.stock.length) st.pub[1 - w].add(c2); }
  },
  det(st, me) { const x = BZ.clone(st), o = 1 - me; const kn = [...st.pub[o]].filter(c => st.hands[o].includes(c)); const vis = new Set([...st.hands[me], ...st.gone, ...kn]); if (st.stock.length) vis.add(st.stock[st.stock.length - 1]);
    const pool = shuffle(st.univ.filter(c => !vis.has(c))); let q = 0; x.hands[o] = kn.concat(pool.slice(q, (q += st.hands[o].length - kn.length))); for (let i = 0; i < st.stock.length - 1; i++) x.stock[i] = pool[q++]; return x; },
  heur(st) { const L = BZ.legal(st), t = st.trump; const v = c => BSTR[bR(c)] + (bS(c) === t ? 10 : 0) + ((bR(c) >= 11 && bR(c) <= 13) && st.stock.length ? 3 : 0);
    const lo = A => A.reduce((a, b) => v(b) < v(a) ? b : a); if (!st.trick.length) return st.stock.length ? lo(L) : L.reduce((a, b) => v(b) > v(a) ? b : a);
    const l = st.trick[0].c; const W = L.filter(c => bS(c) === bS(l) ? BSTR[bR(c)] > BSTR[bR(l)] : bS(c) === t); if (W.length && (bR(l) === 14 || bR(l) === 10 || !st.stock.length)) return lo(W); return lo(L); },
  over: st => st.done >= 32,
  val(st, me) { const s = bzScore(st); return (s[me] - s[1 - me]) / (st.v === 'kryt' ? 1 : 50); },
};
function bzScore(st) { if (st.v === 'kryt') return [0, 1].map(p => st.kinds[p].size + st.tr[p]); return st.pts.slice(); }
function bzDeal(v, lead) { const d = []; for (let k = 0; k < 2; k++) for (let s = 0; s < 4; s++) for (let r = 7; r <= 14; r++) d.push(k * 64 + s * 16 + r); shuffle(d);
  const st = { v, hands: [d.slice(0, 8), d.slice(8, 16)], stock: d.slice(16), univ: d.slice(), trick: [], turn: lead, done: 0, pts: [0, 0], tr: [0, 0], kinds: [new Set(), new Set()], used: [new Set(), new Set()], gone: new Set(), pub: [new Set(), new Set()] };
  st.trump = bS(st.stock[st.stock.length - 1]); return st; }
function bezik(N, v, M) {
  let w = 0, t = 0; const diffs = [];
  for (let g = 0; g < N; g++) { const X = g % 2, types = X ? ['h', 'X'] : ['X', 'h']; const sc = [0, 0];
    for (let k = 0; k < 4; k++) { const st = F.playDeal(BZ, bzDeal(v, k % 2), types, M); const s = bzScore(st); sc[0] += s[0]; sc[1] += s[1]; }
    diffs.push(sc[X] - sc[1 - X]); if (sc[X] > sc[1 - X]) w++; else if (sc[0] === sc[1]) t++; }
  const m = avg(diffs), sd = Math.sqrt(avg(diffs.map(x => (x - m) ** 2)));
  console.log('bezik', v, '(4 rozdania) mocny wygrywa', pct(w, N), ci(w, N), 'remis', pct(t, N), 'przewaga/sd', (m / sd).toFixed(2));
}

module.exports = { GW, CP };
if (require.main === module) {
  const a = process.argv; E.setSeed(+(process.env.SEED || 11));
  if (a[2] === 'bezik') bezik(+a[3], a[4], +(a[5] || 10));
  if (a[2] === 'pikieta') pikieta(+a[3], a[4], +(a[5] || 10));
  if (a[2] === 'f500') f500(+a[3], a[4], +(a[5] || 8));
  if (a[2] === 'slim') slim(+a[3], a[4], +(a[5] || 10));
  if (a[2] === 'skat3') skat3(+a[3], +(a[4] || 10));
  if (a[2] === 'stosiki') stosiki(+a[3], a[4], +(a[5] || 10));
  if (a[2] === 'cross') cross(+a[3], a[4], +(a[5] || 12));
  if (a[2] === 'spades') spadesK(+a[3], a[4], +(a[5] || 10));
  if (a[2] === 'ohhell') ohK(+a[3], a[4], +(a[5] || 10));
  if (a[2] === 'schnapsen') schnapsen(+a[3], a[4], +(a[5] || 16));
  if (a[2] === 'german') german(+a[3], a[4], +(a[5] || 16));
}
