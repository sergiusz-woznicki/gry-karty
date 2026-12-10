// Półbrydż porównawczy: nadróbki nie szkodzą, a wynik liczy się względem karty (wyrównanie za punkty).
// node polbrydz-por.js dane N seed pkt XY > plik.jsonl   pkt: P11 (półbrydż), Z0 (nadróbki nic), Z1 (nadróbka 1 pkt rozgrywającemu), ...
//   gracze: X mocny, Y średni (mało losowań), o / m / n początkujący (odważny, średni, ostrożny). Każde rozdanie dwa razy, z zamienionymi graczami.
// node polbrydz-por.js analiza plik.jsonl ...   wyrównania, los, szanse lepszego gracza w serii
const E = require('./engine.js'), C = require('./comp.js'); const { S, R } = E; const fs = require('fs');
const sc = {
  P11: C.SC.P11,
  Z0: (K, t) => t >= K ? [2 * K, 0] : [0, 4 * (K - t)],
  Z1: (K, t) => t >= K ? [2 * K + t - K, 0] : [0, 4 * (K - t)],
  G5: (K, t) => t >= K ? [2 * K + t - K + (K >= 6 ? 5 : 0), 0] : [0, 4 * (K - t)],
  G5s: (K, t) => t >= K ? [2 * K + t - K + (K === 8 ? 10 : K >= 6 ? 5 : 0), 0] : [0, 4 * (K - t)],
  G50: (K, t) => t >= K ? [2 * K + (K >= 6 ? 5 : 0), 0] : [0, 4 * (K - t)],
  G10: (K, t) => t >= K ? [2 * K + t - K + (K === 8 ? 20 : K >= 6 ? 10 : 0), 0] : [0, 4 * (K - t)],
  Z5: (K, t) => t >= K ? [2 * K + t - K, 0] : [0, 5 * (K - t)],
  Z3: (K, t) => t >= K ? [2 * K + t - K, 0] : [0, 3 * (K - t)],
};
const PH = h => h.reduce((a, c) => a + Math.max(0, R(c) - 10), 0);
const pkt = h => { const n = [0, 0, 0, 0]; h.forEach(c => n[S(c)]++); let b = 0; for (let s = 0; s < 4; s++) { let v = 2 * Math.max(0, n[s] - 3); for (let t = 0; t < 4; t++) if (t !== s) v += Math.max(0, 3 - n[t]); b = Math.max(b, v); } return PH(h) + b; };
module.exports = { sc, PH, pkt };
if (require.main === module) {
  const [, , mode, ...a] = process.argv;
  if (mode === 'dane') {
    const [N, sd, w, gr] = a; C.setGreedy(w !== 'P11');
    for (let i = 0; i < +N; i++) {
      E.setSeed(+sd * 1000003 + i); const g = C.DV.open8(); const out = [];
      for (let k = 0; k < (gr[0] === gr[1] ? 1 : 2); k++) {
        E.setSeed(+sd * 7 + i * 13 + k); const ty = k ? [gr[1], gr[0]] : [gr[0], gr[1]];
        const r = C.playDeal(ty, g.hands, g.dead, g.T, g.K, sc[w], i & 1, 24);
        out.push({ n: r.p[0] - r.p[1], d: r.a ? r.a.decl : -1, K: r.a ? r.a.K : 0, s: r.a ? r.a.s : 0, t: r.t || 0 });
      }
      console.log(JSON.stringify({ w, gr, ph: g.hands.map(PH), pk: g.hands.map(pkt), r: out }));
    }
  } else if (mode === 'norma') { // bez licytacji: gra ten, kto ma wiecej pkt, w swoim najlepszym kolorze; liczy sie liczba lew wzgledem normy (regresja na punktach)
    const [N, sd, gr] = a; const ob = []; C.setGreedy(true); const lew = (K, t) => [t, 0];
    const best = h => { const n = [0, 0, 0, 0]; h.forEach(c => n[S(c)]++); let b = 0; for (let s = 1; s < 4; s++) if (n[s] >= n[b]) b = s; return b; };
    for (let i = 0; i < +N; i++) { E.setSeed(+sd * 1000003 + i); const g = C.DV.open8(), p = g.hands.map(pkt); const d = p[0] === p[1] ? i & 1 : p[0] > p[1] ? 0 : 1;
      for (let k = 0; k < 2; k++) { const ty = k ? [gr[1], gr[0]] : [gr[0], gr[1]]; const st = C.mkState(g.hands, g.dead, best(g.hands[d]), 5, d, 8, d); const ut = (x, tm) => tm === d ? x.tricks[d] : -x.tricks[d];
        while (st.done < 8) { const q = st.turn; E.applyCard(st, q, ty[q] === 'X' ? E.mcPlay(st, q, 24, ut) : ty[q] === 'Y' ? E.mcPlay(st, q, 3, ut) : E.heur(st, q)); }
        ob.push({ t: st.tricks[d], a: p[d], b: p[1 - d], sg: (k ? 1 : 0) === d ? 1 : -1 }); } }
    const n = ob.length, av = f => ob.reduce((q, o) => q + f(o), 0) / n, x = o => o.a - o.b, mx = av(x), mt = av(o => o.t); const b = av(o => (x(o) - mx) * (o.t - mt)) / av(o => (x(o) - mx) ** 2);
    const v = ob.map(o => o.sg * (o.t - mt - b * (x(o) - mx))), m = v.reduce((q, w) => q + w, 0) / n, s = Math.sqrt(v.reduce((q, w) => q + (w - m) ** 2, 0) / n);
    const win = r => { let w = 0; for (let i = 0; i < 20000; i++) { let t = 0; for (let j = 0; j < r; j++) t += v[(E.rnd() * n) | 0]; w += t > 0 ? 1 : 0; } return (w / 200).toFixed(0); };
    console.log('norma bez licytacji', gr, 'lew', mt.toFixed(2), 'nachyl', b.toFixed(2), 'śr', m.toFixed(2), 'sd', s.toFixed(2), 'śr/sd', (m / s).toFixed(3), 'wygrane w 4/8/12:', win(4), win(8), win(12));
  } else if (mode === 'progi') { // ile licytowac: node polbrydz-por.js progi pliki z "teoria.js punkty-dane" (lewy przy grze o maks. lew)
    const B = {}; let reg = 0, n = 0, std = 0, max = 0, RE = +(process.env.OD6 || 20);
    for (const f of a) for (const l of fs.readFileSync(f, 'utf8').trim().split('\n')) { const x = JSON.parse(l), c = [0, 0, 0, 0]; x.h.forEach(q => c[S(q)]++);
      const p = PH(x.h) + 2 * Math.max(0, c[x.s] - 3) + c.reduce((q, w, i) => q + (i === x.s ? 0 : Math.max(0, 3 - w)), 0), net = [4, 5, 6, 7, 8].map(K => { const q = sc.G5(K, x.atu.t); return q[0] - q[1]; });
      (B[p] = B[p] || []).push(net); if (p >= 10) { n++; const k = Math.min(8, Math.floor(p / 5) + 2); std += net[k - 4]; reg += net[(p >= RE ? (p >= 30 ? 7 : 6) : 4) - 4]; } }
    for (const p of Object.keys(B)) console.log(p.padStart(3), String(B[p].length).padStart(5), [0, 1, 2, 3, 4].map(k => (B[p].reduce((q, w) => q + w[k], 0) / B[p].length).toFixed(1)).join(' / '));
    console.log('przelicznik półbrydża', (std / n).toFixed(2), '| do', RE - 1, 'pkt 4, od', RE, '6, od 30 7:', (reg / n).toFixed(2));
  } else if (mode === 'analiza') {
    const grp = {}; for (const f of a) for (const l of fs.readFileSync(f, 'utf8').trim().split('\n')) { const x = JSON.parse(l); (grp[x.w + ' ' + x.gr] = grp[x.w + ' ' + x.gr] || []).push(x); }
    const reg = (xs, ys) => { const n = xs.length, mx = xs.reduce((p, q) => p + q, 0) / n, my = ys.reduce((p, q) => p + q, 0) / n; let xy = 0, xx = 0, yy = 0; for (let i = 0; i < n; i++) { xy += (xs[i] - mx) * (ys[i] - my); xx += (xs[i] - mx) ** 2; yy += (ys[i] - my) ** 2; } return [xy / xx, xy / Math.sqrt(xx * yy)]; };
    for (const k of Object.keys(grp).sort()) {
      const G = grp[k], obs = []; // z punktu widzenia gracza 1 (lepszego)
      for (const x of G) x.r.forEach((q, j) => { const me = j ? 1 : 0; obs.push({ v: me ? -q.n : q.n, dp: x.ph[me] - x.ph[1 - me], dk: x.pk[me] - x.pk[1 - me], q, me }); });
      const ks = {}; let ex = 0, ov = 0, dn = 0, ps = 0; for (const o of obs) { if (!o.q.K) { ps++; continue; } ks[o.q.K] = (ks[o.q.K] || 0) + 1; o.q.t === o.q.K ? ex++ : o.q.t > o.q.K ? ov++ : dn++; }
      const r1 = reg(obs.map(o => o.dp), obs.map(o => o.v)), r2 = reg(obs.map(o => o.dk), obs.map(o => o.v));
      const pct = z => (100 * z / obs.length).toFixed(0);
      console.log('\n' + k, 'rozdań', obs.length, '| K', Object.entries(ks).map(([q, n]) => q + ':' + pct(n)).join(' '), '| dokł/nad/wpadka/pas', pct(ex), pct(ov), pct(dn), pct(ps), '| PH: nachyl. ' + r1[0].toFixed(2) + ' kor ' + r1[1].toFixed(2) + ' | pkt: ' + r2[0].toFixed(2) + ' kor ' + r2[1].toFixed(2));
      const eta = (f, nm) => { const v = obs.map(f), m = v.reduce((p, q) => p + q, 0) / v.length, sd = Math.sqrt(v.reduce((p, q) => p + (q - m) ** 2, 0) / v.length);
        const win = n => { let w = 0; for (let i = 0; i < 20000; i++) { let t = 0; for (let j = 0; j < n; j++) t += v[(E.rnd() * v.length) | 0]; w += t > 0 ? 1 : t === 0 ? .5 : 0; } return (w / 200).toFixed(0); };
        console.log('  ' + nm.padEnd(26), 'śr', m.toFixed(2), 'sd', sd.toFixed(2), 'śr/sd', (m / sd).toFixed(3), 'wygrane w 4/8/12:', win(4), win(8), win(12)); };
      eta(o => o.v, 'bez wyrównania');
      for (const b of [.5, .75, 1]) eta(o => o.v - b * o.dp, 'PH x ' + b);
      eta(o => o.v - Math.trunc(o.dp / 2), 'PH / 2 w dół');
      for (const b of [.5, .75, 1]) eta(o => o.v - b * o.dk, 'pkt x ' + b);
      eta(o => o.v - r2[0] * o.dk, 'pkt optymalnie');
      // slabsza karta (mniej PH o 4+): jak czesto wygrywa rozdanie; do 50 z wyrownaniem i bez
      const sl = G.flatMap(x => x.r.map(q => ({ d: x.ph[0] - x.ph[1], n: q.n }))).filter(x => Math.abs(x.d) >= 4), wg = (f) => (100 * sl.filter(x => f(x) * Math.sign(x.d) < 0).length / sl.length).toFixed(0);
      const do50 = wy => { let w = 0, len = 0; for (let i = 0; i < 10000; i++) { let p = 0, q = 0, n = 0; while (p < 50 && q < 50 && n < 99) { const o = obs[(E.rnd() * obs.length) | 0], a = sc[k.split(' ')[0]](o.q.K, o.q.t), me = o.q.d === o.me; if (o.q.K) { p += me ? a[0] : a[1]; q += me ? a[1] : a[0]; } if (wy) o.dp < 0 ? p -= o.dp : q += o.dp; n++; } w += p > q ? 1 : p === q ? .5 : 0; len += n; } return (w / 100).toFixed(0) + '% (' + (len / 10000).toFixed(1) + ' rozd.)'; };
      console.log('  słabsza karta (4+ PH mniej) lepsza w rozdaniu: ' + wg(x => x.n) + '%, z wyrównaniem ' + wg(x => x.n - x.d) + '% | do 50: ' + do50(0) + ', z wyrównaniem ' + do50(1));
    }
  }
}
