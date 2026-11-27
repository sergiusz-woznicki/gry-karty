// German Whist solo (automa z kolumn), Open Whist solo/koop (automa na odkrytych kolumnach)
// node whist.js german N prog(np. 11) X|h ncol peek
// node whist.js open N regulaWyjscia(a|b|c)
const E = require('./engine.js'), So = require('./solo.js'); const { S, R } = E;
function german(N, type, ncol, peek, stakeRule, fast) {
  const hist = Array(14).fill(0);
  for (let g = 0; g < N; g++) {
    const d = E.shuffle(E.deck(2)), me = d.slice(0, 13), au = d.slice(13, 26), stock = d.slice(26), trump = S(stock[0]);
    let cols = []; for (let i = 0; i < ncol; i++) cols.push([]); au.forEach((c, i) => cols[i % ncol].push(c));
    let turn = g & 1; // 0 czlowiek wychodzi
    const val = c => R(c) + (S(c) === trump ? 13 : 0);
    const good = c => S(c) === trump || R(c) >= 11; // automa: figura lub atu
    const Ab = (cands, f) => { let b = null, bv = -1e9; for (const c of cands) { const v = f(c); if (v > bv) { bv = v; b = c; } } return b; };
    const autoPlay = (led, want, useT) => {
      const tops = cols.filter(c => c.length).map(c => c[0]); let L = led === null ? tops : tops.filter(c => S(c) === S(led)); const fol = led !== null && L.length > 0; if (!L.length) L = tops;
      let f; if (led === null) f = want ? (c => (S(c) === trump && !useT ? -50 : 0) + R(c)) : (c => -val(c)); else f = want ? (c => E.beats(c, led, trump) && (useT || S(c) !== trump || S(led) === trump) ? 1000 - val(c) : -val(c)) : (c => E.beats(c, led, trump) ? -1000 + val(c) : val(c) * (S(c) === trump ? -1 : 1));
      const b = Ab(L, f); const col = cols.find(c => c[0] === b); if (peek && col.length > 1) { const p = col[1]; if ((!fol || S(p) === S(led)) && f(p) > f(b)) { col.splice(1, 1); return p; } } col.shift(); return b;
    };
    // faza 1
    for (let k = 0; k < 13; k++) {
      const open = stock[2 * k], hid = stock[2 * k + 1];
      // czlowiek chce, gdy karta lepsza niz przecietna
      const rest = stock.slice(2 * k + 1).concat(cols.flat()); const av = rest.reduce((a, c) => a + val(c), 0) / rest.length; const want = val(open) > av + (type === 'h' ? 0 : 1.5), bigw = S(open) === trump && R(open) >= 11;
      const lg = l => { const f = me.filter(c => S(c) === S(l)); return f.length ? f : me; };
      const hum = led => { if (led === null) { return want ? me.filter(c => S(c) !== trump || bigw).sort((a, b) => R(b) - R(a))[0] || me.slice().sort((a, b) => val(a) - val(b))[0] : me.slice().sort((a, b) => val(a) - val(b))[0]; } const L = lg(led).slice().sort((a, b) => val(a) - val(b)); const W = L.filter(c => E.beats(c, led, trump)), Lo = L.filter(c => !E.beats(c, led, trump)); if (want && W.length && val(W[0]) < val(open) + 3) return W[0]; return Lo.length ? Lo[0] : W[0]; };
      const aw = stakeRule ? good(open) : true, useT = S(open) === trump || R(open) === 14;
      let cm, ca; if (turn === 0) { cm = hum(null); me.splice(me.indexOf(cm), 1); ca = autoPlay(cm, aw, useT); } else { ca = autoPlay(null, aw, useT); cm = hum(ca); me.splice(me.indexOf(cm), 1); }
      const ledC = turn === 0 ? cm : ca, o = turn === 0 ? ca : cm; const w = E.beats(o, ledC, trump) ? 1 - turn : turn;
      const putA = c => { let m = cols[0]; for (const x of cols) if (x.length < m.length) m = x; m.push(c); };
      if (w === 0) { me.push(open); putA(hid); } else { me.push(hid); putA(open); } turn = w;
    }
    // faza 2
    const st = { n: 2, own: [0, 1], team: [0, 1], hands: [me.slice(), null], cols: [null, cols.filter(c => c.length)], dead: [], trump, K: 14, declTeam: 0, tricks: [0, 0], trick: [], turn, done: 0, T: 13, voids: [[0, 0, 0, 0], [0, 0, 0, 0]], autoF: So.autoF, P: { ...So.P, lead: 'L5', peek }, sharedCols: [1] };
    const util = z => z.tricks[0];
    while (st.done < 13) { const q = st.turn; E.applyCard(st, q, q ? st.autoF(st, q) : type === 'X' ? E.mcPlay(st, q, 20, util) : E.heur(st, q)); }
    hist[st.tricks[0]]++;
  }
  let a = 0; const o = []; for (let k = 13; k >= 5; k--) { a += hist[k]; o.push(k + '+:' + (100 * a / N).toFixed(0) + '%'); }
  console.log('german', type, 'kolumn', ncol, 'podmianka', peek, 'stawka', stakeRule, o.join(' '));
}
// ---------- OPEN WHIST: 4 rece w kolumnach 1-2-3-4-3; czlowiek N-S (0,2), automa 1,3
const SH = process.env.OW_SH ? process.env.OW_SH.split(',').map(Number) : [1, 2, 3, 4, 3]; const OT = +(process.env.OW_T || 13), OLOW = +(process.env.OW_LOW || 2), OHALF = +(process.env.OW_HALF || 0);
function openW(N, lr, depth, humanAll) {
  const hist = Array(14).fill(0), ah = Array(14).fill(0);
  const clone = s => ({ c: s.c.map(h => h.map(x => x.slice())), t: s.t.slice(), tr: s.trump !== undefined ? s.tr.slice() : s.tr.slice(), trump: s.trump, turn: s.turn, done: s.done });
  const tops = h => h.filter(x => x.length).map(x => x[x.length - 1]);
  const lg = (s, p) => { const T = tops(s.c[p]); if (!s.tr.length) return T; const f = T.filter(c => S(c) === S(s.tr[0].c)); return f.length ? f : T; };
  const cur = s => { let w = s.tr[0]; for (const x of s.tr) if (x !== w && E.beats(x.c, w.c, s.trump)) w = x; return w; };
  const ap = (s, p, c) => { const h = s.c[p]; for (const x of h) if (x.length && x[x.length - 1] === c) { x.pop(); break; } s.tr.push({ p, c }); if (s.tr.length === 4) { const w = cur(s); s.t[w.p % 2]++; s.turn = w.p; s.tr = []; s.done++; } else s.turn = (p + 1) % 4; };
  const v = (s, c) => R(c) + (S(c) === s.trump ? 20 : 0);
  const auto = (s, p, me) => {
    const L = lg(s, p); if (!s.tr.length) {
      if (lr === 'a') { return L.reduce((a, b) => (S(b) === s.trump ? 0 : R(b)) > (S(a) === s.trump ? 0 : R(a)) ? b : a); }
      // b: karta, ktorej zadna wierzchnia karta przeciwnikow w kolorze nie bije i przeciwnik nie moze przebic; najnizsza taka; inaczej najnizsza nie-atu
      const opp = [(p + 1) % 4, (p + 3) % 4];
      const safe = c => opp.every(o => { const T = tops(s.c[o]), f = T.filter(x => S(x) === S(c)); return f.length ? f.every(x => R(x) < R(c)) : S(c) === s.trump || !T.some(x => S(x) === s.trump); });
      const Sf = L.filter(safe); if (Sf.length) return Sf.reduce((a, b) => v(s, a) < v(s, b) ? a : b);
      if (lr === 'c') { const pa = (p + 2) % 4; const help = L.filter(c => tops(s.c[pa]).some(x => S(x) === S(c) && R(x) >= 12)); if (help.length) return help.reduce((a, b) => v(s, a) < v(s, b) ? a : b); }
      return L.reduce((a, b) => v(s, a) < v(s, b) ? a : b);
    }
    const w = cur(s), W = L.filter(c => E.beats(c, w.c, s.trump)); const low = X => X.reduce((a, b) => v(s, a) < v(s, b) ? a : b);
    if (w.p % 2 === p % 2 || !W.length) return low(L); return low(W);
  };
  const search = (s, me, d) => { // zachlanne rollouty + plytkie przeszukanie
    const L = lg(s, s.turn); let best = L[0], bv = -1e9;
    for (const c of L) { const x = clone(s); ap(x, s.turn, c); const z = val(x, me, d - 1); if (z > bv) { bv = z; best = c; } } return [best, bv];
  };
  const val = (s, me, d) => { if (s.done === OT) return s.t[0]; if (s.turn % 2 === 1) { const x = s; ap(x, x.turn, auto(x, x.turn)); return val(x, me, d); } if (d <= 0) { const x = s; while (x.done < OT) ap(x, x.turn, x.turn % 2 ? auto(x, x.turn) : auto(x, x.turn)); return x.t[0]; } return search(s, me, d)[1]; };
  for (let g = 0; g < N; g++) {
    const d = E.shuffle(E.deck(OLOW)), c = []; for (let p = 0; p < 4; p++) { const h = d.slice(p * OT, p * OT + OT); let i = 0; c.push(SH.map(n => { const x = h.slice(i, i + n); i += n; return x; })); }
    const dealer = g % 4, trump = S(c[dealer][0][0]); const s = { c, t: [0, 0], tr: [], trump, turn: (dealer + 1) % 4, done: 0 };
    const half = (s, p) => { // polotwarta: kolumna 3 zakryta poza wierzchem - usrednij po losowych ukryciach
      const L = lg(s, p); if (L.length === 1) return L[0]; const sc = L.map(() => 0);
      for (let m = 0; m < 6; m++) { const x0 = clone(s); const hid = []; x0.c.forEach(h => { const k = h[2]; if (k) for (let j = 0; j < k.length - 1; j++) hid.push(k[j]); }); E.shuffle(hid); let q = 0; x0.c.forEach(h => { const k = h[2]; if (k) for (let j = 0; j < k.length - 1; j++) k[j] = hid[q++]; });
        L.forEach((c, i) => { const x = clone(x0); ap(x, p, c); sc[i] += val(x, p, depth - 1); }); }
      return L[sc.indexOf(Math.max(...sc))]; };
    while (s.done < OT) { const p = s.turn; ap(s, p, p % 2 ? auto(s, p) : humanAll === 'h' ? auto(s, p) : OHALF ? half(s, p) : search(s, p, depth)[0]); }
    hist[s.t[0]]++;
  }
  let a = 0; const o = []; for (let k = 13; k >= 5; k--) { a += hist[k]; o.push(k + '+:' + (100 * a / N).toFixed(0) + '%'); }
  console.log('open whist wyjscie', lr, 'gracz', humanAll || 'glebokosc ' + depth, o.join(' '), 'sr', (hist.reduce((a, b, i) => a + b * i, 0) / N).toFixed(1));
}
if (require.main === module) {
  const a = process.argv; E.setSeed(7);
  if (a[2] === 'german') german(+a[3], a[4], +a[5] || 4, a[6] === undefined ? 1 : +a[6], a[7] === undefined ? 1 : +a[7]);
  if (a[2] === 'open') openW(+a[3], a[4], +a[5] || 2, a[6]);
}
