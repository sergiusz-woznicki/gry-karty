// Cztery stosy (koop, w strone The Game): karta = ranga*4+kolor (2♣ = 0 ... A♠ = 51). 2 stosy w gore, 2 w dol.
// cofka: na stos w gore wolno polozyc karte tej samej rangi co wierzch (nizsza w kolorze), na stos w dol tez tej samej rangi.
// node stosy.js N graczy [opcje]: H reka, min (ile kart na ture przy talii), cof 1, sig 1 (sygnal "nie ruszaj stosu"), th prog dodatkowych kart, decks 1|2, ord 'rs'
const E = require('./engine.js');
const DEF = { H: 0, min: 2, cof: 1, sig: 1, th: 2, decks: 1 };
function game(n, o) {
  const H = o.H || (n === 1 ? 8 : n === 2 ? 7 : 6); const M = 52 * o.decks; let d = E.shuffle([...Array(M).keys()].map(x => o.decks === 2 ? x >> 1 : x)); // 2 talie: pary jednakowych
  const piles = [-1, -1, 52, 52]; const up = k => k < 2; const hands = []; for (let i = 0; i < n; i++) hands.push(d.splice(0, H));
  const rank = v => v >> 2;
  const ok = (v, k) => { const t = piles[k]; if (up(k)) return v > t || (o.cof && t >= 0 && rank(v) === rank(t) && v !== t) || (o.decks === 2 && v === t); return v < t || (o.cof && t < 52 && rank(v) === rank(t) && v !== t) || (o.decks === 2 && v === t); };
  const gap = (v, k) => { const t = piles[k]; if (o.cof && t >= 0 && t < 52 && rank(v) === rank(t)) return up(k) ? (v < t ? -4 : v - t) : (v > t ? -4 : t - v); return up(k) ? v - Math.max(t, -1) - (t < 0 ? 0 : 0) : Math.min(t, 52) - v; };
  let sig = [-1, -1, -1, -1]; // sygnal: stos, na ktory gracz ma bliska karte (kolejni nie psuja go bez potrzeby)
  for (let turn = 0, p = 0; turn < 500; turn++, p = (p + 1) % n) {
    const h = hands[p]; if (!h.length) { if (hands.every(x => !x.length)) return 0; continue; }
    const need = d.length ? o.min : 1; let played = 0;
    for (; ;) { let best = null, bv = 1e9;
      for (const v of h) for (let k = 0; k < 4; k++) if (ok(v, k)) { let g = gap(v, k); if (o.sig && sig.some((s, q) => q !== p && s === k)) g += 3; if (g < bv) { bv = g; best = [v, k]; } }
      if (!best) break; if (played >= need && bv > (o.th)) break;
      const [v, k] = best; piles[k] = v; h.splice(h.indexOf(v), 1); played++; if (!h.length) break; }
    if (played < need) { return d.length + hands.reduce((a, x) => a + x.length, 0); }
    while (h.length < H && d.length) h.push(d.pop());
    // sygnal: stos, gdzie mam karte w odleglosci <= 2
    sig[p] = -1; if (o.sig) { let bk = -1, bg = 99; for (const v of h) for (let k = 0; k < 4; k++) if (ok(v, k)) { const g = gap(v, k); if (g < bg) { bg = g; bk = k; } } if (bg <= 2) sig[p] = bk; }
    if (hands.every(x => !x.length) && !d.length) return 0;
  }
  return 99;
}
const a = process.argv; E.setSeed(3); const G = +a[2], n = +a[3], o = { ...DEF, ...(a[4] ? JSON.parse(a[4]) : {}) };
let win = 0, le5 = 0, sum = 0; for (let g = 0; g < G; g++) { const r = game(n, o); if (r === 0) win++; if (r <= 5) le5++; sum += r; }
console.log(n, 'os', a[4] || '', 'wygrane', (100 * win / G).toFixed(0) + '%', '<=5 kart', (100 * le5 / G).toFixed(0) + '%', 'srednio zostaje', (sum / G).toFixed(1));
