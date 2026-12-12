// Automa brydza z talii znaczonej, wersja 2 (pod karte pomocy): obronca defA i rozgrywajaca declA z przelacznikami regul.
// Kazda regula ma flage, zeby zmierzyc, ile kosztuje jej usuniecie (node automa2.js obrona N | rozgr N; env A=..., WAR=...).
// Remisy rozstrzygane jawnie (starszy kolor), tak jak w tekscie gry.
const D = require('./dd4.js'), B = require('./brydz-nauka.js'); const { pc } = D;
const { legal, winnerOf, liveMask, len } = B;
const hi = m => 31 - Math.clz32(m);
// klasa karty: kropka (r >= dotT) / bez; w klasie losowo (kolejnosc w zakrytym rzedzie)
function pick(st, L, wantDot) { const A = L.filter(c => (c.r >= st.dotT) === wantDot); const pool = A.length ? A : L; return pool[Math.floor(st.rnd() * pool.length)]; }
const dotsIn = (st, p, s) => { let n = 0; for (let r = st.dotT; r < 13; r++) if (st.H[p][s] >> r & 1) n++; return n; };
// najwyzszy wg klucza, remis: starszy kolor
const best = (arr, key) => arr.slice().sort((a, b) => key(b) - key(a) || b - a)[0];
const ALL = 'partner,single,skip,lead2,honor,mem,nounder';
function flags(str) { const f = {}; for (const k of (str || ALL).split(',')) if (k) f[k] = true; return f; }
// czy lewa jest "nie do pobicia" (bez kropek: as, albo przy F.mem najwyzsza zywa; przebitka koloru bocznego)
function sure(st, trick, F) {
  const w = winnerOf(trick, st.trump), led = trick[0].s;
  if (w.s !== led) return true; // przebitka
  if (w.r === 12) return true;
  if (F.mem) { const lm = liveMask(st.H, led, trick); if ((lm >> (w.r + 1)) === 0) return true; }
  return false;
}
// dziadek (odkryty) gra po mnie w tej lewie i ma w kolorze wyjscia karte wyzsza od wygrywajacej
function dummyOver(st, p, trick) {
  const dm = st.dummy, pos = trick.length; const later = [1, 2, 3].map(i => (st.lead + i) & 3).slice(pos);
  if (!st.dummyUp || !later.includes(dm) || (dm & 1) === (p & 1)) return false;
  const w = winnerOf(trick, st.trump), led = trick[0].s; if (w.s !== led) return false;
  return (st.H[dm][led] >> (w.r + 1)) !== 0 || (!st.H[dm][led] && st.trump < 4 && st.H[dm][st.trump] && led !== st.trump);
}
function defA(F) {
  return (st, p) => {
    const { H, trump, trick } = st; const L = legal(H, p, trick); const pa = (p + 2) & 3, dm = st.dummy;
    const nonT = q => H[p][q] && (q !== trump || [0, 1, 2, 3].every(x => x === trump || !H[p][x]));
    if (!trick.length) {
      let s;
      if (F.partner) { const pl = st.ledBy[pa]; const last = pl[pl.length - 1]; if (last !== undefined && H[p][last]) s = last; }
      if (s === undefined && F.single && trump < 4 && st.tricksDone === 0 && H[p][trump]) { const sg = [3, 2, 1, 0].filter(q => q !== trump && len(H[p], q) === 1); if (sg.length) s = sg[0]; }
      if (s === undefined) {
        let cand = [0, 1, 2, 3].filter(nonT);
        if (F.skip && st.dummyUp) {
          const after = ((p + 1) & 3) === dm; // dziadek gra zaraz po mnie
          const bad = q => (after && (H[dm][q] >> 12 & 1)) || (trump < 4 && q !== trump && !H[dm][q] && H[dm][trump]);
          const ok = cand.filter(q => !bad(q)); if (ok.length) cand = ok;
        }
        s = best(cand, q => (len(H[p], q) + (F.comb ? len(H[pa], q) : 0)) * 100 + (F.nodots ? 0 : dotsIn(st, p, q)));
      }
      const g = L.filter(c => c.s === s);
      if (g.length === 1) return g[0];
      return pick(st, g, F.lead2 ? dotsIn(st, p, s) >= 2 : false);
    }
    const led = trick[0].s, w = winnerOf(trick, trump), pos = trick.length, pw = (w.p & 1) === (p & 1);
    const partnerSafe = pw && (F.psure ? (pos === 3 || sure(st, trick, F)) : !dummyOver(st, p, trick));
    if (H[p][led]) {
      if (partnerSafe) return pick(st, L, false);
      if (w.s !== led) return pick(st, L, false);
      if (pos === 1) return pick(st, L, !!(F.honor && trick[0].p === dm && trick[0].r >= 9));
      return pick(st, L, !sure(st, trick, F));
    }
    const disc = () => { const c = [0, 1, 2, 3].filter(q => H[p][q] && q !== trump); const s = c.length ? best(c, q => (F.dshort ? -1 : 1) * len(H[p], q)) : L[0].s; return pick(st, L.filter(x => x.s === s), false); };
    if (partnerSafe) return disc();
    if (trump < 4 && H[p][trump]) {
      if (F.nounder && w.s === trump && !pw) { const hiT = hi(H[p][trump]); if (hiT < w.r) return disc(); }
      return pick(st, L.filter(c => c.s === trump), false);
    }
    return disc();
  };
}
// rozgrywajaca: reka zakryta (klasy), dziadek odkryty (dokladnie)
function declA(F) {
  return (st, p) => {
    const { H, trump, trick } = st; const L = legal(H, p, trick); const pa = (p + 2) & 3, o = [(p + 1) & 3, (p + 3) & 3];
    const dummy = p === st.dummy;
    const lowOf = g => dummy ? g.slice().sort((a, b) => a.r - b.r)[0] : pick(st, g, false);
    const highOf = g => dummy ? g.slice().sort((a, b) => b.r - a.r)[0] : pick(st, g, true);
    const oppHas = s => H[o[0]][s] | H[o[1]][s];
    const top = s => { const m = H[0][s] | H[1][s] | H[2][s] | H[3][s]; if (!m) return -1; const r = hi(m); for (let q = 0; q < 4; q++) if (H[q][s] >> r & 1) return q; };
    if (!trick.length) {
      if (F.draw && trump < 4 && oppHas(trump) && H[p][trump] && len(H[p], trump) + len(H[pa], trump) > pc(H[o[0]][trump]) + pc(H[o[1]][trump])) { const g = L.filter(c => c.s === trump); return F.drawl2 && !dummy ? pick(st, g, dotsIn(st, p, trump) >= 2) : highOf(g); }
      if (F.cash) {
        const cash = [3, 2, 1, 0].filter(s => H[p][s] && top(s) === st.dummy && (trump === 4 || s === trump || !oppHas(trump) || (H[o[0]][s] && H[o[1]][s])));
        if (cash.length) { const g = L.filter(c => c.s === cash[0]); return dummy ? highOf(g) : F.cashl2 ? pick(st, g, dotsIn(st, p, cash[0]) >= 2) : lowOf(g); }
      }
      const cand = [0, 1, 2, 3].filter(s => H[p][s] && (s !== trump || [0, 1, 2, 3].every(x => x === trump || !H[p][x])));
      const s = best(cand, q => len(H[p], q) + len(H[pa], q));
      const g = L.filter(c => c.s === s); return dummy ? lowOf(g) : pick(st, g, F.lead2 ? dotsIn(st, p, s) >= 2 : false);
    }
    const led = trick[0].s, w = winnerOf(trick, trump), pos = trick.length, pw = (w.p & 1) === (p & 1);
    const lm = liveMask(H, led, trick);
    if (H[p][led]) {
      if (pw && (pos === 3 || sure(st, trick, { mem: true }))) return lowOf(L);
      if (w.s !== led) return lowOf(L);
      if (dummy && !(F.dsame && pos === 1)) { const b = L.filter(c => c.r > w.r).sort((a, b) => a.r - b.r); if (!b.length) return lowOf(L); if (pos === 1 && F.d2top) { const t = b.filter(c => (lm >> (c.r + 1)) === 0); return t.length ? t[0] : lowOf(L); } return b[0]; }
      if (sure(st, trick, F)) return lowOf(L);
      if (dummy) return lowOf(L);
      return pos === 1 ? lowOf(L) : highOf(L);
    }
    const disc = () => { const c = [0, 1, 2, 3].filter(q => H[p][q] && q !== trump); const s = c.length ? best(c, q => (F.dlong ? 1 : -1) * len(H[p], q)) : L[0].s; return lowOf(L.filter(x => x.s === s)); };
    if (pw && (!F.psure || pos === 3 || sure(st, trick, F))) return disc();
    if (trump < 4 && H[p][trump]) return lowOf(L.filter(c => c.s === trump));
    return disc();
  };
}
// reguly z karty pomocy (gry/wybrane/solo-brydz-z-automa.txt)
const DEF_FLAGS = 'partner,comb,lead2,mem,psure', DECL_FLAGS = 'draw,cash,lead2,drawl2,cashl2,dlong,mem,psure,dsame';
module.exports = { defA, declA, flags, DEF_FLAGS, DECL_FLAGS };

if (require.main === module) {
  const mode = process.argv[2], N = +process.argv[3] || 200, seed = +process.argv[4] || 11, dotT = 7;
  const { hcp, rot, strain, playDeal } = B;
  const R = D.rng(seed); const deals = [];
  for (let i = 0; i < N; i++) { let H = D.deal(R); if (hcp(H[0]) + hcp(H[2]) < 20) H = rot(H, 1); if (hcp(H[0]) + hcp(H[2]) === 20) continue; deals.push(H); }
  const vars = (process.env.WAR || '').split(';').filter(Boolean);
  if (mode === 'obrona') {
    // rozgrywajacy S mocny (4 lewy heurystyka, potem w otwarte karty); obroncy E, W wg wariantu; mniej lew = lepsza obrona
    const names = ['klub', 'nowa', ...vars];
    const sum = {}; names.forEach(n => sum[n] = []);
    deals.forEach((H, i) => { const tr = strain(H[2], H[0]); for (const nm of names) { const dn = nm === 'klub' || nm === 'nowa' ? nm : defA(flags(nm === 'ALL' ? ALL : nm)); sum[nm].push(playDeal(H, tr, dn, { rnd: D.rng(seed * 1000 + i), dotT, ddFrom: +(process.env.DDFROM || 4) })); } });
    for (const nm of names) { const d = sum[nm].map((v, i) => v - sum.klub[i]); const m = d.reduce((a, b) => a + b, 0) / d.length; const sd = Math.sqrt(d.reduce((a, b) => a + (b - m) ** 2, 0) / d.length); console.log(nm.padEnd(46), 'lewy rozgr. ponad klub', m.toFixed(3), '+-', (sd / Math.sqrt(d.length)).toFixed(3)); }
  }
  if (mode === 'rozgr') {
    // rozgrywajacy E (automa) z dziadkiem W; obroncy: klub; wiecej lew = lepsza automa
    const names = [...(process.env.DD ? ['dd'] : []), 'heur', 'auto', ...vars]; const sum = {}; names.forEach(n => sum[n] = []);
    deals.forEach((H, i) => { const tr = strain(H[2], H[0]); for (const nm of names) { const dc = nm === 'heur' || nm === 'auto' || nm === 'dd' ? nm : declA(flags(nm === 'V2' ? DECL_FLAGS : nm)); sum[nm].push(playDeal(H, tr, 'klub', { rnd: D.rng(seed * 1000 + i), dotT, ddFrom: nm === 'dd' ? 4 : 99, decl: nm === 'dd' ? undefined : dc })); } });
    for (const nm of names) { const d = sum[nm].map((v, i) => v - sum.auto[i]); const m = d.reduce((a, b) => a + b, 0) / d.length; const sd = Math.sqrt(d.reduce((a, b) => a + (b - m) ** 2, 0) / d.length); console.log(nm.padEnd(40), 'lewy', (sum[nm].reduce((a, b) => a + b, 0) / d.length).toFixed(3), ' wzgl. auto', m.toFixed(3), '+-', (sd / Math.sqrt(d.length)).toFixed(3)); }
  }
}
