// Wyprawa do obserwatorium (Muminki, z Kometa nad Dolina): Scoundrel koop 2 os. node wyprawa.js N [opcje]
// talia z roslinami: zagrozenia czarne 2-10 (18), sposoby ♦ 2-10 (9), konfitury ♥ 2-10 (9), przyjaciele: czarne J Q K A (8). Czerwone figury poza gra.
// gracze na zmiane przechodza miejsca po 4 karty: rozpatrujesz 3, czwarta zostaje dla drugiej osoby. kazde ma swoje sily (L) i swoj sposob; plecak wspolny (1 karta).
// konfitura: +wartosc tobie albo drugiej osobie (jedna dzialajaca na miejsce). sposob: zastepuje stary; zagrozenie sposobem: obrazenia = roznica, potem sposob tylko na zagrozenia <= ostatniego.
// przyjaciel: bierzesz go (jedna z trzech kart), jego moc raz, kiedy chcesz: K Muminek: jedno zagrozenie bez obrazen; Q Migotka: omin miejsce (choc drugi raz z rzedu);
//   (Q Migotka: konfitura dla obojga; Wloczykij-gracz: raz omin miejsce choc drugi raz z rzedu)
//   J Tatus: sposob odzyskuje pelna sile (ostatnie zagrozenie zapomniane); A Mala Mi: zagrozenie golymi rekami, polowa obrazen (w dol).
// opcje: L sily, bag plecak, fr przyjaciele 0/1, pol 'smart'|'greedy', M, K
const E = require('./engine.js');
const a = process.argv, N = +a[2] || 200, O = { L: 15, bag: 1, fr: 1, pol: 'smart', M: 6, K: 6, cap: 0, ...(a[3] ? JSON.parse(a[3]) : {}) };
E.setSeed(+O.seed || 11);
const CAP = () => O.cap || O.L;
function mkDeck() { const d = []; for (let s = 0; s < 2; s++) for (let v = 2; v <= 10; v++) d.push({ k: 'm', v }); for (let v = 2; v <= 10; v++) d.push({ k: 'w', v }, { k: 'p', v });
  if (O.fr) for (let s = 0; s < (O.fr > 1 ? 2 : 1); s++) for (const f of ['K', 'Q', 'J', 'A']) d.push({ k: 'f', f }); return E.shuffle(d); }
const cl = s => ({ P: s.P.map(p => ({ ...p, pw: { ...p.pw } })), deck: s.deck.slice(), room: s.room.slice(), bag: s.bag, skipped: s.skipped, t: s.t, pot: s.pot, wl: s.wl });
const alive = s => s.P.every(p => p.life > 0);
function ev(s) { if (!alive(s)) return -1000; let v = 0; for (const p of s.P) { const eff = p.w ? Math.min(p.w, p.last ? p.last : 11) : 0; v += Math.min(p.life, 8) * 2 + p.life + 0.8 * eff + Object.keys(p.pw).length * 3; } if (s.bag) v += s.bag.v * 0.6; return v; }
// wszystkie zakonczenia miejsca dla aktywnego gracza s.t
function ends(s) {
  const out = [], take = s.deck.length ? 3 : s.room.length;
  const rec = (st, done, usedBag) => { if (!alive(st)) { out.push(st); return; }
    if (done >= take || !st.room.length) { out.push(st); return; }
    const me = st.P[st.t], oth = st.P[1 - st.t];
    if (st.bag && !usedBag) { const b = st.bag; for (const q of [0, 1]) { const t = cl(st); t.bag = null; const P = t.P[q]; if (b.k === 'w') { if (q !== st.t) continue; P.w = b.v; P.last = 0; } else { if (t.pot) continue; P.life = Math.min(CAP(), P.life + b.v); t.pot = 1; } rec(t, done, true); } }
    for (let i = 0; i < st.room.length; i++) { const c = st.room[i]; const base = () => { const t = cl(st); t.room.splice(i, 1); return t; };
      if (c.k === 'w') { const t = base(); t.P[t.t].w = c.v; t.P[t.t].last = 0; rec(t, done + 1, usedBag); if (O.bag && !st.bag) { const u = base(); u.bag = c; rec(u, done + 1, usedBag); } }
      else if (c.k === 'p') { for (const q of [0, 1]) { const t = base(); if (!t.pot) { t.P[q].life = Math.min(CAP(), t.P[q].life + c.v); t.pot = 1; } rec(t, done + 1, usedBag); } if (me.pw.Q && !st.pot) { const t = base(); const P = t.P[t.t]; P.pw.Q--; if (!P.pw.Q) delete P.pw.Q; for (const q of [0, 1]) t.P[q].life = Math.min(CAP(), t.P[q].life + c.v); t.pot = 1; rec(t, done + 1, usedBag); } if (O.bag && !st.bag) { const u = base(); u.bag = c; rec(u, done + 1, usedBag); } }
      else if (c.k === 'f') { const t = base(); t.P[t.t].pw[c.f] = (t.P[t.t].pw[c.f] || 0) + 1; rec(t, done + 1, usedBag); }
      else { const opts = [];
        { const t = base(); t.P[t.t].life -= c.v; opts.push(t); }
        if (me.w && (!me.last || c.v <= me.last)) { const t = base(); const P = t.P[t.t]; P.life -= Math.max(0, c.v - P.w); P.last = c.v; opts.push(t); }
        if (me.w && me.last && c.v > me.last && me.pw.J) { const t = base(); const P = t.P[t.t]; P.pw.J--; if (!P.pw.J) delete P.pw.J; P.life -= Math.max(0, c.v - P.w); P.last = c.v; opts.push(t); }
        if (me.pw.K) { const t = base(); const P = t.P[t.t]; P.pw.K--; if (!P.pw.K) delete P.pw.K; opts.push(t); }
        if (me.pw.A) { const t = base(); const P = t.P[t.t]; P.pw.A--; if (!P.pw.A) delete P.pw.A; P.life -= Math.floor(c.v / 2); opts.push(t); }
        for (const t of opts) rec(t, done + 1, usedBag); } } };
  rec(cl(s), 0, false); return out;
}
function fill(s) { while (s.room.length < 4 && s.deck.length) s.room.push(s.deck.shift()); }
function next(e) { e.pot = 0; e.skipped = false; e.t = 1 - e.t; fill(e); return e; }
function skipOpts(s) { const r = []; const me = s.P[s.t]; if (!s.deck.length) return r;
  if (!s.skipped) { const t = cl(s); t.deck.push(...t.room); t.room = []; t.skipped = true; t.t = 1 - t.t; t.pot = 0; fill(t); r.push(t); }
  else if (s.wl) { const t = cl(s); t.wl = 0; t.deck.push(...t.room); t.room = []; t.skipped = true; t.t = 1 - t.t; t.pot = 0; fill(t); r.push(t); }
  return r; }
function greedy(s) { const E2 = ends(s); let b = E2[0], bv = -1e9; for (const e of E2) { const v = ev(e); if (v > bv) { bv = v; b = e; } }
  for (const k of skipOpts(s)) { const dmg = s.room.filter(c => c.k === 'm').reduce((x, c) => x + c.v, 0); if (dmg >= 14 && bv < ev(s) - 8) return k; }
  return next(cl(b)); }
function run(s, pol) { for (let i = 0; i < 80; i++) { if (!alive(s)) return -(s.deck.length + s.room.length); if (!s.room.length && !s.deck.length) return 1 + Math.min(...s.P.map(p => p.life)); s = pol(s); } return -50; }
function strong(s) { const C = ends(s).map(e => next(cl(e))).concat(skipOpts(s)); const seen = new Map();
  for (const e of C) { const k = JSON.stringify([e.P, e.bag, e.room, e.skipped]); if (!seen.has(k)) seen.set(k, e); }
  const cand = [...seen.values()].sort((x, y) => ev(y) - ev(x)).slice(0, O.K); let best = cand[0], bv = -1e9;
  for (const e of cand) { let sum = 0; for (let m = 0; m < O.M; m++) { const t = cl(e); const keep = t.room; t.deck = E.shuffle(t.deck); const r = run(t, greedy); sum += r > 0 ? 40 + r : r; } if (sum > bv) { bv = sum; best = e; } }
  return best; }
let w = 0, lf = 0; for (let g = 0; g < N; g++) { const s = { P: [0, 1].map(() => ({ life: O.L, w: 0, last: 0, pw: {} })), deck: mkDeck(), room: [], bag: null, skipped: false, t: 0, pot: 0, wl: O.wl === undefined ? 1 : O.wl }; fill(s);
  const r = run(s, O.pol === 'smart' ? strong : greedy); if (r > 0) { w++; lf += r - 1; } }
console.log('wyprawa', JSON.stringify(O), 'wygrane', (100 * w / N).toFixed(0) + '%', 'sily najslabszego (wygr.)', (lf / Math.max(1, w)).toFixed(1));
