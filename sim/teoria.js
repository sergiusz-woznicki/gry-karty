// dane do _teoria.txt: node teoria.js wycena N | kontrakt N | wyjscia N
const E = require('./engine.js'), C = require('./comp.js'); const { S, R } = E; const sc = C.SC.P11;
const avg = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);
const deal = () => { const d = E.shuffle(E.deck(7)); return { H: [d.slice(0, 8), d.slice(8, 16)], hid: d.slice(24), op: d.slice(16, 24) }; };
const util = (z, t) => { const p = sc(z.K, z.tricks[z.declTeam]); return t === z.declTeam ? p[0] - p[1] : p[1] - p[0]; };
function solve(A, b) { const n = b.length; for (let i = 0; i < n; i++) { let p = i; for (let j = i; j < n; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j; [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]]; for (let j = 0; j < n; j++) if (j !== i && A[i][i]) { const f = A[j][i] / A[i][i]; for (let k = i; k < n; k++) A[j][k] -= f * A[i][k]; b[j] -= f * b[i]; } } return b.map((x, i) => x / A[i][i]); }
const a = process.argv, N = +a[3]; E.setSeed(21);
if (a[2] === 'wycena') { // lewy rozgrywajacego (gra zachlanna o maks. lew) ~ cechy
  for (const nt of [0, 1]) {
    const X = [], Y = []; for (let g = 0; g < N; g++) {
      const { H, hid } = deal(); const h = H[0]; let s = 4; if (!nt) { const c = [0, 0, 0, 0]; h.forEach(x => c[S(x)] += 1 + R(x) / 100); s = c.indexOf(Math.max(...c)); }
      const st = C.mkState(H, hid, s, 9, 0, 8, 0); const u = z => z.tricks[0]; const u1 = (z, t) => t === 0 ? z.tricks[0] : -z.tricks[0];
      while (st.done < 8) { const q = st.turn; E.applyCard(st, q, E.mcPlay(st, q, 10, u1)); }
      const t = h.filter(c => S(c) === s), o = h.filter(c => S(c) !== s), n = (x, r) => x.filter(c => R(c) === r).length; const cnt = [0, 0, 0, 0]; h.forEach(c => cnt[S(c)]++);
      X.push([1, t.length, n(t, 14), n(t, 13), n(t, 12), n(t, 11), n(o, 14), n(o, 13), n(o, 12), n(o, 11), cnt.filter((x, i) => i !== s && x === 0).length, cnt.filter((x, i) => i !== s && x === 1).length]); Y.push(st.tricks[0]);
    }
    const m = X[0].length, use = nt ? [0, 6, 7, 8, 9, 10] : [...Array(m).keys()]; const A = use.map(i => use.map(j => X.reduce((p, x) => p + x[i] * x[j], 0))), b = use.map(i => X.reduce((p, x, k) => p + x[i] * Y[k], 0)); const w = solve(A, b);
    const nm = ['stala', 'atut', 'A atu', 'K atu', 'Q atu', 'J atu', 'A bok', 'K bok', 'Q bok', 'J bok', 'renons', 'singel']; let se = 0; X.forEach((x, k) => { const p = use.reduce((q, i, j) => q + w[j] * x[i], 0); se += (p - Y[k]) ** 2; });
    console.log(nt ? 'BA' : 'atu (najdluzszy kolor)', use.map((i, j) => nm[i] + ' ' + w[j].toFixed(2)).join(', '), '| odch.', Math.sqrt(se / N).toFixed(2), 'sr lew', avg(Y).toFixed(2));
    if (!nt) { const by = {}; X.forEach((x, k) => { (by[x[1]] = by[x[1]] || []).push(Y[k]); }); console.log('lewy wg liczby atutow', Object.entries(by).map(([k, v]) => k + ':' + avg(v).toFixed(1) + '(' + v.length + ')').join(' ')); }
  }
}
if (a[2] === 'kontrakt') { // najlepsze K wg sredniej i rozrzutu lew: normalne, sd 1.3
  for (const sd of [1.0, 1.3, 1.6]) { const o = []; for (let m = 3; m <= 7.51; m += .5) { let best = 0, bv = -99, all = []; for (let K = 4; K <= 8; K++) { let v = 0, n = 0; for (let i = 0; i < 20000; i++) { let z = 0; for (let j = 0; j < 12; j++) z += E.rnd(); const t = Math.max(0, Math.min(8, Math.round(m + (z - 6) * sd))); const p = sc(K, t); v += p[0] - p[1]; n++; } v /= n; all.push(v.toFixed(1)); if (v > bv) { bv = v; best = K; } } o.push(m + '->' + best + '(' + all.join('/') + ')'); } console.log('sd', sd, o.join(' ')); }
}
if (a[2] === 'wyjscia') { // co wybiera mocny gracz na wyjsciu i przy dokladaniu
  const Ld = {}, Fo = {}; const add = (o, k, v) => { o[k] = o[k] || {}; o[k][v] = (o[k][v] || 0) + 1; }; let first = 0; const res = { atak: [0, 0], wcisk: [0, 0] };
  for (let g = 0; g < N; g++) {
    const { H, hid } = deal(); const ev = [C.evTable(0, H, hid, 8, 4, sc, 16)]; let best = -1, bv = -99; for (const k in ev[0][0]) if (ev[0][0][k] > bv) { bv = ev[0][0][k]; best = +k; } const K = Math.floor(best / 5), s = best % 5;
    const st = C.mkState(H, hid, s, K, 0, 8, 0);
    while (st.done < 8) {
      const q = st.turn, role = q === 0 ? 'rozgr' : 'obr', made = st.tricks[0] >= K, dead = st.tricks[1] > 8 - K, ph = made ? 'po wykonaniu' : dead ? 'po wpadce' : 'walka';
      const h = st.hands[q], c = E.mcPlay(st, q, 24, util); if (h.length > 1) {
        if (!st.trick.length) { const mx = Math.max(...h.filter(x => S(x) === S(c)).map(R)), isT = S(c) === s; add(Ld, role + ', ' + ph, (isT ? 'atu ' : s < 4 ? 'bok ' : 'BA ') + (R(c) === mx && R(c) >= 12 ? 'wysoka' : R(c) >= 12 ? 'figura nie najwyzsza' : 'niska')); }
        else { const l = st.trick[0].c, L = E.legal(h, S(l)); if (L.length > 1) { const fol = S(L[0]) === S(l), can = L.some(x => E.beats(x, l, s)), w = E.beats(c, l, s); if (can) { const W = L.filter(x => E.beats(x, l, s)), v = x => R(x) + (S(x) === s ? 20 : 0); const low = Math.min(...W.map(v)) === v(c); add(Fo, role + ', ' + ph + (fol ? ', do koloru' : ', bez koloru'), w ? (low ? 'bije najnizsza' : 'bije wyzsza') : 'nie bije choc moze'); } } }
      }
      E.applyCard(st, q, c);
    }
  }
  const pr = o => Object.entries(o).forEach(([k, v]) => { const t = Object.values(v).reduce((x, y) => x + y, 0); console.log(' ', k, '(' + t + ')', Object.entries(v).sort((x, y) => y[1] - x[1]).map(([n, x]) => n + ' ' + (100 * x / t).toFixed(0) + '%').join(', ')); });
  console.log('WYJSCIA'); pr(Ld); console.log('DOKLADANIE, gdy moze bic'); pr(Fo);
}
