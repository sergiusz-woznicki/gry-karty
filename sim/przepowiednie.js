// Przepowiednie (All In: Predictions): Ninety-Nine koop. node przepowiednie.js N tryb(koop3|koop2) typ(X|h) [opcje JSON]
// talia 6-A x 4 klany (36). kazdy 12, odklada 3 = zapowiedz (klany: skarabeusz 0, zegar 1, maska 2, drzewo 3). koop2: trzecia reka to automa (3, kolumny).
// monety (tok): 'any' -> lewa wzieta przez gracza z moneta na dowolnej karcie daje zeton; 'win' -> tylko na karcie biorcej. 2 zetony: pudlo o 1 liczy sie jak trafienie.
// atu: pierwsze BA, potem wg liczby trafien w poprzednim (0 skarabeusz, 1 zegar, 2 maska, 3 drzewo); serie po 9 rozdan, zetony przechodza.
const E = require('./engine.js'), So = require('./solo.js'); const { IC } = require('./gabinet.js'); const { S, R } = E;
const a = process.argv, N = +a[2] || 200, MODE = a[3] || 'koop3', TYPE = a[4] || 'X', O = { tok: 'win', cost: 2, MC: 14, show: 1, ...(a[5] ? JSON.parse(a[5]) : {}) };
E.setSeed(+O.seed || 7);
const BV = [1, 2, 0, 3], BYH = [2, 0, 1, 3]; // kolor silnika -> wartosc zapowiedzi; liczba trafien -> klan atu
const hasR = c => (IC[S(c)][R(c)] || '').includes('R');
function base(o) { return { n: 3, dead: [], tricks: [0, 0, 0], trick: [], done: 0, voids: [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], K: 99, declTeam: 0, sharedCols: [], P: { ...So.P, lead: 'L5', greedy: 0, feed: 1 }, ...o }; }
function autoBidF(st, seat) { const s2 = { ...st, K: st.bids[seat], declTeam: st.team[seat] }; return So.autoF(s2, seat); }
function step(st, s, c) { const last = st.trick.length === st.n - 1; const tr = last ? st.trick.concat([{ seat: s, c }]) : null; E.applyCard(st, s, c);
  if (last && st.tokOn) { let w = tr[0]; for (const t of tr) if (t !== w && E.beats(t.c, w.c, st.trump)) w = t; if (!st.own[w.seat] && (O.tok === 'win' ? hasR(w.c) : tr.some(t => hasR(t.c)))) st.tok++; } }
function rollAll(st) { while (st.done < st.T) { const s = st.turn; step(st, s, st.own[s] ? autoBidF(st, s) : E.heur(st, s)); } }
function det(st, seat) { const c = E.cloneSt({ ...st, sharedCols: [] }); c.cols = st.cols.map(x => x && x.map(y => y.slice())); c.tok = st.tok; c.tokOn = st.tokOn; const pool = st.dead.slice();
  for (let i = 0; i < 3; i++) { if (i === seat) continue; if (st.own[i]) for (const col of st.cols[i]) for (let k = 1; k < col.length; k++) pool.push(col[k]); else pool.push(...st.hands[i]); }
  E.shuffle(pool); let p = 0;
  for (let i = 0; i < 3; i++) { if (i === seat) continue; if (st.own[i]) { for (const col of c.cols[i]) for (let k = 1; k < col.length; k++) col[k] = pool[p++]; } else c.hands[i] = st.hands[i].map(() => pool[p++]); }
  return c; }
function score(z) { let h = 0, t = z.tok; const miss = []; for (let q = 0; q < 3; q++) { if (z.own[q]) continue; const d = Math.abs(z.tricks[q] - z.bids[q]); if (!d) h++; else if (d === 1) miss.push(q); } for (const q of miss) if (t >= O.cost) { t -= O.cost; h++; } return [h, t]; }
function mc(st, seat) { const L = E.legal(st.hands[seat], st.trick.length ? S(st.trick[0].c) : -1); if (L.length === 1) return L[0]; const tot = L.map(() => 0);
  for (let n = 0; n < O.MC; n++) { const d = det(st, seat); L.forEach((c, i) => { const x = E.cloneSt({ ...d, sharedCols: [] }); x.cols = d.cols.map(q => q && q.map(y => y.slice())); x.tok = d.tok; x.tokOn = d.tokOn; step(x, seat, c); rollAll(x); const [h, t] = score(x); tot[i] += h + t * .15; }); }
  let b = 0; tot.forEach((t, i) => { if (t > tot[b]) b = i; }); return L[b]; }
function nnBid(hand, trump) { const v = c => { const r = R(c); return S(c) === trump ? (r >= 12 ? .95 : r >= 9 ? .6 : .4) : r === 14 ? .8 : r === 13 ? .5 : r === 12 ? .25 : r === 11 ? .1 : 0; };
  let best = null, bs = -1e9; const n = hand.length;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) { const b = BV[S(hand[i])] + BV[S(hand[j])] + BV[S(hand[k])]; let e = 0, sure = 0; hand.forEach((c, q) => { if (q !== i && q !== j && q !== k) { e += v(c); sure += Math.abs(v(c) - .5); } }); const s = -Math.abs(e - b) * 2 + sure; if (s > bs) { bs = s; best = [i, j, k, b]; } }
  return { bid: best[3], keep: hand.filter((_, q) => q !== best[0] && q !== best[1] && q !== best[2]), out: best.slice(0, 3).map(q => hand[q]) }; }
const col = (h, n) => { const c = []; for (let i = 0; i < n; i++) c.push([]); h.forEach((x, i) => c[i % n].push(x)); return c.filter(x => x.length); };
function deal(g, trump, tok) { const d = E.shuffle(E.deck(6)); const H = [d.slice(0, 12), d.slice(12, 24), d.slice(24)]; const own = MODE === 'koop2' ? [0, 0, 1] : [0, 0, 0];
  const bids = [], hands = [], cols = []; const dead = [];
  for (let p = 0; p < 3; p++) { if (own[p]) { dead.push(...H[p].slice(9)); bids.push(3); cols.push(col(H[p].slice(0, 9), 3)); hands.push(null); } else { const b = nnBid(H[p], trump); bids.push(b.bid); hands.push(b.keep); cols.push(null); dead.push(...b.out); } }
  const st = base({ own, team: [0, 1, 2], hands, cols, trump, bids, T: 9, turn: g % 3, dead, tok, tokOn: O.tok !== 'none' });
  while (st.done < 9) { const s = st.turn; step(st, s, st.own[s] ? autoBidF(st, s) : TYPE === 'X' ? mc(st, s) : E.heur(st, s)); }
  const raw = [0, 1, 2].filter(q => st.tricks[q] === bids[q]).length; const [h, t] = score(st); return { h, t, raw }; }
const res = []; let fix = 0;
for (let s = 0; s < N; s++) { let trump = 4, tok = 0, H = 0; for (let g = 0; g < 9; g++) { const r = deal(g, trump, tok); H += r.h; fix += r.h - (r.raw - (MODE === 'koop2' ? 0 : 0)); tok = r.t; trump = BYH[Math.min(3, r.raw)]; } res.push(H); }
res.sort((x, y) => x - y); const pc = k => (100 * res.filter(x => x >= k).length / N).toFixed(0) + '%';
const ks = MODE === 'koop2' ? [7, 9, 11, 13] : [10, 12, 14, 16, 18];
console.log('przepowiednie', MODE, TYPE, JSON.stringify(O), 'mediana', res[N >> 1], ks.map(k => k + '+ ' + pc(k)).join(' '));
