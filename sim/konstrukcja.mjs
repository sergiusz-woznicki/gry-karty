// Konstrukcja (R. Abbott 1963; L. Pijanowski, Przewodnik gier, s. 365-370): czy partie nie są za długie i czy nie decyduje talia.
// node sim/konstrukcja.mjs [partii] [ziarno] [wysokość trasy] [losowo|naprzemian] [pary poziomów, np. zachlanny-losowy,myslacy-zachlanny] [króle: wracaja|odpadaja]
// losowo = jak u autora: jedna talia, gra ten, czyj kolor wyszedł; naprzemian = wariant: każdy ma swoją talię, tury na zmianę.
// Plansza: pole = r * W + x; x parzyste = karta pionowa, nieparzyste = pozioma, r = rząd (0 = dżokery). Przyjęte, bo w książce niejasne: pionki nie przeskakują przez wrogie; nie liczy się objazd, tylko dojście do rzędu H i powrót.
import { los, tasuj } from '../stolik/wspolne/los.js';
const N = +process.argv[2] || 50, ziarno = +process.argv[3] || 1, H = +process.argv[4] || 10, TRYB = process.argv[5] || 'losowo', PARY = (process.argv[6] || 'zachlanny-losowy,zachlanny-zachlanny,myslacy-zachlanny,myslacy-myslacy').split(',').map(x => x.split('-')), KROLE = process.argv[7] || 'wracaja';
const W = 19, RZ = H + 2, P = W * RZ, DOM = [8, 10], l = los(ziarno), LIMIT = 3000;
const wart = k => Math.min(10, k & 15), KROL = 13; // karta = gracz * 16 + ranga
const SAS = Array.from({ length: P }, (_, i) => { const r = Math.floor(i / W), x = i % W, o = []; if (x) o.push(i - 1); if (x < W - 1) o.push(i + 1); if (x % 2 === 0) { if (r) o.push(i - W); if (r < RZ - 1) o.push(i + W); } return o; });
// koszt wejścia na kartę v w turach gracza: 13 / liczba rang, które na to pozwalają (król nie), razy 4
const KROK = Array.from({ length: 11 }, (_, v) => v ? Math.round(4 * 13 / (13 - v)) : 4), BUDOWA = 11, POWROT = 6, BLOK = 100, BLOKDUZY = 12;
const nowa = () => { const s = { b: new Int8Array(P).fill(-1), duzy: DOM.slice(), male: [[], []], szczyt: [false, false], t: 0 }; s.b[DOM[0]] = s.b[DOM[1]] = 0; return s; };
const stoi = (s, p, i) => s.duzy[p] === i || s.male[p].includes(i), zajete = (s, p, i) => i >= W && stoi(s, 1 - p, i);
const maRuch = (s, p) => SAS[s.duzy[p]].some(i => s.b[i] >= 0 && !zajete(s, p, i));
function zasieg(s, p, od, v, ile) { const w = new Set(); let f = [od]; const był = new Set([od]); while (ile-- && f.length) { const g = []; for (const i of f) for (const j of SAS[i]) if (!był.has(j) && s.b[j] >= 0 && s.b[j] <= v && !zajete(s, p, j)) { był.add(j); w.add(j); g.push(j); } f = g; } return [...w]; }
/** Ruchy: ['b', pole] budowa, ['d', pole] duży pion, ['m', nr, pole] mały (nr = -1: nowy, stawiany na dżokerze), ['z'] zrzut. */
function ruchy(s, k) {
  const p = s.t, r = k & 15, v = wart(k), L = [], nowy = r === KROL && s.male[p].length < 12;
  if (nowy) { L.push(['m', -1, DOM[p]]); for (const j of zasieg(s, p, DOM[p], 10, 3)) L.push(['m', -1, j]); return L.filter(m => dobry(s, m)); }
  L.push(['z']); for (const i of SAS[s.duzy[p]]) if (s.b[i] >= 0 && s.b[i] <= v && !zajete(s, p, i)) L.push(['d', i]);
  const bylo = new Set(); s.male[p].forEach((i, n) => { if (bylo.has(i)) return; bylo.add(i); for (const j of zasieg(s, p, i, v, 3)) if (dobry(s, ['m', n, j])) L.push(['m', n, j]); });
  if (r !== KROL) for (let i = 0; i < P; i++) if (s.b[i] < 0 && SAS[i].some(j => s.b[j] >= 0)) L.push(['b', i]);
  return L;
}
function dobry(s, m) { const d = 1 - s.t; if (!maRuch(s, d)) return true; const c = graj(s, m, 0), ok = maRuch(s, d); cofnij(s, m, c); return ok; }
function graj(s, m, k) { const p = s.t; if (m[0] === 'b') s.b[m[1]] = wart(k); else if (m[0] === 'd') { const c = [s.duzy[p], s.szczyt[p]]; s.duzy[p] = m[1]; if (m[1] >= H * W && m[1] % W % 2 === 0) s.szczyt[p] = true; return c; } else if (m[0] === 'm') { if (m[1] < 0) s.male[p].push(m[2]); else { const c = s.male[p][m[1]]; s.male[p][m[1]] = m[2]; return c; } } }
function cofnij(s, m, c) { const p = s.t; if (m[0] === 'b') s.b[m[1]] = -1; else if (m[0] === 'd') [s.duzy[p], s.szczyt[p]] = c; else if (m[0] === 'm') { if (m[1] < 0) s.male[p].pop(); else s.male[p][m[1]] = c; } }
const wygral = (s, p) => s.szczyt[p] && s.duzy[p] === DOM[p];
// najkrótsza droga: koszt wejścia na pole; kubełki zamiast kolejki
const kub = Array.from({ length: 1200 }, () => []), kosz = new Int16Array(P);
function drogi(zrodla, wstecz) { const d = new Int16Array(P).fill(1199); let ile = 0; for (const z of zrodla) { const k = 0; d[z] = k; kub[k].push(z); ile++; } for (let k = 0; ile && k < 1199; k++) while (kub[k].length) { const i = kub[k].pop(); ile--; if (d[i] !== k) continue; for (const j of SAS[i]) { const n = Math.min(1198, k + (wstecz ? kosz[i] : kosz[j])); if (n < d[j]) { d[j] = n; kub[n].push(j); ile++; } } } return d; }
/** Ile tur (razy 4) gracz p potrzebuje jeszcze do wygranej, gdy nikt już nie przeszkadza. */
function dystans(s, p) {
  if (wygral(s, p)) return -400; const ustaw = pusty => { for (let i = 0; i < P; i++) kosz[i] = s.b[i] < 0 ? pusty : KROK[s.b[i]]; for (const j of s.male[1 - p]) if (j >= W) kosz[j] = BLOK; const e = s.duzy[1 - p]; if (e >= W) kosz[e] += BLOKDUZY; };
  if (s.szczyt[p]) { ustaw(BUDOWA); return drogi([DOM[p]], true)[s.duzy[p]]; }
  ustaw(BUDOWA); const a = drogi([s.duzy[p]], false); ustaw(POWROT); const b = drogi([DOM[p]], true); let m = 9999; for (let x = 0; x < W; x += 2) m = Math.min(m, a[H * W + x] + b[H * W + x]); return m;
}
const ocena = (s, p) => dystans(s, 1 - p) - dystans(s, p);
function oceny(s, k) { return ruchy(s, k).map(m => { const c = graj(s, m, k), o = ocena(s, s.t) + l(); cofnij(s, m, c); return { m, o }; }).sort((a, b) => b.o - a.o); }
const reszta = []; // karty, które jeszcze wyjdą (kolejności bot nie zna: losuje)
const BOT = {
  losowy: (s, k) => { const L = ruchy(s, k), d = L.filter(m => m[0] === 'd'), w = d.filter(m => s.szczyt[s.t] ? m[1] < s.duzy[s.t] : m[1] > s.duzy[s.t]), t = w.length ? w : L; return t[Math.floor(l() * t.length)]; }, // idzie do przodu, gdy może, reszta byle jak
  zachlanny: (s, k) => oceny(s, k)[0].m,
  // myślący: 5 najlepszych ruchów, dla każdego te same wylosowane następne karty i najlepsza odpowiedź na każdą
  myslacy: (s, k) => { const O = oceny(s, k).slice(0, 5); if (O.length < 2 || O[0].o > 300) return O[0].m; const p = s.t, C = reszta.length ? Array.from({ length: 8 }, () => reszta[Math.floor(l() * reszta.length)]) : []; let naj = -1e9, r = O[0].m; for (const x of O) { const c = graj(s, x.m, k); let v = x.o * .2; for (const q of C) { s.t = q >> 4; const o = oceny(s, q)[0].o; v += (s.t === p ? o : -o) / C.length; } s.t = p; cofnij(s, x.m, c); if (v > naj) { naj = v; r = x.m; } } return r; },
};
const TALIA = []; for (let t = 0; t < 3; t++) for (const p of [0, 1]) for (let i = 0; i < 2; i++) for (let r = 1; r <= 13; r++) TALIA.push(p * 16 + r);
const splot = t => { const a = t.filter(k => !(k >> 4)), b = t.filter(k => k >> 4), o = []; while (a.length || b.length) { if (a.length) o.push(a.shift()); if (b.length) o.push(b.shift()); } return o; }, uloz = t => TRYB === 'naprzemian' ? splot(t) : t;
/** W talii same króle: każdy zdejmuje z planszy 10 swoich kart (nie spod pionów), najpierw te, których brak najbardziej mu pomaga. */
function zdejmij(s, kto, stos) { for (let i = 0; i < 20; i++) { const p = i % 2; let naj = -1e9, x = -1; for (const [j, k] of kto) if (k >> 4 === p && ![0, 1].some(q => stoi(s, q, j))) { const v = s.b[j]; s.b[j] = -1; const o = ocena(s, p) + l(); s.b[j] = v; if (o > naj) { naj = o; x = j; } } if (x < 0) continue; stos.push(kto.get(x)); kto.delete(x); s.b[x] = -1; } }
function partia(boty, talia, st) {
  const s = nowa(); let t = talia.slice(), stos = [], n = 0, prow = 0, zmiany = 0; const kart = [0, 0], kto = new Map(); // pole -> karta
  while (n < LIMIT) { if (!t.length) { if (!stos.some(k => (k & 15) !== KROL)) { zdejmij(s, kto, stos); st.zdjete++; } t = uloz(tasuj(stos, l)); stos = []; st.tasowan++; }
    const k = t.shift(); s.t = k >> 4; reszta.length = 0; reszta.push(...t); n++; kart[s.t]++; const m = BOT[boty[s.t]](s, k), r = (k & 15) === KROL ? 'krol' : ({ b: 'budowa', d: 'duzy', m: 'maly', z: 'zrzut' })[m[0]]; st.akcje[r] = (st.akcje[r] || 0) + 1;
    if (m[0] === 'b') { const x = m[1] % W; st.poziomo += x % 2; kto.set(m[1], k); } graj(s, m, k); if (m[0] !== 'b' && !(KROLE === 'odpadaja' && m[0] === 'm' && m[1] < 0)) stos.push(k);
    if (n % 10 === 0) { const o = Math.sign(ocena(s, 0)); if (o && prow && o !== prow) zmiany++; if (o) prow = o; } if (n === 40) st.polowa = Math.sign(ocena(s, 0));
    if (wygral(s, s.t)) { st.dl.push(n); st.zmiany.push(zmiany); st.male.push(s.male[0].length + s.male[1].length); st.przewaga.push((kart[s.t] - kart[1 - s.t])); if (st.polowa) { st.p40n++; st.p40 += st.polowa === (s.t ? -1 : 1); } return s.t; } }
  st.bez++; return -1;
}
const sr = a => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length), kw = (a, q) => a.slice().sort((x, y) => x - y)[Math.floor(q * a.length)], pr = x => (100 * x).toFixed(0) + '%';
// to samo ułożenie talii dwa razy, drugi raz z zamianą kolorów między botami
for (const [a, b] of PARY) { const st = { dl: [], akcje: {}, tasowan: 0, zdjete: 0, poziomo: 0, zmiany: [], male: [], przewaga: [], p40: 0, p40n: 0, bez: 0 }; let wa = 0, g = 0, tenSam = 0, par = 0; const t0 = Date.now();
  for (let i = 0; i < N; i++) { const t = uloz(tasuj(TALIA.slice(), l)), x = partia([a, b], t, st), y = partia([b, a], t, st); if (x >= 0) { g++; wa += x === 0; } if (y >= 0) { g++; wa += y === 1; } if (x >= 0 && y >= 0) { par++; tenSam += x === y; } }
  const ile = Object.values(st.akcje).reduce((x, y) => x + y, 0);
  console.log(`${a} - ${b} (H ${H}, ${TRYB}, króle ${KROLE}): wygrane ${pr(wa / g)} z ${g}, bez końca ${st.bez}, zdejmowanie kart ${st.zdjete}, tasowań ${st.tasowan}; kart na partię śr. ${sr(st.dl).toFixed(0)}, 10-90%: ${kw(st.dl, .1)}-${kw(st.dl, .9)}; ten sam kolor wygrywa obie partie na tej samej talii ${pr(tenSam / par)}; zwycięzca miał kart więcej o ${sr(st.przewaga).toFixed(1)}, więcej kart miał ${pr(st.przewaga.filter(x => x > 0).length / g)}; prowadzący po 40 kartach wygrywa ${pr(st.p40 / st.p40n)}; zmian prowadzenia ${sr(st.zmiany).toFixed(1)}; małych pionów ${sr(st.male).toFixed(1)}; akcje ${Object.entries(st.akcje).map(([k, v]) => `${k} ${pr(v / ile)}`).join(', ')}, poziomych wśród budów ${pr(st.poziomo / st.akcje.budowa)}; ${((Date.now() - t0) / 1000).toFixed(0)} s`); }
