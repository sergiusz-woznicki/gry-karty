// Brydz w otwarte karty (double dummy), 4 rece, 52 karty. Uzywany przez brydz-nauka.js (symulacje do gry/odrzucone/brydz-nauka-koncepcja.txt).
// Reka: H[p][s] = maska 13 bitow (bit r: ranga r, 0 = dwojka, 12 = as). Gracze: 0 N, 1 E, 2 S, 3 W. NS = parzyste.
// trump: 0-3 (trefl, karo, kier, pik), 4 = BA.
const pc = x => { let n = 0; while (x) { x &= x - 1; n++; } return n; };
function compact(h, rem) { let out = 0, j = 0; for (let r = 0; r < 13; r++) if (rem >> r & 1) { if (h >> r & 1) out |= 1 << j; j++; } return out; }

function Solver(trump) {
  const TT = new Map();
  let nodes = 0;
  function key(H, leader) {
    let k = '';
    for (let s = 0; s < 4; s++) { const rem = H[0][s] | H[1][s] | H[2][s] | H[3][s]; for (let p = 0; p < 4; p++) k += compact(H[p][s], rem).toString(36) + ','; }
    return k + leader;
  }
  // wygrywajacy w lewie: trick = [{p,s,r}]
  function winner(trick) { let w = trick[0]; for (const x of trick) if (x !== w && (x.s === w.s ? x.r > w.r : x.s === trump)) w = x; return w; }
  // ruchy z grupowaniem sekwencji (karty sasiednie wsrod pozostalych w grze i w lewie)
  function moves(H, p, trick) {
    const led = trick.length ? trick[0].s : -1; let suits = [0, 1, 2, 3];
    if (led >= 0 && H[p][led]) suits = [led];
    const out = [];
    for (const s of suits) {
      const h = H[p][s]; if (!h) continue;
      let live = H[0][s] | H[1][s] | H[2][s] | H[3][s]; for (const x of trick) if (x.s === s) live |= 1 << x.r;
      let prev = -2;
      for (let r = 12; r >= 0; r--) {
        if (!(live >> r & 1)) continue;
        if (h >> r & 1) { if (prev !== 1) out.push({ p, s, r }); prev = 1; } else prev = 0;
      }
    }
    return out;
  }
  function topLive(H, s) { const live = H[0][s] | H[1][s] | H[2][s] | H[3][s]; if (!live) return -1; const r = 31 - Math.clz32(live); for (let q = 0; q < 4; q++) if (H[q][s] >> r & 1) return q; return -1; }
  function order(ms, trick, p, H) {
    const pa = (p + 2) & 3, o1 = (p + 1) & 3, o2 = (p + 3) & 3;
    if (!trick.length) {
      const sc = m => {
        let v = 0; const tq = topLive(H, m.s);
        if (tq === p) v += m.r === 31 - Math.clz32(H[p][m.s]) ? 60 : -10;
        else if (tq === pa) v += m.r < 31 - Math.clz32(H[p][m.s]) || pc(H[p][m.s]) === 1 ? 40 : 0;
        if (trump < 4) {
          if (m.s === trump && (H[o1][trump] | H[o2][trump]) && !(p & 1)) v += 30;
          if (m.s !== trump && !H[pa][m.s] && H[pa][trump]) v += 50;
          if (m.s !== trump && ((!H[o1][m.s] && H[o1][trump]) || (!H[o2][m.s] && H[o2][trump]))) v -= 40;
        }
        return v + pc(H[p][m.s]) - m.r * 0.01;
      };
      return ms.map(m => [sc(m), m]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
    }
    const w = winner(trick), partnerWins = (w.p & 1) === (p & 1);
    const beats = m => m.s === w.s ? m.r > w.r : m.s === trump;
    if (partnerWins) return ms.slice().sort((a, b) => (a.s === trump) - (b.s === trump) || a.r - b.r);
    const win = ms.filter(beats).sort((a, b) => a.r - b.r), lose = ms.filter(m => !beats(m)).sort((a, b) => (a.s === trump) - (b.s === trump) || a.r - b.r);
    if (trick.length === 1 && lose.length) return lose.concat(win);
    return win.concat(lose);
  }
  // szybkie lewy strony wychodzacego (tylko reka wychodzacego, od gory)
  function quick(H, L) {
    const o1 = (L + 1) & 3, o2 = (L + 3) & 3; let q = 0;
    const oppTr = trump < 4 && (H[o1][trump] | H[o2][trump]);
    for (let s = 0; s < 4; s++) {
      const h = H[L][s]; if (!h) continue;
      const live = H[0][s] | H[1][s] | H[2][s] | H[3][s]; let top = 0;
      for (let r = 12; r >= 0; r--) { if (!(live >> r & 1)) continue; if (h >> r & 1) top++; else break; }
      if (oppTr && s !== trump) { const m = Math.min(pc(H[o1][s]) || (H[o1][trump] ? 0 : 99), pc(H[o2][s]) || (H[o2][trump] ? 0 : 99)); top = Math.min(top, m); }
      q += top;
    }
    return q;
  }
  // czy NS wezma >= t lew z pozostalych (wliczajac biezaca lewe)
  function can(H, leader, trick, t) {
    nodes++;
    if (t <= 0) return true;
    const n = pc(H[leader][0]) + pc(H[leader][1]) + pc(H[leader][2]) + pc(H[leader][3]) + (trick.length ? 1 : 0);
    if (t > n) return false;
    let k, e;
    if (!trick.length) {
      k = key(H, leader); e = TT.get(k);
      if (e) { if (e[0] >= t) return true; if (e[1] < t) return false; } else e = [0, n];
      const q = quick(H, leader);
      if (!(leader & 1)) { if (q >= t) { if (q > e[0]) e[0] = q; TT.set(k, e); return true; } }
      else if (n - q < t) { if (n - q < e[1]) e[1] = n - q; TT.set(k, e); return false; }
    }
    const p = (leader + trick.length) & 3, ns = !(p & 1);
    let res = !ns;
    for (const m of order(moves(H, p, trick), trick, p, H)) {
      H[p][m.s] &= ~(1 << m.r); trick.push(m);
      let v;
      if (trick.length === 4) {
        const w = winner(trick).p, tt = trick.splice(0, 4);
        v = can(H, w, [], t - ((w & 1) ? 0 : 1));
        trick.push(...tt);
      } else v = can(H, leader, trick, t);
      trick.pop(); H[p][m.s] |= 1 << m.r;
      if (ns && v) { res = true; break; } if (!ns && !v) { res = false; break; }
    }
    if (!trick.length) { if (res) e[0] = Math.max(e[0], t); else e[1] = Math.min(e[1], t - 1); if (TT.size > 4e6) TT.clear(); TT.set(k, e); }
    return res;
  }
  // dokladna wartosc: szukanie od zgadnietej
  function value(H, leader, trick, guess) {
    const n = pc(H[leader][0]) + pc(H[leader][1]) + pc(H[leader][2]) + pc(H[leader][3]) + (trick.length ? 1 : 0);
    let lo = 0, hi = n, g = guess === undefined ? Math.round(n / 2) : Math.max(0, Math.min(n, guess));
    while (lo < hi) { if (can(H, leader, trick, g + 1 > hi ? hi : Math.max(g, lo + 1))) { lo = Math.max(g, lo + 1); g = lo + 1; } else { hi = Math.max(g, lo + 1) - 1; g = hi; } if (g > hi) g = hi; if (g < lo) g = lo; }
    return lo;
  }
  // wartosc kazdego legalnego ruchu gracza na posunieciu (dla rownowaznych: ta sama)
  function moveValues(H, leader, trick) {
    const p = (leader + trick.length) & 3; const res = []; const g0 = value(H, leader, trick);
    for (const m of moves(H, p, trick)) {
      H[p][m.s] &= ~(1 << m.r); trick.push(m); let v;
      if (trick.length === 4) { const w = winner(trick).p, t = trick.splice(0, 4); v = ((w & 1) ? 0 : 1) + value(H, w, [], g0 - ((w & 1) ? 0 : 1)); trick.push(...t); }
      else v = value(H, leader, trick, g0);
      trick.pop(); H[p][m.s] |= 1 << m.r; res.push({ m, v });
    }
    return res;
  }
  return { value, moveValues, winner, moves, stats: () => ({ nodes, tt: TT.size }), clear: () => TT.clear() };
}
function deal(rnd) {
  const d = []; for (let i = 0; i < 52; i++) d.push(i);
  for (let i = 51; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
  const H = [0, 1, 2, 3].map(() => [0, 0, 0, 0]);
  d.forEach((c, i) => { H[i % 4][c >> 4 === 0 ? 0 : 0]; const s = Math.floor(c / 13), r = c % 13; H[i % 4][s] |= 1 << r; });
  return H;
}
function rng(seed) { let x = seed >>> 0 || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
module.exports = { Solver, deal, rng, pc };

if (require.main === module) {
  const R = rng(+process.argv[2] || 7); const N = +process.argv[3] || 10;
  let t0 = Date.now();
  for (let i = 0; i < N; i++) {
    const H = deal(R); const tr = i % 5; const S = Solver(tr); const t1 = Date.now();
    const v = S.value(H.map(h => h.slice()), 3, []);
    console.log(i, 'atu', tr, 'NS lewy', v, 'ms', Date.now() - t1, S.stats());
  }
  console.log('razem ms', Date.now() - t0);
}
