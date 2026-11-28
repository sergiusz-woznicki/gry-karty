// Porzadki (Muminki): Beleaguered Castle we dwoje. node porzadki.js N [opcje]
// 8 rzedow po 6 odkrytych (gracz 0: rzedy 0-3, gracz 1: 4-7), asy na bazach. ruchy na zmiane, obowiazkowo (pas tylko, gdy nie ma ruchu).
// ruszasz tylko wierzch swojego rzedu (albo swoja kieszen): na baze (w kolorze w gore), na wierzch dowolnego rzedu (o 1 nizej, kolor obojetny), na pusty rzad (dowolna), do swojej kieszeni.
// moce (pw): K na baze -> jeszcze jeden ruch; J na baze -> nastepny twoj ruch moze byc z rzedu drugiej osoby. opcje: cell (kieszenie na osobe), LIM wezly
const E = require('./engine.js');
const a = process.argv, N = +a[2] || 200, O = { cell: 1, pw: 1, LIM: 200000, alt: 1, ...(a[3] ? JSON.parse(a[3]) : {}) };
E.setSeed(+O.seed || 9);
const S = c => c >> 4, R = c => c & 15;
function solve(rows) {
  const base = [1, 1, 1, 1], cells = [[], []]; let nodes = 0, deep = 0; const seen = new Set();
  const key = (p, ex, mi) => rows.map(r => r.join('.')).join('|') + '#' + cells.map(c => c.join('.')).join('|') + '#' + p + ex + mi;
  const rec = (p, ex, mi, passes, dep = 0) => { if (dep > (O.D || 500)) { deep = 1; return false; }
    if (base.every(b => b === 13)) return true; if (++nodes > O.LIM) return null; if (passes >= 2) return false;
    const k = key(p, ex, mi); if (seen.has(k)) return false; seen.add(k);
    const own = O.alt ? (mi ? [0, 1, 2, 3, 4, 5, 6, 7] : p ? [4, 5, 6, 7] : [0, 1, 2, 3]) : [0, 1, 2, 3, 4, 5, 6, 7];
    const M = [];
    const srcs = own.map(i => ['r', i]).concat(cells[p].map((_, i) => ['c', i]));
    for (const [t, i] of srcs) { const card = t === 'r' ? (rows[i].length ? rows[i][rows[i].length - 1] : null) : cells[p][i]; if (card === null || card === undefined) continue;
      if (base[S(card)] === R(card) - 1) M.unshift([t, i, 'b', S(card), card]);
      let empty = false; for (let j = 0; j < 8; j++) { if (t === 'r' && j === i) continue; const d = rows[j]; if (!d.length) { if (!empty && !(t === 'r' && rows[i].length === 1)) { M.push([t, i, 'r', j, card]); empty = true; } continue; } if (R(d[d.length - 1]) === R(card) + 1) M.push([t, i, 'r', j, card]); }
      if (t === 'r' && cells[p].length < O.cell) M.push([t, i, 'c', 0, card]); }
    const np = O.alt ? 1 - p : p;
    if (!M.length) { const r = rec(np, 0, 0, passes + 1, dep + 1); return r; }
    for (const [t, i, dt, j, card] of M) {
      if (t === 'r') rows[i].pop(); else cells[p].splice(i, 1);
      if (dt === 'b') base[j]++; else if (dt === 'r') rows[j].push(card); else cells[p].push(card);
      let r; const kk = O.pw && dt === 'b' && R(card) === 13, jj = O.pw && dt === 'b' && R(card) === 11;
      r = kk ? rec(p, 1, 0, 0, dep + 1) : rec(np, 0, jj ? 1 : 0, 0, dep + 1);
      if (dt === 'b') base[j]--; else if (dt === 'r') rows[j].pop(); else cells[p].pop();
      if (t === 'r') rows[i].push(card); else cells[p].splice(i, 0, card);
      if (r) return true; if (r === null) return null; }
    return false; };
  const res = rec(0, 0, 0, 0); return res === false && deep ? null : res;
}
let ok = 0, unk = 0; for (let g = 0; g < N; g++) { const d = E.shuffle(E.deck(2).filter(c => R(c) !== 14).map(c => (c & 0x30) | (R(c) === 14 ? 1 : R(c))));
  const rows = []; for (let i = 0; i < 8; i++) rows.push(d.slice(i * 6, i * 6 + 6)); const r = solve(rows); if (r) ok++; else if (r === null) unk++; }
console.log('porzadki', JSON.stringify(O), 'rozwiazywalne', (100 * ok / N).toFixed(0) + '%', 'nie wiadomo', (100 * unk / N).toFixed(0) + '%');
