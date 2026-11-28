// Buka (Muminki, talia fioletowa): Lonely Hearts we dwoje. node buka.js N typ(X|h) [opcje JSON]
// 2 graczy po 13 zakrytych; Buka: piramida 7,6,7,6 (26), wolne karty odkryte; w lewie: wychodzacy, partner, Buka 2 karty (reguly Lonely Hearts).
// wychodzi gracz, ktory wzial lewe; gdy wziela Buka - ten, kto nie wychodzil. kiery (plomyki) -1, dama pik (lampa) -13, czysta lewa gracza +val.
// moce (pw): J odkryj zakryta karte Buki; Q po lewie wymiana 1 karty z partnerem; K Buka dokłada w tej lewie 1 karte; A zagrywajacy wychodzi nastepny.
// jk: kazdy gracz ma jokera: raz po wzietej lewie oddaj ja Buce.
const E = require('./engine.js'); const { S, R } = E; const QS = 3 * 16 + 12;
const a = process.argv, N = +a[2] || 200, TYPE = a[3] || 'X', O = { val: 3, pw: 1, jk: 1, M: 16, ...(a[4] ? JSON.parse(a[4]) : {}) };
E.setSeed(+O.seed || 13);
const W = [7, 6, 7, 6], OFF = [0, 7, 13, 20], NP = 26, COV = [];
for (let r = 0; r < 4; r++) for (let i = 0; i < W[r]; i++) { const c = []; if (r < 3) { const n = W[r + 1]; (W[r] === 7 ? [i - 1, i] : [i, i + 1]).forEach(j => { if (j >= 0 && j < n) c.push(OFF[r + 1] + j); }); } COV.push(c); }
const free = (b, i) => b[i] >= 0 && COV[i].every(j => b[j] < 0);
const cl = s => ({ ...s, b: s.b.slice(), kn: s.kn.slice(), h: s.h.map(x => x.slice()), jk: s.jk.slice(), tr: s.tr.slice() });
function bukaPlay(s, k) { const led = S(s.tr[0].c);
  for (let q = 0; q < k; q++) { const F = []; for (let i = 0; i < NP; i++) if (free(s.b, i)) F.push(i); if (!F.length) return;
    let pick; const best = Math.max(...s.tr.filter(t => S(t.c) === led).map(t => R(t.c))); const f = F.filter(i => S(s.b[i]) === led);
    if (f.length) { const hi = f.reduce((x, y) => R(s.b[x]) > R(s.b[y]) ? x : y); pick = R(s.b[hi]) > best ? hi : f.reduce((x, y) => R(s.b[x]) < R(s.b[y]) ? x : y); }
    else { const qq = F.find(i => s.b[i] === QS), hh = F.filter(i => S(s.b[i]) === 2); if (qq !== undefined) pick = qq; else if (hh.length) pick = hh.reduce((x, y) => R(s.b[x]) > R(s.b[y]) ? x : y); else { const m = Math.min(...F.map(i => R(s.b[i]))); pick = F.filter(i => R(s.b[i]) === m).sort((x, y) => y - x)[0]; } }
    const c = s.b[pick]; s.b[pick] = -1; s.tr.push({ p: 2, c }); if (S(c) === 2) s.broken = 1; } }
function legal(s, p) { const h = s.h[p]; if (s.tr.length) { const f = h.filter(c => S(c) === S(s.tr[0].c)); return f.length ? f : h; } if (s.broken) return h; const L = h.filter(c => S(c) !== 2 && c !== QS); return L.length ? L : h; }
// zagranie karty przez gracza p; po drugiej karcie graczy Buka i rozliczenie
function play(s, p, c) { s.h[p].splice(s.h[p].indexOf(c), 1); s.tr.push({ p, c }); if (S(c) === 2) s.broken = 1;
  if (O.pw && R(c) === 11) { const hid = []; for (let i = 0; i < NP; i++) if (s.b[i] >= 0 && !free(s.b, i) && !s.kn[i]) hid.push(i); if (hid.length) s.kn[hid[hid.length - 1]] = 1; }
  if (s.tr.length < 2) { s.turn = 1 - p; return; }
  const kk = O.pw && s.tr.some(t => R(t.c) === 13) ? 1 : 2; bukaPlay(s, kk);
  const led = S(s.tr[0].c); let w = s.tr[0]; for (const t of s.tr) if (S(t.c) === led && R(t.c) > R(w.c)) w = t;
  const he = s.tr.filter(t => S(t.c) === 2).length, q = s.tr.some(t => t.c === QS); const leader = s.tr[0].p;
  if (w.p < 2) { const pen = he + (q ? 13 : 0); if (O.jk && s.jk[w.p] && pen >= s.jth) { s.jk[w.p] = 0; } else s.pts += pen ? -pen : O.val; }
  const ace = O.pw && s.tr.find(t => t.p < 2 && R(t.c) === 14); const qn = O.pw && s.tr.some(t => t.p < 2 && R(t.c) === 12);
  s.tr = []; s.t++;
  s.turn = ace ? ace.p : w.p < 2 ? w.p : 1 - leader;
  if (qn && s.h[0].length) { const g0 = give(s, 0), g1 = give(s, 1); s.h[0].splice(s.h[0].indexOf(g0), 1); s.h[1].splice(s.h[1].indexOf(g1), 1); s.h[0].push(g1); s.h[1].push(g0); } }
const bad = c => c === QS ? 50 : S(c) === 3 && R(c) > 12 ? 20 : S(c) === 2 ? R(c) : R(c);
function give(s, p) { return s.h[p].reduce((x, y) => bad(x) >= bad(y) ? x : y); }
// prosta polityka: nie bierz lewy z karami, inaczej wez wysoka / wyjdz niska
function heur(s, p) { const L = legal(s, p); if (L.length === 1) return L[0];
  if (!s.tr.length) return L.reduce((x, y) => (S(x) === 2) - (S(y) === 2) || R(x) - R(y) < 0 ? x : y);
  const led = S(s.tr[0].c), mx = R(s.tr[0].c); const f = L.filter(c => S(c) === led);
  if (f.length) { const under = f.filter(c => R(c) < mx); return under.length ? under.reduce((x, y) => R(x) > R(y) ? x : y) : f.reduce((x, y) => R(x) < R(y) ? x : y); }
  return L.reduce((x, y) => bad(x) >= bad(y) ? x : y); }
function det(s, p) { const x = cl(s); const pool = [], slots = []; for (let i = 0; i < NP; i++) if (s.b[i] >= 0 && !free(s.b, i) && !s.kn[i]) { pool.push(s.b[i]); slots.push(['b', i]); }
  s.h[1 - p].forEach((c, k) => { pool.push(c); slots.push(['h', k]); }); E.shuffle(pool); slots.forEach(([t, i], k) => { if (t === 'b') x.b[i] = pool[k]; else x.h[1 - p][i] = pool[k]; }); return x; }
function finish(x) { while (x.h[0].length || x.h[1].length) { const p = x.turn; play(x, p, heur(x, p)); } return x.pts; }
function choose(s, p) { const L = legal(s, p); if (L.length === 1 || TYPE !== 'X') return TYPE === 'X' ? L[0] : heur(s, p); const sc = L.map(() => 0);
  for (let m = 0; m < O.M; m++) { const d = det(s, p); L.forEach((c, j) => { const x = cl(d); play(x, p, c); sc[j] += finish(x); }); } return L[sc.indexOf(Math.max(...sc))]; }
const res = []; for (let g = 0; g < N; g++) { const d = E.shuffle(E.deck(2)); const s = { h: [d.slice(0, 13), d.slice(13, 26)], b: d.slice(26), kn: Array(NP).fill(0), tr: [], turn: 0, pts: 0, t: 0, broken: 0, jk: [1, 1], jth: O.jth || 4 };
  while (s.h[0].length || s.h[1].length) { const p = s.turn; play(s, p, choose(s, p)); } res.push(s.pts); }
res.sort((x, y) => y - x); const pc = t => (100 * res.filter(x => x >= t).length / N).toFixed(0) + '%'; const avg = res.reduce((x, y) => x + y, 0) / N;
console.log('buka', TYPE, JSON.stringify(O), 'sr', avg.toFixed(1), 'mediana', res[N >> 1], [0, 3, 5, 8, 10, 12, 15].map(t => t + '+ ' + pc(t)).join(' '));
