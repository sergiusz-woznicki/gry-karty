// List w butelce: czyta gry/coop-klimat-muminki-list.txt, sprawdza graf i gra. node list.js N graczy [opcje: lights 4, smart 1, hand 9, up (o ile wyzsza proba)]
const fs = require('fs'), path = require('path'), E = require('./engine.js'), S = E.S, R = E.R;
const T = fs.readFileSync(path.join(__dirname, '../gry/coop-klimat-muminki-list.txt'), 'utf8').replace(/\r/g, '').split('\nHistoria\n')[1].split('\nIle wyszło')[0];
const SU = { '♣': 0, '♦': 1, '♥': 2, '♠': 3 }, G = {}; const rk = x => ({ J: 11, Q: 12, K: 13, A: 14 }[x] || +x);
const tst = s => { const m = s.match(/([♣♦♥♠])(\d+|[JQK])/); const it = {}; for (const x of s.matchAll(/([A-ZĄĆĘŁŃÓŚŹŻ]{2,}) [♣♦♥♠](\d+|[JQK])/g)) it[x[1]] = rk(x[2]); return { s: SU[m[1]], n: rk(m[2]), it }; };
for (const b of T.split(/\n(?=\d+\. )/)) { const m = b.match(/^\s*(\d+)\. /); if (!m) continue; const id = +m[1], g = G[id] = { id };
  g.items = [...b.matchAll(/Zapisz: ([A-ZĄĆĘŁŃÓŚŹŻ]+)\./g)].map(x => x[1]); g.dark = /^Zgaś światło/m.test(b) ? 1 : 0;
  let x; if ((x = b.match(/Dalej: (\d+)/))) g.next = +x[1];
  if ((x = b.match(/Próba: (.*?)\. Nikt: (\d+)\. Jeden: (\d+)\. Dwoje: (\d+)/))) { g.test = tst(x[1]); g.out = [+x[2], +x[3], +x[4]]; }
  if ((x = b.match(/Próba ostatnia: (.*?)\. Jeden/))) { g.test = tst(x[1]); g.final = 1; }
  if ((x = b.match(/Wybór: (.*)/))) g.ch = [...x[1].matchAll(/([^.]*?(?:\([^)]*\))?): (\d+)\./g)].map(y => ({ to: +y[2], test: /[♣♦♥♠]/.test(y[1]) ? tst(y[1]) : null })); }
// kontrola grafu
const seen = new Set(), go = i => { if (seen.has(i) || i === undefined) return; if (!G[i]) { console.log('BRAK', i); return; } seen.add(i); const g = G[i]; [g.next, ...(g.out || []), ...(g.ch || []).map(c => c.to), ...(g.id === 2 ? [12] : []), ...(g.final ? [64, 65, 66] : []), ...([64, 65, 66].includes(i) ? [67, 68] : [])].forEach(go); }; go(1);
const orphan = Object.keys(G).filter(i => !seen.has(+i)); console.log('paragrafow', Object.keys(G).length, 'nieosiagalne', orphan.join(' ') || 'brak');
for (const g of Object.values(G)) if (g.ch) for (const c of g.ch) if (c.test && JSON.stringify(G[c.to].test) !== JSON.stringify(c.test)) console.log('rozna proba', g.id, c.to, JSON.stringify(c.test), JSON.stringify(G[c.to].test));
function play(nP, o) {
  const d = E.shuffle(E.deck(2)), H = []; for (let p = 0; p < nP; p++) H.push(d.splice(0, o.hand)); let li = o.lights, lead = 0, wl = 1, ry = 1, tests = 0, res = [0, 0, 0], items = new Set(), path = [], vis = new Set(), hub = 0;
  const lvl = t => { let n = t.n; const c = Object.keys(t.it).filter(k => items.has(k)).map(k => t.it[k]); if (c.length) n = Math.min(...c) < t.n ? Math.min(...c) : Math.max(...c); return Math.min(n + o.up, 13); };
  const chance = t => { const n = lvl(t); let a = 0; for (const h of H) { const f = h.filter(c => S(c) === t.s); if (f.some(c => R(c) > n)) a++; } return a; };
  const trick = (t, keep) => { const n = lvl(t), L = []; for (let k = 0; k < nP; k++) { const p = (lead + k) % nP, h = H[p]; if (!h.length) continue; const f = h.filter(c => S(c) === t.s); let L2 = f.length ? f : h; const win = L2.filter(c => S(c) === t.s && R(c) > n).sort((a, b) => R(a) - R(b)), lo = L2.filter(c => !(S(c) === t.s && R(c) > n)).sort((a, b) => R(a) - R(b)); const have = L.some(x => x.w);
      let c; if (!o.smart) c = L2[Math.floor(E.rnd() * L2.length)]; else if (!f.length) { const cnt = s => h.filter(x => S(x) === s).length; c = h.slice().sort((a, b) => (R(a) - R(b)))[0]; } else if (have) c = lo.length ? lo[0] : win[0]; else if (win.length && lo.length) { const last = k === nP - 1; c = last || win[0] && R(win[0]) <= n + 3 || E.rnd() < .5 ? win[0] : lo[0]; } else c = win.length ? win[0] : lo[0];
      h.splice(h.indexOf(c), 1); L.push({ p, c, w: S(c) === t.s && R(c) > n }); }
    return L; };
  let id = 1, endv = 0;
  for (let step = 0; step < 200; step++) { const g = G[id]; path.push(id); vis.add(id); g.items.forEach(x => items.add(x)); if (g.dark && li > 0) li--;
    if (g.test) { tests++; let L = trick(g.test), w = L.filter(x => x.w).length; if (w === 0 && ry && o.ry !== 0 && L.some(x => H[x.p].some(c => S(c) === g.test.s && R(c) > lvl(g.test)))) { ry = 0; for (const x of L) { const f = H[x.p].filter(c => S(c) === g.test.s && R(c) > lvl(g.test)).sort((a, b) => R(a) - R(b)); H[x.p].push(x.c); if (f.length && !L.some(y => y.w)) { H[x.p].splice(H[x.p].indexOf(f[0]), 1); x.w = 1; x.c = f[0]; } else H[x.p].splice(H[x.p].indexOf(x.c), 1); } w = L.filter(x => x.w).length; } let k = Math.min(w, 2); if (k === 0 && wl && o.wl !== 0) { wl = 0; k = 1; } res[k]++; lead = (lead + 1) % nP;
      if (g.final) { if (k && li < o.lights) li++; id = li >= 4 ? 64 : li ? 65 : 66; path.push(id); endv = id; break; } id = g.out[k]; continue; }
    if (g.id === 2) { if (hub === 2) { id = 12; continue; } hub++; }
    if (g.ch) { let av = g.ch.filter(c => !(g.id === 2 && vis.has(c.to))); let b = av[0], bv = -99; for (const c of av) { const v = o.smart ? (c.test ? Math.min(chance(c.test), 1) * 2 + (chance(c.test) > 1 ? .4 : 0) : -.3) + E.rnd() * 1.2 : E.rnd(); if (v > bv) { bv = v; b = c; } } id = b.to; continue; }
    id = g.next; }
  return { li, endv, tests, res, buka: items.has('BUKA'), kart: H.reduce((a, h) => a + h.length, 0) / nP, vis: vis.size };
}
const a = process.argv, N = +a[2] || 2000, nP = +a[3] || 2, o = { lights: 4, smart: 1, hand: [9, 9, 9, 8, 7][nP], up: nP > 2 ? 1 : 0, ...(a[4] ? JSON.parse(a[4]) : {}) }; E.setSeed(4);
const e = {}, r = [0, 0, 0]; let t = 0, b = 0, k = 0, v = 0; for (let i = 0; i < N; i++) { const x = play(nP, o); e[x.endv] = (e[x.endv] || 0) + 1; t += x.tests; x.res.forEach((y, j) => r[j] += y); b += x.buka; k += x.kart; v += x.vis; }
const pc = x => (100 * x / N).toFixed(0) + '%'; console.log(nP, 'os', a[4] || '', 'zakonczenia', Object.keys(e).map(q => q + ' ' + pc(e[q])).join(', '), 'z Buka', pc(b), 'prob', (t / N).toFixed(1), 'nikt/jeden/dwoje', r.map(x => (100 * x / t).toFixed(0)).join('/'), 'kart zostalo', (k / N).toFixed(1), 'paragrafow', (v / N).toFixed(0));
