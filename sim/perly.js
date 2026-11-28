// Perly (Muminki): Black Hole we dwoje. node perly.js N [opcje]
// as pik na sznurku; 17 wachlarzy po 3 odkryte: gracz 0 ma 8, gracz 1 ma 8, jeden wspolny. ruchy na zmiane: wierzch swojego albo wspolnego wachlarza, o 1 wyzszy albo nizszy od ostatniej perly (K i A sasiaduja).
// brak ruchu: pas (obowiazkowy). oba pasy z rzedu: koniec. moce (pw): K Muminek -> jeszcze jeden ruch; Q Migotka -> nastepny ruch drugiej osoby moze byc z twoich wachlarzy; J Mala Mi -> nastepna perla moze roznic sie o 2.
// jk: kieszen na osobe (raz: wierzch swojego wachlarza do kieszeni; z kieszeni zagrywasz jak z wachlarza). alt 0: solo (wszystko wolno).
const E = require('./engine.js');
const a = process.argv, N = +a[2] || 300, O = { alt: 1, pw: 1, jk: 0, LIM: 400000, sh: 1, ...(a[3] ? JSON.parse(a[3]) : {}) };
E.setSeed(+O.seed || 9);
function deal() { const d = E.shuffle(E.deck(2).filter(c => c !== 3 * 16 + 14)); const fans = []; for (let i = 0; i < 17; i++) fans.push(d.slice(i * 3, i * 3 + 3).map(c => c & 15)); return fans; }
const owner = i => O.alt ? (i < 8 ? 0 : i < 16 ? 1 : (O.sh ? 2 : i % 2)) : 2;
function solve(fans) {
  const h = fans.map(f => f.length); const pk = [-1, -1], pu = [O.jk ? 1 : 0, O.jk ? 1 : 0]; let nodes = 0; const seen = new Set();
  const adj = (x, y, two) => { const d = Math.abs(x - y); return d === 1 || d === 12 || (two && (d === 2 || d === 11)); };
  const rec = (top, left, p, mig, mi, passes) => {
    if (!left) return true; if (++nodes > O.LIM) return null; if (passes >= 2) return false;
    const k = top + ':' + h.join('') + ':' + pk.join(',') + pu.join('') + p + mig + mi; if (seen.has(k)) return false; seen.add(k);
    const can = i => { const o = owner(i); return o === 2 || o === p || (mig && o === 1 - p); };
    const ord = [...Array(17).keys()].filter(i => h[i] && can(i)).sort((x, y) => h[y] - h[x]);
    let any = false; const np = O.alt ? 1 - p : p;
    const after = (c) => { const K = O.pw && c === 13, Q = O.pw && c === 12, J = O.pw && c === 11; return K ? [p, 0, 0] : [np, Q ? 1 : 0, J ? 1 : 0]; };
    for (const i of ord) { const c = fans[i][h[i] - 1]; if (!adj(c, top, mi)) continue; any = true; h[i]--; const [q, g, m] = after(c); const r = rec(c, left - 1, q, g, m, 0); h[i]++; if (r) return true; if (r === null) return null; }
    if (pk[p] >= 0 && adj(pk[p], top, mi)) { any = true; const c = pk[p]; pk[p] = -1; const [q, g, m] = after(c); const r = rec(c, left - 1, q, g, m, 0); pk[p] = c; if (r) return true; if (r === null) return null; }
    if (pu[p] && pk[p] < 0) for (const i of ord) { if (h[i] < 2 || owner(i) !== p) continue; pu[p] = 0; h[i]--; pk[p] = fans[i][h[i]]; const r = rec(top, left, np, 0, mi, 0); pk[p] = -1; h[i]++; pu[p] = 1; if (r) return true; if (r === null) return null; any = true; }
    if (!any) return rec(top, left, np, 0, 0, passes + 1);
    return false; };
  return rec(14, 51, 0, 0, 0, 0);
}
function greedy(fans) { const h = fans.map(f => f.length); let top = 14, left = 51, p = 0, passes = 0, mig = 0, mi = 0;
  const adj = (x, y, two) => { const d = Math.abs(x - y); return d === 1 || d === 12 || (two && (d === 2 || d === 11)); };
  for (let t = 0; t < 500 && left; t++) { let b = -1, bv = -1; for (let i = 0; i < 17; i++) { const o = owner(i); if (!h[i] || !(o === 2 || o === p || (mig && o === 1 - p))) continue; if (adj(fans[i][h[i] - 1], top, mi) && h[i] > bv) { bv = h[i]; b = i; } }
    if (b < 0) { passes++; if (passes >= 2) return 0; p = 1 - p; mig = 0; mi = 0; continue; } passes = 0; const c = fans[b][--h[b]]; top = c; left--;
    if (O.pw && c === 13) { mig = 0; mi = 0; continue; } mig = O.pw && c === 12 ? 1 : 0; mi = O.pw && c === 11 ? 1 : 0; p = 1 - p; }
  return left ? 0 : 1; }
let gw = 0;
let ok = 0, unk = 0; for (let g = 0; g < N; g++) { const F = deal(); gw += greedy(F); const r = solve(F); if (r) ok++; else if (r === null) unk++; }
console.log('perly', JSON.stringify(O), 'rozwiazywalne', (100 * ok / N).toFixed(0) + '%', 'nie wiadomo', (100 * unk / N).toFixed(0) + '%', 'zachlanni', (100 * gw / N).toFixed(0) + '%');
