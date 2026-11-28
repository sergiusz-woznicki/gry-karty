// Park (Muminki, Lato Muminkow): Front koop przeciw Straznikowi parku. Kopia front.js + moce postaci, rosliny, przyjaciele.
// node park.js N XAXA [opcje]  opcje dodatkowe: pw 1 (moce), pl 1 (rosliny: Straznik omija flage z twoja rosliną), jk 'wh' (Wloczykij: Straznik traci ture; Hatifnatowie: zdejmij jego karte)
// node front.js N miejsca [opcje JSON]   miejsca: np. Xg (X mocny MC, g zachlanny, r losowy), XA (solo przeciw automacie A), XAXA (koop: X na wspolna strone, A po kazdym)
// opcje: F 7 (flagi), H 7 (reka), claim 'proof' | 'full', adj 3 (sasiednie do wygranej, 0 = bez), order 'kolor' (kolor > strit) | 'strit', pair 1, MC 10, cand 5, match 1 (automa klad. tam, gdzie pasuje), aN 1 (kart automy na ture), all 0 (1: do konca, liczy flagi)
const E = require('./engine.js');
const DEF = { pw: 1, pl: 1, jk: '', F: 7, H: 7, claim: 'proof', adj: 3, order: 'kolor', pair: 1, MC: 10, cand: 5, match: 1, aN: 1, all: 0 };
const RK = c => c % 13 + 2, SU = c => Math.floor(c / 13);
function val(cs, o) { const r = cs.map(RK).sort((a, b) => b - a), fl = cs.every(c => SU(c) === SU(cs[0]));
  let st = r[0] - r[1] === 1 && r[1] - r[2] === 1, top = r[0]; if (!st && r[0] === 14 && r[1] === 3 && r[2] === 2) { st = true; top = 3; }
  const tri = r[0] === r[2], pr = r[0] === r[1] || r[1] === r[2]; let cat, tb;
  if (st && fl) { cat = 5; tb = top; } else if (tri) { cat = 4; tb = r[0]; } else if (fl) { cat = o.order === 'kolor' ? 3 : 2; tb = r[0] * 256 + r[1] * 16 + r[2]; } else if (st) { cat = o.order === 'kolor' ? 2 : 3; tb = top; }
  else if (pr && o.pair) { cat = 1; const p = r[1], k = r[0] === r[1] ? r[2] : r[0]; tb = p * 16 + k; } else { cat = 0; tb = r[0] * 256 + r[1] * 16 + r[2]; }
  return cat * 1e5 + tb; }
function best(part, pool, o) { // najlepszy mozliwy uklad z part + karty z pool
  const k = 3 - part.length; if (!k) return val(part, o); let b = -1; const n = pool.length;
  if (k === 1) { for (let i = 0; i < n; i++) b = Math.max(b, val([...part, pool[i]], o)); return b; }
  if (k === 2) { for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) b = Math.max(b, val([...part, pool[i], pool[j]], o)); return b; }
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let l = j + 1; l < n; l++) b = Math.max(b, val([pool[i], pool[j], pool[l]], o)); return b; }
function pot(part, o) { // zgrubna sila niepelnej formacji
  if (!part.length) return 2.2; if (part.length === 3) return Math.floor(val(part, o) / 1e5) + (val(part, o) % 1e5) / 4000;
  const r = part.map(RK), fl = part.every(c => SU(c) === SU(part[0])); let v = 0.8 + Math.max(...r) / 30;
  if (part.length === 1) return 2 + r[0] / 20;
  const d = Math.abs(r[0] - r[1]); if (d === 0) v = 3.8; else if (fl && d <= 2) v = 4.2 - d * .3; else if (fl) v = 3; else if (d <= 2) v = 2.4 - d * .2; return v + Math.max(...r) / 40; }
const PLANT = new Set([[0, 2], [3, 3], [1, 4], [2, 5], [3, 6], [2, 7], [1, 8], [0, 9]].map(([u, r]) => u * 13 + r - 2));
function clone(S) { return { ...S, side: S.side.map(f => f.map(x => x.slice())), first: S.first.slice(), owner: S.owner.slice(), hands: S.hands.map(h => h.slice()), deck: S.deck.slice(), J: { ...S.J } }; }
function decided(S) { const o = S.o; if (o.all) { if (S.owner.every(x => x >= 0)) return endCount(S); return null; } for (let s = 0; s < 2; s++) { const mine = S.owner.map(x => x === s); if (S.owner.filter(x => x === s).length * 2 > o.F) return s;
    if (o.adj) for (let i = 0; i + o.adj <= o.F; i++) if (mine.slice(i, i + o.adj).every(Boolean)) return s; }
  if (S.owner.every(x => x >= 0)) { const a = S.owner.filter(x => x === 0).length, b = S.owner.filter(x => x === 1).length; return a > b ? 0 : b > a ? 1 : -1; } return null; }
function settle(S, me) { // rozstrzygnij flagi pelne z obu stron; proof: strona me zdobywa, gdy przeciwnik nie moze juz wygrac
  const o = S.o; for (let f = 0; f < o.F; f++) { if (S.owner[f] >= 0) continue; const A = S.side[0][f], B = S.side[1][f];
    if (A.length === 3 && B.length === 3) { const va = val(A, o), vb = val(B, o); S.owner[f] = va > vb ? 0 : vb > va ? 1 : S.first[f]; continue; }
    if (o.claim === 'proof' && me !== undefined) { const M = S.side[me][f], T = S.side[1 - me][f]; if (M.length !== 3) continue; const vm = val(M, o);
      const vis = new Set(); for (let s = 0; s < 2; s++) for (const g of S.side[s]) for (const c of g) vis.add(c); for (const h of S.handsOf(me)) vis.add(h);
      const pool = []; for (let c = 0; c < 52; c++) if (!vis.has(c)) pool.push(c); const bt = best(T, pool, o);
      if (bt < vm || (bt === vm && S.first[f] === me)) S.owner[f] = me; } } }
function legal(S, seat) { const s = S.sideOf[seat], h = S.hands[seat], M = []; for (let f = 0; f < S.o.F; f++) if (S.owner[f] < 0 && S.side[s][f].length < 3) for (const c of h) M.push([c, f]); if (!M.length) for (let f = 0; f < S.o.F; f++) if (S.side[s][f].length < 3) for (const c of h) M.push([c, f]); return M; }
function play(S, seat, m) { const s = S.sideOf[seat]; const h = S.hands[seat]; h.splice(h.indexOf(m[0]), 1); S.side[s][m[1]].push(m[0]); if (S.side[s][m[1]].length === 3 && S.first[m[1]] < 0) S.first[m[1]] = s; if (S.deck.length) h.push(S.deck.pop());
  if (S.types[seat] === 'A' || !S.o.pw) return; const r = RK(m[0]), f = m[1], o = S.o;
  if (r === 14) { const T = S.side[1][f]; if (S.owner[f] < 0 && T.length && T.length < 3) { S.deck.unshift(T.pop()); } } // Mala Mi gryzie: ostatnia karta Straznika z tej flagi pod talie
  else if (r === 13) { if (S.deck.length) h.push(S.deck.pop()); } // Muminek: dobierz 1
  else if (r === 12) { const n = S.deck.length; if (n >= 2) { const a = S.deck[n - 1], b = S.deck[n - 2]; if (RK(a) > RK(b)) { S.deck[n - 1] = b; S.deck[n - 2] = a; } } } // Migotka: 2 z wierzchu, ulozone (nizsza dla Straznika)
  else if (r === 11) { if (S.deck.length) { h.push(S.deck.pop()); h.sort((x, y) => RK(x) - RK(y)); S.deck.unshift(h.shift()); } } // Tatus: dobierz 1, najslabsza pod talie
}
function greedyScore(S, seat, m) { const s = S.sideOf[seat], f = m[1], o = S.o; const mine = S.side[s][f], opp = S.side[1 - s][f]; const after = [...mine, m[0]];
  let v = pot(after, o) - pot(mine, o) * .6; const po = opp.length ? pot(opp, o) : 2.5; v += (pot(after, o) - po) * .4; if (after.length === 3 && opp.length === 3 && val(after, o) < val(opp, o)) v -= 2; return v; }
function greedy(S, seat) { const M = legal(S, seat); let b = M[0], bv = -1e9; for (const m of M) { const v = greedyScore(S, seat, m) + E.rnd() * .05; if (v > bv) { bv = v; b = m; } } return b; }
function plantOK(S, f) { return !(S.o.pl && S.side[0][f].some(c => PLANT.has(c)) && S.side[0][f].length < 3); }
function automa(S, seat) { const s = S.sideOf[seat]; const h = S.hands[seat]; if (!h.length) return null;
  if (S.J && S.J.w && S.owner.filter(x => x === 0).length >= 2 && S.owner.filter(x => x === 1).length >= 2) { S.J.w = 0; return null; }
  if (S.J && S.J.h) { for (let f = 0; f < S.o.F; f++) if (S.owner[f] < 0 && S.side[1][f].length === 2 && S.side[0][f].length === 3) { S.deck.unshift(S.side[1][f].pop()); S.J.h = 0; break; } } if (S.o.match) { const c = h[0]; for (let f = 0; f < S.o.F; f++) { const g = S.side[s][f]; if (g.length && g.length < 3 && plantOK(S, f) && g.every(x => SU(x) === SU(c) || RK(x) === RK(c) || Math.abs(RK(x) - RK(c)) === 1 && SU(x) === SU(c))) return [c, f]; } } for (let k = 0; k < S.o.F; k++) { const f = (S.ap + k) % S.o.F; if (S.side[s][f].length < 3 && (plantOK(S, f) || k >= S.o.F - 1 || !S.side[s].some((g, ff) => g.length < 3 && plantOK(S, ff)))) { S.ap = (f + 1) % S.o.F; return [h[0], f]; } } return null; }
function choose(S, seat) { const t = S.types[seat]; const M = legal(S, seat); if (!M.length) return null;
  if (t === 'A') return automa(S, seat); if (t === 'r') return M[E.rnd() * M.length | 0]; if (t === 'g') return greedy(S, seat);
  // X: kandydaci wg zachlannego, Monte Carlo z zachlannymi dograniami
  const C = M.map(m => [greedyScore(S, seat, m), m]).sort((a, b) => b[0] - a[0]).slice(0, S.o.cand).map(x => x[1]); if (C.length === 1) return C[0];
  const me = S.sideOf[seat]; const tot = C.map(() => 0);
  for (let k = 0; k < S.o.MC; k++) { const D = clone(S); D.handsOf = S.handsOf; // determinizacja: nieznane karty
    const unk = []; for (let q = 0; q < D.hands.length; q++) if (q !== seat && D.types[q] !== 'A' && !(D.sideOf[q] === me && D.open)) { unk.push(...D.hands[q]); } unk.push(...D.deck); E.shuffle(unk);
    let i = 0; for (let q = 0; q < D.hands.length; q++) if (q !== seat && D.types[q] !== 'A' && !(D.sideOf[q] === me && D.open)) D.hands[q] = D.hands[q].map(() => unk[i++]); D.deck = D.deck.map(() => unk[i++]);
    // automa trzyma karte z wierzchu talii: po determinizacji jej reka to nastepna z talii
    C.forEach((m, j) => { const T = clone(D); T.handsOf = S.handsOf; T.o = { ...S.o, claim: 'full' }; play(T, seat, m); settle(T, me); const w = rollout(T, (seat + 1) % T.hands.length); tot[j] += w === me ? 1 : w === -1 ? .5 : 0; }); }
  let b = 0; for (let j = 1; j < C.length; j++) if (tot[j] > tot[b]) b = j; return C[b]; }
function rollout(T, seat) { for (let g = 0; g < 200; g++) { const d = decided(T); if (d !== null) return d; const t = T.types[seat]; if (t === 'A' && (T.o.aN || 1) > 1) { for (let k = 1; k < T.o.aN; k++) { const mm = automa(T, seat); if (mm) { play(T, seat, mm); settle(T, 1); } } } const m = t === 'A' ? automa(T, seat) : (() => { const M = legal(T, seat); return M.length ? greedy(T, seat) : null; })(); if (m) { play(T, seat, m); settle(T, T.sideOf[seat]); } else if (T.hands.every((h, q) => !legal(T, q).length)) { settle(T); return endCount(T); } seat = (seat + 1) % T.hands.length; } return endCount(T); }
function endCount(S) { const a = S.owner.filter(x => x === 0).length, b = S.owner.filter(x => x === 1).length; return a > b ? 0 : b > a ? 1 : -1; }
function game(types, o, start) {
  const deck = E.shuffle([...Array(52).keys()]); const n = types.length; const sideOf = types.map((t, i) => t === 'A' ? 1 : types.length === 2 ? i : 0);
  const hs = types.map(t => t === 'A' ? 1 : (n > 2 && types.filter(x => x !== 'A').length > 1 ? Math.max(4, o.H - 2) : o.H));
  const S = { o, types, sideOf, side: [[], []].map(() => [...Array(o.F)].map(() => [])), first: new Array(o.F).fill(-1), owner: new Array(o.F).fill(-1), hands: hs.map(k => deck.splice(0, k)), deck, ap: 0, J: Object.fromEntries((o.jk || '').split('').map(k => [k, 1])) };
  for (let f = 0; f < (o.pre || 0); f++) S.side[1][f % o.F].push(S.deck.pop());
  S.handsOf = s => { const r = []; S.hands.forEach((h, q) => { if (S.sideOf[q] === s && S.types[q] !== 'A') r.push(...h); }); return r; };
  // handsOf w settle: karty widoczne dla strony me = jej reka (w koop: obie, bo karty partnera i tak sa poza pula przeciwnika)
  let seat = start;
  for (let g = 0; g < 300; g++) { const d = decided(S); if (d !== null) return { w: d, S };
    const reps = S.types[seat] === 'A' ? (o.aN || 1) : 1; let m = null; for (let k = 0; k < reps; k++) { m = choose(S, seat); if (m) { play(S, seat, m); settle(S, S.sideOf[seat]); } else break; } if (m || reps > 1) { } else if (S.hands.every((h, q) => !legal(S, q).length)) { settle(S); return { w: endCount(S), S }; }
    seat = (seat + 1) % n; }
  return { w: endCount(S), S }; }
if (require.main === module) {
  const a = process.argv; E.setSeed(9); const N = +a[2], T = a[3].split(''), o = { ...DEF, ...(a[4] ? JSON.parse(a[4]) : {}) };
  const solo = T.includes('A'); let w = [0, 0, 0], fl = 0, flags = {}, t0 = Date.now();
  for (let i = 0; i < N; i++) { let ty = T, sw = false; if (!solo && i % 2) { ty = [T[1], T[0]]; sw = true; } const r = game(ty, o, solo ? 0 : 0); let ww = r.w; if (sw && ww >= 0) ww = 1 - ww;
    w[ww < 0 ? 2 : ww]++; const mine = r.S.owner.filter(x => x === 0).length; flags[mine] = (flags[mine] || 0) + 1; }
  console.log(a[3], JSON.stringify(a[4] ? JSON.parse(a[4]) : {}), solo ? 'wygrane ' + (100 * w[0] / N).toFixed(0) + '%' : 'wygrane ' + w.map(x => (100 * x / N).toFixed(0)).join('/'), solo ? 'flagi ' + JSON.stringify(flags) : '', ((Date.now() - t0) / N).toFixed(0) + 'ms/partie');
}
