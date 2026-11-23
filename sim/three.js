// competitive 3p (1 v 2) and 4p pairs: declarer's tricks in best contract; max bid chosen by MC EV under P11
const E = require('./engine.js'); const { S, R } = E;
const sc = (K, t) => t === K ? [2 * K, 0] : t > K ? [K, 2 * (t - K)] : [0, 4 * (K - t)];
function mk(n, team, hands, dead, trump, K, lead) { return { n, own: Array(n).fill(0), team, hands: hands.map(h => h.slice()), cols: Array(n).fill(null), dead: dead.slice(), trump, K, declTeam: team[lead], tricks: [0, 0], trick: [], turn: lead, done: 0, T: 8, voids: Array.from({ length: n }, () => [0, 0, 0, 0]) }; }
function run(n, pairs, Kmin, D) {
  E.setSeed(3); const cntK = {}; let made = 0, ex = 0, ov = 0, dn = 0, pass = 0; const pd = [0, 0];
  for (let i = 0; i < D; i++) {
    const d = E.shuffle(E.deck(7)); const hands = []; for (let j = 0; j < n; j++) hands.push(d.slice(j * 8, j * 8 + 8)); const dead = d.slice(n * 8);
    let best = null; // highest-EV bidder simplification: each computes best bid; highest bid wins
    for (let me = 0; me < n; me++) {
      const team = []; for (let j = 0; j < n; j++) team.push(pairs ? ((j - me + 4) % 2 === 0 ? 0 : 1) : (j === me ? 0 : 1));
      const unk = d.filter(c => !hands[me].includes(c)); const dets = [];
      for (let k = 0; k < 20; k++) { E.shuffle(unk); const hs = []; let p = 0; for (let j = 0; j < n; j++) { if (j === me) hs.push(hands[me]); else { hs.push(unk.slice(p, p + 8)); p += 8; } } dets.push([hs, unk.slice(p)]); }
      for (let s = 0; s < 5; s++) for (let K = Kmin; K <= 8; K++) { let tot = 0; for (const [h, de] of dets) { const st = mk(n, team, h, de, s, K, me); E.rollout(st); const q = sc(K, st.tricks[0]); tot += q[0] - q[1]; } if (tot / 20 > 0.5 && (!best || K * 5 + s > best.b)) best = { b: K * 5 + s, me, K, s, team }; }
    }
    if (!best) { pass++; continue; }
    const st = mk(n, best.team, hands, dead, best.s, best.K, best.me); const util = (x, t) => { const q = sc(x.K, x.tricks[0]); return t === 0 ? q[0] - q[1] : q[1] - q[0]; };
    while (st.done < 8) E.applyCard(st, st.turn, E.mcPlay(st, st.turn, 12, util));
    const t = st.tricks[0]; cntK[best.K] = (cntK[best.K] || 0) + 1; if (t === best.K) ex++; else if (t > best.K) ov++; else dn++; const q = sc(best.K, t); pd[0] += q[0]; pd[1] += q[1];
  }
  const N = D - pass; console.log(n + 'p', pairs ? 'pairs' : '1vAll', 'Kmin', Kmin, 'pass', (100 * pass / D).toFixed(0) + '%', JSON.stringify(cntK), 'ex/ov/dn', (100 * ex / N).toFixed(0), (100 * ov / N).toFixed(0), (100 * dn / N).toFixed(0), 'pts decl', (pd[0] / N).toFixed(1), 'def', (pd[1] / N).toFixed(1));
}
for (const k of [3, 4]) run(3, 0, k, 250);
for (const k of [2, 3, 4]) run(4, 0, k, 200);
for (const k of [4, 5]) run(4, 1, k, 200);
