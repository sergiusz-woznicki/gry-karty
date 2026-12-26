// Spandauer (Niko Lepka, 2026), 2 os, PROTOTYP zasad na bocie Stolika, jedno rozdanie. node sim/spandauer.mjs [rozdań] [próby A,B] [czego A nie robi: dodaj|wez|przestaw|kostka|-] [ziarno] [wątków]; KOSTKA=0: obaj bez kostki
// Układ: sąsiednie karty z ręki; 1 karta, 2-5 kolejnych w kolorze (w górę albo w dół), 2-4 równe. Przyjęte [P]: 7 i 10 nie są kolejne (jak przerwa w Fivedeck; stąd najdłuższy ciąg 5); dodana karta z dowolnego miejsca ręki; pobity układ zabiera od razu ten, kto przebił; po dodaniu układ należy do dodającego;
//   po pasie resztę układu zabiera ostatni grający, on też wychodzi; koniec w chwili opróżnienia ręki (dodanie też). s.stol: { m: karty, kto }. Ruch: { g: od, n } zagranie; { d: i } dodanie; { w: karta, j } pas i wzięcie na miejsce j; { p: i, j } pas i przestawienie (i = -1: nic); 'x2' 'tak' 'nie'.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import os from 'node:os'; import { klucz, kopia, mysl } from '../stolik/wspolne/bot.js'; import { R, S } from '../stolik/wspolne/karty.js'; import { los, tasuj } from '../stolik/wspolne/los.js';
const KOSTKA = process.env.KOSTKA !== '0', RG = [3, 4, 5, 6, 7, 10, 11, 12, 13, 14], T40 = [0, 1, 2, 3].flatMap(c => RG.map(r => c * 16 + r)), hi = m => Math.max(...m.map(R));
/** 0 nie układ, 1 pojedyncza, 2 ciąg, 3 równe */
export function typ(m) { const n = m.length; if (n === 1) return 1; let c = n < 6, r = n < 5; for (let i = 1; i < n; i++) { if (R(m[i]) !== R(m[0])) r = false; if (S(m[i]) !== S(m[0]) || m[i] - m[i - 1] !== m[1] - m[0]) c = false; } return r ? 3 : c && Math.abs(m[1] - m[0]) === 1 ? 2 : 0; }
const poDod = (m, k) => { const t = [...m, k].sort((a, b) => a - b); return typ(t) ? t : null; }, wstaw = (h, k, j) => [...h.slice(0, j), k, ...h.slice(j)];
/** Ile zagrań na opróżnienie ręki, bez liczenia na to, że zagranie coś zbliży; niskie pojedyncze trochę droższe. */
export function koszt(h) { const n = h.length, D = [0]; for (let i = 1; i <= n; i++) { let b = D[i - 1] + 1.12 - R(h[i - 1]) * .012; for (let d = 2; d < 6 && d <= i; d++) { if (D[i - d] + .8 >= b) continue; if (typ(h.slice(i - d, i))) b = Math.min(b, D[i - d] + 1); } D.push(b); } return D[n]; }
const daj = (s, p) => { s.rece[p].length || (s.koniec = true, s.wyg = p, s.zdob[p] += s.stol.m.length + 4, s.stol = null); };
export const G = {
  nowa(l) { const t = tasuj(T40.slice(), l); return { rece: [t.splice(0, 18), t.splice(0, 18)], kot: t, zdob: [0, 0], stol: null, faza: 'daj', wyb: [null, null], tura: 0, kostka: 1, ma: -1, nt: 0, koniec: false, wyg: -1, odd: false }; },
  ruchy(s) {
    const p = s.tura, h = s.rece[p], L = []; if (s.faza === 'daj') return h.map((_, i) => ({ o: i })); if (s.faza === 'wstaw') return Array.from({ length: h.length + 1 }, (_, j) => ({ v: j })); if (s.faza === 'kostka') return ['tak', 'nie'];
    if (!s.stol) { for (let i = 0; i < h.length; i++) for (let n = 1; n < 6 && i + n <= h.length; n++) if (typ(h.slice(i, i + n))) L.push({ g: i, n }); if (KOSTKA && !s.pyt && s.ma !== 1 - p && s.kostka < 8) L.push('x2'); return L; }
    const m = s.stol.m, n = m.length, t = typ(m); for (let i = 0; i + n <= h.length; i++) { const x = h.slice(i, i + n); if (typ(x) === t && hi(x) > hi(m)) L.push({ g: i, n }); } h.forEach((k, i) => { if (poDod(m, k)) L.push({ d: i }); });
    for (const k of m) for (let j = 0; j <= h.length; j++) L.push({ w: k, j }); L.push({ p: -1, j: 0 }); for (let i = 0; i < h.length; i++) for (let j = 0; j < h.length; j++) if (i !== j) L.push({ p: i, j }); return L;
  },
  graj(s, r) {
    const p = s.tura, h = s.rece[p];
    if (s.faza === 'daj') { s.wyb[p] = r.o; if (!p) { s.tura = 1; return; } s.otrz = s.wyb.map((i, q) => s.rece[q].splice(i, 1)[0]); s.faza = 'wstaw'; s.tura = 0; return; }
    if (s.faza === 'wstaw') { h.splice(r.v, 0, s.otrz[1 - p]); if (!p) { s.tura = 1; return; } s.faza = 'gra'; s.tura = s.start || 0; return; }
    if (r === 'x2') { s.faza = 'kostka'; s.tura = 1 - p; return; } if (s.faza === 'kostka') { if (r === 'nie') { s.koniec = true; s.wyg = 1 - p; s.odd = true; return; } s.kostka *= 2; s.ma = p; s.faza = 'gra'; s.tura = 1 - p; s.pyt = true; return; } s.pyt = false;
    if (++s.nt > 600) { s.koniec = true; return; }
    if (r.g !== undefined) { if (s.stol) s.zdob[p] += s.stol.m.length; s.stol = { m: h.splice(r.g, r.n), kto: p }; s.tura = 1 - p; return daj(s, p); } if (r.d !== undefined) { s.stol = { m: poDod(s.stol.m, h.splice(r.d, 1)[0]), kto: p }; s.tura = 1 - p; return daj(s, p); }
    if (r.w !== undefined) { s.stol.m.splice(s.stol.m.indexOf(r.w), 1); h.splice(r.j, 0, r.w); } else if (r.p >= 0) { const [k] = h.splice(r.p, 1); h.splice(r.j, 0, k); } s.zdob[s.stol.kto] += s.stol.m.length; s.stol = null; s.tura = 1 - p;
  },
  naraz: s => s.faza === 'daj' || s.faza === 'wstaw', horyzont: 160,
  // skład ręki rywala jest prawie znany (22 karty spoza mojej), nieznana kolejność i kupka 4 kart; kolejność losowa, lekko ułożona
  losuj(s, ja, l) { const d = kopia(s), q = 1 - ja, u = [...s.rece[q], ...s.kot]; if (s.faza === 'wstaw') u.push(s.otrz[q]); tasuj(u, l); const n = s.rece[q].length; let b = null, bv = 99; for (let i = 0; i < 4; i++) { const t = tasuj(u.slice(), l), v = koszt(t.slice(0, n)); if (v < bv) { bv = v; b = t; } } d.rece[q] = b.splice(0, n); d.kot = b.splice(0, 4); if (s.faza === 'wstaw') { if (ja === 0 || s.tura === ja) d.otrz[q] = s.otrz[q]; if (d.otrz[q] !== b[0]) { const zam = t => { const i = t.indexOf(d.otrz[q]); if (i >= 0) t[i] = b[0]; }; zam(d.rece[q]); zam(d.kot); } } if (d.wyb[q] !== null) d.wyb[q] = Math.floor(l() * n); return d; },
  pkt: s => s.wyg < 0 ? 0 : s.kostka * (s.odd ? 1 : 1 + (s.zdob[s.wyg] >= 25) + (s.zdob[s.wyg] >= 30)),
  ocena(s) { if (s.koniec) { const v = G.pkt(s); return s.wyg ? [-v, v] : [v, -v]; } const v = Math.tanh((koszt(s.rece[1]) - koszt(s.rece[0])) / 4) * s.kostka + (s.zdob[0] - s.zdob[1]) * .02; return [v, -v]; },
  // przestawienia i miejsca wzięcia: tylko te, które najbardziej skracają rękę
  kandydaci(s, L) {
    const h = s.rece[s.tura]; if (s.faza === 'wstaw') return L.map(r => [r, koszt(wstaw(h, s.otrz[1 - s.tura], r.v))]).sort((a, b) => a[1] - b[1]).slice(0, 4).map(x => x[0]); if (s.faza === 'daj') return L.map(r => [r, koszt(h.filter((_, i) => i !== r.o)) - R(h[r.o]) * -.02]).sort((a, b) => a[1] - b[1]).slice(0, 7).map(x => x[0]); if (!s.stol) return L;
    const W = L.filter(r => r.g !== undefined || r.d !== undefined), w = L.filter(r => r.w !== undefined).map(r => [r, koszt(wstaw(h, r.w, r.j))]).sort((a, b) => a[1] - b[1]).slice(0, 2), P = L.filter(r => r.p !== undefined).map(r => { if (r.p < 0) return [r, koszt(h)]; const t = h.slice(), [k] = t.splice(r.p, 1); t.splice(r.j, 0, k); return [r, koszt(t)]; }).sort((a, b) => a[1] - b[1]).slice(0, 3); return [...W, ...w.map(x => x[0]), ...P.map(x => x[0])];
  },
  szybki(s, L, l) {
    const los1 = T => T[Math.floor(l() * T.length)], h = s.rece[s.tura]; if (s.faza === 'kostka') return koszt(h) - koszt(s.rece[1 - s.tura]) > 3 ? 'nie' : 'tak'; if (s.faza !== 'gra') return los1(G.kandydaci(s, L)); const t0 = koszt(h); let b = null, bv = -99;
    for (const r of L) { if (r === 'x2' || r.p !== undefined || r.w !== undefined) continue; const po = r.g !== undefined ? [...h.slice(0, r.g), ...h.slice(r.g + r.n)] : h.filter((_, i) => i !== r.d), v = t0 - koszt(po) + (r.n || 1) * .12 - (r.g !== undefined ? R(h[r.g]) * .02 : 0) + l() * .3; if (v > bv) { bv = v; b = r; } } if (b && (!s.stol || bv > .5)) return b;
    // pas: jedna losowa próba poprawy zamiast pełnego przeglądu (szybkość)
    const m = s.stol.m; let q = { p: -1, j: 0 }, qv = t0; for (let i = 0; i < 8; i++) { let r, v; if (i < 2) { const k = los1(m), j = Math.floor(l() * (h.length + 1)); r = { w: k, j }; v = koszt(wstaw(h, k, j)); } else { const a = Math.floor(l() * h.length), j = Math.floor(l() * h.length), t = h.slice(); if (a === j) continue; const [k] = t.splice(a, 1); t.splice(j, 0, k); r = { p: a, j }; v = koszt(t); } if (v < qv) { qv = v; q = r; } } return q;
  },
};
const ogr = { dodaj: r => r.d !== undefined, wez: r => r.w !== undefined, przestaw: r => r.p >= 0, kostka: r => r === 'x2' };
if (isMainThread) {
  const [, , N = 100, pr = '60,60', bez = '-', Z = 1, WW = 0] = process.argv, W = +WW || Math.max(1, os.cpus().length - 2), X = (await Promise.all(Array.from({ length: W }, (_, i) => new Promise((ok, zle) => { const w = new Worker(new URL(import.meta.url), { workerData: { i, W, N: +N, P: pr.split(',').map(Number), bez, Z: +Z } }); w.on('message', ok); w.on('error', zle); })))).flat(), sr = f => X.reduce((a, x) => a + f(x), 0) / X.length, pc = f => (100 * sr(f)).toFixed(0) + '%', c = k => sr(x => x.c[k] || 0).toFixed(1);
  console.log(`próby ${pr}${bez === '-' ? '' : ', A bez: ' + bez}: A wygrywa ${pc(x => x.w)} rozdań (± ${(50 / Math.sqrt(X.length)).toFixed(0)}), średnio ${sr(x => x.d).toFixed(2)} pkt; rozdań ${X.length}; wychodzący pierwszy wygrywa ${pc(x => x.start)}; urwanych ${X.filter(x => x.urw).length}`);
  console.log(`  decyzji na osobę ${(sr(x => x.dec) / 2).toFixed(0)}; na rozdanie: zagrań ${c('g')}, dodań ${c('d')}, wzięć ${c('w')}, przestawień ${c('p')}, pas bez zmian ${c('0')}; podwojeń ${c('x2')}, oddanych rozdań ${pc(x => x.odd)}; 25+ kart ${pc(x => x.z >= 25 && !x.odd)}, 30+ ${pc(x => x.z >= 30 && !x.odd)}; karty przegranego na ręce ${sr(x => x.zost).toFixed(1)}; długość zagrań ${[1, 2, 3, 4, 5].map(i => `${i}: ${c('n' + i)}`).join(', ')}`);
} else { const { i, W, N, P, bez, Z } = workerData, out = [], zak = ogr[bez], f = L => { const Y = L.filter(r => !zak(r)); return Y.length ? Y : L; };
  for (let j = i; j < N; j += W) { const z = Z * 1e6 + (j >> 1), s = G.nowa(los(z)), A = j & 1, l = los(z * 5 + j), c = {}, g = zak ? { ...G, kandydaci: (d, L) => d.tura === A ? f(G.kandydaci(d, f(L))) : G.kandydaci(d, L) } : G; let dec = 0; s.start = (j >> 1) & 1; const start = s.start;
    while (!s.koniec) { const moj = s.tura === A; let L = G.ruchy(s); if (moj && zak) L = f(L); const r = L.length === 1 ? L[0] : (dec++, mysl(moj ? g : G, s, { prob: P[moj ? 0 : 1], ms: 1e9, los: l }).r); if (moj && zak && !L.some(x => klucz(x) === klucz(r))) throw new Error('A robi to, czego miał nie robić'); const k = typeof r === 'string' ? r : r.g !== undefined ? 'g' : r.d !== undefined ? 'd' : r.w !== undefined ? 'w' : r.p >= 0 ? 'p' : r.p < 0 ? '0' : 'start'; c[k] = (c[k] || 0) + 1; if (k === 'g') c['n' + r.n] = (c['n' + r.n] || 0) + 1; G.graj(s, r); }
    const razem = s.rece[0].length + s.rece[1].length + s.zdob[0] + s.zdob[1] + (s.stol ? s.stol.m.length : 0) + (s.wyg >= 0 && !s.odd ? 0 : 4); if (razem !== 40) throw new Error('karty się nie zgadzają: ' + razem); const v = G.pkt(s);
    out.push({ w: s.wyg < 0 ? .5 : +(s.wyg === A), start: s.wyg < 0 ? .5 : +(s.wyg === start), d: s.wyg === A ? v : -v, dec, c, odd: +s.odd, urw: s.wyg < 0, z: s.wyg < 0 ? 0 : s.zdob[s.wyg], zost: s.wyg < 0 ? 0 : s.rece[1 - s.wyg].length }); }
  parentPort.postMessage(out); }
