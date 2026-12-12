// Licytacja pod zasloną (gry/odrzucone/brydz-licytacja-pod-zaslona.txt): S i N ustalone, E i W losowe (slabe, pasuja),
// liczy w otwarte karty podane kontrakty. node zaslona.js [nr rozdania] [ile prob]
const D = require('./dd4.js'); const { pc } = D;
const RK = { A: 12, K: 11, D: 10, W: 9, '10': 8 };
// "AKD83.K72.AW5.W4" = piki.kiery.kara.trefle
function parse(s) { const h = [0, 0, 0, 0]; s.split('.').forEach((t, i) => { const su = 3 - i; for (const c of t.match(/10|[AKDW2-9]/g) || []) h[su] |= 1 << (c in RK ? RK[c] : +c - 2); }); return h; }
const NM = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'W', 'D', 'K', 'A'], SY = ['♣', '♦', '♥', '♠'];
const show = h => [3, 2, 1, 0].map(s => SY[s] + ' ' + (h[s] ? [...Array(13).keys()].reverse().filter(r => h[s] >> r & 1).map(r => NM[r]).join(' ') : '-')).join('  ');
const hcp = h => { let n = 0; for (let s = 0; s < 4; s++) for (let r = 9; r < 13; r++) if (h[s] >> r & 1) n += r - 8; return n; };
const DEALS = [
  { S: 'KD74.AW863.K5.94', N: 'A982.74.D1063.K85', K: [['N', 3, 8], ['N', 3, 10], ['S', 2, 8], ['N', 4, 7]] },
  { S: 'K94.D107.A862.W73', N: 'AD5.KW4.K103.KD94', K: [['N', 4, 9], ['N', 4, 8]] },
  { S: 'AKW85.K6.D73.K94', N: 'D73.A85.AW964.W2', K: [['S', 3, 10], ['S', 3, 12], ['S', 4, 9], ['N', 1, 11]] },
  { S: 'KW74.D85.W63.D92', N: '6.AK1073.AD84.1075', K: [['N', 2, 8], ['N', 1, 9], ['N', 4, 8], ['S', 3, 8]] },
  { S: 'AKD83.K72.AW5.W4', N: '962.DW54.K863.D10', K: [['S', 3, 10], ['S', 4, 9], ['S', 3, 11]] },
];
function complete(S, N, R) {
  const used = [0, 1, 2, 3].map(s => S[s] | N[s]); const rest = [];
  for (let s = 0; s < 4; s++) for (let r = 0; r < 13; r++) if (!(used[s] >> r & 1)) rest.push([s, r]);
  for (;;) {
    for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; }
    const E = [0, 0, 0, 0], W = [0, 0, 0, 0]; rest.forEach(([s, r], i) => { (i < 13 ? E : W)[s] |= 1 << r; });
    const ok = h => hcp(h) <= 11 && [0, 1, 2, 3].every(s => pc(h[s]) <= 5);
    if (ok(E) && ok(W)) return [N, E, S, W];
  }
}
if (require.main === module) {
  const which = process.argv[2] ? [+process.argv[2]] : [1, 2, 3, 4, 5], tries = +process.argv[3] || 3;
  for (const nr of which) {
    const d = DEALS[nr - 1]; const S = parse(d.S), N = parse(d.N);
    console.log('ROZDANIE', nr, ' S', hcp(S), 'pkt  N', hcp(N), 'pkt');
    for (let t = 1; t <= tries; t++) {
      const H = complete(S, N, D.rng(1000 * nr + t));
      const memo = {}; const out = d.K.map(([decl, tr, need]) => { const k = decl + tr; if (!(k in memo)) { const sv = D.Solver(tr); memo[k] = sv.value(H.map(h => h.slice()), decl === 'S' ? 3 : 1, [], need); } const v = memo[k]; return (tr === 4 ? 'BA' : SY[tr]) + decl + ' ' + v + (v >= need ? ' tak' : ' nie'); });
      console.log(' proba', t, '|', out.join(' | '));
      console.log('   W', show(H[3]), '  E', show(H[1]));
    }
  }
}
module.exports = { parse, show, hcp, complete };
