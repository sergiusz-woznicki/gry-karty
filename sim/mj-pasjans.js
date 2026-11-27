// Mahjong pasjans otwarty (Shanghai na kartach). Kolumny kart odkrytych (zachodzace), para = dwie wolne karty tej samej rangi.
// Wolna: ostatnia w kolumnie, a kolumna skrajna albo sasiednia (lewa lub prawa) nie wyzsza (STRICT=1: nizsza, ALL=1: kazda). node mj-pasjans.js N uklad schowki   uklad: wysokosci np. 4,4,4,4,4,4,4,4,4,4,4,4,4
const E = require('./engine.js');
function deal(hs) { const d = []; for (let r = 1; r <= 13; r++) for (let k = 0; k < 4; k++) d.push(r); E.shuffle(d); const cols = []; let i = 0; for (const h of hs) { cols.push(d.slice(i, i + h)); i += h; } return cols; }
function freeIdx(h) { const n = h.length, f = []; for (let c = 0; c < n; c++) { if (!h[c]) continue; let l = c - 1, r = c + 1; while (l >= 0 && !h[l] && 0) l--; const left = c === 0 || (!process.env.STRICT ? h[c - 1] <= h[c] : h[c - 1] < h[c]), right = c === n - 1 || (!process.env.STRICT ? h[c + 1] <= h[c] : h[c + 1] < h[c]); if (left || right || process.env.ALL) f.push(c); } return f; }
function moves(cols, h, cells, C) { const f = freeIdx(h), M = []; const top = c => cols[c][h[c] - 1];
  for (let i = 0; i < f.length; i++) for (let j = i + 1; j < f.length; j++) if (top(f[i]) === top(f[j])) M.push(['pp', f[i], f[j]]);
  for (const c of f) for (let k = 0; k < cells.length; k++) if (cells[k] === top(c)) M.push(['pc', c, k]);
  if (cells.length < C) for (const c of f) M.push(['cell', c]);
  return M; }
function apply(h, cells, m, cols) { const h2 = h.slice(), c2 = cells.slice(); if (m[0] === 'pp') { h2[m[1]]--; h2[m[2]]--; } else if (m[0] === 'pc') { h2[m[1]]--; c2.splice(m[2], 1); } else { c2.push(cols[m[1]][h[m[1]] - 1]); h2[m[1]]--; c2.sort(); } return [h2, c2]; }
function solve(cols, hs, C, LIM) { const seen = new Set(); let nodes = 0;
  const rec = (h, cells) => { if (h.every(x => !x) && !cells.length) return true; if (++nodes > LIM) return null; const k = h.join(',') + '|' + cells.join(','); if (seen.has(k)) return false; seen.add(k);
    const M = moves(cols, h, cells, C).sort((a, b) => (a[0] === 'cell') - (b[0] === 'cell')); for (const m of M) { const [h2, c2] = apply(h, cells, m, cols); const r = rec(h2, c2); if (r) return true; if (r === null) return null; } return false; };
  return rec(hs.slice(), []); }
function greedy(cols, hs, C) { let h = hs.slice(), cells = []; for (;;) { if (h.every(x => !x) && !cells.length) return 1; const M = moves(cols, h, cells, C); const P = M.filter(m => m[0] !== 'cell'); const m = P.length ? P[E.rnd() * P.length | 0] : M.length ? M[E.rnd() * M.length | 0] : null; if (!m) return 0; [h, cells] = apply(h, cells, m, cols); } }
function smart(cols, hs, C) { let h = hs.slice(), cells = []; const val = (h2, c2) => { const M = moves(cols, h2, c2, C).filter(m => m[0] !== 'cell'); return M.length * 2 + freeIdx(h2).length - c2.length * 3; };
  for (;;) { if (h.every(x => !x) && !cells.length) return 1; const M = moves(cols, h, cells, C); if (!M.length) return 0; let b = null, bv = -1e9;
    for (const m of M) { const [h2, c2] = apply(h, cells, m, cols); let v = val(h2, c2) + (m[0] === 'cell' ? -6 : 0) + (m[0] === 'pc' ? 4 : 0) + E.rnd(); if (v > bv) { bv = v; b = m; } } [h, cells] = apply(h, cells, b, cols); } }
const a = process.argv; E.setSeed(5); const N = +a[2], hs = a[3].split(',').map(Number), C = +a[4] || 0; if (hs.reduce((x, y) => x + y) !== 52) throw 'suma != 52';
let sv = 0, un = 0, gr = 0, sm = 0; for (let g = 0; g < N; g++) { const cols = deal(hs); const r = solve(cols, hs, C, 200000); if (r) sv++; else if (r === null) un++; gr += greedy(cols, hs, C); sm += smart(cols, hs, C); }
console.log(a[3], 'schowki', C, '| rozwiazywalne', (100 * sv / N).toFixed(0) + '%', 'nie wiadomo', (100 * un / N).toFixed(0) + '%', '| rozsadny', (100 * sm / N).toFixed(0) + '%', '| losowe pary', (100 * gr / N).toFixed(0) + '%');
