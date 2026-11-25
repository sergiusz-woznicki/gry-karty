// Slonce wraca (Muminki, fiolet): zimowa gra koop. node zima.js N graczy [opcje JSON]
// zar 1 = dwojki leza od poczatku. opcje: hand 5, play 2, snow 5 (platkow do przegranej), months 2 (ile razy wolno przetasowac), wake [2,3,4], calc 1 (gracz liczacy) / 0 (prosty)
const E = require('./engine.js');
const DEF = { hand: 5, play: 2, snow: 5, months: 2, wake: [2, 3, 4], calc: 1, jok: 1, help: 1, zar: 1 };
// karta: s*16+r ; r 2..10, as 14 ; joker 100 Bobek, 101 Hatifnatowie
function game(nP, o) {
  const mk = () => { const d = []; for (let s = 0; s < 4; s++) { for (let r = 2; r <= 10; r++) d.push(s * 16 + r); d.push(s * 16 + 14); } return d; };
  let deck = mk(); if (o.zar) deck = deck.filter(c => E.R(c) !== 2); E.shuffle(deck); let disc = [], snow = 0, shuf = 0, stuck = 0;
  const hands = []; for (let p = 0; p < nP; p++) hands.push(deck.splice(0, o.hand));
  if (o.jok) { deck.push(100, 101); E.shuffle(deck); }
  const fire = [[], [], [], []], guard = [0, 0, 0, 0], lvl = [0, 0, 0, 0]; let mi = 0, fl = 0, turns = 0, lost = null;
  if (o.zar) for (let s = 0; s < 4; s++) fire[s].push(s * 16 + 2);
  const isDone = s => lvl[s] >= 3;
  const top = s => fire[s].length ? E.R(fire[s][fire[s].length - 1]) : 0;
  const draw = () => { if (!deck.length) { shuf++; if (shuf > o.months) { lost = 'czas'; return -1; } deck = E.shuffle(disc); disc = []; if (!deck.length) { lost = 'pusto'; return -1; } } return deck.pop(); };
  const joker = (c, p) => { disc.push(c); if (c === 100) { const h = hands[p]; if (h.length) { let b = 0; for (let i = 1; i < h.length; i++) if (E.R(h[i]) > E.R(h[b])) b = i; disc.push(h.splice(b, 1)[0]); } } else for (let s = 0; s < 4; s++) if (!isDone(s)) { if (guard[s]) { disc.push(guard[s]); guard[s] = 0; } else if (fire[s].length) disc.push(fire[s].pop()); } };
  const doWake = () => { for (let s = 0; s < 4; s++) { while (!isDone(s) && fire[s].length >= o.wake[lvl[s]]) { // budzi od razu
    for (let i = 0; i < o.wake[lvl[s]]; i++) disc.push(fire[s].pop()); if (lvl[s] === 0) mi++; if (lvl[s] === 1) fl++; lvl[s]++; if (isDone(s)) { disc.push(...fire[s]); fire[s] = []; if (guard[s]) { disc.push(guard[s]); guard[s] = 0; } } } } };
  for (let p = 0; !lost; p = (p + 1) % nP) {
    turns++; const h = hands[p];
    if (o.help && fl > 0) { // kwiat: wez najnizsza pasujaca z odrzuconych
      let b = -1, bv = 99; for (const c of disc) if (c < 100 && E.R(c) < 14 && !isDone(E.S(c)) && E.R(c) > top(E.S(c))) { const v = E.R(c) - top(E.S(c)) - fire[E.S(c)].length * 2; if (v < bv) { bv = v; b = c; } } if (b >= 0 && bv < 0) { disc.splice(disc.indexOf(b), 1); h.push(b); fl--; } }
    for (let k = 0; k < o.play; k++) {
      let best = null, bv = -99;
      for (const c of h) { const s = E.S(c), r = E.R(c);
        if (r === 14) { for (let q = 0; q < 4; q++) if (!isDone(q) && !guard[q] && fire[q].length) { const v = fire[q].length * 1.1 - (top(q) >= 9 ? 2 : 0) - 1.2; if (v > bv) { bv = v; best = [c, q]; } } continue; }
        if (isDone(s) || r <= top(s)) continue;
        const gap = r - top(s) - 1, need = o.wake[lvl[s]] - fire[s].length - 1; // ile jeszcze po tej
        let v; if (!o.calc) v = 5 - gap + fire[s].length; else {
          const room = h.filter(x => E.S(x) === s && x !== c && E.R(x) > r && E.R(x) < 14).length; const above = 10 - r;
          v = need <= 0 ? 6 - r * .15 + lvl[s] : 3 + fire[s].length - gap * .25 + room * .4 - (above < need ? 6 : 0);
        }
        if (v > bv) { bv = v; best = [c, s]; } }
      if (!best || bv < (o.calc ? -1 : -5)) break;
      h.splice(h.indexOf(best[0]), 1); if (E.R(best[0]) === 14) guard[best[1]] = best[0]; else fire[best[1]].push(best[0]);
      doWake();
    }
    if (lvl.every(x => x >= 3)) return { w: 1, snow, shuf, turns };
    // wymiana: nic sie nie da zagrac -> wolno odrzucic dowolne (dobierze nowe)
    const dead = h.filter(c => E.R(c) < 14 && (isDone(E.S(c)) || E.R(c) <= top(E.S(c)))); if (o.calc && dead.length) { const c = dead[0]; h.splice(h.indexOf(c), 1); disc.push(c); }
    while (h.length < o.hand && !lost) { const c = draw(); if (c < 0) break; if (c >= 100) { joker(c, p); continue; } h.push(c); }
    if (lost) break;
    let nW = o.winter || 1; while (nW-- && !lost) { const c = draw(); if (c < 0) break; if (c >= 100) { joker(c, p); continue; } disc.push(c);
      const s = E.S(c), r = E.R(c); if (r === 14 || isDone(s)) continue;
      if (top(s) > r) continue; if (guard[s]) { disc.push(guard[s]); guard[s] = 0; continue; }
      if (fire[s].length >= 2 && o.help && mi > 0) { mi--; continue; }
      if (fire[s].length) disc.push(fire[s].pop()); else { if (o.help && mi > 0 && snow >= o.snow - 1) { mi--; continue; } snow++; if (snow >= o.snow) lost = 'snieg'; } }
  }
  return { w: 0, why: lost, lvl: lvl.reduce((a, b) => a + b, 0), snow, shuf, turns };
}
if (require.main === module) {
  const a = process.argv; E.setSeed(11); const N = +a[2] || 2000, nP = +a[3] || 2, o = { ...DEF, ...(a[4] ? JSON.parse(a[4]) : {}) };
  let w = 0, sn = 0, sh = 0, t = 0; const why = {}, lv = {}; const ws = {}, wm = {};
  for (let i = 0; i < N; i++) { const r = game(nP, o); w += r.w; t += r.turns; if (!r.w) { why[r.why] = (why[r.why] || 0) + 1; lv[r.lvl] = (lv[r.lvl] || 0) + 1; } else { ws[r.snow] = (ws[r.snow] || 0) + 1; wm[r.shuf] = (wm[r.shuf] || 0) + 1; } }
  console.log(JSON.stringify(o), nP, 'os: wygrane', (100 * w / N).toFixed(1) + '%', 'tur', (t / N).toFixed(1), 'przegrane', JSON.stringify(why), 'obudzonych przy przegranej', JSON.stringify(lv), 'snieg przy wygranej', JSON.stringify(ws), 'tasowan', JSON.stringify(wm));
}
module.exports = { game, DEF };
