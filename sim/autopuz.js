// zadania z automa polbrydza: koncowki, kazda kolumna automy ma juz tylko jedna karte (wszystko widac), automa gra deterministycznie wg zasad.
// node autopuz.js decl N n seed   - ty rozgrywasz, trzeba dokladnie k; jedno dobre wyjscie
// node autopuz.js obr N n seed    - automa rozgrywa (punktuje jak gracz), ty bronisz: wcisnij jej nadrobki albo obal
const E = require('./engine.js'), S = E.S, R = E.R;
const NM = { 11: 'J', 12: 'Q', 13: 'K', 14: 'A' }, SU = '♣♦♥♠';
const cs = c => (NM[R(c)] || R(c)) + SU[S(c)];
const hs = h => [3, 2, 1, 0].map(s => SU[s] + ' ' + (h.filter(c => S(c) === s).sort((a, b) => R(b) - R(a)).map(c => NM[R(c)] || R(c)).join(' ') || '-')).join('   ');
const beats = (a, b, t) => S(a) === S(b) ? R(a) > R(b) : S(a) === t;
const net = (t, K) => t === K ? 2 * K : t > K ? K - 2 * (t - K) : -4 * (K - t);
// automa: karty widoczne w kolejnosci kolumn (lewa -> prawa)
function auto(A, led, win, ownWin, want, t) {
  const tc = c => R(c) + (S(c) === t ? 20 : 0); const cnt = s => A.filter(c => S(c) === s).length;
  let L = led >= 0 ? A.filter(c => S(c) === led) : A; if (!L.length) L = A;
  let val;
  if (led < 0) val = want ? (c => tc(c)) : (c => S(c) === t ? -100 - tc(c) : -tc(c));
  else if (want && !ownWin) val = c => beats(c, win, t) ? 1000 - tc(c) : -tc(c) - cnt(S(c)) * .1;
  else if (want) val = c => -tc(c) - cnt(S(c)) * .1;
  else val = c => beats(c, win, t) ? -1000 + tc(c) : tc(c);
  let b = L[0]; for (const c of L) if (val(c) > val(b)) b = c; return b; // remis: kolumna z lewej
}
// rozgrywka: gracz (0) i automa (1); decl = kto rozgrywa; t = atu; K kontrakt (lewy w tej koncowce)
function solve(H, A, lead, decl, K, t, tr) {
  if (!H.length) return { v: decl === 0 ? net(tr, K) : -net(tr, K), line: [] };
  const want = tr < K; // strona rozgrywajaca nie ma jeszcze K
  let best = null;
  const legal = (h, led) => { if (led < 0) return h; const f = h.filter(c => S(c) === led); return f.length ? f : h; };
  if (lead === 0) {
    for (const c of legal(H, -1)) {
      const a = auto(A, S(c), c, false, want, t); const w = beats(a, c, t) ? 1 : 0;
      const ntr = tr + ((w === decl) ? 1 : 0);
      const r = solve(H.filter(x => x !== c), A.filter(x => x !== a), w, decl, K, t, ntr);
      if (!best || r.v > best.v) best = { v: r.v, line: [cs(c) + ' ' + cs(a) + (w ? ' (A)' : ' (ty)')].concat(r.line), c };
    }
  } else {
    const a = auto(A, -1, null, false, want, t);
    for (const c of legal(H, S(a))) {
      const w = beats(c, a, t) ? 0 : 1; const ntr = tr + ((w === decl) ? 1 : 0);
      const r = solve(H.filter(x => x !== c), A.filter(x => x !== a), w, decl, K, t, ntr);
      if (!best || r.v > best.v) best = { v: r.v, line: [cs(a) + ' ' + cs(c) + (w ? ' (A)' : ' (ty)')].concat(r.line), c };
    }
  }
  return best;
}
function firstMoves(H, A, lead, decl, K, t) {
  const want = K > 0; const out = [];
  if (lead === 0) for (const c of H) { const a = auto(A, S(c), c, false, want, t); const w = beats(a, c, t) ? 1 : 0; const r = solve(H.filter(x => x !== c), A.filter(x => x !== a), w, decl, K, t, (w === decl) ? 1 : 0); out.push({ c, v: r.v, line: [cs(c) + ' ' + cs(a) + (w ? ' (A)' : ' (ty)')].concat(r.line) }); }
  else { const a = auto(A, -1, null, false, want, t); const f = H.filter(c => S(c) === S(a)); for (const c of (f.length ? f : H)) { const w = beats(c, a, t) ? 0 : 1; const r = solve(H.filter(x => x !== c), A.filter(x => x !== a), w, decl, K, t, (w === decl) ? 1 : 0); out.push({ c, v: r.v, line: [cs(a) + ' ' + cs(c) + (w ? ' (A)' : ' (ty)')].concat(r.line) }); } }
  return out;
}
const a = process.argv.slice(2); E.setSeed(+a[3] || 5);
const n = +a[2] || 4; let found = 0;
for (let it = 0; it < 20000 && found < (+a[1] || 6); it++) {
  const d = E.shuffle(E.deck(7)); const H = d.slice(0, n), A = d.slice(n, 2 * n); const t = [0, 1, 2, 3, 4][(E.rnd() * 5) | 0];
  if (a[0] === 'decl') {
    for (let K = 1; K < n; K++) {
      const ms = firstMoves(H, A, 0, 0, K, t), best = Math.max(...ms.map(m => m.v)); const good = ms.filter(m => m.v === best);
      if (best !== 2 * K || good.length !== 1 || ms.filter(m => m.v < best).length < 2) continue;
      found++; const bad = ms.find(m => m.v < best);
      console.log('\n#' + found, 'atu', t === 4 ? 'BA' : SU[t], ' ty rozgrywasz, wychodzisz, trzeba dokladnie', K, 'z', n);
      console.log(' Ty:', hs(H)); console.log(' Automa (kolumny):', A.map(cs).join('  '));
      console.log(' dobrze', cs(good[0].c) + ':', good[0].line.join(' | ')); console.log(' zle', cs(bad.c) + ':', bad.line.join(' | '));
      break;
    }
  } else {
    for (let K = 1; K < n; K++) {
      const ms = firstMoves(H, A, 1, 1, K, t); if (ms.length < 3) continue; const best = Math.max(...ms.map(m => m.v)); const good = ms.filter(m => m.v === best);
      if (good.length !== 1 || best <= -2 * K || ms.filter(m => m.v === -2 * K).length < 2) continue;
      found++; const bad = ms.find(m => m.v === -2 * K);
      console.log('\n#' + found, 'atu', t === 4 ? 'BA' : SU[t], ' automa rozgrywa i wychodzi, potrzebuje dokladnie', K, 'z', n, '(ty bronisz)');
      console.log(' Ty:', hs(H)); console.log(' Automa (kolumny):', A.map(cs).join('  '));
      console.log(' dobrze', cs(good[0].c) + ':', good[0].line.join(' | ')); console.log(' zle', cs(bad.c) + ':', bad.line.join(' | '));
      break;
    }
  }
}
