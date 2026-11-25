// Bukiety Mamusi (Muminki, rosliny): jak machi.js, ale wygrana, gdy osiem roslin lezy w osmiu osobnych bukietach.
// node bukiety.js N reka limit graczy [separacja 1/0]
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
    if (o.per && o.hold) { // sprawdz, czy wylozenie ktoregos podzbioru reki daje juz ogrod
      const n = h.length; if (n <= 12) for (let m = 0; m < 1 << n; m++) { const t = must.slice(); for (let i = 0; i < n; i++) if (m >> i & 1) t[h[i]] = 1; if (!PLI.every(x => t[x])) continue; if (solve(t, new Uint8Array(52)) && perfect(t)) return { w: 1, left: d.length, wu, ru }; } }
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

// rosliny: kolory 0 c 1 d 2 h 3 s: 2c 3s 4d 5h 6s 7h 8d 9c  (indeks s*13+r-1)
const PLI = [1, 39 + 2, 13 + 3, 26 + 4, 39 + 5, 26 + 6, 13 + 7, 8]; const isP = new Uint8Array(52); PLI.forEach(x => isP[x] = 1);
let nodes = 0;
function sep(must) { // czy da sie ulozyc caly stol tak, by kazdy uklad mial najwyzej jedna rosline
  const c = []; for (let r = 1; r <= 14; r++) c.push([0, 0, 0, 0]); for (let s = 0; s < 4; s++) for (let r = 1; r <= 13; r++) c[r - 1][s] = must[s * 13 + r - 1]; nodes = 0;
  const pl = (r, s) => r <= 13 && isP[s * 13 + r - 1];
  const rec = r => { if (++nodes > 60000) return false; while (r <= 14 && !c[r - 1].some(x => x)) r++; if (r > 14) return true;
    const s = c[r - 1].findIndex(x => x); c[r - 1][s] = 0; let ok = false;
    // ciag
    let np = pl(r, s) ? 1 : 0, l = 1; const tk = []; for (let q = r + 1; q <= 14 && c[q - 1][s]; q++) { if (pl(q, s)) np++; if (np > 1) break; c[q - 1][s] = 0; tk.push(q); l++; if (l >= 3 && rec(r)) { ok = true; break; } } tk.forEach(q => c[q - 1][s] = 1); if (ok) return true;
    if (r === 1) { c[13][s] = 1; if (rec(r)) return true; c[13][s] = 0; }
    // grupa
    const oth = [0, 1, 2, 3].filter(x => x !== s && c[r - 1][x]); const sets = oth.length === 3 ? [oth, [oth[0], oth[1]], [oth[0], oth[2]], [oth[1], oth[2]]] : oth.length === 2 ? [oth] : [];
    if (r < 14 || 1) for (const g of sets) { g.forEach(x => c[r - 1][x] = 0); if (rec(r)) return true; g.forEach(x => c[r - 1][x] = 1); }
    c[r - 1][s] = 1; return false; };
  return rec(1);
}
// ogrod doskonaly: kazdy uklad na stole ma dokladnie jedna rosline (czyli jest ich dokladnie osiem)
let LIM = 0;
function perfect(must) { const c = []; for (let r = 1; r <= 14; r++) c.push([0, 0, 0, 0]); let left = 0; for (let s = 0; s < 4; s++) for (let r = 1; r <= 13; r++) if (must[s * 13 + r - 1]) { c[r - 1][s] = 1; left++; } let nd = 0; const pl = (r, s) => r <= 13 && isP[s * 13 + r - 1]; const bad = new Set();
  const key = r => { let k = r + ':'; for (let q = r; q <= 14; q++) k += c[q - 1][0] | c[q - 1][1] << 1 | c[q - 1][2] << 2 | c[q - 1][3] << 3, k += ','; return k; };
  // kazdy uklad budowany od najnizszej karty; w chwili zamkniecia musi miec jedna rosline
  const rec = r => { while (r <= 14 && !c[r - 1].some(x => x)) r++; if (r > 14) return true; const k = key(r); if (bad.has(k)) return false; if (++nd > 400000) { LIM++; return false; } const s = c[r - 1].findIndex(x => x); c[r - 1][s] = 0;
    let np = pl(r, s) ? 1 : 0, l = 1; const tk = []; let ok = false; for (let q = r + 1; q <= 14 && c[q - 1][s]; q++) { if (pl(q, s)) np++; if (np > 1) break; c[q - 1][s] = 0; tk.push(q); l++; if (l >= 3 && np === 1 && rec(r)) { ok = true; break; } } if (ok) return true; tk.forEach(q => c[q - 1][s] = 1);
    if (r === 1) { c[13][s] = 1; if (rec(r)) return true; c[13][s] = 0; }
    const oth = [0, 1, 2, 3].filter(x => x !== s && c[r - 1][x]); const sets = oth.length === 3 ? [oth, [oth[0], oth[1]], [oth[0], oth[2]], [oth[1], oth[2]]] : oth.length === 2 ? [oth] : [];
    for (const g of sets) { if ((pl(r, s) ? 1 : 0) + g.filter(x => pl(r, x)).length !== 1) continue; g.forEach(x => c[r - 1][x] = 0); if (rec(r)) return true; g.forEach(x => c[r - 1][x] = 1); }
    c[r - 1][s] = 1; bad.add(k); return false; };
  return rec(1); }
// wl: Wloczykij (dzika karta), ry: Ryjek (jedna karta pod talie)
function bgame(nP, start, limit, sp, o) {
  const d = []; for (let i = 0; i < 52; i++) d.push(i); E.shuffle(d); const hands = []; for (let p = 0; p < nP; p++) hands.push(d.splice(0, start));
  const must = new Uint8Array(52); let turn = 0, stuck = 0, ry = o.ry, wl = o.wl, wc = -1, wu = 0, ru = 0; const seps = [];
  const lay = h => { const may = new Uint8Array(52); for (const c of h) may[c] = 1; const r = solve(must, may); return r; };
  while (true) { const h = hands[turn]; if (d.length) h.push(d.pop());
    if (wc >= 0 && h.includes(wc)) { h.splice(h.indexOf(wc), 1); wc = -1; } // prawdziwa karta wchodzi za Wloczykija
    let r = lay(h), got = r ? r.n : 0;
    if (wc < 0 && wl && h.length - got > limit - o.ostr) { // dzika karta: najlepsza nieobecna na stole
      let b = -1, bn = got; for (let x = 0; x < 52; x++) if (!must[x] && !h.includes(x)) { must[x] = 1; const q = lay(h); if (q && q.n > bn) { bn = q.n; b = x; } must[x] = 0; }
      if (b >= 0 && bn >= got + 2) { must[b] = 1; wc = b; r = lay(h); got = r.n; wu++; } }
    if (r && r.n) { for (const c of r.used) { must[c] = 1; h.splice(h.indexOf(c), 1); } stuck = 0; } else stuck++;
    if (wc >= 0) { must[wc] = 0; const q = solve(must, new Uint8Array(52)); if (q) wc = -1; else must[wc] = 1; }
    if (wc < 0 && PLI.every(x => must[x]) && (!sp || (o.per ? perfect(must) : sep(must)))) return { w: 1, left: d.length, wu, ru };
    if (h.length > limit && ry && d.length) { ry--; ru++; d.unshift(h.splice(0, 1)[0]); }
    if (h.length > limit) return { w: 0, left: d.length, wu, ru }; if (!d.length && stuck > nP) return { w: 0, left: 0, wu, ru, st: 1 }; turn = (turn + 1) % nP; }
}
const [, , N, start, limit, nP, sp, oo] = process.argv; E.setSeed(5); const o = { wl: 0, ry: 0, ostr: 1, ...(oo ? JSON.parse(oo) : {}) }; let w = 0, wu = 0, ru = 0; const L = {}; for (let i = 0; i < +N; i++) { const r = bgame(+nP || 1, +start, +limit, sp === undefined ? 1 : +sp, o); w += r.w; wu += r.wu; ru += r.ru; if (r.w) { const k = Math.floor(r.left / 4) * 4; L[k] = (L[k] || 0) + 1; } }
console.log(o.per ? 'OGROD DOSKONALY przerwane ' + LIM : '', 'bukiety', nP, 'os start', start, 'limit', limit, oo || '', 'wygrane', (100 * w / N).toFixed(0) + '%', 'uzyto Wloczykija', (wu / N).toFixed(2), 'Ryjka', (ru / N).toFixed(2), 'kart w talii przy wygranej', JSON.stringify(L));
