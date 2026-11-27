// tryby dopisane do gier z oryginalu (punkt "sprawdzic plusy"): node tryby.js ohhell N X|h graczy zycia
const E = require('./engine.js'); const { S, R } = E;
const avg = a => a.reduce((x, y) => x + y, 0) / a.length;

// ---- Oh Hell koop: rozdania 1..8, bez haka, zapowiedzi jawne, wspolne zycia za kazde pudlo ----
function estBid(hand, trump, nP) {
  let e = 0; const cnt = [0, 0, 0, 0]; for (const c of hand) cnt[S(c)]++;
  for (const c of hand) { const r = R(c); if (S(c) === trump) e += r >= 12 ? .9 : r >= 9 ? .55 : .35; else e += r === 14 ? (cnt[S(c)] <= 4 ? .85 : .6) : r === 13 ? (cnt[S(c)] >= 2 && cnt[S(c)] <= 4 ? .45 : .2) : 0; }
  return e * (4 / nP + 1) / 2;
}
function ohDeal(nP, n, typ, dealer) {
  const d = E.shuffle(E.deck(2)); const H = []; for (let i = 0; i < nP; i++) H.push(d.slice(i * n, i * n + n));
  const rest = d.slice(nP * n); const trump = rest.length ? S(rest[0]) : 4;
  const bids = []; let sum = 0;
  for (let k = 0; k < nP; k++) {
    const i = (dealer + 1 + k) % nP; let b = Math.round(estBid(H[i], trump, nP));
    if (typ === 'X' && k === nP - 1) { const exp = n - sum; if (Math.abs(b - exp) === 1 && Math.abs(estBid(H[i], trump, nP) - exp) < .8) b = exp; } // ostatni dopasowuje do sumy, gdy blisko
    b = Math.max(0, Math.min(n, b)); bids[i] = b; sum += b;
  }
  const st = { n: nP, own: H.map(() => 0), team: H.map((_, i) => i), hands: H.map(h => h.slice()), cols: H.map(() => null), dead: rest.slice(1), trump, bids, tricks: H.map(() => 0), trick: [], turn: (dealer + 1) % nP, done: 0, T: n, voids: H.map(() => [0, 0, 0, 0]), declTeam: 0, K: 99 };
  const util = x => x.tricks.reduce((a, t, i) => a + (t === x.bids[i] ? 1 : 0), 0);
  while (st.done < st.T) { const s = st.turn; E.applyCard(st, s, typ === 'X' ? E.mcPlay(st, s, 10, util) : E.heur(st, s)); }
  return st.tricks.reduce((a, t, i) => a + (t === bids[i] ? 0 : 1), 0);
}
function ohhell(N, typ, nP, lives) {
  const res = []; let won = 0;
  for (let g = 0; g < N; g++) { let miss = 0; for (let n = 1; n <= 8; n++) miss += ohDeal(nP, n, typ, (g + n) % nP); res.push(miss); if (miss <= lives) won++; }
  res.sort((a, b) => a - b);
  console.log('ohhell koop', nP, 'os', typ, 'pudel na partie: mediana', res[res.length >> 1], 'srednio', avg(res).toFixed(1), 'wygrane przy', lives, 'zyciach', (100 * won / N).toFixed(0) + '%', 'rozklad <=1..6:', [1, 2, 3, 4, 5, 6].map(k => (100 * res.filter(x => x <= k).length / N).toFixed(0)).join('/'));
}

// ---- The Emissary kompetytywnie: wspolny rzad, wizyty na zmiane, bez doradcow ----
const FULL = []; for (let s = 0; s < 4; s++) for (let r = 1; r <= 8; r++) FULL.push(s * 16 + r);
const eBeats = (c, l, t) => S(c) === S(l) ? R(c) > R(l) : S(c) === t && S(l) !== t;
const eLeg = (h, l) => { const f = h.filter(c => S(c) === S(l)); return f.length ? f : h; };
function ePol(h, l, t, need) { const L = eLeg(h, l), v = c => R(c) + (S(c) === t ? 10 : 0); const W = L.filter(c => eBeats(c, l, t)), Lo = L.filter(c => !eBeats(c, l, t));
  if (need > 0) return W.length ? W.reduce((a, b) => v(a) < v(b) ? a : b) : L.reduce((a, b) => v(a) < v(b) ? a : b);
  return Lo.length ? Lo.reduce((a, b) => v(a) > v(b) ? a : b) : L.reduce((a, b) => v(a) < v(b) ? a : b); }
function eRoll(h, deck, t, target, w) { h = h.slice(); for (let k = 0; k < deck.length && h.length; k++) { const c = ePol(h, deck[k], t, target - w); h.splice(h.indexOf(c), 1); if (eBeats(c, deck[k], t)) w++; } return w; }
function eVisit(hand, deck, t, target, strong) { // zwraca czy trafione
  let h = hand.slice(), w = 0;
  for (let k = 0; h.length; k++) {
    const l = deck[k], L = eLeg(h, l); let c = L[0];
    if (L.length > 1) { if (!strong) c = ePol(h, l, t, target - w); else { const sc = L.map(() => 0), rest = deck.slice(k + 1);
      for (let i = 0; i < 30; i++) { E.shuffle(rest); L.forEach((x, j) => { const h2 = h.filter(y => y !== x); if (eRoll(h2, rest, t, target, w + (eBeats(x, l, t) ? 1 : 0)) === target) sc[j]++; }); }
      c = L[sc.indexOf(Math.max(...sc))]; } }
    h.splice(h.indexOf(c), 1); if (eBeats(c, l, t)) w++;
  }
  return w === target;
}
function eChoose(hand, others, row, strong) {
  if (!strong) { // prosto: szacunek lew = figury atu i asy, cel najblizszy
    let best = row[0], bd = 1e9; for (const k of row) { const est = hand.filter(c => R(c) >= 7 || (S(c) === k.t && R(c) >= 4)).length; const d = Math.abs(est - k.n) - k.n * .01; if (d < bd) { bd = d; best = k; } } return best; }
  let best = row[0], bv = -1; for (const k of row) { let ok = 0; for (let i = 0; i < 24; i++) { const dk = E.shuffle(others.slice()); if (eRoll(hand, dk, k.t, k.n, 0) === k.n) ok++; } const v = ok * (1 + k.n * .02); if (v > bv) { bv = v; best = k; } } return best;
}
function emissaryK(N, a, b) {
  let wa = 0, ties = 0; const kk = [0, 0];
  for (let g = 0; g < N; g++) {
    const rul = [0, 0, 1, 1, 2, 2, 3, 3]; E.shuffle(rul); let row = rul.map((t, i) => ({ n: i + 1, t }));
    const got = [[], []]; const typ = [a, b];
    for (let v = 0; v < 12 && row.length; v++) {
      const p = (v + g) % 2; const d = E.shuffle(FULL.slice()); const hand = d.slice(0, 8), deck = d.slice(8);
      const k = eChoose(hand, deck, row, typ[p] === 'X');
      if (eVisit(hand, deck, k.t, k.n, typ[p] === 'X')) { got[p].push(k.n); row = row.filter(x => x !== k); }
    }
    const sc = got.map(x => x.length * 100 + x.reduce((s, y) => s + y, 0)); kk[0] += got[0].length; kk[1] += got[1].length;
    if (sc[0] > sc[1]) wa++; else if (sc[0] === sc[1]) ties++;
  }
  console.log('emissary kompet', a, 'vs', b, 'wygrane pierwszego', (100 * wa / N).toFixed(0) + '%', 'remisy', (100 * ties / N).toFixed(0) + '%', 'krolestw sr', (kk[0] / N).toFixed(1), (kk[1] / N).toFixed(1));
}

// ---- stosiki "odkryta na zakrytej" przeciw automie (Turnover Bridge solo, Skat oficerski solo) ----
// strona: {st: [[gora, spod]|[gora]], h: [tajne]}; zagrana gorna odslania spodnia po lewie
function stAvail(sd) { return sd.st.filter(x => x.length).map(x => x[0]).concat(sd.h); }
function stRemove(sd, c) { const i = sd.h.indexOf(c); if (i >= 0) { sd.h.splice(i, 1); return; } for (const x of sd.st) if (x[0] === c) { x.shift(); return; } }
const tBeats = (a, b, t) => S(a) === S(b) ? R(a) > R(b) : S(a) === t;
function autoPick(av, led, t, winC) { // polbrydz: zawsze chce
  let L = led >= 0 ? av.filter(c => S(c) === led) : av; if (!L.length) L = av;
  const v = c => R(c) + (S(c) === t ? 20 : 0);
  if (led < 0) return L.reduce((a, b) => v(b) > v(a) ? b : a);
  const W = L.filter(c => tBeats(c, winC, t)); return (W.length ? W : L).reduce((a, b) => v(b) < v(a) ? b : a);
}
function humHeur(av, led, t, winC) { return autoPick(av, led, t, winC); }
function stPlayOut(A, Hm, t, lead, T, polH) { // zwraca lewy gracza
  let tr = 0; for (let k = 0; k < T; k++) {
    const order = lead === 0 ? [Hm, A] : [A, Hm]; let led = -1, win = null, wp = -1;
    order.forEach((sd, i) => { const isH = sd === Hm; const av = stAvail(sd); const c = isH ? polH(av, led, t, win, k) : autoPick(av, led, t, win); stRemove(sd, c); if (led < 0) { led = S(c); win = c; wp = isH ? 0 : 1; } else if (tBeats(c, win, t)) { win = c; wp = isH ? 0 : 1; } });
    if (wp === 0) tr++; lead = wp;
  }
  return tr;
}
const cloneSd = sd => ({ st: sd.st.map(x => x.slice()), h: sd.h.slice() });
function stGame(cfg, strong) {
  const d = E.shuffle(E.deck(cfg.low)); let p = 0; const take = n => { const x = d.slice(p, p + n); p += n; return x; };
  const mk = (ns, nh) => { const st = []; for (let i = 0; i < ns; i++) st.push(take(cfg.depth)); return { st, h: take(nh) }; };
  const Hm = mk(cfg.hs, cfg.hh), A = mk(cfg.as, 0);
  const t = cfg.trump(Hm, A); let lead = cfg.lead;
  const known = () => new Set(stAvail(Hm).concat(stAvail(A)));
  const polX = (av, led, tt, win, k) => {
    let L = led >= 0 ? av.filter(c => S(c) === led) : av; if (!L.length) L = av; if (L.length === 1) return L[0];
    const sc = L.map(() => 0);
    for (let i = 0; i < cfg.M; i++) {
      // losuj zakryte (spodnie) karty obu stron z niewidocznych
      const kn = known(); const unk = d.filter((c, j) => j < p && !kn.has(c) && !gone.has(c)); E.shuffle(unk); let q = 0;
      const fill = sd => { const c = cloneSd(sd); for (const x of c.st) for (let j = 1; j < x.length; j++) x[j] = unk[q++]; return c; };
      const H2 = fill(Hm), A2 = fill(A);
      L.forEach((c, j) => { const h3 = cloneSd(H2), a3 = cloneSd(A2); stRemove(h3, c);
        // dokoncz biezaca lewe i reszte
        let tr = 0, nl;
        if (led < 0) { const ac = autoPick(stAvail(a3), S(c), tt, c); stRemove(a3, ac); nl = tBeats(ac, c, tt) ? 1 : 0; if (!nl) tr++; }
        else { nl = tBeats(c, win, tt) ? 0 : 1; if (!nl) tr++; }
        tr += stPlayOut(a3, h3, tt, nl, cfg.T - k - 1, humHeur); sc[j] += tr; });
    }
    return L[sc.indexOf(Math.max(...sc))];
  };
  const gone = new Set();
  let tr = 0;
  for (let k = 0; k < cfg.T; k++) {
    const order = lead === 0 ? [Hm, A] : [A, Hm]; let led = -1, win = null, wp = -1;
    for (const sd of order) { const isH = sd === Hm; const av = stAvail(sd); const c = isH ? (strong ? polX : humHeur)(av, led, t, win, k) : autoPick(av, led, t, win); stRemove(sd, c); gone.add(c); if (led < 0) { led = S(c); win = c; wp = isH ? 0 : 1; } else if (tBeats(c, win, t)) { win = c; wp = isH ? 0 : 1; } }
    if (wp === 0) tr++; lead = wp;
  }
  return tr;
}
function stacks(N, game, typ) {
  const most = sd => { const cnt = [0, 0, 0, 0]; sd.st.slice(0, 4).forEach(x => cnt[S(x[0])]++); return cnt.indexOf(Math.max(...cnt)); };
  const bestH = sd => { const v = [0, 0, 0, 0]; stAvail(sd).forEach(c => v[S(c)] += 1 + (R(c) >= 12 ? 1 : 0)); return v.indexOf(Math.max(...v)); };
  const CF = {
    turnover: { low: 2, depth: 2, hs: 12, hh: 2, as: 13, T: 26, trump: () => 3, lead: 1, M: 12, goal: 14 },
    turnoverW: { low: 2, depth: 2, hs: 12, hh: 2, as: 13, T: 26, trump: H => bestH(H), lead: 1, M: 12, goal: 14 },
    oficer: { low: 7, depth: 2, hs: 8, hh: 0, as: 8, T: 16, trump: null, lead: 0, M: 14, goal: 9 },
  }[game];
  const res = [];
  for (let g = 0; g < N; g++) { const cfg = { ...CF }; if (game === 'oficer') { const me = g % 2 === 0; cfg.trump = (H, A) => me ? bestH({ st: H.st.slice(0, 4), h: [] }) : most(A); cfg.lead = me ? 0 : 1; } res.push(stGame(cfg, typ === 'X')); }
  const pc = k => (100 * res.filter(x => x >= k).length / N).toFixed(0) + '%';
  console.log('stosiki', game, typ, 'lew srednio', avg(res).toFixed(1), 'cel', CF.goal, ':', pc(CF.goal), '| -1:', pc(CF.goal - 1), '+1:', pc(CF.goal + 1), '+2:', pc(CF.goal + 2));
}

// ---- Skat solo (wersja odchudzona: lewy, cel 6 z 10): ty samotny, dwie automy-obronczynie z kolumn ----
const SKV = [0, 0, 0, 0, 0, 0, 0, 2, 3, 4, 7, 0, 5, 6, 8]; // 7 8 9 10 J Q K A -> 7:2 8:3 9:4 10:7 Q:5 K:6 A:8
const skEff = (c, t) => R(c) === 11 ? { s: t, v: 20 + [3, 0, 1, 2][S(c)] } : { s: S(c), v: SKV[R(c)] }; // J: trefl>pik>kier>karo (0=♣ 1=♦ 2=♥ 3=♠)
const skBeats = (a, b, t) => { const x = skEff(a, t), y = skEff(b, t); return x.s === y.s ? x.v > y.v : x.s === t; };
function skLegal(av, led, t) { if (led < 0) return av; const f = av.filter(c => skEff(c, t).s === led); return f.length ? f : av; }
function skAuto(cols, led, t, win, partnerWins) { // chce zawsze; PODMIANKA
  const tops = cols.filter(x => x.length).map(x => x[0]); const L = skLegal(tops, led, t), fol = led >= 0 && L.some(c => skEff(c, t).s === led);
  const tv = c => skEff(c, t).v + (skEff(c, t).s === t ? 30 : 0);
  let val; if (led < 0) val = c => tv(c); else if (!partnerWins && L.some(c => skBeats(c, win, t))) val = c => skBeats(c, win, t) ? 1000 - tv(c) : -tv(c); else val = c => -tv(c);
  let b = L.reduce((a, c) => val(c) > val(a) ? c : a); const col = cols.find(x => x[0] === b);
  if (col.length > 1) { const u = col[1]; if ((!fol || skEff(u, t).s === led) && val(u) > val(b)) b = u; }
  return b;
}
function skRemove(cols, c) { for (let i = 0; i < cols.length; i++) { const k = cols[i].indexOf(c); if (k >= 0 && k < 2) { cols[i].splice(k, 1); return; } } }
function skHeur(h, led, t, win, isLast) { const L = skLegal(h, led, t); const tv = c => skEff(c, t).v + (skEff(c, t).s === t ? 30 : 0);
  if (led < 0) { const tr = L.filter(c => skEff(c, t).s === t); return tr.length >= 3 ? tr.reduce((a, c) => tv(c) > tv(a) ? c : a) : L.reduce((a, c) => tv(c) > tv(a) ? c : a); }
  const W = L.filter(c => skBeats(c, win, t)); return W.length ? W.reduce((a, c) => tv(c) < tv(a) ? c : a) : L.reduce((a, c) => tv(c) < tv(a) ? c : a); }
function skPlay(h, A, t, lead, k0, strong, M, gone) { // seats 0 = ty, 1, 2 = automy
  let tr = 0;
  for (let k = k0; k < 10; k++) {
    let led = -1, win = null, wp = -1;
    for (let i = 0; i < 3; i++) { const q = (lead + i) % 3; let c;
      if (q === 0) c = strong ? skMC(h, A, t, led, win, wp, i, k, M, gone, lead) : skHeur(h, led, t, win);
      else c = skAuto(A[q - 1], led, t, win, wp > 0);
      if (q === 0) h.splice(h.indexOf(c), 1); else skRemove(A[q - 1], c); if (gone) gone.add(c);
      if (led < 0) { led = skEff(c, t).s; win = c; wp = q; } else if (skBeats(c, win, t)) { win = c; wp = q; } }
    if (wp === 0) tr++; lead = wp;
  }
  return tr;
}
function skMC(h, A, t, led, win, wp, pos, k, M, gone, lead) {
  const L = skLegal(h, led, t); if (L.length === 1) return L[0]; const sc = L.map(() => 0);
  const vis = new Set(h); A.forEach(cols => cols.forEach(x => x.length && vis.add(x[0])));
  const unk = E.deck(7).filter(c => !vis.has(c) && !gone.has(c) && !skDisc.has(c));
  for (let m = 0; m < M; m++) { E.shuffle(unk); let q = 0; const A2 = A.map(cols => cols.map(x => x.map((c, j) => j ? unk[q++] : c)));
    L.forEach((c, j) => { const h2 = h.filter(x => x !== c), A3 = A2.map(cs => cs.map(x => x.slice())); let ld = led, w = win, wpp = wp; if (ld < 0) { ld = skEff(c, t).s; w = c; wpp = 0; } else if (skBeats(c, w, t)) { w = c; wpp = 0; }
      for (let i = pos + 1; i < 3; i++) { const q2 = (lead + i) % 3; const cc = skAuto(A3[q2 - 1], ld, t, w, wpp > 0); skRemove(A3[q2 - 1], cc); if (skBeats(cc, w, t)) { w = cc; wpp = q2; } }
      let tr = wpp === 0 ? 1 : 0; tr += skPlay(h2, A3, t, wpp, k + 1, false, 0, null); sc[j] += tr; }); }
  return L[sc.indexOf(Math.max(...sc))];
}
let skDisc = new Set();
function skat(N, typ) {
  const res = [];
  for (let g = 0; g < N; g++) {
    const d = E.shuffle(E.deck(7)); let h = d.slice(0, 12); const A = [d.slice(12, 22), d.slice(22, 32)].map(x => { const c = [[], [], [], []]; x.forEach((y, i) => c[i % 4].push(y)); return c; });
    // wybor atu i odlozenie 2: najwiecej atu (z waletami) + figury
    let bt = 0, bv = -1; for (let t = 0; t < 4; t++) { const v = h.filter(c => skEff(c, t).s === t).length * 2 + h.filter(c => SKV[R(c)] >= 7).length; if (v > bv) { bv = v; bt = t; } }
    const keep = c => (skEff(c, bt).s === bt ? 100 : 0) + skEff(c, bt).v * 3 + h.filter(x => S(x) === S(c) && R(x) !== 11).length;
    h.sort((a, b) => keep(b) - keep(a)); skDisc = new Set(h.slice(10)); h = h.slice(0, 10);
    const lead = g % 3; res.push(skPlay(h, A, bt, lead, 0, typ === 'X', 16, new Set()));
  }
  const pc = k => (100 * res.filter(x => x >= k).length / N).toFixed(0) + '%';
  console.log('skat solo', typ, 'lew sr', avg(res).toFixed(1), '6+', pc(6), '7+', pc(7), '8+', pc(8), '5+', pc(5));
}
module.exports = { avg };
if (require.main === module) {
  const a = process.argv; E.setSeed(5);
  if (a[2] === 'emissary') emissaryK(+a[3], a[4], a[5]);
  if (a[2] === 'stosiki') stacks(+a[3], a[4], a[5]);
  if (a[2] === 'skat') skat(+a[3], a[4]);
  if (a[2] === 'ohhell') ohhell(+a[3], a[4], +(a[5] || 4), +(a[6] || 3));
}
