// wspinaczkowe, model uproszczony (bez dzikich figur, bez kart specjalnych, bez zakladow):
//  node pom-wsp.js haggis3 N talia(5k|1t)   - Haggis 3 os: 45 kart (5 kolorow) albo jedna talia (36 kart)
//  node pom-wsp.js tichu N wynik(base|male) - Tichu 4 os w parach: karty punktowe + 1-2 (200) albo male liczby
const F = require('./pomfw.js'); const { E, shuffle, pct, ci, avg } = F;
const cr = c => c.r, cs = c => c.s;
function combos(h, G, need) { // need: kombinacja do przebicia albo null (wyjscie)
  const out = []; const by = {}; for (const c of h) (by[c.r] = by[c.r] || []).push(c);
  const add = (t, cards, hi, len) => { const m = { t, cards, hi, len: len || cards.length }; if (!need) out.push(m); else if (beatsC(m, need, G)) out.push(m); };
  for (const r in by) { const a = by[r]; for (let n = 1; n <= a.length; n++) { if (n === 4 && G.bomb4) add('b4', a.slice(0, 4), +r); else add(n === 1 ? 's' : 'n', a.slice(0, n), +r); } }
  // ciagi
  if (G.runSuit) { for (let s = 0; s < G.suits; s++) { const rs = h.filter(c => c.s === s && c.r <= G.runMax).sort((a, b) => a.r - b.r); for (let i = 0; i < rs.length; i++) { const seq = [rs[i]]; for (let j = i + 1; j < rs.length && rs[j].r === seq[seq.length - 1].r + 1; j++) { seq.push(rs[j]); if (seq.length >= G.runMin) add('r', seq.slice(), seq[seq.length - 1].r); } } } }
  else { const ranks = Object.keys(by).map(Number).filter(r => r <= G.runMax).sort((a, b) => a - b); for (let i = 0; i < ranks.length; i++) { const seq = [by[ranks[i]][0]]; for (let j = i + 1; j < ranks.length && ranks[j] === seq[seq.length - 1].r + 1; j++) { seq.push(by[ranks[j]][0]); if (seq.length >= G.runMin) add('r', seq.slice(), seq[seq.length - 1].r); } } }
  if (G.bomb3579) { const pick = [3, 5, 7, 9].map(r => (by[r] || [])); if (pick.every(a => a.length)) { // rozne kolory
      for (const a of pick[0]) for (const b of pick[1]) for (const c of pick[2]) for (const d of pick[3]) { const ss = new Set([a.s, b.s, c.s, d.s]); if (ss.size === 4) { add('b', [a, b, c, d], 1); break; } } } }
  return out;
}
function beatsC(m, n, G) { const bomb = x => x.t === 'b' || x.t === 'b4'; if (bomb(m) && !bomb(n)) return true; if (bomb(m) && bomb(n)) return m.t === n.t ? m.hi > n.hi : m.t === 'b4'; if (bomb(n)) return false; return m.t === n.t && m.len === n.len && m.hi > n.hi; }
const WSP = {
  toMove: st => st.turn,
  legal(st) { const h = st.hands[st.turn]; const m = combos(h, st.G, st.cur); if (st.cur) m.push({ t: 'pass' }); return m; },
  clone: st => ({ ...st, hands: st.hands.map(h => h.slice()), won: st.won.map(w => w.slice()), out: st.out.slice(), cur: st.cur, pile: st.pile.slice(), haggis: st.haggis.slice() }),
  apply(st, m) {
    const p = st.turn, n = st.G.n;
    if (m.t === 'pass') { st.passes++; }
    else { const h = st.hands[p]; for (const c of m.cards) h.splice(h.indexOf(c), 1); st.pile.push(...m.cards); st.cur = m; st.owner = p; st.passes = 0; if (!h.length) st.out.push(p); }
    const alive = [...Array(n).keys()].filter(i => st.hands[i].length);
    if (st.out.length >= st.G.stopAt || alive.length <= 1) { st.won[st.owner].push(...st.pile); st.pile = []; st.done = true; return; }
    // koniec lewy: wszyscy pozostali (zywi, poza wlascicielem) spasowali
    const others = alive.filter(i => i !== st.owner).length;
    if (st.cur && st.passes >= others) { const tk = st.cur.t === 'b' && st.G.bombGift ? (st.owner + 1) % n : st.owner; st.won[tk].push(...st.pile); st.pile = []; st.cur = null; st.passes = 0;
      let nx = st.owner; while (!st.hands[nx].length) nx = (nx + 1) % n; st.turn = nx; return; }
    let nx = (p + 1) % n; while (!st.hands[nx].length) nx = (nx + 1) % n; st.turn = nx;
  },
  det(st, me) { const x = WSP.clone(st); const pool = []; for (let i = 0; i < st.G.n; i++) if (i !== me) pool.push(...x.hands[i]); if (st.G.haggis) pool.push(...st.haggis); shuffle(pool); let k = 0; for (let i = 0; i < st.G.n; i++) if (i !== me) { const l = x.hands[i].length; x.hands[i] = pool.slice(k, k + l); k += l; } x.haggis = pool.slice(k); return x; },
  heur(st) { const L = WSP.legal(st); const real = L.filter(m => m.t !== 'pass');
    if (!st.cur) { // wyjscie: najdluzsza kombinacja z najnizszych kart, prefer nie-bomby
      const nb = real.filter(m => m.t !== 'b' && m.t !== 'b4'); const pool = nb.length ? nb : real; return pool.reduce((a, b) => (b.len * 3 - b.hi) > (a.len * 3 - a.hi) ? b : a); }
    const mate = st.G.team && st.G.team[st.owner] === st.G.team[st.turn];
    const nb = real.filter(m => m.t !== 'b' && m.t !== 'b4'); if (mate || !nb.length) { const left = st.hands[st.owner].length; if (!mate && real.length && left <= 2) return real[0]; return { t: 'pass' }; }
    return nb.reduce((a, b) => b.hi < a.hi ? b : a); },
  over: st => !!st.done,
  val(st, me) { const s = st.G.score(st); return st.G.team ? s[st.G.team[me]] - s[1 - st.G.team[me]] : s[me] - Math.max(...s.filter((_, i) => i !== me)); },
};
// ---- Haggis 3 os ----
const hgPts = c => c.r === 11 ? 2 : c.r === 12 ? 3 : c.r === 13 ? 5 : [3, 5, 7, 9].includes(c.r) ? 1 : 0;
function hgDeal(deck, first) {
  const cards = []; const nS = deck === '5k' ? 5 : 4; for (let s = 0; s < nS; s++) for (let r = 2; r <= 10; r++) cards.push({ r, s }); shuffle(cards);
  const hands = [cards.splice(0, deck === '5k' ? 14 : 11), cards.splice(0, deck === '5k' ? 14 : 11), cards.splice(0, deck === '5k' ? 14 : 11)];
  for (const h of hands) for (const r of [11, 12, 13]) h.push({ r, s: 9 });
  const G = { n: 3, suits: nS, runSuit: true, runMin: 3, runMax: 10, bomb3579: true, bombGift: true, stopAt: 2, haggis: true,
    score: st => { const s = [0, 0, 0]; const fst = st.out[0]; if (fst !== undefined) { for (let i = 0; i < 3; i++) if (i !== fst) s[fst] += 5 * st.hands[i].length; }
      for (let i = 0; i < 3; i++) s[i] += st.won[i].reduce((a, c) => a + hgPts(c), 0); // reszta (reka ostatniego, haggis) do pierwszego
      if (fst !== undefined) { const last = [0, 1, 2].find(i => !st.out.includes(i)); if (last !== undefined) s[fst] += st.hands[last].reduce((a, c) => a + hgPts(c), 0) + st.haggis.reduce((a, c) => a + hgPts(c), 0); }
      return s; } };
  return { G, hands, haggis: cards, won: [[], [], []], out: [], cur: null, owner: first, passes: 0, pile: [], turn: first, done: false };
}
function haggis3(N, deck, M) {
  let w = 0, t = 0, len = 0;
  for (let g = 0; g < N; g++) { const X = g % 3; const types = ['h', 'h', 'h']; types[X] = 'X'; const sc = [0, 0, 0]; let k = 0;
    for (; k < 40; k++) { const st = F.playDeal(WSP, hgDeal(deck, (g + k) % 3), types, M); const s = st.G.score(st); s.forEach((x, i) => sc[i] += x); if (Math.max(...sc) >= 250) break; }
    len += k + 1; const mx = Math.max(...sc); if (sc[X] === mx) { if (sc.filter(x => x === mx).length > 1) t++; else w++; } }
  console.log('haggis 3 os', deck, 'mocny wygrywa', pct(w, N), ci(w, N), '(remis', pct(t, N) + ')', 'rozdan do 250:', (len / N).toFixed(1));
}
// ---- Tichu 4 os (bez kart specjalnych i zakladow) ----
const tiPts = c => c.r === 13 || c.r === 10 ? 10 : c.r === 5 ? 5 : 0;
function tiDeal(v, first) {
  const cards = []; for (let s = 0; s < 4; s++) for (let r = 2; r <= 14; r++) cards.push({ r, s }); shuffle(cards); const hands = [0, 1, 2, 3].map(i => cards.slice(i * 13, i * 13 + 13));
  const G = { n: 4, team: [0, 1, 0, 1], suits: 4, runSuit: false, runMin: 5, runMax: 14, bomb4: true, stopAt: 3,
    score: st => { const s = [0, 0]; const o = st.out; const t1 = G.team[o[0]];
      if (v === 'male') { if (o.length >= 2 && G.team[o[1]] === t1) s[t1] += 3; else if (o.length >= 3 && G.team[o[2]] === t1) s[t1] += 2; else s[t1] += 1; return s; }
      if (o.length >= 2 && G.team[o[1]] === t1) { s[t1] += 200; return s; }
      const last = [0, 1, 2, 3].find(i => !o.includes(i));
      for (let i = 0; i < 4; i++) { if (i === last) continue; s[G.team[i]] += st.won[i].reduce((a, c) => a + tiPts(c), 0); }
      if (last !== undefined) { s[1 - G.team[last]] += st.hands[last].reduce((a, c) => a + tiPts(c), 0); s[t1] += st.won[last].reduce((a, c) => a + tiPts(c), 0); }
      return s; } };
  return { G, hands, haggis: [], won: [[], [], [], []], out: [], cur: null, owner: first, passes: 0, pile: [], turn: first, done: false };
}
function tichu(N, v, M) {
  let w = 0, len = 0; const goal = v === 'male' ? 15 : 1000;
  for (let g = 0; g < N; g++) { const X = g % 2; const types = [0, 1, 2, 3].map(i => i % 2 === X ? 'X' : 'h'); const sc = [0, 0]; let k = 0;
    for (; k < 80; k++) { const st = F.playDeal(WSP, tiDeal(v, (g + k) % 4), types, M); const s = st.G.score(st); sc[0] += s[0]; sc[1] += s[1]; if (Math.max(...sc) >= goal && sc[0] !== sc[1]) break; }
    len += k + 1; if (sc[X] > sc[1 - X]) w++; }
  console.log('tichu (model)', v, 'mocna para wygrywa', pct(w, N), ci(w, N), 'rozdan na partie', (len / N).toFixed(1));
}
if (require.main === module) { const a = process.argv; E.setSeed(51);
  if (a[2] === 'haggis3') haggis3(+a[3], a[4], +(a[5] || 8)); if (a[2] === 'tichu') tichu(+a[3], a[4], +(a[5] || 8)); }
