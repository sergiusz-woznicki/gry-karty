// The Emissary (tt-the-emissary.txt): cala gra z doradcami (J co wizyte) i zdobytymi wladcami (moc raz na gre).
// node emissary.js N solo|koop2 [opcje JSON]  opcje: J (doradcy, 1), W (moce wladcow, 1), miss (ile pudel wolno, 0), th (prog uzycia J), thw (prog wladcy)
// WV: 'visit' wladcy dzialaja co wizyte (oryginal: raz na gre); HF: 1 wladca ♥ = nastepna debata liczy sie odwrotnie
// Gracz: karta z Monte Carlo (losowa kolejnosc talii, w koop i reka partnera), moce gdy szacowany zysk > prog.
const E = require('./engine.js'); const { S, R } = E;
const A = process.argv, MODE = A[3], O = { J: 1, W: 1, miss: 0, th: .03, thw: .1, N: 30, ...(A[4] ? JSON.parse(A[4]) : {}) };
const NP = MODE === 'koop2' ? 2 : 1;
const FULL = []; for (let s = 0; s < 4; s++) for (let r = 1; r <= 8; r++) FULL.push(s * 16 + r);
const beats = (c, l, t) => S(c) === S(l) ? R(c) > R(l) : S(c) === t && S(l) !== t;
const lg = (h, l) => { const f = h.filter(c => S(c) === S(l)); return f.length ? f : h; };
// szybka polityka: chce wygrac -> najnizsza bijaca, inaczej najnizsza; nie chce -> najwyzsza niebijaca; lewa juz wzieta (koop) -> chce: najnizsza, nie chce: najwyzsza
const pol = (h, l, t, want, won) => { const L = lg(h, l); if (L.length === 1) return L[0]; const v = c => R(c) + (S(c) === t ? 10 : 0); const mn = a => a.reduce((x, y) => v(x) < v(y) ? x : y), mx = a => a.reduce((x, y) => v(x) > v(y) ? x : y);
  const W = L.filter(c => beats(c, l, t)), Lo = L.filter(c => !beats(c, l, t)); if (won) return mx(L); if (want) return W.length ? mn(W) : mn(L); return Lo.length ? mx(Lo) : mx(L); };
// jedna debata w rozgrywce szybkiej; hs: reki, k: numer debaty (kto zaczyna), zwraca czy wygrana
function deb(hs, l, t, k, need) { let won = false; for (let i = 0; i < hs.length; i++) { const p = (k + i) % hs.length; if (!hs[p].length) continue; const c = pol(hs[p], l, t, need > 0, won); hs[p].splice(hs[p].indexOf(c), 1); won = won || beats(c, l, t); } return won; }
function roll(hs, dk, t, k, w, tg) { hs = hs.map(x => x.slice()); let i = 0; while (hs.some(h => h.length)) { if (i >= dk.length) break; if (deb(hs, dk[i++], t, k++, tg - w)) w++; } return w; }
// stan wizyty: H reki, D talia (kolejnosc nieznana graczowi), t atu, tg cel, w wygrane, k nr debaty
function sampleView(st, me) { // to, co widzi gracz me: reszta talii w losowej kolejnosci, reka partnera losowa z nieznanych
  const unk = st.D.slice(); const hs = st.H.map(h => h.slice()); if (NP > 1) { const o = 1 - me; unk.push(...hs[o]); E.shuffle(unk); hs[o] = unk.splice(0, st.H[o].length); } else E.shuffle(unk); return [hs, unk]; }
function pOKf(st, me, N) { let ok = 0; for (let i = 0; i < N; i++) { let [hs, dk] = sampleView(st, me); hs = hs.map(x => x.slice()); const l = dk.shift(); const won = deb(hs, l, st.t, st.k, st.tg - st.w > 0 ? 0 : 1); if (roll(hs, dk, st.t, st.k + 1, st.w + (won ? 0 : 1), st.tg) === st.tg) ok++; } return ok / N; }
function pOK(st, me, N, mod) { let ok = 0; for (let i = 0; i < N; i++) { let [hs, dk] = sampleView(st, me); let t = st.t; if (mod) { const r = mod(hs, dk); if (!r) continue; t = r.t ?? t; } if (roll(hs, dk, t, st.k, st.w, st.tg) === st.tg) ok++; } return ok / N; }
// moce: kolor 0 ♣ dobierz tyle, ile masz trefli; 1 ♦ dobierz 2, odrzuc 2; 2 ♥ odrzuc wszystkie atu; 3 ♠ zamiana wladcy z nieodwiedzonym krolestwem
function disc2(h, t, need) { // odrzuc 2: przy duzej potrzebie najslabsze, przy malej najsilniejsze
  const v = c => R(c) + (S(c) === t ? 10 : 0); const s = h.slice().sort((a, b) => v(a) - v(b)); const n = h.length; const k = need; // ile jeszcze wygrac
  const drop = k >= n - 2 ? s.slice(0, 2) : k <= 1 ? s.slice(-2) : [s[0], s[n - 1]]; for (const c of drop) h.splice(h.indexOf(c), 1); return drop; }
function effect(suit, hs, dk, me, t, st, swapT) { // zmienia hs/dk w miejscu; zwraca {t} albo null gdy nie da sie
  const h = hs[me];
  if (suit === 0) { const n = h.filter(c => S(c) === 0).length; if (!n) return null; for (let i = 0; i < n && dk.length; i++) h.push(dk.shift()); return {}; }
  if (suit === 1) { if (dk.length < 2) return null; h.push(dk.shift(), dk.shift()); disc2(h, t, st.tg - st.w); return {}; }
  if (suit === 2) { const tr = h.filter(c => S(c) === t); if (!tr.length) return null; for (const c of tr) h.splice(h.indexOf(c), 1); return {}; }
  if (suit === 3) { if (swapT === undefined || swapT === t) return null; return { t: swapT }; }
}
function visit(H, D, t, tg, pow, st0) {
  // pow: {J:[bool x4] dostepne J, W:[licznik x4] moce wladcow}, st0.others: atu nieodwiedzonych (do ♠)
  const st = { H, D, t, tg, w: 0, k: 0 };
  while (st.H.some(h => h.length) && st.D.length) {
    const me = st.k % NP;
    // moce przed debata (moze kilka po kolei)
    for (let loop = 0; loop < 4; loop++) {
      const base = pOK(st, me, O.N); let best = null, bv = base;
      for (let s = 0; s < 4; s++) {
        const srcs = []; if (O.J && pow.J[s]) srcs.push('J'); if (O.W && pow.W[s] > 0) srcs.push('W'); if (!srcs.length) continue;
        const tgts = s === 3 ? [...new Set(st0.others())].filter(x => x !== st.t) : [undefined];
        for (const sw of tgts) { const v = pOK(st, me, O.N, (hs, dk) => effect(s, hs, dk, me, st.t, st, sw)); const src = srcs[0], th = src === 'J' ? O.th : O.thw; if (v > bv + th) { bv = v; best = { s, src, sw }; } }
      }
      if (!best) break;
      const r = effect(best.s, st.H, st.D, me, st.t, st, best.sw); if (r && r.t !== undefined) { st0.swap(st.t, r.t); st.t = r.t; }
      if (best.src === 'J') pow.J[best.s] = false; else pow.W[best.s]--; USE[best.src + best.s] = (USE[best.src + best.s] || 0) + 1;
    }
    if (!st.D.length) break;
    let inv = false; if (pow.F > 0) { const a = pOK(st, me, O.N * 2), b = pOKf(st, me, O.N * 2); if (b > a + .1) { inv = true; pow.F--; USE.F = (USE.F || 0) + 1; } }
    const l = st.D.shift(); let won = false;
    for (let i = 0; i < NP; i++) {
      const p = (st.k + i) % NP, h = st.H[p]; if (!h.length) continue; const L = lg(h, l); let c = L[0];
      if (L.length > 1) { const sc = L.map(() => 0);
        for (let n = 0; n < O.N; n++) { const [hs, dk] = sampleView(st, p); L.forEach((x, j) => { const h3 = hs.map(y => y.slice()); h3[p].splice(h3[p].indexOf(x), 1); let ww = won || beats(x, l, st.t); for (let q = i + 1; q < NP; q++) { const pp = (st.k + q) % NP; if (!h3[pp].length) continue; const cc = pol(h3[pp], l, st.t, inv ? st.tg - st.w <= 0 : st.tg - st.w > 0, ww); h3[pp].splice(h3[pp].indexOf(cc), 1); ww = ww || beats(cc, l, st.t); } if (roll(h3, dk, st.t, st.k + 1, st.w + ((inv ? !ww : ww) ? 1 : 0), st.tg) === st.tg) sc[j]++; }); }
        let b = 0; for (let j = 1; j < L.length; j++) if (sc[j] > sc[b]) b = j; c = L[b]; }
      h.splice(h.indexOf(c), 1); won = won || beats(c, l, st.t);
    }
    if (inv ? !won : won) st.w++; st.k++;
  }
  return st.w === tg;
}
const USE = {};
function game() {
  const rul = E.shuffle([0, 0, 1, 1, 2, 2, 3, 3]); // kolor wladcy krolestwa 1..8
  const left = [1, 2, 3, 4, 5, 6, 7, 8]; let got = 0, miss = 0; const pow = { J: [1, 1, 1, 1], W: [0, 0, 0, 0], F: 0 }, cap = [0, 0, 0, 0]; let v = 0;
  while (left.length) {
    const D = E.shuffle(FULL.slice()); const H = []; for (let p = 0; p < NP; p++) H.push(D.splice(0, 8));
    // wybor krolestwa: szansa bez mocy, z lekka premia za trudne skrajne, gdy jeszcze sa moce
    const me = v % NP; let best = -1, bk = null;
    for (const kn of left) { const st = { H, D, t: rul[kn - 1], tg: kn, w: 0, k: 0 }; const p = pOK(st, me, 40); if (p > best) { best = p; bk = kn; } }
    v++;
    pow.J = [1, 1, 1, 1]; if (O.WV === 'visit') { pow.W = cap.map((x, i) => O.HF && i === 2 ? 0 : x); pow.F = O.HF ? cap[2] : 0; }
    const others = () => left.filter(x => x !== bk).map(x => rul[x - 1]);
    const swap = (a, b) => { const j = left.find(x => x !== bk && rul[x - 1] === b); rul[j - 1] = a; rul[bk - 1] = b; };
    const ok = visit(H, D, rul[bk - 1], bk, pow, { others, swap });
    left.splice(left.indexOf(bk), 1); TRY[bk] = (TRY[bk] || 0) + 1;
    if (ok) { got++; const su = rul[bk - 1]; cap[su]++; if (O.HF && su === 2) pow.F++; else pow.W[su]++; HIT[bk] = (HIT[bk] || 0) + 1; } else { miss++; if (miss > O.miss) break; }
  }
  return [got, got + (O.WV === 'visit' ? cap.reduce((a, b) => a + b, 0) : pow.W.reduce((a, b) => a + b, 0) + pow.F)];
}
const HIT = {}, TRY = {};
E.setSeed(+(process.env.SEED || 11));
const N = +A[2], hist = {}; let sc = 0;
for (let g = 0; g < N; g++) { const [k, s] = game(); hist[k] = (hist[k] || 0) + 1; sc += s; }
let a = 0; const out = []; for (let k = 8; k >= 1; k--) { a += hist[k] || 0; out.push(k + '+:' + (100 * a / N).toFixed(0)); }
console.log('emissary', MODE, JSON.stringify(O), out.join(' '), 'wynik sr', (sc / N).toFixed(1), '| trafienia wg celu', Object.keys(TRY).map(k => k + ':' + (100 * (HIT[k] || 0) / TRY[k]).toFixed(0) + '%(' + TRY[k] + ')').join(' '), '| uzycia/gre', Object.entries(USE).sort().map(([k, v]) => k + ' ' + (v / N).toFixed(2)).join(' '));
