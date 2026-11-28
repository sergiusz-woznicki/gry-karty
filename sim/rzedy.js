// Trzy rzedy (open-face Chinese poker z rynkiem). node rzedy.js N typy [opcje]; typy s mocny p prosty r losowy
// opcje: mk 4 (rynek odkrytych; 0 = dobierasz w ciemno), start 0 (ile kart na start w ciemno, rozkladasz od razu), roll 40, bonus 0 (za 3/3 rzedy)
const E = require('./engine.js'); const { S, R } = E;
const DEF = { mk: 4, start: 0, roll: 40, bonus: 0, deals: 4 };
function ev5(cs) { const r = cs.map(R).sort((a, b) => b - a), s = cs.map(S); const cnt = {}; r.forEach(x => cnt[x] = (cnt[x] || 0) + 1);
  const g = Object.entries(cnt).map(([k, v]) => [v, +k]).sort((a, b) => b[0] - a[0] || b[1] - a[1]); const fl = s.every(x => x === s[0]);
  let u = [...new Set(r)]; let st = 0; if (u.length === 5) { if (u[0] - u[4] === 4) st = u[0]; else if (u.join() === '14,5,4,3,2') st = 5; }
  if (st && fl) return [8, st]; if (g[0][0] === 4) return [7, g[0][1], g[1][1]]; if (g[0][0] === 3 && g[1][0] === 2) return [6, g[0][1], g[1][1]];
  if (fl) return [5, ...r]; if (st) return [4, st]; if (g[0][0] === 3) return [3, ...g.map(x => x[1])]; if (g[0][0] === 2 && g[1][0] === 2) return [2, ...g.map(x => x[1])];
  if (g[0][0] === 2) return [1, ...g.map(x => x[1])]; return [0, ...r]; }
function ev3(cs) { const r = cs.map(R).sort((a, b) => b - a); if (r[0] === r[2]) return [3, r[0]]; if (r[0] === r[1]) return [1, r[0], r[2]]; if (r[1] === r[2]) return [1, r[1], r[0]]; return [0, ...r]; }
const cmp = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) { const x = a[i] || 0, y = b[i] || 0; if (x !== y) return x - y; } return 0; };
const CAP = [3, 5, 5];
function evalRows(rw) { const f = ev3(rw[0]), m = ev5(rw[1]), b = ev5(rw[2]); const foul = cmp(m, b) > 0 || cmp(f, m) > 0; return { f, m, b, foul }; }
// szacunek: dopelnij losowo z niewidzianych, ulozenie bez zmian, ocena kategorii
function rollout(rw, unseen, o) { let tot = 0; for (let t = 0; t < o.roll; t++) { const u = E.shuffle(unseen.slice()); let k = 0; const x = rw.map((r, i) => r.concat(u.slice(k, k += CAP[i] - r.length))); const e = evalRows(x);
    tot += e.foul ? -4 : (e.f[0] * 1.2 + (e.f[0] === 0 ? (e.f[1] - 10) * .08 : (e.f[1] - 8) * .1) + e.m[0] * .7 + e.b[0] * .5 + (e.m[1] - 8) * .03); } return tot / o.roll; }
function choose(p, mk, unseen, o) { // zwraca [indeks karty z rynku, rzad]
  const opts = []; mk.forEach((c, ci) => p.rw.forEach((r, ri) => { if (r.length < CAP[ri]) opts.push([ci, ri]); }));
  if (p.t === 'r') return opts[(E.rnd() * opts.length) | 0];
  if (p.t === 'w') { const oo = { ...o, roll: 5 }; let best = null, bv = -1e9; for (const [ci, ri] of opts) { const rw = p.rw.map((r, i) => i === ri ? r.concat(mk[ci]) : r); const v = rollout(rw, unseen.filter(x => x !== mk[ci]), oo); if (v > bv) { bv = v; best = [ci, ri]; } } return best; }
  if (p.t === 'p') { let best = null, bv = -1e9; for (const [ci, ri] of opts) { const c = mk[ci], r = p.rw[ri]; let v = r.filter(x => R(x) === R(c)).length * 3 + (ri === 2 ? 1 : ri === 1 ? .5 : 0) + R(c) * .02 * (ri === 0 ? -1 : 1) + E.rnd() * .5; if (ri === 0 && r.filter(x => R(x) === R(c)).length === 0 && R(c) > 11) v -= 1; if (v > bv) { bv = v; best = [ci, ri]; } } return best; }
  let best = null, bv = -1e9; for (const [ci, ri] of opts) { const rw = p.rw.map((r, i) => i === ri ? r.concat(mk[ci]) : r); const un = unseen.filter(x => x !== mk[ci]); const v = rollout(rw, un, o); if (v > bv) { bv = v; best = [ci, ri]; } } return best; }
function deal(ty, o, sc) {
  const N = ty.length, d = E.shuffle(E.deck(2)); const P = ty.map(t => ({ t, rw: [[], [], []] }));
  const seen = new Set(); const unseenFor = () => d.filter(c => !seen.has(c));
  if (o.start) for (const p of P) { const h = d.splice(0, o.start); h.sort((a, b) => R(b) - R(a)); for (const c of h) { seen.add(c); // rozklad startu: mocny tez rolloutem po kolei
      const [_, ri] = choose(p, [c], d.filter(x => !h.includes(x)), o); p.rw[ri].push(c); } }
  const mk = []; const fill = () => { while (mk.length < Math.max(1, o.mk) && d.length) { const c = d.shift(); mk.push(c); seen.add(c); } };
  let left = P.reduce((a, p) => a + 13 - p.rw.flat().length, 0), i = 0;
  while (left > 0) { const p = P[i % N]; i++; if (p.rw.flat().length >= 13) continue; fill(); const un = d.filter(c => !seen.has(c));
    const [ci, ri] = choose(p, mk, o.mk ? un.concat([]) : un, o); p.rw[ri].push(mk.splice(ci, 1)[0]); left--; }
  const ev = P.map(p => evalRows(p.rw)); const pts = P.map(() => 0);
  for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) { let wa = 0, wb = 0; const A = ev[a], B = ev[b];
    for (const k of ['f', 'm', 'b']) { let c; if (A.foul && B.foul) c = 0; else if (A.foul) c = -1; else if (B.foul) c = 1; else c = cmp(A[k], B[k]); if (c > 0) wa++; else if (c < 0) wb++; }
    if (o.bonus && wa === 3) wa += o.bonus; if (o.bonus && wb === 3) wb += o.bonus; pts[a] += wa; pts[b] += wb; }
  pts.forEach((x, k) => sc[k] += x); return ev.map(e => e.foul);
}
const a = process.argv; E.setSeed(5); const G = +a[2], ty = a[3].split(''), o = { ...DEF, ...(a[4] ? JSON.parse(a[4]) : {}) };
const W = ty.map(() => 0), F = ty.map(() => 0); let tie = 0;
for (let g = 0; g < G; g++) { const rot = g % ty.length, t2 = ty.slice(rot).concat(ty.slice(0, rot)); const sc = t2.map(() => 0); for (let k = 0; k < o.deals; k++) { const f = deal(t2, o, sc); f.forEach((x, j) => F[(j + rot) % ty.length] += x); }
  const mx = Math.max(...sc), w = sc.map((s, j) => s === mx ? j : -1).filter(x => x >= 0); if (w.length > 1) tie++; w.forEach(j => W[(j + rot) % ty.length] += 1 / w.length); }
console.log(a[3], a[4] || '', 'wygrane', W.map(x => (100 * x / G).toFixed(0)).join('/'), 'remisy', (100 * tie / G).toFixed(0) + '%', 'spalone rece', F.map(x => (100 * x / G / o.deals).toFixed(0) + '%').join('/'));
