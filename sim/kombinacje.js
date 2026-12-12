// Zaklady o kolor (gry/odrzucone/brydz-zaklady-o-kolor.txt): dokladne szanse sposobow rozegrania jednego koloru.
// Wszystkie podzialy brakujacych kart (waga jak w brydzu: E i W po 13 z 26), obroncy w otwarte karty (najlepiej przeciw opisanemu sposobowi).
// Dojsc dosc: kazda lewe moze zaczac S albo N. node kombinacje.js
// Sposob: lista lew {z: 'S'|'N', k: 'nisko'|'wysoko'|figura, d: 'nisko'|'wysoko'|'kryj'|figura (impas: ta karta albo najtansza wyzsza, ktora bije druga reke)}.
// Po liscie: z gory (najwyzsza z reki, ktora ma najwyzsza karte NS; druga nisko), a bez najwyzszej: nisko w strone dluzszej reki, d = 'bij'.
const RK = { A: 12, K: 11, D: 10, W: 9, '10': 8 }, NM = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'W', 'D', 'K', 'A'];
const P = s => (s.match(/10|[AKDW2-9x]/g) || []).map(c => c in RK ? RK[c] : +c - 2);
function C(n, k) { if (k < 0 || k > n) return 0; let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return r; }
const low = a => Math.min(...a), high = a => Math.max(...a);
function nsCard(hand, spec, other) { // karta reki NS wg specyfikacji; other: karta drugiej reki w lewie (bije?)
  if (!hand.length) return null;
  if (spec === 'nisko') return low(hand); if (spec === 'wysoko') return high(hand);
  return typeof spec === 'number' ? (hand.includes(spec) ? spec : low(hand)) : low(hand);
}
function respond(hand, spec, lead, second) { // trzecia reka (partner wychodzacego), widzi karte drugiej reki
  if (!hand.length) return null; const best = Math.max(lead, second ?? -1); const ourWin = lead > (second ?? -1);
  const beat = hand.filter(c => c > best).sort((a, b) => a - b);
  if (spec === 'nisko') return low(hand); if (spec === 'wysoko') return high(hand);
  if (spec === 'kryj') return second != null && second > lead ? (beat[0] ?? low(hand)) : low(hand);
  if (spec === 'bij') return ourWin ? low(hand) : (beat[0] ?? low(hand));
  // impas na karte spec: spec albo najtansza wyzsza bijaca druga reke
  const cand = beat.filter(c => c >= spec); if (cand.length) return cand[0];
  return ourWin ? low(hand) : (beat[0] ?? low(hand));
}
// gra: zwraca min (obroncy) liczbe lew NS
function play(S, N, W, E, line) {
  const memo = new Map();
  function rec(S, N, W, E, i) {
    if (!S.length && !N.length) return 0;
    const key = [S, N, W, E].map(a => a.join(',')).join('|') + '#' + i; if (memo.has(key)) return memo.get(key);
    let step = line[i];
    if (!step) { const top = high([...S, ...N, ...W, ...E]); const nsTop = S.includes(top) || N.includes(top);
      step = nsTop ? { z: S.includes(top) ? 'S' : 'N', k: 'wysoko', d: 'nisko' } : { z: (S.length >= N.length ? N : S).length ? (S.length >= N.length ? 'N' : 'S') : (S.length ? 'S' : 'N'), k: 'nisko', d: 'bij' }; }
    let { z } = step; let L = z === 'S' ? S : N; if (!L.length) { z = z === 'S' ? 'N' : 'S'; L = z === 'S' ? S : N; }
    const Pp = z === 'S' ? N : S; const sec = z === 'S' ? W : E, four = z === 'S' ? E : W;
    const lead = nsCard(L, step.k);
    let best = Infinity;
    for (const c2 of sec.length ? sec : [null]) {
      const c3 = respond(Pp, step.d, lead, c2);
      for (const c4 of four.length ? four : [null]) {
        const ns = Math.max(lead, c3 ?? -1), ew = Math.max(c2 ?? -1, c4 ?? -1); const win = ns > ew ? 1 : 0;
        const rm = (a, c) => c == null ? a : a.filter(x => x !== c);
        const nL = rm(L, lead), nP = rm(Pp, c3), nS2 = rm(sec, c2), n4 = rm(four, c4);
        const [S2, N2] = z === 'S' ? [nL, nP] : [nP, nL]; const [W2, E2] = z === 'S' ? [nS2, n4] : [n4, nS2];
        const v = win + rec(S2, N2, W2, E2, i + 1); if (v < best) best = v;
      }
    }
    memo.set(key, best); return best;
  }
  return rec(S, N, W, E, 0);
}
function odds(n, s, line, need, line2) { // n, s: napisy; zwraca szanse (0-1); z line2: [tylko pierwszy, tylko drugi]
  const N = P(n), S = P(s); const miss = []; for (let r = 0; r < 13; r++) if (!N.includes(r) && !S.includes(r)) miss.push(r);
  const m = miss.length; let tot = 0, ok = 0, a1 = 0, b1 = 0;
  for (let mask = 0; mask < 1 << m; mask++) {
    const W = miss.filter((_, i) => mask >> i & 1), E = miss.filter((_, i) => !(mask >> i & 1));
    if (W.length > 13 || E.length > 13) continue;
    const w = C(26 - m, 13 - W.length); tot += w;
    const x = play(S, N, W, E, line) >= need; if (x) ok += w;
    if (line2) { const y = play(S, N, W, E, line2) >= need; if (x && !y) a1 += w; if (y && !x) b1 += w; }
  }
  return line2 ? [a1 / tot, b1 / tot] : ok / tot;
}
const rk = x => typeof x === 'number' ? x - 2 : x in RK ? RK[x] : x; // 10 -> ranga 8, 'D' -> 10
const Z = (k, d, z = 'S') => ({ z, k: rk(k), d: rk(d) });
// kombinacje: N (dziadek, u gory), S (ty), cel, sposoby
const KOMB = [
  { n: 'A D', s: '5 3 2', cel: 2, temat: 'impas', sp: { 'impas: od S do damy': [Z('nisko', 'D')], 'as, potem dama': [Z('nisko', 'wysoko'), Z('nisko', 'wysoko')] } },
  { n: 'K 5 4', s: '7 3 2', cel: 1, temat: 'wyjście w stronę figury', sp: { 'od S w stronę króla (dwa razy, aż weźmie)': [Z('nisko', 'K'), Z('nisko', 'K')], 'król z N': [Z('K', 'nisko', 'N')] } },
  { n: 'K D 4', s: '7 3 2', cel: 2, temat: 'wyjście w stronę figur', sp: { 'dwa razy od S w stronę figur': [Z('nisko', 'D'), Z('nisko', 'K')], 'król z N, potem dama z N': [Z('K', 'nisko', 'N'), Z('D', 'nisko', 'N')] } },
  { n: 'A K W', s: '5 3 2', cel: 3, temat: 'impas', sp: { 'impas: od S do waleta': [Z('nisko', 'W')], 'z góry: as, król, walet': [Z('nisko', 'A'), Z('nisko', 'K'), Z('nisko', 'W')] } },
  { n: 'A D W', s: '7 3 2', cel: 3, temat: 'impas dwa razy', sp: { 'od S do waleta, potem od S do damy': [Z('nisko', 'W'), Z('nisko', 'D')], 'od S do waleta, potem as': [Z('nisko', 'W'), Z('nisko', 'A')] } },
  { n: 'A K W 4 3', s: '6 5 2', cel: 5, temat: 'osiem kart: impas', sp: { 'impas: od S do waleta, potem z góry': [Z('nisko', 'W')], 'z góry: as, król': [Z('nisko', 'A'), Z('nisko', 'K')] } },
  { n: 'A K W 4 3', s: '7 6 5 2', cel: 5, temat: 'dziewięć kart: z góry', sp: { 'as, potem od S do waleta': [Z('nisko', 'A'), Z('nisko', 'W')], 'z góry: as, król': [Z('nisko', 'A'), Z('nisko', 'K')] } },
  { n: 'A K 10 4 3', s: '7 6 5 2', cel: 5, temat: 'dziewięć kart bez waleta', sp: { 'z góry: as, król': [Z('nisko', 'A'), Z('nisko', 'K')], 'as, potem od S do dziesiątki': [Z('nisko', 'A'), Z('nisko', 10)] } },
  { n: 'A D 10', s: '5 3 2', cel: 2, temat: 'podwójny impas', sp: { 'od S do dziesiątki, potem od S do damy': [Z('nisko', 10), Z('nisko', 'D')], 'od S do damy, potem as': [Z('nisko', 'D'), Z('nisko', 'A')] } },
  { n: 'A W 10', s: '5 3 2', cel: 2, temat: 'podwójny impas', sp: { 'od S do dziesiątki, potem od S do waleta': [Z('nisko', 10), Z('nisko', 'W')], 'as, potem od S do waleta': [Z('nisko', 'A'), Z('nisko', 'W')] } },
];
if (require.main === module) {
  KOMB.forEach((k, i) => { console.log((i + 1) + '. N ' + k.n + '  S ' + k.s + '  cel ' + k.cel + ' (' + k.temat + ')');
    for (const [nm, line] of Object.entries(k.sp)) console.log('   ' + (100 * odds(k.n, k.s, line, k.cel)).toFixed(1).padStart(5) + '%  ' + nm);
    const [a, b] = Object.values(k.sp); const [x, y] = odds(k.n, k.s, a, k.cel, b);
    console.log('   rozne wyniki w ' + (100 * (x + y)).toFixed(0) + '% rozkladow; wtedy wygrywa pierwszy w ' + (100 * x / (x + y)).toFixed(0) + '%'); });
}
module.exports = { odds, play, P, KOMB };
