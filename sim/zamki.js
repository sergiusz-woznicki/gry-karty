// 8 ZAMKOW (solo / koop z automa polbrydza) i wizyty z The Emissary / For Northwood (solo, koop)
// node zamki.js zamki M solo|koop2|koop3 X|h [moce 0/1] [cele np. 2,3,4,5,6] [ile zamkow]
// node zamki.js wizyta N solo|zmiana|obaj
const E = require('./engine.js'), So = require('./solo.js'); const { S, R } = E;
const CFG = { solo: { seats: ['H', 'A'], nH: 1, low: 7, nA: 16 }, koop2: { seats: ['H', 'A', 'H', 'A'], nH: 2, low: 7, nA: 16 }, koop3: { seats: ['H', 'A', 'H', 'A', 'H'], nH: 3, low: 5, nA: 16 } };
function mkSt(cfg, hands, tops, rest, trump, K) { return So.mk({ seats: cfg.seats, hands, cols: So.build(tops, rest), trump, K, declTeam: 0, lead: 0, P: { ...So.P, lead: 'L5', greedy: 0, feed: 1 } }); }
function zamki(M, mode, type, moce, cele, nZ, open) {
  const cfg = CFG[mode], hist = {}, perT = {}; let nex = 0; const GE = process.env.GE, hit = (t, K) => GE ? t >= K : t === K;
  for (let g = 0; g < M; g++) {
    // zamki: losowe z 2-6 (talia 52) - karta = cel i atu
    let pool = []; for (const r of cele) for (let s = 0; s < 4; s++) pool.push([r, s]); E.shuffle(pool);
    let Z = pool.slice(0, nZ), won = 0, tok = 0;
    while (Z.length) {
      const d = E.shuffle(E.deck(cfg.low)); const H = []; let p = 0; for (let i = 0; i < cfg.nH; i++) { H.push(d.slice(p, p + 8)); p += 8; }
      const au = d.slice(p, p + cfg.nA), dead = d.slice(p + cfg.nA), tops = au.slice(0, 4), rest = au.slice(4);
      const wodz = (nZ - Z.length) % cfg.nH, unk = d.filter(c => !H[wodz].includes(c) && !tops.includes(c));
      // wybor: zna swoja reke i wierzchy
      let best = -1, bi = 0, bt = null;
      for (let z = 0; z < Z.length; z++) {
        const N = type === 'X' ? 30 : 8, tr = []; for (let i = 0; i < N; i++) { E.shuffle(unk); let q = 0; const hs = []; for (let j = 0; j < cfg.nH; j++) { if (j === wodz) hs.push(H[j]); else { hs.push(unk.slice(q, q + 8)); q += 8; } } const st = mkSt(cfg, hs, tops, unk.slice(q, q + cfg.nA - 4), Z[z][1], Z[z][0]); E.rollout(st); tr.push(st.tricks[0]); }
        const ok = tr.filter(t => hit(t, Z[z][0])).length / N, hard = Z[z][0] * .06; const v = ok + (GE ? hard : 0) + (GE ? .15 * tr.filter(t => t === Z[z][0]).length / N : 0); if (v > best) { best = v; bi = z; bt = tr; }
      }
      let [K, s] = Z[bi]; const K0 = K; if (moce && tok > 0) { // moc: cel +-1
        const cnt = k => bt.filter(t => hit(t, k)).length; let b = K; for (const k of [K - 1, K + 1]) if (cnt(k) > cnt(b) + bt.length * .12) b = k; if (b !== K) { tok--; K = b; } }
      const st = mkSt(cfg, H, tops, rest, s, K); st.dead = dead; st.turn = cfg.seats.map((x, i) => x === 'H' ? i : -1).filter(i => i >= 0)[wodz];
      if (open) st.open = cfg.seats.map(x => x === 'H' ? 1 : 0);
      const util = z => z.tricks[0] === K ? 1.25 : hit(z.tricks[0], K) ? 1 : 0;
      while (st.done < st.T) { const q = st.turn; E.applyCard(st, q, st.own[q] ? st.autoF(st, q) : type === 'X' ? E.mcPlay(st, q, 24, util) : E.heur(st, q)); }
      const exact = st.tricks[0] === K, ok = hit(st.tricks[0], K); if (exact) nex++; perT[K0] = perT[K0] || [0, 0]; perT[K0][1]++; if (ok) { won++; perT[K0][0]++; if (moce && exact) tok++; } Z.splice(bi, 1);
    }
    hist[won] = (hist[won] || 0) + 1;
  }
  let a = 0; const out = []; for (let k = nZ; k >= 0; k--) { a += hist[k] || 0; out.push(k + '+:' + (100 * a / M).toFixed(0) + '%'); }
  console.log('zamki', GE ? 'co najmniej' : 'dokladnie', 'dokl/partia', (nex / M).toFixed(1), mode, type, 'moce', moce, 'open', !!open, 'cele', cele.join(), out.join(' '), 'wg celu', Object.entries(perT).map(([k, v]) => k + ':' + (100 * v[0] / v[1]).toFixed(0) + '%(' + v[1] + ')').join(' '));
}
// ---- wizyta: talia wychodzi, odpowiedz z reki; trafic dokladnie cel
function visitSim(n, mode, nc) {
  const full = []; for (let s = 0; s < 4; s++) for (let r = 1; r <= 8; r++) full.push(s * 16 + r);
  const res = {}; let tot = 0;
  const beats = (c, l, t) => S(c) === S(l) ? R(c) > R(l) : S(c) === t && S(l) !== t;
  const lg = (h, l) => { const f = h.filter(c => S(c) === S(l)); return f.length ? f : h; };
  // polityka szybka
  const pol = (h, l, t, want, wonAlready) => { const L = lg(h, l), v = c => R(c) + (S(c) === t ? 10 : 0); const W = L.filter(c => beats(c, l, t)), Lo = L.filter(c => !beats(c, l, t)); if (want && !wonAlready) { if (W.length) return W.reduce((a, b) => v(a) < v(b) ? a : b); return L.reduce((a, b) => v(a) < v(b) ? a : b); } if (wonAlready) return L.reduce((a, b) => v(a) > v(b) && !want ? a : v(a) < v(b) && want ? a : b); if (Lo.length) return Lo.reduce((a, b) => v(a) > v(b) ? a : b); return L.reduce((a, b) => v(a) > v(b) ? a : b); };
  const nP = mode === 'solo' ? 1 : 2, per = mode === 'zmiana' ? 4 : nc || 8;
  const T = mode === 'zmiana' ? 8 : per;
  const step = (hs, l, t, k, w, target, left, choose) => { // zwraca czy wygrana
    if (mode !== 'obaj') { const p = mode === 'solo' ? 0 : k % 2; const c = choose(p, l, false); hs[p].splice(hs[p].indexOf(c), 1); return beats(c, l, t); }
    const p0 = k % 2, c0 = choose(p0, l, false); hs[p0].splice(hs[p0].indexOf(c0), 1); const b0 = beats(c0, l, t); const c1 = choose(1 - p0, l, b0); hs[1 - p0].splice(hs[1 - p0].indexOf(c1), 1); return b0 || beats(c1, l, t);
  };
  const roll = (hs, deck, t, k, w, target) => { hs = hs.map(x => x.slice()); for (; k < T; k++) { const l = deck[k]; const need = target - w; if (step(hs, l, t, k, w, target, T - k, (p, l, b) => pol(hs[p], l, t, need > 0, b))) w++; } return w; };
  for (let g = 0; g < n; g++) {
    const d = E.shuffle(full.slice()); const hs = []; for (let p = 0; p < nP; p++) hs.push(d.splice(0, per)); const deck = d;
    for (let target = 1; target <= 8; target++) {
      // atu: najlepsze z 2 losowych (gracz wybiera krolestwo)
      const ts = [0, 1, 2, 3]; E.shuffle(ts); let t = ts[0], bv = -1;
      const samp = me => { const unk = deck.concat(...hs.filter((_, i) => i !== me)); E.shuffle(unk); let q = 0; const h2 = hs.map((h, i) => { if (i === me) return h; const x = unk.slice(q, q + h.length); q += h.length; return x; }); return [h2, unk.slice(q)]; };
      for (const c of ts.slice(0, 2)) { let ok = 0; for (let i = 0; i < 40; i++) { const [h2, dk] = samp(0); if (roll(h2, dk, c, 0, 0, target) === target) ok++; } if (ok > bv) { bv = ok; t = c; } }
      const H = hs.map(x => x.slice()); let w = 0;
      for (let k = 0; k < T; k++) {
        const l = deck[k], rest = deck.slice(k + 1);
        const choose = (p, l, b) => {
          const L = lg(H[p], l); if (L.length === 1) return L[0]; let best = L[0], bv2 = -1;
          const sc = L.map(() => 0);
          for (let i = 0; i < 40; i++) {
            const unk = rest.concat(...H.filter((_, i2) => i2 !== p)); E.shuffle(unk); let q = 0; const h2 = H.map((h, i2) => { if (i2 === p) return h; const x = unk.slice(q, q + h.length); q += h.length; return x; }); const dk = deck.slice(0, k + 1).concat(unk.slice(q));
            L.forEach((c, j) => {
              const h3 = h2.map(x => x.slice()); h3[p].splice(h3[p].indexOf(c), 1); let win = b || beats(c, l, t);
              if (mode === 'obaj' && p === k % 2) { const q2 = 1 - p, c2 = pol(h3[q2], l, t, target - w > 0, win); h3[q2].splice(h3[q2].indexOf(c2), 1); win = win || beats(c2, l, t); }
              if (roll(h3, dk, t, k + 1, w + (win ? 1 : 0), target) === target) sc[j]++;
            });
          }
          L.forEach((c, j) => { if (sc[j] > bv2) { bv2 = sc[j]; best = c; } }); return best;
        };
        if (step(H, l, t, k, w, target, T - k, choose)) w++;
      }
      res[target] = res[target] || 0; if (w === target) res[target]++;
    }
  }
  console.log('wizyta', mode, 'kart', per, 'trafione wg celu', Object.entries(res).map(([k, v]) => k + ':' + (100 * v / n).toFixed(0) + '%').join(' '), 'srednio', (Object.values(res).reduce((a, b) => a + b, 0) / n / 8 * 100).toFixed(0) + '%');
}
if (require.main === module) {
  const a = process.argv; E.setSeed(7);
  if (a[2] === 'zamki') zamki(+a[3], a[4], a[5], +a[6] || 0, (a[7] || '2,3,4,5,6').split(',').map(Number), +a[8] || 8, a[9] === 'open');
  if (a[2] === 'wizyta') visitSim(+a[3], a[4], +a[5]);
}
