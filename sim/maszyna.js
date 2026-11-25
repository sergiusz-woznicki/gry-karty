// Maszyna czasu (talia All In: Predictions, koop): siedem ukladow, kazdy zapowiedziany i trafiony raz
// node maszyna.js N graczy rozdan [opcje JSON]   tury jak w pudelku: zagraj karte (symbole), odrzuc do 5, karta na ekspozycje
const E = require('./engine.js'); const { IC } = require('./gabinet.js'); const S = c => c >> 4, R = c => c & 15;
const ROW = { 1: 4, 2: 4, 3: 5, 4: 6 };
const DEF = { info: -1, when: 'row', contain: 1, MC: 5, extra: 0, skip: 2 };
const cnt = h => { const a = new Uint8Array(16); for (const c of h) if (c < 90) a[R(c)]++; return a; };
// ile kart brakuje do ukladu T (reka dowolnej dlugosci, uklad ma sie zmiescic w 5)
function dist(h, T) {
  const a = cnt(h); let m = 0; for (let r = 2; r <= 14; r++) m = Math.max(m, a[r]);
  if (T === 1) return Math.max(0, 2 - m); if (T === 3) return Math.max(0, 3 - m); if (T === 7) return Math.max(0, 4 - m);
  if (T === 2 || T === 4) { let b = 9; const A = T === 4 ? 3 : 2; for (let r = 2; r <= 14; r++) for (let q = 2; q <= 14; q++) if (r !== q) b = Math.min(b, Math.max(0, A - a[r]) + Math.max(0, 2 - a[q])); return b; }
  if (T === 5) { const s = [0, 0, 0, 0]; for (const c of h) if (c < 90) s[S(c)]++; return Math.max(0, 5 - Math.max(...s)); }
  let b = 0; for (let lo = 1; lo <= 10; lo++) { let k = 0; for (let x = lo; x < lo + 5; x++) if (a[x === 1 ? 14 : x]) k++; b = Math.max(b, k); } return 5 - b; // T 6 strit
}
const BASE = { 1: 0, 2: .1, 3: .25, 4: .3, 5: .3, 6: .2, 7: .45 };
const val = (h, T) => dist(h, T) + (T === 7 || T === 3 ? 0 : 0);
function trim(h, T) { const out = []; while (h.length > 5) { let bi = 0, bv = 1e9; for (let i = 0; i < h.length; i++) { const x = h.filter((_, j) => j !== i); const v = soft(x, T) + (h[i] >= 90 ? -.5 : 0); if (v < bv) { bv = v; bi = i; } } out.push(h.splice(bi, 1)[0]); } return out; }
function soft(h, T) { // odleglosc + drobne: szanse na poprawe
  let d = dist(h, T); const a = cnt(h); if (T === 2 || T === 4) { let p = 0; for (let r = 2; r <= 14; r++) if (a[r] >= 2) p++; d -= .1 * p; } if (T === 3 || T === 7) { let p = 0; for (let r = 2; r <= 14; r++) if (a[r] >= 2) p += a[r] - 1; d -= .08 * p; } if (T === 6) { let k = 0; for (const c of h) if (c < 90 && R(c) > 4 && R(c) < 12) k++; d -= .03 * k; } return d; }
// w: stan {deck,disc,disp (do 2n kart), n}; zdjac mozna odkryte: ostatnie na polach
function topsOf(w) { const t = []; for (let i = 0; i < w.disp.length; i++) if (i + w.n >= w.disp.length || i >= w.n || w.disp[i + w.n] === undefined) t.push(i); return t; }
function pop(w) { if (!w.deck.length) { w.deck = E.shuffle(w.disc); w.disc = []; } return w.deck.length ? w.deck.pop() : -1; }
function take(w, i) { const c = w.disp[i]; w.disp.splice(i, 1); return c; } // przyblizenie: wolne pole zapelnia nastepna karta
function playCard(w, h, c, T, other) {
  h.splice(h.indexOf(c), 1); const ic = c >= 90 ? 'WE' : IC[S(c)][R(c)]; let r = 0, first = true;
  for (const k of ic) {
    if (k === 'P') { const x = pop(w); if (x >= 0) h.push(x); }
    else if (k === 'W') { const t = topsOf(w); if (t.length) { let bi = -1, bv = 1e9; for (const i of t) { const v = soft(h.concat(w.disp[i]), T); if (v < bv) { bv = v; bi = i; } } if (first || bv < soft(h, T) - .02) h.push(take(w, bi)); } }
    else if (k === 'X') { const t = topsOf(w); let b = null, bv = soft(h, T) - .02; for (const i of t) for (let j = 0; j < h.length; j++) { const x = h.slice(); x[j] = w.disp[i]; const v = soft(x, T); if (v < bv) { bv = v; b = [i, j]; } } if (b) { const q = w.disp[b[0]]; w.disp[b[0]] = h[b[1]]; h[b[1]] = q; } }
    else if (k === 'R') r++;
    else if (k >= '3' && k <= '5') { const xs = []; for (let i = 0; i < +k; i++) { const x = pop(w); if (x >= 0) xs.push(x); } if (xs.length) { let b = 0, bv = 1e9; xs.forEach((x, i) => { const v = soft(h.concat(x), T); if (v < bv) { bv = v; b = i; } }); h.push(xs.splice(b, 1)[0]); w.disc.push(...xs); } }
    first = false;
  }
  w.disc.push(...trim(h, T)); w.disp.push(c); return r;
}
const cl = w => ({ n: w.n, deck: w.deck.slice(), disc: w.disc.slice(), disp: w.disp.slice() });
function best(w, h, T, MC, others) { let b = h[0], bv = 1e9; for (const c of h) { let v = 0; for (let m = 0; m < MC; m++) { const x = cl(w); x.deck = E.shuffle(w.deck.slice()); const hh = h.slice(); const r = playCard(x, hh, c, T); v += soft(hh, T) - r * .05 - (w.disp.length + 1 - x.disp.length) * .12; } if (v < bv) { bv = v; b = c; } } return b; }
let NI = 0;
function game(nP, deals, o) {
  const n = ROW[nP]; const free = new Set([1, 2, 3, 4, 5, 6, 7]); let runes = 0, hit = 0, miss = 0; const st = {};
  for (let d = 0; d < deals && free.size; d++) {
    const deck = []; for (let s = 0; s < 4; s++) for (let r = 2; r <= 14; r++) deck.push(s * 16 + r); deck.push(90, 91); E.shuffle(deck);
    const H = []; for (let p = 0; p < nP; p++) H.push(deck.splice(0, 5)); const w = { n, deck, disc: [], disp: deck.splice(0, 2) };
    const T = H.map(() => 0); let dec = false, turns = 0;
    const choose = () => { const used = new Set(); H.forEach((h, p) => { let b = 0, bv = 1e9; for (const t of free) if (!used.has(t)) { const v = dist(h, t) * 1 + (dist(h, t) ? 0 : -.0) - BASE[t] * (o.hardFirst || 1) ; if (v < bv) { bv = v; b = t; } } T[p] = b; if (b) used.add(b); }); };
    const know = H.map(() => -1); // know[p] = ostatnio poznany cel partnera
    const solo = (p, ban) => { let b = 0, bv = 1e9; for (const t of free) if (!ban.has(t)) { const v = dist(H[p], t) - BASE[t]; if (v < bv) { bv = v; b = t; } } return b; };
    const indep = () => H.forEach((h, p) => { const ban = new Set(); if (o.info && know[p] > 0 && free.size > 1) ban.add(know[p]); T[p] = solo(p, ban); });
    const declare = () => { const used = new Set(); for (let i = 0; i < nP; i++) { const p = (d + i) % nP; T[p] = solo(p, used); if (T[p]) used.add(T[p]); } };
    if (o.info >= 0) indep(); else choose(); if (o.when === 'start') dec = true;
    for (let p = d % nP; w.disp.length < 2 * n && turns < 60; p = (p + 1) % nP) {
      turns++; if (!dec) { if (o.info >= 0) indep(); else choose(); } const t = T[p] || 1;
      if (H[p] && T[p] && dist(H[p], t) === 0 && dec) { const x = pop(w); if (x >= 0) w.disp.push(x); } // pas: gotowe
      else if (H[p]) { const c0 = best(w, H[p], t, o.MC); if (o.info > 0 && !dec && nP > 1 && (c0 >= 90 || /[SEO]/.test(IC[S(c0)][R(c0)]))) { const q = (p + 1) % nP; know[p] = T[q]; NI++; } runes += playCard(w, H[p], c0, t); }
      for (let q = 0; q < o.extra && w.disp.length < 2 * n; q++) { const x = pop(w); if (x >= 0) w.disp.push(x); }
      if (runes >= o.skip && dec && H.some((h, q) => T[q] && dist(h, T[q])) && w.disp.length === 2 * n) { runes -= o.skip; w.disc.push(w.disp.pop()); }
      if (!dec && w.disp.length >= n) { if (o.info >= 0) declare(); else choose(); dec = true; }
    }
    H.forEach((h, p) => { if (!T[p]) return; st[T[p]] = st[T[p]] || [0, 0]; st[T[p]][1]++; if (dist(h, T[p]) === 0 && free.has(T[p])) { free.delete(T[p]); hit++; st[T[p]][0]++; } else miss++; });
    if (nP === 1 && 0) break;
  }
  return { w: 7 - free.size, st, runes };
}
if (require.main === module) {
  const a = process.argv; E.setSeed(2); const N = +a[2], nP = +a[3], deals = +a[4], o = { ...DEF, ...(a[5] ? JSON.parse(a[5]) : {}) }; const hist = {}, st = {}; let ru = 0;
  for (let i = 0; i < N; i++) { const r = game(nP, deals, o); hist[r.w] = (hist[r.w] || 0) + 1; ru += r.runes; for (const k in r.st) { st[k] = st[k] || [0, 0]; st[k][0] += r.st[k][0]; st[k][1] += r.st[k][1]; } }
  let s = 0; const out = []; for (let k = 7; k >= 3; k--) { s += hist[k] || 0; out.push(k + '+:' + (100 * s / N).toFixed(0)); }
  console.log('maszyna', nP, 'os', deals, 'rozdan', JSON.stringify(o), out.join(' '), 'trafienia', Object.entries(st).map(([k, v]) => k + ':' + (100 * v[0] / v[1]).toFixed(0) + '%/' + (v[1] / N).toFixed(1)).join(' '), 'runy zostalo', (ru / N).toFixed(1));
}
