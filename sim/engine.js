// generic trick engine. Card = suit*16+rank, rank 2..14. suits 0=C 1=D 2=H 3=S, trump 4 = NT
const S = c => c >> 4, R = c => c & 15;
let seed = 12345;
function setSeed(s) { seed = s >>> 0; }
function rnd() { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function deck(low) { const d = []; for (let s = 0; s < 4; s++) for (let r = low; r <= 14; r++) d.push(s * 16 + r); return d; }
function beats(a, b, trump) { // does a beat current winner b
  if (S(a) === S(b)) return R(a) > R(b);
  return S(a) === trump;
}
// does the side want tricks? decl side made -> nobody wants
function wants(st, seat) { if (st.bids) { const t = st.team[seat]; return st.tricks[t] < st.bids[t]; } return st.tricks[st.declTeam] < st.K; }

// ---- heuristic human ----
function legal(hand, led) {
  if (led < 0) return hand;
  const f = hand.filter(c => S(c) === led);
  return f.length ? f : hand;
}
function low(cards, trump) { // least valuable: non trump first, lowest rank
  let b = -1, bv = 1e9; for (const c of cards) { const v = R(c) + (S(c) === trump ? 20 : 0); if (v < bv) { bv = v; b = c; } } return b;
}
function high(cards, trump) { let b = -1, bv = -1; for (const c of cards) { const v = R(c) + (S(c) === trump ? 20 : 0); if (v > bv) { bv = v; b = c; } } return b; }

function heur(st, seat) {
  const hand = st.hands[seat], trump = st.trump, want = wants(st, seat);
  const trick = st.trick;
  if (!trick.length) { // lead
    const cnt = [0, 0, 0, 0]; for (const c of hand) cnt[S(c)]++;
    if (want) {
      const isDecl = st.team[seat] === st.declTeam;
      // boss cards
      for (const c of hand) if (R(c) === 14 && S(c) !== trump) { if (!(isDecl && trump < 4 && cnt[trump] >= 3)) return c; }
      if (trump < 4 && isDecl && cnt[trump] >= 3) { const t = hand.filter(c => S(c) === trump); const h = high(t, 9); if (R(h) >= 13) return h; return R(h) >= 12 ? h : low(t, 9); }
      let best = -1, bv = -1;
      for (const c of hand) { if (S(c) === trump) continue; let v = cnt[S(c)] * 3 + (R(c) === 13 ? 1 : 0) - R(c) * 0.1; if (v > bv) { bv = v; best = c; } }
      return best >= 0 ? best : high(hand, trump);
    }
    return low(hand, trump);
  }
  const led = S(trick[0].c), L = legal(hand, led);
  if (L.length === 1) return L[0];
  let win = trick[0]; for (const t of trick) if (t !== win && beats(t.c, win.c, trump)) win = t;
  const partnerWin = st.team[win.seat] === st.team[seat];
  const last = trick.length === st.n - 1;
  const W = L.filter(c => beats(c, win.c, trump));
  if (want) {
    if (partnerWin && (last || R(win.c) >= 13 || S(win.c) === trump && led !== trump)) return lowDiscard(L, hand, trump, led);
    if (W.length) { return last ? low(W, trump) : (W.some(c => S(c) === led) ? high(W, trump) : low(W, trump)); }
    return lowDiscard(L, hand, trump, led);
  }
  const Lo = L.filter(c => !beats(c, win.c, trump));
  if (Lo.length) return high(Lo, trump);
  return last ? high(L, trump) : low(L, trump);
}
function lowDiscard(L, hand, trump, led) {
  if (S(L[0]) === led) return low(L, trump);
  const cnt = [0, 0, 0, 0]; for (const c of hand) cnt[S(c)]++;
  let b = -1, bv = 1e9; for (const c of L) { let v = R(c) + (S(c) === trump ? 30 : 0) + cnt[S(c)] * 0.3; if (R(c) === 13 && cnt[S(c)] > 1) v += 3; if (v < bv) { bv = v; b = c; } } return b;
}

// ---- play out ----
function applyCard(st, seat, c) {
  const o = st.own[seat];
  if (o === 1) { // automa columns
    const cols = st.cols[seat];
    for (let i = 0; i < cols.length; i++) { const k = cols[i].indexOf(c); if (k >= 0 && k < 2) { cols[i].splice(k, 1); if (!cols[i].length) cols.splice(i, 1); break; } }
  } else { const h = st.hands[seat]; h.splice(h.indexOf(c), 1); }
  st.trick.push({ seat: seat % st.n, c });
  if (st.voids && st.trick.length > 1 && S(c) !== S(st.trick[0].c)) st.voids[seat][S(st.trick[0].c)] = 1;
  if (st.trick.length === st.n) {
    let win = st.trick[0]; for (const t of st.trick) if (t !== win && beats(t.c, win.c, st.trump)) win = t;
    st.tricks[st.team[win.seat]]++;
    st.turn = win.seat; st.trick = []; st.done++;
  } else st.turn = (st.turn + 1) % st.n;
}
function cloneSt(st) {
  let cols = st.cols;
  if (st.sharedCols && st.sharedCols.length) { const b = st.cols[st.sharedCols[0]].map(x => x.slice()); cols = st.cols.map(c => c && b); }
  return { ...st, hands: st.hands.map(h => h && h.slice()), cols, trick: st.trick.slice(), tricks: st.tricks.slice(), voids: null };
}
function rollout(st) {
  while (st.done < st.T) {
    const s = st.turn;
    const c = st.own[s] === 1 ? st.autoF(st, s) : heur(st, s);
    applyCard(st, s, c);
  }
  return st.tricks;
}
// determinize from POV of seat. known: st.deadPool (array of hidden dead cards), hidden automa cards, other humans hands
function detMarked(st, seat) {
  const c = cloneSt(st), dot = st.dot, cls = x => S(x) * 2 + (R(x) >= dot ? 1 : 0); const pools = [[], [], [], [], [], [], [], []];
  const slots = [];
  for (const x of st.dead) pools[cls(x)].push(x);
  for (let i = 0; i < st.n; i++) { if (i === seat) continue; if (st.own[i] === 1) { if (i === st.sharedCols[0]) for (const col of st.cols[i]) pools[cls(col[0])].push(col[0]); } else for (const x of st.hands[i]) pools[cls(x)].push(x); }
  for (const p of pools) shuffle(p);
  if (st.sharedCols.length) for (const col of c.cols[st.sharedCols[0]]) col[0] = pools[cls(col[0])].pop();
  for (let i = 0; i < st.n; i++) if (i !== seat && st.own[i] === 0) c.hands[i] = c.hands[i].map(x => pools[cls(x)].pop());
  c.dead = pools.flat(); return c;
}
function determinize(st, seat) {
  if (st.dot) return detMarked(st, seat);
  const c = cloneSt(st);
  const pool = st.dead.slice();
  for (let i = 0; i < st.n; i++) {
    if (i === seat) continue;
    if (st.own[i] === 1) { if (st.sharedCols && i === st.sharedCols[0]) for (const col of st.cols[i]) for (let k = 1; k < col.length; k++) pool.push(col[k]); }
    else if (!(st.open && st.open[i])) for (const x of st.hands[i]) pool.push(x);
  }
  // dealt with void constraints: retry few times
  for (let tries = 0; tries < 30; tries++) {
    shuffle(pool); let p = 0, ok = true;
    for (let i = 0; i < st.n; i++) {
      if (i === seat || st.own[i] === 1 || (st.open && st.open[i])) continue;
      const len = st.hands[i].length, nh = [], v = st.voids ? st.voids[i] : null;
      // pick cards satisfying voids
      let q = p;
      while (nh.length < len && q < pool.length) { if (v && v[S(pool[q])]) { q++; continue; } const t = pool[q]; pool[q] = pool[p]; pool[p] = t; nh.push(t); p++; if (q < p) q = p; }
      if (nh.length < len) { ok = false; break; }
      c.hands[i] = nh;
    }
    if (!ok) continue;
    if (st.sharedCols && st.sharedCols.length) { const cc = c.cols[st.sharedCols[0]]; for (const col of cc) for (let k = 1; k < col.length; k++) col[k] = pool[p++]; }
    c.dead = pool.slice(p);
    return c;
  }
  return c;
}
function mcPlay(st, seat, N, util) {
  const L = legal(st.hands[seat], st.trick.length ? S(st.trick[0].c) : -1);
  if (L.length === 1) return L[0];
  const tot = new Float64Array(L.length);
  for (let n = 0; n < N; n++) {
    const d = determinize(st, seat);
    for (let i = 0; i < L.length; i++) {
      const x = cloneSt(d);
      applyCard(x, seat, L[i]); rollout(x); tot[i] += util(x, st.team[seat]);
    }
  }
  let b = 0; for (let i = 1; i < L.length; i++) if (tot[i] > tot[b]) b = i;
  return L[b];
}
module.exports = { S, R, setSeed, rnd, shuffle, deck, beats, wants, legal, low, high, heur, applyCard, cloneSt, rollout, determinize, mcPlay, lowDiscard };
