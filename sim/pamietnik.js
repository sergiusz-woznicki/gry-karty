// Pamietniki Tatusia (Muminki): Peasant's Revolt koop. node pamietnik.js N nP [opcje]
// opowiesc = ciag kart rozniacych sie najwyzej o 1, zaczyna karta przygody; gracze na zmiane dokladaja z zakrytych rak (albo pas).
// zagrywajac range r, dobierasz tyle, ile kart rangi r lezy w pamietniku (max 2). cel: twoich kart >= n/2+1 (n przygody); postac w przygodzie: +2 i dolacza po sukcesie.
// sukces: pierwsza i ostatnia twoja karta do pamietnika albo na bal; reszta na odrzucone. porazka przy postaci: smutek. koniec talii: bal (ciag z kart balu).
// opcje: H reka, mem karty pamietnika na start, own talia startowa, sm smutki do przegranej, pw moce, bal min. dlugosc balu
const E = require('./engine.js');
const a = process.argv, N = +a[2] || 1000, nP = +a[3] || 2, O = { H: nP === 1 ? 6 : 4, mem: 6, own: 10, sm: 3, pw: 1, bal: 8, pol: 'smart', ...(a[4] ? JSON.parse(a[4]) : {}) };
E.setSeed(+O.seed || 3);
const tgt = n => O.div ? Math.ceil(n / O.div) + (O.plus || 0) : (n >> 1) + 1;
const near = (x, last, ls) => Math.abs(x.r - last) <= 1 || (O.suit && x.s === ls);
function game() {
  const all = []; for (let s = 0; s < 4; s++) for (let r = 2; r <= 14; r++) all.push({ s, r }); E.shuffle(all);
  const nums = all.filter(c => c.r <= 10), figs = all.filter(c => c.r > 10);
  const mem = Array(11).fill(0); for (const c of nums.splice(0, O.mem)) mem[c.r]++;
  let deck = E.shuffle(nums.splice(0, O.own)), disc = [];
  const ch = E.shuffle(nums.concat(figs.filter(c => c.s === 0 || (O.nf || 1) > 1 && c.s < O.nf)));
  const hands = [...Array(nP)].map(() => []); const draw = (h, k) => { for (let i = 0; i < k; i++) { if (!deck.length) { if (!disc.length) return; deck = E.shuffle(disc); disc = []; } h.push(deck.pop()); } };
  hands.forEach(h => draw(h, O.H));
  const friends = new Set(); let sad = 0, bal = [], start = 0, used = {}, usedQ = 0; const J = Object.fromEntries((O.jk || '').split('').map(k => [k, 1]));
  while (ch.length) {
    let c = ch.pop(), fig = null;
    if (c.r > 10) { fig = c; const i = ch.findIndex(x => x.r <= 10); if (i < 0) break; c = ch.splice(i, 1)[0]; }
    let T = tgt(c.r) + (fig ? (O.fb === undefined ? 2 : O.fb) : 0);
    if (O.pw && friends.has(12) && fig && T >= 3 && ch.some(x => x.r <= 10) && !usedQ) { ch.unshift(fig); ch.unshift(c); usedQ = 1; continue; } // Migotka: trudna przygoda pod spod
    usedQ = 0; let anyK = O.pw && friends.has(13) ? 1 : 0;
    // Migotka (Q): podglad nastepnej przygody, raz na przygode mozna ja odlozyc pod spod
    const chain = [c.r]; let ls = c.s; const mine = []; let passes = 0, p = start, jump = friends.has(11) ? 1 : 0;
    // Mala Mi (A): raz na przygode aktywny gracz wymienia reke
    if (O.pw && friends.has(14)) { const h = hands[p]; const bad = h.filter(x => Math.abs(x.r - c.r) > 3); if (bad.length >= 2) { for (const x of bad) { h.splice(h.indexOf(x), 1); disc.push(x); } draw(h, bad.length); } }
    for (let k = 0; k < 200 && passes < Math.max(nP, 1); k++) { const h = hands[p], last = chain[chain.length - 1];
      let opts = h.filter(x => near(x, last, ls)); let jumped = false;
      if (!opts.length && O.pw && jump) { opts = h.filter(x => Math.abs(x.r - last) === 2); jumped = opts.length > 0; }
      let anyU = false; if (!opts.length && anyK && h.length && mine.length < T) { opts = h.slice(); anyU = true; }
      if (!opts.length && J.r && mine.length < T && fig) { const i = disc.findIndex(x => near(x, last, ls)); if (i >= 0) { h.push(disc.splice(i, 1)[0]); J.r = 0; opts = h.filter(x => near(x, last, ls)); } }
      if (!opts.length || mine.length >= T && O.pol === 'smart') { passes++; p = (p + 1) % nP; continue; }
      // wybierz: najpierw karte, ktora daje dobieranie, potem taka, ktora zostawia najwiecej dalszych ruchow
      let b = opts[0], bv = -1e9; for (const x of opts) { const rest = hands.flat().filter(y => y !== x); const v = (O.pol === 'smart' ? Math.min(2, mem[x.r]) * 3 + rest.filter(y => near(y, x.r, x.s)).length : 0) + E.rnd(); if (v > bv) { bv = v; b = x; } }
      if (jumped) jump = 0; if (anyU) anyK = 0;
      h.splice(h.indexOf(b), 1); chain.push(b.r); ls = b.s; mine.push(b); draw(h, Math.min(2, mem[b.r]));
      
      passes = 0; p = (p + 1) % nP; }
    used = {};
    ST[(fig ? 'f' : 'n') + (mine.length >= T ? 1 : 0)]++; ST.len += mine.length; ST.cnt++;
    if (mine.length < T && fig && J.w && mine.length >= T - 2) { J.w = 0; T = mine.length; }
    if (mine.length >= T) { // sukces
      const ends = mine.length > 1 ? [mine[0], mine[mine.length - 1]] : [mine[0]];
      for (const x of mine) if (!ends.includes(x)) disc.push(x);
      for (const x of ends) { const balNeed = ch.length < (O.bt || 20); if (balNeed && bal.length < O.bal) bal.push(x); else mem[x.r]++; }
      if (fig) friends.add(fig.r); disc.push(c);
    } else { for (const x of mine) disc.push(x); if (fig) { sad++; if (sad >= O.sm) return [0, 'smutek']; } }
    // kazdy dobiera do H
    hands.forEach(h => { if (O.rf !== undefined) draw(h, Math.min(O.rf, Math.max(0, (O.cap || 9) - h.length))); else if (h.length < O.H) draw(h, O.H - h.length); });
    start = (start + 1) % nP;
  }
  // bal: karty balu musza dac ciag (|roznica| <= 1) dlugosci >= O.bal; uklada sie w dowolnej kolejnosci
  if (bal.length < O.bal) return [0, 'bal'];
  return [1, friends.size];
}
const ST = { f0: 0, f1: 0, n0: 0, n1: 0, len: 0, cnt: 0 };
let w = 0, why = {}, fr = 0; for (let i = 0; i < N; i++) { const r = game(); if (r[0]) { w++; fr += r[1]; } else why[r[1]] = (why[r[1]] || 0) + 1; }
console.log('pamietnik', nP, 'os', JSON.stringify(O), 'wygrane', (100 * w / N).toFixed(0) + '%', 'porazki', JSON.stringify(why), 'przyjaciol (wygr.)', (fr / Math.max(1, w)).toFixed(1), JSON.stringify(ST), 'sr dl', (ST.len / ST.cnt).toFixed(1));
