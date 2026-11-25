// Wyspy Tatusia: 8 Zamkow (cel co najmniej) + muszle, rosliny, Wloczykij (jedna wyprawa odkryta), Ryjek (nowe rozdanie)
// node wyspy.js M solo|koop2|koop3 X|h '{"muszle":1,"ros":1,"wl":1,"ry":1}'
const E = require('./engine.js'), So = require('./solo.js'); const { S, R } = E;
const CFG = { solo: { seats: ['H', 'A'], nH: 1, low: 7, nA: 16 }, koop2: { seats: ['H', 'A', 'H', 'A'], nH: 2, low: 7, nA: 16 }, koop3: { seats: ['H', 'A', 'H', 'A', 'H'], nH: 3, low: 5, nA: 16 } };
const ROS = new Set([2, 51, 20, 37, 54, 39, 24, 9]); // 2c 3s 4d 5h 6s 7h 8d 9c
function mkSt(cfg, hands, tops, rest, trump, K) { return So.mk({ seats: cfg.seats, hands, cols: So.build(tops, rest), trump, K, declTeam: 0, lead: 0, P: { ...So.P, lead: 'L5', greedy: 0, feed: 1 } }); }
function run(M, mode, type, o) {
  const cfg = CFG[mode], hist = {}; let nex = 0, nros = 0, nry = 0, trips = 0;
  for (let g = 0; g < M; g++) {
    const cele = mode === 'koop3' ? [4, 5, 6] : [3, 4, 5, 6]; let pool = []; for (const r of cele) for (let s = 0; s < 4; s++) pool.push([r, s]); E.shuffle(pool);
    let Z = pool.slice(0, 8), won = 0, tok = 0, ry = o.ry, wl = o.wl;
    while (Z.length) {
      let H, tops, rest, dead, bi, bt, best, wodz = (8 - Z.length) % cfg.nH;
      for (; ;) {
        const d = E.shuffle(E.deck(cfg.low)); H = []; let p = 0; for (let i = 0; i < cfg.nH; i++) { H.push(d.slice(p, p + 8)); p += 8; }
        const au = d.slice(p, p + cfg.nA); dead = d.slice(p + cfg.nA); tops = au.slice(0, 4); rest = au.slice(4);
        const unk = d.filter(c => !H[wodz].includes(c) && !tops.includes(c)); best = -1; bi = 0;
        for (let z = 0; z < Z.length; z++) { const N = type === 'X' ? 30 : 8, tr = []; for (let i = 0; i < N; i++) { E.shuffle(unk); let q = 0; const hs = []; for (let j = 0; j < cfg.nH; j++) { if (j === wodz) hs.push(H[j]); else { hs.push(unk.slice(q, q + 8)); q += 8; } } const st = mkSt(cfg, hs, tops, unk.slice(q, q + cfg.nA - 4), Z[z][1], Z[z][0]); E.rollout(st); tr.push(st.tricks[0]); } const ok = tr.filter(t => t >= Z[z][0]).length / N; const v = ok + Z[z][0] * .06 + .15 * tr.filter(t => t === Z[z][0]).length / N; if (v > best) { best = v; bi = z; bt = tr; } }
        const okp = bt.filter(t => t >= Z[bi][0]).length / bt.length; if (ry > 0 && okp < .4) { ry--; nry++; continue; } break;
      }
      let [K, s] = Z[bi]; if (o.muszle && tok > 0) { const cnt = k => bt.filter(t => t >= k).length; if (cnt(K - 1) > cnt(K) + bt.length * .12) { tok--; K--; } }
      const st = mkSt(cfg, H, tops, rest, s, K); st.dead = dead; st.turn = cfg.seats.map((x, i) => x === 'H' ? i : -1).filter(i => i >= 0)[wodz];
      let open = !!o.open; const pOk = bt.filter(t => t >= K).length / bt.length; if (!open && wl > 0 && cfg.nH > 1 && pOk < .7 && pOk > .2) { wl--; open = true; } if (open) st.open = cfg.seats.map(x => x === 'H' ? 1 : 0);
      const util = z => z.tricks[0] === K ? 1.25 : z.tricks[0] >= K ? 1 : 0; let my = 0; trips++;
      while (st.done < st.T) { const q = st.turn, tr = st.trick.map(x => x.c), t0 = st.tricks[0], c = st.own[q] ? st.autoF(st, q) : type === 'X' ? E.mcPlay(st, q, 24, util) : E.heur(st, q); E.applyCard(st, q, c); if (st.tricks[0] > t0) my += tr.concat(c).filter(x => ROS.has(x)).length; }
      const t = st.tricks[0]; if (t >= K) { won++; if (t === K) { nex++; tok++; } if (o.ros && my >= o.ros) { nros++; tok++; } } Z.splice(bi, 1);
    }
    hist[won] = (hist[won] || 0) + 1;
  }
  let a = 0; const out = []; for (let k = 8; k >= 4; k--) { a += hist[k] || 0; out.push(k + '+:' + (100 * a / M).toFixed(0)); }
  console.log('wyspy', mode, type, JSON.stringify(o), out.join(' '), 'na styk', (nex / M).toFixed(1), 'ogrodki', (nros / M).toFixed(1), 'zawrocen', (nry / M).toFixed(2));
}
const a = process.argv; E.setSeed(7); run(+a[2], a[3], a[4], { muszle: 1, ...(a[5] ? JSON.parse(a[5]) : {}) });
