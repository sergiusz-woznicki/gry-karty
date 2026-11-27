// Ninety-Nine solo/koop, Spades solo/koop 2, MiniBridge solo, polowki/draft
// node reszta.js nn N solo|koop3 X|h ; spades N solo|koop2 X|h ; mini N X|h ; draft N ; polowki N
const E = require('./engine.js'), So = require('./solo.js'), C = require('./comp.js'); const { S, R } = E;
const hc = h => h.reduce((a, c) => a + Math.max(0, R(c) - 10), 0), avg = a => a.reduce((x, y) => x + y, 0) / a.length;
function base(o) { const n = o.own.length; return { n, dead: [], tricks: [0, 0, 0, 0], trick: [], done: 0, voids: o.own.map(() => [0, 0, 0, 0]), K: 99, declTeam: 0, sharedCols: [], P: { ...So.P, lead: 'L5', greedy: 0, feed: 1 }, ...o }; }
// automa z celem: chce dopoki tricks<bid
function autoBidF(st, seat) { const t = st.team[seat]; const s2 = { ...st, K: st.autoWants ? (st.autoWants(st, t) ? 99 : -1) : st.bids[t], declTeam: t }; return So.autoF(s2, seat); }
function rollAll(st) { while (st.done < st.T) { const s = st.turn; E.applyCard(st, s, st.own[s] ? autoBidF(st, s) : E.heur(st, s)); } }
// determinizacja: kazda automa ma wlasne kolumny
function det(st, seat) {
  const c = E.cloneSt({ ...st, sharedCols: [] }); c.cols = st.cols.map(x => x && x.map(y => y.slice())); const pool = st.dead.slice();
  for (let i = 0; i < st.n; i++) { if (i === seat) continue; if (st.own[i]) for (const col of st.cols[i]) for (let k = 1; k < col.length; k++) pool.push(col[k]); else if (!(st.open && st.open[i])) pool.push(...st.hands[i]); }
  E.shuffle(pool); let p = 0;
  for (let i = 0; i < st.n; i++) { if (i === seat) continue; if (st.own[i]) { for (const col of c.cols[i]) for (let k = 1; k < col.length; k++) col[k] = pool[p++]; } else if (!(st.open && st.open[i])) c.hands[i] = st.hands[i].map(() => pool[p++]); }
  return c;
}
function mc(st, seat, N, util) {
  const L = E.legal(st.hands[seat], st.trick.length ? S(st.trick[0].c) : -1); if (L.length === 1) return L[0]; const tot = L.map(() => 0);
  for (let n = 0; n < N; n++) { const d = det(st, seat); L.forEach((c, i) => { const x = E.cloneSt({ ...d, sharedCols: [] }); x.cols = d.cols.map(q => q && q.map(y => y.slice())); E.applyCard(x, seat, c); rollAll(x); tot[i] += util(x); }); }
  let b = 0; tot.forEach((t, i) => { if (t > tot[b]) b = i; }); return L[b];
}
function play(st, type, util, N) { while (st.done < st.T) { const s = st.turn; E.applyCard(st, s, st.own[s] ? autoBidF(st, s) : type === 'X' ? mc(st, s, N || 14, z => util(z, s)) : E.heur(st, s)); } }
const col = (h, n) => { const c = []; for (let i = 0; i < n; i++) c.push([]); h.forEach((x, i) => c[i % n].push(x)); return c.filter(x => x.length); };
// ---- NINETY-NINE: odlozenie 3 kart = zapowiedz (♦0 ♠1 ♥2 ♣3); kolory w silniku 0=♣ 1=♦ 2=♥ 3=♠
const BV = [3, 0, 2, 1];
function nnBid(hand, trump) { // prosta: oszacuj lewy z 9 kart, wybierz 3 karty o dobrej sumie, zostaw skrajne
  const v = c => { const r = R(c); return S(c) === trump ? (r >= 12 ? .95 : r >= 9 ? .6 : .4) : r === 14 ? .8 : r === 13 ? .5 : r === 12 ? .25 : r === 11 ? .1 : 0; };
  let best = null, bs = -1e9; const n = hand.length;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) { const b = BV[S(hand[i])] + BV[S(hand[j])] + BV[S(hand[k])]; let e = 0, sure = 0; hand.forEach((c, q) => { if (q !== i && q !== j && q !== k) { e += v(c); sure += Math.abs(v(c) - .5); } }); const s = -Math.abs(e - b) * 2 + sure; if (s > bs) { bs = s; best = [i, j, k, b]; } }
  return { bid: best[3], keep: hand.filter((_, q) => q !== best[0] && q !== best[1] && q !== best[2]), out: best.slice(0, 3).map(q => hand[q]) };
}
function nn(N, mode, type, autoBid, ncol) {
  const hit = [0, 0, 0], tot = [0, 0, 0], succ = {}; let ser = [];
  for (let g = 0; g < N; g++) {
    const d = E.shuffle(E.deck(6)); const trump = [4, 1, 3, 2, 0][g % 5]; const H = [d.slice(0, 12), d.slice(12, 24), d.slice(24)];
    const bids = [], hands = [], cols = [], own = mode === 'solo' ? [0, 1, 1] : mode === 'koop2' ? [0, 0, 1] : [0, 0, 0]; let dead = [];
    for (let p = 0; p < 3; p++) { if (own[p]) { const h = H[p].slice(0, 9); dead.push(...H[p].slice(9)); bids.push(autoBid); cols.push(col(h, ncol || 3)); hands.push(null); } else { const b = nnBid(H[p], trump); bids.push(b.bid); hands.push(b.keep); cols.push(null); dead.push(...b.out); } }
    const st = base({ own, team: [0, 1, 2], hands, cols, trump, bids, T: 9, turn: g % 3, dead }); st.tricks = [0, 0, 0];
    const util = (z, s) => mode === 'solo' ? (z.tricks[0] === bids[0] ? 30 : 0) - [1, 2].filter(q => z.tricks[q] === bids[q]).length * 5 + z.tricks[0] : [0, 1, 2].filter(q => !own[q] && z.tricks[q] === bids[q]).length;
    play(st, type, util, 14); const ok = [0, 1, 2].map(q => st.tricks[q] === bids[q]), n = ok.filter(Boolean).length; ok.forEach((o, q) => { if (o) hit[q]++; tot[q] += st.tricks[q] + (o ? [0, 30, 20, 10][n] : 0); }); const hn = ok.filter((o, q) => o && !own[q]).length; succ[hn] = (succ[hn] || 0) + 1; ser.push([hn, ...[0, 1, 2].map(q => st.tricks[q] + (ok[q] ? [0, 30, 20, 10][n] : 0))]);
  }
  // serie 9 rozdan
  let w = 0; const sums = []; for (let i = 0; i < 5000; i++) { const t = [0, 0, 0, 0]; for (let k = 0; k < 9; k++) { const z = ser[(E.rnd() * N) | 0]; z.forEach((x, q) => t[q] += x); } if (t[1] > t[2] && t[1] > t[3]) w++; sums.push(t[0]); }
  sums.sort((a, b) => b - a);
  console.log('ninety-nine', mode, type, 'automa zapowiada', autoBid, 'kolumn', ncol || 3, 'trafienia', hit.map(x => (100 * x / N).toFixed(0) + '%').join(' '), 'pkt/rozd', tot.map(x => (x / N).toFixed(1)).join(' '), 'wygrana serii 9:', (w / 50).toFixed(0) + '%', 'trafien graczy na rozdanie', JSON.stringify(succ), 'suma trafien w 9 rozd: 25%/50%/75%', sums[1250], sums[2500], sums[3750]);
}
// ---- SPADES: solo = G + 3 automy? solo: G-partner automa (kolumny odkryte wam) ; koop2: G1,G2 vs A,A
function spBid(h) { let e = 0; const cnt = [0, 0, 0, 0]; h.forEach(c => cnt[S(c)]++); for (const c of h) { if (S(c) === 3) e += R(c) >= 12 ? 1 : R(c) >= 10 ? .6 : 0; else e += R(c) === 14 ? .95 : R(c) === 13 ? (cnt[S(c)] > 1 && cnt[S(c)] < 6 ? .6 : .2) : R(c) === 12 && cnt[S(c)] > 2 ? .2 : 0; } e += Math.max(0, cnt[3] - 3) * .7; return Math.max(1, Math.round(e)); }
function spades(N, mode, type, rule) {
  const sc = (b, t) => t >= b ? 10 * b + (t - b) : -10 * b; const res = [], bag = [0, 0], made = [0, 0], bs = [[], []]; const reg = [];
  for (let g = 0; g < N; g++) {
    const d = E.shuffle(E.deck(2)), H = [0, 1, 2, 3].map(i => d.slice(i * 13, i * 13 + 13)); const own = mode === 'solo' ? [0, 1, 1, 1] : [0, 1, 0, 1];
    const cols = own.map((o, i) => o ? col(H[i], 4) : null);
    const ab = i => { const t = cols[i].map(c => c[0]); return rule.a + t.filter(c => R(c) >= 13 || S(c) === 3).length * rule.b; };
    const b = own.map((o, i) => o ? ab(i) : spBid(H[i])); const tb = [Math.round(b[0] + b[2]), Math.round(b[1] + b[3])];
    const st = base({ own, team: [0, 1, 0, 1], hands: own.map((o, i) => o ? null : H[i].slice()), cols, trump: 3, bids: tb, T: 13, turn: g % 4 }); st.tricks = [0, 0];
    st.autoWants = (z, t) => z.tricks[t] < z.bids[t] || z.tricks[1 - t] < z.bids[1 - t] && t === 1; // chce poki nie ma swojego albo moze wywrocic graczy
    const val = t => sc(tb[0], t[0]) - sc(tb[1], t[1]) - 9 * Math.max(0, t[0] - tb[0]) + 9 * Math.max(0, t[1] - tb[1]);
    play(st, type, z => val(z.tricks), 10); const t = st.tricks; for (const i of [1, 3]) if (own[i]) reg.push([cols[i].length, t[1]]);
    res.push([sc(tb[0], t[0]), sc(tb[1], t[1]), Math.max(0, t[0] - tb[0]), Math.max(0, t[1] - tb[1])]); [0, 1].forEach(q => { if (t[q] >= tb[q]) made[q]++; bs[q].push(tb[q]); });
  }
  let w = 0, len = 0; for (let i = 0; i < 3000; i++) { const s = [0, 0], bg = [0, 0]; let n = 0; while (s[0] < 300 && s[1] < 300 && n < 40) { const z = res[(E.rnd() * N) | 0]; for (const q of [0, 1]) { s[q] += z[q]; bg[q] += z[2 + q]; if (bg[q] >= 10) { bg[q] -= 10; s[q] -= 100; } } n++; } w += s[0] > s[1] ? 1 : 0; len += n; }
  console.log('spades', mode, type, JSON.stringify(rule), 'zapowiedz sr', avg(bs[0]).toFixed(1), avg(bs[1]).toFixed(1), 'wykonane', made.map(x => (100 * x / N).toFixed(0) + '%').join(' '), 'pkt', avg(res.map(z => z[0])).toFixed(0), avg(res.map(z => z[1])).toFixed(0), 'nadrobki', avg(res.map(z => z[2])).toFixed(1), avg(res.map(z => z[3])).toFixed(1), 'wygrane do 300', (w / 30).toFixed(0) + '%', (len / 3000).toFixed(1) + ' rozd');
}
// ---- MINIBRIDGE solo: S+N (N odkryty) przeciw E,W z kolumn; kontrakt wybrany po obejrzeniu obu rak i wierzchow
function mini(N, type, koop) { // koop: N gra drugi gracz, nie widzi reki S
  const game = [11, 11, 10, 10, 9]; const PB = process.env.MB_SC === 'pb', LOW = +(process.env.MB_LOW || 2), TT = LOW === 7 ? 8 : 13;
  const pt0 = (s, lv, t) => { const need = lv ? game[s] : 7; if (t < need) return -50 * (need - t); const x = t - 6; return (s < 2 ? 20 * x : 30 * x) + (s === 4 ? 10 : 0) + (lv ? 300 : 50); };
  const ptPB = (s, K, t) => t === K ? 2 * K : t > K ? K - 2 * (t - K) : -4 * (K - t); // obroncy dostaja; tu: wynik rozgrywajacego minus obroncy
  const pt = PB ? ptPB : pt0; const LV = PB ? (TT === 8 ? [5, 6, 7, 8] : [7, 8, 9, 10, 11, 12, 13]) : [0, 1];
  const out = [], cnt = { czesc: 0, dograna: 0, wpadka: 0 };
  for (let g = 0; g < N; g++) {
    let H, p; do { const d = E.shuffle(E.deck(LOW)); H = [0, 1, 2, 3].map(i => d.slice(i * TT, i * TT + TT)); p = hc(H[0]) + hc(H[2]); } while (p === 20); if (p < 20) H = [H[1], H[2], H[3], H[0]];
    const cols = [null, col(H[1], 4), null, col(H[3], 4)]; const mk = s => { const st = base({ own: [0, 1, 0, 1], team: [0, 1, 0, 1], hands: [H[0].slice(), null, H[2].slice(), null], cols: cols.map(c => c && c.map(x => x.slice())), trump: s, bids: [99, 99], T: TT, turn: 1, open: [1, 0, 1, 0] }); st.tricks = [0, 0]; st.autoWants = () => true; return st; };
    let best = -1e9, bs = 0, bl = 0; for (let s = 0; s < 5; s++) { const tr = []; for (let i = 0; i < (type === 'X' ? 16 : 6); i++) { const st = det(mk(s), 0); rollAll(st); tr.push(st.tricks[0]); } for (const l of LV) { const v = avg(tr.map(t => pt(s, l, t))); if (v > best) { best = v; bs = s; bl = l; } } }
    const st = mk(bs); if (koop) st.open = [0, 0, 1, 0]; play(st, type, z => pt(bs, bl, z.tricks[0]) + z.tricks[0], 8); const v = pt(bs, bl, st.tricks[0]); out.push(v); cnt[v < 0 ? 'wpadka' : (PB ? st.tricks[0] === bl : bl) ? 'dograna' : 'czesc']++;
  }
  const s8 = []; for (let i = 0; i < 4000; i++) { let t = 0; for (let k = 0; k < 8; k++) t += out[(E.rnd() * N) | 0]; s8.push(t); } s8.sort((a, b) => b - a);
  console.log('minibridge ' + (koop ? 'koop 2 os' : 'solo'), type, JSON.stringify(cnt), 'pkt/rozd', avg(out).toFixed(1), 'sd', Math.sqrt(avg(out.map(x => (x - avg(out)) ** 2))).toFixed(1), 'suma 8 rozdan: 25%/50%/75%', s8[1000], s8[2000], s8[3000]);
}
// ---- DRAFT 16 i POLOWKI (druga polowa): pelna informacja
function draft(N, alt) {
  const diff = [], decl = [0, 0]; const P = [];
  for (let g = 0; g < N; g++) {
    const d = E.shuffle(E.deck(7)).slice(0, 16), H = [[], []]; const ord = alt === 'waz' ? [0, 1, 1, 0] : alt === 'abba' ? [0, 1, 1, 0, 1, 0, 0, 1] : [0, 1];
    for (let k = 0; k < 16; k++) { const p = ord[k % ord.length], cnt = [0, 0, 0, 0]; H[p].forEach(c => cnt[S(c)]++); let b = 0, bv = -1; d.forEach((c, i) => { const v = R(c) + cnt[S(c)] * 1.2 + (R(c) === 14 ? 2 : 0); if (v > bv) { bv = v; b = i; } }); H[p].push(d.splice(b, 1)[0]); }
    const r = C.playDeal(['X', 'X'], H, [], 8, 4, C.SC.P11, 1, 12); diff.push(r.p[0] - r.p[1]); P.push(r.p); if (r.a) decl[r.a.decl]++;
  }
  console.log('draft', alt, 'przewaga pierwszego', avg(diff).toFixed(2), 'sd', Math.sqrt(avg(diff.map(x => x * x))).toFixed(1), 'rozgrywa 1./2.', decl.join('/'), 'pkt', avg(P.map(p => p[0])).toFixed(1), avg(P.map(p => p[1])).toFixed(1));
}
function polowki(N, t0, t1) { // druga polowa: X pamieta (dead=[]), n nie
  const a = [], b = []; for (let g = 0; g < N; g++) { const d = E.shuffle(E.deck(7)); const r = C.playDeal([t0, t1], [d.slice(0, 8), d.slice(8, 16)], d.slice(16), 8, 4, C.SC.P11, g & 1, 16); a.push(r.p[0] - r.p[1]); const r2 = C.playDeal([t0, t1], [d.slice(16, 24), d.slice(24)], t0 === 'X' ? [] : d.slice(0, 16), 8, 4, C.SC.P11, 1 - (g & 1), 16); b.push(r2.p[0] - r2.p[1]); }
  console.log('polowki', t0, t1, 'polowa 1 (ciemna):', avg(a).toFixed(2), 'polowa 2 (z pamiecia):', avg(b).toFixed(2));
}
if (require.main === module) {
  const a = process.argv; E.setSeed(9);
  if (a[2] === 'nn') nn(+a[3], a[4], a[5], +a[6] || 3, +a[7]);
  if (a[2] === 'spades') spades(+a[3], a[4], a[5], { a: +(a[6] || 2), b: +(a[7] || 1) });
  if (a[2] === 'mini') mini(+a[3], a[4], a[5] === 'koop');
  if (a[2] === 'draft') draft(+a[3], a[4]);
  if (a[2] === 'polowki') polowki(+a[3], a[4], a[5]);
}
