// competitive 2p: expert (MC) vs novice; variants of deal and scoring
const E = require('./engine.js'); const { S, R } = E;
const mk=(a,b,c,c0,d,e,f)=>(K,t)=>t===K?[a*K+b,0]:t>K?[Math.max(0,c*K+c0),d*(t-K)]:[0,e+f*(K-t)];
const SC = {
  P1: mk(2,3,2,0,2,5,3), P1b: mk(2,3,2,0,3,5,3), P1c: mk(2,3,2,-3,2,5,3),
  P2: mk(2,0,1,0,2,5,3), P3: mk(1,5,1,0,2,5,2), P3b: mk(1,5,1,0,2,4,3),
  P4: mk(2,0,1,0,2,4,3), P5: mk(2,0,1,0,2,3,3), P6: mk(4,-9,4,-12,2,5,3), P7: mk(2,0,1,0,3,4,4), P8: mk(2,0,0,0,3,4,3), P9: mk(2,0,1,0,2,0,5), P10: mk(1,3,1,0,2,0,4), P11:mk(2,0,1,0,2,0,4),

  S0: (K, t) => t === K ? [2 * K + 3, 0] : t > K ? [2 * K, 0] : [0, 5 + 3 * (K - t)],
  // overtricks go to defender
  S1: (K, t) => t === K ? [2 * K + 3, 0] : t > K ? [2 * K, 2 * (t - K)] : [0, 5 + 3 * (K - t)],
  // flat: K exact +2; over: K & def 1 each; down: def 2 per missing + K
  S2: (K, t) => t === K ? [K + 2, 0] : t > K ? [K, t - K] : [0, 2 + 2 * (K - t)],
  // K exact = K+3, over K-over, down def K + miss
  S3: (K, t) => t === K ? [K + 3, 0] : t > K ? [Math.max(0, K - (t - K)), 0] : [0, K + (K - t)],
  // simple: exact 10 pts-ish bridging: K*2 ; over K*2 - 2*over ; down def 2*miss+?
  S4: (K, t) => t === K ? [2 * K, 0] : t > K ? [K, 0] : [0, K + 2 * (K - t)],
  // everyone scores own tricks + bonus exact K, down: declarer 0 tricks
  S5: (K, t, T) => t === K ? [K + K, T - t] : t > K ? [K, T - t] : [0, (T - t) + 2 * (K - t)],
};
function novBid(hand, T, scale) { // returns best [k, s] estimate
  let best = [0, 0];
  for (let s = 0; s < 5; s++) {
    let e = 0; const cnt = [0, 0, 0, 0]; for (const c of hand) cnt[S(c)]++;
    for (const c of hand) { const r = R(c); e += r === 14 ? 1 : r === 13 ? 0.7 : r === 12 ? 0.35 : r === 11 ? 0.15 : 0; }
    if (s < 4) e += Math.max(0, cnt[s] - 2) * 0.75; else e += 0.3;
    e *= scale;
    if (e > best[0] + 0.01) best = [e, s];
  }
  return [Math.round(best[0]), best[1]];
}
let GREEDY = false; // nadrobki nie szkodza: obie strony chca lew do konca
function mkState(hands, dead, trump, K, decl, T, lead) {
  return { n: 2, own: [0, 0], team: [0, 1], hands: [hands[0].slice(), hands[1].slice()], cols: [null, null], dead: dead.slice(), trump, K, declTeam: decl, tricks: [0, 0], trick: [], turn: lead, done: 0, T, voids: [[0, 0, 0, 0], [0, 0, 0, 0]], bids: GREEDY ? [99, 99] : undefined };
}
// distribution table for bidding: dist[decl][s][tricks] from POV me, decl=me/opp, K-dependent rollouts (aim at k)
let KF=0;
function evTable(me, hands, dead, T, Kmin, sc, N) {
  const unk = hands[1 - me].concat(dead);
  const ev = [{}, {}]; // ev[0]=I declare, ev[1]= opp declares -> my utility diff
  const opps = []; for (let i = 0; i < N; i++) { E.shuffle(unk); if(KF){const k=keep(unk.slice(0,KF),T);opps.push([k,unk.filter(c=>!k.includes(c))]);}else opps.push([unk.slice(0, T), unk.slice(T)]); }
  for (let w = 0; w < 2; w++) for (let s = 0; s < 5; s++) for (let K = Kmin; K <= T; K++) {
    let tot = 0, made = 0; const M = N >> 1;
    for (let i = 0; i < M; i++) {
      const h = [null, null]; h[me] = hands[me]; h[1 - me] = opps[i][0];
      const st = mkState(h, opps[i][1], s, K, w === 0 ? me : 1 - me, T, w === 0 ? me : 1 - me);
      E.rollout(st); const t = st.tricks[w === 0 ? me : 1 - me]; const p = sc(K, t, T);
      tot += w === 0 ? p[0] - p[1] : p[1] - p[0];
    }
    ev[w][K * 5 + s] = tot / M;
    if (w === 0 && K > Kmin + 1 && tot / M < -8) { for (let k2 = K + 1; k2 <= T; k2++) ev[w][k2 * 5 + s] = -20; break; }
  }
  return ev;
}
function auction(types, hands, dead, T, Kmin, sc, starter, N) {
  let cur = -1, owner = -1, passes = 0, turn = starter;
  const ev = [null, null], nb = [null, null];
  for (let p = 0; p < 2; p++) if (types[p] === 'X' || types[p] === 'Y') ev[p] = evTable(p, hands, dead, T, Kmin, sc, types[p] === 'X' ? N : 8); else nb[p] = novBid(hands[p], T, types[p] === 'n' ? 1.1 : types[p] === 'm' ? 1.35 : 1.6);
  for (let guard = 0; guard < 40; guard++) {
    let bid = -1;
    if (types[turn] === 'X' || types[turn] === 'Y') {
      const t = ev[turn]; let base = cur >= 0 ? t[1][cur] : 0; let bv = base + 0.3;
      for (let b = Math.max(cur + 1, Kmin * 5); b <= T * 5 + 4; b++) { const v = t[0][b]; if (v > bv) { bv = v; bid = b; } }
    } else { const [k, s] = nb[turn]; if (k >= Kmin) { let b = k * 5 + s; const lo = Math.max(cur + 1, Kmin * 5); if (b >= lo) { // bid cheapest in suit s
            let x = Math.max(Kmin, Math.floor(lo / 5)) * 5 + s; while (x < lo) x += 5; bid = x <= b ? x : -1; } } }
    if (bid >= 0) { cur = bid; owner = turn; passes = 0; } else { passes++; if ((cur >= 0 && passes >= 1) || passes >= 2) break; }
    turn = 1 - turn;
  }
  return cur < 0 ? null : { K: Math.floor(cur / 5), s: cur % 5, decl: owner };
}
function playDeal(types, hands, dead, T, Kmin, sc, starter, N) {
  const a = auction(types, hands, dead, T, Kmin, sc, starter, N);
  if (!a) return { p: [0, 0], a: null };
  const st = mkState(hands, dead, a.s, a.K, a.decl, T, a.decl);
  const util = (x, team) => { const p = sc(x.K, x.tricks[x.declTeam], x.T); return team === x.declTeam ? p[0] - p[1] : p[1] - p[0]; };
  while (st.done < st.T) { const s = st.turn; E.applyCard(st, s, types[s] === 'X' || types[s] === 'Y' ? E.mcPlay(st, s, types[s] === 'X' ? 24 : 3, util) : E.heur(st, s)); }
  const t = st.tricks[a.decl], q = sc(a.K, t, T); const p = [0, 0]; p[a.decl] = q[0]; p[1 - a.decl] = q[1];
  return { p, a, t };
}
// deal variants
function keep(h, n) { // keep best n: length + rank
  const cnt = [0, 0, 0, 0]; for (const c of h) cnt[S(c)]++;
  return h.slice().sort((a, b) => (R(b) + cnt[S(b)] * 1.0 + (R(b) === 14 ? 2 : 0)) - (R(a) + cnt[S(a)] * 1.0 + (R(a) === 14 ? 2 : 0))).slice(0, n);
}
const DV = {
  base8: () => { const d = E.shuffle(E.deck(7)); return { hands: [d.slice(0, 8), d.slice(8, 16)], dead: d.slice(16), T: 8, K: 4 }; },
  open8: () => { const d = E.shuffle(E.deck(7)); return { hands: [d.slice(0, 8), d.slice(8, 16)], dead: d.slice(24), T: 8, K: 4 }; }, // 8 face-up removed from unknown
  ten: () => { const d = E.shuffle(E.deck(7)); return { hands: [d.slice(0, 10), d.slice(10, 20)], dead: d.slice(20), T: 10, K: 5 }; },
  twelve: () => { const d = E.shuffle(E.deck(7)); return { hands: [d.slice(0, 12), d.slice(12, 24)], dead: d.slice(24), T: 12, K: 6 }; },
  keep12: () => { const d = E.shuffle(E.deck(7)); const a = d.slice(0, 12), b = d.slice(12, 24); const ka = keep(a, 8), kb = keep(b, 8); return { hands: [ka, kb], dead: d.slice(24).concat(a.filter(c => !ka.includes(c)), b.filter(c => !kb.includes(c))), T: 8, K: 4 }; },
  keep10: () => { const d = E.shuffle(E.deck(7)); const a = d.slice(0, 10), b = d.slice(10, 20); const ka = keep(a, 8), kb = keep(b, 8); return { hands: [ka, kb], dead: d.slice(20).concat(a.filter(c => !ka.includes(c)), b.filter(c => !kb.includes(c))), T: 8, K: 4 }; },
};
DV.ten6=()=>{const g=DV.ten();g.dead=g.dead.slice(6);return g;};
module.exports = { SC, DV, playDeal, evTable, mkState, setGreedy: g => { GREEDY = g; } };
if (require.main === module) {
  const [, , dv, scn, nD, t0, t1, sd] = process.argv; const D = +nD; E.setSeed(+(sd || 7));
  KF=dv==='keep12'?12:dv==='keep10'?10:0; const diffs = []; const st = { decl: [0, 0], K: {}, ex: 0, ov: 0, dn: 0, pass: 0, str: 0, strN: 0 }; let hcpc = [];
  for (let i = 0; i < D; i++) {
    const g = DV[dv](); const r = playDeal([t0, t1], g.hands, g.dead, g.T, g.K, SC[scn], i & 1, 24);
    diffs.push(r.p[0] - r.p[1]); r.hcp = 0;
    const hc = h => h.reduce((a, c) => a + Math.max(0, R(c) - 10), 0); hcpc.push([hc(g.hands[0]) - hc(g.hands[1]), r.p[0] - r.p[1]]);
    (st.pts = st.pts || []).push(r.p);
    if (!r.a) st.pass++; else { st.decl[r.a.decl]++; st.K[r.a.K] = (st.K[r.a.K] || 0) + 1; if (r.t === r.a.K) st.ex++; else if (r.t > r.a.K) st.ov++; else st.dn++; }
  }
  const m = diffs.reduce((a, b) => a + b, 0) / D, sdv = Math.sqrt(diffs.reduce((a, b) => a + (b - m) ** 2, 0) / D);
  // correlation with hcp
  const mx = hcpc.reduce((a, b) => a + b[0], 0) / D; let sxy = 0, sxx = 0; for (const [x, y] of hcpc) { sxy += (x - mx) * (y - m); sxx += (x - mx) ** 2; }
  const corr = sxy / Math.sqrt(sxx) / (sdv * Math.sqrt(D));
  // bootstrap: N-deal match
  const match = n => { let w = 0; for (let i = 0; i < 20000; i++) { let s = 0; for (let k = 0; k < n; k++) s += diffs[(E.rnd() * D) | 0]; w += s > 0 ? 1 : s === 0 ? .5 : 0; } return (w / 200).toFixed(0); };
  const to = P => { let w = 0, len = 0; for (let i = 0; i < 10000; i++) { let a = 0, b = 0, n = 0; while (a < P && b < P) { const p = st.pts[(E.rnd() * D) | 0]; a += p[0]; b += p[1]; n++; if (n > 99) break; } w += a > b ? 1 : 0; len += n; } return (w / 100).toFixed(0) + '%/' + (len / 10000).toFixed(1) + 'd'; };
  console.log(dv, scn, t0 + 'v' + t1, 'mean', m.toFixed(2), 'sd', sdv.toFixed(2), 'skill/sd', (m / sdv).toFixed(3), 'corrHCP', corr.toFixed(2), 'decl', st.decl.join('/'), 'K', JSON.stringify(st.K), 'ex/ov/dn', st.ex, st.ov, st.dn, 'pass', st.pass, '| to50', to(50), 'win in 6:', match(6), '8:', match(8), '12:', match(12));
}
