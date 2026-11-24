// Machiavelli solo/koop: 52 karty, caly stol wolno przebudowac. Solver: DP po rangach (kazda karta raz), as niski albo wysoki.
// node machi.js N reka(start) limit graczy [dobieranie] : wygrana = cala talia na stole, zanim ktos przekroczy limit reki
const E = require('./engine.js');
// karty: bit s*13+(r-1), r 1..13. must = na stole, may = z reki. Maks. liczba kart z may, przy calym must ulozonym.
function solve(must, may) {
  // must,may: Uint8Array(52) ; zwraca {n, used}
  let best = null; const aces = []; for (let s = 0; s < 4; s++) if (must[s * 13] || may[s * 13]) aces.push(s);
  const tot = 1 << aces.length;
  for (let m = 0; m < tot; m++) { // ktore asy graja jako 14
    const hi = [0, 0, 0, 0]; aces.forEach((s, i) => { if (m >> i & 1) hi[s] = 1; });
    const r = dp(must, may, hi); if (r && (!best || r.n > best.n)) best = r;
    if (best && m === 0 && best.n === may.reduce((a, b) => a + b, 0)) break;
  }
  return best;
}
function dp(must, may, hi) {
  // stan: dlugosc biegnacego ciagu w kazdym kolorze 0,1,2,3(=3+) ; wartosc = liczba kart z may; back pointers
  let cur = new Map([[0, { n: 0, prev: null, use: 0 }]]);
  for (let r = 1; r <= 14; r++) {
    const st = [0, 0, 0, 0]; // 0 brak,1 may,2 must
    for (let s = 0; s < 4; s++) { const ix = s * 13 + (r === 14 ? 0 : r - 1); let e = must[ix] ? 2 : may[ix] ? 1 : 0; if (r === 1 && hi[s]) e = 0; if (r === 14 && !hi[s]) e = 0; st[s] = e; }
    const nx = new Map();
    for (const [k, v] of cur) {
      const L = [k & 3, k >> 2 & 3, k >> 4 & 3, k >> 6 & 3];
      // kazdy kolor: 0 nie uzyta, 1 w ciagu, 2 w grupie
      const opts = st.map(e => e === 0 ? [0] : e === 1 ? [0, 1, 2] : [1, 2]);
      for (const a of opts[0]) for (const b of opts[1]) for (const c of opts[2]) for (const d of opts[3]) {
        const o = [a, b, c, d], gr = o.filter(x => x === 2).length; if (gr === 1 || gr === 2) continue;
        let ok = true, nk = 0, n = v.n, use = 0;
        for (let s = 0; s < 4; s++) { let l; if (o[s] === 1) l = Math.min(3, L[s] + 1); else { if (L[s] === 1 || L[s] === 2) { ok = false; break; } l = 0; } nk |= l << (2 * s); if (o[s] && st[s] === 1) { n++; use |= 1 << s; } }
        if (!ok) continue; const old = nx.get(nk); if (!old || n > old.n) nx.set(nk, { n, prev: v, use, r });
      }
    }
    cur = nx;
  }
  let best = null; for (const [k, v] of cur) { let ok = true; for (let s = 0; s < 4; s++) { const l = k >> (2 * s) & 3; if (l === 1 || l === 2) ok = false; } if (ok && (!best || v.n > best.n)) best = v; }
  if (!best) return null; const used = []; for (let v = best; v && v.prev; v = v.prev) for (let s = 0; s < 4; s++) if (v.use >> s & 1) used.push(s * 13 + (v.r === 14 ? 0 : v.r - 1)); return { n: best.n, used };
}
function game(nP, start, limit, hold, draw) {
  const d = []; for (let i = 0; i < 52; i++) d.push(i); E.shuffle(d); const hands = []; for (let p = 0; p < nP; p++) hands.push(d.splice(0, start));
  const must = new Uint8Array(52); let turn = 0, onT = 0, stuck = 0, maxh = start;
  while (true) {
    const h = hands[turn]; let drew = 0; for (let i = 0; i < draw && d.length; i++) { h.push(d.pop()); drew = 1; }
    const may = new Uint8Array(52); for (const c of h) may[c] = 1; const r = solve(must, may);
    if (r && r.n) { for (const c of r.used) { must[c] = 1; h.splice(h.indexOf(c), 1); } onT += r.n; stuck = 0; } else stuck++;
    maxh = Math.max(maxh, h.length);
    if (onT === 52) return { w: 1, left: 0, maxh };
    if (h.length > limit) return { w: 0, left: 52 - onT, maxh };
    if (!d.length && stuck > nP) return { w: 0, left: 52 - onT, maxh, end: 1 };
    turn = (turn + 1) % nP;
  }
}
function simple(must, hand) { // sredni gracz: tylko wykladanie z reki i dokladanie, bez przebudowy - przyblizenie: solver na samej rece
  return solve(new Uint8Array(52), hand);
}
const [, , N, start, limit, nP, draw] = process.argv; E.setSeed(5);
let w = 0, left = 0, mh = {}, end = 0; for (let i = 0; i < +N; i++) { const r = game(+nP || 1, +start, +limit, 0, +draw || 1); w += r.w; left += r.left; end += r.end || 0; mh[r.maxh] = (mh[r.maxh] || 0) + 1; }
console.log('machiavelli', nP || 1, 'os, start', start, 'limit', limit, 'dobieranie', draw || 1, 'wygrane', (100 * w / N).toFixed(0) + '%', 'zostalo sr.', (left / N).toFixed(1), 'utkniecie na koncu', (100 * end / N).toFixed(0) + '%', 'maks reka', JSON.stringify(mh));
