const E = require('./engine.js'), So = require('./solo.js'); const { S, R } = E;
const util = (x, team) => { const t = x.tricks[x.declTeam]; const K = x.K; let d, o = 0; if (t === K) d = 2 * K; else if (t > K) { d = K; o = 2 * (t - K); } else { d = 0; o = 4 * (K - t); } return team === x.declTeam ? d - o : o - d; };
const val = (cards, s) => cards.reduce((a, c) => a + (S(c) === s ? 2 + (R(c) >= 11 ? 1 : 0) : R(c) === 14 ? 1.5 : 0), 0);
function run(cfg, D, P, hum, KK) {
  E.setSeed(99); KK = KK || 5; let r = { hT: 0, aT: 0, hm: 0, he: 0, am: 0, ae: 0 };
  for (let i = 0; i < D; i++) {
    const d = E.shuffle(E.deck(7)), hand = d.slice(0, 8), ac = d.slice(8, 8 + cfg.n), dead = d.slice(8 + cfg.n);
    const cols = So.build(ac.slice(0, cfg.w), ac.slice(cfg.w));
    let hs = 0; for (let s = 1; s < 4; s++) if (val(hand, s) > val(hand, hs)) hs = s;
    let as = 0; const tops = ac.slice(0, cfg.w); for (let s = 1; s < 4; s++) if (val(tops, s) > val(tops, as)) as = s;
    for (const who of [0, 1]) {
      const st = So.mk({ seats: ['H', 'A'], hands: [hand], cols, dead, trump: who ? as : hs, K: KK, declTeam: who, lead: who, P });
      while (st.done < 8) { const s = st.turn; E.applyCard(st, s, s === 1 ? So.autoF(st, 1) : hum === 'X' ? E.mcPlay(st, 0, 20, util) : E.heur(st, 0)); }
      const t = st.tricks[who]; if (who) { r.aT += t; r.am += t >= KK; r.ae += t === KK; } else { r.hT += t; r.hm += t >= KK; r.he += t === KK; }
    }
  }
  const p = x => (100 * x / D).toFixed(0) + '%';
  return `H-decl${KK}: tr ${(r.hT / D).toFixed(2)} made ${p(r.hm)} exact ${p(r.he)} | A-decl${KK}: tr ${(r.aT / D).toFixed(2)} made ${p(r.am)} exact ${p(r.ae)}`;
}
module.exports = { run, util };
if (require.main === module) {
  const mode = process.argv[2], D = 400;
  if (mode === 'shape') for (const [w, n] of [[4, 8], [4, 16], [4, 24], [5, 24], [6, 24], [8, 24], [5, 10], [6, 12], [6, 18]]) for (const peek of [0, 1]) console.log(w + 'col', n + 'cards', 'peek', peek, run({ w, n }, D, { ...So.P, peek }, 'X'));
  if (mode === 'lead') for (const lead of ['L0', 'L0n', 'L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8', 'L9', 'L10', 'L11']) console.log(lead, run({ w: 5, n: 24 }, 600, { ...So.P, lead }, 'X'));
  if (mode === 'misc') { for (const disc of ['short', 'long']) console.log(disc, run({ w: 5, n: 24 }, 800, { ...So.P, disc }, 'X')); for (const feed of [0, 1]) console.log('feed', feed, run({ w: 5, n: 24 }, 800, { ...So.P, feed }, 'X'), run({ w: 5, n: 24 }, 800, { ...So.P, feed }, 'X', 4)); }
}
