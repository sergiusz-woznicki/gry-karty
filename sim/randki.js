// Randki w Dolinie (Muminki, fiolet): koop lewowa, K i Q jednego koloru maja sie spotkac w jednej lewie
// node randki.js N low(7 albo 2) rece(np. H H O O: H zakryta, O odkryta) [X|h] [bilecik 0/1] [opcje JSON]
const E = require('./engine.js'); const { S, R } = E;
const DEF = { mi: 1, ace: 1, hat: 0, N: 30, trump: 4, list: 1 };
function evalTrick(tr, o) { // serca w lewie
  let v = 0; for (let s = 0; s < 4; s++) { let k = 0, q = 0, j = 0, a = 0; for (const t of tr) if (S(t.c) === s) { const r = R(t.c); if (r === 13) k = 1; if (r === 12) q = 1; if (r === 11) j = 1; if (r === 14) a = 1; } if (k && q) v += (j && o.mi) ? 0 : 1 + (a && o.ace ? 1 : 0); } return v;
}
const legal = (h, tr) => E.legal(h, tr.length ? S(tr[0].c) : -1);
function beat(tr) { let w = tr[0]; for (const t of tr) if (t !== w && E.beats(t.c, w.c, 4)) w = t; return w; }
function pol(st, p) { // szybka polityka
  const L = legal(st.h[p], st.tr); if (L.length === 1) return L[0];
  let best = L[0], bv = -99;
  for (const c of L) { const s = S(c), r = R(c); let v = E.rnd() * .8;
    const has = x => st.tr.some(t => t.c === s * 16 + x), gone = x => st.seen.has(s * 16 + x) && !has(x);
    if (r === 13) { if (has(12)) v += has(11) ? 1 : 6; else if (gone(12)) v += 1; else v -= st.tr.length === 0 ? 1 : 2.5; }
    else if (r === 12) { if (has(13)) v += has(11) ? 1 : 6; else if (gone(13)) v += 1; else v -= st.tr.length === 0 ? 1 : 2.5; }
    else if (r === 11) { if (has(12) && has(13)) v -= 6; else if (has(12) || has(13)) v -= 2; else v += gone(12) || gone(13) ? .5 : 1.2; }
    else if (r === 14) { if (has(12) && has(13)) v += 2; else v -= .5; }
    if (!st.tr.length) { const len = st.h[p].filter(x => S(x) === s).length; v += len * .1; }
    if (v > bv) { bv = v; best = c; } }
  return best;
}
function step(st, p, c, o) { st.h[p].splice(st.h[p].indexOf(c), 1); st.seen.add(c); st.tr.push({ seat: p, c }); if (st.tr.length === st.n) { st.hearts += evalTrick(st.tr, o); st.turn = beat(st.tr).seat; st.tr = []; } else st.turn = (p + 1) % st.n; }
const clone = st => ({ ...st, h: st.h.map(x => x.slice()), tr: st.tr.slice(), seen: new Set(st.seen) });
function det(st, me, open, vo) {
  const c = clone(st); const pool = []; for (let i = 0; i < st.n; i++) if (i !== me && !open[i]) pool.push(...st.h[i]);
  for (let t = 0; t < 20; t++) { E.shuffle(pool); let q = 0, ok = true; const left = pool.slice();
    for (let i = 0; i < st.n && ok; i++) { if (i === me || open[i]) continue; const nh = []; const kn = st.known[i] || []; for (const x of kn) if (st.h[i].includes(x)) { nh.push(x); const k = left.indexOf(x); if (k >= 0) left.splice(k, 1); } c.h[i] = nh; }
    for (let i = 0; i < st.n && ok; i++) { if (i === me || open[i]) continue; const len = st.h[i].length; while (c.h[i].length < len) { const k = left.findIndex(x => !vo[i][S(x)]); if (k < 0) { ok = false; break; } c.h[i].push(left[k]); left.splice(k, 1); } }
    if (ok) return c; }
  return clone(st);
}
const J = { hat: 0, bob: 0 };
function deal(low, mode, type, bil, o, last) {
  const n = mode.length, d = E.shuffle(E.deck(low)), per = d.length / n | 0; const open = mode.map(x => x === 'O');
  const st = { n, h: [], tr: [], seen: new Set(), hearts: 0, turn: 0, known: [] }; for (let i = 0; i < n; i++) st.h.push(d.slice(i * per, (i + 1) * per));
  // bilecik: kazda reka (odkryta tez) podaje w lewo jedna karte: gdy ma K i Q razem, oddaje jedno z nich; inaczej blotke
  if (bil) { const g = st.h.map(h => { for (let s = 0; s < 4; s++) if (h.includes(s * 16 + 13) && h.includes(s * 16 + 12)) return s * 16 + 12; const lo = h.filter(c => R(c) < 11); return (lo.length ? lo : h).reduce((a, b) => R(a) < R(b) ? a : b); }); st.h.forEach((h, i) => h.splice(h.indexOf(g[i]), 1)); g.forEach((c, i) => { const to = (i + 1) % n; st.h[to].push(c); st.known[to] = [c]; }); }
  const pair = h => { for (let s = 0; s < 4; s++) if (h.includes(s * 16 + 13) && h.includes(s * 16 + 12)) return s; return -1; };
  const lowc = h => { const lo = h.filter(c => R(c) < 11); return (lo.length ? lo : h).reduce((a, b) => R(a) < R(b) ? a : b); };
  // Bobek: prowadzacy odkryta reke zamienia karte swojej z karta z niej
  if (J.bob > 0) for (let i = 0; i < n && J.bob > 0; i++) if (open[i]) { const j = (i + n / 2) % n; if (open[j] && o.solo !== 1) continue; const a = pair(st.h[i]), b = pair(st.h[j]); let x = -1, y = -1; if (a >= 0) { x = a * 16 + 12; y = lowc(st.h[j]); } else if (b >= 0) { y = b * 16 + 12; x = lowc(st.h[i]); } if (a >= 0 && b >= 0) { x = a * 16 + 12; y = b * 16 + 12; } if (x >= 0) { J.bob--; st.h[i].splice(st.h[i].indexOf(x), 1, y); st.h[j].splice(st.h[j].indexOf(y), 1, x); } }
  // Hatifnatowie: wszyscy w lewo, gdy ktos (wlasna reka glosujacego lub odkryta) ma pare
  if (J.hat > 0 && (st.h.filter(h => pair(h) >= 0).length >= 2 || (last && st.h.some(h => pair(h) >= 0)))) { J.hat--; const g = st.h.map(h => { const s = pair(h); return s >= 0 ? s * 16 + 12 : lowc(h); }); st.h.forEach((h, i) => h.splice(h.indexOf(g[i]), 1)); g.forEach((c, i) => { const to = (i + 1) % n; st.h[to].push(c); st.known[to] = [c]; }); }
  // liscik: kazdy zakryty odslania jedna figure (K lub Q)
  if (o.list) st.h.forEach((h, i) => { if (open[i]) return; const f = h.filter(c => R(c) === 13 || R(c) === 12); if (f.length) st.known[i] = (st.known[i] || []).concat(f[0]); });
  const vo = st.h.map(() => [0, 0, 0, 0]);
  while (st.h.some(x => x.length)) {
    const p = st.turn, L = legal(st.h[p], st.tr); let c;
    const me = open[p] ? (p + n / 2) % n : p; // odkryta prowadzi siedzacy naprzeciw
    if (type === 'h') c = pol(st, p); else if (L.length === 1) c = L[0]; else {
      const tot = L.map(() => 0); for (let k = 0; k < o.N; k++) { const x = det(st, me | 0, open, vo); L.forEach((cc, i) => { const y = clone(x); if (!y.h[p].includes(cc)) return; step(y, p, cc, o); while (y.h.some(z => z.length)) step(y, y.turn, pol(y, y.turn), o); tot[i] += y.hearts; }); }
      let b = 0; for (let i = 1; i < L.length; i++) if (tot[i] > tot[b]) b = i; c = L[b];
    }
    if (st.tr.length && S(c) !== S(st.tr[0].c)) vo[p][S(st.tr[0].c)] = 1; step(st, p, c, o);
  }
  return st.hearts;
}
if (require.main === module) {
  const a = process.argv; E.setSeed(5); const N = +a[2], low = +a[3], mode = a[4].split(''), type = a[5] || 'X', bil = +(a[6] || 0), o = { ...DEF, ...(a[7] ? JSON.parse(a[7]) : {}) };
  const hist = {}; let t = 0; const xs = []; for (let i = 0; i < (o.kamp ? 0 : N); i++) { const v = deal(low, mode, type, bil, o); xs.push(v); hist[v] = (hist[v] || 0) + 1; t += v; }
  let ge, sumd = [];
  if (o.kamp) { const M = N >> 2, K = []; for (let g = 0; g < M; g++) { J.hat = o.hat; J.bob = o.bob || 0; let t4 = 0; for (let r = 0; r < 4; r++) t4 += deal(low, mode, type, bil, o, r >= 2); K.push(t4); } ge = k => (100 * K.filter(x => x >= k).length / M).toFixed(0); t = K.reduce((a, b) => a + b, 0) / M / 4 * N; }
  else { const four = []; for (let i = 0; i < 4000; i++) { let s = 0; for (let k = 0; k < 4; k++) s += xs[E.rnd() * N | 0]; four.push(s); } ge = k => (four.filter(x => x >= k).length / 40).toFixed(0); }
  console.log('randki od', low, mode.join(''), type, 'bilecik', bil, JSON.stringify(o), 'sr.', (t / N).toFixed(2), JSON.stringify(hist), 'suma 4 rozdan >=', [8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28].map(k => k + ':' + ge(k)).join(' '));
}
