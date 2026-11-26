// Tysiac 3 os (24 karty, musik 3) i 2 os (po 10, dwa musiki po 2; NP=2 w opcjach: {"np":2}). node tysiac.js tryb N [opcje JSON]
// tryby: meld (koszt ujawnienia i wartosc meldunku), partia (mocny vs slabi do 1000), los (korelacja), oczka (wersja bez oczek)
// karta = kolor*8 + r; r: 0=9 1=J 2=Q 3=K 4=10 5=A; kolory 0 pik 1 trefl 2 karo 3 kier (meldunek 40 60 80 100)
const E = require('./engine.js');
let PTS = [0, 2, 3, 4, 10, 11], MELD = [40, 60, 80, 100], B0 = 100, ST = 10, CAP = 120, SC = 1, GOAL = 1000; const NAME = '9JQKTA';
const S = c => c >> 3, Rk = c => c & 7, P = c => PTS[Rk(c)];
const cs = c => NAME[Rk(c)] + '♠♣♦♥'[S(c)];
let NP = 3; const EVC = { 3: [-50, 26.4, 8.1, 0.8, 10.1], 2: [28, 18, 7, 0.7, 2] };
let O = { samples: 14, aware: 1, pol: ['P', 'P', 'P'], mpol: ['now', 'now', 'now'], score: 'oczka', bid: ['dobry', 'dobry', 'dobry'] };

// ---- reguly lewy: kolor, przebicie, atu ----
function legal(h, tr, trump) {
  if (!tr.length) return h;
  const led = S(tr[0].c);
  const top = winner(tr, trump);
  const f = h.filter(c => S(c) === led);
  if (f.length) {
    if (S(top.c) === led) { const hi = f.filter(c => Rk(c) > Rk(top.c)); if (hi.length) return hi; }
    return f;
  }
  if (trump >= 0) { const t = h.filter(c => S(c) === trump); if (t.length) { if (S(top.c) === trump) { const hi = t.filter(c => Rk(c) > Rk(top.c)); if (hi.length) return hi; } return t; } }
  return h;
}
function winner(tr, trump) { let w = tr[0]; for (const t of tr) { if (t === w) continue; if (S(t.c) === S(w.c) ? Rk(t.c) > Rk(w.c) : S(t.c) === trump) w = t; } return w; }
const hasM = (h, s) => h.includes(s * 8 + 2) && h.includes(s * 8 + 3);

// stan: h[3], trump, tr, lead, pts[3], meld[3], took[3], decl, known (karta->gracz, jawne), void[3][4], played
function cloneSt(st) { return { h: st.h.map(x => x.slice()), trump: st.trump, gone: st.gone, tr: st.tr.slice(), turn: st.turn, pts: st.pts.slice(), meld: st.meld.slice(), took: st.took.slice(), decl: st.decl, n: st.n, first: st.first }; }
// ruch: {c, m} m=1 meldunek
function moves(st, p, mp) {
  const L = legal(st.h[p], st.tr, st.trump), out = [];
  for (const c of L) {
    out.push({ c, m: 0 });
    if (!st.tr.length && !st.first && st.took[p] && (Rk(c) === 2 || Rk(c) === 3) && hasM(st.h[p], S(c)) && mp !== 'never') out.push({ c, m: 1 });
  }
  return out;
}
function play(st, p, mv) {
  const h = st.h[p]; h.splice(h.indexOf(mv.c), 1);
  if (mv.m) { st.meld[p] += MELD[S(mv.c)]; st.trump = S(mv.c); }
  st.tr.push({ p, c: mv.c });
  if (st.tr.length === NP) {
    const w = winner(st.tr, st.trump);
    for (const t of st.tr) st.pts[w.p] += P(t.c);
    st.took[w.p]++; st.turn = w.p; st.tr = []; st.first = 0; st.n++;
  } else st.turn = (p + 1) % NP;
}
const team = (st, p) => p === st.decl ? 0 : 1;

// ---- gracz heurystyczny (tez do rozgrywek w Monte Carlo) ----
function heur(st, p, mp) {
  const M = moves(st, p, mp);
  if (M.length === 1) return M[0];
  const trump = st.trump, h = st.h[p];
  if (!st.tr.length) {
    // meldunek od razu, jesli wolno (polityka 'now'), 'late' gdy zostaly <=4 karty
    const ml = M.filter(m => m.m);
    if (ml.length && (mp === 'now' || (mp === 'late' && h.length <= 4))) { ml.sort((a, b) => MELD[S(b.c)] - MELD[S(a.c)]); return ml.find(m => Rk(m.c) === 3) || ml[0]; }
    // as, potem 10 przy asie wyszlym, potem najnizsza z najdluzszego
    const nm = M.filter(m => !m.m && !(Rk(m.c) >= 2 && Rk(m.c) <= 3 && hasM(h, S(m.c)) && mp !== 'never'));
    const pool = nm.length ? nm : M.filter(m => !m.m);
    const ace = pool.filter(m => Rk(m.c) === 5 && S(m.c) !== trump); if (ace.length) return ace[0];
    const tA = pool.filter(m => Rk(m.c) === 5); if (tA.length && st.decl === p) return tA[0];
    let b = pool[0], bv = 1e9; for (const m of pool) { const v = P(m.c) * 2 + (S(m.c) === trump ? 30 : 0) - h.filter(c => S(c) === S(m.c)).length; if (v < bv) { bv = v; b = m; } } return b;
  }
  const w = winner(st.tr, trump), mate = team(st, w.p) === team(st, p);
  const W = M.filter(m => winner(st.tr.concat([{ p, c: m.c }]), trump).p === p);
  const last = st.tr.length === 2;
  if (mate && (last || Rk(w.c) === 5 || S(w.c) === trump)) { let b = M[0], bv = -1; for (const m of M) { const v = P(m.c) - (S(m.c) === trump ? 20 : 0) - (hasM(h, S(m.c)) && Rk(m.c) >= 2 && Rk(m.c) <= 3 ? 15 : 0); if (v > bv) { bv = v; b = m; } } return b; } // dorzuc pelne
  if (W.length) { if (last) { let b = W[0]; for (const m of W) if (P(m.c) < P(b.c) || (P(m.c) === P(b.c) && S(b.c) === trump && S(m.c) !== trump)) b = m; return b; } let b = W[0]; for (const m of W) if (Rk(m.c) > Rk(b.c)) b = m; return b; }
  let b = M[0], bv = 1e9; for (const m of M) { const v = P(m.c) + (S(m.c) === trump ? 15 : 0) + (hasM(h, S(m.c)) && Rk(m.c) >= 2 && Rk(m.c) <= 3 ? 15 : 0); if (v < bv) { bv = v; b = m; } } return b;
}

// ---- wynik rozdania z punktu widzenia rozgrywajacego ----
function declVal(st, K) { const t = st.pts[st.decl] + st.meld[st.decl]; return t >= K ? K : -K; }
function oczkaV(st, K) { return declVal(st, K); }

// ---- Monte Carlo: losuj nieznane karty zgodnie z wiedza gracza p ----
function sample(st, p, info) {
  const unk = info.hidden.filter(c => !st.gone.has(c)), need = Array(NP).fill(0), fixed = [...Array(NP)].map(() => []);
  for (let q = 0; q < NP; q++) if (q !== p) {
    for (const c of st.h[q]) { const k = info.known.get(c); if (k === q) fixed[q].push(c); else unk.push(c); }
    need[q] = st.h[q].length - fixed[q].length;
  }
  for (let tries = 0; tries < 60; tries++) {
    E.shuffle(unk); const H = st.h.map(x => x.slice());
    let i = 0, ok = true;
    for (let q = 0; q < NP; q++) if (q !== p) { H[q] = fixed[q].concat(unk.slice(i, i + need[q])); i += need[q]; if (H[q].some(c => info.void[q][S(c)])) ok = false; }
    if (ok || tries === 59) { const s2 = cloneSt(st); s2.h = H; return s2; }
  }
}
function rollout(st, K, mpol) { while (st.h.some(x => x.length)) play(st, st.turn, heur(st, st.turn, mpol[st.turn])); return st; }
function mcMove(st, p, K, info, mpol) {
  const M = moves(st, p, mpol[p]);
  if (M.length === 1) return M[0];
  const sc = M.map(() => 0);
  for (let k = 0; k < O.samples; k++) {
    const s0 = sample(st, p, info);
    M.forEach((m, i) => { const s = cloneSt(s0); play(s, p, m); rollout(s, K, mpol); const v = declVal(s, K) + (s.pts[s.decl] + s.meld[s.decl]) * .05 * SC; const own = s.pts[p] + s.meld[p]; sc[i] += (p === st.decl ? v : -v + own * .03 * SC); });
  }
  let b = 0; for (let i = 1; i < M.length; i++) if (sc[i] > sc[b]) b = i; return M[b];
}

// ---- wycena reki do licytacji (dobra: z regresji, slaba: zgrubna) ----
function evalHand(h) { // regresja: oczka+meldunki rozgrywajacego po musiku z 7 kart przed (blad ok. 34)
  let A = 0, T = 0, m = 0; const cnt = [0, 0, 0, 0];
  for (const c of h) { cnt[S(c)]++; if (Rk(c) === 5) A++; if (Rk(c) === 4) T++; }
  for (let s = 0; s < 4; s++) if (hasM(h, s)) m += MELD[s];
  const c = EVC[NP];
  return (c[0] + c[1] * A + c[2] * T + c[3] * m * SC + c[4] * Math.max(...cnt)) / SC;
}
function weakEval(h) { let v = 0; for (const c of h) v += P(c); for (let s = 0; s < 4; s++) if (hasM(h, s)) v += MELD[s]; return v + 20 / SC; }

// ---- rozdanie ----
function deal(o, dealer) {
  const d = E.shuffle([...Array(24).keys()].map(i => ((i / 6) | 0) * 8 + i % 6));
  const nh = NP === 3 ? 7 : 10;
  const h = [...Array(NP)].map((_, p) => d.slice(p * nh, p * nh + nh)), rest = d.slice(NP * nh);
  const pre = h.map(x => x.slice());
  // licytacja: pierwszy po rozdajacym musi 100
  const ev = h.map((x, p) => o.bid[p] === 'dobry' ? evalHand(x) - (o.margin ?? 15) / SC : o.bid[p] === 'sredni' ? evalHand(x) + 10 / SC : weakEval(x) + 25 / SC);
  let cur = B0, who = (dealer + 1) % NP; const act = Array(NP).fill(1);
  let p = (who + 1) % NP, guard = 0;
  while (act.filter(x => x).length > 1 && guard++ < 60) {
    if (act[p] && p !== who) {
      const canHigh = [0, 1, 2, 3].some(s => hasM(h[p], s));
      const lim = Math.floor(ev[p] / ST) * ST;
      if (cur + ST <= lim && (cur + ST <= CAP || canHigh)) { cur += ST; who = p; } else act[p] = 0;
    }
    p = (p + 1) % NP;
  }
  const decl = o.force ? 0 : who; if (o.force) cur = o.fk || B0;
  const known = new Map(), dead = []; // dead: {c, to: zbior graczy, ktorzy wiedza}
  let mus, disc = 0;
  const give = c => P(c) + (hasM(h[decl], S(c)) && (Rk(c) === 2 || Rk(c) === 3) ? 50 : 0) + (Rk(c) === 5 ? 40 : 0);
  if (NP === 3) {
    mus = rest; h[decl].push(...mus);
    for (const c of mus) known.set(c, decl);
    for (const q of [(decl + 1) % 3, (decl + 2) % 3]) { let b = h[decl][0]; for (const c of h[decl]) if (give(c) < give(b)) b = c; h[decl].splice(h[decl].indexOf(b), 1); h[q].push(b); }
  } else {
    // 2 os: rozgrywajacy bierze jeden z dwoch musikow w ciemno, pokazuje, odklada 2 karty (liczy je sobie); drugi musik nietkniety
    const k = E.rnd() < .5 ? 0 : 2; mus = rest.slice(k, k + 2); const other = rest.slice(2 - k, 4 - k);
    h[decl].push(...mus); for (const c of mus) known.set(c, decl);
    for (const c of other) dead.push({ c, to: [] });
    for (let t = 0; t < 2; t++) { let b = h[decl][0]; for (const c of h[decl]) if (give(c) < give(b)) b = c; h[decl].splice(h[decl].indexOf(b), 1); disc += P(b); dead.push({ c: b, to: [decl], mus: mus.includes(b) }); }
  }
  // podwyzszenie: gdy wycena po musiku duzo wyzsza
  let K = cur; const e2 = (o.bid[decl] === 'dobry' ? evalHand(h[decl]) - 25 / SC : weakEval(h[decl]));
  if (!o.force && e2 - 15 / SC > K) K = Math.min(Math.floor((e2 - 15 / SC) / ST) * ST, 360 / SC);
  return { h, decl, K, known, mus, dead, disc, pre };
}
function playDeal(o, dealer) {
  const D = deal(o, dealer);
  const z = () => Array(NP).fill(0);
  const st = { h: D.h, trump: -1, gone: new Set(), tr: [], turn: D.decl, pts: z(), meld: z(), took: z(), decl: D.decl, n: 0, first: 1 };
  st.pts[D.decl] += D.disc;
  const infos = [...Array(NP)].map(p => ({ known: new Map(), void: [...Array(NP)].map(() => [0, 0, 0, 0]), hidden: [] }));
  // karty poza gra: kto ich nie widzial, losuje je razem z rekami przeciwnikow (musik pokazany: wiadomo, ze u rozgrywajacego albo odlozony)
  for (let p = 0; p < NP; p++) for (const x of D.dead) if (!x.to.includes(p)) infos[p].hidden.push(x.c);
  for (let p = 0; p < NP; p++) for (const [c, q] of D.known) if (st.h[q].includes(c)) infos[p].known.set(c, q); // musik widza wszyscy
  const h0 = st.h.map(x => x.slice());
  const stat = { melds: 0, meldPts: 0 };
  while (st.h[0].length) {
    const p = st.turn;
    const mv = o.pol[p] === 'P' ? mcMove(st, p, D.K, infos[p], o.mpol) : heur(st, p, o.mpol[p]);
    const led = st.tr.length ? S(st.tr[0].c) : -1;
    if (mv.m) { stat.melds++; stat.meldPts += MELD[S(mv.c)]; const other = S(mv.c) * 8 + (Rk(mv.c) === 2 ? 3 : 2); for (let q = 0; q < NP; q++) if (q !== p && (o.aware || p !== st.decl)) infos[q].known.set(other, p); }
    if (led >= 0 && S(mv.c) !== led) for (let q = 0; q < NP; q++) { infos[q].void[p][led] = 1; if (st.trump >= 0 && S(mv.c) !== st.trump) infos[q].void[p][st.trump] = 1; }
    for (let q = 0; q < NP; q++) infos[q].known.delete(mv.c);
    play(st, p, mv);
  }
  const tot = st.pts.map((x, i) => x + st.meld[i]);
  const made = tot[D.decl] >= D.K;
  const score = z();
  for (let p = 0; p < NP; p++) score[p] = p === D.decl ? (made ? D.K : -D.K) : SC === 1 ? Math.round(tot[p] / 10) * 10 : tot[p];
  return { score, made, K: D.K, decl: D.decl, tot, h0, st, stat, mus: D.mus, pre: D.pre };
}

// ---- tryby ----
const a = process.argv.slice(2), mode = a[0], N = +a[1] || 200;
if (a[2]) O = { ...O, ...JSON.parse(a[2]) };
E.setSeed(+(O.seed || 7));
NP = O.np || 3;
if (O.score === 'pelne') { PTS = [0, 0, 0, 0, 1, 1]; MELD = O.mv || [3, 4, 5, 7]; B0 = O.b0 || 7; ST = 1; CAP = 8; SC = 15; GOAL = O.goal || 60; }
if (mode === 'meld') {
  // ten sam zestaw rozdan, rozne polityki rozgrywajacego / swiadomosc obroncow
  const cfg = [['meld od razu, obrona swiadoma', { mpol: ['now', 'now', 'now'], aware: 1 }], ['meld od razu, obrona nie wie', { mpol: ['now', 'now', 'now'], aware: 0 }], ['meld na koncu (4 karty)', { mpol: ['late', 'late', 'late'], aware: 1 }], ['bez meldunkow (rozgr.)', { mpol: ['never', 'never', 'never'], aware: 1 }]];
  for (const [nm, c] of cfg) {
    E.setSeed(11); let made = 0, sum = 0, md = 0, mp = 0, dpts = 0;
    for (let i = 0; i < N; i++) { const r = playDeal({ ...O, ...c }, i % NP); made += r.made; sum += r.score[r.decl]; md += r.stat.melds; mp += r.st.meld[r.decl]; dpts += r.st.pts[r.decl]; }
    console.log(nm.padEnd(32), 'kontrakt', (100 * made / N).toFixed(1) + '%', 'wynik rozgr.', (sum / N).toFixed(1), 'meld/rozd', (md / N).toFixed(2), 'pkt meld rozgr', (mp / N).toFixed(1), 'oczka z lew', (dpts / N).toFixed(1));
  }
}
if (mode === 'partia') {
  // mocny (P, dobra wycena) przeciw dwom slabym (heurystyka, zgrubna wycena): ile partii do 1000 wygrywa
  const games = N; let win = 0, deals = 0;
  for (let g = 0; g < games; g++) {
    const sc = Array(NP).fill(0); let dl = g % NP, n = 0; const seat = g % NP;
    const o = { ...O, pol: [...Array(NP).keys()].map(p => p === seat ? 'P' : (O.weakPol || 'H')), bid: [...Array(NP).keys()].map(p => p === seat ? 'dobry' : (O.weakBid || 'slaby')) };
    while (Math.max(...sc) < GOAL && n < 80) { const r = playDeal(o, dl); for (let p = 0; p < NP; p++) sc[p] += r.score[p]; dl = (dl + 1) % NP; n++; }
    let b = 0; for (let p = 1; p < NP; p++) if (sc[p] > sc[b]) b = p; if (b === seat) win++; deals += n;
  }
  console.log('mocny wygrywa', (100 * win / games).toFixed(1) + '% partii (los ' + (100 / NP).toFixed(0) + '%)', 'rozdan na partie', (deals / games).toFixed(1));
}
if (mode === 'los') {
  // trzech rownych: korelacja sily reki (oczka + meldunki na starcie, przed musikiem) z wynikiem rozdania
  const xs = [], ys = [];
  for (let i = 0; i < N; i++) { const r = playDeal(O, i % NP); for (let p = 0; p < NP; p++) { xs.push(weakEval(r.h0[p])); ys.push(r.score[p]); } }
  const m = v => v.reduce((x, y) => x + y) / v.length, mx = m(xs), my = m(ys);
  let sxy = 0, sxx = 0, syy = 0; xs.forEach((x, i) => { sxy += (x - mx) * (ys[i] - my); sxx += (x - mx) ** 2; syy += (ys[i] - my) ** 2; });
  console.log('korelacja sila reki - wynik rozdania', (sxy / Math.sqrt(sxx * syy)).toFixed(2));
}
module.exports = { playDeal, evalHand, weakEval, hasM, S, Rk, P, MELD };

if (mode === 'fit') {
  // regresja: wynik rozgrywajacego (oczka+meldunki) od cech reki przed musikiem; gra mocny (P) na wszystkich miejscach
  const X = [], Y = [];
  for (let i = 0; i < N; i++) {
    const r = playDeal({ ...O, force: 1, pol: Array(NP).fill(O.fpol || 'P') }, NP - 1);
    const h = r.pre[0]; let A = 0, T = 0, m = 0; const cnt = [0, 0, 0, 0];
    for (const c of h) { cnt[S(c)]++; if (Rk(c) === 5) A++; if (Rk(c) === 4) T++; }
    for (let s = 0; s < 4; s++) if (hasM(h, s)) m += MELD[s];
    X.push([1, A, T, m, Math.max(...cnt)]); Y.push(r.tot[0]);
  }
  const k = 5, A = [...Array(k)].map(() => Array(k + 1).fill(0));
  X.forEach((x, i) => { for (let a = 0; a < k; a++) { for (let b = 0; b < k; b++) A[a][b] += x[a] * x[b]; A[a][k] += x[a] * Y[i]; } });
  for (let c = 0; c < k; c++) { let p = c; for (let r = c + 1; r < k; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]]; for (let r = 0; r < k; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let q = c; q <= k; q++) A[r][q] -= f * A[c][q]; } }
  const b = A.map((r, i) => r[k] / r[i]);
  let e = 0; X.forEach((x, i) => { const p = x.reduce((s, v, j) => s + v * b[j], 0); e += (p - Y[i]) ** 2; });
  console.log('wsp. [stala, as, dziesiatka, meldunek, najdluzszy]', b.map(v => v.toFixed(2)).join(', '), 'blad', Math.sqrt(e / N).toFixed(1), 'sredni wynik', (Y.reduce((a, b) => a + b) / N).toFixed(1));
}
