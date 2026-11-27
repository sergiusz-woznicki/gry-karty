// pomysly "do polbrydza" (2 os, 32 karty, po 8, prog 4, punktacja P11 = obecna):
//  rank  - Cross Purposes: rozgrywajacy nazywa atu w licytacji, obronca po licytacji nazywa range najstarsza
//  etapy - Slim Tricks: licytacja w trakcie rozdawania (4 karty, +2, +2)
// node pom-pb.js base|rank|etapy N
const E = require('./engine.js'); const { S, R } = E; const { SC } = require('./comp.js');
const sc = SC.P11, T = 8, Kmin = 4;
const remap = (c, top) => S(c) * 16 + 7 + ((R(c) - 7) - (top - 7) - 1 + 16) % 8; // top -> 14
function mkState(hands, dead, trump, K, decl, lead) { return { n: 2, own: [0, 0], team: [0, 1], hands: [hands[0].slice(), hands[1].slice()], cols: [null, null], dead: dead.slice(), trump, K, declTeam: decl, tricks: [0, 0], trick: [], turn: lead, done: 0, T, voids: [[0, 0, 0, 0], [0, 0, 0, 0]] }; }
function novBid(hand, lenOnly) { let best = [0, 0];
  for (let s = 0; s < 5; s++) { let e = 0; const cnt = [0, 0, 0, 0]; for (const c of hand) cnt[S(c)]++;
    if (!lenOnly) for (const c of hand) { const r = R(c); e += r === 14 ? 1 : r === 13 ? .7 : r === 12 ? .35 : r === 11 ? .15 : 0; } else e += hand.length * .25;
    if (s < 4) e += Math.max(0, cnt[s] - 2) * .75; else e += .3; e *= 1.6 * 8 / hand.length; if (e > best[0] + .01) best = [e, s]; }
  return [Math.round(best[0] * (hand.length < 8 ? .9 : 1)), best[1]]; }
// tabela EV z punktu widzenia me; mine = znane moje karty (moze < 8); rank: losowa najstarsza ranga (obronca wybierze ja i tak po licytacji)
function evTable(me, mine, unk, N, mode) {
  const ev = [{}, {}];
  for (let w = 0; w < 2; w++) for (let s = 0; s < 5; s++) for (let K = Kmin; K <= T; K++) {
    let tot = 0; const M = N >> 1;
    for (let i = 0; i < M; i++) {
      const u = E.shuffle(unk.slice()); const myH = mine.concat(u.slice(0, 8 - mine.length)); const rest = u.slice(8 - mine.length); const opH = rest.slice(0, 8), dead = rest.slice(8);
      let h = [null, null]; h[me] = myH; h[1 - me] = opH; let dd = dead;
      if (mode === 'rank') { const decl = w === 0 ? me : 1 - me; const top = defRank(h[1 - decl], s); h = h.map(x => x.map(c => remap(c, top))); dd = dd.map(c => remap(c, top)); }
      const st = mkState(h, dd, s, K, w === 0 ? me : 1 - me, w === 0 ? me : 1 - me); E.rollout(st); const t = st.tricks[w === 0 ? me : 1 - me]; const p = sc(K, t, T);
      tot += w === 0 ? p[0] - p[1] : p[1] - p[0];
    }
    ev[w][K * 5 + s] = tot / M;
  }
  return ev;
}
// obronca wybiera range najstarsza: maksymalizuje sile swojej reki (heurystyka: suma pozycji po przemapowaniu + atuty)
function defRank(h, trump) { let b = 14, bv = -1; for (let top = 7; top <= 14; top++) { let v = 0; for (const c of h) { const r = R(remap(c, top)); v += r >= 13 ? (r - 12) * 2 : 0; } if (v > bv) { bv = v; b = top; } } return b; }
function defRankX(hands, dead, decl, trump, K) { // mocny obronca: rollouty
  let b = 14, bv = -1e9; const def = 1 - decl; const unk = hands[decl].concat(dead);
  for (let top = 7; top <= 14; top++) { let tot = 0; for (let i = 0; i < 10; i++) { const u = E.shuffle(unk.slice()); const h = [null, null]; h[def] = hands[def].map(c => remap(c, top)); h[decl] = u.slice(0, 8).map(c => remap(c, top));
      const st = mkState(h, u.slice(8).map(c => remap(c, top)), trump, K, decl, decl); E.rollout(st); const p = sc(K, st.tricks[decl], T); tot += p[1] - p[0]; }
    if (tot > bv) { bv = tot; b = top; } }
  return b; }
function bidStep(types, p, cur, ev, nb) {
  if (types[p] === 'X') { const t = ev[p]; let bv = (cur >= 0 ? t[1][cur] : 0) + .3, bid = -1; for (let b = Math.max(cur + 1, Kmin * 5); b <= T * 5 + 4; b++) { const v = t[0][b]; if (v > bv) { bv = v; bid = b; } } return bid; }
  const [k, s] = nb[p]; if (k < Kmin) return -1; const b = k * 5 + s, lo = Math.max(cur + 1, Kmin * 5); if (b < lo) return -1; let x = Math.max(Kmin, Math.floor(lo / 5)) * 5 + s; while (x < lo) x += 5; return x <= b ? x : -1;
}
function deal(types, mode, starter) {
  const d = E.shuffle(E.deck(7)); const H = [d.slice(0, 8), d.slice(8, 16)], dead = d.slice(16);
  let cur = -1, owner = -1, turn = starter;
  const stages = mode === 'etapy' ? [4, 6, 8] : [8];
  for (let si = 0; si < stages.length; si++) {
    const n = stages[si]; const ev = [null, null], nb = [null, null];
    for (let p = 0; p < 2; p++) { const mine = H[p].slice(0, n); const unk = d.filter(c => !mine.includes(c)); if (types[p] === 'X') ev[p] = evTable(p, mine, unk, 24, mode); else nb[p] = novBid(mine, mode === 'rank'); }
    let passes = 0;
    for (let g = 0; g < 20; g++) { const b = bidStep(types, turn, cur, ev, nb); if (b >= 0) { cur = b; owner = turn; passes = 0; } else { passes++; if ((cur >= 0 && passes >= 1) || passes >= 2) break; } turn = 1 - turn; }
    if (passes >= 2 && cur < 0 && si === stages.length - 1) return null;
  }
  if (cur < 0) return null;
  const K = Math.floor(cur / 5), s = cur % 5, decl = owner; let h = H, dd = dead;
  if (mode === 'rank') { const top = types[1 - decl] === 'X' ? defRankX(H, dead, decl, s, K) : defRank(H[1 - decl], s); h = H.map(x => x.map(c => remap(c, top))); dd = dead.map(c => remap(c, top)); }
  const st = mkState(h, dd, s, K, decl, decl);
  const util = (x, team) => { const p = sc(x.K, x.tricks[x.declTeam], T); return team === x.declTeam ? p[0] - p[1] : p[1] - p[0]; };
  while (st.done < T) { const q = st.turn; E.applyCard(st, q, types[q] === 'X' ? E.mcPlay(st, q, 20, util) : E.heur(st, q)); }
  const t = st.tricks[decl], q = sc(K, t, T); const p = [0, 0]; p[decl] = q[0]; p[1 - decl] = q[1]; return { p, K, t };
}
if (require.main === module) {
  const [, , mode, nD] = process.argv; const D = +nD; E.setSeed(17);
  const diffs = []; let pass = 0, ex = 0, ov = 0, dn = 0; const pts = [];
  for (let i = 0; i < D; i++) { const r = deal(['X', 'h'], mode, i & 1); if (!r) { pass++; diffs.push(0); pts.push([0, 0]); continue; } diffs.push(r.p[0] - r.p[1]); pts.push(r.p); if (r.t === r.K) ex++; else if (r.t > r.K) ov++; else dn++; }
  const m = diffs.reduce((a, b) => a + b, 0) / D, sd = Math.sqrt(diffs.reduce((a, b) => a + (b - m) ** 2, 0) / D);
  let w = 0, len = 0; for (let i = 0; i < 10000; i++) { let a = 0, b = 0, n = 0; while (a < 50 && b < 50 && n < 99) { const p = pts[(E.rnd() * D) | 0]; a += p[0]; b += p[1]; n++; } w += a > b ? 1 : 0; len += n; }
  console.log(mode, 'mocny - slaby na rozdanie', m.toFixed(2), 'sd', sd.toFixed(2), 'skill/sd', (m / sd).toFixed(3), 'dokladnie/nadrobki/wpadki', ex, ov, dn, 'pasy', pass, '| partia do 50: mocny', (w / 100).toFixed(0) + '%', (len / 10000).toFixed(1), 'rozdan');
}
