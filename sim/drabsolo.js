// Drabina solo/koop przeciw automie: node drabsolo.js M solo|koop2|koop3 hum [aOv: nadrobki automy 2=caly 1=pol] [start automy w polowkach]
const E = require('./engine.js'), So = require('./solo.js'), G = require('./game.js');
const [, , M, mode, hum, aOv, st0] = process.argv; E.setSeed(3);
const CF = { solo: { nH: 1, seats: ['H', 'A'] }, koop2: { nH: 2, add: 1, seats: ['H', 'A', 'H', 'A'] }, koop3: { nH: 3, add: 1, low: 5, seats: ['H', 'A', 'H', 'A', 'H'] } }[mode];
let w = 0; const len = [];
for (let g = 0; g < +M; g++) {
  const R = [4, 5, 6], L = [{ 4: 0, 5: 0, 6: 0 }, { 4: 0, 5: 0, 6: 0 }]; for (let i = 0; i < +(st0 || 0); i++) L[1][4 + (i >> 1)]++;
  const left = p => R.reduce((a, r) => a + 2 - L[p][r], 0);
  const add = (p, r, q, sim) => { const o = r === null ? R.slice().sort((a, b) => L[p][b] - L[p][a] || b - a).filter(x => L[p][x] < 2) : [r]; let n = 0; const t = { ...L[p] }; for (const x of o) while (q > 0 && t[x] < 2) { t[x]++; q--; n++; } if (!sim) L[p] = t; return n; };
  const pay = d => (K, t, sim = true) => { const r = K > 6 ? null : K; if (t < K) return [0, add(1 - d, null, K - t, sim)]; if (t === K) return [add(d, r, 2, sim), 0]; return [add(d, r, d ? +(aOv || 2) : 1, sim), 0]; };
  let n = 0; while (left(0) && left(1) && n < 60) {
    n++; const cfg = { T: 8, Kmin: 4, w0: 4, nA: 16, P: { ...So.P, lead: 'L5', greedy: +(aOv || 2) === 2 ? 1 : 0 }, sc: (K, t) => pay(0)(K, t).map(x => x * 4), scA: (K, t) => pay(1)(K, t).map(x => x * 4), step: 'low', perTurn: 1, forceOpen: 1, can: 'sila0', ...CF };
    const r = G.playGame(cfg, hum); if (!r.pass) pay(r.decl)(r.K, r.tr, false);
  }
  len.push(n); if (!left(0)) w++;
}
console.log('drabina', mode, hum, 'nadrobki automy', aOv || 2, 'fory automy', st0 || 0, 'wygrane', (100 * w / +M).toFixed(0) + '%', 'rozdan', (len.reduce((a, b) => a + b, 0) / +M).toFixed(1));
