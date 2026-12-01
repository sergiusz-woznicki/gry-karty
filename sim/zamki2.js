// 8 ZAMKOW z wszystkimi mocami (tt-zamki.txt): ♣ Taran, ♦ Przekupstwo, ♥ Posłaniec, ♠ Zwiad.
// Zamek zdobyty na styk daje moc swojego koloru (raz). Cel "co najmniej".
// node zamki2.js M solo|koop2|koop3 MOCE   MOCE = litery: t (taran) p (przekupstwo) o (posłaniec) z (zwiad), np. tpoz albo - (bez)
// env START=1: po jednej mocy kazdego koloru na start; GAIN=any: moc za kazdy zdobyty zamek, nie tylko na styk
// wersje mocniejsze (wielka litera): P lewa liczy sie odwrotnie, O solo dobierz 2 z odlozonych i odrzuc 2 / koop wymiana po 2, Z wymiana karty z reki z wierzchem kolumny
// gracz mocny (Monte Carlo). Uzycie mocy: gdy szacowany zysk > TH (domyslnie 0.08).
const E = require('./engine.js'), So = require('./solo.js'); const { S, R } = E;
const CFG = { solo: { seats: ['H', 'A'], nH: 1, low: 7, nA: 16, cele: [3, 4, 5, 6], plus: 0 }, koop2: { seats: ['H', 'A', 'H', 'A'], nH: 2, low: 7, nA: 16, cele: [3, 4, 5, 6], plus: 0 },
  koop3: { seats: ['H', 'A', 'H', 'A', 'H'], nH: 3, low: 5, nA: 16, cele: [2, 3, 4], plus: 2 } };
const TH = +(process.env.TH || .08), NMC = +(process.env.NMC || 24);
function mkSt(cfg, hands, tops, rest, trump, K) { return So.mk({ seats: cfg.seats, hands, cols: So.build(tops, rest), trump, K, declTeam: 0, lead: 0, P: { ...So.P, lead: 'L5', greedy: 0, feed: 1 } }); }
// determinize jak w engine.js, ale karty z st.known (Zwiad) zostaja na miejscu
function det(st, seat) {
  const c = E.cloneSt(st), known = st.known || new Set(), pool = st.dead.slice();
  for (let i = 0; i < st.n; i++) {
    if (i === seat) continue;
    if (st.own[i] === 1) { if (i === st.sharedCols[0]) for (const col of st.cols[i]) for (let k = 1; k < col.length; k++) if (!known.has(col[k])) pool.push(col[k]); }
    else if (!(st.open && st.open[i])) for (const x of st.hands[i]) pool.push(x);
  }
  for (let tries = 0; tries < 30; tries++) {
    E.shuffle(pool); let p = 0, ok = true;
    for (let i = 0; i < st.n; i++) {
      if (i === seat || st.own[i] === 1 || (st.open && st.open[i])) continue;
      const len = st.hands[i].length, nh = [], v = st.voids ? st.voids[i] : null; let q = p;
      while (nh.length < len && q < pool.length) { if (v && v[S(pool[q])]) { q++; continue; } const t = pool[q]; pool[q] = pool[p]; pool[p] = t; nh.push(t); p++; if (q < p) q = p; }
      if (nh.length < len) { ok = false; break; } c.hands[i] = nh;
    }
    if (!ok) continue;
    const cc = c.cols[st.sharedCols[0]]; for (const col of cc) for (let k = 1; k < col.length; k++) if (!known.has(col[k])) col[k] = pool[p++];
    c.dead = pool.slice(p); return c;
  }
  return c;
}
// Przekupstwo v2 (P): lewa st.flipAt liczy sie odwrotnie
function ap(st, s, c) { const d = st.done, t0 = st.tricks[0]; E.applyCard(st, s, c); if (st.done > d && st.flipAt === d) { if (st.tricks[0] > t0) { st.tricks[0]--; st.tricks[1]++; } else { st.tricks[0]++; st.tricks[1]--; } } }
function ro(st) { while (st.done < st.T) { const s = st.turn; ap(st, s, st.own[s] === 1 ? st.autoF(st, s) : E.heur(st, s)); } return st.tricks; }
function mc(st, seat, util) {
  const L = E.legal(st.hands[seat], st.trick.length ? S(st.trick[0].c) : -1); if (L.length === 1) return L[0];
  const tot = new Float64Array(L.length);
  for (let n = 0; n < NMC; n++) { const d = det(st, seat); for (let i = 0; i < L.length; i++) { const x = E.cloneSt(d); ap(x, seat, L[i]); ro(x); tot[i] += util(x); } }
  let b = 0; for (let i = 1; i < L.length; i++) if (tot[i] > tot[b]) b = i; return L[b];
}
// szansa celu z punktu widzenia gracza 'me' przed rozdaniem stosu (zna swoja reke i wierzchy kolumn)
function chance(cfg, H, tops, me, s, K, N, swap, excl) {
  const unk0 = E.deck(cfg.low).filter(c => !H[me].includes(c) && !tops.includes(c) && !(excl && excl.includes(c))); let ok = 0;
  for (let i = 0; i < N; i++) { const unk = E.shuffle(unk0.slice()); let q = 0; const hs = []; for (let j = 0; j < cfg.nH; j++) { if (j === me) hs.push(H[j].slice()); else { hs.push(unk.slice(q, q + 8)); q += 8; } }
    if (swap) swap(hs, unk, q); const o1 = cfg.nH === 1 ? 1 : 0, st = mkSt(cfg, hs, tops, unk.slice(q + o1, q + o1 + cfg.nA - 4), s, K); E.rollout(st); if (st.tricks[0] >= K) ok++; }
  return ok / N;
}
function run(M, mode, moce) {
  const cfg = CFG[mode], hist = {}, use = { t: 0, p: 0, o: 0, z: 0 }; let nex = 0;
  const on = { t: /t/i.test(moce), p: /p/i.test(moce), o: /o/i.test(moce), z: /z/i.test(moce) }, V2 = { p: moce.includes('P'), o: moce.includes('O'), z: moce.includes('Z') }, KEY = ['t', 'p', 'o', 'z']; // kolor 0 ♣ taran, 1 ♦ przekupstwo, 2 ♥ poslaniec, 3 ♠ zwiad
  for (let g = 0; g < M; g++) {
    let pool = []; for (const r of cfg.cele) for (let s = 0; s < 4; s++) pool.push([r, s]); E.shuffle(pool);
    let Z = pool.slice(0, 8), won = 0; const st0 = +(process.env.START || 0), tok = { t: st0, p: st0, o: st0, z: st0 };
    while (Z.length) {
      const d = E.shuffle(E.deck(cfg.low)); const H = []; let p = 0; for (let i = 0; i < cfg.nH; i++) { H.push(d.slice(p, p + 8)); p += 8; }
      const au = d.slice(p, p + cfg.nA), dead = d.slice(p + cfg.nA), tops = au.slice(0, 4), rest = au.slice(4);
      const wodz = (8 - Z.length) % cfg.nH, unk = d.filter(c => !H[wodz].includes(c) && !tops.includes(c));
      let best = -1, bi = 0, bt = null;
      for (let z = 0; z < Z.length; z++) {
        const K = Z[z][0] + cfg.plus, N = 30, tr = []; for (let i = 0; i < N; i++) { E.shuffle(unk); let q = 0; const hs = []; for (let j = 0; j < cfg.nH; j++) { if (j === wodz) hs.push(H[j]); else { hs.push(unk.slice(q, q + 8)); q += 8; } } const st = mkSt(cfg, hs, tops, unk.slice(q, q + cfg.nA - 4), Z[z][1], K); E.rollout(st); tr.push(st.tricks[0]); }
        const v = tr.filter(t => t >= K).length / N + K * .06 + .15 * tr.filter(t => t === K).length / N; if (v > best) { best = v; bi = z; bt = tr; }
      }
      let [K, s] = Z[bi]; K += cfg.plus;
      if (on.t && tok.t > 0) { const cnt = k => bt.filter(t => t >= k).length; if (cnt(K - 1) > cnt(K) + bt.length * .12) { tok.t--; use.t++; K--; } }
      const pOk = bt.filter(t => t >= K).length / bt.length;
      // Poslaniec: solo wymiana z wierzchnia odlozona w ciemno; koop wodz i nastepny wymieniaja po karcie (kazdy wybiera sam, nie wie, co dostanie)
      if (on.o && tok.o > 0 && pOk < .85) {
        const N = 40;
        if (V2.o && cfg.nH === 1) { // solo: dobierz 2 z odlozonych, odrzuc 2
          const base = chance(cfg, H, tops, 0, s, K, N); const h10 = H[0].concat(dead.slice(0, 2)); let bv = base + TH, bd = null;
          for (let i = 0; i < 10; i++) for (let j = i + 1; j < 10; j++) { const h8 = h10.filter((_, q) => q !== i && q !== j), dd = [h10[i], h10[j]]; const v = chance(cfg, [h8], tops, 0, s, K, N, null, dd); if (v > bv) { bv = v; bd = [h8, dd]; } }
          if (bd) { H[0] = bd[0]; dead.splice(0, 2, ...bd[1]); tok.o--; use.o++; }
        } else if (V2.o) { // koop: wodz i nastepny wymieniaja po 2 karty (dwa razy po jednej)
          const a = wodz, b = (wodz + 1) % cfg.nH; let did = 0; for (let r = 0; r < 2; r++) { const pick = (me, oth) => { const base = chance(cfg, H, tops, me, s, K, N); let bc = null, bv = base + TH / 2;
            for (const c of H[me]) { const v = chance(cfg, H, tops, me, s, K, N, (hs, u, q) => { const rr = hs[oth][Math.floor(E.rnd() * 8)]; hs[me].splice(hs[me].indexOf(c), 1, rr); hs[oth].splice(hs[oth].indexOf(rr), 1, c); }); if (v > bv) { bv = v; bc = c; } } return bc; };
            const ca = pick(a, b); if (ca === null) break; let cb = pick(b, a); if (cb === null) cb = H[b].reduce((x, y) => R(x) < R(y) ? x : y); H[a].splice(H[a].indexOf(ca), 1, cb); H[b].splice(H[b].indexOf(cb), 1, ca); did = 1; }
          if (did) { tok.o--; use.o++; }
        } else if (cfg.nH === 1) {
          const base = chance(cfg, H, tops, 0, s, K, N); let bc = null, bv = base + TH;
          for (const c of H[0]) { const v = chance(cfg, H, tops, 0, s, K, N, (hs, u, q) => { hs[0].splice(hs[0].indexOf(c), 1, u[q]); }); if (v > bv) { bv = v; bc = c; } }
          if (bc !== null && dead.length) { H[0].splice(H[0].indexOf(bc), 1, dead[0]); dead[0] = bc; tok.o--; use.o++; }
        } else {
          const a = wodz, b = (wodz + 1) % cfg.nH; const pick = (me, oth) => { const base = chance(cfg, H, tops, me, s, K, N); let bc = null, bv = base + TH;
            for (const c of H[me]) { const v = chance(cfg, H, tops, me, s, K, N, (hs, u, q) => { const r = hs[oth][Math.floor(E.rnd() * 8)]; hs[me].splice(hs[me].indexOf(c), 1, r); hs[oth].splice(hs[oth].indexOf(r), 1, c); }); if (v > bv) { bv = v; bc = c; } } return bc; };
          const ca = pick(a, b); if (ca !== null) { let cb = pick(b, a); if (cb === null) cb = H[b].reduce((x, y) => R(x) < R(y) ? x : y); H[a].splice(H[a].indexOf(ca), 1, cb); H[b].splice(H[b].indexOf(cb), 1, ca); tok.o--; use.o++; }
        }
      }
      const st = mkSt(cfg, H, tops, rest, s, K); st.dead = dead; st.turn = cfg.seats.map((x, i) => x === 'H' ? i : -1).filter(i => i >= 0)[wodz];
      // Zwiad: po rozdaniu stosu podejrzyj druga karte w kazdej kolumnie (gdy szturm niepewny albo ostatni)
      const util = z => z.tricks[0] === K ? 1.25 : z.tricks[0] >= K ? 1 : 0;
      if (V2.z && tok.z > 0) { // Zwiad v2: wodz wymienia karte z reki z wierzchnia karta jednej kolumny
        const me = st.turn, cols = st.cols[st.sharedCols[0]], NN = 16; let bv = 0, best = null;
        const ev = f => { let v = 0; for (let n = 0; n < NN; n++) { const d = det(st, me); if (f) f(d); ro(d); v += util(d); } return v; };
        const base = ev(null); bv = base + NN * TH;
        for (let i = 0; i < cols.length; i++) for (const c of st.hands[me]) { const v = ev(d => { const cc = d.cols[d.sharedCols[0]][i], top = cc[0]; cc[0] = c; d.hands[me].splice(d.hands[me].indexOf(c), 1, top); }); if (v > bv) { bv = v; best = [i, c]; } }
        if (best) { const cc = cols[best[0]], top = cc[0]; cc[0] = best[1]; st.hands[me].splice(st.hands[me].indexOf(best[1]), 1, top); tok.z--; use.z++; }
      }
      if (!V2.z && on.z && tok.z > 0 && ((pOk > .2 && pOk < .8) || Z.length <= 2)) { st.known = new Set(process.env.ZWALL ? st.cols[st.sharedCols[0]].flat() : st.cols[st.sharedCols[0]].filter(c => c.length > 1).map(c => c[1])); tok.z--; use.z++; }
      let bribe = on.p && !V2.p && tok.p > 0;
      const hum = cfg.seats.map((x, i) => x === 'H' ? i : -1).filter(i => i >= 0);
      while (st.done < st.T) {
        const q = st.turn; let c;
        if (V2.p && tok.p > 0 && !st.trick.length && st.flipAt === undefined) { const me = hum[0], NN = 24; let a0 = 0, b0 = 0;
          for (let n = 0; n < NN; n++) { const d = det(st, me); const x = E.cloneSt(d); ro(d); a0 += util(d); x.flipAt = x.done; ro(x); b0 += util(x); }
          if (b0 > a0 + NN * .12 + (st.T - st.done) * .02 * NN) { st.flipAt = st.done; tok.p--; use.p++; } }
        if (st.own[q]) {
          c = st.autoF(st, q);
          if (bribe && !st.trick.length) { // Przekupstwo: gracz wskazuje, ktora widoczna automa wychodzi
            const tps = st.cols[q].map(x => x[0]), sc = tps.map(() => 0), me = hum[0];
            for (let n = 0; n < 30; n++) { const dd = det(st, me); tps.forEach((t, i) => { const x = E.cloneSt(dd); E.applyCard(x, q, t); E.rollout(x); sc[i] += util(x); }); }
            let bj = 0; tps.forEach((t, i) => { if (sc[i] > sc[bj]) bj = i; }); const di = tps.indexOf(c);
            if (di < 0 || sc[bj] > sc[di] + 30 * TH) { c = tps[bj]; bribe = false; tok.p--; use.p++; }
          }
        } else c = mc(st, q, util);
        ap(st, q, c);
      }
      const t = st.tricks[0]; if (t >= K) { won++; if (t === K) nex++; if (t === K || process.env.GAIN === 'any') tok[KEY[s]]++; } Z.splice(bi, 1);
    }
    hist[won] = (hist[won] || 0) + 1;
  }
  let a = 0; const out = []; for (let k = 8; k >= 4; k--) { a += hist[k] || 0; out.push(k + '+:' + (100 * a / M).toFixed(0)); }
  const avg = Object.entries(hist).reduce((x, [k, v]) => x + k * v, 0) / M;
  console.log('zamki2', mode, 'moce', moce, out.join(' '), 'sr', avg.toFixed(2), 'na styk', (nex / M).toFixed(1), 'uzycia/partia', KEY.map(k => k + ' ' + (use[k] / M).toFixed(2)).join(', '));
}
const a = process.argv; E.setSeed(+(process.env.SEED || 7)); run(+a[2], a[3], a[4] || '-');
