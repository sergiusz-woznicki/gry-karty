// Zaciag (deck-builder, 2 os, dwie talie). node zaciag.js N strat1 strat2 [opcje]   strat = priorytety kolorow c d h s, np. 2315; r losowe zakupy
// opcje: sum 0 (sila koloru = suma liczb, figura = sum; odrzucone 2026-12: przewaga samego ataku), life 25, hand 5, ord 1 (rynek: najpierw 3-6), pal 1 (ile palisad), combo 1, fig 6, plus 1, mk 5, trash 1, hm 25, start 2, coop 0
const E = require('./engine.js'); const { S, R } = E; // kolory 0 c palisada 1 d zloto 2 h leczenie 3 s obrazenia
const DEF = { life: 25, hand: 5, ord: 1, pal: 1, combo: 1, fig: 6, plus: 1, mk: 5, trash: 1, first: 1, dbl: 1, one: 1, crum: 1, hm: 99, endm: 1 };
const cost = (c, o) => R(c) > 10 ? o.fig : R(c);
function power(cards, o) { const P = [0, 0, 0, 0]; for (let s = 0; s < 4; s++) { const n = cards.filter(c => S(c) === s && R(c) <= 10).map(R), f = cards.filter(c => S(c) === s && R(c) > 10).length; if (!n.length && !f) continue; if (o.sum) { P[s] = n.reduce((a, x) => a + x, 0) + f * o.sum; continue; } let v = n.length ? Math.max(...n) + (n.length - 1) * o.plus : 0; if (f) v = n.length ? (o.dbl ? v * 2 : v + 4) : 1; P[s] = v; } return P; }
function game(strs, o, st) {
  const mk = []; for (let k = 0; k < 2; k++) for (let s = 0; s < 4; s++) for (let r = 3; r <= 13; r++) mk.push(s * 16 + r); let deck; if (o.ord) { const a = E.shuffle(mk.filter(c => R(c) <= 6)), b = E.shuffle(mk.filter(c => R(c) > 6)); deck = b.concat(a); } else deck = E.shuffle(mk);
  const row = []; const fill = () => { while (row.length < o.mk && deck.length) row.push(deck.pop()); }; fill();
  const P = strs.map(() => { const d = []; for (let s = 0; s < 4; s++) d.push(s * 16 + 1, s * 16 + 2); return { d: E.shuffle(d), x: [], life: o.life, pal: [] }; });
  const draw = (p, n) => { const r = []; for (let i = 0; i < n; i++) { if (!p.d.length) { if (!p.x.length) break; p.d = E.shuffle(p.x); p.x = []; } r.push(p.d.pop()); } return r; };
  for (let t = 0; t < 120; t++) {
    const i = t & 1, p = P[i], q = P[1 - i], w = strs[i]; let h = draw(p, t === 0 && o.first ? o.hand - 1 : o.hand);
    if (o.combo) { const used = [0, 0, 0, 0]; for (let k = 0; k < 6; k++) { const s = [0, 1, 2, 3].find(s => !used[s] && h.filter(c => S(c) === s).length >= 2); if (s === undefined) break; used[s] = 1; h.push(...draw(p, 1)); } }
    let pw = power(h, o), bonus = 0;
    if (o.one) { // kolor, ktorego sie nie uzywa: kazda jego karta = 1 zlota (trefl i kier, gdy slabe albo zbedne; pik, gdy nie opłaca sie)
      for (const s of [0, 2, 3]) { const n = h.filter(c => S(c) === s).length; if (!n) continue; const use = s === 0 ? pw[0] >= 3 && (!p.pal.length || p.pal[0] < pw[0]) : s === 2 ? o.life - p.life >= pw[2] * .7 && pw[2] > n : (pw[3] > (q.pal.length ? q.pal[0] : 0)) && (pw[3] > n + 1 || t > 20 || q.life <= pw[3]); if (!use) { bonus += n; pw[s] = 0; } } }
    // palisada: najwyzsza trefl z reki zostaje
    let left = h.slice();
    if (pw[0] && o.pal) { const c = left.filter(x => S(x) === 0).sort((a, b) => R(b) - R(a))[0]; if (c !== undefined && R(c) <= 10 && (R(c) >= 3)) { if (!p.pal.length || p.pal[0] < R(c)) { if (p.pal.length) p.x.push(p.pal[0]); p.pal = [R(c)]; left.splice(left.indexOf(c), 1); } } }
    p.life = Math.min(o.life, p.life + Math.min(o.hm, pw[2]));
    let dm = pw[3]; if (q.pal.length) { if (dm >= q.pal[0] || (o.crum && dm > 0)) { dm = Math.max(0, dm - q.pal[0]); q.x.push(q.pal[0]); q.pal = []; st.pk++; } else dm = 0; } q.life -= dm; if (q.life <= 0) return [i, t, P[0].life, P[1].life];
    // zakupy
    let g = pw[1] + bonus; for (; ;) { const c = row.filter(c => cost(c, o) <= g); if (!c.length) break; let b = null, bv = -1; for (const x of c) { const v = w === 'r' ? E.rnd() + .1 : w[S(x)] * (R(x) > 10 ? 7 : R(x)) * (S(x) === 1 && t > 24 ? .3 : 1) + E.rnd(); if (v > bv) { bv = v; b = x; } } if (w !== 'r' && bv < 2) break; g -= cost(b, o); row.splice(row.indexOf(b), 1); p.x.push(b); st.buy[S(b)]++; fill(); }
    if (o.trash && w !== 'r') { const k = left.filter(c => R(c) <= 2 && !(S(c) === 1 && t < 14)).sort((a, b) => R(a) - R(b))[0]; if (k !== undefined && p.d.length + p.x.length + left.length > 7) left.splice(left.indexOf(k), 1); }
    p.x.push(...left);
    if (o.endm && !deck.length && row.length < o.mk && i === 1) { const x = P[0].life - P[1].life; return [x > 0 ? 0 : x < 0 ? 1 : -1, t, 1]; }
  }
  return [-1, 120];
}
// koop: nP graczy, wspolne zycie; wrog po kazdej turze odkrywa o.ev kart z talii rynku: pik rani, kier leczy wroga, trefl mur, karo zabiera najdrozsza z rynku. Figura = 10.
function coop(nP, w, o, st) {
  const mk = []; for (let k = 0; k < 2; k++) for (let s = 0; s < 4; s++) for (let r = 3; r <= 13; r++) mk.push(s * 16 + r); const a0 = E.shuffle(mk.filter(c => R(c) <= 6)), b0 = E.shuffle(mk.filter(c => R(c) > 6)); let deck = o.ord ? b0.concat(a0) : E.shuffle(mk);
  const row = []; const fill = () => { while (row.length < o.mk && deck.length) row.push(deck.pop()); }; fill();
  const P = []; for (let p = 0; p < nP; p++) { const d = []; for (let s = 0; s < 4; s++) d.push(s * 16 + 1, s * 16 + 2); P.push({ d: E.shuffle(d), x: [], pal: [] }); }
  let life = o.clife, en = o.elife, wall = 0; const draw = (p, n) => { const r = []; for (let i = 0; i < n; i++) { if (!p.d.length) { if (!p.x.length) break; p.d = E.shuffle(p.x); p.x = []; } r.push(p.d.pop()); } return r; };
  for (let t = 0; t < 400; t++) { const p = P[t % nP]; let h = draw(p, o.hand); const used = [0, 0, 0, 0]; for (let k = 0; k < 6; k++) { const s = [0, 1, 2, 3].find(s => !used[s] && h.filter(c => S(c) === s).length >= 2); if (s === undefined) break; used[s] = 1; h.push(...draw(p, 1)); }
    const pw = power(h, o); let bonus = 0; for (const s of [0, 2, 3]) { const n = h.filter(c => S(c) === s).length; if (!n) continue; const use = s === 0 ? pw[0] >= 3 && (!p.pal.length || p.pal[0] < pw[0]) : s === 2 ? o.clife - life >= pw[2] * .7 && pw[2] > n : pw[3] > wall && (pw[3] > n + 1 || en <= pw[3]); if (!use) { bonus += n; pw[s] = 0; } }
    let left = h.slice(); if (pw[0]) { const c = left.filter(x => S(x) === 0 && R(x) <= 10).sort((a, b) => R(b) - R(a))[0]; if (c !== undefined && R(c) >= 3 && (!p.pal.length || p.pal[0] < R(c))) { if (p.pal.length) p.x.push(p.pal[0]); p.pal = [R(c)]; left.splice(left.indexOf(c), 1); } }
    life = Math.min(o.clife, life + pw[2]); if (pw[3]) { en -= Math.max(0, pw[3] - wall); wall = 0; } if (en <= 0) return [1, t, deck.length];
    let g = pw[1] + bonus; for (; ;) { const c = row.filter(c => cost(c, o) <= g); if (!c.length) break; let b = null, bv = -1; for (const x of c) { const v = w[S(x)] * (R(x) > 10 ? 7 : R(x)) + E.rnd(); if (v > bv) { bv = v; b = x; } } if (bv < 2) break; g -= cost(b, o); row.splice(row.indexOf(b), 1); p.x.push(b); fill(); }
    const k = left.filter(c => R(c) <= 2 && !(S(c) === 1 && t < 7 * nP)).sort((a, b) => R(a) - R(b))[0]; if (k !== undefined && p.d.length + p.x.length + left.length > 7) left.splice(left.indexOf(k), 1); p.x.push(...left);
    for (let e = 0; e < o.ev; e++) { if (!deck.length) return [0, t, 0]; const c = deck.pop(), v = Math.min(10, R(c)), s = S(c); if (s === 3) { let d = v; if (p.pal.length) { d = Math.max(0, d - p.pal[0]); p.x.push(p.pal[0]); p.pal = []; } life -= d; } else if (s === 2) en = Math.min(o.elife, en + v); else if (s === 0) wall = Math.max(wall, v); else { if (row.length) { row.sort((a, b) => cost(b, o) - cost(a, o)); row.shift(); fill(); } } if (life <= 0) return [0, t, deck.length]; } }
  return [0, 400, 0];
}
if (process.argv[2] === 'koop') { const a = process.argv; E.setSeed(14); const N = +a[3], nP = +a[4], w = a[5].split('').map(Number), o = { ...DEF, ev: 2, clife: 30, elife: 30, ...(a[6] ? JSON.parse(a[6]) : {}) }; let win = 0, t = 0, dk = 0; for (let i = 0; i < N; i++) { const r = coop(nP, w, o); win += r[0]; t += r[1]; if (!r[0] && !r[2]) dk++; } console.log('zaciag koop', nP, a[5], a[6] || '', 'wygrane', (100 * win / N).toFixed(0) + '%', 'tur', (t / N).toFixed(0), 'talia sie skonczyla', (100 * dk / N).toFixed(0) + '%'); process.exit(); }
const a = process.argv; E.setSeed(13); const N = +a[2], par = x => x === 'r' ? 'r' : x.split('').map(Number), strs = [par(a[3]), par(a[4])], o = { ...DEF, ...(a[5] ? JSON.parse(a[5]) : {}) }; let EM = 0, w = [0, 0, 0], fm = 0, len = 0; const st = { buy: [0, 0, 0, 0], pk: 0 };
for (let i = 0; i < N; i++) { const k = i & 1; const r = game(k ? [strs[1], strs[0]] : strs, o, st); len += r[1]; if (r[2] === 1) EM++; if (r[0] < 0) w[2]++; else { w[k ? 1 - r[0] : r[0]]++; if (r[0] === 0) fm++; } }
console.log(a.slice(3).join(' '), 'wygrane', w.map(x => (100 * x / N).toFixed(0)).join('/'), 'zaczynajacy', (100 * fm / N).toFixed(0), 'tur razem', (len / N).toFixed(0), 'kupione c d h s', st.buy.map(x => (x / N).toFixed(1)).join(' '), 'koniec rynku', (100 * EM / N).toFixed(0) + '%', 'palisad rozbitych', (st.pk / N).toFixed(1));
