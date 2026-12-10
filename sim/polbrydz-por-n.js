// Półbrydż porównawczy przy innym składzie: node polbrydz-por-n.js tryb rozdań prog dograna gracze [seed]
// tryb: baza (2 os), 1v2 (3 os), 1v3 (4 os), pary (4 os), dz (dziadek odkryty), dzc (dziadek w ciemno); dograna = od jakiego K premia 5, 0 = zwykła punktacja P11, 99 = bez premii
// gracze: X mocny, Y średni, z słaby (licytuje z 4 prób, gra heurystyką); w parach gracz = para
const E = require('./engine.js'); const { S, R } = E;
const [, , mode, N_, kmin_, dog_, types, sd] = process.argv; const D = +N_, Kmin = +kmin_, dog = +dog_;
const n = { baza: 2, '1v2': 3, '1v3': 4, pary: 4, dz: 2, dzc: 2 }[mode], dz = mode[0] === 'd', pary = mode === 'pary', P = pary ? 2 : n;
const sc = (K, t) => dog === 0 ? (t === K ? [2 * K, 0] : t > K ? [K, 2 * (t - K)] : [0, 4 * (K - t)]) : t >= K ? [2 * K + t - K + (K >= dog ? 5 : 0), 0] : [0, 4 * (K - t)];
const PH = h => h.reduce((a, c) => a + Math.max(0, R(c) - 10), 0), side = p => pary ? p & 1 : p, ty = p => types[side(p)];
const u = (K, t) => { const q = sc(K, t); return q[0] - q[1]; };
// miejsca: 0 = rozgrywający, dalej po kolei; z dziadkiem: rozgrywający, obrońca, dziadek
function mk(hands, dum, dead, d, K, s) {
  const H = hands.map((_, i) => hands[(d + i) % n].slice()); if (dum) H.push(dum.slice()); const m = H.length;
  return { n: m, own: Array(m).fill(0), team: H.map((_, i) => dz ? +(i === 1) : pary ? i & 1 : +(i > 0)), hands: H, cols: Array(m).fill(null), dead: dead.slice(), trump: s, K, declTeam: 0, tricks: [0, 0], trick: [], turn: 0, done: 0, T: 8, voids: H.map(() => [0, 0, 0, 0]), open: H.map((_, i) => dz && i === 2 ? 1 : 0), bids: dog ? [99, 99] : undefined };
}
function table(me, hands, dum, hid) { // ev[0] ja gram, [1] gra przeciwnik (następny)
  const M = { X: 20, Y: 8, z: 4 }[ty(me)], unk = hands.flatMap((h, i) => i === me ? [] : h).concat(hid, mode === 'dzc' ? dum : []), dets = [];
  for (let i = 0; i < M; i++) { E.shuffle(unk); let p = 0; const h = hands.map((x, j) => j === me ? x : unk.slice(p, p += 8)); dets.push([h, dz ? (mode === 'dz' ? dum : unk.slice(p, p += 8)) : null, unk.slice(p)]); }
  return [0, 1].map(w => { const t = {}; for (let s = 0; s < 5; s++) for (let K = Kmin; K <= 8; K++) { let a = 0; for (const [h, dm, de] of dets) { const st = mk(h, dm, de, (me + w) % n, K, s); E.rollout(st); a += (w === 1 ? -1 : 1) * u(K, st.tricks[0]); } t[K * 5 + s] = a / M; } return t; });
}
E.setSeed(+(sd || 5)); const rec = [], Ks = {}; let ex = 0, ov = 0, dn = 0, pass = 0;
for (let g = 0; g < D; g++) {
  const d = E.shuffle(E.deck(7)), hands = []; for (let j = 0; j < n; j++) hands.push(d.slice(j * 8, j * 8 + 8)); const rest = d.slice(n * 8);
  const dum = mode === 'dz' ? rest.slice(0, 8) : mode === 'dzc' ? rest.slice(8) : null, hid = mode === 'dz' || mode === 'baza' ? rest.slice(8) : mode === 'dzc' ? [] : []; // 3 os: pozostałe 8 odkryte; dzc: odkryta ósemka nie gra
  const ev = hands.map((_, p) => table(p, hands, dum, hid)), ph = Array(P).fill(0); hands.forEach((h, p) => ph[side(p)] += PH(h));
  let cur = -1, own = -1, ps = 0, t = g % n;
  for (let q = 0; q < 80; q++) { let bid = -1; if (t !== own) { const pt = pary && own >= 0 && side(own) === side(t); /* partnera nie przebija: gracz z losowania nie wyciąga wniosków z jego odzywki i uciekałby w coraz wyższe */ let bv = (cur < 0 ? 0 : ev[t][1][cur]) + .3; if (!pt) for (let b = Math.max(cur + 1, Kmin * 5); b < 45; b++) if (ev[t][0][b] > bv) { bv = ev[t][0][b]; bid = b; } }
    if (bid >= 0) { cur = bid; own = t; ps = 0; } else if (++ps >= (cur < 0 ? n : n - 1)) break; t = (t + 1) % n; }
  if (cur < 0) { pass++; continue; }
  const K = Math.floor(cur / 5), st = mk(hands, dum, hid, own, K, cur % 5), ut = (z, tm) => (tm ? -1 : 1) * u(K, z.tricks[0]);
  while (st.done < 8) { const s = st.turn, p = dz ? (s === 1 ? 1 - own : own) : (own + s) % n; if (dz) st.open = s === 2 ? [1, 0, 1] : [0, 0, 1]; E.applyCard(st, s, ty(p) === 'z' ? E.heur(st, s) : E.mcPlay(st, s, ty(p) === 'X' ? 20 : 3, ut)); }
  const tr = st.tricks[0], q = sc(K, tr); Ks[K] = (Ks[K] || 0) + 1; tr === K ? ex++ : tr > K ? ov++ : dn++;
  rec.push({ v: ph.map((_, i) => i === side(own) ? q[0] : q[1]), ph, d: side(own) });
}
const net = (a, i) => a[i] - (a.reduce((x, y) => x + y, 0) - a[i]) / (P - 1), xs = [], ys = []; for (const r of rec) for (let i = 0; i < P; i++) { xs.push(net(r.ph, i)); ys.push(net(r.v, i)); }
const av = a => a.reduce((x, y) => x + y, 0) / a.length, mx = av(xs), my = av(ys); let xy = 0, xx = 0, yy = 0; xs.forEach((x, i) => { xy += (x - mx) * (ys[i] - my); xx += (x - mx) ** 2; yy += (ys[i] - my) ** 2; });
const seria = (c, m) => { let w = 0; for (let i = 0; i < 20000; i++) { const a = Array(P).fill(0); for (let k = 0; k < m; k++) { const r = rec[(E.rnd() * rec.length) | 0]; for (let j = 0; j < P; j++) a[j] += r.v[j] - c * r.ph[j]; } const M = Math.max(...a); w += a[0] === M ? 1 / a.filter(x => x === M).length : 0; } return (w / 200).toFixed(0); };
// najsłabsza ręka najlepsza w rozdaniu
const naj = c => { let w = 0, z = 0; for (const r of rec) { const m = Math.min(...r.ph); if (r.ph.filter(x => x === m).length > 1) continue; z++; const a = r.v.map((v, j) => v - c * r.ph[j]), i = r.ph.indexOf(m); w += a.every((x, j) => j === i || x < a[i]) ? 1 : 0; } return (100 * w / z).toFixed(0); };
const pc = x => (100 * x / rec.length).toFixed(0), L = P === 3 ? 9 : 8;
console.log(mode, 'próg', Kmin, 'dograna', dog, types, '| pas', (100 * pass / D).toFixed(0), 'K', Object.entries(Ks).map(([k, v]) => k + ':' + pc(v)).join(' '), '| dokł/nad/wp', pc(ex), pc(ov), pc(dn), '| nachyl', (xy / xx).toFixed(2), 'kor', (xy / Math.sqrt(xx * yy)).toFixed(2), '| gracz 1 wygrywa', L, 'rozd. przy wyr. 0/.5/1/1.5:', [0, .5, 1, 1.5].map(c => seria(c, L)).join(' '), '| najsłabsza najlepsza 0/.5/1:', [0, .5, 1].map(naj).join(' '));
