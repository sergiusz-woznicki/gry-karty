// Zielnik Paszczaka (Muminki, talia z roslinami). 28 blotek bez roslin; roslina = cel (liczba) i atu (kolor).
// node zielnik.js N graczy okno(widac kart sciezki) [N MC] [opcje]  : trafienia wg celu, atu jak na karcie
// node zielnik.js gra N graczy okno  : cala gra 8 wycieczek z wyborem i towarzyszami (Mala Mi i Muminek: patrz kod)
const E = require('./engine.js'); const { S, R } = E;
// kolory 0 trefl 1 karo 2 kier 3 pik ; rosliny: 2c 3s 4d 5h 6s 7h 8d 9c
let PL = [2, 3 * 16 + 3, 16 + 4, 2 * 16 + 5, 3 * 16 + 6, 2 * 16 + 7, 16 + 8, 9];
let FULL = []; for (let s = 0; s < 4; s++) for (let r = 2; r <= 10; r++) if (!PL.includes(s * 16 + r)) FULL.push(s * 16 + r);
const beats = (c, l, t) => S(c) === S(l) ? R(c) > R(l) : S(c) === t && S(l) !== t;
const lg = (h, l) => { const f = h.filter(c => S(c) === S(l)); return f.length ? f : h; };
const pol = (h, l, t, want, won) => { const L = lg(h, l); if (L.length === 1) return L[0]; const v = c => R(c) + (S(c) === t ? 10 : 0); const mn = a => a.reduce((x, y) => v(x) < v(y) ? x : y), mx = a => a.reduce((x, y) => v(x) > v(y) ? x : y); const W = L.filter(c => beats(c, l, t)), Lo = L.filter(c => !beats(c, l, t)); if (want && !won) return W.length ? mn(W) : mn(L); if (won) return want ? mn(L) : mx(L); return Lo.length ? mx(Lo) : mx(L); };
function trickRoll(hs, l, t, k, need, inv) { const n = hs.length; let won = false; for (let i = 0; i < n; i++) { const p = (k + i) % n, c = pol(hs[p], l, t, inv ? need <= 0 : need > 0, won); hs[p].splice(hs[p].indexOf(c), 1); won = won || beats(c, l, t); } return won; }
const roll = (hs, path, t, k, w, tg) => { hs = hs.map(x => x.slice()); for (; k < path.length; k++) if (trickRoll(hs, path[k], t, k, tg - w)) w++; return w; };
function samp(hs, path, k, win, hat, me, open) { // przetasowanie nieznanych
  const unk = path.slice(Math.max(k, 0) + win).concat(...hs.filter((_, i) => i !== me && !open), hat); E.shuffle(unk); let q = 0; const h2 = hs.map((h, i) => { if (i === me || open) return h.slice(); const x = unk.slice(q, q + h.length); q += h.length; return x; }); const fut = path.slice(Math.max(k, 0) + win); return [h2, path.slice(0, Math.max(k, 0) + win).concat(unk.slice(q, q + fut.length)), unk.slice(q + fut.length)]; }
function trip(H, path, hat, t, tg, win, MC, mi, open, C) { // zwraca wygrane; C = {q, j, k} towarzysze do uzycia (zmieniane w miejscu)
  const n = H.length, T = path.length; let w = 0; let used = 0; hat = hat.slice(); path = path.slice(); const u0 = { q: 0, j: 0, k: 0 };
  const v = c => R(c) + (S(c) === t ? 10 : 0);
  for (let k = 0; k < T; k++) {
    if (C && win < T) { if (C.q > 0 && !u0.q && k === (C.late ? 2 : 0)) { C.q--; u0.q = 1; win = T; } }
    if (C && (C.j > 0 || C.k > 0) && k < T - 1) { // szybka ocena: baza, kapelusz, wymiana (najnizsza albo najwyzsza karta)
      const p = k % n, NN = MC * 2; let base = 0, jb = [0, 0], kb = [0, 0]; const lo = h => h.reduce((a, b) => v(a) < v(b) ? a : b), hi = h => h.reduce((a, b) => v(a) > v(b) ? a : b);
      for (let i = 0; i < NN; i++) { const [h2, dk, ht] = samp(H, path, k, win, hat, p, open); const go = hs => roll(hs, dk, t, k, w, tg) === tg ? 1 : 0; base += go(h2);
        if (C.j > 0 && !u0.j && ht.length) [lo, hi].forEach((f, z) => { const hs = h2.map(x => x.slice()); const c = f(hs[p]); hs[p].splice(hs[p].indexOf(c), 1, ht[0]); jb[z] += go(hs); });
        if (C.k > 0 && !u0.k && n > 1 && !C.kp) [lo, hi].forEach((f, z) => { const hs = h2.map(x => x.slice()); const q = 1 - p, a = f(hs[p]), b = f(hs[q]); hs[p].splice(hs[p].indexOf(a), 1, b); hs[q].splice(hs[q].indexOf(b), 1, a); kb[z] += go(hs); });
        // solo Muminek: moja karta <-> nastepna zakryta na sciezce
        if (C.k > 0 && !u0.k && (n === 1 || C.kp) && k + win < T) [lo, hi].forEach((f, z) => { const hs = h2.map(x => x.slice()), d2 = dk.slice(), a = f(hs[p]), x = k + win; hs[p].splice(hs[p].indexOf(a), 1, d2[x]); d2[x] = a; kb[z] += roll(hs, d2, t, k, w, tg) === tg ? 1 : 0; }); }
      const th = NN * (C.th || .1); const bj = Math.max(...jb), bk = Math.max(...kb);
      if (C.j > 0 && !u0.j && bj > base + th && bj >= bk) { const f = jb[0] === bj ? lo : hi, c = f(H[p]); H[p].splice(H[p].indexOf(c), 1, hat[0]); hat[0] = c; C.j--; u0.j = 1; C.uj = (C.uj || 0) + 1; }
      else if (C.k > 0 && !u0.k && bk > base + th && (n === 1 || C.kp)) { const f = kb[0] === bk ? lo : hi, a = f(H[p]), x = k + win; H[p].splice(H[p].indexOf(a), 1, path[x]); path[x] = a; C.k--; u0.k = 1; C.uk = (C.uk || 0) + 1; }
      else if (C.k > 0 && !u0.k && bk > base + th) { const f = kb[0] === bk ? lo : hi, q = 1 - p, a = f(H[p]), b = f(H[q]); H[p].splice(H[p].indexOf(a), 1, b); H[q].splice(H[q].indexOf(b), 1, a); C.k--; u0.k = 1; C.uk = (C.uk || 0) + 1; }
    }
    let inv = false; const l = path[k];
    if (mi > used && k >= 1) { // Mala Mi: ta lewa liczy sie odwrotnie. Decyzja lidera po szybkiej ocenie
      const p = k % n; let a = 0, b = 0; for (let i = 0; i < MC; i++) { const [h2, dk] = samp(H, path, k, win, hat, p, open); const h3 = h2.map(x => x.slice()); const r1 = trickRoll(h3, l, t, k, tg - w) ? 1 : 0; if (roll(h3, dk, t, k + 1, w + r1, tg) === tg) a++; const h4 = h2.map(x => x.slice()); const r2 = trickRoll(h4, l, t, k, tg - w, true) ? 0 : 1; if (roll(h4, dk, t, k + 1, w + r2, tg) === tg) b++; } if (b > a + MC * .12 + (T - k) * .02 * MC) { inv = true; used++; } }
    let won = false;
    for (let i = 0; i < n; i++) { const p = (k + i) % n, L = lg(H[p], l); let c = L[0]; if (L.length > 1) { const sc = L.map(() => 0);
        for (let m = 0; m < MC; m++) { const [h2, dk] = samp(H, path, k, win, hat, p, open); L.forEach((x, j) => { const h3 = h2.map(y => y.slice()); h3[p].splice(h3[p].indexOf(x), 1); let ww = won || beats(x, l, t); for (let q = i + 1; q < n; q++) { const pp = (k + q) % n, cc = pol(h3[pp], l, t, inv ? tg - w <= 0 : tg - w > 0, ww); h3[pp].splice(h3[pp].indexOf(cc), 1); ww = ww || beats(cc, l, t); } const g = inv ? !ww : ww; if (roll(h3, dk, t, k + 1, w + (g ? 1 : 0), tg) === tg) sc[j]++; }); }
        let b = 0; for (let j = 1; j < L.length; j++) if (sc[j] > sc[b]) b = j; c = L[b]; }
      H[p].splice(H[p].indexOf(c), 1); won = won || beats(c, l, t); }
    if (inv ? !won : won) w++;
  }
  return [w, used];
}
function est(H, path, hat, t, tg, win, N, me, open) { let ok = 0; for (let i = 0; i < N; i++) { const [h2, dk] = samp(H, path, 0, win, hat, me, open); if (roll(h2, dk, t, 0, 0, tg) === tg) ok++; } return ok / N; }
function deal(n) { const d = E.shuffle(FULL.slice()); const per = 9; const H = []; for (let p = 0; p < n; p++) H.push(d.splice(0, per)); const path = d.splice(0, per); return [H, path, d]; }
function tab(N, n, win, MC, open) { const res = {}; for (let g = 0; g < N; g++) { const [H, path, hat] = deal(n); for (const pl of PL) { const [w] = trip(H.map(x => x.slice()), path, hat, S(pl), R(pl), win, MC, 0, open); res[R(pl)] = (res[R(pl)] || 0) + (w === R(pl) ? 1 : 0); } } console.log('zielnik', n, 'os okno', win, 'odkryte', !!open, 'trafienia', Object.entries(res).map(([k, v]) => k + ':' + (100 * v / N).toFixed(0)).join(' '), 'sr', (Object.values(res).reduce((a, b) => a + b, 0) / N / 8 * 100).toFixed(0)); }
let UJ = 0, UK = 0, UM = 0;
function gra(N, n, win, MC, o) { const hist = {}; const pT = {}; for (let g = 0; g < N; g++) {
    if (o.rand) { PL = [2, 3, 4, 5, 6, 7, 8, 9].map(r => Math.floor(E.rnd() * 4) * 16 + r); FULL = []; for (let s = 0; s < 4; s++) for (let r = 2; r <= 10; r++) if (!PL.includes(s * 16 + r)) FULL.push(s * 16 + r); } // rand: krolestwa 2-9 w losowych kolorach
    let Z = PL.slice(), won = 0, mi = 0, tries = 0; const comp = E.shuffle([0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3]); let ry = o.ryjek; let mum = 0;
    let retry = 0; const C = { q: 0, j: 0, k: 0, th: o.th, kp: o.kp };
    while (Z.length) { const off = o.off || ''; for (const c of comp.splice(0, 2)) { if (c === 0 && !off.includes('m')) mi++; if (c === 1 && !off.includes('k')) C.k++; if (c === 2 && !off.includes('q')) C.q++; if (c === 3 && !off.includes('j')) C.j++; }
      const [H, path, hat] = deal(n); const me = tries % n; tries++;
      // Muminek: wymiana po jednej karcie (przyblizenie: po obejrzeniu przez lidera pomijamy)
      let best = -1, bz = null; for (const pl of Z) { const e = est(H, path, hat, S(pl), R(pl), win, 60, me, o.open); const ease = { 2: .12, 3: .3, 4: .38, 5: .4, 6: .38, 7: .3, 8: .2, 9: .1 }[R(pl)]; const v = e - ease; if (v > best || !bz) { best = v; bz = pl; } }
      const [w, u] = trip(H, path, hat, S(bz), R(bz), win, MC, o.mi ? mi : 0, o.open, o.comp ? C : null); mi -= u; UM += u; UJ += C.uj || 0; UK += C.uk || 0; C.uj = C.uk = 0;
      pT[R(bz)] = pT[R(bz)] || [0, 0]; pT[R(bz)][1]++; if (w === R(bz)) { won++; pT[R(bz)][0]++; Z.splice(Z.indexOf(bz), 1); } else if (retry < o.retry) retry++; else Z.splice(Z.indexOf(bz), 1);
    }
    hist[won] = (hist[won] || 0) + 1; }
  let a = 0; const out = []; for (let k = 8; k >= 0; k--) { a += hist[k] || 0; out.push(k + '+:' + (100 * a / N).toFixed(0)); } console.log('gra', n, 'os okno', win, JSON.stringify(o), 'kapelusz/wymiana/mi na gre', (UJ / N).toFixed(1), (UK / N).toFixed(1), (UM / N).toFixed(1), out.join(' '), Object.entries(pT).map(([k, v]) => k + ':' + (100 * v[0] / v[1]).toFixed(0)).join(' ')); }
const a = process.argv; E.setSeed(9);
if (a[2] === 'gra') gra(+a[3], +a[4], +a[5], +a[6] || 20, { mi: 1, retry: 0, open: 0, ...(a[7] ? JSON.parse(a[7]) : {}) }); else tab(+a[2], +a[3], +a[4], +a[5] || 25, a[6] === 'open');
