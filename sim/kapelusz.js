// Kapelusz Czarodzieja (Muminki, fiolet): koop, wszystko rozdane. node kapelusz.js N graczy [opcje]
// low (najnizsza ranga 7), cap (ile kart moze zostac w kapeluszu po turze), start (ile na poczatku), open (1 odkryte rece, 0 wiedza tylko z zagran), rnd 1 (gracz bezmyslny)
// wypisuje rozklad liczby tur do zebrania wszystkich czworek
const E = require('./engine.js');
const DEF = { low: 7, cap: 3, start: 2, open: 0, rnd: 0, maxT: 120, mi: 0, show: 0, claim: 1 };
function game(nP, o) {
  const d = E.shuffle(E.deck(o.low)); let hat = d.splice(0, o.start); const H = Array.from({ length: nP }, () => []); d.forEach((c, i) => H[i % nP].push(c));
  const total = 15 - o.low; let sets = 0, T = 0; const R = E.R;
  const cnt = (q, r) => { let k = 0; for (const c of H[q]) if (R(c) === r) k++; return k; };
  // jawna wiedza o q: min ile ma (k), czy zbiera (w)
  const W = Array.from({ length: nP }, () => Array(15).fill(0)), last = new Set();
  const lay = p => { for (let r = 2; r <= 14; r++) if (cnt(p, r) === 4) { H[p] = H[p].filter(c => R(c) !== r); sets++; last.add(r); } };
  for (let p = 0; p < nP; p++) lay(p);
  const est = (me, q, r) => { if (q === me) return cnt(q, r); if (o.open || nP === 2 && o.deduce) return cnt(q, r);
    if (W[q][r] < 0) return 0; // wyrzucal
    // reszta kart tej rangi nieznanych mi rozlozona rowno
    let un = 4 - cnt(me, r) - hat.filter(c => R(c) === r).length; let kn = 0; for (let x = 0; x < nP; x++) if (x !== me) kn += Math.max(0, W[x][r]); let un2 = Math.max(0, un - kn); const others = [...Array(nP).keys()].filter(x => x !== me && W[x][r] >= 0).length || 1; return Math.max(0, W[q][r]) + un2 / others + (W[q][r] > 0 ? .6 : 0); };
  const claim = Array(15).fill(-1);
  const target = (me, r) => { if (o.claim) return claim[r] >= 0 ? claim[r] : me; let b = 0, bv = -1; for (let q = 0; q < nP; q++) { const v = est(me, q, r) - q * .001; if (v > bv) { bv = v; b = q; } } return b; };
  for (let p = 0; sets < total && T < o.maxT; p = (p + 1) % nP) {
    if (o.skipEmpty && !H[p].length) { if (H.every(h => !h.length) && !hat.length) break; }
    T++; const h = H[p];
    if (o.claim) { let b = -1, bv = 0; for (let r = o.low; r <= 14; r++) if (claim[r] < 0) { const v = cnt(p, r) * 2 + (cnt(p, r) ? hat.filter(c => R(c) === r).length : 0); if (v > bv) { bv = v; b = r; } } if (b > 0) claim[b] = p; }
    const keepv = c => { const r = R(c), t = target(p, r); return (t === p ? 10 + cnt(p, r) * 3 : -2 - (((t - p + nP) % nP) === 1 ? 1.5 : 0) - est(p, t, r)); };
    // wez: ktora? wrzuc: ktora?
    let tk = -1, tv = 0.5; hat.forEach((c, i) => { let v = o.rnd ? E.rnd() * 10 : keepv(c); if (!o.rnd && v < 0) v = -1; if (v > tv) { tv = v; tk = i; } });
    let th = -1, thv = 0; h.forEach((c, i) => { const v = o.rnd ? cnt(p, R(c)) - 6 + E.rnd() : keepv(c); if (v < thv) { thv = v; th = i; } });
    let size = hat.length + (th >= 0 ? 1 : 0) - (tk >= 0 ? 1 : 0);
    if (size > o.cap) { // pelny: nie wrzucaj albo wez najmniej szkodliwa
      let b = 0, bv = 1e9; hat.forEach((c, i) => { const t = target(p, R(c)); const v = ((t - p + nP) % nP) === 1 ? 5 : 1; const u = v + E.rnd() * .5; if (u < bv) { bv = u; b = i; } }); tk = b; }
    let tc = -1; if (tk >= 0) tc = hat.splice(tk, 1)[0];
    if (th >= 0) { const c = h.splice(th, 1)[0]; hat.push(c); for (let q = 0; q < nP; q++) if (q !== p && W[q][R(c)] < 0) W[q][R(c)] = 0; W[p][R(c)] = Math.max(0, W[p][R(c)]) - 1 < 0 ? -1 : W[p][R(c)] - 1; }
    if (tc >= 0) { h.push(tc); W[p][R(tc)] = Math.max(0, W[p][R(tc)]) + 1; lay(p); }
    if (o.show) for (let r = 2; r <= 14; r++) if (cnt(p, r) === 3) W[p][r] = 3;
  }
  return { T, sets };
}
const a = process.argv; E.setSeed(5); const N = +a[2] || 1000, nP = +a[3] || 2, o = { ...DEF, ...(a[4] ? JSON.parse(a[4]) : {}) };
const ts = []; let fail = 0; for (let i = 0; i < N; i++) { const r = game(nP, o); if (r.sets < 15 - o.low) fail++; ts.push(r.sets < 15 - o.low ? 999 : r.T); } ts.sort((x, y) => x - y);
console.log('w k rundach:', [6,7,8,9,10,11].map(k => k + ' ' + (100 * ts.filter(t => t <= k * nP).length / N).toFixed(0) + '%').join(', '));
console.log(nP, 'os', a[4] || '', 'nieskonczone', fail, 'tury 10/25/50/75/90%:', [.1, .25, .5, .75, .9].map(q => ts[Math.floor(q * N)]).join(' '));
