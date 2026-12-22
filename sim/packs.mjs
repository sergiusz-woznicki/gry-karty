// Packs Kingdoms (B. Hazard, v1.3): 3 kolory po 3 karty w rzędzie; rynek 2 x 6, pieniądze kładzione na pominiętych kartach. Równolegle.
// node sim/packs.mjs TRYB [partii] '[{opcje},...]' [gracze]     gracze np. 800,50: próby na ruch; 0 = prosty (najlepsza na oko), -1 = losowy
//   TRYB gra: % wygranych gracza 0 (co druga partia zaczyna kto inny), długość, akcje na partię, drogi, wybór na ruch
//   TRYB solo: gracz przeciw automie z zasad; opcje ai: ile kart ma automa na start (0-3)
//   zakaz: s = gracz 0 nigdy nie wykłada koloru s (czy da się wygrać inną drogą); env W: ile wątków, OD: ziarno
//   TRYB los: te same karty rozegrane 2 x M razy (M = env M, 8) z zamianą miejsc: ile wyniku siedzi w kartach
// opcje: h ♥: 'reka' (ręka 1 + ♥, oryginał) | 'akcja' (ręka 2, ♥ daje akcję); d: ile pieniędzy za każdy ♦ (2 oryginał, 1 poprawka); reka: ręka na start; start: pieniądze graczy; tal: talia jak dla tylu osób (2: 32 karty, 3: 44, 4: 52)
//   a1: 1 = zaczynający ma w pierwszej turze jedną akcję
// karta: kolor = c >> 4 (0 ♣ 1 ♦ 2 ♥ 3 ♠), ranga = c & 15 (2..10, 11 J, 12 Q, 13 K, 14 A = jokery)
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import os from 'node:os';
export const ORYG = { h: 'reka', d: 2, reka: 1 }, POPR = { h: 'akcja', d: 1, reka: 2 };
const TAL = { 2: [5, 13], 3: [3, 12], 4: [2, 11] }, KASA = { 2: [2, 3], 3: [2, 3, 3], 4: [1, 2, 3, 4] };
export const rng = z => () => { z |= 0; z = z + 0x6D2B79F5 | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const tasuj = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0, x = a[i]; a[i] = a[j]; a[j] = x; } return a; };
const MAXT = 60; // tur na gracza, potem remis

export function setup(o, r) { const n = o.solo ? 2 : o.n || 2, [lo, hi] = TAL[o.tal || n], a = [], b = [];
  for (let s = 0; s < 4; s++) { for (let v = lo; v <= 10; v++) a.push(s * 16 + v); for (let v = hi; v <= 14; v++) b.push(s * 16 + v); }
  tasuj(a, r); const kasa = o.start || KASA[n], K = kasa.reduce((x, y) => x + y, 0), zak = a.splice(0, K), rynek = a.splice(0, 12);
  const S = { o, n, r, zak, talia: tasuj(a.concat(b), r), stos: [], ryn: rynek, mon: new Array(12).fill(0), dot: 0, przet: false,
    P: Array.from({ length: n }, (_, p) => ({ m: kasa[p], h: [], t: [[], [], [], []] })), tura: 0, kto: 0, faza: 'akcja', akcji: o.a1 || 2, dl: 0, kol: [], prz: [], win: -1, nr: 0, st: null };
  if (o.solo) { S.ait = []; for (let s = 0; s < 4; s++) for (const v of [2, 3, 4, 11, 12]) S.ait.push(s * 16 + v); tasuj(S.ait, r); S.ais = []; S.P[1].auto = true;
    for (let i = 0; i < (o.ai || 0); i++) { const k = S.talia.findIndex(c => pasuje(S.P[1], c)); if (k >= 0) dodaj(S.P[1], S.talia.splice(k, 1)[0]); } }
  return S; }
const klon = S => { const Q = { ...S, zak: S.zak.slice(), talia: S.talia.slice(), stos: S.stos.slice(), ryn: S.ryn.slice(), mon: S.mon.slice(), kol: S.kol.map(x => x.slice()), prz: S.prz.slice(), st: null,
  P: S.P.map(p => ({ m: p.m, h: p.h.slice(), t: p.t.map(x => x.slice()), auto: p.auto })) }; if (S.ait) { Q.ait = S.ait.slice(); Q.ais = S.ais.slice(); } return Q; };
// czy karta wejdzie do rzędu: liczby razem z jokerami muszą dać ciąg
export function pasuje(P, c) { const t = P.t[c >> 4], v = c & 15; if (t.length >= 3) return false; if (v > 10) return true; let mi = v, ma = v; for (const x of t) { const w = x & 15; if (w <= 10) { if (w < mi) mi = w; if (w > ma) ma = w; } } return ma - mi + 1 <= t.length + 1; }
const dodaj = (P, c) => P.t[c >> 4].push(c);
const pelne = P => P.t.reduce((a, t) => a + (t.length === 3 ? 1 : 0), 0);
const limit = (S, P) => S.o.reka + (S.o.h === 'reka' ? P.t[2].length : 0);
const ile = (S, k, x = 1) => { if (S.st) S.st[k] = (S.st[k] || 0) + x; };
// gdzie leżą pieniądze za kupno z miejsca i (rząd*6 + kolumna, kolumna 0 darmowa)
function droga(S, i) { const w = i < 6 ? 0 : 6, D = []; for (let c = i % 6 - 1; c >= 0; c--) { const a = S.ryn[w + c] >= 0 && w + c !== i ? w + c : S.ryn[6 - w + c] >= 0 ? 6 - w + c : -1; if (a < 0) return null; D.push(a); } return D; }

// ruchy: 0-11 kup, 100+c zagraj, 200+c odrzuć, 300+i weź pieniądz, 500 oddaj pieniądz, 600+c oddaj kartę, 700+c odrzuć nadmiar, 999 nic
export function ruchy(S) { const P = S.P[S.kto], L = [];
  if (S.faza === 'akcja') { for (const c of P.h) if (pasuje(P, c) && !(S.zakaz && S.zakaz[S.kto] === c >> 4)) L.push(100 + c);
    if (P.h.length < limit(S, P)) for (let i = 0; i < 12; i++) if (S.ryn[i] >= 0 && !(S.dot >> i & 1) && i % 6 <= P.m && droga(S, i)) L.push(i);
    for (const c of P.h) L.push(200 + c); if (!L.length) L.push(999); }
  else if (S.faza === 'dochod') { for (let i = S.od; i < 12; i++) if (S.mon[i]) L.push(300 + i); }
  else if (S.faza === 'oddaj') { if (P.m) L.push(500); for (const c of P.h) L.push(600 + c); }
  else if (S.faza === 'nadmiar') for (const c of S.prz) L.push(700 + c);
  return L; }
function kup(S, P, i) { const D = droga(S, i); for (const a of D) { S.mon[a]++; S.dot |= 1 << a; } P.m += S.mon[i] - D.length; ile(S, 'kup' + (i % 6)); ile(S, 'zPieniedzmi', S.mon[i] ? 1 : 0); S.mon[i] = 0; const c = S.ryn[i]; S.ryn[i] = -1; S.dot &= ~(1 << i); return c; }
function wylozona(S, p, c) { const P = S.P[p], s = c >> 4; dodaj(P, c); ile(S, 'zagraj' + '♣♦♥♠'[s] + (P.auto ? 'A' : '')); if (pelne(P) >= 3) { S.win = p; return; }
  if (s === 3) { S.dl = P.t[3].length; S.kol = []; S.prz = []; let traf = false; for (let k = 1; k < S.n; k++) { const q = (p + k) % S.n, x = S.dl - S.P[q].t[0].length; if (x > 0) { if (S.P[q].m + S.P[q].h.length) { S.kol.push([q, x]); traf = true; } else ile(S, 'napadPusty'); } else ile(S, 'napadObroniony'); } if (traf) ile(S, 'napadTrafiony'); S.bije = p; if (S.kol.length) napad(S); }
  if (s === 1) { let k = S.o.d * P.t[1].length, suma = 0; for (const x of S.mon) suma += x; ile(S, 'dochodMozliwy', k); k = Math.min(k, suma); ile(S, 'dochodWziety', k);
    if (k === suma) { P.m += k; S.mon.fill(0); } else if (P.auto) { for (let c = 0; c < 6 && k; c++) for (const w of [0, 6]) while (k && S.mon[w + c]) { S.mon[w + c]--; P.m++; k--; } } else if (k) { S.faza = 'dochod'; S.dl = k; S.od = 0; } } }
// kolejny napadnięty; automa płaci sama
function napad(S) { while (S.kol.length) { const [q, x] = S.kol[0], Q = S.P[q]; if (Q.auto) { const k = Math.min(x, Q.m); Q.m -= k; S.P[S.bije].m += k; ile(S, 'oddanePieniadze', k); S.kol.shift(); continue; }
    if (x > 0 && Q.m + Q.h.length) { S.faza = 'oddaj'; S.kto = q; return; } S.kol.shift(); }
  const B = S.P[S.bije]; S.kto = S.bije; if (!B.auto && B.h.length > limit(S, B) && S.prz.length) { S.faza = 'nadmiar'; return; } S.faza = 'akcja'; }
function porzadek(S) { S.dot = 0; for (const w of [0, 6]) { let k = 0; for (let c = 0; c < 6; c++) if (S.ryn[w + c] >= 0) { const v = S.ryn[w + c], m = S.mon[w + c]; S.ryn[w + c] = -1; S.mon[w + c] = 0; S.ryn[w + k] = v; S.mon[w + k] = m; k++; }
    for (; k < 6; k++) { if (!S.talia.length && S.stos.length) { S.talia = tasuj(S.stos, S.r); S.stos = []; S.przet = true; ile(S, 'tasowanie'); } if (!S.talia.length) { ile(S, 'dziuraWRynku'); break; } S.ryn[w + k] = S.talia.pop(); } } }
function nastepny(S) { porzadek(S); S.tura = (S.tura + 1) % S.n; S.kto = S.tura; S.nr++; S.akcji = 2; S.faza = 'akcja'; if (S.nr >= MAXT * S.n) { S.win = -2; return; } if (S.P[S.tura].auto) automa(S); }
// ---- automa solo
function autoKarta(S, karta) { const A = S.P[1], C = S.P[0], L = []; for (let i = 0; i < 12; i++) if (S.ryn[i] >= 0 && !(S.dot >> i & 1) && i % 6 <= A.m && droga(S, i)) L.push(i); if (!L.length) return -1;
  const hel = i => pasuje(A, S.ryn[i]), zlo = i => pasuje(C, S.ryn[i]), wygra = (P, i) => pasuje(P, S.ryn[i]) && P.t[S.ryn[i] >> 4].length === 2 && pelne(P) === 2;
  const naj = (K, f = i => i % 6) => K.length ? K.sort((a, b) => f(a) - f(b) || hel(b) - hel(a) || zlo(b) - zlo(a) || S.mon[b] - S.mon[a] || a - b)[0] : -1;
  let x = naj(L.filter(i => wygra(A, i))); if (x >= 0) return x; x = naj(L.filter(i => wygra(C, i))); if (x >= 0) { ile(S, 'automaBlokuje'); return x; }
  const v = karta & 15; x = v === 12 ? naj(L.filter(hel)) : v === 11 ? naj(L.filter(zlo)) : naj(L.filter(i => hel(i) && S.ryn[i] >> 4 === karta >> 4)); if (x >= 0) return x;
  x = naj(L.filter(hel)); if (x >= 0) return x; x = naj(L.filter(zlo)); if (x >= 0) return x; return naj(L, i => -(S.mon[i] - i % 6)); }
function autoKup(S, karta) { const i = autoKarta(S, karta); if (i < 0) return; const c = kup(S, S.P[1], i); if (!pasuje(S.P[1], c)) { S.stos.push(c); ile(S, 'automaOdrzuca'); return; } wylozona(S, 1, c); return c; }
function automa(S) { if (!S.ait.length) S.ait = tasuj(S.ais.splice(0), S.r); const k = S.ait.pop(); S.ais.push(k); const c = autoKup(S, k); if (c !== undefined && c >> 4 === 2 && S.win < 0) autoKup(S, 12); if (S.win < 0) autoDalej(S); }
function autoDalej(S) { if (S.faza !== 'akcja') return; while (S.prz.length) { const c = S.prz.shift(), h = S.P[1].h; h.splice(h.indexOf(c), 1); if (pasuje(S.P[1], c)) { const r = S.prz; wylozona(S, 1, c); S.prz = r.concat(S.prz.filter(x => !r.includes(x))); if (S.win >= 0 || S.faza !== 'akcja') return; } else S.stos.push(c); } nastepny(S); }
// ---- ruch
export function graj(S, a) { const P = S.P[S.kto], tura = S.tura; const zdejm = c => P.h.splice(P.h.indexOf(c), 1);
  if (S.faza === 'akcja') { S.akcji--; if (a < 12) P.h.push(kup(S, P, a)); else if (a < 200) { zdejm(a - 100); if (S.o.h === 'akcja' && (a - 100) >> 4 === 2) { S.akcji++; ile(S, 'wolnaAkcja'); } wylozona(S, S.kto, a - 100); } else if (a < 300) { zdejm(a - 200); S.stos.push(a - 200); ile(S, 'odrzuc'); } else ile(S, 'nic'); }
  else if (S.faza === 'dochod') { const i = a - 300; S.mon[i]--; P.m++; S.od = i; if (!--S.dl || !ruchy(S).length) S.faza = 'akcja'; }
  else if (S.faza === 'oddaj') { const B = S.P[S.bije]; if (a === 500) { P.m--; B.m++; ile(S, 'oddanePieniadze'); } else { zdejm(a - 600); B.h.push(a - 600); S.prz.push(a - 600); ile(S, 'oddaneKarty'); } S.kol[0][1]--; S.kol[0] = S.kol[0].slice(); if (!S.kol[0][1] || !(P.m + P.h.length)) S.kol.shift(); napad(S); if (S.P[S.bije].auto) { if (S.faza === 'akcja') autoDalej(S); return; } }
  else if (S.faza === 'nadmiar') { zdejm(a - 700); S.stos.push(a - 700); S.prz.splice(S.prz.indexOf(a - 700), 1); if (P.h.length <= limit(S, P) || !S.prz.length) S.faza = 'akcja'; }
  if (S.win === -1 && S.faza === 'akcja' && S.akcji <= 0 && S.tura === tura) nastepny(S); }
// ---- ocena jednego ruchu na oko (prosty gracz, także do dogrywania prób)
function waga(S, a) { const p = S.kto, P = S.P[p]; const plan = c => { const t = P.t[c >> 4]; let k = 0; for (const x of P.t) if (x !== t && x.length > t.length) k++; return k < 3 ? 1 + t.length : .3; };
  if (S.faza === 'dochod') return 1 + S.mon[a - 300]; if (S.faza === 'nadmiar') return pasuje(P, a - 700) ? 1 : 4;
  if (S.faza === 'oddaj') return a === 500 ? 2 : pasuje(P, a - 600) ? 1 : 6;
  const gra = c => { const s = c >> 4, t = P.t[s].length; if (t === 2 && pelne(P) === 2) return 1000; let w = 4 + plan(c) * 2; if (s === 3) for (let q = 0; q < S.n; q++) if (q !== p) w += 1.5 * Math.min(S.P[q].m + S.P[q].h.length, Math.max(0, t + 1 - S.P[q].t[0].length)); if (s === 1) { let m = 0; for (const x of S.mon) m += x; w += Math.min(m, S.o.d * (t + 1)); } return w; };
  if (a === 999) return 1; if (a >= 200) return pasuje(P, a - 200) ? .1 : 3; if (a >= 100) return gra(a - 100);
  const c = S.ryn[a], koszt = a % 6; let w = pasuje(P, c) ? gra(c) * (S.akcji > 1 || gra(c) < 1000 ? 1 : .5) : .5; w += 1.2 * S.mon[a] - .9 * koszt; if ((c & 15) > 10) w += 1.5;
  for (let q = 0; q < S.n; q++) if (q !== p && pasuje(S.P[q], c) && S.P[q].t[c >> 4].length === 2 && pelne(S.P[q]) === 2) w += 25; return Math.max(.05, w); }
function prosty(S, L) { let b = L[0], bw = -1; for (const a of L) { const w = waga(S, a) + S.r() * .01; if (w > bw) { bw = w; b = a; } } return b; }
function proba(S) { const r = S.r; while (S.win === -1) { const L = ruchy(S); let a = L[0]; if (L.length > 1) { let su = 0; const W = L.map(x => { const w = waga(S, x), v = w * w; su += v; return v; }); let x = r() * su; for (let i = 0; i < L.length; i++) if ((x -= W[i]) <= 0) { a = L[i]; break; } } graj(S, a); } return S.win; }
// ---- gracz myślący: drzewo prób z tasowaniem nieznanych kart (ręce są jawne: wszystko kupuje się z odkrytego rynku)
export function mysl(S, ile_, info) { const L0 = ruchy(S); if (L0.length === 1) { return L0[0]; } const r = S.r, kor = { d: new Map(), n: 0 };
  for (let k = 0; k < ile_; k++) { const Q = klon(S); if (Q.przet) tasuj(Q.talia, r); else { const u = Q.talia.concat(Q.zak); tasuj(u, r); Q.zak = u.splice(0, Q.zak.length); Q.talia = u; } if (Q.ait) tasuj(Q.ait, r);
    let w = kor; const sc = []; while (Q.win === -1) { const L = ruchy(Q), kto = Q.kto; let nowy = null, b = null, bv = -1, brak = 0;
      for (const a of L) { const x = w.d.get(a); if (!x) { brak++; const g = waga(Q, a) * (.5 + r()); if (g > bv || !nowy) { nowy = a; bv = g; } } }
      let a = nowy; if (brak) { b = { d: new Map(), n: 0, v: 0, av: 0, kto }; w.d.set(a, b); } else { bv = -1; for (const y of L) { const x = w.d.get(y); x.av++; const u = x.v / x.n + .6 * Math.sqrt(Math.log(x.av + 1) / x.n); if (u > bv) { bv = u; b = x; a = y; } } }
      sc.push(b); graj(Q, a); w = b; if (brak) break; }
    const win = Q.win === -1 ? proba(Q) : Q.win; for (const x of sc) { x.n++; x.v += win === x.kto ? 1 : win === -2 ? 1 / S.n : 0; } }
  let b = null, bn = -1; for (const [a, x] of kor.d) if (x.n > bn) { bn = x.n; b = a; }
  if (info) { const best = kor.d.get(b), v = best.v / best.n; info.L = L0.length; info.dobre = [...kor.d.values()].filter(x => x.n >= bn * .25 && x.v / x.n >= v - .05).length; info.v = v; } return b; }
const ruch = (S, sila, info) => { const L = ruchy(S); return L.length === 1 ? L[0] : sila < 0 ? L[S.r() * L.length | 0] : sila === 0 ? prosty(S, L) : mysl(S, sila, info); };
export function partia(o, sily, z, zb) { const S = setup(o, rng(z)); S.r = rng(z * 31 + (zb || 7)); S.st = {}; if (o.zakaz >= 0) S.zakaz = { [z % S.n]: o.zakaz }; let t1 = -1, t2 = -1; const st = S.st, F = []; let dec = 0, op = 0, dob = 0, zm = 0, lid = -1; const kol = S.P.map(() => []);
  while (S.win === -1) { const p = S.kto, info = {}, a = ruch(S, sily[p], info); if (S.faza === 'akcja') { dec++; op += ruchy(S).length; if (info.dobre) { dob += info.dobre; st.dobrychN = (st.dobrychN || 0) + 1; const l = info.v > .6 ? p : info.v < .4 && S.n === 2 ? 1 - p : lid; if (lid >= 0 && l !== lid) zm++; lid = l; } if (a >= 100 && a < 200) kol[p].push((a - 100) >> 4); } graj(S, a); if (t1 < 0 && S.przet) t1 = S.nr; if (t2 < 0 && S.P.some(P => pelne(P) >= 2)) t2 = S.nr; }
  return { poT: t1 < 0 ? 0 : (S.nr - t1) / Math.max(1, S.nr), po2: t2 < 0 ? 0 : (S.nr - t2) / S.n, win: S.win, tur: S.nr / S.n, st, dec, op, dob, zm, wz: S.win >= 0 ? S.P[S.win].t.map(t => t.length) : null, pusty: S.P.map(P => P.t.map(t => t.length)), first: S.win >= 0 ? kol[S.win][0] : -1 }; }

if (!isMainThread && workerData?.packs) { const { tryb, o, sily, od, ile: N, M } = workerData, W = [];
  for (let i = 0; i < N; i++) { const z = od + i;
    if (tryb === 'solo') { const x = partia({ ...o, solo: 1 }, [sily[0], 0], z); x.g = 0; W.push(x); }
    else if (tryb === 'los') { let s = 0; const c = []; for (let k = 0; k < M; k++) { const x = partia(o, [sily[0], sily[0]], z, 1000 + k); c.push(x.win === 0 ? 1 : x.win === -2 ? .5 : 0); } W.push({ c }); }
    else { const n = o.n || 2, g = z % n, x = partia(o, Array.from({ length: n }, (_, p) => p === g ? sily[0] : sily[1]), z); x.g = g; W.push(x); } }
  parentPort.postMessage(W); }
else if (isMainThread && process.argv[1]?.endsWith('packs.mjs')) { const tryb = process.argv[2] || 'gra', N = +(process.argv[3] || 200), WAR = JSON.parse(process.argv[4] || '[{}]'), sily = (process.argv[5] || '400,0').split(',').map(Number), W = +process.env.W || Math.min(os.cpus().length, 7), M = +(process.env.M || 8);
  for (const w of WAR) { const t0 = Date.now(), o = { ...(w.w === 'popr' ? POPR : ORYG), ...w }; const R = (await Promise.all(Array.from({ length: W }, (_, i) => new Promise((ok, zle) => { const x = new Worker(new URL(import.meta.url), { workerData: { packs: 1, tryb, o, sily, od: i * 100000 + (+(process.env.OD || 0)), ile: Math.ceil(N / W), M } }); x.on('message', ok); x.on('error', zle); })))).flat();
    const pr = (k, n = R.length) => (100 * k / n).toFixed(0) + '%', sr = f => (R.reduce((a, x) => a + f(x), 0) / R.length), n = o.solo || tryb === 'solo' ? 2 : o.n || 2;
    console.log(`\n== ${tryb} ${JSON.stringify(w)} gracze ${sily} partii ${R.length} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
    if (tryb === 'los') { const p = R.map(x => x.c.reduce((a, b) => a + b, 0) / M), m = p.reduce((a, b) => a + b, 0) / p.length, v = p.reduce((a, b) => a + (b - m) ** 2, 0) / (p.length - 1), szum = p.reduce((a, b) => a + b * (1 - b), 0) / p.length / (M - 1); console.log(`zaczynający ${pr(m, 1)}; udział układu kart w wyniku ${((v - szum) / (m * (1 - m))).toFixed(2)}; rozdania prawie przesądzone (≥ 7/8): ${pr(p.filter(x => x >= .875 || x <= .125).length)}`); continue; }
    const wg = R.filter(x => x.win === x.g).length, rem = R.filter(x => x.win === -2).length; console.log(`gracz 0 wygrywa ${pr(wg)} (błąd ±${(100 * Math.sqrt(.25 / R.length)).toFixed(0)}), remis ${pr(rem)}; miejsca ${Array.from({ length: n }, (_, p) => pr(R.filter(x => x.win === p).length))}; tur na gracza ${sr(x => x.tur).toFixed(1)}; możliwych ruchów na akcję ${(sr(x => x.op) / sr(x => x.dec)).toFixed(1)}, dobrych ${(sr(x => x.dob) / Math.max(1e-9, sr(x => x.st.dobrychN || 0))).toFixed(1)}; zmian prowadzenia ${sr(x => x.zm).toFixed(1)}; część partii po wyczerpaniu talii ${pr(sr(x => x.poT), 1)}; tur na gracza od pierwszego 2/3 do końca ${sr(x => x.po2).toFixed(1)}`);
    const K = [...new Set(R.flatMap(x => Object.keys(x.st)))].filter(k => k !== 'dobrychN').sort(); console.log('na partię: ' + K.map(k => `${k} ${sr(x => x.st[k] || 0).toFixed(1)}`).join(', '));
    const Z = R.filter(x => x.wz), bez = [0, 1, 2, 3].map(s => pr(Z.filter(x => x.wz[s] < 3).length, Z.length)), zero = [0, 1, 2, 3].map(s => pr(Z.filter(x => !x.wz[s]).length, Z.length)); console.log(`zwycięzca bez pełnego ♣♦♥♠: ${bez}; w ogóle bez: ${zero}; zaczął od: ${[0, 1, 2, 3].map(s => pr(Z.filter(x => x.first === s).length, Z.length))}`); } }
