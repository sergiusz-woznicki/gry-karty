const E = require('./engine.js'); const { S, R } = E;
const P = { greedy: process.env.SA ? 1 : 0, lead: 'L2', declTrump: 1, peek: 1, disc: 'short', feed: 1 };
function cntTop(tops) { const c = [0, 0, 0, 0]; for (const x of tops) c[S(x)]++; return c; }
function argbest(a, f) { let b = -1, bv = -1e9; for (const x of a) { const v = f(x); if (v > bv) { bv = v; b = x; } } return b; }
function wantsA(st, P_) { const t = st.tricks[st.declTeam]; if (t < st.K) return true; if (P_.greedy && st.declTeam === 1) return true; return !P_.feed; }
function autoF(st, seat) {
  const cols = st.cols[seat], trump = st.trump, tops = cols.map(c => c[0]), cnt = cntTop(tops);
  const P_ = st.P || P, want = wantsA(st, P_);
  const tc = c => R(c) + (S(c) === trump ? 20 : 0);
  let val;
  if (!st.trick.length) {
    const decl = st.team[seat] === st.declTeam;
    if (!want) val = c => -tc(c);
    else {
      const nt = c => S(c) === trump ? -100 : 0;
      const m = decl ? (P_.leadD || P_.lead) : P_.lead;
      if (m === 'L0') val = c => R(c) * 10 + cnt[S(c)] - (S(c) === trump ? 1 : 0);
      else if (m === 'L0n') val = c => R(c) * 10 + cnt[S(c)] + nt(c) * 10;
      else if (m === 'L1') val = c => cnt[S(c)] * 100 + R(c) + nt(c) * 10;
      else if (m === 'L2') val = c => (R(c) === 14 ? 1000 + nt(c) : cnt[S(c)] * 100 - R(c) + nt(c) * 10);
      else if (m === 'L3') val = c => (R(c) === 14 ? 2000 + nt(c) : cnt[S(c)] * 100 + R(c) + nt(c) * 10);
      else if (m === 'L4') val = c => -cnt[S(c)] * 100 + R(c) + nt(c) * 10;
      else if (m === 'L5') val = c => (S(c) === trump ? 1000 : 0) + R(c) * 10;
      else if (m === 'L6') val = c => (S(c) === trump ? 1000 : 0) + cnt[S(c)] * 100 + R(c);
      else if (m === 'L7') val = c => -R(c) + nt(c);
      else if (m === 'L8') val = c => (R(c) === 14 ? 1000 + nt(c) : -R(c) + nt(c));
      else if (m === 'L9') val = c => (R(c) >= 13 ? 1000 + R(c) + nt(c) : -R(c) + nt(c));
      else if (m === 'L10') val = c => (S(c) === trump && cnt[trump] >= 2 ? 3000 + R(c) : R(c) >= 13 ? 1000 + R(c) + nt(c) : -R(c) + nt(c));
      else if (m === 'L11') val = c => (S(c) === trump ? 3000 + R(c) : R(c) === 14 ? 1000 : -R(c));
    }
  } else {
    const led = S(st.trick[0].c); let win = st.trick[0]; for (const t of st.trick) if (t !== win && E.beats(t.c, win.c, trump)) win = t;
    const pw = st.team[win.seat] === st.team[seat];
    const sh = c => (P_.disc === 'short' ? -1 : 1) * cnt[S(c)] * 0.1;
    if (want && !pw) val = c => E.beats(c, win.c, trump) ? 1000 - tc(c) : -tc(c) + sh(c);
    else if (want) val = c => -tc(c) + sh(c);
    else val = c => E.beats(c, win.c, trump) ? -1000 + tc(c) : tc(c);
  }
  const led = st.trick.length ? S(st.trick[0].c) : -1;
  let L = led >= 0 ? tops.filter(c => S(c) === led) : tops; const fol = L.length > 0 && led >= 0; if (!L.length) L = tops;
  const b = argbest(L, val);
  if (P_.peek) { const col = cols.find(c => c[0] === b); if (col.length > 1) { const p = col[1]; if ((!fol || S(p) === led) && val(p) > val(b)) return p; } }
  return b;
}
function build(tops, rest) { const cols = tops.map(t => [t]); let i = 0; for (const c of rest) { cols[i % cols.length].push(c); i++; } return cols; }
function mk(o) {
  const n = o.seats.length, own = o.seats.map(x => x === 'A' ? 1 : 0), team = own.slice(); const hands = [], cols = []; let h = 0; const shared = [];
  o.seats.forEach((x, i) => { if (x === 'A') { hands.push(null); cols.push(o.cols); shared.push(i); } else { hands.push(o.hands[h++].slice()); cols.push(null); } });
  const cc = o.cols.map(c => c.slice()); for (const i of shared) cols[i] = cc;
  return { n, own, team, hands, cols, dead: o.dead || [], trump: o.trump, K: o.K, declTeam: o.declTeam, tricks: [0, 0], trick: [], turn: o.lead, done: 0, T: o.hands[0].length, voids: own.map(() => [0, 0, 0, 0]), autoF: o.autoF || autoF, P: o.P, bids: o.P && o.P.feed === 0 ? [99, 99] : undefined, /* feed 0: nadrobki nie szkodza, wszyscy chca lew do konca */ sharedCols: shared, open: o.open };
}
module.exports = { autoF, build, mk, P };
