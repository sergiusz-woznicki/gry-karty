// Zimowi goscie (Muminki, z Zimy Muminkow): Area 52 koop 2 os, kolejnosc gosci do wyboru. node goscie.js N [opcje]
// kazdy: swoja spizarnia = czarne karty swojej talii (26, A1 J11 Q12 K13), T odkrytych w rzedzie. goscie: czerwone 2-10 obu talii (36), po 3 na ture aktywnego gracza.
// gosc: para (dwie karty o sumie rownej, mozna jedna od partnera; zostaja), pojedynczo (twoja wyzsza, przeciwna barwa: gosc zostaje u ciebie zamiast niej), odeslanie (twoja karta odpada, gosc pod spod).
// druga fala: odrzucone (obu) jako goscie; przy parze odpadaja karty barwy goscia. przegrana: aktywny bez kart w rzedzie.
// moce czarnych figur (pw): K Muminek pojedynczo bez barwy; Q Migotka po uzyciu dobierz 1 do rzedu; J fiolet Mala Mi odeslanie bez straty (raz na ture); J rosl. Tatus po uzyciu wez 1 ze swoich odrzuconych do rzedu.
// jk: h Hatifnatowie (gosc znika), w Wloczykij (gosc pod spod bez kosztu), r Ryjek (karta partnera do twojego rzedu)
const E = require('./engine.js');
const a = process.argv, N = +a[2] || 200, O = { T: 3, pw: 1, jk: '', M: 16, pol: 'smart', ...(a[3] ? JSON.parse(a[3]) : {}) };
E.setSeed(+O.seed || 13);
function deal() { const P = [0, 1].map(d => { const k = []; for (let s = 0; s < 2; s++) for (let v = 1; v <= 13; v++) k.push({ v, red: 0, d }); return { row: [], deck: E.shuffle(k), disc: [] }; });
  const g = []; for (let d = 0; d < 2; d++) for (let s = 0; s < 2; s++) for (let v = 2; v <= 10; v++) g.push({ v, red: 1, d });
  return { P, ali: E.shuffle(g), pend: [], wave2: false, t: 0, disc: [], J: Object.fromEntries((O.jk || '').split('').map(k => [k, 1])) }; }
const cl = g => ({ P: g.P.map(p => ({ row: p.row.slice(), deck: p.deck.slice(), disc: p.disc.slice() })), ali: g.ali.slice(), pend: g.pend.slice(), wave2: g.wave2, t: g.t, disc: g.disc.slice(), J: { ...g.J }, mi: g.mi });
function fillRow(p) { while (p.row.length < O.T && p.deck.length) p.row.push(p.deck.shift()); }
function power(g, me, c) { if (!O.pw || c.red) return; const p = g.P[me];
  if (c.v === 12 && p.deck.length) p.row.push(p.deck.shift());
  if (c.v === 11 && c.d === 1 && p.disc.length) { p.disc.sort((x, y) => y.v - x.v); p.row.push(p.disc.shift()); } }
function opts(g, al) { const me = g.t, R = g.P[me].row, Q = g.P[1 - me].row, o = [];
  for (let i = 0; i < R.length; i++) { for (let j = i + 1; j < R.length; j++) if (R[i].v + R[j].v === al.v) o.push({ t: 'd', i, j });
    for (let j = 0; j < Q.length; j++) if (R[i].v + Q[j].v === al.v) o.push({ t: 'D', i, j }); }
  for (let i = 0; i < R.length; i++) if (R[i].v > al.v && (R[i].red !== al.red || (O.pw && !R[i].red && R[i].v === 13))) o.push({ t: 's', i });
  for (let i = 0; i < R.length; i++) o.push({ t: 'x', i });
  if (g.J.h) o.push({ t: 'H' }); if (g.J.w) o.push({ t: 'W' });
  return o; }
function doIt(g, o, al) { const me = g.t, p = g.P[me], q = g.P[1 - me];
  if (o.t === 'H') { g.J.h = 0; g.disc.push(al); return; } if (o.t === 'W') { g.J.w = 0; g.ali.push(al); return; }
  if (o.t === 'd' || o.t === 'D') { g.disc.push(al); const A = p.row[o.i], B = o.t === 'd' ? p.row[o.j] : q.row[o.j];
    if (g.wave2) { const rm = []; if (A.red === al.red) rm.push([p, A]); if (B.red === al.red) rm.push([o.t === 'd' ? p : q, B]); for (const [w, c] of rm) { w.row.splice(w.row.indexOf(c), 1); w.disc.push(c); } }
    power(g, me, A); if (o.t === 'd') power(g, me, B); return; }
  if (o.t === 's') { const c = p.row[o.i]; p.disc.push(c); p.row[o.i] = al; power(g, me, c); return; }
  const c = p.row[o.i]; if (O.pw && !c.red && c.v === 11 && c.d === 0 && !g.mi) { g.mi = 1; g.ali.push(al); return; } p.row.splice(o.i, 1); p.disc.push(c); g.ali.push(al); power(g, me, c); }
function sc(g, al, x) { const p = g.P[g.t], q = g.P[1 - g.t];
  if (x.t === 'H') return 30 + al.v; if (x.t === 'W') return 10;
  if (x.t === 'd' || x.t === 'D') { const A = p.row[x.i], B = x.t === 'd' ? p.row[x.j] : q.row[x.j]; return 100 - (g.wave2 ? [A, B].filter(c => c.red === al.red).length * 30 : 0) - Math.max(A.v, B.v) * .5; }
  if (x.t === 's') return 50 - p.row[x.i].v + al.v * .5; const c = p.row[x.i]; return (O.pw && !c.red && c.v === 11 && c.d === 0 && !g.mi) ? 20 : -c.v; }
function heur(g) { let b = null, bv = -1e9; for (let ai = 0; ai < g.pend.length; ai++) for (const x of opts(g, g.pend[ai])) { const v = sc(g, g.pend[ai], x); if (v > bv) { bv = v; b = { ai, x }; } } return b; }
function simple(g) { const o = opts(g, g.pend[0]).filter(x => x.t !== 'H' && x.t !== 'W'); const pick = o.find(x => x.t === 'd') || o.find(x => x.t === 's') || o.find(x => x.t === 'D') || o.reduce((a, b) => g.P[g.t].row[b.i].v < g.P[g.t].row[a.i].v ? b : a); return { ai: 0, x: pick }; }
function step(g, pol) {
  if (!g.pend.length) { // nowa tura: uzupelnij rzad, zmien gracza
    for (const p of g.P) fillRow(p);
    if (g.J.r && g.P[g.t].row.length < 2 && g.P[1 - g.t].row.length > 2) { g.J.r = 0; g.P[g.t].row.push(g.P[1 - g.t].row.pop()); }
    if (!g.ali.length) { if (g.wave2) return 1; g.wave2 = true; g.ali = E.shuffle(g.disc.concat(g.P[0].disc, g.P[1].disc)); g.disc = []; g.P[0].disc = []; g.P[1].disc = []; if (!g.ali.length) return 1; }
    g.pend = g.ali.splice(0, O.G || 3); g.mi = 0; }
  if (!g.P[g.t].row.length) return 0;
  const m = pol(g); const al = g.pend.splice(m.ai, 1)[0]; doIt(g, m.x, al);
  if (!g.pend.length) g.t = 1 - g.t;
  return null; }
function run(g, pol) { for (let k = 0; k < 900; k++) { const r = step(g, pol); if (r !== null) return r; } return 0; }
function prog(g) { return (g.wave2 ? 60 : 0) - g.ali.length - g.pend.length; }
function strong(g) { const mv = []; for (let ai = 0; ai < g.pend.length; ai++) for (const x of opts(g, g.pend[ai])) mv.push({ ai, x }); if (mv.length === 1) return mv[0];
  const s = mv.map(() => 0);
  for (let m = 0; m < O.M; m++) { const b = cl(g); E.shuffle(b.ali); for (const p of b.P) E.shuffle(p.deck);
    mv.forEach((v, k) => { const h = cl(b); const al = h.pend.splice(v.ai, 1)[0]; doIt(h, v.x, al); if (!h.pend.length) h.t = 1 - h.t; const r = run(h, heur); s[k] += r ? 100 : prog(h); }); }
  const hb = heur(g); mv.forEach((v, k) => { s[k] += 1e-3 * (sc(g, g.pend[v.ai], v.x) + 200); if (v.ai === hb.ai && JSON.stringify(v.x) === JSON.stringify(hb.x)) s[k] += O.M * 2; });
  return mv[s.indexOf(Math.max(...s))]; }
let w = 0; for (let i = 0; i < N; i++) { const g = deal(); if (run(g, O.pol === 'smart' ? strong : O.pol === 'simple' ? simple : heur)) w++; }
console.log('goscie', JSON.stringify(O), 'wygrane', (100 * w / N).toFixed(0) + '%');
