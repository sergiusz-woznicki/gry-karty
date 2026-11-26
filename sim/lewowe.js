// 358 (Sergeant Major) i Kierki (polskie, rozbojnik + odgrywki). node lewowe.js gra tryb N [opcje JSON]
// gry: 358, kierki. tryby: partia (mocny vs srednich, ile partii wygrywa), rowni (wszyscy mocni: rozrzut), los (korelacja reki z wynikiem)
// karta = kolor*16 + r, r 2..14; kolory 0♣ 1♦ 2♥ 3♠
const E = require('./engine.js');
const S = c => c >> 4, R = c => c & 15;
let O = { samples: 16, np: 3 };

// ---- kontrakty kierek: kara za karte i za lewe (nr lewy od 1) ----
// wartosci 'oczka' (pagat) i 'proste' (bez liczenia: lewa 1, kier 1, dama 3, pan 2, K♥ 8, 7. i ostatnia 4)
const KV = {
  oczka: { lewa: 20, kier: 20, dama: 60, pan: 30, kk: 150, siodma: 75, plus: 25 },
  proste: { lewa: 1, kier: 1, dama: 3, pan: 2, kk: 8, siodma: 4, plus: 1 },
};
let V = KV.oczka;
// kontrakty: 1 lewy, 2 kiery, 3 damy, 4 panowie, 5 K♥, 6 siodma i ostatnia, 7 rozbojnik, 8 atu (plus)
function cardPen(c, k) {
  let v = 0;
  if ((k === 2 || k === 7) && S(c) === 2) v += V.kier;
  if ((k === 3 || k === 7) && R(c) === 12) v += V.dama;
  if ((k === 4 || k === 7) && (R(c) === 13 || R(c) === 11)) v += V.pan;
  if ((k === 5 || k === 7) && c === 2 * 16 + 13) v += V.kk;
  return v;
}
function trickPen(n, last, k, np) { // kara za wziecie lewy nr n
  let v = 0;
  if (k === 1 || k === 7) v += V.lewa;
  if ((k === 6 || k === 7) && (n === 7 || last)) v += V.siodma;
  return v;
}
const noHeartLead = k => k === 2 || k === 5 || k === 7;

// ---- stan ----
function cloneSt(st) { return { ...st, h: st.h.map(x => x.slice()), tr: st.tr.slice(), sc: st.sc.slice(), tk: st.tk.slice() }; }
function legal(st, p) {
  const h = st.h[p];
  if (!st.tr.length) {
    if (st.game === 'kierki' && noHeartLead(st.k)) { const nh = h.filter(c => S(c) !== 2); if (nh.length) return nh; }
    return h;
  }
  const f = h.filter(c => S(c) === S(st.tr[0].c));
  return f.length ? f : h;
}
function winner(tr, trump) { let w = tr[0]; for (const t of tr) if (t !== w && (S(t.c) === S(w.c) ? R(t.c) > R(w.c) : S(t.c) === trump)) w = t; return w; }
function play(st, p, c) {
  const h = st.h[p]; h.splice(h.indexOf(c), 1);
  st.tr.push({ p, c });
  if (st.tr.length === st.np) {
    const w = winner(st.tr, st.trump).p; st.n++;
    st.tk[w]++;
    if (st.game === 'kierki') {
      if (st.k === 8) st.sc[w] += V.plus;
      else { let v = trickPen(st.n, st.h[w].length === 0, st.k, st.np); for (const t of st.tr) v += cardPen(t.c, st.k); st.sc[w] -= v; }
    } else st.sc[w] += 1;
    st.turn = w; st.tr = [];
  } else st.turn = (p + 1) % st.np;
}

// ---- gracz regulowy (sredni; tez rollout Monte Carlo) ----
function heur(st, p) {
  const L = legal(st, p); if (L.length === 1) return L[0];
  const h = st.h[p], tr = st.trump, cnt = [0, 0, 0, 0]; for (const c of h) cnt[S(c)]++;
  const plus = st.game === '358' || st.k === 8;
  if (plus) {
    if (!st.tr.length) {
      const ace = L.find(c => R(c) === 14 && S(c) !== tr); if (ace !== undefined) return ace;
      if (tr >= 0 && cnt[tr] >= 4) { const t = L.filter(c => S(c) === tr); return t.reduce((a, b) => R(b) > R(a) ? b : a); }
      let b = L[0], bv = -1e9; for (const c of L) { if (S(c) === tr && L.some(x => S(x) !== tr)) continue; const v = cnt[S(c)] * 2 - R(c) * .3 + (R(c) === 13 ? 2 : 0); if (v > bv) { bv = v; b = c; } } return b;
    }
    const w = winner(st.tr, tr), last = st.tr.length === st.np - 1;
    const W = L.filter(c => winner(st.tr.concat([{ p, c }]), tr).p === p);
    if (W.length) {
      const rank = c => R(c) + (S(c) === tr ? 20 : 0);
      if (last) return W.reduce((a, b) => rank(b) < rank(a) ? b : a);
      const hi = W.reduce((a, b) => rank(b) > rank(a) ? b : a);
      if (S(hi) === tr && S(st.tr[0].c) !== tr) return W.reduce((a, b) => rank(b) < rank(a) ? b : a);
      return R(hi) >= 12 || S(hi) === tr ? hi : W.reduce((a, b) => rank(b) < rank(a) ? b : a);
    }
    let b = L[0], bv = 1e9; for (const c of L) { const v = R(c) + (S(c) === tr ? 20 : 0) + cnt[S(c)] * .2; if (v < bv) { bv = v; b = c; } } return b;
  }
  // kierki ujemne: unikaj
  const k = st.k, danger = c => cardPen(c, k) * 3 + R(c);
  if (!st.tr.length) {
    let b = L[0], bv = 1e9; for (const c of L) { const v = R(c) * 2 + cardPen(c, k) * 2 - (14 - cnt[S(c)]) * 0 + cnt[S(c)] * -.3; if (v < bv) { bv = v; b = c; } } return b;
  }
  const led = S(st.tr[0].c), w = winner(st.tr, tr), last = st.tr.length === st.np - 1;
  if (S(L[0]) === led) {
    const lose = L.filter(c => R(c) < R(w.c) || S(w.c) !== led);
    if (lose.length) return lose.reduce((a, b) => danger(b) > danger(a) ? b : a);
    return last ? L.reduce((a, b) => danger(b) > danger(a) ? b : a) : L.reduce((a, b) => R(b) < R(a) ? b : a);
  }
  return L.reduce((a, b) => (danger(b) + (cnt[S(b)] <= 2 ? 3 : 0)) > (danger(a) + (cnt[S(a)] <= 2 ? 3 : 0)) ? b : a);
}

// ---- Monte Carlo ----
function sample(st, p, info) {
  const unk = [], need = Array(st.np).fill(0), fixed = [...Array(st.np)].map(() => []);
  for (let q = 0; q < st.np; q++) if (q !== p) {
    for (const c of st.h[q]) { if (info.known.get(c) === q) fixed[q].push(c); else unk.push(c); }
    need[q] = st.h[q].length - fixed[q].length;
  }
  for (const c of info.hidden) if (!info.seen.has(c)) unk.push(c);
  for (let t = 0; t < 40; t++) {
    E.shuffle(unk); const H = st.h.map(x => x.slice()); let i = 0, ok = true;
    for (let q = 0; q < st.np; q++) if (q !== p) { H[q] = fixed[q].concat(unk.slice(i, i + need[q])); i += need[q]; if (t < 39 && H[q].some(c => info.void[q][S(c)])) ok = false; }
    if (ok) { const s = cloneSt(st); s.h = H; return s; }
  }
}
function value(st, p) { // co gracz p maksymalizuje
  if (st.game === '358') return st.sc[p];
  return st.sc[p] - (st.np > 2 ? 0 : 0);
}
function mcMove(st, p, info) {
  const L = legal(st, p); if (L.length === 1) return L[0];
  const sc = L.map(() => 0);
  for (let k = 0; k < O.samples; k++) {
    const s0 = sample(st, p, info);
    L.forEach((c, i) => { const s = cloneSt(s0); play(s, p, c); while (s.h.some(x => x.length)) play(s, s.turn, heur(s, s.turn)); sc[i] += value(s, p) - (st.game === 'kierki' ? 0 : 0); });
  }
  let b = 0; for (let i = 1; i < L.length; i++) if (sc[i] > sc[b]) b = i; return L[b];
}

// ---- rozdanie ----
function playHand(st, pol, infos) {
  while (st.h.some(x => x.length)) {
    const p = st.turn, c = pol[p] === 'P' ? mcMove(st, p, infos[p]) : heur(st, p);
    if (st.tr.length && S(c) !== S(st.tr[0].c)) for (const f of infos) f.void[p][S(st.tr[0].c)] = 1;
    for (const f of infos) { f.known.delete(c); f.seen.add(c); }
    play(st, p, c);
  }
  return st;
}
const mkInfo = np => [...Array(np)].map(() => ({ known: new Map(), void: [...Array(np)].map(() => [0, 0, 0, 0]), hidden: [], seen: new Set() }));

// 358: rozdajacy 8, lewy 5, prawy 3. Wymiana: kto byl na plusie, za kazda lewe nadwyzki podaje karte temu na minusie, ten oddaje najwyzsza w tym kolorze.
function deal358(dealer, pol, prev, o) {
  const d = E.shuffle(E.deck(2)), np = 3;
  const h = [0, 1, 2].map(i => d.slice(i * 16, i * 16 + 16)), kitty = d.slice(48);
  const infos = mkInfo(np);
  const tgt = [0, 0, 0]; tgt[dealer] = 8; tgt[(dealer + 1) % 3] = 5; tgt[(dealer + 2) % 3] = 3;
  const h0 = h.map(x => x.slice());
  // wymiana (prev = nadwyzki z poprzedniego rozdania)
  if (prev && o.swap !== 0) {
    const ups = [], downs = [];
    for (let p = 0; p < 3; p++) for (let i = 0; i < prev[p]; i++) ups.push(p);
    for (let p = 0; p < 3; p++) for (let i = 0; i < -prev[p]; i++) downs.push(p);
    for (let i = 0; i < Math.min(ups.length, downs.length); i++) {
      const u = ups[i], dn = downs[i];
      // podaje najnizsza karte z koloru, w ktorym tamten moze miec wysoka (najkrotszy u siebie, bez asa)
      const cnt = [0, 0, 0, 0]; for (const c of h[u]) cnt[S(c)]++;
      let g = h[u][0], gv = 1e9; for (const c of h[u]) { const v = R(c) + cnt[S(c)] * 1.5 + (R(c) >= 13 ? 30 : 0); if (v < gv) { gv = v; g = c; } }
      h[u].splice(h[u].indexOf(g), 1); h[dn].push(g);
      const same = h[dn].filter(c => S(c) === S(g) && c !== g);
      let back;
      if (same.length) back = same.reduce((a, b) => R(b) > R(a) ? b : a);
      else back = h[dn].filter(c => c !== g).reduce((a, b) => R(b) < R(a) ? b : a);
      h[dn].splice(h[dn].indexOf(back), 1); h[u].push(back);
      infos[u].known.set(g, dn); infos[dn].known.set(back, u);
    }
  }
  // rozdajacy bierze talon, odklada 4, wybiera atu: kolor z najwieksza suma (dlugosc*3 + figury)
  h[dealer].push(...kitty);
  const cnt = [0, 0, 0, 0], str = [0, 0, 0, 0]; for (const c of h[dealer]) { cnt[S(c)]++; str[S(c)] += 3 + Math.max(0, R(c) - 10); }
  const trump = o.nt ? 4 : str.indexOf(Math.max(...str));
  for (let i = 0; i < 4; i++) {
    let b = null, bv = 1e9; for (const c of h[dealer]) { if (S(c) === trump) continue; const v = R(c) * 2 + cnt[S(c)] * -1 + (R(c) === 14 ? 50 : 0) - (cnt[S(c)] <= 2 ? 6 : 0); if (v < bv) { bv = v; b = c; } }
    h[dealer].splice(h[dealer].indexOf(b), 1); cnt[S(b)]--; infos[dealer].seen.add(b);
    for (let q = 0; q < 3; q++) if (q !== dealer) infos[q].hidden.push(b);
  }
  for (let q = 0; q < 3; q++) if (q !== dealer) for (const c of kitty) if (!infos[dealer].seen.has(c)) { } // talon zakryty
  const st = { game: '358', np, h, trump, tr: [], turn: (dealer + 1) % 3, sc: [0, 0, 0], tk: [0, 0, 0], n: 0 };
  playHand(st, pol, infos);
  return { tk: st.tk, tgt, diff: st.tk.map((t, i) => t - tgt[i]), h0 };
}

// Kierki: k 1..7 ujemne, 8 atu (rozdajacy wybiera po 5 kartach; tu: po calej rece, kolor najdluzszy). np 3: bez 2♣, po 17; np 2: po 13, reszta na bok.
function dealK(k, dealer, pol, o) {
  const np = o.np; let d = E.deck(2);
  if (np === 3) d = d.filter(c => c !== 2);
  E.shuffle(d);
  const nh = np === 4 ? 13 : np === 3 ? 17 : (o.h2 || 13);
  const h = [...Array(np)].map((_, i) => d.slice(i * nh, i * nh + nh));
  const infos = mkInfo(np);
  if (np === 2) for (const f of infos) f.hidden = d.slice(2 * nh);
  let trump = -1, lead = (dealer + 1) % np;
  if (k === 8) {
    const see = h[dealer].slice(0, np === 3 ? 6 : 5);
    const str = [0, 0, 0, 0]; for (const c of see) str[S(c)] += 3 + Math.max(0, R(c) - 10);
    trump = str.indexOf(Math.max(...str)); lead = dealer;
  }
  const st = { game: 'kierki', k, np, h, trump, tr: [], turn: lead, sc: Array(np).fill(0), tk: Array(np).fill(0), n: 0 };
  const h0 = h.map(x => x.slice());
  playHand(st, pol, infos);
  return { sc: st.sc, h0 };
}
function matchK(pol, o, first) {
  const np = o.np, tot = Array(np).fill(0);
  const seq = (o.seq || '12345678888').split('').map(Number);
  let dealer = first;
  for (const k of seq) { const r = dealK(k, dealer, pol, o); for (let p = 0; p < np; p++) tot[p] += r.sc[p]; dealer = (dealer + 1) % np; }
  return tot;
}
function match358(pol, o, first) {
  const tot = [0, 0, 0]; let prev = null, dealer = first;
  for (let i = 0; i < (o.deals || 9); i++) { const r = deal358(dealer, pol, prev, o); for (let p = 0; p < 3; p++) tot[p] += r.diff[p]; prev = r.diff; dealer = (dealer + 1) % 3; }
  return tot;
}

// ---- tryby ----
const a = process.argv.slice(2), game = a[0], mode = a[1], N = +a[2] || 100;
if (a[3]) O = { ...O, ...JSON.parse(a[3]) };
if (O.v) V = KV[O.v];
if (game === '358') O.np = 3;
E.setSeed(+(O.seed || 5));
const match = game === '358' ? match358 : matchK;
if (mode === 'partia') {
  // mocny (Monte Carlo) przeciw srednim (reguly); remis dzieli
  let win = 0;
  for (let g = 0; g < N; g++) {
    const seat = g % O.np, pol = [...Array(O.np)].map((_, p) => p === seat ? 'P' : 'H');
    const t = match(pol, O, (g / O.np | 0) % O.np), m = Math.max(...t), ws = t.filter(x => x === m).length;
    if (t[seat] === m) win += 1 / ws;
  }
  console.log(game, JSON.stringify(a[3] || ''), 'mocny wygrywa', (100 * win / N).toFixed(1) + '% (los ' + (100 / O.np).toFixed(0) + '%)');
}
if (mode === 'rozdanie') {
  // per rozdanie: sredni wynik mocnego vs srednich na tym samym miejscu
  const seat = 0; let sP = 0, sH = 0, q2 = 0;
  for (let g = 0; g < N; g++) {
    E.setSeed(1000 + g); const r1 = match(['P', 'H', 'H', 'H'].slice(0, O.np), O, g % O.np);
    E.setSeed(1000 + g); const r2 = match(['H', 'H', 'H', 'H'].slice(0, O.np), O, g % O.np);
    sP += r1[0]; sH += r2[0]; q2 += r2[0] ** 2;
  }
  const sd = Math.sqrt(q2 / N - (sH / N) ** 2);
  console.log(game, JSON.stringify(a[3] || ''), 'wynik na miejscu 0: mocny', (sP / N).toFixed(1), 'sredni', (sH / N).toFixed(1), 'rozrzut partii (sredni)', sd.toFixed(1), 'przewaga/rozrzut', ((sP - sH) / N / sd).toFixed(2));
}
module.exports = {};
