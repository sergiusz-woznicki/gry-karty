// Ratunek klimatycznych solo: Scoundrel, Area 52, Gridcannon. Oryginal vs zmiany zasad, mocny (rollouty) vs prosty (zachlanny).
// node ratunek.js scoundrel N [opcje JSON]   opcje: peek (ile kart talii odkrytych), bag (plecak 1), room (karty w pokoju), take (ile rozpatrujesz)
const E = require('./engine.js');
const a = process.argv, G = a[2], N = +a[3] || 200, O = a[4] ? JSON.parse(a[4]) : {};
E.setSeed(+O.seed || 7);
const pct = (x, n) => (100 * x / n).toFixed(0) + '%';

// ===================== SCOUNDREL =====================
// karta {k: 'm'|'w'|'p', v}
function scDeck() { const d = []; for (let s = 0; s < 2; s++) for (let v = 2; v <= 14; v++) d.push({ k: 'm', v }); for (let v = 2; v <= 10; v++) d.push({ k: 'w', v }, { k: 'p', v }); return E.shuffle(d); }
const scClone = s => ({ life: s.life, w: s.w, last: s.last, deck: s.deck.slice(), room: s.room.slice(), skipped: s.skipped, bag: s.bag.slice(), potUsed: false });
function scEval(s, o) { // ocena stanu: zycie + uzytecznosc broni + plecak
  if (s.life <= 0) return -1000;
  const eff = s.w ? Math.min(s.w, s.last ? s.last - 1 : 14) : 0;
  return s.life + 0.9 * eff + s.bag.reduce((a, b) => a + (b.k === 'w' ? 0.5 : 0.6) * b.v, 0);
}
// wszystkie zakonczenia rozpatrzenia pokoju: lista stanow
function scEnds(s, o) {
  const out = [], take = s.deck.length ? o.take : s.room.length;
  const rec = (st, done, usedBag) => {
    if (st.life <= 0) { out.push(st); return; }
    if (done === take || !st.room.length) { st.potUsed = false; out.push(st); return; }
    if (!usedBag) for (let j = 0; j < st.bag.length; j++) { const b = st.bag[j], t = scClone(st); t.potUsed = st.potUsed; t.bag.splice(j, 1); if (b.k === 'w') { t.w = b.v; t.last = 0; } else if (!t.potUsed) { t.life = Math.min(o.life || 20, t.life + b.v); t.potUsed = true; } rec(t, done, true); }
    for (let i = 0; i < st.room.length; i++) { const c = st.room[i];
      const base = () => { const t = scClone(st); t.potUsed = st.potUsed; t.room.splice(i, 1); return t; };
      if (c.k === 'w') { const t = base(); t.w = c.v; t.last = 0; rec(t, done + 1, usedBag); if (st.bag.length < (o.bag || 0)) { const u = base(); u.bag.push(c); rec(u, done + 1, usedBag); } }
      else if (c.k === 'p') { const t = base(); if (!t.potUsed) { t.life = Math.min(o.life || 20, t.life + c.v); t.potUsed = true; } rec(t, done + 1, usedBag); if (st.bag.length < (o.bag || 0)) { const u = base(); u.bag.push(c); rec(u, done + 1, usedBag); } }
      else { const t = base(); t.life -= c.v; rec(t, done + 1, usedBag);
        if (st.w && (!st.last || c.v <= st.last)) { const u = base(); u.life -= Math.max(0, c.v - st.w); u.last = c.v; rec(u, done + 1, usedBag); } } }
  };
  rec(scClone(s), 0, false); return out;
}
function scFill(s, o) { while (s.room.length < o.room && s.deck.length) s.room.push(s.deck.shift()); }
function scGreedy(s, o) { // zwraca nastepny stan (z uzupelnionym pokojem)
  const ends = scEnds(s, o); let b = ends[0], bv = -1e9; for (const e of ends) { const v = scEval(e, o); if (v > bv) { bv = v; b = e; } }
  if (!s.skipped && s.deck.length) { const dmg = s.room.filter(c => c.k === 'm').reduce((x, c) => x + c.v, 0); if (bv < scEval(s, o) - 12 && dmg > 18) { const t = scClone(s); t.deck.push(...t.room); t.room = []; t.skipped = true; scFill(t, o); return t; } }
  b.skipped = false; scFill(b, o); return b;
}
function scRun(s, o, pol) { for (let t = 0; t < 60; t++) { if (s.life <= 0) return -(s.deck.length + s.room.length); if (!s.room.length && !s.deck.length) return s.life; s = pol(s, o); } return 0; }
function scStrong(M, K) { return (s, o) => {
  const ends = scEnds(s, o).map(e => (e.skipped = false, e)); if (!s.skipped && s.deck.length) { const t = scClone(s); t.deck.push(...t.room); t.room = []; t.skipped = true; ends.push(t); }
  // unikalne, top K wg oceny
  const seen = new Map(); for (const e of ends) { const k = [e.life, e.w, e.last, e.bag.map(c => c.k + c.v).sort().join(), e.room.map(c => c.k + c.v).sort().join(), e.skipped].join('|'); if (!seen.has(k)) seen.set(k, e); }
  let cand = [...seen.values()].sort((x, y) => scEval(y, o) - scEval(x, o)).slice(0, K);
  const pk = o.peek || 0; let best = cand[0], bv = -1e9;
  for (const e of cand) { let sum = 0;
    for (let m = 0; m < M; m++) { const t = scClone(e); t.potUsed = false; const known = t.skipped ? 0 : Math.max(0, pk - 0); const fixed = t.deck.splice(0, Math.min(known, t.deck.length)); E.shuffle(t.deck); t.deck = fixed.concat(t.deck); scFill(t, o); const r = scRun(t, o, scGreedy); sum += r > 0 ? 50 + r : r; }
    if (sum > bv) { bv = sum; best = e; } }
  best = scClone(best); best.skipped = best.skipped && best.room.length === 0 ? true : false; if (!best.room.length && best.deck.length && best.skipped) { scFill(best, o); best.skipped = true; } else scFill(best, o); return best; }; }
function scoundrel() {
  const o = { room: 4, take: 3, peek: 0, bag: 0, ...O };
  let ws = 0, wg = 0, ls = 0, lg = 0, both = 0;
  for (let g = 0; g < N; g++) { const d = scDeck(); const st = () => { const s = { life: o.life || 20, w: 0, last: 0, deck: d.slice(), room: [], skipped: false, bag: [] }; scFill(s, o); return s; };
    // podglad: mocny zna 'peek' kart talii (zawsze odkryte), prosty tez, ale nie liczy
    const r1 = Math.max(0, scRun(st(), o, scStrong(+O.M || 6, +O.K || 6))), r2 = Math.max(0, scRun(st(), o, scGreedy));
    if (r1) { ws++; ls += r1; } if (r2) { wg++; lg += r2; } if (r1 && r2) both++; }
  console.log('scoundrel', JSON.stringify(o), 'mocny', pct(ws, N), 'sr zycie', (ls / Math.max(1, ws)).toFixed(1), '| prosty', pct(wg, N), (lg / Math.max(1, wg)).toFixed(1));
}

if (G === 'scoundrel') scoundrel();
// ===================== AREA 52 =====================
// opcje: ord (sam wybierasz kolejnosc trzech obcych), see (nastepna trojka odkryta), tab (obroncy na stole)
function a52Opts(tab, al) { const o = [];
  for (let i = 0; i < tab.length; i++) for (let j = i + 1; j < tab.length; j++) if (tab[i].v + tab[j].v === al.v) o.push({ t: 'd', i, j });
  for (let i = 0; i < tab.length; i++) if (tab[i].v > al.v && tab[i].red !== al.red) o.push({ t: 's', i });
  for (let i = 0; i < tab.length; i++) o.push({ t: 'x', i }); return o; }
function a52Do(g, o, al) { if (o.t !== 'x') g.kills++;
  if (o.t === 'd') { g.disc.push(al); if (g.wave2) { const rm = [o.i, o.j].filter(k => g.tab[k].red === al.red).sort((a, b) => b - a); for (const k of rm) g.disc.push(g.tab.splice(k, 1)[0]); } }
  else if (o.t === 's') { g.disc.push(g.tab[o.i]); g.tab[o.i] = al; }
  else { g.disc.push(g.tab.splice(o.i, 1)[0]); g.ali.push(al); } }
function a52Sc(g, al, x) { return x.t === 'd' ? 100 - (g.wave2 ? [x.i, x.j].filter(k => g.tab[k].red === al.red).length * 30 : 0) - Math.max(g.tab[x.i].v, g.tab[x.j].v) : x.t === 's' ? 50 - g.tab[x.i].v + al.v * .5 : -g.tab[x.i].v; }
function a52Heur(g) { const L = g.ord ? g.pend.length : 1; let b = null, bv = -1e9; for (let ai = 0; ai < L; ai++) for (const x of a52Opts(g.tab, g.pend[ai])) { const v = a52Sc(g, g.pend[ai], x); if (v > bv) { bv = v; b = { ai, x }; } } return b; }
const a52Clone = g => ({ tab: g.tab.slice(), def: g.def.slice(), ali: g.ali.slice(), disc: g.disc.slice(), wave2: g.wave2, kills: g.kills, pend: g.pend.slice(), ord: g.ord, see: g.see, T: g.T });
function a52Step(g, pol) { // jeden obcy; zwraca wynik albo null
  if (!g.pend.length) {
    while (g.tab.length < g.T && g.def.length) g.tab.push(g.def.shift());
    if (!g.ali.length) { if (g.wave2) return g.def.length + g.tab.length; g.wave2 = true; g.ali = E.shuffle(g.disc.slice()); g.disc = []; if (!g.ali.length) return g.def.length + g.tab.length; }
    g.pend = g.ali.splice(0, 3); }
  if (!g.tab.length) return 0;
  const m = pol(g); const al = g.pend.splice(m.ai, 1)[0]; a52Do(g, m.x, al); return null; }
function a52Run(g, pol) { for (let t = 0; t < 600; t++) { const r = a52Step(g, pol); if (r !== null) return r; } return 0; }
function a52Strong(M) { return g => { const L = g.ord ? g.pend.length : 1, mv = []; for (let ai = 0; ai < L; ai++) for (const x of a52Opts(g.tab, g.pend[ai])) mv.push({ ai, x });
  if (mv.length === 1) return mv[0]; const sc = mv.map(() => 0);
  for (let m = 0; m < M; m++) { const base = a52Clone(g); const keep = base.see ? base.ali.splice(0, 3) : []; E.shuffle(base.ali); base.ali = keep.concat(base.ali); E.shuffle(base.def);
    mv.forEach((v, k) => { const h = a52Clone(base); const al = h.pend.splice(v.ai, 1)[0]; a52Do(h, v.x, al); const r = a52Run(h, a52Heur); sc[k] += r > 0 ? 1 : 0; }); }
  const hb = a52Heur(g); mv.forEach((v, k) => { sc[k] += 1e-3 * (a52Sc(g, g.pend[v.ai], v.x) + 200); if (v.ai === hb.ai && JSON.stringify(v.x) === JSON.stringify(hb.x)) sc[k] += 0.5; });
  return mv[sc.indexOf(Math.max(...sc))]; }; }
function a52Deal(o) { const def = [], ali = []; for (const red of [0, 1]) for (let s = 0; s < 2; s++) for (let v = 1; v <= 13; v++) (red ? ali : def).push({ v, red }); E.shuffle(def); E.shuffle(ali); return { tab: [], def, ali, disc: [], wave2: false, kills: 0, pend: [], ord: o.ord, see: o.see, T: o.tab }; }
function area52() { const o = { ord: 0, see: 0, tab: 6, ...O }; let ws = 0, wg = 0;
  for (let g = 0; g < N; g++) { const d = a52Deal(o); if (a52Run(a52Clone(d), a52Strong(+O.M || 10)) > 0) ws++; if (a52Run(a52Clone(d), a52Heur) > 0) wg++; }
  console.log('area52', JSON.stringify(o), 'mocny', pct(ws, N), '| prosty', pct(wg, N)); }
if (G === 'area52') area52();
// ===================== GRIDCANNON =====================
// karta {v 2..13 (J11 Q12 K13), s 0..3 (barwa s>>1), j (joker), a (as)}; opcje: hand (ile kart na rece, 1 = oryginal)
const GC = { cells: [0, 1, 2, 3, 4, 5, 6, 7, 8] };
// miejsca figur: [kom. przylegla, kom. srodkowa, kom. daleka]
const SPOTS = []; for (let c = 0; c < 3; c++) { SPOTS.push([c, 3 + c, 6 + c], [6 + c, 3 + c, c]); } for (let r = 0; r < 3; r++) { SPOTS.push([3 * r, 3 * r + 1, 3 * r + 2], [3 * r + 2, 3 * r + 1, 3 * r]); }
function gcDeck() { const d = []; for (let s = 0; s < 4; s++) for (let v = 1; v <= 13; v++) d.push(v === 1 ? { a: 1, s } : { v, s }); d.push({ j: 1 }, { j: 1 }); return E.shuffle(d); }
const gcClone = g => ({ deck: g.deck.slice(), top: g.top.map(x => x && { ...x }), st: g.st.map(x => x.slice()), roy: g.roy.map(x => x && { ...x }), res: g.res, dead: g.dead, hand: g.hand.slice(), other: g.other ? g.other.slice() : null, H: g.H, tol: g.tol });
function gcSimilar(g, c) { // najlepsza kom. przylegla do wolnego miejsca dla figury c
  let best = -1, bv = -1e9;
  for (let k = 0; k < 12; k++) { if (g.roy[k]) continue; const t = g.top[SPOTS[k][0]]; if (!t) continue; const v = (t.s === c.s ? 200 : (t.s >> 1) === (c.s >> 1) ? 100 : 0) + t.v; if (v > bv) { bv = v; best = k; } }
  return best; }
function gcRoyal(g, c) { const k = gcSimilar(g, c); if (k < 0) { g.deck.push(c); return; } g.roy[k] = { v: c.v, s: c.s, arm: 0 }; }
const GPL = new Set(['0:2', '3:3', '1:4', '2:5', '3:6', '2:7', '1:8', '0:9']);
const gred = x => x.s === 1 || x.s === 2;
function gcShoot(g, cell) { // po polozeniu na cell: sprawdz figury, dla ktorych cell to daleka kom.
  let kills = 0;
  for (let k = 0; k < 12; k++) { const r = g.roy[k]; if (!r || r.dead || SPOTS[k][2] !== cell) continue;
    const sh = [g.top[SPOTS[k][1]], g.top[SPOTS[k][0]]]; let sum = 0;
    for (const x of sh) { if (!x) continue; const ok = r.v === 11 || (r.v === 12 && (O.mum ? gred(x) === gred(r) : (x.s >> 1) === (r.s >> 1))) || (r.v === 13 && x.s === r.s); if (ok || (O.mum && O.easy) || (O.qe && r.v <= 12)) sum += x.v * (O.pl && GPL.has(x.s + ':' + x.v) ? 2 : 1); }
    if (sum >= r.v + r.arm) { r.dead = 1; g.dead++; kills++; if (O.rk) g.res++; } }
  return kills; }
function gcMoves(g) { const m = []; g.hand.forEach((c, hi) => { for (let i = 0; i < 9; i++) if (!g.top[i] || g.top[i].v <= c.v + (g.tol || 0)) m.push({ hi, i }); }); return m; }
function gcArmor(g, c) { let best = -1, bv = 1e9; for (let k = 0; k < 12; k++) { const r = g.roy[k]; if (!r || r.dead) continue; const v = (r.s === c.s ? 0 : (r.s >> 1) === (c.s >> 1) ? 100 : 200) + r.v + r.arm; if (v < bv) { bv = v; best = k; } }
  if (best < 0) { g.deck.push(c); return true; } const r = g.roy[best]; r.arm += c.v; if (r.v + r.arm > 20) { if (g.res > 0) { g.res--; r.arm = 0; } else return false; } return true; }
function gcDraw(g) { // dobierz do reki H; figury, asy, jokery od razu
  let guard = 0; while (g.hand.length < g.H && g.deck.length && guard++ < 200) { const c = g.deck.shift(); if (c.j || c.a) g.res++; else if (c.v > 10) gcRoyal(g, c); else g.hand.push(c); } }
function gcPlay(g, mv) { const c = g.hand.splice(mv.hi, 1)[0]; g.top[mv.i] = c; g.st[mv.i].push(c); return gcShoot(g, mv.i); }
function gcScore(g, mv) { const c = g.hand[mv.hi], t = g.top[mv.i]; const h = gcClone(g); const k = gcPlay(h, mv); return k * 100 - (c.v - (t ? t.v : 0)) * 2 - (mv.i === 4 ? 0 : 1) + c.v * .3; }
function gcGreedy(g) { const m = gcMoves(g); let b = null, bv = -1e9; for (const x of m) { const v = gcScore(g, x); if (v > bv) { bv = v; b = x; } } return b; }
function gcAlive(g) { return g.roy.some(r => r && !r.dead); }
function gcRun(g, pol) { // zwraca 1 wygrana / -pozostale
  for (let t = 0; t < 300; t++) {
    if (g.dead >= 12) return 1;
    gcDraw(g); if (g.dead >= 12) return 1;
    if (!g.hand.length) return g.deck.length ? -99 : -(12 - g.dead);
    const mv = gcMoves(g);
    if (!mv.length) { // as: zdejmij najwyzszy stos na spod talii; inaczej pancerz
      if (g.res > 0) { let bi = 0; for (let i = 0; i < 9; i++) if (g.top[i] && g.top[i].v > g.top[bi].v) bi = i; g.res--; g.deck.push(...g.st[bi]); g.st[bi] = []; g.top[bi] = null; continue; }
      const c = g.hand.shift(); if (!gcArmor(g, c)) return -(12 - g.dead); continue; }
    gcPlay(g, pol(g, mv));
    if (g.other) { gcDraw(g); const t = g.hand; g.hand = g.other; g.other = t; }
  }
  return -(12 - g.dead); }
function gcStrong(M, K) { return (g, mv) => { if (mv.length === 1) return mv[0];
  const c = mv.map(x => [x, gcScore(g, x)]).sort((a, b) => b[1] - a[1]).slice(0, K); let best = c[0][0], bv = -1e9;
  for (const [x, s0] of c) { let sum = 0; for (let m = 0; m < M; m++) { const h = gcClone(g); const fx = h.deck.splice(0, O.peek || 0); E.shuffle(h.deck); h.deck = fx.concat(h.deck); gcPlay(h, x); const r = gcRun(h, (q, mm) => gcGreedy(q)); sum += r > 0 ? 20 : r; } sum += s0 * 1e-4; if (sum > bv) { bv = sum; best = x; } }
  return best; }; }
function gcDeal(o) { const d = gcDeck(); const g = { deck: [], top: Array(9).fill(null), st: [...Array(9)].map(() => []), roy: Array(12).fill(null), res: 0, dead: 0, hand: [], H: o.hand, tol: o.tol || 0, other: o.two ? [] : null };
  const aside = []; let i = 0; while (i < 9) { const c = d.shift(); if (c.j || c.a) g.res++; else if (c.v > 10) aside.push(c); else { g.top[i] = c; g.st[i].push(c); i++; } }
  g.deck = d; for (const c of aside) gcRoyal(g, c); if (o.res0 !== undefined) g.res = o.res0; if (g.other) { const t = g.hand; g.hand = g.other; g.other = t; gcDraw(g); const u = g.hand; g.hand = g.other; g.other = u; } return g; }
function gridcannon() { const o = { hand: 1, ...O }; let ws = 0, wg = 0;
  for (let n = 0; n < N; n++) { const d = gcDeal(o); if (gcRun(gcClone(d), gcStrong(+O.M || 8, +O.K || 5)) > 0) ws++; if (gcRun(gcClone(d), (q, mm) => gcGreedy(q)) > 0) wg++; }
  console.log('gridcannon', JSON.stringify(o), 'mocny', pct(ws, N), '| prosty', pct(wg, N)); }
if (G === 'gridcannon') gridcannon();


module.exports = {};
