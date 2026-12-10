// Półbrydż porównawczy: od ilu pkt przebić 5, gdy przeciwnik (10-19 pkt) gra 4 w starszym kolorze niż mój?
// node polbrydz-por-5.js N seed [maks. moich pkt] > plik.jsonl ; node polbrydz-por-5.js analiza pliki   (punktacja G5, obaj mocni, netto z mojej strony; "on 5" = przebija moje 5 swoim 5)
const E = require('./engine.js'), C = require('./comp.js'), { sc, PH } = require('./polbrydz-por.js'); const { S } = E, fs = require('fs');
const best = h => { const n = [0, 0, 0, 0]; h.forEach(c => n[S(c)]++); let b = [-1, 0]; for (let s = 0; s < 4; s++) { let v = 2 * Math.max(0, n[s] - 3); for (let t = 0; t < 4; t++) if (t !== s) v += Math.max(0, 3 - n[t]); if (n[s] === Math.max(...n) && v >= b[0]) b = [v, s]; } return [PH(h) + b[0], b[1]]; };
const a = process.argv.slice(2);
if (a[0] === 'analiza') {
  const B = {}; for (const f of a.slice(1)) for (const l of fs.readFileSync(f, 'utf8').trim().split('\n')) { const x = JSON.parse(l); (B[x.p] = B[x.p] || []).push(x.v); }
  const row = (nm, v) => { const m = k => v.reduce((q, w) => q + w[k], 0) / v.length, d = v.map(w => w[1] - w[0]), md = m(1) - m(0), se = Math.sqrt(d.reduce((q, w) => q + (w - md) ** 2, 0) / d.length / d.length); console.log(String(nm).padEnd(6), String(v.length).padStart(5), '| pas', m(0).toFixed(1), '| 5:', m(1).toFixed(1), '| 6:', m(2).toFixed(1), '| on 5:', m(3).toFixed(1), '| 5 - pas', md.toFixed(1), '+/-', (2 * se).toFixed(1)); };
  for (const p of Object.keys(B)) row(p, B[p]);
} else {
  C.setGreedy(true); let n = 0;
  for (let i = 0; n < +a[0]; i++) {
    E.setSeed(+a[1] * 1000003 + i); const g = C.DV.open8(), [p, s] = best(g.hands[0]), [q, z] = best(g.hands[1]);
    if (p > +(a[2] || 99) || q < 10 || q > 19 || z <= s) continue; n++;
    const play = (K, tr, d) => { const st = C.mkState(g.hands, g.dead, tr, K, d, 8, d), net = x => { const r = sc.G5(x.K, x.tricks[d]); return r[0] - r[1]; }, ut = (x, tm) => tm === d ? net(x) : -net(x); while (st.done < 8) E.applyCard(st, st.turn, E.mcPlay(st, st.turn, 24, ut)); return d ? -net(st) : net(st); };
    console.log(JSON.stringify({ p, q, v: [play(4, z, 1), play(5, s, 0), play(6, s, 0), play(5, z, 1)] }));
  }
}
