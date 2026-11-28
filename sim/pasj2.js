// Solvery: Beleaguered Castle (bc) i Black Hole (bh). node pasj2.js bc|bh N [LIM]
const E = require('./engine.js'); const { S, R } = E;
const a = process.argv, G = a[2], N = +a[3], LIM = +a[4] || 300000; E.setSeed(9);
function bc() { // asy na bazy, 8 kolumn po 6 odkrytych; w dol bez wzgledu na kolor, po jednej; pusta kolumna: dowolna
  const d = E.shuffle(E.deck(2).filter(c => R(c) !== 14)); const cols = []; for (let i = 0; i < 8; i++) cols.push(d.slice(i * 6, i * 6 + 6));
  const rk = c => R(c) === 14 ? 1 : R(c); // as=1 na bazie (juz lezy)
  const solve = (lim) => { const seen = new Set(); let nodes = 0; const base = [1, 1, 1, 1];
    const key = () => cols.map(c => c.join('.')).sort().join('|');
    const rec = () => { if (base.every(b => b === 13)) return true; if (++nodes > lim) return null; const k = key(); if (seen.has(k)) return false; seen.add(k);
      // wymuszone ruchy na baze (bezpieczne: gdy wszystkie bazy >= r-1... uproszczenie: zawsze najpierw)
      const M = []; for (let i = 0; i < 8; i++) { const c = cols[i]; if (!c.length) continue; const t = c[c.length - 1]; if (base[S(t)] === rk(t) - 1) M.push([i, -1]); }
      for (let i = 0; i < 8; i++) { const c = cols[i]; if (!c.length) continue; const t = c[c.length - 1]; let empty = false;
        for (let j = 0; j < 8; j++) { if (i === j) continue; const e = cols[j]; if (!e.length) { if (!empty && c.length > 1) { M.push([i, j]); empty = true; } continue; } if (rk(e[e.length - 1]) === rk(t) + 1) M.push([i, j]); } }
      for (const [i, j] of M) { const t = cols[i].pop(); if (j < 0) base[S(t)]++; else cols[j].push(t); const r = rec(); if (j < 0) base[S(t)]--; else cols[j].pop(); cols[i].push(t); if (r) return true; if (r === null) return null; }
      return false; };
    return rec(); };
  return solve(LIM);
}
function bh() { // as pik w dziurze, 17 wachlarzy po 3 odkryte; zdejmujesz wierzch o 1 wyzszy/nizszy (K-A sasiaduja)
  const d = E.shuffle(E.deck(2).filter(c => c !== 3 * 16 + 14)); const fans = []; for (let i = 0; i < 17; i++) fans.push(d.slice(i * 3, i * 3 + 3).map(R));
  const h = fans.map(f => f.length); const adj = (x, y) => { const df = Math.abs(x - y); return df === 1 || df === 12; };
  const seen = new Set(); let nodes = 0;
  const rec = (top, left) => { if (!left) return true; if (++nodes > LIM) return null; const k = top + ':' + h.join(''); if (seen.has(k)) return false; seen.add(k);
    const ord = [...Array(17).keys()].sort((x, y) => h[y] - h[x]); for (const i of ord) { if (!h[i]) continue; const c = fans[i][h[i] - 1]; if (!adj(c, top)) continue; h[i]--; const r = rec(c, left - 1); h[i]++; if (r) return true; if (r === null) return null; } return false; };
  const greedy = () => { const hh = h.slice(); let top = 14, left = 51; for (;;) { if (!left) return 1; let b = -1, bv = -1; for (let i = 0; i < 17; i++) if (hh[i] && adj(fans[i][hh[i] - 1], top)) { if (hh[i] > bv) { bv = hh[i]; b = i; } } if (b < 0) return 0; top = fans[b][--hh[b]]; left--; } };
  return [rec(14, 51), greedy()];
}
let ok = 0, unk = 0, gr = 0; for (let g = 0; g < N; g++) { if (G === 'bc') { const r = bc(); if (r) ok++; else if (r === null) unk++; } else { const [r, q] = bh(); if (r) ok++; else if (r === null) unk++; gr += q; } }
console.log(G, 'rozwiazywalne', (100 * ok / N).toFixed(0) + '%', 'nie wiadomo', (100 * unk / N).toFixed(0) + '%', G === 'bh' ? 'zachlanny (najwyzszy wachlarz) ' + (100 * gr / N).toFixed(0) + '%' : '');
