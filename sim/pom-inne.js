// pomysly nielewowe: node pom-inne.js gops N graczy wariant(base|unik|moce)
const F = require('./pomfw.js'); const { E, S, R, shuffle, rnd, pct, ci, avg } = F;
// ===== GOPS =====
function gopsGame(nP, v, types, M) {
  const hands = Array.from({ length: nP }, () => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]); const prizes = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]);
  const pv = c => v === 'moce' && c === 11 ? 0 : c; const score = Array(nP).fill(0); const played = hands.map(() => []);
  const weak = (h, pot, i) => { const tgt = pot > 13 ? 13 : pot; const s = h.slice().sort((a, b) => Math.abs(a - tgt) - Math.abs(b - tgt)); return rnd() < .3 && s.length > 1 ? s[1] : s[0]; };
  const resolve = (bids, pot, k, sc, hs, pl) => { // zwraca nowe pot
    let win = -1; const mx = Math.max(...bids); const top = bids.map((b, i) => b === mx ? i : -1).filter(i => i >= 0);
    if (top.length === 1) win = top[0];
    else if (v === 'unik' || (nP > 2 && v !== 'base')) { const cnt = {}; bids.forEach(b => cnt[b] = (cnt[b] || 0) + 1); const un = bids.map((b, i) => cnt[b] === 1 ? i : -1).filter(i => i >= 0); if (un.length) win = un.reduce((a, b) => bids[b] > bids[a] ? b : a); }
    if (win >= 0) { sc[win] += pot.val; if (pot.power && pl[win].length) { const back = pl[win].reduce((a, b) => b > a ? b : a); pl[win].splice(pl[win].indexOf(back), 1); hs[win].push(back); } return { val: 0, power: 0 }; }
    return pot; };
  let pot = { val: 0, power: 0 };
  for (let k = 0; k < 13; k++) {
    const pr = prizes[k]; pot = { val: pot.val + pv(pr), power: pot.power || (v === 'moce' && pr === 11) };
    if (!hands[0].length) break;
    const bids = hands.map((h, i) => {
      if (types[i] !== 'X') return weak(h, pot.val, i);
      const sc = h.map(() => 0);
      for (let m = 0; m < M; m++) { const fut = shuffle(prizes.slice(k + 1)); h.forEach((c, j) => {
          const hs = hands.map(x => x.slice()), pl = played.map(x => x.slice()), s2 = score.slice(); const b = hs.map((x, q) => q === i ? c : weak(x, pot.val, q));
          b.forEach((x, q) => { hs[q].splice(hs[q].indexOf(x), 1); pl[q].push(x); }); let p2 = resolve(b, { ...pot }, k, s2, hs, pl);
          for (let kk = 0; kk < fut.length && hs[0].length; kk++) { p2 = { val: p2.val + pv(fut[kk]), power: p2.power || (v === 'moce' && fut[kk] === 11) }; const bb = hs.map((x, q) => weak(x, p2.val, q)); bb.forEach((x, q) => { hs[q].splice(hs[q].indexOf(x), 1); pl[q].push(x); }); p2 = resolve(bb, p2, kk, s2, hs, pl); }
          const mx = Math.max(...s2); sc[j] += s2[i] === mx ? (s2.filter(x => x === mx).length > 1 ? .5 : 1) : 0; }); }
      return h[sc.indexOf(Math.max(...sc))]; });
    bids.forEach((b, i) => { hands[i].splice(hands[i].indexOf(b), 1); played[i].push(b); });
    pot = resolve(bids, pot, k, score, hands, played);
  }
  return score;
}
function gops(N, nP, v) {
  let w = 0, t = 0; const W = []; let lost = 0;
  for (let g = 0; g < N; g++) { const X = g % nP; const types = Array(nP).fill('h'); types[X] = 'X'; const s = gopsGame(nP, v, types, 20); const mx = Math.max(...s);
    if (s[X] === mx) { if (s.filter(x => x === mx).length > 1) t++; else w++; } }
  // ten sam test: slaby vs slaby - ile remisow
  let tt = 0; for (let g = 0; g < N; g++) { const s = gopsGame(nP, v, Array(nP).fill('h'), 0); const mx = Math.max(...s); if (s.filter(x => x === mx).length > 1) tt++; }
  console.log('gops', nP, 'os', v, 'mocny wygrywa', pct(w, N), ci(w, N), 'remis o 1. miejsce', pct(t, N), '| slabi miedzy soba: remisy', pct(tt, N));
}
// ===== Gin: base (oczka, puk <= 10, gin 20, podciecie 10, do 100) | lic (luzne karty: puk <= 2, gin +3, podciecie 2, do 15) =====
// karta: suit*16 + r, r 1..13 (as nisko)
const gR = c => c & 15, gS = c => c >> 4; const gVal = c => Math.min(10, gR(c));
function ginBest(h, w) { // min. suma wag luznych; zwraca {d, melds, loose}
  const s = h.slice().sort((a, b) => gR(a) - gR(b) || gS(a) - gS(b)); let best = { d: 1e9 };
  const rec = (rest, melds, loose, d) => {
    if (d >= best.d) return; if (!rest.length) { best = { d, melds: melds.map(m => m.slice()), loose: loose.slice() }; return; }
    const c = rest[0], r1 = rest.slice(1);
    // set
    const same = r1.filter(x => gR(x) === gR(c));
    if (same.length >= 2) { const combos = same.length === 2 ? [same] : [same, [same[0], same[1]], [same[0], same[2]], [same[1], same[2]]];
      for (const cmb of combos) rec(r1.filter(x => !cmb.includes(x)), melds.concat([[c, ...cmb]]), loose, d); }
    // run od c
    let run = [c], nx = c + 1; while (r1.includes(nx) && gR(nx) <= 13) { run.push(nx); nx++; if (run.length >= 3) rec(r1.filter(x => !run.includes(x)), melds.concat([run.slice()]), loose, d); }
    rec(r1, melds, loose.concat([c]), d + w(c));
  };
  rec(s, [], [], 0); return best;
}
function ginLayoff(melds, loose) { // obronca doklada luzne do ukladow pukajacego
  let L = loose.slice(), ch = true; const M = melds.map(m => m.slice());
  while (ch) { ch = false; for (const c of L) for (const m of M) { const isSet = gR(m[0]) === gR(m[1]);
        if (isSet ? (gR(c) === gR(m[0]) && m.length < 4) : (gS(c) === gS(m[0]) && (c === Math.min(...m) - 1 || c === Math.max(...m) + 1))) { m.push(c); L = L.filter(x => x !== c); ch = true; break; } } }
  return L; }
function ginHand(v, types, dealer) {
  const W = v === 'lic' ? (() => 1) : gVal; const KN = v === 'lic' ? 2 : 10;
  const d = []; for (let s = 0; s < 4; s++) for (let r = 1; r <= 13; r++) d.push(s * 16 + r); shuffle(d);
  const H = [d.slice(0, 10), d.slice(10, 20)]; const stock = d.slice(21); const disc = [d[20]]; const picked = [new Set(), new Set()], thrown = [new Set(), new Set()];
  let p = 1 - dealer; let UNSEEN = [];
  const danger = (c, opp) => { let x = 0; for (const q of picked[opp]) { if (gR(q) === gR(c)) x += 2; if (gS(q) === gS(c) && Math.abs(gR(q) - gR(c)) <= 2) x += 2; } for (const q of thrown[opp]) if (gR(q) === gR(c) || (gS(q) === gS(c) && Math.abs(gR(q) - gR(c)) === 1)) x -= 1; return x; };
  const choose = (h, strong, opp) => { // najlepsze odrzucenie
    let best = null, bv = 1e9; for (const c of h) { const h2 = h.filter(x => x !== c); const b = ginBest(h2, W); let val = b.d * (v === 'lic' ? 5 : 1) - W(c) * .01;
      if (strong) { // wartosc oczekiwana po nastepnym dobraniu (nieznane karty) + nie karm przeciwnika
        const unseen = UNSEEN.filter(u => !h.includes(u)); let e = 0; const smp = unseen.length > 16 ? shuffle(unseen.slice()).slice(0, 16) : unseen;
        for (const u of smp) { const h3 = h2.concat([u]); let m = 1e9; for (const x of h3) { const dd = ginBest(h3.filter(y => y !== x), W).d; if (dd < m) m = dd; } e += Math.min(m, b.d); }
        val = (b.d * .4 + .6 * e / smp.length) * (v === 'lic' ? 5 : 1) + danger(c, opp) * (v === 'lic' ? .5 : 1); }
      if (val < bv) { bv = val; best = c; } } return best; };
  for (let turn = 0; turn < 80; turn++) {
    if (stock.length <= 2) return { w: -1, pts: 0 };
    const h = H[p], o = 1 - p, strong = types[p] === 'X'; if (strong) UNSEEN = d.filter(x => !disc.includes(x) && !h.includes(x) && !picked[o].has(x));
    const top = disc[disc.length - 1]; const cur = ginBest(h, W).d; const withTop = ginBest(h.concat([top]).filter(x => x !== choose(h.concat([top]), false, o)), W).d;
    let take = withTop < cur - (v === 'lic' ? 0 : 1); if (strong) take = withTop < cur && (withTop <= cur - 1 || v === 'lic');
    if (take) { h.push(disc.pop()); picked[p].add(top); } else h.push(stock.shift());
    const c = choose(h, strong, o); h.splice(h.indexOf(c), 1); disc.push(c); thrown[p].add(c);
    const b = ginBest(h, W);
    let knock = b.d <= KN; if (knock && strong && b.d > 0) { // mocny: przy duzym zapasie czasu i malej rece czekaj na gina; w lic pukaj, gdy przeciwnik nic nie zbiera
      const early = stock.length > 18; if (v === 'lic') knock = b.d <= (early ? 1 : 2); else knock = b.d <= (+(process.env.GK || 10)); }
    if (knock) {
      const ob = ginBest(H[o], W); let od = b.d === 0 ? ob.d : ginLayoff(b.melds, ob.loose).reduce((a, x) => a + W(x), 0);
      if (b.d === 0) return { w: p, pts: od + (v === 'lic' ? 3 : 20) };
      if (od <= b.d) return { w: o, pts: b.d - od + (v === 'lic' ? 2 : 10) };
      return { w: p, pts: od - b.d };
    }
    p = o;
  }
  return { w: -1, pts: 0 };
}
function gin(N, v) {
  let wins = 0, hands = 0, voids = 0; const goal = v === 'lic' ? 15 : 100;
  for (let g = 0; g < N; g++) { const X = g % 2, types = X ? ['h', 'X'] : ['X', 'h']; const sc = [0, 0]; let k = 0;
    for (; k < 60; k++) { const r = ginHand(v, types, k % 2); hands++; if (r.w < 0) { voids++; continue; } sc[r.w] += r.pts; if (Math.max(...sc) >= goal) break; }
    if (sc[X] > sc[1 - X]) wins++; }
  console.log('gin', v, 'mocny wygrywa', pct(wins, N), ci(wins, N), 'rozdan na partie', (hands / N).toFixed(1), 'niewazne', pct(voids, hands));
}

// ===== Remik lewowy (2 os, 32 karty): lewy decyduja, ktore karty trafia do wykladek =====
const RLP = (n, run) => process.env.RLV === 'karty' ? n : (n === 3 ? 2 : n === 4 ? 4 : run ? 6 : 4);
function rlScore(cards) { // maks. punkty z podzialu na uklady: grupy 3=2,4=4; ciagi 3=2,4=4,5+=6
  const s = cards.slice().sort((a, b) => R(a) - R(b) || S(a) - S(b)); let best = 0;
  const rec = (rest, pts) => {
    if (!rest.length) { if (pts > best) best = pts; return; }
    // gorne ograniczenie: kazda karta max 1.2 pkt
    if (pts + rest.length * 1.5 <= best) return;
    const c = rest[0], r1 = rest.slice(1);
    const same = r1.filter(x => R(x) === R(c));
    if (same.length >= 2) { rec(r1.filter(x => !same.slice(0, 2).includes(x)), pts + RLP(3, 0)); if (same.length >= 3) rec(r1.filter(x => !same.includes(x)), pts + RLP(4, 0));
      if (same.length === 3) for (const sk of same) { const cm = same.filter(x => x !== sk); rec(r1.filter(x => !cm.includes(x)), pts + RLP(3, 0)); } }
    const run = [c]; let nx = c + 1; while (r1.includes(nx)) { run.push(nx); nx++; if (run.length >= 3) rec(r1.filter(x => !run.includes(x)), pts + RLP(run.length, 1)); }
    rec(r1, pts);
  };
  rec(s, 0); return best;
}
function rlPot(tab, x) { // przyrost + potencjal karty x dla wykladki
  const d = rlScore(tab.concat([x])) - rlScore(tab); let p = 0; for (const y of tab) { if (R(y) === R(x)) p += .5; if (S(y) === S(x) && Math.abs(R(y) - R(x)) <= 2) p += .4; } return d * 1.5 + p; }
const RL = {
  toMove: st => st.ph === 'play' ? st.turn : st.ph === 'assign' ? st.tw : st.tw,
  legal(st) {
    if (st.ph === 'assign') return [{ keep: st.lastT[0] }, { keep: st.lastT[1] }];
    if (st.ph === 'draw') return st.open.length === 2 ? [{ take: 0 }, { take: 1 }] : [{ take: 0 }];
    const h = st.hands[st.turn]; if (!st.trick.length) return h; const f = h.filter(c => S(c) === S(st.trick[0])); return f.length ? f : h;
  },
  clone: st => ({ ...st, hands: st.hands.map(h => h.slice()), tab: st.tab.map(t => t.slice()), open: st.open.slice(), talon: st.talon.slice(), trick: st.trick.slice(), lastT: st.lastT.slice(), gone: new Set(st.gone) }),
  apply(st, m) {
    if (st.ph === 'assign') { const o = st.lastT[0] === m.keep ? st.lastT[1] : st.lastT[0]; st.tab[st.tw].push(m.keep); st.tab[1 - st.tw].push(o); if (st.open.length) st.ph = 'draw'; else { st.ph = 'play'; st.turn = st.tw; } return; }
    if (st.ph === 'draw') { const c = st.open[m.take], o = st.open[1 - m.take]; st.hands[st.tw].push(c); if (o !== undefined) st.hands[1 - st.tw].push(o); st.open = st.talon.splice(0, 2); st.ph = 'play'; st.turn = st.tw; return; }
    const p = st.turn; const h = st.hands[p]; h.splice(h.indexOf(m), 1); st.gone.add(m); st.trick.push(m);
    if (st.trick.length === 1) { st.lead = p; st.turn = 1 - p; return; }
    const [a, b] = st.trick; const w = S(b) === S(a) && R(b) > R(a) ? 1 - st.lead : st.lead; st.tw = w; st.lastT = st.trick.slice(); st.trick = []; st.done++; st.ph = 'assign';
  },
  det(st, me) { const x = RL.clone(st), o = 1 - me; const vis = new Set([...st.hands[me], ...st.gone, ...st.open]); const pool = shuffle(st.univ.filter(c => !vis.has(c)));
    x.hands[o] = pool.slice(0, st.hands[o].length); x.talon = pool.slice(st.hands[o].length); return x; },
  heur(st) {
    if (st.ph === 'assign') { const t = st.tab[st.tw]; const [a, b] = st.lastT; return { keep: rlPot(t, a) >= rlPot(t, b) ? a : b }; }
    if (st.ph === 'draw') { if (st.open.length < 2) return { take: 0 }; const h = st.tab[st.tw].concat(st.hands[st.tw]); return { take: rlPot(h, st.open[0]) >= rlPot(h, st.open[1]) ? 0 : 1 }; }
    const p = st.turn, L = RL.legal(st), me = st.tab[p].concat(st.hands[p].filter(c => !L.includes(c)));
    if (!st.trick.length) return L.reduce((a, b) => rlPot(me, b) < rlPot(me, a) ? b : a);
    const l = st.trick[0]; const W = L.filter(c => S(c) === S(l) && R(c) > R(l)); const want = rlPot(st.tab[p], l) > .5;
    if (want && W.length) return W.reduce((a, b) => R(b) < R(a) ? b : a);
    return L.reduce((a, b) => rlPot(me, b) < rlPot(me, a) ? b : a);
  },
  over: st => st.done >= 16 && st.ph === 'play',
  val(st, me) { const a = rlScore(st.tab[me]), b = rlScore(st.tab[1 - me]); return (a > b ? 1 : a === b ? .5 : 0) + (a - b) * .05; },
};
function rlDeal(lead) { const d = shuffle(E.deck(7)); return { hands: [d.slice(0, 8), d.slice(8, 16)], open: d.slice(16, 18), talon: d.slice(18), tab: [[], []], univ: d.slice(), trick: [], turn: lead, done: 0, ph: 'play', gone: new Set(), lastT: [] }; }
function remikLewowy(N, M) {
  let w = 0, t = 0; const pts = [];
  for (let g = 0; g < N; g++) { const X = g % 2, types = X ? ['h', 'X'] : ['X', 'h']; const sc = [0, 0];
    for (let k = 0; k < 2; k++) { const st = F.playDeal(RL, rlDeal(k), types, M); sc[0] += rlScore(st.tab[0]); sc[1] += rlScore(st.tab[1]); }
    pts.push(sc[X], sc[1 - X]); if (sc[X] > sc[1 - X]) w++; else if (sc[0] === sc[1]) t++; }
  // slaby ze slabym: remisy
  let tt = 0; for (let g = 0; g < N; g++) { const sc = [0, 0]; for (let k = 0; k < 2; k++) { const st = F.playDeal(RL, rlDeal(k), ['h', 'h'], 0); sc[0] += rlScore(st.tab[0]); sc[1] += rlScore(st.tab[1]); } if (sc[0] === sc[1]) tt++; }
  console.log('remik lewowy: mocny wygrywa', pct(w, N), ci(w, N), 'remis', pct(t, N), 'pkt na partie (2 rozdania) sr', avg(pts).toFixed(1), '| slabi miedzy soba remisy', pct(tt, N));
}

// ===== Remik z rynkiem (2 os, 52 karty, rynek 5, rozbojnik, 4 rozdania; -1 za karte na rece) =====
const W1 = () => 1;
function rrExt(m, c) { if (m.set) return gR(c) === gR(m.c[0]) && m.c.length < 4 && !m.c.some(x => gS(x) === gS(c)); const lo = Math.min(...m.c), hi = Math.max(...m.c); return gS(c) === gS(m.c[0]) && (c === lo - 1 || c === hi + 1) && gR(c) >= 1 && gR(c) <= 13; }
function rrLay(h, table, strong) { // wyklada wszystko, co sie da; zwraca reke
  let hand = h.slice();
  const b = ginBest(hand, W1); for (const m of b.melds || []) { table.push({ set: gR(m[0]) === gR(m[1]), c: m.slice() }); hand = hand.filter(x => !m.includes(x)); }
  let ch = true; while (ch) { ch = false; for (const c of hand) { const m = table.find(t => rrExt(t, c)); if (m) { m.c.push(c); hand = hand.filter(x => x !== c); ch = true; break; } } }
  if (strong) { // rozbojnik: zabierz skrajna karte z ukladu (>=4), jesli z dwiema z reki tworzy nowy uklad
    let again = true; while (again) { again = false;
      for (const t of table) { if (t.c.length < 4) continue; const ends = t.set ? t.c.slice() : [Math.min(...t.c), Math.max(...t.c)];
        for (const e of ends) { const nb = ginBest(hand.concat([e]), W1); const cur = ginBest(hand, W1); if (nb.d < cur.d - 1 + 1e-9 && nb.d <= cur.d - 2) { t.c = t.c.filter(x => x !== e); hand = hand.concat([e]);
            for (const m of nb.melds) if (m.includes(e)) { table.push({ set: gR(m[0]) === gR(m[1]), c: m.slice() }); hand = hand.filter(x => !m.includes(x)); }
            again = true; break; } }
        if (again) break; } }
    let c2 = true; while (c2) { c2 = false; for (const c of hand) { const m = table.find(t => rrExt(t, c)); if (m) { m.c.push(c); hand = hand.filter(x => x !== c); c2 = true; break; } } }
  }
  return hand; }
function rrUseful(hand, table, c) { const b = ginBest(hand.concat([c]), W1).d; const a = ginBest(hand, W1).d; let v = a - b; if (table.some(t => rrExt(t, c))) v += 1; return v; }
function rrDeal(types, dealer) {
  const d = []; for (let s = 0; s < 4; s++) for (let r = 1; r <= 13; r++) d.push(s * 16 + r); shuffle(d);
  const H = [d.splice(0, 10), d.splice(0, 10)], mk = d.splice(0, +(process.env.RMK || 5)), disc = []; const table = []; let p = 1 - dealer, closer = -1;
  for (let t = 0; t < 200; t++) {
    const strong = types[p] === 'X'; let h = H[p];
    // dobranie: rynek albo wierzch odrzuconych (tylko gdy od razu wyklada z nia uklad)
    let take = null, src = 'mk';
    if (disc.length) { const top = disc[disc.length - 1]; const nb = ginBest(h.concat([top]), W1); if (nb.melds && nb.melds.some(m => m.includes(top))) { take = top; src = 'disc'; } }
    if (!take || strong) { let bi = 0, bv = -1e9; mk.forEach((c, i) => { const v = strong ? rrUseful(h, table, c) + (gR(c) >= 4 && gR(c) <= 10 ? .1 : 0) : (h.some(x => gR(x) === gR(c) || (gS(x) === gS(c) && Math.abs(gR(x) - gR(c)) <= 1)) ? 1 : 0) - i * .01; if (v > bv) { bv = v; bi = i; } });
      if (!take || (strong && bv > rrUseful(h, table, take))) { take = mk[bi]; src = 'mk'; mk.splice(bi, 1); if (d.length) mk.push(d.pop()); } else disc.pop(); }
    else disc.pop();
    h = h.concat([take]); h = rrLay(h, table, strong);
    if (h.length) { // odrzucenie: najmniej przydatna
      let best = h[0], bv = 1e9; for (const c of h) { const rest = h.filter(x => x !== c); let v = ginBest(rest, W1).d * 3 - (strong ? 0 : gR(c) * .01); if (strong) v += (table.some(tb => rrExt(tb, c)) ? -0 : 0) + (H[1 - p].length <= 3 ? gR(c) * 0 : 0); if (v < bv) { bv = v; best = c; } }
      h = h.filter(x => x !== best); disc.push(best); }
    H[p] = h;
    if (closer >= 0) break;
    if (!h.length) closer = p;
    if (!mk.length && !d.length) break;
    p = 1 - p;
  }
  return [H[0].length, H[1].length];
}
function remikRynek(N) {
  let w = 0, t = 0;
  for (let g = 0; g < N; g++) { const X = g % 2, types = X ? ['h', 'X'] : ['X', 'h']; const sc = [0, 0]; for (let k = 0; k < 4; k++) { const r = rrDeal(types, k % 2); sc[0] -= r[0]; sc[1] -= r[1]; }
    if (sc[X] > sc[1 - X]) w++; else if (sc[0] === sc[1]) t++; }
  console.log('remik z rynkiem 2 os: mocny wygrywa', pct(w, N), ci(w, N), 'remis', pct(t, N));
}

// ===== Kanasta odchudzona 2 os (104 karty bez dzikich): stos odrzuconych (bierze sie caly) | rynek 5; kanasta = 7 (albo 5 na jednej talii) =====
function kanDeal(v, types, dealer, K) {
  const decks = v === 'jedna' ? 1 : 2; const d = []; for (let k = 0; k < decks; k++) for (let r = 0; r < 13; r++) for (let s = 0; s < 4; s++) d.push(r); shuffle(d);
  const per = decks * 4; const hand0 = decks === 1 ? 11 : 15; const H = [d.splice(0, hand0), d.splice(0, hand0)]; const T = [new Array(13).fill(0), new Array(13).fill(0)];
  const rynek = v === 'rynek'; let mk = rynek ? d.splice(0, 5) : []; let pile = rynek ? [] : [d.shift()]; const dead = new Array(13).fill(0);
  let p = 1 - dealer; const kans = q => T[q].filter(x => x >= K).length; let closer = -1;
  for (let t = 0; t < 400 && closer < 0; t++) {
    const h = H[p], o = 1 - p, strong = types[p] === 'X'; const cnt = r => h.filter(x => x === r).length;
    const seen = r => T[0][r] + T[1][r] + dead[r] + cnt(r); const left = r => per - seen(r); // jeszcze w grze u innych/talii
    const val = r => (T[p][r] >= K ? -3 : 0) + (T[p][r] > 0 ? 2 + T[p][r] : 0) + cnt(r) * 1.5 + (strong ? ((T[p][r] + cnt(r) + left(r) >= K ? 1.5 : -4) - (T[o][r] > 0 && T[o][r] < K ? 1 : 0)) : 0);
    // dobieranie
    if (rynek) { if (!mk.length) break; const pick = strong ? mk.reduce((a, r) => val(r) > val(a) ? r : a) : mk.reduce((a, r) => cnt(r) > cnt(a) ? r : a); mk.splice(mk.indexOf(pick), 1); h.push(pick); if (d.length) mk.push(d.shift()); }
    else { const top = pile[pile.length - 1]; const can = pile.length && (cnt(top) >= 2 || (T[p][top] > 0 && T[p][top] < K));
      const want = can && (strong ? pile.length >= 2 || val(top) > 3 : true);
      if (want) { h.push(...pile); pile = []; } else { if (!d.length) break; h.push(d.shift()); if (d.length) h.push(d.shift()); } }
    // wykladanie
    for (let r = 0; r < 13; r++) { const c = cnt(r); if (T[p][r] >= K && !(strong && 0)) { // nadwyzka ponad kanaste: doklada (pozbywa sie kart)
        if (c) { T[p][r] += c; for (let i = 0; i < c; i++) h.splice(h.indexOf(r), 1); } continue; }
      if (T[p][r] > 0 || c >= 3) { if (c) { T[p][r] += c; for (let i = 0; i < c; i++) h.splice(h.indexOf(r), 1); } } }
    if (!h.length) { if (kans(p) >= 1) { closer = p; break; } }
    // odrzucenie
    if (h.length) { let bad; if (strong) { const v2 = r => cnt(r) * 2 + (left(r) + T[p][r] + cnt(r) >= K ? 2 : -3) + (!rynek && (H[o].length && T[o][r] > 0 && T[o][r] < K) ? 4 : 0); bad = h.reduce((a, r) => v2(r) < v2(a) ? r : a); }
      else bad = h.reduce((a, r) => cnt(r) < cnt(a) ? r : a);
      h.splice(h.indexOf(bad), 1); if (rynek) dead[bad]++; else pile.push(bad);
      if (!h.length && kans(p) >= 1) { closer = p; break; } }
    p = o;
  }
  const sc = [kans(0), kans(1)]; if (closer >= 0) sc[closer]++; return sc;
}
function kanastaK(N, v) {
  let w = 0, t = 0; const K = v === 'jedna' ? 5 : 7; let tot = 0;
  for (let g = 0; g < N; g++) { const X = g % 2, types = X ? ['h', 'X'] : ['X', 'h']; const sc = [0, 0]; for (let k = 0; k < 3; k++) { const r = kanDeal(v, types, k % 2, K); sc[0] += r[0]; sc[1] += r[1]; }
    tot += sc[0] + sc[1]; if (sc[X] > sc[1 - X]) w++; else if (sc[0] === sc[1]) t++; }
  console.log('kanasta odchudzona', v, 'mocny wygrywa', pct(w, N), ci(w, N), 'remis', pct(t, N), 'pkt obu na partie', (tot / N).toFixed(1));
}

// ===== Cuttle: 2 os (cel 21) | 4 os w parach (punkty pary wspolnie, cel 30) =====
// karta: suit*16 + r (1..13), kolory ♣0 ♦1 ♥2 ♠3 (starszenstwo do zatapiania)
const cR = c => c & 15, cS = c => c >> 4; const cBig = (a, b) => cR(a) > cR(b) || (cR(a) === cR(b) && cS(a) > cS(b));
const KG = [1, 14 / 21, 10 / 21, 7 / 21, 5 / 21];
function cutGoal(st, tm) { const k = st.perm.reduce((a, pm, i) => a + (st.team[i] === tm ? pm.filter(c => cR(c) === 13).length : 0), 0); return Math.round(st.base * KG[Math.min(4, k)]); }
function cutPts(st, tm) { return st.pc.filter(x => st.team[x.own] === tm).reduce((a, x) => a + cR(x.c), 0); }
function cutProt(st, p) { return st.perm[p].some(c => cR(c) === 12); }
function cutWin(st) { for (const tm of [0, 1]) if (cutPts(st, tm) >= cutGoal(st, tm)) return tm; return -1; }
function cutEval(st, tm) { const w = cutWin(st); if (w >= 0) return w === tm ? 10 : -10; const pr = t => cutPts(st, t) / cutGoal(st, t); let e = 3 * (pr(tm) - pr(1 - tm));
  for (let i = 0; i < st.n; i++) { const s = st.team[i] === tm ? 1 : -1; e += s * (st.hands[i].length * .04 + st.perm[i].filter(c => cR(c) === 12).length * .15 + st.perm[i].filter(c => cR(c) === 8).length * .05); } return e; }
function cutActs(st, p) {
  const h = st.hands[p], A = []; const opp = [...Array(st.n).keys()].filter(i => st.team[i] !== st.team[p]);
  if (st.deck.length) A.push({ t: 'draw' }); else A.push({ t: 'pass' });
  for (const c of h) { const r = cR(c);
    if (r <= 10) { A.push({ t: 'pt', c }); for (const x of st.pc) if (st.team[x.own] !== st.team[p] && cBig(c, x.c)) A.push({ t: 'scut', c, x: x.c }); }
    if (r === 1 && st.pc.length) A.push({ t: 'one', c });
    if (r === 2) for (const q of opp) { if (cutProt(st, q)) { for (const y of st.perm[q]) if (cR(y) === 12) A.push({ t: 'one', c, tp: y, q }); } else for (const y of st.perm[q]) A.push({ t: 'one', c, tp: y, q }); for (const x of st.pc) if (st.team[x.own] !== st.team[p] && x.js.length && !cutProt(st, x.own)) A.push({ t: 'one', c, tj: x.c }); }
    if (r === 3 && st.scrap.length) A.push({ t: 'one', c });
    if (r === 4) for (const q of opp) if (st.hands[q].length) A.push({ t: 'one', c, q });
    if (r === 5 && st.deck.length) A.push({ t: 'one', c });
    if (r === 6 && (st.perm.some(x => x.length) || st.pc.some(x => x.js.length))) A.push({ t: 'one', c });
    if (r === 7 && st.deck.length) A.push({ t: 'one', c });
    if (r === 9) for (const q of opp) if (!cutProt(st, q)) for (const y of st.perm[q]) A.push({ t: 'one', c, tp: y, q });
    if (r === 8 || r === 12 || r === 13) A.push({ t: 'perm', c });
    if (r === 11) for (const x of st.pc) if (st.team[x.own] !== st.team[p] && !cutProt(st, x.own)) A.push({ t: 'jack', c, x: x.c });
  }
  return A;
}
function cutRm(st, p, c) { const h = st.hands[p]; h.splice(h.indexOf(c), 1); }
function cutDo(st, p, a, noCounter) {
  if (a.t === 'draw') { st.hands[p].push(st.deck.shift()); st.passes = 0; return; }
  if (a.t === 'pass') { st.passes++; return; }
  st.passes = 0;
  if (a.c !== undefined && st.hands[p].includes(a.c)) cutRm(st, p, a.c);
  if (a.t === 'pt') { st.pc.push({ c: a.c, own: p, orig: p, js: [] }); return; }
  if (a.t === 'scut') { const i = st.pc.findIndex(x => x.c === a.x); const x = st.pc[i]; st.pc.splice(i, 1); st.scrap.push(a.c, x.c, ...x.js); return; }
  if (a.t === 'perm') { st.perm[p].push(a.c); return; }
  if (a.t === 'jack') { const x = st.pc.find(y => y.c === a.x); x.js.push(a.c); x.own = p; return; }
  // jednorazowe: kontra dwojka (heurystyka), lancuch
  if (!noCounter) { let who = p, k = 0; for (;;) { const resp = [...Array(st.n).keys()].filter(i => st.team[i] !== st.team[who]);
      let cnt = null; for (const q of resp) { const two = st.hands[q].find(c => cR(c) === 2); if (!two) continue; const harm = cutHarm(st, p, a, st.team[q]); if ((k % 2 === 0 && harm > .25) || (k % 2 === 1 && harm < -.25)) { cnt = { q, two }; break; } }
      if (!cnt) break; cutRm(st, cnt.q, cnt.two); st.scrap.push(cnt.two); who = cnt.q; k++; }
    st.scrap.push(a.c); if (k % 2 === 1) return; }
  else st.scrap.push(a.c);
  const r = cR(a.c);
  if (r === 1) { for (const x of st.pc) st.scrap.push(x.c, ...x.js); st.pc = []; }
  if (r === 2) { if (a.tp !== undefined) { st.perm[a.q].splice(st.perm[a.q].indexOf(a.tp), 1); st.scrap.push(a.tp); } else { const x = st.pc.find(y => y.c === a.tj); if (x) { st.scrap.push(x.js.pop()); x.own = x.js.length ? (x.js.length % 2 ? x.own : x.orig) : x.orig; } } }
  if (r === 3) { const best = st.scrap.filter(c => c !== a.c).reduce((b, c) => cR(c) > cR(b) ? c : b, st.scrap[0]); if (best !== undefined && best !== a.c) { st.scrap.splice(st.scrap.indexOf(best), 1); st.hands[p].push(best); } }
  if (r === 4) { const h = st.hands[a.q]; h.sort((x, y) => cR(x) - cR(y)); st.scrap.push(...h.splice(0, Math.min(2, h.length))); }
  if (r === 5) { for (let i = 0; i < 2 && st.deck.length; i++) st.hands[p].push(st.deck.shift()); }
  if (r === 6) { for (let i = 0; i < st.n; i++) { st.scrap.push(...st.perm[i]); st.perm[i] = []; } for (const x of st.pc) { st.scrap.push(...x.js); x.js = []; x.own = x.orig; } }
  if (r === 7) { const c = st.deck.shift(); st.hands[p].push(c); const acts = cutActs(st, p).filter(x => x.c === c); if (acts.length) cutDo(st, p, cutGreedy(st, p, acts), false); }
  if (r === 9) { st.perm[a.q].splice(st.perm[a.q].indexOf(a.tp), 1); st.hands[a.q].push(a.tp); }
}
function cutHarm(st, p, a, tm) { const x = cutClone(st); cutDo(x, p, a, true); return cutEval(st, tm) - cutEval(x, tm); }
function cutClone(st) { return { ...st, hands: st.hands.map(h => h.slice()), perm: st.perm.map(h => h.slice()), pc: st.pc.map(x => ({ ...x, js: x.js.slice() })), deck: st.deck.slice(), scrap: st.scrap.slice() }; }
function cutGreedy(st, p, acts) { let b = acts[0], bv = -1e9; for (const a of acts) { const x = cutClone(st); cutDo(x, p, a, true); const v = cutEval(x, st.team[p]) + (a.t === 'draw' ? .02 : 0); if (v > bv) { bv = v; b = a; } } return b; }
const CUT = {
  toMove: st => st.turn, legal: st => cutActs(st, st.turn), clone: cutClone,
  apply(st, a) { cutDo(st, st.turn, a, false); st.ply++; st.turn = (st.turn + 1) % st.n; },
  det(st, me) { const x = cutClone(st); const pool = x.deck.slice(); const others = [...Array(st.n).keys()].filter(i => i !== me); for (const q of others) pool.push(...x.hands[q]); shuffle(pool); let k = 0; for (const q of others) { const n = x.hands[q].length; x.hands[q] = pool.slice(k, k + n); k += n; } x.deck = pool.slice(k); return x; },
  heur: st => cutGreedy(st, st.turn, cutActs(st, st.turn)),
  over: st => cutWin(st) >= 0 || st.passes >= st.n * 3 || st.ply - st.ply0 >= 24,
  val: (st, me) => cutEval(st, st.team[me]),
};
function cutGame(n, types, M, first) {
  const d = []; for (let s = 0; s < 4; s++) for (let r = 1; r <= 13; r++) d.push(s * 16 + r); shuffle(d);
  const hands = []; for (let i = 0; i < n; i++) hands.push(d.splice(0, n === 2 ? (i === first ? 5 : 6) : 5));
  const st = { n, team: n === 2 ? [0, 1] : [0, 1, 0, 1], hands, perm: hands.map(() => []), pc: [], deck: d, scrap: [], turn: first, passes: 0, ply: 0, ply0: 0, base: n === 2 ? 21 : 30 };
  while (cutWin(st) < 0 && st.passes < 3 * n && st.ply < 400) { const p = st.turn; st.ply0 = st.ply; const a = types[p] === 'X' ? F.pimc(CUT, st, M) : CUT.heur(st); CUT.apply(st, a); }
  return { w: cutWin(st), ply: st.ply };
}
function cuttle(N, n, M) {
  let w = 0, t = 0; const len = [];
  for (let g = 0; g < N; g++) { const X = g % 2; const types = [...Array(n).keys()].map(i => i % 2 === X ? 'X' : 'h'); const r = cutGame(n, types, M, g % n); len.push(r.ply / n); if (r.w === X) w++; else if (r.w < 0) t++; }
  console.log('cuttle', n, 'os', 'mocni wygrywaja', pct(w, N), ci(w, N), 'remis', pct(t, N), 'kolejek na gracza', avg(len).toFixed(1));
}

// ===== Area 52 solo (do trybu kompet: dwie talie, porownanie wyniku) =====
// karta: {v 1..13, red}
function a52Opts(tab, al, wave2) {
  const o = [];
  for (let i = 0; i < tab.length; i++) for (let j = i + 1; j < tab.length; j++) if (tab[i].v + tab[j].v === al.v) o.push({ t: 'd', i, j });
  for (let i = 0; i < tab.length; i++) if (tab[i].v > al.v && tab[i].red !== al.red) o.push({ t: 's', i });
  for (let i = 0; i < tab.length; i++) o.push({ t: 'x', i });
  return o;
}
function a52Do(g, o, al) { // g: {tab, def, ali, disc, wave2}
  if (o.t !== 'x') g.kills = (g.kills || 0) + 1;
  if (o.t === 'd') { g.disc.push(al); if (g.wave2) { const rm = [o.i, o.j].filter(k => g.tab[k].red === al.red).sort((a, b) => b - a); for (const k of rm) g.disc.push(g.tab.splice(k, 1)[0]); } }
  else if (o.t === 's') { g.disc.push(g.tab[o.i]); g.tab[o.i] = al; }
  else { g.disc.push(g.tab.splice(o.i, 1)[0]); g.ali.push(al); }
}
function a52Heur(g, al) { const o = a52Opts(g.tab, al, g.wave2); const sc = x => x.t === 'd' ? 100 - (g.wave2 ? [x.i, x.j].filter(k => g.tab[k].red === al.red).length * 30 : 0) - Math.max(g.tab[x.i].v, g.tab[x.j].v) : x.t === 's' ? 50 - g.tab[x.i].v + al.v * .5 : -g.tab[x.i].v; return o.reduce((a, b) => sc(b) > sc(a) ? b : a); }
function a52Clone(g) { return { tab: g.tab.slice(), def: g.def.slice(), ali: g.ali.slice(), disc: g.disc.slice(), wave2: g.wave2, kills: g.kills || 0, pend: (g.pend || []).slice() }; }
function a52Run(g, pol) { // gra do konca; zwraca wynik (0 = przegrana)
  for (let t = 0; t < 500; t++) {
    while (g.pend && g.pend.length) { const al = g.pend.shift(); if (!g.tab.length) return 0; a52Do(g, pol(g, al), al); }
    while (g.tab.length < 6 && g.def.length) g.tab.push(g.def.shift());
    if (!g.tab.length) return 0;
    if (!g.ali.length) { if (g.wave2) return g.def.length + g.tab.length; g.wave2 = true; g.ali = shuffle(g.disc.slice()); g.disc = []; if (!g.ali.length) return g.def.length + g.tab.length; }
    g.pend = g.ali.splice(0, 3);
    while (g.pend.length) { const al = g.pend.shift(); if (!g.tab.length) return 0; const o = pol(g, al); a52Do(g, o, al); }
  }
  return 0;
}
function a52Strong(M) { return (g, al) => { const o = a52Opts(g.tab, al, g.wave2); if (o.length === 1) return o[0]; const sc = o.map(() => 0);
  for (let m = 0; m < M; m++) { const base = a52Clone(g); shuffle(base.ali); shuffle(base.def); o.forEach((x, k) => { const h = a52Clone(base); a52Do(h, x, al); const r = a52Run(h, a52Heur); sc[k] += h.kills * +(process.env.AK || 1) + (r > 0 ? 60 + r : 0); }); }
  const hb = a52Heur(g, al); o.forEach((x, k) => { if (x.t === hb.t && x.i === hb.i && x.j === hb.j) sc[k] += 1e-6; });
  return o[sc.indexOf(Math.max(...sc))]; }; }
function a52Deal() { const def = [], ali = []; for (const red of [0, 1]) for (let s = 0; s < 2; s++) for (let v = 1; v <= 13; v++) (red ? ali : def).push({ v, red }); shuffle(def); shuffle(ali); return { tab: [], def, ali, disc: [], wave2: false }; }
function area52(N) {
  const X = [], H = []; let gt = 0, tie = 0, sw = 0, swt = 0;
  for (let g = 0; g < N; g++) { const d1 = a52Deal(), d2 = a52Deal(); const x = a52Run(a52Clone(d1), a52Strong(+(process.env.AM || 12))), h = a52Run(a52Clone(d2), a52Heur); const hs = a52Run(a52Clone(d1), a52Heur);
    X.push(x); H.push(hs); if (x > h) gt++; else if (x === h) tie++; if (x > hs) sw++; else if (x === hs) swt++; }
  const win = a => pct(a.filter(x => x > 0).length, N);
  console.log('area 52 solo: mocny wygrywa', win(X), 'sr wynik', avg(X).toFixed(1), '| slaby', win(H), avg(H).toFixed(1), '|| kompet (rozne talie) mocny lepszy', pct(gt, N), 'remis', pct(tie, N), '| te same talie: mocny lepszy', pct(sw, N), 'remis', pct(swt, N));
}

// ===== Conquian 2 os (40 kart, 7 sasiaduje z J): ile partii konczy sie remisem po stosie, i kto wtedy wylozyl wiecej =====
// karta: suit*16 + i, i 1..10 (A..7, J=8, Q=9, K=10)
function cqBest(must, hand) { // pokryj wszystkie must ukladami, uzyj jak najwiecej z hand; zwraca {ok, used, melds}
  const all = must.map(c => ({ c, m: 1 })).concat(hand.map(c => ({ c, m: 0 }))).sort((a, b) => (a.c & 15) - (b.c & 15) || (a.c >> 4) - (b.c >> 4));
  let best = null;
  const rec = (rest, used, melds, leftH) => {
    if (!rest.length) { if (!best || used.length > best.used.length) best = { ok: true, used: used.slice(), melds: melds.map(m => m.slice()) }; return; }
    if (best && used.length + rest.filter(x => !x.m).length <= best.used.length) return;
    const x = rest[0], r1 = rest.slice(1);
    const same = r1.filter(y => (y.c & 15) === (x.c & 15));
    if (same.length >= 2) { const sets = [same.slice(0, 2)]; if (same.length >= 3) { sets.push(same.slice(0, 3)); sets.push([same[0], same[2]], [same[1], same[2]]); }
      for (const s of sets) { const g = [x, ...s]; rec(r1.filter(y => !s.includes(y)), used.concat(g.filter(y => !y.m).map(y => y.c)), melds.concat([g.map(y => y.c)]), leftH); } }
    const run = [x]; let nx = x.c + 1; for (;;) { const y = r1.find(z => z.c === nx); if (!y || (nx & 15) > 10) break; run.push(y); nx++; if (run.length >= 3) rec(r1.filter(z => !run.includes(z)), used.concat(run.filter(z => !z.m).map(z => z.c)), melds.concat([run.map(z => z.c)]), leftH); }
    if (!x.m) rec(r1, used, melds, leftH); // karta z reki moze zostac
  };
  rec(all, [], [], 0); return best || { ok: false };
}
function cqPot(h, c) { let p = 0; for (const y of h) if (y !== c) { if ((y & 15) === (c & 15)) p += 1; if ((y >> 4) === (c >> 4) && Math.abs((y & 15) - (c & 15)) <= 2) p += 1; } return p; }
function cqGame(types, first) {
  const d = []; for (let s = 0; s < 4; s++) for (let i = 1; i <= 10; i++) d.push(s * 16 + i); shuffle(d);
  const H = [d.splice(0, 9), d.splice(0, 9)], T = [[], []];
  // wymiana jednej karty
  const giv = H.map(h => h.reduce((a, b) => cqPot(h, b) < cqPot(h, a) ? b : a)); for (const p of [0, 1]) { H[p].splice(H[p].indexOf(giv[p]), 1); H[1 - p].push(giv[p]); }
  let flipper = first, offer = null, offTo = first, tries = 0;
  for (let t = 0; t < 300; t++) {
    if (offer === null) { if (!d.length) break; offer = d.shift(); offTo = flipper; tries = 0; flipper = 1 - flipper; }
    const p = offTo; const r = cqBest(T[p].concat([offer]), H[p]);
    let take = r.ok; if (take && types[p] === 'X') { const left = H[p].filter(c => !r.used.includes(c)); take = left.length >= 1 || T[p].length + r.used.length + 1 >= 10; }
    if (take) { T[p] = T[p].concat([offer], r.used); H[p] = H[p].filter(c => !r.used.includes(c)); if (T[p].length >= 10) return { w: p, n: [T[0].length, T[1].length] };
      if (!H[p].length) return { w: p, n: [T[0].length, T[1].length] };
      const disc = H[p].reduce((a, b) => (types[p] === 'X' ? cqPot(H[p], b) - (cqBest(T[1 - p].concat([b]), H[1 - p]).ok ? 5 : 0) : cqPot(H[p], b)) < (types[p] === 'X' ? cqPot(H[p], a) - (cqBest(T[1 - p].concat([a]), H[1 - p]).ok ? 5 : 0) : cqPot(H[p], a)) ? b : a);
      H[p].splice(H[p].indexOf(disc), 1); offer = disc; offTo = 1 - p; tries = 0; continue; }
    tries++; if (tries >= 2) { offer = null; continue; } offTo = 1 - p;
  }
  return { w: -1, n: [T[0].length, T[1].length] };
}
function conquian(N) {
  let draws = 0, more = 0, eq = 0, w = 0, wv = 0;
  for (let g = 0; g < N; g++) { const X = g % 2, types = X ? ['h', 'X'] : ['X', 'h']; const r = cqGame(types, g % 2);
    if (r.w < 0) { draws++; if (r.n[0] === r.n[1]) eq++; else { more++; if ((r.n[X] > r.n[1 - X])) wv++; } } else { if (r.w === X) { w++; wv++; } } }
  console.log('conquian: remis po stosie', pct(draws, N), '(z tego rowno wylozonych', pct(eq, Math.max(1, draws)) + ')', '| mocny wygrywa: zwykle zasady', pct(w, N), 'z rozstrzyganiem remisu', pct(wv, N));
}

module.exports = { RL, rlDeal, rlScore };
if (require.main === module) {
  const a = process.argv; E.setSeed(31);
  if (a[2] === 'conquian') conquian(+a[3]);
  if (a[2] === 'area52') area52(+a[3]);
  if (a[2] === 'cuttle') cuttle(+a[3], +a[4], +(a[5] || 8));
  if (a[2] === 'kanasta') kanastaK(+a[3], a[4]);
  if (a[2] === 'remikrynek') remikRynek(+a[3]);
  if (a[2] === 'remiklew') remikLewowy(+a[3], +(a[4] || 10));
  if (a[2] === 'gin') gin(+a[3], a[4]);
  if (a[2] === 'gops') gops(+a[3], +a[4], a[5]);
}
