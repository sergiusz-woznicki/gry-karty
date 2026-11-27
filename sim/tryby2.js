// tryby dopisane, nielewowe: node tryby2.js kanasta N X|h graczy cel ; scopa N X|h
const E = require('./engine.js');
const avg = a => a.reduce((x, y) => x + y, 0) / a.length;

// ---- Kanasta koop/solo: dwie talie bez dzikich, wspolne uklady (3+ tej samej rangi, 7 = kanasta), rynek 5, reka do 8 ----
function kanasta(N, typ, nP, goal, hand0, mk) {
  let won = 0; const kan = [];
  for (let g = 0; g < N; g++) {
    const d = []; for (let k = 0; k < 2; k++) for (let r = 0; r < 13; r++) for (let s = 0; s < 4; s++) d.push(r); E.shuffle(d);
    const H = []; for (let i = 0; i < nP; i++) H.push(d.splice(0, hand0)); let mkt = d.splice(0, mk);
    const table = new Array(13).fill(0); // ile kart rangi wylozone
    const dead = new Array(13).fill(0); // odrzucone (przepadaja)
    let turn = 0; const done = () => table.filter(x => x >= 7).length;
    while (d.length && done() < goal) {
      const h = H[turn % nP]; const cnt = r => h.filter(x => x === r).length;
      const left = r => 8 - table[r] - dead[r]; // ile jeszcze moze byc w ogole
      // wybor z rynku
      let pick;
      if (typ === 'X') { const val = r => (table[r] >= 7 ? -5 : 0) + (table[r] > 0 ? 3 + table[r] : 0) + cnt(r) * 2 + (left(r) + table[r] >= 7 ? 2 : -4); pick = mkt.reduce((a, r) => val(r) > val(a) ? r : a); }
      else if (typ === 'Y') pick = mkt.reduce((a, r) => cnt(r) + (table[r] > 0 && table[r] < 7 ? 1 : 0) > cnt(a) + (table[a] > 0 && table[a] < 7 ? 1 : 0) ? r : a);
      else pick = mkt[(E.rnd() * mkt.length) | 0];
      mkt.splice(mkt.indexOf(pick), 1); h.push(pick); if (d.length) mkt.push(d.shift());
      // wykladanie: rangi z 3+ w rece albo juz na stole (do 7)
      for (let r = 0; r < 13; r++) { const c = cnt(r); if (table[r] >= 7) continue; if (table[r] > 0 || c >= 3) { const n = Math.min(c, 7 - table[r]); if (n > 0) { table[r] += n; for (let i = 0; i < n; i++) h.splice(h.indexOf(r), 1); } } }
      // nadmiar: odrzuc najmniej obiecujaca
      while (h.length > 8) { let bad; if (typ === 'X') { const v = r => cnt(r) * 2 + (left(r) + table[r] >= 7 ? 3 : -5) + (table[r] >= 7 ? -9 : 0); bad = h.reduce((a, r) => v(r) < v(a) ? r : a); } else if (typ === 'Y') bad = h.reduce((a, r) => cnt(r) < cnt(a) ? r : a); else bad = h[(E.rnd() * h.length) | 0]; h.splice(h.indexOf(bad), 1); dead[bad]++; }
      turn++;
    }
    kan.push(done()); if (done() >= goal) won++;
  }
  console.log('kanasta koop', nP, 'os', typ, 'reka', hand0, 'rynek', mk, 'kanast sr', avg(kan).toFixed(1), 'cel', goal, (100 * won / N).toFixed(0) + '%', '| rozklad 7+..12+:', [7, 8, 9, 10, 11, 12].map(k => (100 * kan.filter(x => x >= k).length / N).toFixed(0)).join('/'));
}

// ---- Scopa solo: talia odkrywa karte na stol miedzy twoimi; gracz 2 to automa (bierze najwiecej, inaczej kladzie wyzsza z dwoch odkrytych) ----
function capOpts(table, c) { // zbicia: pojedyncza rowna ma pierwszenstwo, inaczej podzbiory o sumie
  const eq = table.map((x, i) => x % 16 === c % 16 ? [i] : null).filter(Boolean); if (eq.length) return eq;
  const out = [], n = table.length; for (let m = 1; m < 1 << n; m++) { let s = 0, ix = []; for (let i = 0; i < n; i++) if (m >> i & 1) { s += table[i] % 16; ix.push(i); } if (s === c % 16 && ix.length > 1) out.push(ix); } return out;
}
const scVal = (cards, scopas) => { // karty, karo, 7 karo, scopy (bez primiery)
  return { n: cards.length, d: cards.filter(c => c >> 4 === 1).length, s7: cards.includes(1 * 16 + 7) ? 1 : 0, sc: scopas };
};
function scopa(N, typ) {
  const res = [];
  for (let g = 0; g < N; g++) {
    const d = []; for (let s = 0; s < 4; s++) for (let r = 1; r <= 10; r++) d.push(s * 16 + r); E.shuffle(d);
    let table = d.splice(0, 4); const me = [], au = []; let scM = 0, scA = 0, last = null;
    while (d.length) {
      const hand = d.splice(0, Math.min(3, d.length));
      while (hand.length) {
        // ty: wybierz karte i zbicie
        let best = null, bv = -1e9;
        hand.forEach(c => { const ops = capOpts(table, c); const cand = ops.length ? ops : [null];
          for (const o of cand) { const took = o ? o.map(i => table[i]).concat(c) : []; const rest = o ? table.filter((_, i) => !o.includes(i)) : table.concat(c);
            let v = took.length + took.filter(x => x >> 4 === 1).length * .6 + (took.includes(23) ? 3 : 0) + (o && !rest.length ? 4 : 0) - (o ? 0 : (c % 16) * .05);
            if (typ === 'X') { // nie zostawiaj automie latwej scopy: suma stolu <= 10
              const s = rest.reduce((a, x) => a + x % 16, 0); if (rest.length && s <= 10) v -= 1.5; v -= rest.filter(x => x === 23).length * 1.5; }
            else v += E.rnd() * 2;
            if (v > bv) { bv = v; best = [c, o]; } } });
        const [c, o] = best; hand.splice(hand.indexOf(c), 1);
        if (o) { me.push(c, ...o.map(i => table[i])); table = table.filter((_, i) => !o.includes(i)); if (!table.length && (d.length || hand.length)) scM++; last = 'm'; } else table.push(c);
        // automa: dwie odkryte z talii (albo jedna), bierze najwiecej kart; inaczej kladzie wyzsza
        if (!d.length) continue;
        const two = d.splice(0, Math.min(2, d.length)); let bo = null, bc = null, bn = 0;
        for (const x of two) for (const o2 of capOpts(table, x)) if (o2.length + 1 > bn) { bn = o2.length + 1; bo = o2; bc = x; }
        if (bo) { au.push(bc, ...bo.map(i => table[i])); table = table.filter((_, i) => !bo.includes(i)); if (!table.length) scA++; last = 'a'; two.splice(two.indexOf(bc), 1); d.push(...two); }
        else { const hi = two.reduce((a, x) => x % 16 > a % 16 ? x : a); table.push(hi); two.splice(two.indexOf(hi), 1); d.push(...two); }
      }
    }
    if (last === 'm') me.push(...table); else au.push(...table);
    const M = scVal(me, scM), A = scVal(au, scA); let pm = M.sc, pa = A.sc;
    if (M.n > A.n) pm++; else if (A.n > M.n) pa++; if (M.d > A.d) pm++; else if (A.d > M.d) pa++; if (M.s7) pm++; else pa++;
    res.push(pm - pa);
  }
  const w = res.filter(x => x > 0).length, t = res.filter(x => x === 0).length;
  console.log('scopa solo', typ, 'rozdanie: wygrane', (100 * w / N).toFixed(0) + '%', 'remis', (100 * t / N).toFixed(0) + '%', 'roznica sr', avg(res).toFixed(2));
}
if (require.main === module) {
  const a = process.argv; E.setSeed(3);
  if (a[2] === 'kanasta') kanasta(+a[3], a[4], +(a[5] || 2), +(a[6] || 8), +(a[7] || 8), +(a[8] || 5));
  if (a[2] === 'scopa') scopa(+a[3], a[4]);
}
