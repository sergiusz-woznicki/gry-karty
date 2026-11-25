// Gabinet snow (talia All In: Predictions, koop). node gabinet.js N graczy [opcje JSON]
// symbole: P dobierz, W wez z odrzuconych, X wymien z partnerem, H3-5 odkryj n wez 1, R zeton, S uspij, E oko
const E = require('./engine.js');
// kolory: 0 zegar, 1 maska, 2 skarabeusz, 3 drzewo
const IC = [
  { 14: 'P', 2: 'PPP', 3: 'PPW', 4: '4R', 5: 'PWR', 6: '5S', 7: 'WR', 8: '4', 9: 'WPS', 10: 'PP', 11: 'WS', 12: '3', 13: 'WS' },
  { 14: 'P', 2: 'PPR', 3: 'PPW', 4: '4R', 5: 'PWR', 6: '5S', 7: 'WR', 8: 'PR', 9: 'WPS', 10: 'PP', 11: 'WP', 12: 'PS', 13: 'WS' },
  { 14: 'W', 2: 'WRE', 3: '4R', 4: 'PPW', 5: 'PWE', 6: 'WR', 7: 'PPS', 8: 'WXS', 9: 'PP', 10: 'WPS', 11: '3', 12: 'WS', 13: 'PS' },
  { 14: 'W', 2: 'WXX', 3: '4R', 4: 'WXR', 5: '5S', 6: 'WR', 7: 'PPS', 8: 'WXS', 9: 'PP', 10: 'WX', 11: 'PS', 12: 'WP', 13: 'PS' }];
const RUN = 'RRWE'; // karta run (kod 90, 91)
const DEF = { hand: 5, max: 7, play: 2, draw: 2, seats: 6, start: 3, candles: 3, need: [2, 3, 4], gift: 1, rune: 2, calc: 1, arr: 1, per: 1, kick: 0, tail: 0, asc: 1, ace: 1, loseAll: 1 };
function game(nP, o) {
  let deck = []; for (let s = 0; s < 4; s++) { for (let r = 2; r <= 10; r++) deck.push(s * 16 + r); deck.push(s * 16 + 14); } deck.push(90, 91); E.shuffle(deck);
  let disc = []; const pile = []; for (const r of [11, 12, 13]) pile.push(...E.shuffle([0, 1, 2, 3].map(s => s * 16 + r)));
  const pats = []; const add = () => pats.push({ c: pile.shift(), m: [], sl: 0 }); for (let i = 0; i < o.start; i++) add();
  const hands = []; for (let p = 0; p < nP; p++) hands.push(deck.splice(0, o.hand));
  let runes = 0, candles = o.candles, rounds = 0, done = 0, tail = 0, over = 0, vis = 0, mem = 0; const stat = {};
  const pop = () => { if (!deck.length) { deck = E.shuffle(disc); disc = []; } return deck.length ? deck.pop() : -1; };
  const icons = c => c >= 90 ? RUN : IC[E.S(c)][E.R(c)];
  const need = q => o.need[E.R(q.c) - 11], topm = q => q.m.length ? E.R(q.m[q.m.length - 1]) : 0;
  const keep = (c) => { // wartosc karty na rece (szacunek)
    if (c >= 90) return 1; const s = E.S(c), r = E.R(c); if (r === 14) return 3; let v = 0; for (const q of pats) if (E.S(q.c) === s && r > topm(q)) v = Math.max(v, 2 + q.m.length - (o.asc ? (r - topm(q)) * .15 : 0)); return v || (pile.some(x => E.S(x) === s) ? .8 : .1); };
  const trim = p => { const h = hands[p]; while (h.length > o.max) { let b = 0; for (let i = 1; i < h.length; i++) if (keep(h[i]) < keep(h[b])) b = i; disc.push(h.splice(b, 1)[0]); } };
  const doIcons = (p, c) => { const h = hands[p], ic = icons(c); stat.v = (stat.v || 0) + 1; for (const k of ic) {
    if (k === 'P') { const x = pop(); if (x >= 0) h.push(x); }
    else if (k === 'W') { if (disc.length) { const t = disc[disc.length - 1]; if (ic[0] === 'W' || keep(t) > 1) h.push(disc.pop()); } }
    else if (k === 'X') { /* wymiana w ciemno: najgorsza za najgorsza */ const q = hands[(p + 1) % nP]; if (nP > 1 && q.length && h.length) { const f = a => a.reduce((b, x, i) => keep(x) < keep(a[b]) ? i : b, 0); const i = f(h), j = f(q); if (keep(h[i]) < 1.5) { const t = h[i]; h[i] = q[j]; q[j] = t; } } }
    else if (k === 'R') runes++;
    else if (k === 'S') { let b = null; for (const q of pats) if (!q.sl && (!b || E.R(q.c) > E.R(b.c))) b = q; if (b) b.sl = 1; }
    else if (k >= '3' && k <= '5') { const xs = []; for (let i = 0; i < +k; i++) { const x = pop(); if (x >= 0) xs.push(x); } if (xs.length) { let b = 0; xs.forEach((x, i) => { if (keep(x) > keep(xs[b])) b = i; }); h.push(xs.splice(b, 1)[0]); disc.push(...xs); } }
  } };
  const leave = (p, q) => { pats.splice(pats.indexOf(q), 1); disc.push(...q.m); done++; if (o.gift) { doIcons(p, q.c); } };
  while (true) {
    rounds++;
    for (let p = 0; p < nP; p++) {
      const h = hands[p];
      for (let k = 0; k < o.play; k++) {
        let best = null, bv = -9; const awake = pats.filter(q => !q.sl).length, press = awake >= o.seats ? 4 : awake >= o.seats - 1 ? 2 : 0;
        for (const c of h) {
          const s = E.S(c), r = E.R(c), k1 = keep(c);
          if (c < 90 && r < 14) for (const q of pats) { const okS = E.S(q.c) === s, okR = r > topm(q) || !o.asc; const left = need(q) - q.m.length - 1; if (!okS && !okR) continue; const cost = (okS && okR) ? 0 : o.rune; if (cost > runes) continue;
            if (left > 0 && o.asc && 10 - r < left) continue;
            let v = 3 + (q.m.length + 1) / need(q) * 3 - (o.asc && okR ? Math.max(0, r - topm(q) - 1) * (left > 0 ? .3 : 0) : 0) - cost * .8 + (left === 0 ? 3 : 0) + (E.R(q.c) === 11 ? .3 : 0); if (v > bv) { bv = v; best = ['m', c, q, cost]; } }
          if (o.ace && c < 90 && r === 14) for (const q of pats) if (E.S(q.c) === s && (E.R(q.c) < 13 || o.ace === 2)) { const v = 3 + (need(q) - q.m.length) * 1.5; if (v > bv) { bv = v; best = ['a', c, q]; } }
          // wizja
          const ic = icons(c); let v = -k1 * .5; for (const x of ic) v += x === 'P' ? 1.1 : x === 'W' ? (disc.length ? Math.min(1.6, keep(disc[disc.length - 1]) * .5) : .2) : x === 'X' ? .4 : x === 'R' ? .9 : x === 'S' ? ((o.per || p === nP - 1) && awake >= o.seats && k === o.play - 1 ? 6 : press * .6) : x === 'E' ? .3 : 1.6; v += .5; if (v > bv) { bv = v; best = ['v', c]; }
        }
        if (!best) break;
        h.splice(h.indexOf(best[1]), 1);
        if (best[0] === 'm') { mem++; runes -= best[3]; best[2].m.push(best[1]); if (best[2].m.length >= need(best[2])) leave(p, best[2]); }
        else if (best[0] === 'a') { disc.push(best[1]); leave(p, best[2]); }
        else { vis++; doIcons(p, best[1]); disc.push(best[1]); }
        if (done === 12) return { w: 1, rounds, candles, vis, mem, runes, over };
      }
      for (let i = 0; i < o.draw; i++) { const x = pop(); if (x >= 0) h.push(x); } trim(p);
      if (o.per || p === nP - 1) {
    for (let a = 0; a < o.arr; a++) {
      const awake = pats.filter(q => !q.sl).length;
      if ((!pile.length && (o.tail || 0) <= tail++) || (pile.length && awake >= o.seats)) { candles--; if (candles <= 0) return { w: 0, rounds, done, vis, mem }; if (pile.length) { over += pile.length ? 1 : 0; if (o.kick) { const q = pats.find(q => !q.sl); pats.splice(pats.indexOf(q), 1); pile.push(q.c); disc.push(...q.m); add(); } } }
      else if (pile.length) add();
    }
    for (const q of pats) q.sl = 0;
      }
    }
  }
}
if (require.main === module) {
  const a = process.argv; E.setSeed(3); const N = +a[2] || 2000, nP = +a[3] || 2, o = { ...DEF, ...(a[4] ? JSON.parse(a[4]) : {}) };
  let w = 0, ov = 0, rd = 0, vi = 0, me = 0; const dn = {}, cd = {};
  for (let i = 0; i < N; i++) { const r = game(nP, o); w += r.w; rd += r.rounds; ov += r.over || 0; vi += r.vis; me += r.mem; if (r.w) cd[r.candles] = (cd[r.candles] || 0) + 1; else dn[r.done] = (dn[r.done] || 0) + 1; }
  console.log(a[4] || '{}', nP, 'os: wygrane', (100 * w / N).toFixed(1) + '%', 'rund', (rd / N).toFixed(1), 'wizji/wspomnien', (vi / N).toFixed(1), (me / N).toFixed(1), 'tlok w wygranych', (ov / Math.max(1, w)).toFixed(1), 'zostalo swiec', JSON.stringify(cd), 'przegrana: odeszlo', JSON.stringify(dn));
}
module.exports = { game, DEF, IC };
