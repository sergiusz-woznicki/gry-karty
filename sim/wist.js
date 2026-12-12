// Wist pod zasłoną (gry/odrzucone/brydz-wist-pod-zaslona.txt): twoja reka S, licytacja E-W; dla kazdego wistu srednia lew obrony
// na rozkladach zgodnych z licytacja (E rozgrywa, W dziadek, N partner; w otwarte karty od pierwszej lewy po wiscie).
// node wist.js nr [ile rozkladow] [seed]
const D = require('./dd4.js'); const { pc } = D; const Z = require('./zaslona.js'); const { parse, show, hcp } = Z;
const L = (h, s) => pc(h[s]); const bal = h => [0, 1, 2, 3].every(s => L(h, s) >= 2) && [0, 1, 2, 3].filter(s => L(h, s) === 2).length <= 1 && [0, 1, 2, 3].every(s => L(h, s) <= 5);
const noFive = h => [0, 1, 2, 3].every(s => L(h, s) <= 4);
const passN = h => hcp(h) <= 11 && [0, 1, 2, 3].every(s => L(h, s) <= 5);
const RK = { A: 12, K: 11, D: 10, W: 9 }; const card = c => { const su = '♣♦♥♠'.indexOf(c[0]); const t = c.slice(1); return { s: su, r: t in RK ? RK[t] : +t - 2 }; };
// tr: miano (0-3, 4 BA); E rozgrywa. ok(E, W, N): zgodnosc z licytacja. need: lewy rozgrywajacego
const PROB = [
  { lic: 'E 1BA, W 3BA', tr: 4, need: 9, S: 'K10753.84.D92.W63', wisty: ['♠5', '♥8', '♦2', '♣3'],
    ok: (E, W) => bal(E) && noFive(E) && hcp(E) >= 16 && hcp(E) <= 19 && hcp(W) >= 9 && hcp(W) <= 14 && [2, 3].every(s => L(W, s) <= 4) },
  { lic: 'E 1♠, W 2♠, E 4♠', tr: 3, need: 10, S: '73.KDW5.A842.962', wisty: ['♥K', '♦A', '♠7', '♣9'],
    ok: (E, W) => hcp(E) >= 16 && hcp(E) <= 19 && L(E, 3) >= 4 && [0, 1, 2].every(s => L(E, s) <= L(E, 3)) && hcp(W) >= 7 && hcp(W) <= 10 && L(W, 3) >= 4 },
  { lic: 'E 1♥, W 2♥, E 4♥', tr: 2, need: 10, S: 'W964.A52.86532.7', wisty: ['♣7', '♠4', '♦3', '♥A'],
    ok: (E, W) => hcp(E) >= 16 && hcp(E) <= 19 && L(E, 2) >= 4 && [0, 1, 3].every(s => L(E, s) <= L(E, 2)) && hcp(W) >= 7 && hcp(W) <= 10 && L(W, 2) >= 4 },
  { lic: 'E 1♦, W 1♠, E 2BA, W 3BA', tr: 4, need: 9, S: '85.DW1094.K73.862', wisty: ['♥D', '♥9', '♣8', '♦3'],
    ok: (E, W) => bal(E) && hcp(E) >= 16 && hcp(E) <= 19 && L(E, 1) >= 4 && L(E, 1) >= L(E, 0) && L(E, 3) <= 3 && L(E, 2) <= L(E, 1) && hcp(W) >= 7 && hcp(W) <= 12 && L(W, 3) >= 4 && L(W, 2) <= 3 },
  { lic: 'E 1♥, W 2♥, wszyscy pas', tr: 2, need: 8, S: 'AK74.83.D962.W85', wisty: ['♠A', '♦2', '♣5', '♥3'],
    ok: (E, W) => hcp(E) >= 12 && hcp(E) <= 15 && L(E, 2) >= 4 && [0, 1, 3].every(s => L(E, s) <= L(E, 2)) && hcp(W) >= 7 && hcp(W) <= 10 && L(W, 2) >= 4 },
];
function sample(S, ok, R) {
  const rest = []; for (let s = 0; s < 4; s++) for (let r = 0; r < 13; r++) if (!(S[s] >> r & 1)) rest.push([s, r]);
  for (;;) {
    for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; }
    const H = [[0, 0, 0, 0], [0, 0, 0, 0], S.slice(), [0, 0, 0, 0]];
    rest.forEach(([s, r], i) => { H[[0, 1, 3][Math.floor(i / 13)]][s] |= 1 << r; });
    if (ok(H[1], H[3], H[0]) && passN(H[0])) return H;
  }
}
if (require.main === module) {
  const nr = +process.argv[2] || 1, n = +process.argv[3] || 12, seed = +process.argv[4] || 5; const pr = PROB[nr - 1]; const R = D.rng(seed * 100 + nr);
  const S = parse(pr.S); const sum = pr.wisty.map(() => [0, 0]);
  console.log('WIST', nr, pr.lic, ' S', show(S));
  for (let i = 0; i < n; i++) {
    const H = sample(S, pr.ok, R); const row = [];
    pr.wisty.forEach((w, k) => { const c = card(w); const sv = D.Solver(pr.tr); const G = H.map(h => h.slice()); G[2][c.s] &= ~(1 << c.r);
      const v = sv.value(G, 2, [{ p: 2, s: c.s, r: c.r }]); sum[k][0] += v; sum[k][1] += v >= 14 - pr.need ? 1 : 0; row.push(v); });
    console.log(' rozklad', i + 1, 'lewy obrony', row.join(' '), '| N', show(H[0]), '| E', show(H[1]), '| W', show(H[3]));
  }
  pr.wisty.forEach((w, k) => console.log(' ' + w.padEnd(4), 'srednio lew obrony', (sum[k][0] / n).toFixed(2), ' kontrakt bez lewy', sum[k][1] + '/' + n));
}
module.exports = { PROB };
