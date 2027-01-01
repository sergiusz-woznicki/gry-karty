// Zagon (szkic, świat bez mapy: „taśma świata”): czołg jedzie przez cztery krainy, po jednej talii na kierunek. Opis: info/szkice/_swiat-bez-mapy.txt
// node sim/zagon.mjs [partii] [bot: losowy|prosty|mocny|plan] [próby, a przy plan szerokość] [ziarno] [wątków]; opcje w env: CELE=ile króli, PALIWO=, KRAJE=1 krainy w swoim kolorze (gorzej), BEZ=litery wyłączonych reguł:
//   P pancerz wszędzie taki sam, F wrogowie nie objeżdżają, H wzgórza nic nie dają, M dam nie da się brać, Z nic nie bierzesz do talii, W wstecz niedozwolone, N naprawa nic nie daje
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads'; import { mysl, kopia } from '../stolik/wspolne/bot.js'; import { los, tasuj } from '../stolik/wspolne/los.js'; import { fileURLToPath } from 'node:url';
const E = (k, d) => process.env[k] !== undefined ? +process.env[k] : d;
export const U = { cele: E('CELE', 2), kraje: E('KRAJE', 0), paliwo: E('PALIWO', 11), bez: process.env.BEZ || '', reka: E('REKA', 5), obok: E('OBOK', 2), blisko: E('BLISKO', 3), pancerz: [10, 7, 4] }; const bez = x => U.bez.includes(x);
export const kol = c => c / 13 | 0, ran = c => c % 13 + 2, K = (k, r) => k * 13 + r - 2; const NAZ = ['♠', '♣', '♦', '♥'], RN = r => ({ 11: 'W', 12: 'D', 13: 'K', 14: 'A' })[r] || r; export const nk = c => RN(ran(c)) + NAZ[kol(c)]; const KIER = 'NESW';
// obiekt świata: { c, t, d, r }: t 'czolg' | 'dzialo' | 'cel' | 'wrak' | 'miejsce'; d kierunek (0 N, 1 E, 2 S, 3 W), r odległość 1-3; r 0 = tu, gdzie stoisz
const typ = c => ran(c) === 13 ? 'cel' : ran(c) === 12 || kol(c) > 1 ? 'miejsce' : kol(c) ? 'dzialo' : 'czolg', wrogi = o => o.t === 'czolg' || o.t === 'dzialo' || o.t === 'cel';
const pietro = r => r < 8 ? 0 : r < 11 || r === 12 ? 1 : 2;
function stosy(l) { // na każdy kierunek: trzy bliskie (5-7), cztery średnie (8-10 i dama), trzy dalekie (W, A i król); wierzch na końcu
  if (U.kraje) { const P = tasuj([0, 1, 2, 3], l), W = P.map(() => []), o = (d, R, ile) => { const X = tasuj(R.map(r => K(P[d], r)), l); W[d].push(X.splice(0, ile)); return X; }; // kraina ma swój kolor: w każdym piętrze jedna karta obca
    for (const [R, ile] of [[[11, 14], 1], [[8, 9, 10], 2], [[5, 6, 7], 2]]) { const ob = tasuj(P.flatMap((_, d) => o(d, R, ile)), l); W.forEach((w, d) => w[w.length - 1].push(ob[d])); }
    return W.map((w, d) => { w[0].push(K(P[d], 13)); w[1].push(K(P[d], 12)); return w.flatMap(x => tasuj(x, l)).map(c => ({ c, n: 1 })); }); }
  const T = [[5, 6, 7], [8, 9, 10], [11, 14]].map(R => tasuj(R.flatMap(r => [0, 1, 2, 3].map(k => K(k, r))), l)), D = tasuj([0, 1, 2, 3], l), Kr = tasuj([0, 1, 2, 3], l);
  return [0, 1, 2, 3].map(d => [...tasuj([K(Kr[d], 13), ...T[2].splice(0, 2)], l), ...tasuj([K(D[d], 12), ...T[1].splice(0, 3)], l), ...T[0].splice(0, 3)].map(c => ({ c, n: 1 }))); // n: nieznana
}
const obiekt = (c, d, r) => ({ c, t: typ(c), d, r });
export function rozdaj(l) {
  const s = { tura: 0, koniec: false, f: 0, O: [], st: stosy(l), reka: [], tal: tasuj([0, 1, 2, 3].flatMap(k => [2, 3, 4].map(r => K(k, r))), l), odrz: [], uszk: [], mod: [], pal: U.paliwo, ruch: 0, ogien: null, plac: 0, cele: 0, nr: 1, los: l() * 2 ** 31 | 0, stat: {} };
  for (let d = 0; d < 4; d++) { const x = s.st[d].pop(); s.O.push(obiekt(x.c, d, 3)); } dobierz(s); return s;
}
const rnd = s => los(s.los = (Math.imul(s.los, 1103515245) + 12345) & 0x7fffffff), ile = s => U.reka + (s.mod.includes(3) ? 1 : 0);
function wez(s) { if (!s.tal.length) { if (!s.odrz.length) return false; if (--s.pal <= 0) { s.koniec = true; s.prz = 'paliwo'; return false; } s.tal = tasuj(s.odrz, rnd(s)); s.odrz = []; } s.reka.push(s.tal.pop()); return true; }
function dobierz(s, n = ile(s) - s.reka.length) { while (n-- > 0 && !s.koniec && wez(s)); s.reka.sort((a, b) => a - b); }
const tu = s => s.O.filter(o => o.r === 0), wys = s => !bez('H') && tu(s).some(o => o.t === 'miejsce' && kol(o.c) === 3 && ran(o.c) !== 12);
export const strona = (s, d) => { const x = (d - s.f + 4) % 4; return x === 0 ? 0 : x === 2 ? 2 : 1; };
export const pancerz = (s, d) => (bez('P') ? 8 : U.pancerz[strona(s, d)]) + (s.mod.includes(2) ? 2 : 0) + (wys(s) ? 2 : 0);
const przebije = (s, o) => ran(o.c) > pancerz(s, o.d), zasieg = s => wys(s) ? 3 : 2;
export const naLinii = (s, d) => { let n = null; for (const o of s.O) if (o.d === d && o.r > 0 && wrogi(o) && o.r <= zasieg(s) && (!n || o.r < n.r)) n = o; return n; };
const wolno = (s, d) => !s.O.some(o => o.d === d && o.r === 1 && wrogi(o)) && (s.st[d].length > 0 || s.O.some(o => o.d === d && o.r > 0)), koszt = o => ran(o.c) === 12 ? 6 : Math.ceil(ran(o.c) / 2);
function jedz(s, d) {
  const op = (d + 2) % 4, zost = [], wst = [];
  for (const o of s.O) {
    if (o.r === 0) { o.d = op; o.r = 1; } else if (o.d === d) o.r--; else if (o.d === op) o.r++; else if (o.r === 1) { if (o.t !== 'czolg') continue; o.d = op; }
    if (o.r > 3) { if (o.t !== 'czolg') wst.push(o); continue; } zost.push(o);
  }
  s.O = zost; s.st[op].push(...(wst.length ? wst.map(o => ({ c: o.c, t: o.t })) : [{ c: -1 }])); // puste pole też zajmuje miejsce na taśmie
  const x = s.st[d].pop(); if (x && x.c >= 0) s.O.push({ ...obiekt(x.c, d, 3), ...(x.t ? { t: x.t } : {}) }); s.ogien = null; s.plac = 0;
}
function traf(s) { s.stat.traf = (s.stat.traf || 0) + 1; const c = s.tal.length ? s.tal.pop() : s.odrz.length ? s.odrz.pop() : s.reka.pop(); if (c !== undefined) s.uszk.push(c); if (s.tal.length + s.odrz.length + s.reka.length < 4) { s.koniec = true; s.prz = 'zniszczony'; } }
function wrog(s) { // jedna zasada: strzela, jeśli przebije; jeśli nie, czołg podjeżdża albo objeżdża
  for (const o of s.O.filter(o => wrogi(o) && o.r > 0).sort((a, b) => a.r - b.r || a.c - b.c)) { if (s.koniec) return;
    if (o.r <= 2 && przebije(s, o)) { traf(s); continue; } if (o.t !== 'czolg') continue;
    if (o.r === 3) { o.r = 2; continue; } if (bez('F')) continue; const st = strona(s, o.d); if (st === 2) { if (o.r > 1) o.r--; continue; }
    const kr = st === 0 ? (o.c % 2 ? 1 : 3) : (o.d - s.f + 4) % 4 === 1 ? 1 : 3; o.d = (o.d + kr) % 4; }
}
const G = {
  ruchy(s) {
    const L = ['koniec'], w = [0, 1, 2, 3]; if (s.ruch > 0) { if (wolno(s, s.f)) L.push('naprzod'); if (s.ruch > 1 && !bez('W') && wolno(s, (s.f + 2) % 4)) L.push('wstecz'); }
    const T = tu(s), m = T.find(o => o.t === 'miejsce' || o.t === 'wrak'); if (m && m.t === 'miejsce' && ran(m.c) !== 12) { if (kol(m.c) === 2) L.push('tankuj'); else if (s.uszk.length && !bez('N')) L.push('warsztat'); }
    const cel = w.filter(d => (d === s.f || s.mod.includes(0)) && naLinii(s, d));
    for (const c of s.reka) { L.push('koniec' + c); const k = kol(c); for (const d of w) if (d === s.f ? wolno(s, d) : 1) L.push('ruch' + c + '/' + d); for (const d of cel) if (!s.ogien || s.ogien.d === d) L.push('ogien' + c + '/' + d); if (m && !bez('Z') && !(bez('M') && ran(m.c) === 12)) L.push('wez' + c); if (k === 3) L.push('zaloga' + c); if (k === 2 && s.uszk.length && !bez('N')) L.push('napraw' + c); }
    return L; },
  graj(s, r) {
    const a = r.match(/^[a-z]+/)[0], [n, d] = r.slice(a.length).split('/').map(Number); s.stat[a] = (s.stat[a] || 0) + 1;
    if (['ruch', 'ogien', 'wez', 'zaloga', 'napraw'].includes(a)) { s.reka.splice(s.reka.indexOf(n), 1); s.odrz.push(n); }
    if (a === 'ruch') { const p = kol(n) === 1 ? ran(n) > 7 ? 3 : 2 : 1; if (d !== s.f) { s.ruch = 0; s.f = d; s.ogien = null; s.stat.skret = (s.stat.skret || 0) + 1; } s.ruch += p; }
    else if (a === 'naprzod') { s.ruch--; jedz(s, s.f); } else if (a === 'wstecz') { s.ruch -= 2; jedz(s, (s.f + 2) % 4); }
    else if (a === 'tankuj') { s.pal++; const m = tu(s).find(o => o.t === 'miejsce'); s.O.splice(s.O.indexOf(m), 1); } else if (a === 'warsztat') { s.odrz.push(...s.uszk.splice(-3)); const m = tu(s).find(o => o.t === 'miejsce'); s.O.splice(s.O.indexOf(m), 1); }
    else if (a === 'zaloga') dobierz(s, ran(n) > 7 ? 3 : 2); else if (a === 'napraw') s.odrz.push(...s.uszk.splice(ran(n) > 7 ? -2 : -1));
    else if (a === 'ogien') { const o = naLinii(s, d); if (!s.ogien) s.ogien = { d, n: o.r === 1 ? U.blisko : 0 }; s.ogien.n += kol(n) === 0 ? ran(n) : U.obok; if (s.ogien.n >= ran(o.c)) { s.ogien = null; s.stat['p' + o.t] = (s.stat['p' + o.t] || 0) + 1; if (o.t === 'cel') { s.stat['król' + NAZ[kol(o.c)]] = 1; s.O.splice(s.O.indexOf(o), 1); if (++s.cele >= U.cele) { s.koniec = true; s.wyg = true; } } else o.t = 'wrak'; } }
    else if (a === 'wez') { const m = tu(s).find(o => o.t === 'miejsce' || o.t === 'wrak'); s.O.splice(s.O.indexOf(m), 1); if (kol(n) === 2 && m.t === 'miejsce' && ran(m.c) !== 12) { if (kol(m.c) === 2) s.pal++; else s.odrz.push(...s.uszk.splice(-3)); } if (ran(m.c) === 12) s.mod.push(kol(m.c)); else s.odrz.push(m.c); s.stat.zdobyte = (s.stat.zdobyte || 0) + 1; }
    else if (a === 'koniec') { s.odrz.push(...s.reka.filter(c => c !== n)); s.reka = s.reka.filter(c => c === n); wrog(s); s.ogien = null; s.plac = 0; s.ruch = s.mod.includes(1) ? 1 : 0; s.nr++; if (!s.koniec) dobierz(s); }
  },
  losuj(s, _, l) { const d = kopia(s); d.tal = tasuj(d.tal, l); d.los = l() * 2 ** 31 | 0; // nieznane karty krain: tasowane w obrębie piętra, król i dama zostają po jednym na kierunek
    if (U.kraje) { for (const x of d.st) for (let p = 0; p < 3; p++) { const I = x.map((y, i) => y.n && pietro(ran(y.c) === 13 ? 14 : ran(y.c)) === p ? i : -1).filter(i => i >= 0), C = tasuj(I.map(i => x[i].c), l); I.forEach((i, j) => { x[i] = { c: C[j], n: 1 }; }); } return d; } // uproszczenie: bot zna skład piętra swojej krainy, nie kolejność
    const G2 = [[], [], [], [], []], gr = c => ran(c) === 13 ? 3 : ran(c) === 12 ? 4 : pietro(ran(c)); for (const x of d.st) for (const y of x) if (y.n) G2[gr(y.c)].push(y.c); G2.forEach(g => tasuj(g, l));
    for (const x of d.st) { for (let p = 0; p < 3; p++) { const I = x.map((y, i) => y.n && pietro(ran(y.c) === 13 ? 14 : ran(y.c)) === p ? i : -1).filter(i => i >= 0), C = tasuj(I.map(i => G2[gr(x[i].c)].pop()), l); I.forEach((i, j) => { x[i] = { c: C[j], n: 1 }; }); } } return d; },
  wynik: s => ({ punkty: [s.wyg ? 1 : 0] }), ocena: s => [wart(s)], horyzont: 14
};
const cenna = (s, c) => { const r = ran(c); return 1 + (kol(c) === 0 ? 1.1 : kol(c) === 1 ? (r > 7 ? 5 : 1.5) / Math.max(1, r) + .2 : kol(c) === 3 ? (r > 7 ? .8 : .4) : .5) * Math.min(r, 14) * .8; };
export function drogi(s) { return [0, 1, 2, 3].map(d => { const o = s.O.find(o => o.t === 'cel' && o.d === d && o.r > 0); if (o) return o.r; const i = s.st[d].findIndex(x => x.c >= 0 && ran(x.c) === 13); if (i < 0) return 99; const n = s.st[d][i].n; if (!n) return s.st[d].length - i + 3; let k = 0; while (k < 3 && s.st[d][k] && s.st[d][k].n && pietro(ran(s.st[d][k].c) === 13 ? 14 : ran(s.st[d][k].c)) === 2) k++; return s.st[d].length - (k - 1) / 2 + 3; }).sort((a, b) => a - b); }
export function wart(s) {
  if (s.wyg) return 700 + 10 * s.pal; let v = 170 * s.cele + 13 * s.pal; const D = drogi(s); for (let i = 0; i < U.cele - s.cele; i++) v -= 5 * D[i]; v -= .6 * D[0] * (s.koniec ? 0 : 1);
  for (const c of [...s.reka, ...s.tal, ...s.odrz]) v += cenna(s, c); for (const c of s.uszk) v += .35 * cenna(s, c) - 1; v += 16 * s.mod.length; v += s.reka.length * 1.2 + s.ruch * .5;
  for (const o of s.O) { if (o.t === 'wrak' && o.r < 2) v += 1.2; if (wrogi(o) && o.r > 0 && o.r <= 2 && przebije(s, o)) v -= 5; else if (o.t === 'czolg') v -= 1.5; } if (s.koniec) v -= 400; return v;
}
G.szybki = (s, L, l) => { if (l() < .15) return L[l() * L.length | 0]; let n = L[0], v = -1e9; const P = L.length > 8 ? tasuj(L.slice(), l).slice(0, 8) : L; for (const r of P) { const d = kopia(s); G.graj(d, r); const w = wart(d) + l() * 2 - (r === 'koniec' ? 0 : 0); if (w > v) { v = w; n = r; } } return n; };
// bot planujący całą turę: wiązka po ciągach akcji do „koniec”, ocena po ruchu wrogów; T losowań nieznanego, B szerokość
const kl = s => s.reka.join() + '|' + s.f + s.ruch + '|' + (s.ogien ? s.ogien.d + ':' + s.ogien.n : '') + '|' + s.O.map(o => o.c + '.' + o.d + o.r + o.t[0]).sort().join() + '|' + s.pal + s.mod + s.uszk.length + '|' + s.odrz.length;
export function plan(s, l, B = 14, T = 3) {
  const L0 = G.ruchy(s); if (L0.length === 1) return L0[0]; const suma = new Map();
  for (let t = 0; t < T; t++) { let W = [{ s: G.losuj(s, 0, l), p: null }]; const naj = new Map();
    for (let g = 0; g < 14 && W.length; g++) { const N = new Map(); for (const w of W) for (const r of G.ruchy(w.s)) { const d = kopia(w.s); G.graj(d, r); const p = w.p || r; if (d.koniec || r.startsWith('koniec')) { const v = wart(d); if (!(naj.get(p) >= v)) naj.set(p, v); continue; } const k = kl(d), v = wart(d) + d.reka.length * 2.5 + d.ruch * 2, x = N.get(k); if (!x || x.v < v) N.set(k, { s: d, p, v }); }
      W = [...N.values()].sort((a, b) => b.v - a.v).slice(0, B); }
    const mn = Math.min(...naj.values()); for (const r of L0) suma.set(r, (suma.get(r) || 0) + (naj.get(r) ?? mn - 5)); }
  let n = L0[0], v = -1e9; for (const [r, x] of suma) if (x > v) { v = x; n = r; } return n; }
export default G;
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [N = 60, BOT = 'mocny', PR = 200, Z = 1, WT = 7] = isMainThread ? process.argv.slice(2) : workerData.a;
  if (isMainThread) { const t0 = Date.now(), X = (await Promise.all(Array.from({ length: +WT }, (_, w) => new Promise((ok, zle) => { const x = new Worker(new URL(import.meta.url), { argv: process.argv.slice(2), workerData: { a: [N, BOT, PR, Z, WT], w } }); x.on('message', ok); x.on('error', zle); })))).flat(), sr = f => X.reduce((a, x) => a + f(x), 0) / X.length, p = f => (100 * sr(x => f(x) ? 1 : 0)).toFixed(0) + '%';
    console.log(`${BOT} ${PR}, krainy ${U.kraje}, cele ${U.cele}, paliwo ${U.paliwo}, bez "${U.bez}", partii ${X.length}, ${((Date.now() - t0) / 1000).toFixed(0)} s: WYGRANE ${p(x => x.wyg)}; koniec: paliwo ${p(x => x.prz === 'paliwo')}, zniszczony ${p(x => x.prz === 'zniszczony')}, za długo ${p(x => x.dl)}; tur ${sr(x => x.nr).toFixed(1)}, decyzji ${sr(x => x.dec).toFixed(0)}, cele ${sr(x => x.cele).toFixed(2)}, paliwo ${sr(x => x.pal).toFixed(1)}, talia ${sr(x => x.tal).toFixed(1)}, dam ${sr(x => x.mod).toFixed(2)}`);
    console.log('  na partię: ' + [...new Set(X.flatMap(x => Object.keys(x.stat)))].sort().map(k => `${k} ${sr(x => x.stat[k] || 0).toFixed(1)}`).join(', ')); }
  else { const O = []; for (let i = workerData.w; i < +N; i += +WT) { const s = rozdaj(los(+Z * 1e5 + i)), l = los(+Z * 7e5 + i); let dec = 0; while (!s.koniec && s.nr < 80) { const L = G.ruchy(s); dec++; G.graj(s, BOT === 'losowy' ? L[l() * L.length | 0] : BOT === 'prosty' ? G.szybki(s, L, () => .5 + l() * .5) : BOT === 'plan' ? plan(s, l, +PR, 2) : mysl(G, s, { prob: +PR, ms: 1e9, los: l }).r); } O.push({ wyg: !!s.wyg, prz: s.prz, dl: !s.koniec, nr: s.nr, dec, cele: s.cele, pal: s.pal, tal: s.reka.length + s.tal.length + s.odrz.length, mod: s.mod.length, stat: s.stat }); } parentPort.postMessage(O); }
}
