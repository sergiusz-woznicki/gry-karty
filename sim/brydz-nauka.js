// Brydz solo do nauki: jak dobrze bronia automy na talii znaczonej (porownanie na tych samych rozdaniach).
// node brydz-nauka.js obrona N [seed]   rozgrywajacy S (z dziadkiem N) zawsze ten sam: 4 lewy heurystyka, potem w otwarte karty (dd4.js);
//                                       obroncy E i W wg roznych regul; wynik: srednie lewy rozgrywajacego (mniej = lepsza obrona)
// node brydz-nauka.js kontrakt N         czy kontrakt wybrany z koszulek partnera (rozklad + kropki) zgadza sie z wybranym przy odkrytym partnerze
const D = require('./dd4.js'); const { pc } = D;
const HCP = r => r >= 9 ? r - 8 : 0; // J=9 ->1, Q 2, K 3, A 4
const cards = h => { const o = []; for (let s = 0; s < 4; s++) for (let r = 12; r >= 0; r--) if (h[s] >> r & 1) o.push({ s, r }); return o; };
const hcp = h => cards(h).reduce((a, c) => a + HCP(c.r), 0);
const len = (h, s) => pc(h[s]);
const rot = (H, k) => [0, 1, 2, 3].map(p => H[(p + k) & 3]);

// wybor miana: osemka w starszym -> starszy; brak: BA (gdy kazdy kolor zatrzymany albo brak osemki w mlodszym), inaczej mlodszy
function strain(hs, hn) {
  const fit = [0, 1, 2, 3].map(s => len(hs, s) + len(hn, s));
  const best = s => fit[s] * 10 + s;
  const maj = [3, 2].filter(s => fit[s] >= 8).sort((a, b) => best(b) - best(a));
  if (maj.length) return maj[0];
  const stop = s => [hs, hn].some(h => (h[s] >> 12 & 1) || ((h[s] >> 11 & 1) && pc(h[s]) >= 2) || ((h[s] >> 10 & 1) && pc(h[s]) >= 3));
  if ([0, 1, 2, 3].every(stop)) return 4;
  const mi = [1, 0].filter(s => fit[s] >= 8).sort((a, b) => best(b) - best(a));
  return mi.length ? mi[0] : 4;
}

// --------- gracze ---------
// st: H (rece), trump, trick [{p,s,r}], played (maska per kolor), lead seat, dummyUp, info
function winnerOf(trick, trump) { let w = trick[0]; for (const x of trick) if (x !== w && (x.s === w.s ? x.r > w.r : x.s === trump)) w = x; return w; }
function legal(H, p, trick) { const all = cards(H[p]); if (!trick.length) return all; const f = all.filter(c => c.s === trick[0].s); return f.length ? f : all; }
function liveMask(H, s, trick) { let m = H[0][s] | H[1][s] | H[2][s] | H[3][s]; for (const x of trick) if (x.s === s) m |= 1 << x.r; return m; }
const hi = m => 31 - Math.clz32(m);

// rozgrywajacy heurystyczny (widzi wszystko), dla pierwszych lew
function declHeur(st, p) {
  const { H, trump, trick } = st; const L = legal(H, p, trick); const pa = (p + 2) & 3, o = [(p + 1) & 3, (p + 3) & 3];
  const oppHas = s => H[o[0]][s] | H[o[1]][s];
  const top = s => { const m = H[0][s] | H[1][s] | H[2][s] | H[3][s]; if (!m) return -1; const r = hi(m); for (let q = 0; q < 4; q++) if (H[q][s] >> r & 1) return q; };
  if (!trick.length) {
    if (trump < 4 && oppHas(trump) && top(trump) === p) return L.filter(c => c.s === trump)[0];
    if (trump < 4 && oppHas(trump) && top(trump) === pa && H[p][trump]) { const t = L.filter(c => c.s === trump); return t[t.length - 1]; }
    for (const c of L) if (top(c.s) === p && c.r === hi(H[p][c.s]) && (trump === 4 || c.s === trump || !oppHas(trump) || (H[o[0]][c.s] && H[o[1]][c.s]))) return c;
    for (const c of L.slice().reverse()) if (top(c.s) === pa && (trump === 4 || c.s === trump || !oppHas(trump) || (H[o[0]][c.s] && H[o[1]][c.s]))) return c;
    const ls = [0, 1, 2, 3].filter(s => H[p][s] && s !== trump).sort((a, b) => len(H[p], b) - len(H[p], a))[0];
    const g = L.filter(c => c.s === (ls === undefined ? L[0].s : ls)); return g[g.length - 1];
  }
  const w = winnerOf(trick, trump); const pos = trick.length; const beats = c => c.s === w.s ? c.r > w.r : c.s === trump;
  const low = arr => arr.slice().sort((a, b) => (a.s === trump) - (b.s === trump) || a.r - b.r)[0];
  const after = [0, 1, 2, 3].map(i => (st.lead + i) & 3).slice(pos + 1);
  const safe = c => after.filter(q => (q & 1) !== (p & 1)).every(q => { const hq = H[q][c.s]; if (hq) return c.s === trick[0].s ? hi(hq) < c.r : !(H[q][trick[0].s]) ? true : true; return !(c.s !== trump && trump < 4 && !H[q][trick[0].s] && H[q][trump]); });
  if ((w.p & 1) === (p & 1)) { const wc = { s: w.s, r: w.r }; if (safe(wc)) return low(L); }
  const wins = L.filter(beats).sort((a, b) => a.r - b.r);
  const sure = wins.filter(safe); if (sure.length) return sure[0];
  return low(L);
}

// automa rozgrywajaca: reka S zakryta (kolor + kropka), dziadek N odkryty (dokladne karty)
function declAuto(st, p) {
  const { H, trump, trick } = st; const L = legal(H, p, trick); const pa = (p + 2) & 3, o = [(p + 1) & 3, (p + 3) & 3];
  const dummy = p === st.dummy, isDot = c => c.r >= st.dotT;
  const lowOf = g => dummy ? g.slice().sort((a, b) => a.r - b.r)[0] : pickClass(st, p, g, false);
  const highOf = g => dummy ? g.slice().sort((a, b) => b.r - a.r)[0] : pickClass(st, p, g, true);
  const oppHas = s => H[o[0]][s] | H[o[1]][s];
  const top = s => { const m = H[0][s] | H[1][s] | H[2][s] | H[3][s]; if (!m) return -1; const r = hi(m); for (let q = 0; q < 4; q++) if (H[q][s] >> r & 1) return q; };
  if (!trick.length) {
    if (trump < 4 && oppHas(trump) && H[p][trump] && len(H[p], trump) + len(H[pa], trump) > pc(H[o[0]][trump]) + pc(H[o[1]][trump])) {
      const g = L.filter(c => c.s === trump); return highOf(g);
    }
    const dm = st.dummy, hd = st.dummy === p ? pa : p; // reka zakryta
    const cash = [0, 1, 2, 3].filter(s => H[p][s] && top(s) === dm && (trump === 4 || s === trump || !oppHas(trump) || (H[o[0]][s] && H[o[1]][s])));
    if (cash.length) { const g = L.filter(c => c.s === cash[0]); return dummy ? highOf(g) : lowOf(g); }
    const cand = [0, 1, 2, 3].filter(s => H[p][s] && (s !== trump || [0, 1, 2, 3].every(x => x === trump || !H[p][x])));
    const s = cand.sort((a, b) => (len(H[p], b) + len(H[pa], b)) - (len(H[p], a) + len(H[pa], a)))[0];
    const g = L.filter(c => c.s === s); return dummy ? lowOf(g) : (g.filter(isDot).length >= 2 ? highOf(g) : lowOf(g));
  }
  const led = trick[0].s, w = winnerOf(trick, trump), pos = trick.length, partnerWins = (w.p & 1) === (p & 1);
  const lm = liveMask(H, led, trick);
  if (H[p][led]) {
    if (partnerWins && (pos === 3 || (w.s === led && (lm >> (w.r + 1)) === 0) || w.s === trump && led !== trump)) return lowOf(L);
    if (w.s !== led) return lowOf(L);
    if (dummy) { const b = L.filter(c => c.r > w.r).sort((a, b) => a.r - b.r); if (!b.length) return lowOf(L); if (pos === 3) return b[0]; const topb = b.filter(c => (lm >> (c.r + 1)) === 0); if (pos === 1) return topb.length ? topb[0] : lowOf(L); return b[0]; }
    if (w.r === 12 || (lm >> (w.r + 1)) === 0) return lowOf(L);
    return pos === 1 ? lowOf(L) : highOf(L);
  }
  if (partnerWins) { const cand = [0, 1, 2, 3].filter(q => H[p][q] && q !== trump); const s = cand.length ? cand.sort((a, b) => len(H[p], a) - len(H[p], b))[0] : L[0].s; return lowOf(L.filter(c => c.s === s)); }
  if (trump < 4 && H[p][trump]) return lowOf(L.filter(c => c.s === trump));
  const cand = [0, 1, 2, 3].filter(q => H[p][q] && q !== trump); const s = cand.length ? cand.sort((a, b) => len(H[p], a) - len(H[p], b))[0] : L[0].s;
  return lowOf(L.filter(c => c.s === s));
}
function declDD(st, p) {
  const { H, trick } = st; const mv = st.solver.moveValues(H, st.lead, trick);
  let b = mv[0]; for (const x of mv) if (x.v > b.v) b = x; return b.m;
}
// obroncy: klasy kart z koszulki
function pickClass(st, p, L, wantDot) {
  const dot = st.dotT; const A = L.filter(c => (c.r >= dot) === wantDot); const pool = A.length ? A : L;
  return pool[Math.floor(st.rnd() * pool.length)];
}
const DEF = {
  los: (st, p) => { const L = legal(st.H, p, st.trick); return L[Math.floor(st.rnd() * L.length)]; },
  // CUSTOM podstawowa: tylko kolor na koszulce
  custom: (st, p) => defCustom(st, p, false),
  // CUSTOM zaawansowana: kropki od 9, pierwszy obronca w lewie nisko, drugi wysoko
  kropki: (st, p) => defCustom(st, p, true),
  nowa: (st, p) => defNew(st, p, false),
  klub: (st, p) => defNew(st, p, true),
};
function combLong(st, p, has) { const pa = (p + 2) & 3; return [0, 1, 2, 3].filter(has).sort((a, b) => (len(st.H[p], b) + len(st.H[pa], b)) - (len(st.H[p], a) + len(st.H[pa], a)) || b - a)[0]; }
function defCustom(st, p, dots) {
  const { H, trump, trick } = st; const L = legal(H, p, trick); const pa = (p + 2) & 3;
  if (!trick.length) { const s = combLong(st, p, s => H[p][s]); const g = L.filter(c => c.s === s); return dots ? pickClass(st, p, g, false) : g[Math.floor(st.rnd() * g.length)]; }
  const led = trick[0].s; const w = winnerOf(trick, trump);
  if (H[p][led]) {
    const g = L; if (!dots) return g[Math.floor(st.rnd() * g.length)];
    const firstDef = !trick.some(x => (x.p & 1) === (p & 1) || false) ? true : false; // przed nim w lewie nie gral obronca
    const defBefore = trick.some(x => (x.p & 1) === (p & 1));
    const hopeless = (w.s !== led) || liveMask(H, led, trick) >> w.r === 1 && false || w.r === 12;
    if (hopeless) return pickClass(st, p, g, false);
    return pickClass(st, p, g, defBefore);
  }
  const partnerWins = (w.p & 1) === (p & 1) && trick.length >= 2;
  if (trump < 4 && H[p][trump] && !partnerWins) { const t = L.filter(c => c.s === trump); return dots ? pickClass(st, p, t, false) : t[Math.floor(st.rnd() * t.length)]; }
  const s = combLong(st, p, s => H[p][s] && (s !== trump || [0, 1, 2, 3].every(q => q === trump || !H[p][q])));
  const g = L.filter(c => c.s === s); return dots ? pickClass(st, p, g, false) : g[Math.floor(st.rnd() * g.length)];
}
// nowa automa (koszulki: kolor + kropka od dotT; widzi dziadka) albo "klub" (zna swoje karty, te same zasady na prawdziwych rangach)
function defNew(st, p, full) {
  const { H, trump, trick } = st; const L = legal(H, p, trick); const pa = (p + 2) & 3, dm = st.dummy; const dot = st.dotT;
  const isDot = c => c.r >= dot;
  // wybor z grupy: full -> konkretna karta; inaczej losowa z klasy
  const lowOf = g => full ? g.slice().sort((a, b) => a.r - b.r)[0] : pickClass(st, p, g, false);
  const highOf = g => full ? g.slice().sort((a, b) => b.r - a.r)[0] : pickClass(st, p, g, true);
  const dummyAfter = ((st.lead + trick.length + 1) & 3) === dm || ((st.lead + trick.length + 2) & 3) === dm && trick.length < 2;
  const dUp = st.dummyUp;
  if (!trick.length) {
    // 1) kolor partnera (ten, ktorym partner wyszedl), jesli go mam
    const ps = st.ledBy[pa].find(s => H[p][s] && s !== trump);
    let s;
    if (ps !== undefined) s = ps;
    else if (trump < 4 && H[p][trump] && st.tricksDone === 0) {
      const single = [0, 1, 2, 3].filter(q => q !== trump && len(H[p], q) === 1);
      s = single.length ? single[0] : undefined;
    }
    if (s === undefined) {
      // najdluzszy wlasny (bez atu), przy odkrytym dziadku: omin kolory, w ktorych dziadek po mnie ma asa
      const cand = [0, 1, 2, 3].filter(q => H[p][q] && (q !== trump || [0, 1, 2, 3].every(x => x === trump || !H[p][x])));
      const sc = q => len(H[p], q) * 2 + (full ? [12, 11, 10].filter(r => H[p][q] >> r & 1).length : L.filter(c => c.s === q && isDot(c)).length)
        - (dUp && dummyAfter && (H[dm][q] >> 12 & 1) ? 5 : 0) - (dUp && trump < 4 && !H[dm][q] && H[dm][trump] && q !== trump ? 6 : 0);
      s = cand.sort((a, b) => sc(b) - sc(a))[0];
    }
    const g = L.filter(c => c.s === s);
    if (g.length === 1) return g[0];
    // z sekwencji honorow (2+ kropki) wysoko, inaczej nisko
    const nd = full ? null : g.filter(isDot).length;
    if (full) { const sr = g.map(c => c.r).sort((a, b) => b - a); if (sr[0] >= 10 && sr[1] === sr[0] - 1) return g.find(c => c.r === sr[0]); return trump === 4 && g.length >= 4 ? g.slice().sort((a, b) => b.r - a.r)[3] : lowOf(g); }
    return nd >= 2 ? highOf(g) : lowOf(g);
  }
  const led = trick[0].s; const w = winnerOf(trick, trump); const pos = trick.length; const partnerWins = (w.p & 1) === (p & 1);
  const lm = liveMask(H, led, trick);
  // czy karta w zwyciezcy jest juz pewna wobec kart, ktore graja po mnie (widzialny dziadek)
  const laterSeats = [1, 2, 3].map(i => (st.lead + i) & 3).slice(pos);
  const visibleOver = (c) => laterSeats.some(q => q === dm && dUp && (q & 1) !== (p & 1) && (c.s === led ? (H[q][led] >> (c.r + 1)) !== 0 : false));
  if (H[p][led]) {
    if (partnerWins && (pos === 3 || !visibleOver(w))) return lowOf(L);
    if (w.s !== led) return lowOf(L);
    if (pos === 1) {
      // druga reka nisko; honor na honor (wyjscie figura z dziadka)
      if (trick[0].p === dm && trick[0].r >= 9 && L.some(c => full ? c.r > trick[0].r : isDot(c))) return full ? L.filter(c => c.r > trick[0].r).sort((a, b) => a.r - b.r)[0] : highOf(L);
      return lowOf(L);
    }
    // trzecia/czwarta: wysoko, jesli moze pobic
    if (full) { const b = L.filter(c => c.r > w.r).sort((a, b) => a.r - b.r); if (!b.length) return lowOf(L); if (pos === 2) { const dmr = dUp && laterSeats.includes(dm) ? H[dm][led] : 0; const b2 = b.filter(c => (dmr >> (c.r + 1)) === 0); return b2.length ? b2[0] : b[0]; } return b[0]; }
    if (w.r === 12 || (lm >> (w.r + 1)) === 0) return lowOf(L);
    return highOf(L);
  }
  if (partnerWins && (pos === 3 || !visibleOver(w))) {
    const cq = [0, 1, 2, 3].filter(q => H[p][q] && q !== trump); const s = cq.length ? cq.sort((x, y) => len(H[p], y) - len(H[p], x))[0] : L[0].s; return lowOf(L.filter(c => c.s === s).length ? L.filter(c => c.s === s) : L);
  }
  if (trump < 4 && H[p][trump]) { const t = L.filter(c => c.s === trump); return full ? (pos === 3 || !laterSeats.some(q => (q & 1) !== (p & 1) && !H[q][led] && H[q][trump]) ? t.sort((a, b) => a.r - b.r)[0] : t.sort((a, b) => b.r - a.r)[0]) : lowOf(t); }
  const cand = [0, 1, 2, 3].filter(q => H[p][q] && q !== trump); const s = cand.length ? cand.sort((a, b) => len(H[p], b) - len(H[p], a))[0] : L[0].s;
  return lowOf(L.filter(c => c.s === s));
}

function playDeal(H0, trump, defName, opt) {
  const H = H0.map(h => h.slice());
  const st = { H, trump, trick: [], lead: 3, dummy: 0, dummyUp: false, rnd: opt.rnd, dotT: opt.dotT, ledBy: [[], [], [], []], tricksDone: 0, solver: null };
  let ns = 0;
  for (let t = 0; t < 13; t++) {
    if (t === opt.ddFrom) st.solver = D.Solver(trump);
    st.trick = [];
    for (let i = 0; i < 4; i++) {
      const p = (st.lead + i) & 3; let c;
      if (p & 1) { const dn = typeof defName === 'string' || typeof defName === 'function' ? defName : defName[p]; c = typeof dn === 'function' ? dn(st, p) : DEF[dn](st, p); }
      else c = typeof opt.decl === 'function' ? opt.decl(st, p) : opt.decl === 'auto' ? declAuto(st, p) : opt.decl === 'heur' ? declHeur(st, p) : st.solver ? declDD(st, p) : declHeur(st, p);
      if (!c || !(H[p][c.s] >> c.r & 1)) throw new Error('zla karta ' + JSON.stringify(c) + ' ' + defName + ' p' + p);
      if (i === 0) st.ledBy[p].push(c.s);
      H[p][c.s] &= ~(1 << c.r); st.trick.push({ p, s: c.s, r: c.r }); st.dummyUp = true;
    }
    const w = winnerOf(st.trick, trump); if (!(w.p & 1)) ns++; st.lead = w.p; st.tricksDone++;
  }
  return ns;
}

const mode = require.main === module ? process.argv[2] : '', N = +process.argv[3] || 50, seed = +process.argv[4] || 11;
if (mode === 'obrona') {
  const R = D.rng(seed); const names = (process.env.DEFS || 'los,custom,kropki,nowa,klub').split(','); const dotT = +(process.env.DOT || 7);
  const ddFrom = +(process.env.DDFROM || 4);
  const sum = {}, sq = {}; names.forEach(n => { sum[n] = 0; sq[n] = 0; }); const diff = {};
  let n = 0;
  for (let i = 0; i < N; i++) {
    let H = D.deal(R); if (hcp(H[0]) + hcp(H[2]) < 20) H = rot(H, 1); if (hcp(H[0]) + hcp(H[2]) === 20) continue;
    const tr = strain(H[2], H[0]); n++;
    const res = {};
    for (const nm of names) { const v = playDeal(H, tr, nm, { rnd: D.rng(seed * 1000 + i), dotT, ddFrom }); res[nm] = v; sum[nm] += v; }
    for (const nm of names) { diff[nm] = (diff[nm] || 0) + (res[nm] - res.klub); sq[nm] += (res[nm] - res.klub) ** 2; }
    if (process.env.V) console.log(i, 'atu', tr, JSON.stringify(res));
  }
  console.log('rozdan', n, 'kropka od', dotT === 7 ? 9 : dotT === 9 ? 'J' : dotT, '| DD od lewy', ddFrom + 1);
  for (const nm of names) console.log(nm.padEnd(8), 'lewy rozgr.', (sum[nm] / n).toFixed(2), ' roznica do klub', (diff[nm] / n).toFixed(2), ' +-', Math.sqrt(sq[nm] / n - (diff[nm] / n) ** 2).toFixed(2));
}
if (mode === 'rozgr') {
  const R = D.rng(seed); const dotT = +(process.env.DOT || 7); const names = ['dd', 'heur', 'auto']; const sum = { dd: 0, heur: 0, auto: 0 }; let n = 0;
  for (let i = 0; i < N; i++) {
    let H = D.deal(R); if (hcp(H[0]) + hcp(H[2]) < 20) H = rot(H, 1); if (hcp(H[0]) + hcp(H[2]) === 20) continue;
    const tr = strain(H[2], H[0]); n++;
    for (const nm of names) sum[nm] += playDeal(H, tr, 'klub', { rnd: D.rng(seed * 1000 + i), dotT, ddFrom: nm === 'dd' ? +(process.env.DDFROM || 4) : 99, decl: nm });
  }
  console.log('rozdan', n, 'obroncy: klub; kropka od', dotT); for (const nm of names) console.log(nm.padEnd(6), (sum[nm] / n).toFixed(2));
}
module.exports = { strain, hcp, cards, len, rot, playDeal, DEF, legal, winnerOf, liveMask, pickClass, declHeur, declDD };
