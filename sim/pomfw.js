// wspolny szkielet do sprawdzania pomyslow: gracz mocny = PIMC (losuje ukryte karty, dogrywa heurystyka), slaby = heurystyka.
// Gra G: toMove(st), legal(st), apply(st, m), clone(st), det(st, me), heur(st), over(st) (koniec rozdania), val(st, me).
const E = require('./engine.js'); const { S, R, shuffle, rnd } = E;
function pimc(G, st, M) {
  const me = G.toMove(st), L = G.legal(st); if (L.length === 1) return L[0];
  const sc = new Float64Array(L.length);
  for (let m = 0; m < M; m++) { const d = G.det(st, me); for (let i = 0; i < L.length; i++) { const x = G.clone(d); G.apply(x, L[i]); let g = 0; while (!G.over(x) && g++ < 20000) G.apply(x, G.heur(x)); sc[i] += G.val(x, me); } }
  let b = 0; for (let i = 1; i < L.length; i++) if (sc[i] > sc[b]) b = i; return L[b];
}
// rozegraj rozdanie: typy graczy 'X' (mocny) / 'h' (slaby)
function playDeal(G, st, types, M) { let g = 0; while (!G.over(st) && g++ < 20000) { const p = G.toMove(st); G.apply(st, types[p] === 'X' && !(G.noPimc && G.noPimc(st)) ? pimc(G, st, M) : G.heur(st)); } return st; }
const pct = (k, n) => (100 * k / n).toFixed(0) + '%';
const ci = (k, n) => '±' + (196 * Math.sqrt((k / n) * (1 - k / n) / n)).toFixed(0);
const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
// ---- wspolny rdzen lewowy: karty suit*16+rank; st.str(c), st.suit(c) opcjonalne
const suitOf = (st, c) => st.suit ? st.suit(c) : S(c);
const strOf = (st, c) => st.str ? st.str(c) : R(c);
function tBeats(st, a, b) { const sa = suitOf(st, a), sb = suitOf(st, b); if (sa === sb) return strOf(st, a) > strOf(st, b); return sa === st.trump; }
function tWinner(st) { let w = st.trick[0]; for (const t of st.trick) if (t !== w && tBeats(st, t.c, w.c)) w = t; return w; }
function tLegal(st, h) { if (!st.trick.length) return h; const led = suitOf(st, st.trick[0].c); const f = h.filter(c => suitOf(st, c) === led); return f.length ? f : h; }
// heurystyka lewowa: want(st,p) czy chce lew
function tHeur(st, p, h, want) {
  const L = tLegal(st, h); if (L.length === 1) return L[0];
  const v = c => strOf(st, c) + (suitOf(st, c) === st.trump ? 30 : 0);
  const lo = A => A.reduce((a, b) => v(b) < v(a) ? b : a), hi = A => A.reduce((a, b) => v(b) > v(a) ? b : a);
  if (!st.trick.length) {
    if (!want) return lo(L);
    // najwyzsza karta koloru, jesli najstarsza w grze; inaczej niska z najdluzszego nie-atu
    const gone = st.gone || new Set();
    const boss = L.filter(c => suitOf(st, c) !== st.trump && !st.univ.some(x => suitOf(st, x) === suitOf(st, c) && strOf(st, x) > strOf(st, c) && !gone.has(x) && !h.includes(x)));
    if (boss.length) return hi(boss);
    const cnt = {}; for (const c of L) cnt[suitOf(st, c)] = (cnt[suitOf(st, c)] || 0) + 1;
    const nt = L.filter(c => suitOf(st, c) !== st.trump); const pool = nt.length ? nt : L;
    return pool.reduce((a, b) => (cnt[suitOf(st, b)] * 20 - v(b)) > (cnt[suitOf(st, a)] * 20 - v(a)) ? b : a);
  }
  const w = tWinner(st); const mate = st.team && st.team[w.p] === st.team[p];
  const W = L.filter(c => tBeats(st, c, w.c));
  if (want) { if (mate) return lo(L); if (W.length) return lo(W); return lo(L); }
  const Lo = L.filter(c => !tBeats(st, c, w.c)); if (Lo.length) return hi(Lo); return lo(L);
}
// wstawia karte do lewy; zwraca zwyciezce po pelnej lewie albo -1
function tPlay(st, p, c) {
  const h = st.hands[p]; h.splice(h.indexOf(c), 1); if (st.gone) st.gone.add(c);
  if (st.trick.length && st.voids && suitOf(st, c) !== suitOf(st, st.trick[0].c)) st.voids[p][suitOf(st, st.trick[0].c)] = 1;
  st.trick.push({ p, c });
  if (st.trick.length === st.n) { const w = tWinner(st).p; st.last = st.trick; st.trick = []; st.turn = w; st.done++; return w; }
  st.turn = (p + 1) % st.n; return -1;
}
// rozdaj nieznane karty do ukrytych miejsc z uwzglednieniem renonsow; slots: [{p, n}] -> hands
function fillHidden(st, pool, slots) {
  for (let t = 0; t < 40; t++) {
    shuffle(pool); const out = {}; let ok = true; const used = new Array(pool.length).fill(0);
    for (const s of slots) { const v = st.voids ? st.voids[s.p] : null; const a = [];
      for (let i = 0; i < pool.length && a.length < s.n; i++) if (!used[i] && !(v && v[suitOf(st, pool[i])])) { used[i] = 1; a.push(pool[i]); }
      if (a.length < s.n) { ok = false; break; } out[s.p] = a; }
    if (ok || t === 39) { if (!ok) { let q = 0; shuffle(pool); for (const s of slots) { out[s.p] = pool.slice(q, q + s.n); q += s.n; } return { out, rest: pool.slice(q) }; } return { out, rest: pool.filter((_, i) => !used[i]) }; }
  }
}
module.exports = { E, S, R, shuffle, rnd, pimc, playDeal, pct, ci, avg, tBeats, tWinner, tLegal, tHeur, tPlay, fillHidden, suitOf, strOf };
