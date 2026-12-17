// Pary do tanca (Muminki): Mahjong pasjans we dwoje. node pary.js N [opcje]
// 13 kolumn po 4 odkryte; gracz 0: kolumny 0-5, gracz 1: 7-12, kolumna 6 wspolna. wolna jak w mj-pasjans.js (skrajna albo sasiad nie wyzszy).
// ruch na zmiane, obowiazkowy: para dwoch wolnych kart tej samej rangi, z ktorych co najmniej jedna z twojej strony (albo wspolnej, albo z twojego schowka); albo wolna karta ze swojej strony do swojego schowka.
// moce (pw): para K albo A -> jeszcze raz; para Q -> nastepny ruch drugiej osoby bez ograniczenia stron; para J -> w nastepnej parze jedna karta moze byc niewolna (dowolny wierzch); czeka na pare takze po schowku i pasie.
// opcje: C schowek na osobe, alt 0 solo
const E = require('./engine.js');
const a = process.argv, N = +a[2] || 300, O = { C: 1, pw: 1, alt: 1, LIM: 300000, ...(a[3] ? JSON.parse(a[3]) : {}) };
E.setSeed(+O.seed || 5);
function deal() { const d = []; for (let r = 1; r <= 13; r++) for (let k = 0; k < 4; k++) d.push(r); E.shuffle(d); const cols = []; for (let i = 0; i < 13; i++) cols.push(d.slice(i * 4, i * 4 + 4)); return cols; }
const side = c => !O.alt ? 2 : c < 6 ? 0 : c > 6 ? 1 : 2;
function freeSet(h, any) { const n = h.length, f = []; for (let c = 0; c < n; c++) { if (!h[c]) continue; if (any || c === 0 || c === n - 1 || h[c - 1] <= h[c] || h[c + 1] <= h[c]) f.push(c); } return f; }
function moves(cols, h, cells, st) { const { p, open, mi } = st; const fr = freeSet(h, false), all = mi ? freeSet(h, true) : fr; const top = c => cols[c][h[c] - 1], mine = c => open || side(c) === 2 || side(c) === p; const M = [];
  for (const i of all) for (const j of all) { if (j <= i) continue; if (top(i) !== top(j)) continue; const nf = (!fr.includes(i)) + (!fr.includes(j)); if (nf > 1) continue; if (!(mine(i) || mine(j))) continue; M.push(['pp', i, j, top(i), nf]); }
  for (const c of all) cells[p].forEach((v, k) => { if (v === top(c)) M.push(['pc', c, k, v, +!fr.includes(c)]); });
  if (cells[p].length < O.C) for (const c of fr) if (mine(c)) M.push(['cell', c, 0, top(c), 0]);
  return M; }
function apply(cols, h, cells, m, st) { const h2 = h.slice(), c2 = cells.map(x => x.slice()); const p = st.p;
  if (m[0] === 'pp') { h2[m[1]]--; h2[m[2]]--; } else if (m[0] === 'pc') { h2[m[1]]--; c2[p].splice(m[2], 1); } else { c2[p].push(cols[m[1]][h[m[1]] - 1]); h2[m[1]]--; c2[p].sort(); }
  const r = m[3], pair = m[0] !== 'cell'; const np = O.alt ? 1 - p : p;
  let ns = { p: np, open: 0, mi: pair ? 0 : st.mi };
  if (O.pw && pair) { if (r === 13 || r === 1) ns = { p, open: 0, mi: 0 }; else if (r === 12) ns = { p: np, open: 1, mi: 0 }; else if (r === 11) ns = { p: np, open: 0, mi: 1 }; }
  return [h2, c2, ns]; }
const done = (h, cells) => h.every(x => !x) && !cells[0].length && !cells[1].length;
function solve(cols) { const seen = new Set(); let nodes = 0;
  const rec = (h, cells, st, passes) => { if (done(h, cells)) return true; if (++nodes > O.LIM) return null; if (passes >= 2) return false;
    const k = h.join(',') + '|' + cells.map(c => c.join('.')).join('/') + '|' + st.p + st.open + st.mi; if (seen.has(k)) return false; seen.add(k);
    const M = moves(cols, h, cells, st).sort((x, y) => (x[0] === 'cell') - (y[0] === 'cell'));
    if (!M.length) return rec(h, cells, { p: O.alt ? 1 - st.p : st.p, open: 0, mi: st.mi }, passes + 1);
    for (const m of M) { const [h2, c2, ns] = apply(cols, h, cells, m, st); const r = rec(h2, c2, ns, 0); if (r) return true; if (r === null) return null; } return false; };
  return rec(cols.map(c => c.length), [[], []], { p: 0, open: 0, mi: 0 }, 0); }
function smart(cols) { let h = cols.map(c => c.length), cells = [[], []], st = { p: 0, open: 0, mi: 0 }, passes = 0;
  const val = (h2, c2, s2) => { const M = moves(cols, h2, c2, s2).filter(m => m[0] !== 'cell'); return M.length * 2 + freeSet(h2).length - (c2[0].length + c2[1].length) * 3; };
  for (let t = 0; t < 300; t++) { if (done(h, cells)) return 1; const M = moves(cols, h, cells, st); if (!M.length) { passes++; if (passes >= 2) return 0; st = { p: O.alt ? 1 - st.p : st.p, open: 0, mi: st.mi }; continue; } passes = 0;
    let b = null, bv = -1e9; for (const m of M) { const [h2, c2, s2] = apply(cols, h, cells, m, st); const v = val(h2, c2, s2) + (m[0] === 'cell' ? -6 : 0) + (m[0] === 'pc' ? 4 : 0) + E.rnd(); if (v > bv) { bv = v; b = m; } }
    [h, cells, st] = apply(cols, h, cells, b, st); } return 0; }
let ok = 0, unk = 0, sm = 0; for (let g = 0; g < N; g++) { const cols = deal(); const r = solve(cols); if (r) ok++; else if (r === null) unk++; sm += smart(cols); }
console.log('pary', JSON.stringify(O), 'rozwiazywalne', (100 * ok / N).toFixed(0) + '%', 'nie wiadomo', (100 * unk / N).toFixed(0) + '%', 'rozsadni', (100 * sm / N).toFixed(0) + '%');
