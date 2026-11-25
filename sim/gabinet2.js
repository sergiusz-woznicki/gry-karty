// Gabinet snow z planowaniem (Monte Carlo): ile daje oko (rozmowa otwarta = partner zna reke).
// node gabinet2.js N graczy MC eye(0 oko nic nie robi, 1 oko odkrywa rece na EL kolejek, domyslnie 1, 2 rece zawsze odkryte) swiece
const E = require('./engine.js'); const { IC } = require('./gabinet.js');
const RUN = 'RRWE', MAX = 7, SEATS = 4, NEED = [2, 3, 4];
const icons = c => c >= 90 ? RUN : IC[E.S(c)][E.R(c)];
const need = q => NEED[E.R(q.c) - 11], topm = q => q.m.length ? E.R(q.m[q.m.length - 1]) : 0;
const cl = s => ({ ...s, deck: s.deck.slice(), disc: s.disc.slice(), pile: s.pile.slice(), pats: s.pats.map(q => ({ c: q.c, m: q.m.slice(), sl: q.sl })), hands: s.hands.map(h => h.slice()) });
const pop = s => { if (!s.deck.length) { s.deck = E.shuffle(s.disc); s.disc = []; } return s.deck.length ? s.deck.pop() : -1; };
function keep(st, c) { if (c >= 90) return 1; const s = E.S(c), r = E.R(c); if (r === 14) return 3; let v = 0; for (const q of st.pats) if (E.S(q.c) === s && r > topm(q)) v = Math.max(v, 2 + q.m.length - (r - topm(q)) * .15); return v || (st.pile.some(x => E.S(x) === s) ? .8 : .1); }
function doIcons(st, p, c) { const h = st.hands[p], ic = icons(c), nP = st.hands.length; for (const k of ic) {
  if (k === 'P') { const x = pop(st); if (x >= 0) h.push(x); }
  else if (k === 'W') { if (st.disc.length) { const t = st.disc[st.disc.length - 1]; if (keep(st, t) > 1) h.push(st.disc.pop()); } }
  else if (k === 'X') { const q = st.hands[(p + 1) % nP]; if (nP > 1 && q.length && h.length) { const f = a => a.reduce((b, x, i) => keep(st, x) < keep(st, a[b]) ? i : b, 0); const i = f(h), j = f(q); if (keep(st, h[i]) < 1.5) { const t = h[i]; h[i] = q[j]; q[j] = t; } } }
  else if (k === 'R') st.runes++;
  else if (k === 'S') { let b = null; for (const q of st.pats) if (!q.sl && (!b || E.R(q.c) > E.R(b.c))) b = q; if (b) b.sl = 1; }
  else if (k === 'E') st.eye = (+process.env.EL || 1) * nP + 1;
  else if (k >= '3' && k <= '5') { const xs = []; for (let i = 0; i < +k; i++) { const x = pop(st); if (x >= 0) xs.push(x); } if (xs.length) { let b = 0; xs.forEach((x, i) => { if (keep(st, x) > keep(st, xs[b])) b = i; }); h.push(xs.splice(b, 1)[0]); st.disc.push(...xs); } } } }
function leave(st, p, q) { st.pats.splice(st.pats.indexOf(q), 1); st.disc.push(...q.m); st.done++; doIcons(st, p, q.c); }
function cand(st, p) { const A = []; const h = st.hands[p], awake = st.pats.filter(q => !q.sl).length;
  for (const c of h) { const s = E.S(c), r = E.R(c), k1 = keep(st, c); if (c < 90 && r < 14) st.pats.forEach((q, i) => { const okS = E.S(q.c) === s, okR = r > topm(q); if (!okS && !okR) return; const cost = okS && okR ? 0 : 2; if (cost > st.runes) return; const left = need(q) - q.m.length - 1; if (left > 0 && 10 - r < left) return; A.push([3 + (q.m.length + 1) / need(q) * 3 - (okR ? Math.max(0, r - topm(q) - 1) * (left > 0 ? .3 : 0) : 0) - cost * .8 + (left === 0 ? 3 : 0) + (E.R(q.c) === 11 ? .3 : 0), 'm', c, i, cost]); });
    if (c < 90 && r === 14) st.pats.forEach((q, i) => { if (E.S(q.c) === s && E.R(q.c) < 13) A.push([3 + (need(q) - q.m.length) * 1.5, 'a', c, i]); });
    let v = .5 - k1 * .5; for (const x of icons(c)) v += x === 'P' ? 1.1 : x === 'W' ? (st.disc.length ? Math.min(1.6, keep(st, st.disc[st.disc.length - 1]) * .5) : .2) : x === 'X' ? .4 : x === 'R' ? .9 : x === 'S' ? (awake >= SEATS && st.k === 1 ? 6 : awake >= SEATS ? 2.4 : 1) : x === 'E' ? .3 : 1.6; A.push([v, 'v', c]); }
  return A; }
function act(st, p, a) { const h = st.hands[p]; h.splice(h.indexOf(a[2]), 1); if (a[1] === 'm') { st.runes -= a[4]; const q = st.pats[a[3]]; q.m.push(a[2]); if (q.m.length >= need(q)) leave(st, p, q); } else if (a[1] === 'a') { st.disc.push(a[2]); leave(st, p, st.pats[a[3]]); } else { doIcons(st, p, a[2]); st.disc.push(a[2]); } st.k++; if (st.done === 12) st.end = 1; }
function endTurn(st, p) { const h = st.hands[p]; for (let i = 0; i < 2; i++) { const x = pop(st); if (x >= 0) h.push(x); } while (h.length > MAX) { let b = 0; for (let i = 1; i < h.length; i++) if (keep(st, h[i]) < keep(st, h[b])) b = i; st.disc.push(h.splice(b, 1)[0]); }
  const awake = st.pats.filter(q => !q.sl).length; const add = () => st.pats.push({ c: st.pile.shift(), m: [], sl: 0 });
  if (!st.pile.length || awake >= SEATS) { st.candles--; if (st.candles <= 0) { st.end = -1; return; } if (st.pile.length) { const q = st.pats.find(q => !q.sl); st.pats.splice(st.pats.indexOf(q), 1); st.pile.push(q.c); st.disc.push(...q.m); add(); } } else add();
  for (const q of st.pats) q.sl = 0; st.k = 0; if (st.eye) st.eye--; }
function fast(st, p) { let b = null; for (const a of cand(st, p)) if (!b || a[0] > b[0]) b = a; return b; }
function roll(st, p) { const n = st.hands.length; let g = 0; while (!st.end && g++ < 400) { if (st.k >= 2) { endTurn(st, p); p = (p + 1) % n; continue; } const a = fast(st, p); if (!a) { st.k = 2; continue; } act(st, p, a); } return st.end === 1 ? 1 + st.candles * .03 : st.done * .02; }
let EYES = 0;
function mc(st, p, N, open) { const A = cand(st, p).sort((x, y) => y[0] - x[0]).slice(0, 7); if (!A.length) return null; if (A.length === 1) return A[0]; const tot = A.map(() => 0); for (let m = 0; m < N; m++) { const B = cl(st); // nieznane: talia i (gdy zamkniete) rece partnerow
    if (open) E.shuffle(B.deck); else { const pool = B.deck.concat(...B.hands.filter((_, i) => i !== p)); E.shuffle(pool); B.hands = B.hands.map((h, i) => i === p ? h : pool.splice(0, h.length)); B.deck = pool; }
    A.forEach((a, i) => { const T = cl(B); act(T, p, a); tot[i] += roll(T, p); }); } let b = 0; for (let i = 1; i < A.length; i++) if (tot[i] > tot[b]) b = i; return A[b]; }
function game(nP, N, eye, candles) { let deck = []; for (let s = 0; s < 4; s++) { for (let r = 2; r <= 10; r++) deck.push(s * 16 + r); deck.push(s * 16 + 14); } deck.push(90, 91); E.shuffle(deck); const pile = []; for (const r of [11, 12, 13]) pile.push(...E.shuffle([0, 1, 2, 3].map(s => s * 16 + r)));
  const st = { deck, disc: [], pile, pats: [], hands: [], runes: 0, candles, done: 0, k: 0, eye: 0, end: 0 }; for (let i = 0; i < 3; i++) st.pats.push({ c: pile.shift(), m: [], sl: 0 }); for (let p = 0; p < nP; p++) st.hands.push(deck.splice(0, 5));
  let p = 0, g = 0; while (!st.end && g++ < 400) { if (st.k >= 2) { endTurn(st, p); p = (p + 1) % nP; continue; } const open = eye === 2 || (eye === 1 && st.eye > 0); if (open) EYES++; const a = N ? mc(st, p, N, open) : fast(st, p); if (!a) { st.k = 2; continue; } act(st, p, a); } return st; }
const a = process.argv; E.setSeed(+a[7] || 31); const G = +a[2], nP = +a[3], N = +a[4], eye = +a[5], ca = +a[6]; let w = 0, c = 0; for (let i = 0; i < G; i++) { const s = game(nP, N, eye, ca); if (s.end === 1) { w++; c += s.candles; } } console.log('gabinet MC', N, nP, 'os oko', eye, 'cierpliwosc', ca, 'wygrane', (100 * w / G).toFixed(1) + '%', 'zostalo', (c / Math.max(1, w)).toFixed(2), 'zagran z odkrytymi rekami na gre', (EYES / G).toFixed(1));
