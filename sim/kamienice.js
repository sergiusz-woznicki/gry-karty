// Kamienice: licytacja jawna w strone For Sale, bez sumowania. node kamienice.js N graczy typy [opcje]
// typy: s mocny, p prosty, r losowy, np. sppp. opcje JSON: M zapalek, R rund, ref 'one' (pas: oddaj 1, reszta wraca) | 'all' (wszystko wraca) | 'half' | 'none'
// faza 2: co runde kazdy kladzie kamienice naraz, miejsca placa N-1 ... 0 zapalek z banku (pay 'lin') albo wg odkrytych kart czekow (pay 'chk')
const E = require('./engine.js');
const DEF = { M: 0, R: 0, ref: 'one', pay: 'lin', mc: 60, k: 1 };
function game(ty, o, st) {
  const N = ty.length, R = o.R || ({ 2: 10, 3: 9, 4: 8, 5: 7 })[N], M = o.M || ({ 2: 12, 3: 12, 4: 12, 5: 10 })[N];
  const all = E.shuffle([...Array(52).keys()]); const props = all.slice(0, N * R); // wartosc = indeks: ranga*4+kolor
  const P = ty.map(t => ({ t, m: M, h: [] })); let start = 0;
  const pct = v => v / 51, ev = v => (N - 1) * pct(v); // oczekiwana wyplata w fazie 2 (z grubsza)
  for (let r = 0; r < R; r++) {
    const lot = props.slice(r * N, r * N + N).sort((a, b) => a - b); let bid = 0, lead = -1; const my = P.map(() => 0); let act = P.map((_, i) => i); let i = start;
    while (act.length > 1) {
      const p = P[i]; if (!act.includes(i)) { i = (i + 1) % N; continue; }
      let raise = false; const nb = bid + 1;
      if (p.m >= nb && lead !== i) {
        if (p.t === 's') { const diff = ev(lot[lot.length - 1]) - ev(lot[0]); raise = nb - (my[i] ? 1 : 0) <= diff * o.k + 0.5 && (act.length > 2 || nb <= diff * o.k + 0.5); }
        else if (p.t === 'p') raise = nb <= 1 + ((E.rnd() * 4) | 0);
        else raise = E.rnd() < 0.5;
      }
      if (lead === i) { i = (i + 1) % N; continue; }
      if (raise) { bid = nb; my[i] = nb; lead = i; }
      else { // pas: najnizsza
        p.h.push(lot.shift()); const b = my[i]; const back = o.ref === 'all' ? b : o.ref === 'half' ? Math.floor(b / 2) : o.ref === 'none' ? 0 : Math.max(0, b - 1); p.m -= b - back; act = act.filter(x => x !== i);
        if (act.length === 1) break;
      }
      i = (i + 1) % N;
    }
    const w = act[0]; P[w].h.push(lot.shift()); P[w].m -= my[w]; start = w;
  }
  // faza 2
  let chk = null; if (o.pay === 'chk') { chk = E.shuffle([...Array(13 * 2).keys()].map(x => x % 13)); }
  for (let r = 0; r < R; r++) {
    let pays = [...Array(N).keys()].map(k => N - 1 - k); if (chk) pays = chk.slice(r * N, r * N + N).sort((a, b) => b - a).map(x => x >= 9 ? 2 : x >= 4 ? 1 : 0);
    const play = P.map((p, i) => {
      if (p.t !== 's') { const k = (E.rnd() * p.h.length) | 0; return p.h[k]; }
      // mocny: Monte Carlo, wrogowie losowo ze swoich kamienic; koszt zuzycia karty = jej przyszla wartosc
      let best = p.h[0], bv = -1e9; const left = R - r;
      for (const c of p.h) { let g = 0; for (let t = 0; t < o.mc; t++) { const pl = P.map((q, j) => j === i ? c : q.h[(E.rnd() * q.h.length) | 0]); const rank = pl.filter(x => x > c).length; g += pays[rank]; }
        const fut = left > 1 ? (N - 1) * (p.h.filter(x => x < c).length) / Math.max(1, p.h.length - 1) * 0.5 : 0; const v = g / o.mc - fut * 0.6; if (v > bv) { bv = v; best = c; } }
      return best;
    });
    const ord = play.map((c, i) => [c, i]).sort((a, b) => b[0] - a[0]); ord.forEach(([c, i], k) => { P[i].m += pays[k]; P[i].h.splice(P[i].h.indexOf(c), 1); });
  }
  const sc = P.map(p => p.m), mx = Math.max(...sc), win = sc.map((s, i) => s === mx ? i : -1).filter(x => x >= 0);
  return { sc, win };
}
const a = process.argv; E.setSeed(7); const N = +a[2], ty = a[3].split(''), o = { ...DEF, ...(a[4] ? JSON.parse(a[4]) : {}) };
const W = ty.map(() => 0); let tie = 0, sum = ty.map(() => 0);
for (let g = 0; g < N; g++) { const rot = g % ty.length; const t2 = ty.slice(rot).concat(ty.slice(0, rot)); const r = game(t2, o); if (r.win.length > 1) tie++; r.win.forEach(w => W[(w + rot) % ty.length] += 1 / r.win.length); r.sc.forEach((s, i) => sum[(i + rot) % ty.length] += s); }
console.log(a[3], a[4] || '', 'wygrane', W.map(x => (100 * x / N).toFixed(0)).join('/'), 'remisy', (100 * tie / N).toFixed(0) + '%', 'zapalki', sum.map(x => (x / N).toFixed(1)).join('/'));
