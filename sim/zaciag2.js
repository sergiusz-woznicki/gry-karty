// Zaciąg 2 (szkic 2026-12-15): rynek w czterech stosach kolorów, każda karta osobno w złoto, ♣ zaplecze (mury z produkcją).
// node zaciag2.js N stratA stratB [opcje JSON]    strat: wagi zakupu c d h s, np. 2323; r = losowy
// kolory 0 ♣ zaplecze, 1 ♦ złoto, 2 ♥ leczenie, 3 ♠ atak. Karta {s, r}, r 1..13 (A=1, W D K 11-13).
const E = require('./engine.js');
const DEF = { life: 30, hand: 5, mk: 'ladder', vis: 2, cap: 3, prod: 1, pmin: 1, hm: 1, fig: 6, end: 2, trash: 1, combo: 1, wall: 'out', figpow: 0, maxT: 300 };
const cost = (k, o) => k.r > 10 ? o.fig : k.r;
const sila = cards => { if (!cards.length) return 0; const n = cards.filter(k => k.r <= 10).map(k => k.r), f = cards.some(k => k.r > 10); return n.length ? (Math.max(...n) + n.length - 1) * (f ? 2 : 1) : 1; };
// mk 'row': jeden potasowany stos, widać ostatnie vis kart (rynek z rzędu); flow: 'wyb' wybrana wypada po turze bez zakupu, 0 nic, 'pas' najstarsza wypada po turze bez zakupu, 'zaw' po każdej turze
function rynek(o) { if (o.mk === 'row') { const p = []; for (let s = 0; s < 4; s++) for (let d = 0; d < 2; d++) for (let r = 3; r <= 13; r++) p.push({ s, r }); return [E.shuffle(p)]; } const P = []; for (let s = 0; s < 4; s++) { let p = []; for (let d = 0; d < 2; d++) for (let r = 3; r <= 13; r++) p.push({ s, r });
    if (o.mk === 'ladder') p.sort((a, b) => cost(a, o) - cost(b, o) || a.r - b.r); else if (o.mk === 'bands') p = [...E.shuffle(p.filter(k => cost(k, o) <= 6)), ...E.shuffle(p.filter(k => cost(k, o) > 6))]; else p = E.shuffle(p);
    P.push(p.reverse()); } return P; } // pop = wierzch
const widoczne = (P, o) => P.flatMap((p, i) => p.slice(-o.vis).map(k => ({ k, i })));
function gra(strat, o, st) {
  const P = rynek(o), G = strat.map(() => { const d = []; for (let s = 0; s < 4; s++) d.push({ s, r: 1 }, { s, r: 2 }); return { d: E.shuffle(d), x: [], life: o.life, mury: [] }; });
  const draw = (g, n, h) => { for (let i = 0; i < n; i++) { if (!g.d.length) { if (!g.x.length) return; g.d = E.shuffle(g.x); g.x = []; } h.push(g.d.pop()); } };
  let ostatni = -1;
  for (let t = 0; t < o.maxT; t++) {
    const i = t & 1, g = G[i], q = G[1 - i], sx = strat[i], los = sx === 'r', w = los ? null : sx.w || sx; const h = []; draw(g, t === 0 ? o.hand - 1 : o.hand, h);
    if (o.combo) { const u = [0, 0, 0, 0]; for (;;) { const s = [0, 1, 2, 3].find(s => !u[s] && h.filter(k => k.s === s).length >= 2); if (s === undefined) break; u[s] = 1; const n = h.length; draw(g, 1, h); if (h.length === n) break; } }
    let zl = g.mury.filter(k => k.r >= o.pmin).length * o.prod; st.prod += g.mury.length * o.prod;
    const C = s => h.filter(k => k.s === s), zostaje = [];
    // ♦
    zl += sila(C(1)); zostaje.push(...C(1));
    // ♣: buduj (do cap; wymiana najniższego), reszta złoto
    for (const k of C(0).sort((a, b) => b.r - a.r)) { const wart = Math.min(k.r, 10), min = g.mury.length ? g.mury.reduce((a, b) => Math.min(a.r, 10) <= Math.min(b.r, 10) ? a : b) : null;
      const chce = los ? E.rnd() < .5 : (g.mury.length < o.cap || wart > Math.min(min.r, 10)) && (wart >= (sx.bmin || 3) || g.mury.length < 2);
      if (chce && g.mury.length < o.cap) { g.mury.push(k); st.bud++; } else if (chce) { g.mury.splice(g.mury.indexOf(min), 1); g.x.push(min); g.mury.push(k); st.bud++; } else { zl++; zostaje.push(k); } }
    // ♥ i ♠: cały kolor albo złoto (heurystyka); osobno karty: najsłabsze w złoto, gdy nie zmienia efektu
    const H = C(2), A = C(3); zostaje.push(...H, ...A);
    const braki = o.life - g.life, hs = Math.floor(sila(H) * o.hm);
    const murSuma = q.mury.reduce((a, k) => a + Math.min(k.r, 10), 0);
    const as = sila(A), atakSens = o.wall !== 'none' ? as > 0 && (as > Math.min(...q.mury.map(k => Math.min(k.r, 10)), 99) || !q.mury.length) : as > 0;
    const leczy = los ? E.rnd() < .5 : H.length && braki >= hs * (sx.hb !== undefined ? sx.hb : .6);
    const atak = los ? E.rnd() < .5 : A.length && atakSens && (as > A.length + (sx.ab || 0) || q.life <= as + 3);
    if (leczy) { g.life = Math.min(o.life, g.life + hs); st.heal += Math.min(hs, braki); } else zl += H.length;
    if (atak) { let a = as; if (o.wall === 'out') { const m = q.mury.slice().sort((x, y) => Math.min(x.r, 10) - Math.min(y.r, 10)); for (const k of m) { const v = Math.min(k.r, 10); if (a >= v) { a -= v; q.mury.splice(q.mury.indexOf(k), 1); q.x.push(k); st.burz++; } else { a = 0; break; } } }
      if (o.wall === 'one' && q.mury.length) { const k = q.mury.reduce((x, y) => Math.min(x.r, 10) >= Math.min(y.r, 10) ? x : y), v = Math.min(k.r, 10); if (a >= v) { a -= v; q.mury.splice(q.mury.indexOf(k), 1); q.x.push(k); st.burz++; } else a = 0; }
      q.life -= a; st.dmg += a; if (q.life <= 0) return { w: i, t, koniec: 'zycie' }; } else zl += A.length;
    st.zl += zl; let kup = 0; if (o.mk === 'row') { const v = P[0].slice(-o.vis); st.tury = (st.tury || 0) + 1; if (!v.some(k => k.s === 3)) st.bezPik = (st.bezPik || 0) + 1; if (!v.some(k => k.r > 6)) st.blotki = (st.blotki || 0) + 1; st.kolory = (st.kolory || 0) + new Set(v.map(k => k.s)).size; }
    // zakupy
    for (;;) { const V = widoczne(P, o).filter(x => cost(x.k, o) <= zl); if (!V.length) break; let b = null, bv = -1; for (const x of V) { const v = los ? E.rnd() + .1 : w[x.k.s] * (x.k.r > 10 ? 7.5 : x.k.r) + E.rnd() * .5; if (v > bv) { bv = v; b = x; } } if (!los && bv < 3) break;
      const p = P[b.i]; p.splice(p.indexOf(b.k), 1); zl -= cost(b.k, o); g.x.push(b.k); kup++; st.buy[b.k.s]++; if (b.k.r > 10) st.fig++; }
    // wyrzuć na zawsze najsłabszą (A/2), dopóki talia > 8
    if (o.trash && !los) { const k = zostaje.filter(k => k.r <= 2 && !(k.s === 1 && t < 14)).sort((a, b) => a.r - b.r)[0]; if (k && g.d.length + g.x.length + zostaje.length + g.mury.length > 8) { zostaje.splice(zostaje.indexOf(k), 1); st.trash++; } }
    g.x.push(...zostaje);
    if (o.mk === 'row') { if (!kup) st.bezKupna = (st.bezKupna || 0) + 1; if (o.flow === 'zaw' || o.flow === 'pas' && !kup) P[0].pop(); else if (o.flow === 'wyb' && !kup && P[0].length) { // gracz wybiera kartę do wyrzucenia: najcenniejszą dla przeciwnika (deny) albo najgorszą dla siebie
      const v = P[0].slice(-o.vis), war = (k, ww) => ww[k.s] * (k.r > 10 ? 7.5 : k.r) + E.rnd() * .1, sq = strat[1 - i] === 'r' ? null : strat[1 - i].w || strat[1 - i], ja = w || [1, 1, 1, 1]; const b = los ? v[Math.floor(E.rnd() * v.length)] : v.reduce((a, k) => { const f = x => (o.deny && sq ? war(x, sq) : 0) - war(x, ja); return f(k) > f(a) ? k : a; }); P[0].splice(P[0].indexOf(b), 1); } if (P[0].length <= o.vis && ostatni < 0) ostatni = t; }
    else if (P.filter(p => !p.length).length >= o.end && ostatni < 0) ostatni = t; if (ostatni >= 0 && i === 1) { const d = G[0].life - G[1].life; return { w: d > 0 ? 0 : d < 0 ? 1 : -1, t, koniec: 'rynek' }; }
  }
  return { w: -1, t: o.maxT, koniec: 'pat' };
}
if (require.main === module) {
  const a = process.argv; E.setSeed(7); const N = +a[2], par = x => x === 'r' ? 'r' : x.split('').map(Number), S2 = [par(a[3]), par(a[4])], o = { ...DEF, ...(a[5] ? JSON.parse(a[5]) : {}) };
  const st = { buy: [0, 0, 0, 0], fig: 0, bud: 0, burz: 0, heal: 0, dmg: 0, prod: 0, zl: 0, trash: 0 }, w = [0, 0, 0], kon = {}; let T = 0, fm = 0;
  for (let n = 0; n < N; n++) { const z = n & 1, r = gra(z ? [S2[1], S2[0]] : S2, o, st); T += r.t; kon[r.koniec] = (kon[r.koniec] || 0) + 1; if (r.w < 0) w[2]++; else { w[z ? 1 - r.w : r.w]++; if (r.w === 0) fm++; } }
  const f = x => (x / N).toFixed(1); console.log(`${a[3]} vs ${a[4]} ${a[5] || ''}: wygrane ${w.map(x => (100 * x / N).toFixed(0)).join('/')} zaczyn ${(100 * fm / N).toFixed(0)}% tur/gracza ${(T / N / 2).toFixed(1)} koniec ${Object.entries(kon).map(([k, v]) => k + ' ' + (100 * v / N).toFixed(0) + '%').join(', ')} | kupione c d h s ${st.buy.map(f).join(' ')} figur ${f(st.fig)} mury ${f(st.bud)}/burz ${f(st.burz)} leczenie ${f(st.heal)} obr ${f(st.dmg)} produkcja ${f(st.prod)}`);
}
module.exports = { gra, DEF, E };
// koop: nP graczy, wspólne życie; po turze gracza wróg bierze wierzch kolejnego stosu (♠ ♥ ♣ ♦ po kolei; pusty pomija): ♠ rani (mury grającego), ♥ leczy wroga, ♣ mur wroga (wyższy zostaje), ♦ nic. Figura 10.
function koop(nP, sx, o, st) {
  const P = rynek(o), G = []; for (let p = 0; p < nP; p++) { const d = []; for (let s = 0; s < 4; s++) d.push({ s, r: 1 }, { s, r: 2 }); G.push({ d: E.shuffle(d), x: [], mury: [] }); }
  const draw = (g, n, h) => { for (let i = 0; i < n; i++) { if (!g.d.length) { if (!g.x.length) return; g.d = E.shuffle(g.x); g.x = []; } h.push(g.d.pop()); } };
  let life = o.clife, en = o.elife, mur = 0, kol = 0; const w = sx.w || sx;
  for (let t = 0; t < o.maxT; t++) { const g = G[t % nP], h = []; draw(g, o.hand, h);
    { const u = [0, 0, 0, 0]; for (;;) { const s = [0, 1, 2, 3].find(s => !u[s] && h.filter(k => k.s === s).length >= 2); if (s === undefined) break; u[s] = 1; const n = h.length; draw(g, 1, h); if (h.length === n) break; } }
    let zl = g.mury.length * o.prod; const C = s => h.filter(k => k.s === s), zostaje = [];
    zl += sila(C(1)); zostaje.push(...C(1));
    for (const k of C(0).sort((a, b) => b.r - a.r)) { const wart = Math.min(k.r, 10), min = g.mury.length ? g.mury.reduce((a, b) => Math.min(a.r, 10) <= Math.min(b.r, 10) ? a : b) : null; const chce = (g.mury.length < o.cap || wart > Math.min(min.r, 10)) && (wart >= (sx.bmin || 3) || g.mury.length < 2);
      if (chce && g.mury.length < o.cap) g.mury.push(k); else if (chce) { g.mury.splice(g.mury.indexOf(min), 1); g.x.push(min); g.mury.push(k); } else { zl++; zostaje.push(k); } }
    const H = C(2), A = C(3); zostaje.push(...H, ...A); const hs = sila(H), as = sila(A);
    if (H.length && o.clife - life >= hs * (sx.hb ?? .6)) life = Math.min(o.clife, life + hs); else zl += H.length;
    if (A.length && (as > mur || !mur) && (as > A.length || en <= as + mur)) { let a = as; if (mur) { if (a >= mur) { a -= mur; mur = 0; } else a = 0; } en -= a; if (en <= 0) return [1, t]; } else zl += A.length;
    for (;;) { const V = widoczne(P, o).filter(x => cost(x.k, o) <= zl); if (!V.length) break; let b = null, bv = -1; for (const x of V) { const v = w[x.k.s] * (x.k.r > 10 ? 7.5 : x.k.r) + E.rnd() * .5; if (v > bv) { bv = v; b = x; } } if (bv < 3) break; const p = P[b.i]; p.splice(p.indexOf(b.k), 1); zl -= cost(b.k, o); g.x.push(b.k); }
    const k = zostaje.filter(k => k.r <= 2 && !(k.s === 1 && t < 7 * nP)).sort((a, b) => a.r - b.r)[0]; if (k && g.d.length + g.x.length + zostaje.length + g.mury.length > 8) zostaje.splice(zostaje.indexOf(k), 1); g.x.push(...zostaje);
    for (let e = 0; e < (o.ev || 1); e++) { let s = -1; if (o.mk === 'row') { if (P[0].length) s = P[0][P[0].length - 1].s; } else for (let j = 0; j < 4; j++) { const c = [3, 2, 0, 1][(kol + j) % 4]; if (P[c].length) { s = c; kol = (kol + j + 1) % 4; break; } } if (s < 0) return [0, t]; const c = (o.mk === 'row' ? P[0] : P[s]).pop(), v = Math.min(10, c.r);
      if (s === 3) { let d = v; if (g.mury.length) { const q = g.mury.reduce((x, y) => Math.min(x.r, 10) >= Math.min(y.r, 10) ? x : y), mv = Math.min(q.r, 10); if (d >= mv) { d -= mv; g.mury.splice(g.mury.indexOf(q), 1); g.x.push(q); } else d = 0; } life -= d; } else if (s === 2) en = Math.min(o.elife, en + v); else if (s === 0) mur = Math.max(mur, v);
      if (life <= 0) return [0, t]; } }
  return [0, o.maxT];
}
module.exports.koop = koop;
if (require.main === module && process.argv[2] === 'koop') { }
