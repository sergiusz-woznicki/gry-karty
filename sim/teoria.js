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
if (a[2] === 'punkty-dane') { // baza do wyceny punktami brydzowymi: node teoria.js punkty-dane N seed > plik.jsonl; t = gra o maks. lew, n[K] = netto przy kontrakcie K (gra na styk)
  E.setSeed(+a[4] || 1);
  const play = (H, hid, s, K, n, u) => { const st = C.mkState(H.map(h => h.slice()), hid, s, K, 0, 8, 0); while (st.done < 8) { const q = st.turn; E.applyCard(st, q, E.mcPlay(st, q, n, u)); } return st; };
  const maks = (z, t) => t === 0 ? z.tricks[0] : -z.tricks[0];
  for (let g = 0; g < N; g++) {
    const { H, hid } = deal(), h = H[0], c = [0, 0, 0, 0]; h.forEach(x => c[S(x)] += 1 + R(x) / 100); const s = c.indexOf(Math.max(...c)); const rec = { h, s };
    for (const st of [s, 4]) rec[st === 4 ? 'ba' : 'atu'] = { t: play(H, hid, st, 9, 10, maks).tricks[0], n: [4, 5, 6, 7, 8].map(K => util(play(H, hid, st, K, 12, util), 0)) };
    process.stdout.write(JSON.stringify(rec) + '\n');
  }
}
if (a[2] === 'punkty') { // node teoria.js punkty pliki...   PH + krotkosci (dubel 1, singiel 2, renons 3) przeliczone na lewy; zysk = srednie netto przy kontrakcie zaokraglonym w dol (4-8)
  const rec = a.slice(3).flatMap(f => require('fs').readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)));
  const cech = (h, s) => { const n = [0, 0, 0, 0]; h.forEach(c => n[S(c)]++); const x = r => h.filter(c => R(c) === r && S(c) === s).length, y = r => h.filter(c => R(c) === r && S(c) !== s).length; const ile = k => n.filter((v, i) => i !== s && v === k).length;
    return { n, T: s < 4 ? n[s] : 0, ph: h.reduce((p, c) => p + Math.max(0, R(c) - 10), 0), d: ile(2), g: ile(1), r: ile(0), x, y }; };
  const reg = (X, Y) => solve(X[0].map((_, i) => X[0].map((_, j) => X.reduce((p, x) => p + x[i] * x[j], 0))), X[0].map((_, i) => X.reduce((p, x, k) => p + x[i] * Y[k], 0)));
  const kr = c => c.d + 2 * c.g + 3 * c.r;
  for (const m of ['atu', 'ba']) {
    const F = rec.map(q => cech(q.h, m === 'atu' ? q.s : 4)), Y = rec.map(q => q[m].t), Z = rec.map(q => q[m].n);
    console.log('==', m, 'rozdan', rec.length, 'sr. lew', avg(Y).toFixed(2));
    const ocen = (nm, f) => { const P = F.map(f), b = avg(P.map((p, i) => p - Y[i])), e = Math.sqrt(avg(P.map((p, i) => (p - Y[i]) ** 2))); const K = p => Math.max(4, Math.min(8, Math.floor(p + 1e-9))) - 4;
      const net = avg(P.map((p, i) => Z[i][K(p)])), gra = P.map((p, i) => p >= 4 ? Z[i][K(p)] : null).filter(x => x !== null); console.log(nm.padEnd(44), 'blad', e.toFixed(2), ' przesuniecie', b.toFixed(2), ' netto', net.toFixed(2), ' gdy wycena 4+:', gra.length, avg(gra).toFixed(2)); };
    const W = [['PH', c => [1, c.ph]], ['PH+krotkosci', c => [1, c.ph + kr(c)]], ['PH, atuty', c => [1, c.ph, c.T]], ['PH+krotkosci, atuty', c => [1, c.ph + kr(c), c.T]], ['PH, dubel, singiel, renons', c => [1, c.ph, c.d, c.g, c.r]], ['PH, atuty, dubel, singiel, renons', c => [1, c.ph, c.T, c.d, c.g, c.r]]];
    for (const [nm, f] of (m === 'ba' ? W.slice(0, 1) : W)) { const w = reg(F.map(f), Y); console.log('  ', w.map(v => v.toFixed(3)).join(' ')); ocen(nm, c => f(c).reduce((p, x, i) => p + x * w[i], 0)); }
    { // tabela progow: punkty -> kontrakt 4-8 (jak bilans w brydzu); kor = punkty za kazdy atut ponad 4 (ponizej: odejmij)
      const tabela = (nm, f, prog) => { const P = F.map(f); const K = p => { let k = 0; prog.forEach(t => { if (p >= t) k++; }); return k; }; console.log('tabela', nm.padEnd(40), prog.join('/'), ' netto', avg(P.map((p, i) => Z[i][K(p)])).toFixed(3)); };
      const naj = (nm, f) => { const P = F.map(f), su = {}; P.forEach((p, i) => { const x = su[p] = su[p] || [0, 0, 0, 0, 0]; Z[i].forEach((v, j) => x[j] += v); }); const ks = Object.keys(su).map(Number).sort((x, y) => x - y); let prog = [], t0 = -99;
        // prog k: najlepsze ciecie miedzy kontraktem k i k+1
        for (let j = 0; j < 4; j++) { let b = -1e9, bt = 0; for (let t = Math.max(t0, 0); t <= 40; t++) { let v = 0; ks.forEach(k => v += su[k][k >= t ? j + 1 : j]); if (v > b) { b = v; bt = t; } } prog.push(bt); t0 = bt; } tabela(nm + ' (progi najlepsze)', f, prog); };
      const ph = c => c.ph, pk = c => c.ph + (m === 'ba' ? 0 : kr(c));
      naj('PH', ph); if (m === 'atu') { naj('PH+kr', pk); for (const q of [1, 2, 3]) naj(`PH+kr, atut ponad 4: +${q}`, c => pk(c) + q * (c.T - 4)); naj('PH+kr 1/3/5', c => c.ph + c.d + 3 * c.g + 5 * c.r); naj('PH+kr 0/2/4 atut +2', c => c.ph + 2 * c.g + 4 * c.r + 2 * (c.T - 4));
        const q3 = c => pk(c) + 3 * (c.T - 4), q2 = c => pk(c) + 2 * (c.T - 4); for (const g of [[14, 19, 23, 28], [14, 19, 24, 29], [15, 20, 25, 30], [13, 18, 23, 28]]) { tabela('PH+kr', pk, g); tabela('PH+kr atut 2', q2, g); tabela('PH+kr atut 3', q3, g); }
        const uu = c => 1 + c.T / 2 + (c.x(14) + c.x(13)) / 2 + c.x(12) / 4 + c.y(14) + c.y(13) * 2 / 3 + c.y(12) / 3 + c.r + c.g / 3; tabela('stara regula', uu, [5, 6, 7, 8]);
        const ob = Z.map(z => Math.max(...z)); console.log('gorna granica (znasz wynik)', avg(ob).toFixed(2), ' zawsze 4:', avg(Z.map(z => z[0])).toFixed(2), ' zawsze 5:', avg(Z.map(z => z[1])).toFixed(2)); }
      // regula z _teoria-polbrydz.txt: punkty = PH + krotkosci + 2 za atut ponad 3; kontrakt = punkty / 5 + 2 w dol
      const rg = c => m === 'ba' ? c.ph : c.ph + kr(c) + 2 * Math.max(0, c.T - 3); tabela('REGULA', rg, [15, 20, 25, 30]); ocen('REGULA jako srednia: p/5 + 2', c => rg(c) / 5 + 2);
      const po = {}; F.forEach((c, i) => { const p = Math.floor(rg(c) / 5) * 5; (po[p] = po[p] || []).push(i); }); for (const k in po) console.log('  REGULA', k + '-' + (+k + 4), 'rozdan', po[k].length, 'lewy', avg(po[k].map(i => Y[i])).toFixed(1), 'netto 4..8', [0, 1, 2, 3, 4].map(j => avg(po[k].map(i => Z[i][j])).toFixed(1)).join(' '));
      // srednio lew na pasma
      const pas = {}; F.forEach((c, i) => { const p = pk(c), q = m === 'ba' ? Math.min(6, Math.floor(p / 3)) * 3 : p; (pas[q] = pas[q] || []).push(i); });
      if (m === 'ba') for (const k in pas) console.log('  PH', k, 'lewy', avg(pas[k].map(i => Y[i])).toFixed(1), 'netto 4..8', [0, 1, 2, 3, 4].map(j => avg(pas[k].map(i => Z[i][j])).toFixed(1)).join(' '), pas[k].length);
      // atu czy BA na tych samych rekach
      if (m === 'ba') { const ro = {}; F.forEach((c, i) => { const ca = cech(rec[i].h, rec[i].s); const k = ca.T + ' atutow, ' + (c.ph < 10 ? 'PH <10' : c.ph < 15 ? 'PH 10-14' : c.ph < 19 ? 'PH 15-18' : 'PH 19+'); (ro[k] = ro[k] || []).push(rec[i].atu.t - rec[i].ba.t); }); for (const k of Object.keys(ro).sort()) console.log('  atu - BA:', k, avg(ro[k]).toFixed(2), ro[k].length); }
    }
    if (m === 'atu') {
      ocen('dotychczasowa regula (ulamki)', c => 1 + c.T / 2 + (c.x(14) + c.x(13)) / 2 + c.x(12) / 4 + c.y(14) + c.y(13) * 2 / 3 + c.y(12) / 3 + c.r + c.g / 3);
      for (const [nm, f] of [['(PH+kr)/3 + 1', c => (c.ph + kr(c)) / 3 + 1], ['(PH+kr)/4 + 2', c => (c.ph + kr(c)) / 4 + 2], ['(PH+kr)/4 + 2.5', c => (c.ph + kr(c)) / 4 + 2.5], ['(PH+kr+atuty)/4 + 1', c => (c.ph + kr(c) + c.T) / 4 + 1], ['(PH+kr+atuty)/4 + 1.5', c => (c.ph + kr(c) + c.T) / 4 + 1.5], ['(PH+kr+2*atuty)/4', c => (c.ph + kr(c) + 2 * c.T) / 4], ['(PH+kr+2*atuty)/4 + .5', c => (c.ph + kr(c) + 2 * c.T) / 4 + .5], ['(PH+kr)/4 + atuty/2', c => (c.ph + kr(c)) / 4 + c.T / 2], ['(PH+kr)/5 + atuty/2 + .5', c => (c.ph + kr(c)) / 5 + c.T / 2 + .5], ['(PH+kr)/5 + atuty/2 + 1', c => (c.ph + kr(c)) / 5 + c.T / 2 + 1], ['PH/4 + atuty/2 + 1 (bez krotkosci)', c => c.ph / 4 + c.T / 2 + 1]]) ocen(nm, f);
      const B = {}; F.forEach((c, i) => { const k = c.ph + kr(c); (B[k] = B[k] || []).push(i); });
      console.log('punkty: lewy / najlepszy kontrakt', Object.keys(B).map(k => { const z = [0, 1, 2, 3, 4].map(j => avg(B[k].map(i => Z[i][j]))); return `${k}: ${avg(B[k].map(i => Y[i])).toFixed(1)} / ${z.indexOf(Math.max(...z)) + 4} (${z.map(v => v.toFixed(1)).join(' ')}; ${B[k].length})`; }).join('\n  '));
    } else {
      ocen('dotychczasowa regula (ulamki)', c => 1.2 + 1.2 * c.y(14) + .75 * c.y(13) + .55 * c.y(12) + .3 * c.y(11)); for (const [nm, f] of [['PH/3', c => c.ph / 3], ['PH/3 + .5', c => c.ph / 3 + .5], ['PH/3 + 1', c => c.ph / 3 + 1], ['PH/4 + 1', c => c.ph / 4 + 1], ['PH/4 + 1.5', c => c.ph / 4 + 1.5]]) ocen(nm, f);
    }
  }
}
if (a[2] === 'reka') { // node teoria.js reka N "KQ987 AT 9 -" 3,4 [karty odkryte w puli]   kolejnosc: pik kier karo trefl; miana 0-3 = trefl..pik, 4 = BA; srednie lewy i netto 4-8
  const V = { T: 10, J: 11, Q: 12, K: 13, A: 14 }, czyt = t => t.split(' ').flatMap((x, i) => x === '-' ? [] : [...x].map(c => (3 - i) * 16 + (V[c] || +c)));
  const h = czyt(a[4]), op0 = a[6] ? czyt(a[6]) : [];
  for (const s of a[5].split(',').map(Number)) { const T = [], Z = [[], [], [], [], []]; for (let g = 0; g < N; g++) { const d = E.shuffle(E.deck(7).filter(c => !h.includes(c) && !op0.includes(c))), ob = d.slice(0, 8), hid = d.slice(d.length - 8);
    const play = (K, u) => { const st = C.mkState([h.slice(), ob.slice()], hid, s, K, 0, 8, 0); while (st.done < 8) { const q = st.turn; E.applyCard(st, q, E.mcPlay(st, q, 12, u)); } return st; };
    T.push(play(9, (z, t) => t === 0 ? z.tricks[0] : -z.tricks[0]).tricks[0]); Z.forEach((z, j) => z.push(util(play(j + 4, util), 0))); }
    console.log(a[4], '(' + h.length + ')', 'miano', s, 'lewy', avg(T).toFixed(2), 'netto 4..8', Z.map(z => avg(z).toFixed(1)).join(' ')); }
}
