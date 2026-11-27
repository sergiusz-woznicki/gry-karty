// Lonely Hearts i Optrita: Lines (solo)
// node samotne.js hearts N X|h [wymiana 0/1] ; node samotne.js optrita N X|h [normal|hard]
const E = require('./engine.js'); const { S, R } = E; const QS = 3 * 16 + 12; // kolory 0=♣ 1=♦ 2=♥ 3=♠
const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
// ---- LONELY HEARTS: rzedy 7,6,7,6,7,6 ; pos -> pokrywajace go karty w nastepnym rzedzie
const W = [7, 6, 7, 6, 7, 6], OFF = [0, 7, 13, 20, 26, 33], COV = [];
for (let r = 0; r < 6; r++) for (let i = 0; i < W[r]; i++) { const c = []; if (r < 5) { const n = W[r + 1]; (W[r] === 7 ? [i - 1, i] : [i, i + 1]).forEach(j => { if (j >= 0 && j < n) c.push(OFF[r + 1] + j); }); } COV.push(c); }
const free = (a, i) => a[i] >= 0 && COV[i].every(j => a[j] < 0);
function bot(st) { // 3 karty na lewe
  const led = S(st.trick[0]);
  for (let k = 0; k < 3; k++) {
    const F = []; for (let i = 0; i < 39; i++) if (free(st.a, i)) F.push(i); if (!F.length) return;
    let pick; const best = Math.max(...st.trick.filter(c => S(c) === led).map(R)); const f = F.filter(i => S(st.a[i]) === led);
    if (f.length) { const hi = f.reduce((x, y) => R(st.a[x]) > R(st.a[y]) ? x : y); pick = R(st.a[hi]) > best ? hi : f.reduce((x, y) => R(st.a[x]) < R(st.a[y]) ? x : y); }
    else { const q = F.find(i => st.a[i] === QS), h = F.filter(i => S(st.a[i]) === 2); if (q !== undefined) pick = q; else if (h.length) pick = h.reduce((x, y) => R(st.a[x]) > R(st.a[y]) ? x : y); else { const m = Math.min(...F.map(i => R(st.a[i]))); const un = i => { const s = new Set(); const go = j => { for (let k2 = 0; k2 < 39; k2++) if (st.a[k2] >= 0 && COV[k2].includes(j) && !s.has(k2)) { s.add(k2); go(k2); } }; go(i); return s.size; }; pick = F.filter(i => R(st.a[i]) === m).sort((x, y) => un(y) - un(x) || y - x)[0]; } }
    const c = st.a[pick]; st.a[pick] = -1; st.trick.push(c); if (S(c) === 2) st.broken = true;
  }
}
function play1(st, c) { // gracz wychodzi c, bot dogrywa, rozliczenie
  st.h.splice(st.h.indexOf(c), 1); if (S(c) === 2) st.broken = true; st.trick = [c]; bot(st); const led = S(c); const mx = Math.max(...st.trick.filter(x => S(x) === led).map(R));
  if (R(c) === mx) { const he = st.trick.filter(x => S(x) === 2).length, q = st.trick.includes(QS); st.p += (he || q ? 0 : st.val) - he - (q ? 13 : 0); st.t++; st.he += he; st.q = st.q || q; }
}
const legalH = st => { if (st.broken) return st.h; const L = st.h.filter(c => S(c) !== 2 && c !== QS); return L.length ? L : st.h; };
const cl = st => ({ ...st, a: st.a.slice(), h: st.h.slice() });
function polH(st) { // zachlannie: policz odkryte; najlepsza karta wg podgladu z odkrytych
  const L = legalH(st); return L[(E.rnd() * L.length) | 0];
}
function greedyH(st, seen) { // jednoruchowo na swoim obrazie (nieznane karty pomija): wybiera najlepszy natychmiastowy wynik
  let b = null, bv = -1e9; for (const c of legalH(st)) { const x = cl(st); play1(x, c); const v = x.p - st.p - (x.t === st.t ? 0 : 0) + (x.t === st.t ? -R(c) * .05 : 0); if (v > bv) { bv = v; b = c; } } return b;
}
function det(st) { // losuje zakryte z tego, czego gracz nie widzial
  const x = cl(st), hid = []; for (let i = 0; i < 39; i++) if (st.a[i] >= 0 && !free(st.a, i)) hid.push(i); const pool = hid.map(i => st.a[i]); E.shuffle(pool); hid.forEach((i, k) => x.a[i] = pool[k]); return x; // (2 odlozone z wymiany pomijam)
}
function hearts(N, type, sw, val) {
  const res = []; for (let g = 0; g < N; g++) {
    if (process.env.SAME) E.setSeed(1000 + g); // to samo rozdanie dla roznych graczy (tryb kompetytywny)
    const d = E.shuffle(E.deck(2)); let h = d.slice(0, 13), rest = d.slice(13);
    if (sw) { const bad = c => c === QS ? 50 : S(c) === 3 && R(c) > 12 ? 20 : S(c) === 2 ? R(c) : R(c) >= 5 && R(c) <= 10 ? 12 - Math.abs(R(c) - 8) : 0; const o = h.slice().sort((x, y) => bad(y) - bad(x)).slice(0, 2); const nw = rest.splice(0, 2); h = h.filter(c => !o.includes(c)).concat(nw); rest = E.shuffle(rest.concat(o)); } else E.shuffle(rest);
    const st = { a: rest.slice(0, 39), h, p: 0, t: 0, he: 0, q: false, broken: false, trick: [], val };
    while (st.h.length) {
      const L = legalH(st); let c = L[0]; if (L.length > 1) {
        const sc = L.map(() => 0), M = type === 'X' ? 40 : 8; for (let m = 0; m < M; m++) { const w = det(st); L.forEach((k, j) => { const x = cl(w); play1(x, k); if (type === 'X') while (x.h.length) play1(x, E.rnd() < .25 ? polH(x) : greedyH(x)); sc[j] += x.p - (type === 'X' ? 0 : st.p) - (type === 'X' || x.t > st.t ? 0 : R(k) * .05); }); }
        c = L[sc.indexOf(Math.max(...sc))];
      }
      play1(st, c);
    }
    res.push(st.he === 13 && st.q ? st.t * 4 + 13 : st.p);
  }
  if (process.env.SAME) require('fs').writeFileSync('same-hearts-' + type + '.json', JSON.stringify(res));
  res.sort((a, b) => b - a); const pc = t => (100 * res.filter(x => x >= t).length / N).toFixed(0) + '%';
  let w3 = {}; for (const T of [0, 10, 15, 20, 25, 30, 40, 50]) { let k = 0; for (let i = 0; i < 3000; i++) { let s = 0; for (let j = 0; j < 3; j++) s += res[(E.rnd() * N) | 0]; if (s >= T) k++; } w3[T] = (k / 30).toFixed(0) + '%'; }
  console.log('lonely hearts', type, 'wymiana', sw, 'za czysta', val, 'sr', avg(res).toFixed(1), 'najl/mediana/najg', res[0], res[N >> 1], res[N - 1], [0, 4, 8, 10, 12, 16, 20, 24].map(t => t + '+:' + pc(t)).join(' '), '| seria 3:', JSON.stringify(w3));
}
// ---- OPTRITA: 48 kart bez 10; siatka 6x6, karta {c,up}
function lines() { const L = []; for (let i = 0; i < 6; i++) { const r = [], c = []; for (let j = 0; j < 6; j++) { r.push(i * 6 + j); c.push(j * 6 + i); } L.push(r, r.slice().reverse(), c, c.slice().reverse()); } return L; }
const LN = lines();
function chal(st, c, li) { // zwraca wygrana; zmienia siatke
  const l = LN[li]; for (const p of l) { const g = st.g[p]; g.up = true; if (S(g.c) === S(c)) { st.out.push(g.c, c); st.g[p] = null; return R(c) > R(g.c); } }
  const tr = l.filter(p => S(st.g[p].c) === st.tr); if (tr.length) { const p = tr.reduce((a, b) => R(st.g[a].c) < R(st.g[b].c) ? a : b); st.out.push(st.g[p].c, c); st.g[p] = null; return false; }
  const p = l.reduce((a, b) => (R(st.g[a].c) > R(st.g[b].c) ? a : b)); st.out.push(st.g[p].c, c); st.g[p] = null; return true;
}
const full = (st, li) => LN[li].every(p => st.g[p]);
const clO = st => ({ ...st, g: st.g.map(x => x && { ...x }), out: st.out.slice(), hand: st.hand.slice() });
function moves(st) { const m = []; for (let i = 0; i < 24; i++) if (full(st, i)) for (const c of st.hand) m.push([c, i]); return m; }
function detO(st) { const x = clO(st), hid = []; x.g.forEach(q => { if (q && !q.up) hid.push(q); }); const pool = hid.map(q => q.c).concat(st.deck); E.shuffle(pool); hid.forEach((q, i) => q.c = pool[i]); return x; }
function est(st, c, li, unk) { // szybka ocena szansy: idz po linii, zakryte z puli unk
  let pr = 1, win = 0; const l = LN[li], us = unk.filter(x => S(x) === S(c)), lo = us.filter(x => R(x) < R(c)).length, n = unk.length; let seenT = 0, hid = 0;
  for (const p of l) { const g = st.g[p]; if (g.up) { if (S(g.c) === S(c)) { return win + pr * (R(c) > R(g.c) ? 1 : 0); } if (S(g.c) === st.tr) seenT++; } else { const a = us.length / n; win += pr * a * (us.length ? lo / us.length : 0); pr *= 1 - a; hid++; } }
  const pt = S(c) === st.tr ? 0 : unk.filter(x => S(x) === st.tr).length / n; return win + pr * (S(c) !== st.tr && seenT ? 0 : Math.pow(1 - pt, hid));
}
function unkOf(st) { const u = st.deck.slice(); st.g.forEach(q => { if (q && !q.up) u.push(q.c); }); return u; }
function optrita(N, type, hard) {
  let wins = 0; const rounds = [], per = []; const TP = hard ? 31 : 21, TG = +process.argv[6] || (hard ? 11 : 21);
  const sc = [];
  for (let g = 0; g < N; g++) {
    if (process.env.SAME) E.setSeed(1000 + g);
    const d = E.shuffle(E.deck(2).filter(c => R(c) !== 10)); const st = { g: d.slice(0, 36).map((c, i) => ({ c, up: Math.floor(i / 6) + i % 6 === 5 })), deck: d.slice(36), out: [], hand: [], tr: 0 }; let me = 0, gr = 0, n = 0;
    while (true) {
      n++; const h = st.deck.splice(0, 7);
      // atu: kolor, ktorego w siatce odkrytych najmniej i ktorego ma na rece duzo; probuj kazda karte szybka ocena
      let b = 0, bv = -1e9; h.forEach((c, i) => { const cnt = st.g.filter(q => q.up && S(q.c) === S(c)).length, rest = h.filter((_, j) => j !== i), same = rest.filter(x => S(x) === S(c)).length; let v = same * 1 - cnt * .3 - R(c) * .08; if (type === 'X') { st.tr = S(c); st.hand = rest; const u = unkOf(st); v = rest.reduce((a, x) => a + Math.max(...LN.map((_, li) => est(st, x, li, u))), 0); } if (v > bv) { bv = v; b = i; } });
      const trc = h[b]; st.tr = S(trc); st.hand = h.filter((_, i) => i !== b); st.out = []; let won = 0;
      while (st.hand.length) {
        const M = moves(st); if (!M.length) { st.out.push(...st.hand); won += 0; gr += st.hand.length; st.hand = []; break; } const u = unkOf(st); let cand = M.map(m => [est(st, m[0], m[1], u), m]).sort((x, y) => y[0] - x[0]); let m;
        if (type === 'X') { cand = cand.slice(0, 10); const sc = cand.map(() => 0); for (let k = 0; k < 14; k++) { const w = detO(st); cand.forEach(([, mv], j) => { const x = clO(w); let s = chal(x, mv[0], mv[1]) ? 1 : 0; x.hand.splice(x.hand.indexOf(mv[0]), 1); while (x.hand.length) { const M2 = moves(x); if (!M2.length) break; const u2 = unkOf(x); let bm = null, be = -1; for (const q of M2) { const e = est(x, q[0], q[1], u2) + R(q[0]) * -.001; if (e > be) { be = e; bm = q; } } if (chal(x, bm[0], bm[1])) s++; x.hand.splice(x.hand.indexOf(bm[0]), 1); } sc[j] += s; }); } m = cand[sc.indexOf(Math.max(...sc))][1]; } else m = cand[0][1];
        if (chal(st, m[0], m[1])) won++; else gr++; st.hand.splice(st.hand.indexOf(m[0]), 1);
      }
      me += won; per.push(won); if (gr >= TG) break; if (me >= TP) { wins++; break; }
      // sprzatanie
      const rm = new Set(); for (let i = 0; i < 24; i += 2) if (LN[i].every(p => !st.g[p] || st.g[p].up)) LN[i].forEach(p => { if (st.g[p]) rm.add(p); });
      const pool = st.deck.concat(trc, st.out, [...rm].map(p => st.g[p].c)); rm.forEach(p => st.g[p] = null); E.shuffle(pool); for (let p = 0; p < 36; p++) if (!st.g[p]) st.g[p] = { c: pool.pop(), up: false }; st.deck = pool;
    }
    rounds.push(n); sc.push(me >= TP ? 100 - n : me - gr / 100);
  }
  if (process.env.SAME) require('fs').writeFileSync('same-optrita-' + type + '.json', JSON.stringify(sc));
  console.log('optrita', hard ? 'trudny' : 'normalny', type, 'wygrane', (100 * wins / N).toFixed(0) + '%', 'rund', avg(rounds).toFixed(1), 'wzietych z 6:', avg(per).toFixed(2));
}
const a = process.argv; E.setSeed(11);
if (a[2] === 'hearts') hearts(+a[3], a[4], +a[5], +a[6] || 4);
if (a[2] === 'optrita') optrita(+a[3], a[4], a[5] === 'hard');
