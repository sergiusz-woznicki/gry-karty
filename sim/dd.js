// Polbrydz 2 os w otwarte karty (double dummy): dokladny wynik przy najlepszej grze obu stron, punktacja polbrydza.
// node dd.js stat N            zasady: ktora kolejnosc rozgrywajacego (pewniaki najpierw / oddawanie najpierw) i jak czesto co jest optymalne
// node dd.js szukaj N typ      szuka przykladow (koncowki i cale rozdania), wypisuje do sprawdzenia
const E = require('./engine.js'), S = E.S, R = E.R;
const idx = c => S(c) * 8 + R(c) - 7, card = i => (i >> 3) * 16 + (i & 7) + 7;
const NM = { 11: 'J', 12: 'Q', 13: 'K', 14: 'A' }, SU = '♣♦♥♠';
const cs = c => (NM[R(c)] || R(c)) + SU[S(c)];
const hs = h => [3, 2, 1, 0].map(s => SU[s] + ' ' + (h.filter(c => S(c) === s).sort((a, b) => R(b) - R(a)).map(c => NM[R(c)] || R(c)).join(' ') || '-')).join('   ');
function net(t, K) { return t === K ? 2 * K : t > K ? K - 2 * (t - K) : -4 * (K - t); }
function beats(a, b, tr) { return S(a) === S(b) ? R(a) > R(b) : S(a) === tr; }
function legal(h, led) { if (led === undefined) return h; const f = h.filter(c => S(c) === led); return f.length ? f : h; }

// pelny minimaks z pamiecia. st: H[0] rozgrywajacy, H[1] obronca, lead (kto wychodzi), t (lewy rozgrywajacego), K, tr
function solver(tr, K) {
  const memo = new Map();
  function go(H0, H1, lead, t, pend) {
    if (!H0.length && pend === undefined) return net(t, K);
    const key = H0.reduce((m, c) => m | (1 << idx(c)), 0) + ',' + H1.reduce((m, c) => m | (1 << idx(c)), 0) + ',' + lead + ',' + t + ',' + (pend === undefined ? '' : pend);
    if (memo.has(key)) return memo.get(key);
    const who = pend === undefined ? lead : 1 - lead, H = who ? H1 : H0;
    const L = legal(H, pend === undefined ? undefined : S(pend));
    let best = who ? 1e9 : -1e9;
    for (const c of L) {
      const nh = H.filter(x => x !== c);
      let v;
      if (pend === undefined) v = who ? go(H0, nh, lead, t, c) : go(nh, H1, lead, t, c);
      else { const w = beats(c, pend, tr) ? who : lead; const n0 = who ? H0 : nh, n1 = who ? nh : H1; v = go(n0, n1, w, t + (w === 0 ? 1 : 0), undefined); }
      if (who ? v < best : v > best) best = v;
    }
    memo.set(key, best); return best;
  }
  // wartosci wszystkich ruchow w pozycji
  function moves(H0, H1, lead, t, pend) {
    const who = pend === undefined ? lead : 1 - lead, H = who ? H1 : H0;
    return legal(H, pend === undefined ? undefined : S(pend)).map(c => {
      const nh = H.filter(x => x !== c); let v;
      if (pend === undefined) v = who ? go(H0, nh, lead, t, c) : go(nh, H1, lead, t, c);
      else { const w = beats(c, pend, tr) ? who : lead; v = go(who ? H0 : nh, who ? nh : H1, w, t + (w === 0 ? 1 : 0), undefined); }
      return { c, v };
    });
  }
  return { go, moves, memo, tr };
}
// ile lew max / min moze wziac rozgrywajacy (do wyboru K)


// polityki rozgrywajacego (obronca gra idealnie): 'P' pewniaki najpierw, 'O' oddawanie najpierw
function sure(c, H0, H1, tr) { // karta pewna teraz: nikt u obroncy nie bije jej w kolorze i nie przebije
  const hi = H1.filter(x => S(x) === S(c) && R(x) > R(c)).length; if (hi) return false;
  if (S(c) !== tr && tr < 4 && !H1.some(x => S(x) === S(c)) && H1.some(x => S(x) === tr)) return false;
  return true;
}
function polMove(pol, H0, H1, lead, t, pend, K, tr) {
  const L = legal(H0, pend === undefined ? undefined : S(pend));
  const lo = arr => arr.reduce((a, b) => (R(a) + (S(a) === tr ? 20 : 0) <= R(b) + (S(b) === tr ? 20 : 0) ? a : b));
  const hi = arr => arr.reduce((a, b) => (R(a) + (S(a) === tr ? 20 : 0) >= R(b) + (S(b) === tr ? 20 : 0) ? a : b));
  const need = K - t;
  if (pend !== undefined) { // dokladanie
    const W = L.filter(c => beats(c, pend, tr)), N = L.filter(c => !beats(c, pend, tr));
    if (need > 0 && W.length) {
      if (pol === 'O') { const sw = H0.filter(c => sure(c, H0, H1, tr)).length; if (sw >= need && N.length) return lo(N); }
      return lo(W);
    }
    return N.length ? hi(N) : lo(L);
  }
  const SW = L.filter(c => sure(c, H0, H1, tr));
  if (need <= 0) { const bad = L.filter(c => !sure(c, H0, H1, tr)); return lo(bad.length ? bad : L); }
  if (pol === 'P') return SW.length ? hi(SW) : lo(L);
  // 'O': oddawaj, poki pewnych starcza na reszte
  const bad = L.filter(c => !sure(c, H0, H1, tr));
  if (SW.length >= need && bad.length) return lo(bad);
  return SW.length ? hi(SW) : lo(L);
}
function polValue(pol, H0, H1, tr, K) {
  const sv = solver(tr, K);
  const memo = new Map();
  function go(H0, H1, lead, t, pend) {
    if (!H0.length && pend === undefined) return net(t, K);
    const who = pend === undefined ? lead : 1 - lead;
    if (who === 0) {
      const c = polMove(pol, H0, H1, lead, t, pend, K, tr), nh = H0.filter(x => x !== c);
      if (pend === undefined) return go(nh, H1, lead, t, c);
      const w = beats(c, pend, tr) ? 0 : lead; return go(nh, H1, w, t + (w === 0 ? 1 : 0), undefined);
    }
    const key = H0.map(idx).join('.') + '|' + H1.map(idx).join('.') + lead + t + (pend ?? '');
    if (memo.has(key)) return memo.get(key);
    let best = 1e9;
    for (const c of legal(H1, pend === undefined ? undefined : S(pend))) {
      const nh = H1.filter(x => x !== c); let v;
      if (pend === undefined) v = go(H0, nh, lead, t, c);
      else { const w = beats(c, pend, tr) ? 1 : lead; v = go(H0, nh, w, t + (w === 0 ? 1 : 0), undefined); }
      if (v < best) best = v;
    }
    memo.set(key, best); return best;
  }
  return go(H0, H1, 0, 0, undefined);
}
function dealHands(n) { const d = E.shuffle(E.deck(7)); return [d.slice(0, n), d.slice(n, 2 * n)]; }
function trumpOf(h) { const c = [0, 0, 0, 0]; for (const x of h) c[S(x)]++; let b = 0; for (let s = 1; s < 4; s++) if (c[s] > c[b] || (c[s] === c[b] && s > b)) b = s; return b; }
// najlepszy K dla rozgrywajacego w otwarte karty
function bestK(H0, H1, tr) { let bk = 0, bv = -1e9, vals = {}; for (let K = 4; K <= 8; K++) { const v = solver(tr, K).go(H0, H1, 0, 0, undefined); vals[K] = v; if (v > bv) { bv = v; bk = K; } } return { K: bk, v: bv, vals }; }

module.exports = { solver, polValue, dealHands, trumpOf, bestK, cs, hs, net, legal, beats, sure, pv: (...x) => pv(...x), polLine: (...x) => polLine(...x) };
const a = process.argv.slice(2);
if (require.main === module && a[0] === 'stat') {
  E.setSeed(+a[2] || 1); const N = +a[1] || 200;
  const acc = { P: 0, O: 0, D: 0 }, byGap = {}; let n = 0, lead1 = { sure: 0, low: 0, n: 0 };
  for (let i = 0; i < N; i++) {
    const [H0, H1] = dealHands(8), tr = trumpOf(H0);
    for (const K of [4, 5, 6]) {
      const sv = solver(tr, K), d = sv.go(H0, H1, 0, 0, undefined);
      if (d < 2 * K) continue; // tylko kontrakty do zrobienia dokladnie
      const p = polValue('P', H0, H1, tr, K), o = polValue('O', H0, H1, tr, K);
      const sw = H0.filter(c => sure(c, H0, H1, tr)).length, g = Math.max(-2, Math.min(3, sw - K));
      byGap[g] = byGap[g] || { n: 0, P: 0, O: 0 }; byGap[g].n++; byGap[g].P += p === d; byGap[g].O += o === d;
      acc.P += p === d; acc.O += o === d; acc.D++; n++;
      const ms = sv.moves(H0, H1, 0, 0, undefined).filter(m => m.v === d);
      lead1.n++; if (ms.some(m => sure(m.c, H0, H1, tr))) lead1.sure++; if (ms.some(m => !sure(m.c, H0, H1, tr))) lead1.low++;
    }
  }
  console.log('pozycji (kontrakt do zrobienia na styk):', n);
  console.log('pewniaki najpierw robi dokladnie:', (100 * acc.P / n).toFixed(0) + '%', ' oddawanie najpierw:', (100 * acc.O / n).toFixed(0) + '%');
  for (const g of Object.keys(byGap).sort((x, y) => x - y)) { const b = byGap[g]; console.log(' pewnych minus K =', g, 'n', b.n, 'P', (100 * b.P / b.n).toFixed(0) + '%', 'O', (100 * b.O / b.n).toFixed(0) + '%'); }
  console.log('pierwsze wyjscie: optymalne jest pewniakiem w', (100 * lead1.sure / lead1.n).toFixed(0) + '%', ', karta niepewna w', (100 * lead1.low / lead1.n).toFixed(0) + '%');
}

// glowna linia (obie strony najlepiej) od pozycji
function pv(sv, H0, H1, lead, t, pend, first) {
  const out = []; let p = pend;
  while (H0.length || p !== undefined) {
    const ms = sv.moves(H0, H1, lead, t, p);
    const who = p === undefined ? lead : 1 - lead;
    let m = ms[0]; for (const x of ms) if (who ? x.v < m.v : x.v > m.v) m = x;
    if (first !== undefined && !out.length) m = ms.find(x => x.c === first) || m;
    out.push((who ? 'o:' : 'r:') + cs(m.c));
    if (who) H1 = H1.filter(x => x !== m.c); else H0 = H0.filter(x => x !== m.c);
    if (p === undefined) p = m.c; else { const w = beats(m.c, p, sv.tr) ? who : lead; if (w === 0) t++; lead = w; p = undefined; out.push('|'); }
  }
  return out.join(' ') + '  lew ' + t;
}
if (require.main === module && a[0] === 'szukaj') {
  E.setSeed(+a[3] || 5); const n = +a[2] || 4; let found = 0;
  for (let it = 0; it < 4000 && found < (+a[1] || 10); it++) {
    const [H0, H1] = dealHands(n), tr = a[4] === 'ba' ? 4 : trumpOf(H0);
    for (let r = 1; r < n; r++) {
      const sv = solver(tr, r); sv.tr = tr; const best = sv.go(H0, H1, 0, 0, undefined);
      if (best !== 2 * r) continue;
      const ms = sv.moves(H0, H1, 0, 0, undefined), good = ms.filter(m => m.v === best);
      if (good.length !== 1 || ms.length < 3) continue;
      const nat = polMove('P', H0, H1, 0, 0, undefined, r, tr);
      if (nat === good[0].c) continue;
      found++;
      console.log('\n#' + found, 'atu', tr === 4 ? 'BA' : SU[tr], ' trzeba dokladnie', r, 'z', n);
      console.log(' R:', hs(H0)); console.log(' O:', hs(H1));
      console.log(' wartosci:', ms.map(m => cs(m.c) + ' ' + m.v).join(', '));
      console.log(' dobrze:', pv(sv, H0, H1, 0, 0, undefined, good[0].c));
      console.log(' odruch', cs(nat) + ':', pv(sv, H0, H1, 0, 0, undefined, nat));
    }
  }
}

// krytyczne decyzje wzdluz najlepszej linii: co jest dobre, a co psuje (kategorie kart)
function cat(c, H0, H1, tr, me) {
  const opp = me ? H0 : H1, own = me ? H1 : H0;
  const sw = sure(c, own, opp, tr), t = S(c) === tr;
  const lowest = own.filter(x => S(x) === S(c)).every(x => R(x) >= R(c));
  return (sw ? (t ? 'pewny atu' : 'pewny boczny') : (t ? 'niepewny atu' : lowest ? 'niski boczny' : 'sredni boczny'));
}
if (require.main === module && a[0] === 'kryt') {
  E.setSeed(+a[2] || 3); const N = +a[1] || 100;
  const T = {};
  const add = (k, good, bad) => { T[k] = T[k] || {}; for (const g of good) { T[k][g] = T[k][g] || [0, 0]; T[k][g][0]++; } for (const b of bad) { T[k][b] = T[k][b] || [0, 0]; T[k][b][1]++; } };
  for (let i = 0; i < N; i++) {
    let [H0, H1] = dealHands(8); const tr = trumpOf(H0); const { K, v } = bestK(H0, H1, tr); if (a[3] !== 'all' && v !== 2 * K) continue;
    const sv = solver(tr, K); let lead = 0, t = 0, p;
    while (H0.length || p !== undefined) {
      const ms = sv.moves(H0, H1, lead, t, p), who = p === undefined ? lead : 1 - lead;
      let m = ms[0]; for (const x of ms) if (who ? x.v < m.v : x.v > m.v) m = x;
      const bestv = m.v, good = ms.filter(x => x.v === bestv), bad = ms.filter(x => x.v !== bestv);
      if (bad.length && p === undefined) {
        const ctx = (who ? 'obronca' : 'rozgrywajacy') + (K - t > 0 ? ', przed K' : ', po K');
        add(ctx, [...new Set(good.map(x => cat(x.c, H0, H1, tr, who)))], [...new Set(bad.map(x => cat(x.c, H0, H1, tr, who)))]);
      }
      // idz losowym dobrym ruchem
      m = good[(E.rnd() * good.length) | 0];
      if (who) H1 = H1.filter(x => x !== m.c); else H0 = H0.filter(x => x !== m.c);
      if (p === undefined) p = m.c; else { const w = beats(m.c, p, tr) ? who : lead; if (w === 0) t++; lead = w; p = undefined; }
    }
  }
  for (const k of Object.keys(T)) { console.log(k + ' (wyjscie; ile razy kategoria byla wsrod dobrych / zlych ruchow)'); for (const [c, [g, b]] of Object.entries(T[k])) console.log('   ', c.padEnd(14), 'dobra', g, ' zla', b); }
}

// line polityki przeciw najlepszej obronie
function polLine(pol, H0, H1, tr, K) {
  const memo = new Map();
  function go(H0, H1, lead, t, pend) {
    if (!H0.length && pend === undefined) return net(t, K);
    const who = pend === undefined ? lead : 1 - lead;
    if (who === 0) { const c = polMove(pol, H0, H1, lead, t, pend, K, tr), nh = H0.filter(x => x !== c); if (pend === undefined) return go(nh, H1, lead, t, c); const w = beats(c, pend, tr) ? 0 : lead; return go(nh, H1, w, t + (w === 0 ? 1 : 0), undefined); }
    const key = H0.map(idx).join('.') + '|' + H1.map(idx).join('.') + lead + t + (pend ?? '');
    if (memo.has(key)) return memo.get(key);
    let best = 1e9; for (const c of legal(H1, pend === undefined ? undefined : S(pend))) { const nh = H1.filter(x => x !== c); let v; if (pend === undefined) v = go(H0, nh, lead, t, c); else { const w = beats(c, pend, tr) ? 1 : lead; v = go(H0, nh, w, t + (w === 0 ? 1 : 0), undefined); } if (v < best) best = v; }
    memo.set(key, best); return best;
  }
  const out = []; let lead = 0, t = 0, p;
  while (H0.length || p !== undefined) {
    const who = p === undefined ? lead : 1 - lead; let c;
    if (who === 0) c = polMove(pol, H0, H1, lead, t, p, K, tr);
    else { let bv = 1e9; for (const x of legal(H1, p === undefined ? undefined : S(p))) { const nh = H1.filter(y => y !== x); let v; if (p === undefined) v = go(H0, nh, lead, t, x); else { const w = beats(x, p, tr) ? 1 : lead; v = go(H0, nh, w, t + (w === 0 ? 1 : 0), undefined); } if (v < bv) { bv = v; c = x; } } }
    out.push((who ? 'o:' : 'r:') + cs(c));
    if (who) H1 = H1.filter(x => x !== c); else H0 = H0.filter(x => x !== c);
    if (p === undefined) p = c; else { const w = beats(c, p, tr) ? who : lead; if (w === 0) t++; lead = w; p = undefined; out.push('|'); }
  }
  return out.join(' ') + '  lew ' + t;
}
if (require.main === module && a[0] === 'partie') {
  E.setSeed(+a[2] || 9); let f = 0;
  for (let i = 0; i < 3000 && f < (+a[1] || 5); i++) {
    const [H0, H1] = dealHands(8), tr = a[3] === 'ba' ? 4 : trumpOf(H0); const { K, v, vals } = bestK(H0, H1, tr); if (v !== 2 * K) continue;
    const p = polValue('P', H0, H1, tr, K); if (p === v) continue;
    const sv = solver(tr, K); sv.tr = tr; f++;
    const ms = sv.moves(H0, H1, 0, 0, undefined);
    console.log('\n#' + f, 'atu', tr === 4 ? 'BA' : SU[tr], 'K', K, 'wartosci K4-8', JSON.stringify(vals));
    console.log(' R:', hs(H0)); console.log(' O:', hs(H1));
    console.log(' 1. wyjscie:', ms.map(m => cs(m.c) + ' ' + m.v).join(', '));
    console.log(' najlepiej:', pv(sv, H0, H1, 0, 0, undefined));
    console.log(' pewniaki najpierw (' + p + '):', polLine('P', H0, H1, tr, K));
    console.log(' oddawanie najpierw (' + polValue('O', H0, H1, tr, K) + '):', polLine('O', H0, H1, tr, K));
  }
}

// obronca wychodzi (lead = 1): jedno dobre wyjscie, ktore psuje rozgrywajacemu dokladny kontrakt; node dd.js obrona N n seed [ba]
if (require.main === module && a[0] === 'obrona') {
  E.setSeed(+a[3] || 7); const n = +a[2] || 4; let found = 0;
  for (let it = 0; it < 6000 && found < (+a[1] || 6); it++) {
    const [H0, H1] = dealHands(n), tr = a[4] === 'ba' ? 4 : trumpOf(H0);
    for (let r = 1; r < n; r++) {
      const sv = solver(tr, r); sv.tr = tr; const best = sv.go(H0, H1, 1, 0, undefined);
      const ms = sv.moves(H0, H1, 1, 0, undefined); const good = ms.filter(m => m.v === best), bad = ms.filter(m => m.v === 2 * r);
      if (good.length !== 1 || ms.length < 3 || best >= 2 * r || bad.length < 2) continue;
      found++;
      console.log('\n#' + found, 'atu', tr === 4 ? 'BA' : SU[tr], ' wychodzi O, rozgrywajacemu trzeba dokladnie', r, 'z', n);
      console.log(' R:', hs(H0)); console.log(' O:', hs(H1));
      console.log(' wartosci (dla R):', ms.map(m => cs(m.c) + ' ' + m.v).join(', '));
      console.log(' dobrze:', pv(sv, H0, H1, 1, 0, undefined, good[0].c));
      console.log(' zle', cs(bad[0].c) + ':', pv(sv, H0, H1, 1, 0, undefined, bad[0].c));
    }
  }
}
// gdy nie da sie trafic: jedna nadrobka zamiast wpadki; node dd.js mniejsze N n seed
if (require.main === module && a[0] === 'mniejsze') {
  E.setSeed(+a[3] || 11); const n = +a[2] || 5; let found = 0;
  for (let it = 0; it < 8000 && found < (+a[1] || 6); it++) {
    const [H0, H1] = dealHands(n), tr = trumpOf(H0);
    for (let r = 1; r < n; r++) {
      const sv = solver(tr, r); sv.tr = tr; const best = sv.go(H0, H1, 0, 0, undefined);
      if (best !== r - 2) continue;
      const ms = sv.moves(H0, H1, 0, 0, undefined), good = ms.filter(m => m.v === best), lew = m => +pv(sv, H0, H1, 0, 0, undefined, m.c).split('lew ')[1], bad = ms.filter(m => m.v !== best && lew(m) < r);
      if (good.length !== 1 || bad.length < 2) continue;
      found++;
      console.log('\n#' + found, 'atu', SU[tr], ' trzeba dokladnie', r, 'z', n, '(nie da sie)');
      console.log(' R:', hs(H0)); console.log(' O:', hs(H1));
      console.log(' wartosci:', ms.map(m => cs(m.c) + ' ' + m.v).join(', '));
      console.log(' dobrze:', pv(sv, H0, H1, 0, 0, undefined, good[0].c));
      console.log(' zle', cs(bad[0].c) + ':', pv(sv, H0, H1, 0, 0, undefined, bad[0].c));
    }
  }
}
