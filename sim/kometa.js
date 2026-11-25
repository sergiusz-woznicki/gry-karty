// Kometa (Muminki, rosliny): koop. node kometa.js N graczy [opcje]
// back 1 (na komete wolno zdjac wierzch drogi); hand, lens (kart na kolejnych drogach), plants 1 (roslina na drodze: kometa czeka), aces 1 (as: kometa odskakuje), skip (Wloczykij: ile razy pominac komete), alt 1 (inny kolor niz poprzednia), minp (ile co najmniej na drogi)
const E = require('./engine.js');
const DEF = { av: 8, ap: 14, cw: 0.4, lens: [5, 5, 4, 4], back: 0, hand: 5, len: 5, plants: 1, aces: 1, skip: 1, alt: 1, roads: 4, smart: 1, ry: 1, start: 10 };
const PL = new Set([0*16+2, 3*16+3, 1*16+4, 2*16+5, 3*16+6, 2*16+7, 1*16+8, 0*16+9]);
const ln = (o, q) => o.lens ? o.lens[q] : o.len;
function game(nP, o) {
  let d = []; for (let s = 0; s < 4; s++) for (let r = 2; r <= 10; r++) d.push(s*16+r); if (o.aces) for (let s = 0; s < 4; s++) d.push(s*16+14);
  E.shuffle(d); const H = []; for (let p = 0; p < nP; p++) H.push(d.splice(0, o.hand));
  const roads = Array.from({ length: o.roads }, () => []); let com = o.start, skip = o.skip, ry = o.ry, turns = 0, disc = 0;
  const ok = (q, c) => { if (E.R(c) === 14) return false; const L = roads[q]; if (L.length >= ln(o,q)) return false; if (!L.length) return true; const t = L[L.length-1]; return E.R(c) > E.R(t) && (!o.alt || E.S(c) !== E.S(t)); };
  const ev = (rd, com, h, skipped) => { let v = 0; for (let q = 0; q < rd.length; q++) { const L = rd[q], need = ln(o,q) - L.length; if (!need) { v += 8 + ln(o,q) * 3; continue; } const top = L.length ? E.R(L[L.length-1]) : 1; const room = 10 - top; v += L.length * 3; if (room < need) v -= 12 * (need - room); const sl = room / need; v += Math.min(sl, 3) * 1.2 * (need > 1 ? 1 : .5); }
    if (o.smart) { const cnt = h.filter(c => E.R(c) === 14 || E.R(c) <= com).length; v += Math.min(cnt, 3) * 1.1; v += h.filter(c => E.R(c) === 14).length * (o.av||2); }
    v += com * (o.cw !== undefined ? o.cw : o.smart ? 1.6 : 1.0); return v; };
  for (let p = 0; ; p = (p + 1) % nP) {
    turns++; const h = H[p]; let best = null, bv = -1e9;
    // przeszukaj: 0-3 kart na drogi + kometa
    const rec = (depth, hand, rd, rest, seq) => {
      // zakoncz: kometa
      const done = rd.every((L, q) => L.length >= ln(o,q)); if (done) { best = { seq: seq.slice(), c: -2 }; bv = 1e8; return; }
      if (seq.length >= (o.minp || 0)) {
      if (rest) { const v = ev(rd, com, hand, 0); if (v > bv) { bv = v; best = { seq: seq.slice(), c: -1, rest: 1 }; } }
      else for (const c of hand) { let nc; if (E.R(c) === 14) nc = o.start; else if (E.R(c) <= com) nc = E.R(c); else continue;
        const nh = hand.filter(x => x !== c); let v = ev(rd, nc, nh, 0); if (E.R(c) === 14) v -= (o.ap||3); if (PL.has(c)) v -= .8; if (v > bv) { bv = v; best = { seq: seq.slice(), c }; } } }
      if (o.back && !rest) for (let q = 0; q < rd.length; q++) { const L = rd[q]; if (!L.length || L.length >= ln(o,q) || roads[q].length !== L.length) continue; const c = L[L.length-1]; if (E.R(c) > com) continue; const n = rd.map(x => x.slice()); n[q].pop(); const v = ev(n, E.R(c), hand, 0) - .5; if (v > bv && seq.length >= (o.minp || 0)) { bv = v; best = { seq: seq.slice(), c, from: q }; } }
      if (depth >= 4) return;
      for (const c of hand) for (let q = 0; q < rd.length; q++) { if (E.R(c) === 14) continue; const L = rd[q]; if (L.length >= ln(o,q)) continue; if (L.length) { const t = L[L.length-1]; if (E.R(c) <= E.R(t) || (o.alt && E.S(c) === E.S(t))) continue; } else if (q && rd.some((x, i) => i < q && !x.length && ln(o,i) === ln(o,q))) continue;
        const n = rd.map(x => x.slice()); n[q].push(c); const was = bv; rec(depth + 1, hand.filter(x => x !== c), n, rest || (o.plants && PL.has(c) ? 1 : 0), [...seq, [c, q]]); }
    };
    rec(0, h, roads, 0, []);
    const canSkip = skip > 0;
    if (!best || (best.c >= 0 && E.R(best.c) < 14 && com - E.R(best.c) >= 4 && canSkip)) { if (canSkip) { // wloczykij: bez komety
        skip--; let b2 = null, v2 = -1e9; const rec2 = (dep, hand, rd, seq) => { const v = ev(rd, com, hand, 0); if (v > v2) { v2 = v; b2 = seq; } if (dep >= 3) return; for (const c of hand) for (let q = 0; q < rd.length; q++) { if (E.R(c) === 14) continue; const L = rd[q]; if (L.length >= ln(o,q)) continue; if (L.length) { const t = L[L.length-1]; if (E.R(c) <= E.R(t) || (o.alt && E.S(c) === E.S(t))) continue; } else if (q && rd.some((x, i) => i < q && !x.length && ln(o,i) === ln(o,q))) continue; const n = rd.map(x => x.slice()); n[q].push(c); rec2(dep + 1, hand.filter(x => x !== c), n, [...seq, [c, q]]); } }; rec2(0, h, roads, []); best = { seq: b2, c: -1 }; }
      else if (!best) return { w: 0, turns, len: roads.reduce((a, L) => a + L.length, 0), com }; }
    for (const [c, q] of best.seq) { roads[q].push(c); h.splice(h.indexOf(c), 1); }
    if (roads.every((L, q) => L.length >= ln(o,q))) return { w: 1, turns, left: d.length, com };
    if (best.c >= 0) { if (best.from !== undefined) roads[best.from].pop(); else h.splice(h.indexOf(best.c), 1); com = E.R(best.c) === 14 ? o.start : E.R(best.c); }
    while (h.length < o.hand && d.length) h.push(d.pop());
  }
}
const a = process.argv; E.setSeed(5); const N = +a[2] || 300, nP = +a[3] || 2, o = { ...DEF, ...(a[4] ? JSON.parse(a[4]) : {}) };
let w = 0, t = 0, len = 0, left = {}; for (let i = 0; i < N; i++) { const r = game(nP, o); w += r.w; t += r.turns; if (r.w) left[Math.floor(r.left/4)*4] = (left[Math.floor(r.left/4)*4]||0)+1; else len += r.len; }
console.log(JSON.stringify(o), nP, 'os wygr', (100*w/N).toFixed(0)+'%', 'tur', (t/N).toFixed(1), 'kart na drogach przy przegr', (len/(N-w||1)).toFixed(1), 'zostalo w talii', JSON.stringify(left));
