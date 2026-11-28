// Powodz (Muminki): Russian Bank koop. node powodz.js N [opcje JSON]
// kazdy: swoja talia (A fioletowa, B roslinna), zapas 12 (wierzch odkryty), 4 kolumny; 8 wspolnych kolumn, 8 baz (A-K w kolorze); reka zakryta H z talii.
// tura: ruchy (zapas / reka / wierzch kolumny -> baza albo kolumna o 1 nizej, przeciwna barwa; pusta: dowolna), na koniec mozesz odrzucic 1, dobierz do H; woda +1.
// moce (gdy postac wychodzi z reki albo zapasu): K Muminek dobierz 1; Q Migotka 3 z talii, 1 do reki; J Mala Mi (fiolet) dowolna karta kolumny przenies; J Tatus (rosl.) wierzch odrzuconych do reki.
// opcje: H reka, W limit wody (tur lacznie), zap rozmiar zapasu, pw moce 0/1, own (tylko wlasny zapas) 1, pol 'smart'|'dumb', jk przyjaciele
const E = require('./engine.js');
const a = process.argv, N = +a[2] || 1000, O = { H: 3, W: 40, zap: 12, pw: 1, own: 1, pol: 'smart', jk: 0, ...(a[3] ? JSON.parse(a[3]) : {}) };
E.setSeed(+O.seed || 5);
const red = c => c.s === 1 || c.s === 2;
function deal() {
  const P = [0, 1].map(d => { const k = []; for (let s = 0; s < 4; s++) for (let r = 1; r <= 13; r++) k.push({ s, r, d }); E.shuffle(k); return { zap: k.splice(0, O.zap), talia: k.splice(4), col4: k.slice(0, 4), hand: [], disc: [] }; });
  const cols = [...P[0].col4.map(c => [c]), ...P[1].col4.map(c => [c])];
  for (const p of P) p.talia = p.talia.concat([]), p.hand = p.talia.splice(0, O.H);
  return { P, cols, base: [[0, 0], [0, 0], [0, 0], [0, 0]], water: 0, J: Object.fromEntries((O.jk || '').split('').map(k => [k, 1])) };
}
const top = a => a[a.length - 1];
function baseOK(g, c) { const b = g.base[c.s]; return b[0] === c.r - 1 || b[1] === c.r - 1; }
function toBase(g, c) { const b = g.base[c.s]; if (b[0] === c.r - 1) b[0]++; else b[1]++; }
function colOK(col, c) { if (!col.length) return true; const t = top(col); return t.r === c.r + 1 && red(t) !== red(c); }
function draw(g, p, n) { for (let i = 0; i < n; i++) { if (!p.talia.length) { if (!p.disc.length) return; p.talia = E.shuffle(p.disc); p.disc = []; } p.hand.push(p.talia.shift()); } }
function power(g, pi, c) { if (!O.pw) return; const p = g.P[pi];
  if (c.r === 13) draw(g, p, 1);
  else if (c.r === 12) { const look = p.talia.splice(0, 3); if (look.length) { look.sort((x, y) => useful(g, y) - useful(g, x)); p.hand.push(look.shift()); p.talia.push(...look); } }
  else if (c.r === 11 && c.d === 1) { if (p.disc.length) p.hand.push(p.disc.pop()); }
  else if (c.r === 11 && c.d === 0) g.mi = 1; }
function useful(g, c) { if (baseOK(g, c)) return 10; if (g.cols.some(col => col.length && colOK(col, c))) return 5; return -Math.abs(7 - c.r) * .1; }
// jeden ruch zachlanny; zwraca true, gdy cos zrobil
function step(g, pi) {
  const p = g.P[pi], others = O.own ? [pi] : [pi, 1 - pi];
  // 1. na baze: zapasy, reka, kolumny
  for (const q of others) { const z = g.P[q].zap; if (z.length && baseOK(g, top(z))) { const c = z.pop(); toBase(g, c); if (q === pi) power(g, pi, c); return true; } }
  for (let i = 0; i < p.hand.length; i++) if (baseOK(g, p.hand[i])) { const c = p.hand.splice(i, 1)[0]; toBase(g, c); power(g, pi, c); return true; }
  for (const col of g.cols) if (col.length && baseOK(g, top(col))) { toBase(g, col.pop()); return true; }
  // 2. zapas na kolumne (najpierw niepusta)
  for (const q of others) { const z = g.P[q].zap; if (!z.length) continue; const c = top(z);
    let t = g.cols.find(col => col.length && colOK(col, c)); if (!t && O.pol === 'smart') t = g.cols.find(col => !col.length); if (t) { t.push(z.pop()); if (q === pi) power(g, pi, c); return true; } }
  // 3. Mala Mi: dowolna karta z kolumny, ktora odslania baze albo trafia na baze
  if (g.mi) { g.mi = 0; for (const col of g.cols) for (let k = 0; k < col.length - 1; k++) { const c = col[k]; if (baseOK(g, c)) { col.splice(k, 1); toBase(g, c); return true; } } }
  // 4. kolumna na kolumne, gdy odslania cos na baze albo oproznia kolumne (smart)
  if (O.pol === 'smart') for (const col of g.cols) { if (!col.length) continue; const c = top(col);
    for (const t of g.cols) if (t !== col && t.length && colOK(t, c)) { const under = col[col.length - 2]; const zt = g.P.map(x => top(x.zap)).filter(Boolean);
      if (col.length === 1 || (under && (baseOK(g, under) || zt.some(z => z.r === under.r - 1 && red(z) !== red(under))))) { t.push(col.pop()); return true; } } }
  // 5. reka na kolumne: gdy pod nia moze wejsc wierzch zapasu (pomoc) albo karta jest blisko bazy
  for (let i = 0; i < p.hand.length; i++) { const c = p.hand[i];
    for (const t of g.cols) if (t.length && colOK(t, c)) { const zt = g.P.map(x => top(x.zap)).filter(Boolean); const help = zt.some(z => z.r === c.r - 1 && red(z) !== red(c));
      if (O.pol !== 'smart' || help) { t.push(p.hand.splice(i, 1)[0]); power(g, pi, c); return true; } } }
  return false;
}
function dumbStep(g, pi) { // losowy legalny ruch
  const p = g.P[pi], mv = [];
  const z = p.zap; if (z.length) { const c = top(z); if (baseOK(g, c)) mv.push(() => { toBase(g, z.pop()); power(g, pi, c); }); g.cols.forEach(t => { if (colOK(t, c)) mv.push(() => { t.push(z.pop()); power(g, pi, c); }); }); }
  p.hand.forEach((c, i) => { if (baseOK(g, c)) mv.push(() => { toBase(g, p.hand.splice(p.hand.indexOf(c), 1)[0]); power(g, pi, c); }); g.cols.forEach(t => { if (t.length && colOK(t, c)) mv.push(() => { t.push(p.hand.splice(p.hand.indexOf(c), 1)[0]); power(g, pi, c); }); }); });
  g.cols.forEach(col => { if (!col.length) return; const c = top(col); if (baseOK(g, c)) mv.push(() => toBase(g, col.pop())); });
  if (!mv.length) return false; mv[(E.rnd() * mv.length) | 0](); return true;
}
function friends(g, pi) { // przyjaciele, raz na rozdzial, gdy utknal
  const p = g.P[pi], q = g.P[1 - pi], J = g.J;
  if (J.b && p.zap.length > 1 && !g.cols.some(c => !c.length)) { p.zap.unshift(p.zap.pop()); J.b = 0; return true; } // Bobek: wierzch zapasu pod spod zapasu
  if (J.h && !g.cols.some(c => !c.length)) { let m = g.cols[0]; for (const c of g.cols) if (c.length < m.length) m = c; p.talia.push(...m.splice(0)); J.h = 0; return true; } // Hatifnatowie: kolumna pod talie
  if (J.r && q.zap.length > 2) { p.hand.push(q.zap.pop()); J.r = 0; return true; } // Ryjek: wierzch zapasu partnera do twojej reki
  return false; }
function game() {
  const g = deal();
  for (let t = 0; t < 1000; t++) { const pi = t % 2, p = g.P[pi];
    for (let k = 0; k < 200; k++) { if (!(O.pol === 'dumb' ? dumbStep(g, pi) : step(g, pi))) { if (!friends(g, pi)) break; } }
    if (!g.P[0].zap.length && !g.P[1].zap.length) return [1, g.water];
    // odrzuc najmniej przydatna, gdy reka pelna
    for (let d = 0; d < (O.dis || 1) && p.hand.length >= O.H - d; d++) { p.hand.sort((x, y) => useful(g, x) - useful(g, y)); p.disc.push(p.hand.shift()); }
    draw(g, p, O.H - p.hand.length);
    g.water++;
    if (g.J.w && g.water === O.W - 2) { g.water -= 4; g.J.w = 0; }
    if (g.water >= O.W) return [0, g.P[0].zap.length + g.P[1].zap.length];
  }
  return [0, 99];
}
let w = 0, left = 0, tw = []; for (let i = 0; i < N; i++) { const r = game(); w += r[0]; if (!r[0]) left += r[1]; else tw.push(r[1]); } tw.sort((x, y) => x - y); if (tw.length) console.log("tury wygranych: mediana", tw[tw.length >> 1], "10%", tw[(tw.length * .1) | 0], "90%", tw[(tw.length * .9) | 0]);
console.log('powodz', JSON.stringify(O), 'wygrane', (100 * w / N).toFixed(0) + '%', 'zostalo w zapasach (przegrane)', (left / Math.max(1, N - w)).toFixed(1));
