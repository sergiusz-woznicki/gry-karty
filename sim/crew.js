// The Crew z zadaniami za punkty (tt-crew.txt): wycena zadan i test misji
// node crew.js wycena GRACZY N PROBEK [zadanie,zadanie]   skutecznosc pojedynczych zadan
// node crew.js fit GRACZY N PROBEK ILE_ZADAN   waga zadan w losowych misjach (P = exp(-suma wag))
// node crew.js misja GRACZY N PROBEK CEL[,CEL] [min]      losowe misje o danej sumie (POINTS nizej); min = najmniej punktow na zadanie
// node crew.js drony 1 N PROBEK CEL[,CEL] [zetony]   solo z trzema dronami; node crew.js dwie 1 N PROBEK CEL   solo z dwiema rekami z kolumn
// GRACZY 2 = dwoje i trzecia reka z kolumn (7 zakrytych, 7 odkrytych), punkty jak dla trojga
// Bez meldunkow i bez wymiany kart, gracz to proste Monte Carlo: ludzie powinni grac lepiej.
const E = require('./engine.js');
const rnd = E.rnd, shuf = E.shuffle;
// karta: kolor*16+ranga; kolory 0-3, rakiety 4 (1-4). Kolory ♣0 ♦1 ♥2 ♠3
const S = c => c >> 4, R = c => c & 15;
const DECK = []; for (let s = 0; s < 4; s++) for (let r = 1; r <= 9; r++) DECK.push(s * 16 + r); for (let r = 1; r <= 4; r++) DECK.push(64 + r);
const J4 = 68;
const PAIR = [3, 2, 1, 0]; // ♣-♠, ♦-♥
// w(p) = liczba lew, st: cnt[p][kolor], wt[k] zwyciezca k-tej lewy, wc[k] karta wygrywajaca, tk[card] kto wzial, ld[p][kolor] wyjscia
function mk(name, rank, suit, f, o) { return { name, rank, suit, f, ...(o || {}) }; }
const T = {}; const add = t => T[t.name] = t; const SN = ['c', 'd', 'h', 's'];
for (let s = 0; s < 4; s++) {
  for (const r of [1, 5, 9]) add(mk('A23456789'[r - 1] + SN[s], r, s, (z, p) => z.tk[s * 16 + r] === p));
  add(mk('2' + SN[s], 2, s, (z, p) => z.cnt[p][s] === 2));
  add(mk('4' + SN[s], 4, s, (z, p) => { for (let k = 0; k < z.K; k++) if (z.wt[k] === p && S(z.wc[k]) === s && R(z.wc[k]) <= 4) return true; return false; }));
  add(mk('6' + SN[s], 6, s, (z, p) => z.cnt[p][s] >= 6));
  add(mk('7' + SN[s], 7, s, (z, p) => { for (let k = 0; k < z.K; k++) if (z.wt[k] === p && z.wc[k] === s * 16 + 7) return true; return false; }));
  add(mk('8' + SN[s], 8, s, (z, p) => z.cnt[p][s] === 0 && z.cnt[p][PAIR[s]] === 0));
  add(mk('10' + SN[s], 10, s, (z, p) => z.cnt[p][s] === 0));
  add(mk('Q' + SN[s], 12, s, (z, p) => z.cnt[p][s] > 0 && z.cnt[p][s] === z.cnt[p][(s + 1) % 4]));
  add(mk('J' + SN[s], 11, s, (z, p) => z.cnt[p][4] === s));
}
add(mk('3c', 3, 0, (z, p) => z.wt[0] === p));
add(mk('3d', 3, 1, (z, p) => z.wt[z.K - 1] === p));
add(mk('3h', 3, 2, (z, p) => z.wt[0] === p && z.wt[1] === p));
add(mk('3s', 3, 3, (z, p) => z.wt[z.K - 1] === p && z.wt[z.K - 2] === p));
add(mk('Kc', 13, 0, (z, p) => z.w[p] === 1));
add(mk('Kd', 13, 1, (z, p) => z.w[p] === 2));
add(mk('Kh', 13, 2, (z, p) => { for (let q = 0; q < z.n; q++) if (q !== p && z.w[q] <= z.w[p]) return false; return true; }));
add(mk('Ks', 13, 3, (z, p) => { for (let q = 0; q < z.n; q++) if (q !== p && z.w[q] >= z.w[p]) return false; return true; }));
add(mk('X', 0, 0, (z, p) => z.w[p] === z.w[(p + 1) % z.n])); // joker: tyle lew co sasiad
// punkty dla [3,4,5] graczy, z trybu fit: 1 pkt = ok. 0,2
const POINTS = { A: [1, 1, 1], 5: [1, 1, 1], 9: [1, 1, 1], 10: [1, 1, 1], 2: [2, 3, 4], 4: [2, 4, 6], 6: [1, 3, 4], 7: [1, 2, 4], 8: [3, 1, 1], Q: [2, 3, 4], X: [3, 3, 3],
  '3c': [1, 1, 1], '3d': [1, 2, 2], '3h': [1, 3, 4], '3s': [1, 2, 4], Jc: [1, 1, 1], Jd: [2, 1, 1], Jh: [2, 3, 3], Js: [2, 3, 3], Kc: [4, 1, 1], Kd: [2, 1, 2], Kh: [2, 1, 2], Ks: [1, 2, 4] };

function legal(st, p) {
  let h = st.col && p === st.dum ? st.col.filter(x => x.length).map(x => x[x.length - 1]) : st.h[p];
  if (!st.tr.length) return h; const l = S(st.tr[0].c); const f = h.filter(c => S(c) === l); return f.length ? f : h;
}
function clone(st, h, col) {
  return { n: st.n, K: st.K, h, col, dum: st.dum, tr: st.tr.slice(), turn: st.turn, done: st.done, tk: Int8Array.from(st.tk), wt: st.wt.slice(), wc: st.wc.slice(), w: st.w.slice(), cnt: st.cnt.map(a => a.slice()), ld: st.ld.map(a => a.slice()) };
}
function play(st, c) {
  const p = st.turn;
  if (st.col && p === st.dum) { for (const x of st.col) if (x.length && x[x.length - 1] === c) { x.pop(); break; } } // odslaniane od razu: w srodku lewy kolumna i tak nie zagra drugi raz
  else { const h = st.h[p]; const i = h.indexOf(c); h[i] = h[h.length - 1]; h.pop(); }
  if (!st.tr.length) st.ld[p][S(c)]++;
  st.tr.push({ p, c });
  if (st.tr.length === st.n) {
    let b = st.tr[0]; for (const x of st.tr) if (S(x.c) === S(b.c) ? R(x.c) > R(b.c) : S(x.c) === 4) b = x;
    for (const x of st.tr) { st.tk[x.c] = b.p; st.cnt[b.p][S(x.c)]++; }
    st.wt.push(b.p); st.wc.push(b.c); st.w[b.p]++; st.turn = b.p; st.tr = []; st.done++;
  } else st.turn = (p + 1) % st.n;
}
function playout(z) { while (z.done < z.K) { const L = legal(z, z.turn); play(z, L[(rnd() * L.length) | 0]); } return z; }
// losowe rece zgodne z widokiem gracza v
function sample(st, v) {
  const n = st.n; const pool = []; const need = []; const cards = [];
  for (let q = 0; q < n; q++) if (q !== v && !(st.col && q === st.dum)) { for (const c of st.h[q]) pool.push(c); need.push(q); }
  let hid = []; if (st.col) st.col.forEach((x, i) => { if (x.length === 2) { pool.push(x[0]); hid.push(i); } });
  for (let t = 0; t < 30; t++) {
    shuf(pool); let k = 0, ok = true; const h = [];
    for (let q = 0; q < n; q++) { if (q === v) { h[q] = st.h[q].slice(); continue; } if (st.col && q === st.dum) { h[q] = []; continue; } h[q] = pool.slice(k, k + st.h[q].length); k += st.h[q].length; }
    // naprawa renonsow zamianami
    if (t < 29) for (let it = 0; it < 60; it++) {
      let bad = null; for (const q of need) { const c = h[q].find(c => st.void[q][S(c)] || (c === J4 && q !== st.cap && !st.col && st.h[st.cap].includes(J4)) ); if (c !== undefined) { bad = [q, c]; break; } }
      if (!bad) break; const [q, c] = bad;
      const others = need.filter(x => x !== q && !st.void[x][S(c)]); if (!others.length) { break; }
      const o = others[(rnd() * others.length) | 0]; const j = (rnd() * h[o].length) | 0; if (!h[o].length) continue; const d = h[o][j]; h[o][j] = c; h[q][h[q].indexOf(c)] = d;
    }
    for (const q of need) for (const c of h[q]) if (st.void[q][S(c)]) ok = false;
    if (ok || t === 29) { let col = null; if (st.col) { col = st.col.map(x => x.slice()); for (const i of hid) col[i][0] = pool[k++]; } return clone(st, h, col); }
  }
}
function success(z, tasks) { for (const t of tasks) if (!t.t.f(z, t.p, t.a)) return false; return true; }
function pick(st, tasks, M) {
  const p = st.turn, v = st.col && p === st.dum ? st.cap : p; const L = legal(st, p); if (L.length === 1) return L[0];
  const sc = new Float64Array(L.length);
  for (let m = 0; m < M; m++) { const z0 = sample(st, v); for (let i = 0; i < L.length; i++) { const z = clone(z0, z0.h.map(a => a.slice()), z0.col ? z0.col.map(a => a.slice()) : null); play(z, L[i]); playout(z); let g = 0; for (const t of tasks) if (t.t.f(z, t.p, t.a)) g++; sc[i] += g === tasks.length ? 1 : 0.02 * g / tasks.length; } }
  let b = 0; for (let i = 1; i < L.length; i++) if (sc[i] > sc[b]) b = i; return L[b];
}
function deal(N) {
  const two = N === 2, n = two ? 3 : N; let d, col = null, h = [];
  if (two) { d = shuf(DECK.filter(c => c !== J4)); col = []; for (let i = 0; i < 7; i++) col.push([d.pop(), d.pop()]); d.push(J4); shuf(d); h = [d.slice(0, 13), d.slice(13, 26), []]; }
  else { d = shuf(DECK.slice()); for (let q = 0; q < n; q++) h.push([]); d.forEach((c, i) => h[i % n].push(c)); }
  const cap = h.findIndex(x => x.includes(J4));
  const K = n === 3 ? 13 : n === 4 ? 10 : 8;
  return { n, K, h, col, dum: two ? 2 : -1, cap, turn: cap, tr: [], done: 0, tk: new Int8Array(80).fill(-1), wt: [], wc: [], w: Array(n).fill(0), cnt: Array.from({ length: n }, () => [0, 0, 0, 0, 0]), ld: Array.from({ length: n }, () => [0, 0, 0, 0, 0]), void: Array.from({ length: n }, () => [0, 0, 0, 0, 0]) };
}
// szansa gracza p na zadania z listy, z jego widoku (losowe dogrywki)
function chances(st, p, list, M) {
  const v = st.col && p === st.dum ? st.cap : p; const ok = list.map(() => 0), bid = Array(15).fill(0);
  for (let m = 0; m < M; m++) { const z = playout(sample(st, v)); bid[z.w[p]]++; list.forEach((t, i) => { if (!t.bid && t.f(z, p, 0)) ok[i]++; }); }
  let a = 0; for (let k = 1; k < 15; k++) if (bid[k] > bid[a]) a = k;
  return { p: list.map((t, i) => t.bid ? bid[a] / M : ok[i] / M), a };
}
// progi: V[m] = wartosc, gdy zostalo jeszcze m graczy po mnie
const thr = {};
function thresholds(N, list, M) {
  for (const t of list) { const key = N + t.name; if (!thr[key]) thr[key] = { v: [] }; }
  const todo = list.filter(t => !thr[N + t.name].P); if (!todo.length) return;
  for (const t of todo) thr[N + t.name].P = [];
  for (let g = 0; g < 80; g++) { const st = deal(N); const r = chances(st, (rnd() * st.n) | 0, todo, M); todo.forEach((t, i) => thr[N + t.name].P.push(r.p[i])); }
  for (const t of todo) { const o = thr[N + t.name]; let v = o.P.reduce((a, b) => a + b, 0) / o.P.length; o.v = [v]; for (let m = 1; m < 5; m++) { v = o.P.reduce((a, b) => a + Math.max(b, v), 0) / o.P.length; o.v.push(v); } }
}
function assign(st, N, names, M) {
  let left = names.map(x => T[x]); const out = []; thresholds(N, left, M);
  const canPass = left.length < st.n; let seat = st.cap, k = 0;
  while (left.length) {
    const r = chances(st, seat, left, M);
    const after = st.n - 1 - (k % st.n);
    let bi = -1, bv = -1e9; left.forEach((t, i) => { const o = thr[N + t.name]; const adv = Math.log((r.p[i] + .02) / (o.v[0] + .02)); if (adv > bv) { bv = adv; bi = i; } });
    const o = thr[N + left[bi].name]; const must = left.length > after || !canPass;
    if (must || r.p[bi] >= o.v[Math.max(0, after - 1)]) { out.push({ t: left[bi], p: seat, a: r.a }); left.splice(bi, 1); }
    seat = (seat + 1) % st.n; k++;
  }
  return out;
}
function game(N, names, M) {
  const st = deal(N); const tasks = assign(st, N, names, 60);
  while (st.done < st.K) {
    const c = pick(st, tasks, M); const p = st.turn; if (st.tr.length && S(c) !== S(st.tr[0].c)) st.void[p][S(st.tr[0].c)] = 1; play(st, c);
  }
  return success(st, tasks);
}
// losowe zadania o danej sumie punktow
function draw(goal, n3, minp) {
  const pts = t => { const k = t.name === 'X' ? 'X' : ['J', 'K', '3'].includes(t.name.slice(0, -1)) ? t.name : t.name.slice(0, -1); return POINTS[k][n3]; };
  for (;;) { const d = shuf(Object.keys(T).concat(['X'])); let s = 0; const names = []; for (const x of d) { const v = pts(T[x]); if (v >= (minp || 0) && s + v <= goal && !(x === 'X' && names.includes('X'))) { s += v; names.push(x); if (s === goal) return names; } } }
}
// ---- solo: trzy drony (Solo Running), wszystko odkryte, zetony = inna karta drona
function legalF(h, tr) { if (!tr.length) return h; const l = S(tr[0].c), f = h.filter(c => S(c) === l); return f.length ? f : h; }
function droneOpts(st, p) { // karty domyslne (remis = wybor gracza)
  const L = legalF(st.h[p], st.tr); const kind = st.kind[p];
  if (kind === 'D') { for (const c of st.q) if (L.includes(c)) return [c]; }
  if (kind === 'H') { const v = c => S(c) === 4 ? 100 + R(c) : R(c); const m = Math.max(...L.map(v)); return L.filter(c => v(c) === m); }
  const v = c => S(c) === 4 ? 100 + R(c) : R(c); const m = Math.min(...L.map(v)); return L.filter(c => v(c) === m);
}
function cl2(st) { const z = clone(st, st.h.map(a => a.slice()), null); z.kind = st.kind; z.q = st.q; z.tok = st.tok; return z; }
function play2(z, c) { if (z.turn > 0 && !droneOpts(z, z.turn).includes(c)) z.tok--; play(z, c); }
function out2(z) {
  while (z.done < z.K) { const p = z.turn; let L = legalF(z.h[p], z.tr); if (p > 0) { const left = z.h[1].length + z.h[2].length + z.h[3].length; if (!(z.tok > 0 && rnd() < z.tok / left)) L = droneOpts(z, p); } play2(z, L[(rnd() * L.length) | 0]); }
  return z;
}
function drony(goal, M, tok) {
  const st = deal(4); st.kind = ['', 'D', 'H', 'L']; st.q = st.h[1].slice(); st.tok = tok;
  const names = draw(goal, 1); const k = names.length;
  // przydzial: wszystkie decyzje moje, ale legalny (kolejno od dowodcy, pas gdy zadan mniej niz graczy)
  let best = null, bv = -1;
  for (let a = 0; a < 25; a++) {
    const perm = shuf(names.slice()); let seat = []; if (k < 4) { seat = shuf([0, 1, 2, 3]).slice(0, k); } else for (let i = 0; i < k; i++) seat.push((st.cap + i) % 4);
    const tasks = perm.map((x, i) => ({ t: T[x], p: seat[i] })); let v = 0;
    for (let m = 0; m < M; m++) { const z = out2(cl2(st)); let g = 0; for (const t of tasks) if (t.t.f(z, t.p)) g++; v += g === k ? 5 : g / k; }
    if (v > bv) { bv = v; best = tasks; }
  }
  let solved = false;
  while (st.done < st.K) {
    const p = st.turn; const L = p === 0 || st.tok > 0 ? legalF(st.h[p], st.tr) : droneOpts(st, p); let bc = L[0], b = -1;
    if (L.length > 1) for (const c of L) { let v = 0; for (let m = 0; m < M; m++) { const z = cl2(st); play2(z, c); out2(z); let g = 0; for (const t of best) if (t.t.f(z, t.p)) g++; if (g === k) solved = true; v += g === k ? 3 : g / k * .3; } if (v > b) { b = v; bc = c; } }
    play2(st, bc);
  }
  return [success(st, best), solved];
}
// ---- solo: dwie rece z kolumn (12 + 6/6 + 6/6, 4 odlozone odkryte), bez zetonow
function dwie(goal, M) {
  const d = shuf(DECK.slice()); d.length = 36; const st = deal(3); st.K = 12; st.h = [d.slice(0, 12), [], []]; st.cs = [[], []]; st.cap = 0; st.turn = 0;
  for (let h = 0; h < 2; h++) for (let i = 0; i < 6; i++) st.cs[h].push([d[12 + h * 12 + 2 * i], d[13 + h * 12 + 2 * i]]);
  const leg = z => { const p = z.turn, h = p ? z.cs[p - 1].filter(x => x.length).map(x => x[x.length - 1]) : z.h[0]; return legalF(h, z.tr); };
  const cp = (z, cs) => { const y = clone(z, [z.h[0].slice(), [], []], null); y.cs = cs || z.cs.map(a => a.map(x => x.slice())); return y; };
  const go = (z, c) => { const p = z.turn; if (p) { for (const x of z.cs[p - 1]) if (x.length && x[x.length - 1] === c) { x.pop(); break; } z.h[p].push(c); } play(z, c); };
  const smp = z => { const hid = []; for (const a of z.cs) for (const x of a) if (x.length === 2) hid.push(x[0]); shuf(hid); let k = 0; return cp(z, z.cs.map(a => a.map(x => x.length === 2 ? [hid[k++], x[1]] : x.slice()))); };
  const out = z => { while (z.done < z.K) { const L = leg(z); go(z, L[(rnd() * L.length) | 0]); } return z; };
  // zadania na karty, ktore odlozono, wymieniamy
  let names; do names = draw(goal, 0); while (names.some(x => ['A', '5', '9', '7'].includes(x.slice(0, -1)) && !d.includes(T[x].suit * 16 + T[x].rank)));
  const k = names.length; let best = null, bv = -1;
  for (let a = 0; a < 40; a++) { // przydzial kolejno od gracza, jak w zwyklej grze
    const perm = shuf(names.slice()); const seat = k < 3 ? shuf([0, 1, 2]).slice(0, k) : perm.map((x, i) => i % 3); const tasks = perm.map((x, i) => ({ t: T[x], p: seat[i] })); let v = 0;
    for (let m = 0; m < M; m++) { const z = out(smp(st)); let g = 0; for (const t of tasks) if (t.t.f(z, t.p)) g++; v += g === k ? 5 : g / k; }
    if (v > bv) { bv = v; best = tasks; }
  }
  while (st.done < st.K) {
    const L = leg(st); let bc = L[0], b = -1;
    if (L.length > 1) { const sc = L.map(() => 0); for (let m = 0; m < M; m++) { const z0 = smp(st); L.forEach((c, i) => { const z = cp(z0); go(z, c); out(z); let g = 0; for (const t of best) if (t.t.f(z, t.p)) g++; sc[i] += g === k ? 1 : .02 * g / k; }); } sc.forEach((v, i) => { if (v > b) { b = v; bc = L[i]; } }); }
    go(st, bc);
  }
  return success(st, best);
}
const [, , mode, Ns, Gs, Ms, arg, minp] = process.argv; const N = +Ns, G = +Gs, M = +Ms;
if (mode === 'wycena') {
  const list = arg ? arg.split(',') : ['Ac', '2c', '3c', '3d', '3h', '3s', '4c', '5c', '6c', '7c', '8c', '9c', '10c', 'Jc', 'Jd', 'Jh', 'Js', 'Qc', 'Kc', 'Kd', 'Kh', 'Ks', 'X'];
  for (const t of list) { let w = 0; for (let g = 0; g < G; g++) if (game(N, [t], M)) w++; const q = (w + .5) / (G + 1); console.log(N + ' os', t.padEnd(3), (100 * w / G).toFixed(0) + '%', '-ln', (-Math.log(q)).toFixed(2)); }
} else if (mode === 'fit') {
  const key = t => t.name === 'X' ? 'X' : [3, 11, 13].includes(t.rank) ? t.name : t.name.slice(0, -1);
  const keys = [...new Set(Object.values(T).map(key))], rows = [];
  for (let g = 0; g < G; g++) { const names = shuf(Object.keys(T).concat(['X'])).slice(0, +arg); if (new Set(names).size < names.length) { g--; continue; } rows.push([names.map(x => keys.indexOf(key(T[x]))), game(N, names, M) ? 1 : 0]); }
  const w = keys.map(() => .2);
  for (let it = 0; it < 4000; it++) { const gr = keys.map(() => 0); for (const [x, y] of rows) { let s = .01; for (const i of x) s += w[i]; const q = Math.exp(-s); const d = y ? -1 : q / (1 - q); for (const i of x) gr[i] += d; } for (let i = 0; i < w.length; i++) w[i] = Math.max(0, w[i] + 3e-1 * gr[i] / rows.length); }
  console.log(N + ' os', 'wygrane', (100 * rows.reduce((a, r) => a + r[1], 0) / G).toFixed(0) + '%'); keys.forEach((k, i) => console.log(k, w[i].toFixed(2)));
} else if (mode === 'misja') {
  for (const goal of arg.split(',').map(Number)) { let w = 0, cnt = 0; for (let g = 0; g < G; g++) { const names = draw(goal, Math.max(0, N - 3), +minp); cnt += names.length; if (game(N, names, M)) w++; } console.log(N + ' os', 'cel', goal, (100 * w / G).toFixed(0) + '%', 'zadan', (cnt / G).toFixed(1)); }
} else if (mode === 'drony') {
  for (const goal of arg.split(',').map(Number)) { let w = 0, s = 0; for (let g = 0; g < G; g++) { const r = drony(goal, M, +(minp || 5)); if (r[0]) w++; if (r[0] || r[1]) s++; } console.log('drony', 'zetony', minp || 5, 'cel', goal, 'wygrane', (100 * w / G).toFixed(0) + '%', 'znalezione rozwiazanie', (100 * s / G).toFixed(0) + '%'); }
} else if (mode === 'dwie') {
  for (const goal of arg.split(',').map(Number)) { let w = 0; for (let g = 0; g < G; g++) if (dwie(goal, M)) w++; console.log('dwie rece, cel', goal, (100 * w / G).toFixed(0) + '%'); }
}
