// Pogranicze: deckbuilder na mapie 4x4, ktora jest rynkiem. node pogranicze.js N typy [opcje JSON]   typy: Xg, gg, Xr ...
// karta c: kolor s = c>>4 (0 ♣ 1 ♦ 2 ♥ 3 ♠), wartosc r = c & 15 (1..13). Mapa W x W, baza gracza 0 pod rzedem 0, gracza 1 nad rzedem W-1.
// opcje: W 4, life 4, pawns 2 (start), maxP 3, hand 5, far 7 (od tej wartosci ♣ idzie o 2), buyAdj 1 (kupno tez z sasiedniego), def 1 (obrona = wartosc pola), MC 40, siege 1 (oblezenie), baseHit 99 (od tej wartosci ♠ bije baze; 99 = nigdy), endMk 1 (koniec po talii rynku), sum 1 (♦ i ♠ zagrane razem sumuja sie), gold1 1 (do zakupu kazda inna karta +1 zloto), atk1 0 (to samo dla ataku), keep 0 (ile niezagranych kart zostaje na nastepna ture). Wypisuje tez akcje na partie.
const E = require('./engine.js');
const DEF = { W: 4, life: 4, pawns: 2, maxP: 3, hand: 5, far: 7, buyAdj: 1, def: 1, MC: 40, siege: 1, baseHit: 99, endMk: 1, trash: 1, sum: 1, keep: 0, gold1: 1, atk1: 0, diag: 0, heal: 1 }; // heal 1: ♥ moze tez dodac bazie 1 zycie (najwyzej do poczatkowego) // diag 1: ♥ moze tez ruszyc pionek o jedno pole po skosie (2: od 7 do dwoch)
const S_ = c => c >> 4, R_ = c => c & 15;
function setup(o) { const mk = []; for (let k = 0; k < 2; k++) for (let s = 0; s < 4; s++) for (let r = 3; r <= 13; r++) mk.push(s * 16 + r); E.shuffle(mk);
  const map = []; for (let i = 0; i < o.W * o.W; i++) map.push(mk.pop());
  const P = [0, 1].map(p => { const d = []; for (let s = 0; s < 4; s++) d.push(s * 16 + 1, s * 16 + 2); return { deck: E.shuffle(d), disc: [], hand: [], pawns: new Array(o.pawns).fill(-1), life: o.life }; });
  return { o, mk, map, P }; }
const clone = G => ({ o: G.o, mk: G.mk.slice(), map: G.map.slice(), P: G.P.map(p => ({ deck: p.deck.slice(), disc: p.disc.slice(), hand: p.hand.slice(), pawns: p.pawns.slice(), life: p.life, kept: (p.kept || []).slice() })) });
const row = (G, i) => Math.floor(i / G.o.W), col = (G, i) => i % G.o.W;
function nb(G, i) { const W = G.o.W, r = row(G, i), c = col(G, i), L = []; if (r > 0) L.push(i - W); if (r < W - 1) L.push(i + W); if (c > 0) L.push(i - 1); if (c < W - 1) L.push(i + 1); return L; }
const homeRow = (G, p) => p === 0 ? 0 : G.o.W - 1, enemyRow = (G, p) => homeRow(G, 1 - p);
const occ = (G, i) => { for (let p = 0; p < 2; p++) if (G.P[p].pawns.includes(i)) return p; return -1; };
function draw(G, p) { const P = G.P[p]; if (P.kept && P.kept.length) P.hand.push(...P.kept.splice(0)); while (P.hand.length < G.o.hand) { if (!P.deck.length) { if (!P.disc.length) break; P.deck = E.shuffle(P.disc); P.disc = []; } P.hand.push(P.deck.pop()); } }
// opcje jednej karty
function opts(G, p, c) { const s = S_(c), r = R_(c), o = G.o, P = G.P[p], O = G.P[1 - p], A = [];
  if (s === 0) { const steps = r >= o.far ? 2 : 1; P.pawns.forEach((x, k) => { const seen = new Set(); let fr = [x]; for (let st = 0; st < steps; st++) { const nf = []; for (const y of fr) { const ns = y < 0 ? [...Array(o.W)].map((_, j) => homeRow(G, p) * o.W + j) : nb(G, y); for (const z of ns) if (!seen.has(z) && occ(G, z) < 0) { seen.add(z); nf.push(z); } } fr = nf; } for (const z of seen) A.push(['mv', k, z]); }); }
  const combos = (s === 1 && o.gold1) || (s === 3 && o.atk1) ? subsets(P.hand.filter(h => h !== c)) : (s === 1 || s === 3) && o.sum ? subsets(P.hand.filter(h => h !== c && S_(h) === s)) : [[]];
  for (const ex of combos) { const r = R_(c) + ex.reduce((a, h) => a + (S_(h) === s && o.sum ? R_(h) : 1), 0), B = [];
  if (s === 3) { P.pawns.forEach((x, k) => { if (x < 0) return; for (const z of nb(G, x)) { const q = O.pawns.indexOf(z); if (q >= 0 && (!o.def || r >= R_(G.map[z]))) B.push(['hit', q]); } if (row(G, x) === enemyRow(G, p) && (o.baseHit <= 1 || r >= o.baseHit)) B.push(['base']); }); }
  if (s === 1) { const can = new Set(); for (const x of P.pawns) if (x >= 0) { can.add(x); if (o.buyAdj) for (const z of nb(G, x)) can.add(z); } for (const z of can) if (G.map[z] >= 0 && R_(G.map[z]) <= r) B.push(['buy', z]); }
  for (const b of B) { b.ex = ex; A.push(b); } }
  if (s === 2 && o.diag) { const W = o.W, dg = i => { const r = row(G, i), c = col(G, i), L = []; for (const dr of [-1, 1]) for (const dc of [-1, 1]) { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < W && cc >= 0 && cc < W) L.push(rr * W + cc); } return L; };
    P.pawns.forEach((x, k) => { if (x < 0) return; const seen = new Set(); let fr = [x]; for (let st = 0; st < (o.diag === 2 && r >= o.far ? 2 : 1); st++) { const nf = []; for (const y of fr) for (const z of dg(y)) if (!seen.has(z) && occ(G, z) < 0) { seen.add(z); nf.push(z); } fr = nf; } for (const z of seen) A.push(['mv', k, z, 'd']); }); }
  if (s === 2 && o.heal && P.life < o.life) A.push(['heal']);
  if (s === 2) { if (P.pawns.length < o.maxP) A.push(['new']); if (o.trash) for (const h of P.hand) if (h !== c && R_(h) <= 2) A.push(['trash', h]); }
  if (o.keep && (P.kept || []).length < o.keep) A.push(['keep']); A.push(['nic']); return A; }
const subsets = a => { let R = [[]]; for (const x of a) R = R.concat(R.map(y => [...y, x])); return R; };
function act(G, p, c, a) { const P = G.P[p], O = G.P[1 - p]; if (a.ex) for (const h of a.ex) { P.hand.splice(P.hand.indexOf(h), 1); P.disc.push(h); }
  if (G.st) { const k = a[0] + (a[3] === 'd' ? 'D' : '') + ((G.t || 0) >= 10 ? '_p' : ''); G.st[k] = (G.st[k] || 0) + 1; } if (a[0] === 'keep') { (P.kept ||= []).push(c); return 'trash'; }
  if (a[0] === 'mv') P.pawns[a[1]] = a[2]; else if (a[0] === 'hit') O.pawns[a[1]] = -1; else if (a[0] === 'base') O.life--;
  else if (a[0] === 'buy') { P.disc.push(G.map[a[1]]); G.map[a[1]] = G.mk.length ? G.mk.pop() : -1; } else if (a[0] === 'new') P.pawns.push(-1); else if (a[0] === 'heal') P.life++; else if (a[0] === 'trash') { P.hand.splice(P.hand.indexOf(a[1]), 1); P.trashed = (P.trashed || 0) + 1; return 'trash'; } }
function evalG(G, p) { const o = G.o, me = G.P[p], op = G.P[1 - p]; let v = (me.life - op.life) * 30;
  const dist = (x, q) => x < 0 ? o.W + 1 : (q === 0 ? o.W - 1 - row(G, x) : row(G, x)); // do rzedu wroga
  const deckV = P => { const all = P.deck.concat(P.disc, P.hand); let s = 0; for (const c of all) s += R_(c) * (S_(c) === 3 ? 1.2 : S_(c) === 1 ? 1 : .8); return s / Math.max(1, all.length) * 2 + Math.min(all.length, 20) * .2; };
  v += deckV(me) * 2 - deckV(op) * 2;
  for (const x of me.pawns) v += (o.siege && x >= 0 && row(G, x) === enemyRow(G, p) ? 12 : 0) + 4 + (o.W + 1 - dist(x, p)) * 1.5 + (x >= 0 ? R_(G.map[x] >= 0 ? G.map[x] : 0) * .3 : 0);
  for (const x of op.pawns) v -= (o.siege && x >= 0 && row(G, x) === enemyRow(G, 1 - p) ? 12 : 0) + 4 + (o.W + 1 - dist(x, 1 - p)) * 1.5 + (x >= 0 ? R_(G.map[x] >= 0 ? G.map[x] : 0) * .3 : 0);
  return v; }
function greedyTurn(G, p, rnd) { const P = G.P[p]; const order = P.hand.slice().sort((a, b) => [2, 1, 0, 3][S_(a)] - [2, 1, 0, 3][S_(b)]); // ♥ potem ♦, ♣, ♠
  for (const c of order) { if (!P.hand.includes(c)) continue; P.hand.splice(P.hand.indexOf(c), 1); const A = opts(G, p, c); let b = A[A.length - 1];
    if (rnd) b = A[E.rnd() * A.length | 0]; else { let bv = -1e9; for (const a of A) { const T = clone(G); act(T, p, c, a); const v = evalG(T, p) + E.rnd() * .1; if (v > bv) { bv = v; b = a; } } }
    if (act(G, p, c, b) !== 'trash') P.disc.push(c); if (G.P[1 - p].life <= 0) return; } }
function planTurn(G, p) { // losowe plany calej tury (kolejnosc kart i wybory), ocena po odpowiedzi przeciwnika zachlannej
  const P = G.P[p]; let best = null, bv = -1e9;
  for (let k = 0; k < G.o.MC; k++) { const T = clone(G); const TP = T.P[p]; const seq = []; const hand = E.shuffle(TP.hand.slice());
    for (const c of hand) { if (!TP.hand.includes(c)) continue; TP.hand.splice(TP.hand.indexOf(c), 1); const A = opts(T, p, c); let a;
      if (E.rnd() < .5) { let bb = A[A.length - 1], bbv = -1e9; for (const x of A) { const U = clone(T); act(U, p, c, x); const v = evalG(U, p) + E.rnd() * .5; if (v > bbv) { bbv = v; bb = x; } } a = bb; } else a = A[E.rnd() * A.length | 0];
      seq.push([c, a]); if (act(T, p, c, a) !== 'trash') TP.disc.push(c); if (T.P[1 - p].life <= 0) break; }
    let v; if (T.P[1 - p].life <= 0) v = 1e6; else { draw(T, 1 - p); greedyTurn(T, 1 - p); v = T.P[p].life <= 0 ? -1e6 : evalG(T, p); }
    if (v > bv) { bv = v; best = seq; } }
  for (const [c, a] of best) { if (!P.hand.includes(c)) continue; P.hand.splice(P.hand.indexOf(c), 1); const A = opts(G, p, c); const ok = A.find(x => JSON.stringify(x) === JSON.stringify(a) && JSON.stringify(x.ex) === JSON.stringify(a.ex) && (x.ex || []).every(h => P.hand.includes(h))) || A[A.length - 1]; if (act(G, p, c, ok) !== 'trash') P.disc.push(c); if (G.P[1 - p].life <= 0) return; }
  for (const c of P.hand.splice(0)) P.disc.push(c); }
function game(types, o, st) { const G = setup(o); G.st = st.akcje ||= {}; let p = 0;
  for (let t = 0; t < 400; t++) { if (o.siege) { for (const x of G.P[p].pawns) if (x >= 0 && row(G, x) === enemyRow(G, p)) G.P[1 - p].life--; if (G.P[1 - p].life <= 0) { st.t += t; return p; } }
    G.t = t; draw(G, p); const ty = types[p]; if (ty === 'X') planTurn(G, p); else greedyTurn(G, p, ty === 'r'); const P = G.P[p]; P.disc.push(...P.hand.splice(0));
    if (G.P[1 - p].life <= 0) { st.t += t; return p; } if (o.endMk ? (!G.mk.length && p === 1) : (!G.mk.length && G.map.every(x => x < 0))) break; p = 1 - p; }
  st.lim++; return G.P[0].life > G.P[1].life ? 0 : G.P[1].life > G.P[0].life ? 1 : -1; }
if (require.main === module) { const a = process.argv; E.setSeed(3); const N = +a[2], T = a[3].split(''), o = { ...DEF, ...(a[4] ? JSON.parse(a[4]) : {}) }; const w = [0, 0, 0], st = { t: 0, lim: 0 }; let fm = 0;
  for (let i = 0; i < N; i++) { const sw = i % 2; const ty = sw ? [T[1], T[0]] : T; const r = game(ty, o, st); if (r < 0) w[2]++; else { const W = sw ? 1 - r : r; w[W]++; if (r === 0) fm++; } }
  const ak = st.akcje || {}, ng = N; const hs = Object.entries(ak).filter(([k]) => /^(new|trash|mvD|heal)/.test(k)).map(([k, v]) => `${k} ${(v / ng).toFixed(1)}`).join(' '); console.log(a[3], a[4] || '', 'kiery:', hs, '| na partie: kupna', (((ak.buy || 0) + (ak.buy_p || 0)) / ng).toFixed(1), 'ataki', (((ak.hit || 0) + (ak.hit_p || 0)) / ng).toFixed(1), 'marsze', (((ak.mv || 0) + (ak.mv_p || 0)) / ng).toFixed(1), 'zatrzymane', ((ak.keep || 0) / ng).toFixed(1), 'wygrane', w.map(x => (100 * x / N).toFixed(0)).join('/'), 'zaczynajacy', (100 * fm / Math.max(1, N - w[2])).toFixed(0), 'tur na gracza', (st.t / Math.max(1, N - st.lim) / 2).toFixed(1), 'bez konca', (100 * st.lim / N).toFixed(0) + '%'); }
