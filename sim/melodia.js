// Melodia Wloczykija (Muminki, obie talie): koop taktyczny. node melodia.js N graczy [opcje]
// plansza W x L, karty zakryte = pola; zagrozenia: 0 gaszcz (♣), 1 iskra (♦), 2 smutek (♥), 3 chlod (♠)
// opcje: goal top (dojsc na koniec) / back (wrocic) / clear (przegonic wszystkie), items (ile znalezisk), lo-hi liczby, fr (ile znalezisk lezy), figs (figur na reke), buka 1, flow ile nowych zagrozen co runde, strict 1 (kto padl, przegrana), suits, plan 0 losowo
const E = require('./engine.js'), S = E.S, R = E.R;
const FAV = [3, 2, 1, 0], IDX = r => [4, 6, 8, 10].includes(r) ? 0 : [2, 7].includes(r) ? 1 : [3, 9].includes(r) ? 2 : 3; // 0 Mi ♠, 1 Muminek ♥, 2 Panna Migotka ♦, 3 Tatus ♣
function hand0(c, figs) { const h = []; for (let r = 2; r <= 10; r++) h.push(FAV[(c + IDX(r)) % 4] * 16 + r); for (let i = 0; i < figs; i++) h.push(FAV[(c + i) % 4] * 16 + 15); return h; } // 15 = figura
const DEF = { W: 3, L: 4, lo: 2, hi: 7, fr: 2, figs: 1, goal: 'top', items: 0, pow: 1, chars: null, maxR: 22, plan: 1, buka: 0, width: 120, droga: 2, lift: 1, strict: 1, flow: 1 };
function setup(nP, o) {
  const pool = []; for (const s of o.suits || [0, 1, 2, 3]) for (let r = o.lo; r <= o.hi; r++) pool.push(s * 16 + r); E.shuffle(pool);
  const N = o.W * o.L, c = pool.slice(0, N - o.W - o.fr).map(x => ({ t: x })); for (let i = 0; i < o.fr; i++) c.push({ item: 1 }); E.shuffle(c);
  const cell = Array(N).fill(null); for (let i = 0; i < c.length; i++) cell[o.W + i] = c[i]; // rzad 0 = start (pusty)
  const st = { o, W: o.W, L: o.L, hid: cell, thr: [], P: [], items: 0, round: 0, kills: 0, pool: pool.slice(N - o.W - o.fr), buka: o.buka ? o.W * (o.L - 1) + 1 : -1 };
  const ch = o.chars || [1, 0, 2, 3].slice(0, nP); for (let p = 0; p < nP; p++) st.P.push({ c: ch[p], pos: p % o.W, hand: hand0(ch[p], o.figs), disc: [], lost: 0, out: 0 });
  for (const p of st.P) reveal(st, p.pos, p); return st;
}
const X = (st, i) => i % st.W, Y = (st, i) => Math.floor(i / st.W), dist = (st, a, b) => Math.abs(X(st, a) - X(st, b)) + Math.abs(Y(st, a) - Y(st, b));
const inLine = (st, a, b) => X(st, a) === X(st, b) || Y(st, a) === Y(st, b);
const nb = (st, i) => { const r = [], x = X(st, i), y = Y(st, i); if (x) r.push(i - 1); if (x < st.W - 1) r.push(i + 1); if (y) r.push(i - st.W); if (y < st.L - 1) r.push(i + st.W); return r; };
function reveal(st, i, p) { let L = [i, ...nb(st, i)]; if (p && p.c === 2 && st.o.pow) for (let j = 0; j < st.W * st.L; j++) if (dist(st, i, j) === 2 && inLine(st, i, j)) L.push(j); for (const j of L) { const h = st.hid[j]; if (h && !h.seen && !h.u) { if (h.t !== undefined) { st.hid[j] = null; st.thr.push({ s: S(h.t), n: R(h.t), pos: j, hit: 0 }); } else st.hid[j] = { item: 1, seen: 1 }; } } }
const blocked = (st, p, i) => st.thr.some(t => t.s === 0 && t.pos === i) && !(st.o.pow && p.c === 0);
function moves(st, p, k, from) { const s0 = from === undefined ? p.pos : from, D = { [s0]: 0 }; let fr = [s0]; for (let d = 1; d <= k; d++) { const nx = []; for (const i of fr) for (const j of nb(st, i)) if (D[j] === undefined && !blocked(st, p, j)) { D[j] = d; nx.push(j); } fr = nx; } return Object.keys(D).map(Number); }
const loseWorst = L => { let b = 0; for (let i = 1; i < L.length; i++) if (R(L[i]) < R(L[b])) b = i; return L.splice(b, 1)[0]; };
function loseCard(p) { const L = p.disc.length ? p.disc : p.hand; if (!L.length) { p.out = 1; return; } loseWorst(L); p.lost++; }
function hit(p, n, st) { if (st && st.o.pow) { const m = st.P.find(q => q.c === 1 && q !== p && !q.out && dist(st, q.pos, p.pos) <= 1); // Muminek moze wziac cios za sasiada
    const okP = p.hand.length >= 2 && p.hand.some(c => R(c) >= n && R(c) < 15); if (m && !okP && m.hand.length >= 2 && m.hand.some(c => R(c) >= n && R(c) < 15)) p = m; }
  const ok = p.hand.filter(c => R(c) >= n && R(c) < 15).sort((a, b) => R(a) - R(b)); if (ok.length && p.hand.length >= 2) { p.hand.splice(p.hand.indexOf(ok[0]), 1); p.disc.push(ok[0]); } else loseCard(p); }
function threatAct(st, t) {
  const Pl = st.P.filter(p => !p.out); if (!Pl.length || t.s === 0) return;
  let q = Pl[0]; for (const p of Pl) if (dist(st, p.pos, t.pos) < dist(st, q.pos, t.pos)) q = p;
  if (t.s === 1) { for (const p of Pl) if (dist(st, p.pos, t.pos) <= 2 && inLine(st, p.pos, t.pos)) hit(p, t.n, st); return; }
  if (dist(st, q.pos, t.pos) > 1) { let b = t.pos, bd = dist(st, q.pos, t.pos); for (const j of nb(st, t.pos)) if (dist(st, q.pos, j) < bd) { bd = dist(st, q.pos, j); b = j; } t.pos = b; }
  if (dist(st, q.pos, t.pos) <= 1) { if (t.s === 3) hit(q, t.n, st); else if (q.hand.length) q.disc.push(loseWorst(q.hand)); }
}
function bukaAct(st) { if (st.buka < 0) return; const Pl = st.P.filter(p => !p.out); let q = Pl[0]; if (!q) return; for (const p of Pl) if (dist(st, p.pos, st.buka) < dist(st, q.pos, st.buka)) q = p; if (dist(st, q.pos, st.buka)) { let b = st.buka, bd = 99; for (const j of nb(st, st.buka)) if (dist(st, q.pos, j) < bd) { bd = dist(st, q.pos, j); b = j; } st.buka = b; } for (const p of Pl) if (p.pos === st.buka) loseCard(p); }
function strike(st, t, n) { if (n >= t.n || t.hit) { st.thr.splice(st.thr.indexOf(t), 1); st.kills++; } else t.hit = 1; }
function pick(ts, n) { let b = null, bv = -1; for (const t of ts) { const kill = t.hit || n >= t.n; const v = (kill ? 10 : 3) + t.n + (t.s === 0 ? -4 : t.s === 2 ? -2 : 0); if (v > bv) { bv = v; b = t; } } return b; }
function take(st, p) { const h = st.hid[p.pos]; if (h && h.item) { st.hid[p.pos] = null; st.items++; } }
const o2 = st => st.o.droga || 2;
function act(st, p, a) {
  if (p.out || a.rest || a.idle) return;
  if (a.mv !== undefined && a.mv !== p.pos && moves(st, p, 1).includes(a.mv)) { p.pos = a.mv; reveal(st, p.pos, p); }
  if (st.o.lift) { const h = st.hid[p.pos]; if (h && h.item) { take(st, p); return; } } else take(st, p);
  if (a.c === undefined) return;
  const s = S(a.c), n = R(a.c), fig = n === 15;
  if (s === 3) { const ts = st.thr.filter(t => dist(st, t.pos, p.pos) <= 1); if (fig) ts.forEach(t => strike(st, t, 10)); else { const t = pick(ts, n); if (t) strike(st, t, n); } }
  else if (s === 1) { const ts = st.thr.filter(t => dist(st, t.pos, p.pos) === 2 && inLine(st, t.pos, p.pos) || fig && dist(st, t.pos, p.pos) === 1); if (fig) ts.forEach(t => strike(st, t, 10)); else { const t = pick(ts, n); if (t) strike(st, t, n); } }
  else if (s === 2) { let best = null, bv = -1; for (const q of st.P) { if (q.out || dist(st, q.pos, p.pos) > 1) continue; const L = q.disc.filter(c => R(c) < (fig ? 15 : n)).sort((x, y) => R(y) - R(x)); if (L.length) { const v = R(L[0]) + (q.hand.length < 3 ? 3 : 0); if (v > bv) { bv = v; best = [q, L]; } } } if (best) for (const c of best[1].slice(0, fig ? 3 : 1)) { best[0].disc.splice(best[0].disc.indexOf(c), 1); best[0].hand.push(c); } }
  else if (a.tg !== undefined) { const k = fig ? o2(st) + 1 : o2(st); if (moves(st, p, k).includes(a.tg)) { p.pos = a.tg; reveal(st, p.pos, p); if (!st.o.lift) take(st, p); } }
}
function clone(st) { return { ...st, sim: 1, pool: [], hid: st.hid.map(h => h && !h.seen ? { u: 1 } : h), thr: st.thr.map(t => ({ ...t })), P: st.P.map(p => ({ ...p, hand: p.hand.slice(), disc: p.disc.slice() })) }; }
function won(st) { const Pl = st.P.filter(p => !p.out), o = st.o; if (!Pl.length || st.items < o.items) return false; if (o.goal === 'top') return Pl.every(p => Y(st, p.pos) === st.L - 1); if (o.goal === 'back') return Pl.every(p => Y(st, p.pos) === 0); if (o.goal === 'clear') return !st.thr.length && st.hid.every(h => !h || h.seen); return true; }
function round(st, plans) {
  st.round++; st.P.forEach((p, i) => { const a = plans[i]; if (p.out || a.idle) return; if (a.rest) { p.hand.push(...p.disc); p.disc = []; if (p.hand.length) { loseWorst(p.hand); p.lost++; } if (p.c === 3 && st.o.pow) for (const q of st.P) if (q !== p && !q.out && q.pos === p.pos && q.disc.length) { let b = 0; q.disc.forEach((c, k) => { if (R(c) > R(q.disc[b])) b = k; }); q.hand.push(q.disc.splice(b, 1)[0]); } return; } for (const c of [a.k, a.c]) { p.hand.splice(p.hand.indexOf(c), 1); if (R(c) === 15) p.lost++; else p.disc.push(c); } });
  for (let n = 1; n <= 10; n++) { st.P.forEach((p, i) => { const a = plans[i]; if (p.out || a.rest || a.idle) return; if ((R(a.k) === 15 ? 1 : R(a.k)) === n) act(st, p, a); }); if (won(st)) return; for (const t of st.thr.slice()) if (t.n === n && st.thr.includes(t)) threatAct(st, t); }
  if (st.o.flow && !st.sim) for (let k = 0; k < (st.o.flow < 1 ? +(st.round % 2 === 0) : st.o.flow); k++) { const c = st.pool.pop(); if (c !== undefined) st.thr.push({ s: S(c), n: R(c), pos: st.W * (st.L - 1) + k % st.W, hit: 0 }); }
  bukaAct(st); for (const p of st.P) if (!p.out && p.hand.length + p.disc.length < 2) p.out = 1;
}
function fld(st, src) { const D = Array(st.W * st.L).fill(99); const Q = []; for (const [i, w] of src) { D[i] = Math.min(D[i], w); Q.push(i); } while (Q.length) { const i = Q.shift(); for (const j of nb(st, i)) { const c = 1 + (st.thr.some(t => t.s === 0 && t.pos === i) ? 2 : 0); if (D[i] + c < D[j]) { D[j] = D[i] + c; Q.push(j); } } } return D; }
function evalS(st) {
  if (won(st)) return 1000 - st.round; let v = 0; const o = st.o;
  for (const p of st.P) { if (p.out) { v -= 60; continue; } v += (p.hand.length + p.disc.length) * 4 + p.hand.length * .4 + p.hand.filter(c => R(c) === 15).length * 5; }
  v += st.items * 120 + st.kills * (o.goal === 'clear' ? 9 : 2);
  const alive = st.P.filter(p => !p.out); if (!alive.length) return -1000; const seek = st.items < o.items || o.goal === 'clear'; const tgt = [];
  if (seek) { st.hid.forEach((h, i) => { if (h) tgt.push([i, h.seen ? 1.5 : 0]); }); if (o.goal === 'clear') for (const t of st.thr) tgt.push([t.pos, .5]); }
  const ends = []; if (!seek) for (let x = 0; x < st.W; x++) ends.push([o.goal === 'back' ? x : st.W * (st.L - 1) + x, 0]); const F = fld(st, seek ? tgt.map(([i, w]) => [i, 1.5 - w]) : ends);
  for (const p of alive) { if (seek) { const d = F[p.pos]; if (d < 90) v -= d * 5; } else v -= F[p.pos] * 7; }
  if (st.buka >= 0) for (const p of alive) if (dist(st, p.pos, st.buka) <= 1) v -= 3;
  for (const t of st.thr) { const d = Math.min(...alive.map(p => dist(st, p.pos, t.pos))); if (t.s === 3 || t.s === 1) v -= (d <= 2 ? t.n * .25 : 0); v += t.hit * .5; }
  return v;
}
function options(st, p) {
  const A = []; if (p.hand.length >= 2) { const mv1 = moves(st, p, 1); for (const k of p.hand) { if (R(k) === 15 && p.hand.length > 3) continue; for (const c of p.hand) { if (c === k) continue; for (const mv of mv1) { if (S(c) === 0) { for (const tg of moves(st, p, R(c) === 15 ? o2(st) + 1 : o2(st), mv)) A.push({ k, c, mv, tg }); } else A.push({ k, c, mv }); } } } }
  const m = st.o.width; if (A.length > m) { E.shuffle(A); A.length = m; }
  if (p.disc.length >= 2) A.push({ rest: 1 }); return A;
}
function play(nP, o) {
  const st = setup(nP, o); const idle = { idle: 1 };
  while (st.round < o.maxR) {
    if (st.P.every(p => p.out) || o.strict && st.P.some(p => p.out)) return { w: 0, r: st.round, st }; // przed wygraną: kto zasnął, nie stoi u celu (poprawka 2026-12-15)
    if (won(st) && !(o.strict && st.P.some(p => p.out))) return { w: 1, r: st.round, left: st.P.reduce((a, p) => a + p.hand.length + p.disc.length, 0) / nP, out: st.P.filter(p => p.out).length };
    const plans = st.P.map(p => idle);
    for (let pass = 0; pass < (nP > 1 ? o.pass || 2 : 1); pass++) for (let i = 0; i < nP; i++) { const p = st.P[i]; if (p.out) continue; const A = options(st, p); if (!A.length) { if (p.hand.length + p.disc.length < 2 || p.hand.length < 2) { if (p.disc.length) plans[i] = { rest: 1 }; else p.out = 1; } continue; }
      if (pass && !plans[i].idle) A.push(plans[i]); let b = A[0], bv = -1e9; for (const a of A) { let v; if (!o.plan) v = E.rnd(); else { const s2 = clone(st); round(s2, plans.map((q, j) => j === i ? a : q)); v = evalS(s2) + E.rnd() * .01; } if (v > bv) { bv = v; b = a; } } plans[i] = b; }
    if (o.dbg) (st.log = st.log || []).push(plans.map((a, i) => a.rest ? "R" : a.idle ? "-" : [R(a.k), "cdhs"[S(a.c)] + R(a.c), a.mv, a.tg].join(" "))); round(st, plans);
  }
  if (won(st) && !(o.strict && st.P.some(p => p.out))) return { w: 1, r: st.round, left: st.P.reduce((a, p) => a + p.hand.length + p.disc.length, 0) / nP, out: st.P.filter(p => p.out).length };
  return { w: 0, r: st.round, t: 1, st };
}
if (require.main === module) {
  const a = process.argv; E.setSeed(9); const N = +a[2] || 50, nP = +a[3] || 2, o = { ...DEF, ...(a[4] ? JSON.parse(a[4]) : {}) };
  const TT = []; let w = 0, r = 0, left = 0, rl = 0, to = 0, ou = 0; for (let i = 0; i < N; i++) { const x = play(nP, o); w += x.w; TT.push(x.w && !(o.full && x.out) ? x.r : 99); if (x.w) { r += x.r; left += x.left; ou += x.out; } else { rl += x.r; to += x.t || 0; } }
  TT.sort((p, q) => p - q); console.log('   rundy 10/25/50/75/90%:', [.1, .25, .5, .65, .75, .9].map(q => TT[Math.floor(q * N)]).join(' '));
  console.log(nP, 'os', a[4] || '', 'wygr', (100 * w / N).toFixed(0) + '%', 'rund', (r / (w || 1)).toFixed(1), 'kart zostalo', (left / (w || 1)).toFixed(1), 'zmeczonych', (ou / (w || 1)).toFixed(2), '| przegr po', (rl / (N - w || 1)).toFixed(1), 'za dlugo', to);
}
module.exports = { play, DEF };
