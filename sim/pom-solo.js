// pomysly solo "talia za przeciwnika": node pom-solo.js gongor N 52|32 X|h ; gorus N X|h
const F = require('./pomfw.js'); const { E, S, R, shuffle, pct, ci, avg } = F;
const beatsT = (a, b, t) => S(a) === S(b) ? R(a) > R(b) : S(a) === t;
// ===== Gongor: asy osobno (stos atu), po 7 kart ty i zakryta reka (wychodzi zawsze wierzchem); zapowiedz 0-7 raz na gre; twiddle =====
function gPlay(me, opp, aces, ai, bid, pol) { // zwraca liczbe lew; pol(state) -> {c, tw}
  let t = ai < aces.length ? S(aces[ai]) : 4, tr = 0; me = me.slice();
  for (let k = 0; k < opp.length; k++) { const led = opp[k]; const f = me.filter(c => S(c) === S(led)); const L = f.length ? f : me;
    const { c, tw } = pol(me, L, led, t, ai, tr, bid, opp.slice(k + 1), aces);
    me.splice(me.indexOf(c), 1); if (tw) { ai++; t = ai < aces.length ? S(aces[ai]) : 4; }
    if (beatsT(c, led, t)) tr++; }
  return { tr, ai };
}
const gHeur = (me, L, led, t, ai, tr, bid) => { const want = tr < bid; const W = L.filter(c => beatsT(c, led, t)), Lo = L.filter(c => !beatsT(c, led, t)); const v = c => R(c) + (S(c) === t ? 20 : 0);
  const lo = A => A.reduce((a, b) => v(b) < v(a) ? b : a), hi = A => A.reduce((a, b) => v(b) > v(a) ? b : a);
  if (want) return { c: W.length ? lo(W) : lo(L), tw: false }; return { c: Lo.length ? hi(Lo) : lo(L), tw: false }; };
function gStrong(unkF, M) { return (me, L, led, t, ai, tr, bid, restOpp, aces) => {
  const opts = []; for (const c of L) { opts.push({ c, tw: false }); if (ai < aces.length) opts.push({ c, tw: true }); }
  if (opts.length === 1) return opts[0];
  const sc = opts.map(() => 0); const unk = unkF(me, restOpp.length);
  for (let m = 0; m < M; m++) { const u = shuffle(unk.slice()); const opp2 = u.slice(0, restOpp.length);
    // nieodkryte asy: losowa kolejnosc pozostalych
    const hidA = aces.slice(ai + 1); shuffle(hidA); const ac2 = aces.slice(0, ai + 1).concat(hidA);
    opts.forEach((o, j) => { const me2 = me.filter(x => x !== o.c); let ai2 = ai + (o.tw ? 1 : 0); const t2 = ai2 < ac2.length ? S(ac2[ai2]) : 4; const tr2 = tr + (beatsT(o.c, led, t2) ? 1 : 0);
      const r = gPlay2(me2, opp2, ac2, ai2, bid, tr2); sc[j] += r === bid ? 1 : 0; }); }
  return opts[sc.indexOf(Math.max(...sc))]; }; }
function gPlay2(me, opp, aces, ai, bid, tr0) { let t = ai < aces.length ? S(aces[ai]) : 4, tr = tr0; me = me.slice();
  for (let k = 0; k < opp.length; k++) { const led = opp[k]; const f = me.filter(c => S(c) === S(led)); const L = f.length ? f : me; const { c } = gHeur(me, L, led, t, ai, tr, bid); me.splice(me.indexOf(c), 1); if (beatsT(c, led, t)) tr++; } return tr; }
function gEst(h, t) { let e = 0; for (const c of h) e += S(c) === t ? (R(c) >= 11 ? .9 : .6) : R(c) === 13 ? .75 : R(c) === 12 ? .4 : 0; return Math.round(e); }
function gongor(N, deck, typ) {
  let wins = 0, hits = 0, nd = 0; const M = 30; const hd = {};
  for (let g = 0; g < N; g++) {
    const used = new Set(); let ok = true; let gh = 0, fails = 0;
    for (let pair = 0; pair < 4 && ok; pair++) {
      const all = shuffle(E.deck(deck === 32 ? 7 : 2)); const aces = shuffle(all.filter(c => R(c) === 14)); const rest = all.filter(c => R(c) !== 14);
      let ai = 0, q = 0;
      for (let half = 0; half < 2 && ok; half++) {
        const me = rest.slice(q, q + 7), opp = rest.slice(q + 7, q + 14); q += 14; const seenBefore = rest.slice(0, q - 14);
        const t = ai < 4 ? S(aces[ai]) : 4; const free = [0, 1, 2, 3, 4, 5, 6, 7].filter(b => !used.has(b));
        const unkF = (mine) => rest.filter(c => !seenBefore.includes(c) && !me.includes(c) && !opp.slice(0, 0).includes(c)).filter(c => !mine.includes(c) && !gone.has(c));
        const gone = new Set();
        let bid;
        if (typ === 'X') { // wybor zapowiedzi: P(trafienia) z losowan, z preferencja trudnych liczb (skrajnych) przy remisie
          const unk = rest.filter(c => !seenBefore.includes(c) && !me.includes(c)); const pr = {}; free.forEach(b => pr[b] = 0);
          for (let m = 0; m < 60; m++) { const u = shuffle(unk.slice()); const o2 = u.slice(0, 7); const hidA = aces.slice(ai + 1); shuffle(hidA); const ac2 = aces.slice(0, ai + 1).concat(hidA);
            for (const b of free) if (gPlay2(me, o2, ac2, ai, b, 0) === b) pr[b]++; }
          const ext = b => Math.abs(b - 3.5) * 2; bid = free.reduce((a, b) => pr[b] + ext(b) > pr[a] + ext(a) ? b : a);
        } else { const e = gEst(me, t); bid = free.reduce((a, b) => Math.abs(b - e) < Math.abs(a - e) ? b : a); }
        used.add(bid);
        const pol = typ === 'X' ? gStrong((mine, n) => rest.filter(c => !seenBefore.includes(c) && !me.includes(c) && !gone.has(c)), M) : gHeur;
        // sledzenie zagranych kart przeciwnika
        let tme = me.slice(), tt = t, tr = 0;
        for (let k = 0; k < 7; k++) { const led = opp[k]; gone.add(led); const f = tme.filter(c => S(c) === S(led)); const L = f.length ? f : tme;
          const { c, tw } = pol(tme, L, led, tt, ai, tr, bid, opp.slice(k + 1), aces); tme.splice(tme.indexOf(c), 1); gone.add(c);
          if (tw) { ai++; tt = ai < 4 ? S(aces[ai]) : 4; } if (beatsT(c, led, tt)) tr++; }
        nd++; if (tr === bid) { hits++; gh++; } else if (!process.env.FULL) ok = false; else fails++;
      }
    }
    if (ok && !fails) wins++; hd[gh] = (hd[gh] || 0) + 1;
  }
  if (process.env.FULL) console.log('trafien na 8:', JSON.stringify(hd));
  console.log('gongor talia', deck, typ, 'wygrane partie', pct(wins, N), ci(wins, N), 'trafione zapowiedzi', pct(hits, nd), 'rozdan na partie', (nd / N).toFixed(1));
}
// ===== Gorus na zwyklej talii: 3 kolory A(1)-10, ty 10, stos 20; lewa: stos - ty - stos; wyzwanie zmienia atu; cel 6 lew =====
function gorus(N, typ, goal) {
  let wins = 0; const tot = [];
  const play = (hand, stack, pol) => { let t = S(stack[0]), tr = 0, last = null; hand = hand.slice();
    for (let k = 0; k < 10; k++) { const a = stack[2 * k]; if (last !== null && R(a) === R(last) && S(a) !== S(last)) t = S(a); last = a;
      const opts = []; const f = hand.filter(c => S(c) === S(a)); for (const c of (f.length ? f : hand)) opts.push({ c, ch: false }); if (f.length) for (const c of hand) if (S(c) !== S(a) && R(c) === R(a)) opts.push({ c, ch: true });
      const o = pol(hand, opts, a, t, tr, k, stack); hand.splice(hand.indexOf(o.c), 1); let tt = t; if (o.ch || (!f.length && R(o.c) === R(a))) tt = S(o.c); t = tt;
      const b = stack[2 * k + 1]; if (R(b) === R(o.c) && S(b) !== S(a)) t = S(b); last = b;
      // zwyciezca: najwyzsza atu, inaczej najwyzsza w kolorze wyjscia
      const cs = [a, o.c, b]; let w = 0; for (let i = 1; i < 3; i++) { const x = cs[i], y = cs[w]; if (S(x) === S(y) ? R(x) > R(y) : S(x) === t) w = i; }
      if (w === 1) tr++; }
    return tr; };
  const heur = (hand, opts, a, t) => { const W = opts.filter(o => (S(o.c) === S(a) && R(o.c) > R(a)) || (S(o.c) === t && S(a) !== t) || (o.ch && R(o.c) > 0)); const v = o => R(o.c) + (S(o.c) === t ? 10 : 0);
    if (W.length) return W.reduce((x, y) => v(y) < v(x) ? y : x); return opts.reduce((x, y) => v(y) < v(x) ? y : x); };
  for (let g = 0; g < N; g++) {
    const d = []; for (let s = 0; s < 3; s++) for (let r = 1; r <= 10; r++) d.push(s * 16 + r); shuffle(d); const hand = d.slice(0, 10), stack = d.slice(10);
    let pol = heur;
    if (typ === 'X') pol = (h, opts, a, t, tr, k, stk) => { if (opts.length === 1) return opts[0]; const sc = opts.map(() => 0); const known = stk.slice(0, 2 * k + 1); const unk = stk.slice(2 * k + 1);
      for (let m = 0; m < 30; m++) { const u = shuffle(unk.slice()); const s2 = known.concat(u); opts.forEach((o, j) => { // dograj od tej lewy z wymuszonym pierwszym ruchem
          let first = true; const r = play(h, s2.slice(), (hh, oo, aa, ttt, trr, kk) => { if (first && kk === k) { first = false; return oo.find(x => x.c === o.c && x.ch === o.ch) || oo[0]; } return heur(hh, oo, aa, ttt); });
          sc[j] += r >= goal ? 1 : 0; }); }
      return opts[sc.indexOf(Math.max(...sc))]; };
    // uwaga: play z mocnym liczy od poczatku, ale wczesniejsze lewy sa juz rozegrane - prosciej: przekazujemy cala reke i cala talie od poczatku
    const r = typ === 'X' ? gorusStrong(hand, stack, play, heur, goal) : play(hand, stack, heur); tot.push(r); if (r >= goal) wins++;
  }
  console.log('gorus zwykla talia', typ, 'cel', goal, 'wygrane', pct(wins, N), ci(wins, N), 'lew srednio', avg(tot).toFixed(1));
}
function gorusStrong(hand, stack, play, heur, goal) { // decyzja w kazdej lewie: MC po nieznanej reszcie stosu, historia stala
  const hist = []; // wybrane opcje w kolejnych lewach
  for (let k = 0; k < 10; k++) {
    let optsAtK = null; play(hand, stack, (h, oo, a, t, tr, kk) => { if (kk < k) return oo.find(x => x.c === hist[kk].c && x.ch === hist[kk].ch) || oo[0]; if (kk === k) optsAtK = oo; return heur(h, oo, a, t); });
    if (optsAtK.length === 1) { hist.push(optsAtK[0]); continue; }
    const sc = optsAtK.map(() => 0); const known = stack.slice(0, 2 * k + 1), unk = stack.slice(2 * k + 1);
    for (let m = 0; m < 40; m++) { const s2 = known.concat(shuffle(unk.slice()));
      optsAtK.forEach((o, j) => { const r = play(hand, s2, (h, oo, a, t, tr, kk) => { if (kk < k) return oo.find(x => x.c === hist[kk].c && x.ch === hist[kk].ch) || oo[0]; if (kk === k) return oo.find(x => x.c === o.c && x.ch === o.ch) || oo[0]; return heur(h, oo, a, t); }); sc[j] += r >= goal ? 1 : 0; }); }
    hist.push(optsAtK[sc.indexOf(Math.max(...sc))]);
  }
  return play(hand, stack, (h, oo, a, t, tr, kk) => oo.find(x => x.c === hist[kk].c && x.ch === hist[kk].ch) || oo[0]);
}
if (require.main === module) {
  const a = process.argv; E.setSeed(21);
  if (a[2] === 'gongor') gongor(+a[3], +a[4], a[5]);
  if (a[2] === 'gorus') gorus(+a[3], a[4], +(a[5] || 6));
}
