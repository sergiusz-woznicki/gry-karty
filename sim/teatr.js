// Teatr (Muminki, talia z roslinami): koop lewowa. 40 kart A-9 + J (atu). Rekwizyty = rosliny; kazdy ma trafic do wlasciwej osoby we wlasciwym akcie.
// node teatr.js N graczy(2-5) rekwizyty(np. 3) MC [opcje] ; 2 os: trzecia reka odkryta
const E = require('./engine.js'); const { S, R } = E;
// kolor 4 = atu (walety): 64+1..4 ; kolory 0 c 1 d 2 h 3 s
const PL = [2, 51, 20, 37, 54, 39, 24, 9];
const DECK = []; for (let s = 0; s < 4; s++) for (let r = 1; r <= 9; r++) DECK.push(s * 16 + r); for (let r = 1; r <= 4; r++) DECK.push(64 + r);
const ACTS = { 13: [4, 9, 13], 10: [3, 7, 10], 8: [3, 5, 8] };
const actOf = (T, k) => ACTS[T].findIndex(x => k < x);
const leg = (h, tr) => { if (!tr.length) return h; const f = h.filter(c => S(c) === S(tr[0].c)); return f.length ? f : h; };
function winner(tr) { let w = tr[0]; for (const t of tr) if (t !== w && E.beats(t.c, w.c, 4)) w = t; return w; }
// zadania: {c, who, act, st: 0 czeka 1 ok 2 zle}
function polC(st, p) { const L = leg(st.h[p], st.tr); if (L.length === 1) return L[0]; const a = actOf(st.T, st.k); let best = L[0], bv = -1e9;
  for (const c of L) { let v = E.rnd() * 1.5; const pr = st.z.find(x => x.c === c && !x.st); const w = st.tr.length ? winner(st.tr) : null; const wins = !w || E.beats(c, w.c, 4); const inTr = st.tr.map(t => st.z.find(x => x.c === t.c && !x.st)).filter(Boolean);
    if (pr) { if (pr.act !== a) v -= 6; else if (pr.who === p) v += wins && st.tr.length === st.n - 1 ? 8 : wins && R(c) >= 8 ? 2 : -1; else v += w && w.seat === pr.who ? 6 : -2; }
    for (const x of inTr) { if (x.who === p) v += wins ? (S(c) === 4 ? 5 : 4) : -1; else v += wins ? -4 : 1; }
    if (!st.tr.length && !pr) { // wyjscie pod partnera
      for (const x of st.z) if (!x.st && x.act === a && S(x.c) === S(c)) v += x.who === p ? (R(c) > R(x.c) ? 1.5 : 0) : (R(c) < 9 && st.h[p].includes(x.c) ? 0 : 1); if (S(c) === 4) v -= 1; }
    if (S(c) === 4 && !inTr.length) v -= 1.5;
    if (v > bv) { bv = v; best = c; } } return best; }
function step(st, p, c) { st.h[p].splice(st.h[p].indexOf(c), 1); st.tr.push({ seat: p, c }); if (st.tr.length === st.n) { const w = winner(st.tr), a = actOf(st.T, st.k); for (const t of st.tr) { const i = st.z.findIndex(x => x.c === t.c); if (i >= 0) { const x = st.z[i]; st.z[i] = { ...x, st: x.who === w.seat && x.act === a ? 1 : 2 }; } } st.turn = w.seat; st.tr = []; st.k++; } else st.turn = (p + 1) % st.n; }
const clone = st => ({ ...st, h: st.h.map(x => x.slice()), tr: st.tr.slice(), z: st.z.slice() });
const over = st => st.z.some(x => x.st === 2) || st.z.every(x => x.st === 1) || st.k >= st.T;
const good = st => st.z.every(x => x.st === 1);
function play(st, MC, open, vo, o) {
  while (!over(st)) { if (o.wl && st.tr.length === 0 && st.k === ACTS[st.T][0] && !st.talk) { st.talk = 1; if (o.wl === 1) open = open.map(() => true); else { const w = st.z.filter(x => !x.st); st.kn = st.h.map((h, i) => [...new Set([...(st.kn && st.kn[i] || []), ...h.filter(c => S(c) === 4 || w.some(x => x.c === c) || (R(c) === 9 && w.some(x => S(x.c) === S(c))))])]); } } const p = st.turn, L = leg(st.h[p], st.tr); let c = L[0]; const me = open[p] ? st.boss : p;
    if (L.length > 1) { const tot = L.map(() => 0); for (let m = 0; m < MC; m++) {
        const x = clone(st); const hid = []; for (let i = 0; i < st.n; i++) if (i !== me && !open[i]) hid.push(i); const pool = hid.flatMap(i => st.h[i]).concat(st.out); E.shuffle(pool);
        for (let t = 0; t < 12; t++) { let ok = true; const left = pool.slice(); for (const i of hid) { x.h[i] = (st.kn && st.kn[i] || []).filter(y => st.h[i].includes(y)); for (const y of x.h[i]) { const k = left.indexOf(y); if (k >= 0) left.splice(k, 1); } while (x.h[i].length < st.h[i].length) { const k = left.findIndex(y => !vo[i][S(y)]); if (k < 0) { ok = false; break; } x.h[i].push(left[k]); left.splice(k, 1); } if (!ok) break; } if (ok) break; E.shuffle(pool); if (t === 11) hid.forEach(i => x.h[i] = st.h[i].slice()); }
        L.forEach((cc, i) => { const y = clone(x); step(y, p, cc); let n = 0; while (!over(y) && n++ < 80) step(y, y.turn, polC(y, y.turn)); tot[i] += good(y) ? 1 : y.z.filter(q => q.st === 1).length * .05; }); }
      let b = 0; for (let i = 1; i < L.length; i++) if (tot[i] > tot[b]) b = i; c = L[b]; }
    if (st.tr.length && S(c) !== S(st.tr[0].c)) vo[p][S(st.tr[0].c)] = 1; step(st, p, c); }
  return good(st);
}
function game(nP, m, MC, o) {
  const n = nP === 2 ? 3 : nP, d = E.shuffle(DECK.slice()), per = 40 / n | 0, h = []; for (let i = 0; i < n; i++) h.push(d.splice(0, per));
  const cap = Math.max(0, h.findIndex(x => x.includes(68))); const T = per; const open = h.map((_, i) => nP === 2 && i === (cap === 2 ? 2 : 2));
  // rekwizyty: losowe m, akty po kolei 1 2 3 1 2 3; wybor od kapitana: kto ma najwieksza szanse (proste: wysokie karty w kolorze + atu)
  const ps = E.shuffle(PL.filter(c => !d.includes(c))).slice(0, m); const z = []; const ac = m === 2 ? [1, 2] : m === 1 ? [1] : null;
  const todo = ps.map((c, i) => ({ c, act: ac ? ac[i] : i % 3, st: 0 })); let who = cap;
  const taken = h.map(() => 0);
  while (todo.length) { const p = who % n; who++; if (o.pass && todo.length < n && 0) continue; let b = 0, bv = -99; todo.forEach((x, i) => { const s = S(x.c); let v = h[p].filter(c => S(c) === s && R(c) > R(x.c)).length + (h[p].includes(x.c) ? (R(x.c) >= 8 ? 1 : -1.5) : .3) + h[p].filter(c => S(c) === 4).length * .3; if (v > bv) { bv = v; b = i; } }); if (taken[p] > Math.min(...taken)) continue; taken[p]++; z.push({ ...todo[b], who: p }); todo.splice(b, 1); }
  const st = { n, T, h, tr: [], z, k: 0, turn: cap, out: d, boss: 0 };
  // szept: kazda zakryta reka odslania jedna karte: cudzy rekwizyt, potem 9 w kolorze wlasnego rekwizytu, potem 9
  if (o.sz) { st.kn = h.map((x, i) => { if (open[i]) return []; const a = x.find(c => z.some(q => q.c === c)); if (a !== undefined) return [a]; const b = x.filter(c => S(c) < 4 && R(c) === 9); return b.length ? [b[0]] : []; }); }
  // Ryjek: zamiana wlascicieli albo aktow dwoch rekwizytow; szybka ocena z punktu widzenia dyrektora (nie zna rak)
  if (o.ry && z.length > 1) { const me = open[cap] ? 0 : cap; const ev = zz => { let ok = 0; const hid = h.map((_, i) => i).filter(i => i !== me && !open[i]); for (let m = 0; m < 60; m++) { const y = clone({ ...st, z: zz }); const pool = E.shuffle(hid.flatMap(i => st.h[i]).concat(d)); let q = 0; for (const i of hid) { y.h[i] = pool.slice(q, q + st.h[i].length); q += st.h[i].length; } let n2 = 0; while (!over(y) && n2++ < 80) step(y, y.turn, polC(y, y.turn)); ok += good(y) ? 1 : y.z.filter(q => q.st === 1).length * .05; } return ok; };
    let best = st.z, bv = ev(st.z) + 3; for (let i = 0; i < z.length; i++) for (let j = 0; j < i; j++) for (const f of ['who', 'act']) if (z[i][f] !== z[j][f]) { const zz = z.map(x => ({ ...x })); const t = zz[i][f]; zz[i][f] = zz[j][f]; zz[j][f] = t; const v = ev(zz); if (v > bv) { bv = v; best = zz; } } st.z = best.slice(); }
  return play(st, MC, open, h.map(() => [0, 0, 0, 0, 0]), o);
}
const a = process.argv; E.setSeed(21); const N = +a[2], nP = +a[3], m = +a[4], MC = +a[5] || 20; const OO = a[6] ? JSON.parse(a[6]) : {}; let w = 0; for (let i = 0; i < N; i++) if (game(nP, m, MC, OO)) w++;
console.log('teatr', nP, 'os, rekwizytow', m, 'MC', MC, JSON.stringify(OO), 'wygrane', (100 * w / N).toFixed(0) + '%');
