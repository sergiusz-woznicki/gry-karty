// Dwa miasta: własny projekt (solo, tylko na Stolik), mniejsza przeróbka A Game of 2 Cities (Jan Schröder, konkurs BGG 2026). Zasady: gry/wybrane/solo-dwa-miasta.txt, pomiary: sim/dwamiasta.mjs.
// Mapa 7 x 7: s.t[c] karta (0: woda), s.z[c] zakryta, s.m[c] miejscowy, s.p[c] pomnik (1 mój, 2 Valdrady), s.w[c] wartość karty w moim mieście (0: nie miasto), s.vp pole Valdrady.
// s.V[kolor] wartości Valdrady (karty s.vk), s.os kolory epok, s.pary[epoka] pary kart, s.kol[kolor] targ, s.tal talia, s.go odrzucone, s.mE, s.mV miejscowi w miastach, s.X[kolor] ile razy było zdarzenie, s.kara akcji mniej.
// Fazy: 'karta' (s.para), 'akcje' (s.ile). Ruchy: { k, d } karta z pary do miasta na pole d, { k, targ }, { b, d } budowa kartą z pola b, { g: [kolor, nr], d } zakup z targu, { m } przesiedlenie, { h } pomnik, 'koniec'.
import { K, R, S, karta, karty, ile_, kolor, talia } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
export const B = 7, N = B * B, T104 = [...talia(1, 13), ...talia(1, 13).map(k => k + 128)], RUND = 4, USTAW = { bez: '', mur: 2, sila: 0, marsz: 1, start: 3 }, CELE = [3, 8, 5, 14]; // ♣ dzielnice, ♦ miejscowi, ♥ pomniki, ♠ karty miasta
const OB = [], PR = []; for (let c = 0; c < N; c++) { const r = c / B | 0, k = c % B, o = [], p = []; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if ((a || b) && r + a >= 0 && r + a < B && k + b >= 0 && k + b < B) { const d = (r + a) * B + k + b; o.push(d); if (!a || !b) p.push(d); } OB.push(o); PR.push(p); }
const fig = k => R(k) > 10, bez = x => USTAW.bez.includes(x);
/** Wszystko, co wynika z miasta: v wartości kolorów, dz dzielnice, je ile głów wyżywi, n kart, z zasięg. */
export function stan(s) {
  const v = [0, 0, 0, 0], dz = [0, 0, 0, 0], w = new Uint8Array(N), q = []; let n = 0;
  for (let c = 0; c < N; c++) if (s.w[c]) { n++; const k = S(s.t[c]); if (s.w[c] > v[k]) v[k] = s.w[c]; if (!w[c] && !dz[k]) { let i = q.length, a = i; w[c] = 1; q.push(c); for (; i < q.length; i++) for (const d of PR[q[i]]) if (s.w[d] && !w[d] && S(s.t[d]) === k) { w[d] = 1; q.push(d); } if (q.length - a > 2) dz[k] = 1; } } const mo = bez('M') ? [0, 0, 0, 0] : dz;
  const z = new Uint8Array(N); q.length = 0; for (let c = 0; c < N; c++) if (s.w[c]) { z[c] = 1; q.push(c); } const n0 = q.length;
  for (let i = 0; i < q.length; i++) { const c = q[i]; if (i >= n0 && (s.z[c] || !mo[0] && !fig(s.t[c]) && R(s.t[c]) > v[0])) continue; for (const d of OB[c]) if (!z[d] && s.t[d]) { z[d] = 1; q.push(d); } }
  return { v, dz, je: v[1] + (mo[1] ? 3 : 0), n, z, mo };
}
/** Ludzie = akcje: jeden i po jednym za każde pełne cztery karty miasta, najwyżej 6. */
export const ludzie = n => Math.min(6, 1 + (n >> 2)); const ilu = s => s.mE, pomn = (s, k) => { let n = 0; for (let c = 0; c < N; c++) if (s.p[c] === k) n++; return n; }, dziel = x => x.dz[0] + x.dz[1] + x.dz[2] + x.dz[3];
/** Cele: ile jest i ile trzeba, w kolejności ♣ ♦ ♥ ♠. */
export const cele = (s, x = stan(s)) => [dziel(x), s.mE, pomn(s, 1), x.n]; const osiag = c => c.reduce((a, y, i) => a + (y >= CELE[i] ? 1 : 0), 0);
export const wygrana = s => s.mE > s.mV && osiag(cele(s)) >= s.trzeba;
/** Wartość karty k na polu d mojego miasta, 0: nie wolno. Liczba: o 1 różna od każdego sąsiada w mieście; figura: o 1 więcej niż najwyższy sąsiad. */
export function pasuje(s, k, d) { let m = 0; const r = R(k); for (const a of PR[d]) { const w = s.w[a]; if (!w) continue; if (w > m) m = w; if (r < 11 && Math.abs(w - r) !== 1) return 0; } return !m ? 0 : r > 10 ? Math.min(13, m + 1) : r; }
/** Ile kart może mieć miasto. */
export const mury = x => Math.max(6, x.v[1] + USTAW.mur);
const wolne = (s, x) => { const L = [], jest = x.n < mury(x); for (let c = 0; c < N; c++) if (s.w[c]) L.push(c); else if (jest && c !== s.vp && !s.m[c] && !s.p[c]) for (const a of PR[c]) if (s.w[a]) { L.push(c); break; } return L; };
const droga = s => { const D = new Uint8Array(N).fill(99), q = [s.vp]; D[s.vp] = 0; for (let i = 0; i < q.length; i++) for (const d of OB[q[i]]) if (D[d] === 99 && s.t[d] && !s.w[d]) { D[d] = D[q[i]] + 1; q.push(d); } return D; };
const naMape = s => { let b = -1; for (let c = 0; c < N; c++) if (s.t[c] && !s.z[c] && !s.w[c] && !s.m[c] && !s.p[c] && c !== s.vp && !fig(s.t[c]) && (b < 0 || R(s.t[c]) > R(s.t[b]))) b = c; if (b >= 0) s.m[b] = 1; return b; };
function ida(s, ilu, kroki) { // tylu najbliższych miejscowych idzie do Valdrady; ilu z nich doszło
  const D = droga(s), F = []; for (let c = 0; c < N; c++) if (s.m[c] && D[c] < 99) F.push(c); F.sort((a, b) => D[a] - D[b] || a - b); let n = 0;
  for (let c of F.slice(0, ilu)) { s.m[c] = 0; for (let i = 0; i < kroki && c !== s.vp; i++) { let b = -1; for (const d of OB[c]) if (D[d] < D[c] && (d === s.vp || !s.m[d] && !s.z[d]) && (b < 0 || D[d] < D[b])) b = d; if (b < 0) break; c = b; } if (c === s.vp) { s.mV++; n++; } else s.m[c] = 1; } return n; }
const oso = n => ile_(n, 'miejscowy', 'miejscowych', 'miejscowych');
function wyrownaj(s) { const j = stan(s).je; let n = 0; while (s.mE && ilu(s) > j) { s.mE--; naMape(s); n++; } if (n) s.zd.push(`brakuje jedzenia: odchodzi ${oso(n)}`); }
function odkryj(s) { for (;;) { const z = stan(s).z; let b = false; for (let c = 0; c < N; c++) if (z[c] && s.z[c]) { s.z[c] = 0; b = true; } if (!b) return; } }
function naTarg(s, k) { const c = S(k); s.kol[c].push(k); if (s.kol[c].length < 3) return; s.go.push(...s.kol[c].splice(0)); s.X[c] = Math.min(3, s.X[c] + 1); if (!bez('Z')) zdarzenie(s, c, s.X[c]); }
const NAZWA = ['Osuwisko', 'Drożyzna', 'Tęsknota', 'Wędrówka'];
const spojne = (s, bezC) => { let a = -1, n = 0; for (let c = 0; c < N; c++) if (s.w[c] && c !== bezC) { n++; a = c; } const w = new Set([a]), q = [a]; for (let i = 0; i < q.length; i++) for (const d of PR[q[i]]) if (s.w[d] && d !== bezC && !w.has(d)) { w.add(d); q.push(d); } return q.length === n; };
export const pewna = (s, c) => { const k = c % B, e = d => d >= 0 && d < N && s.w[d]; for (const a of [-B, B]) for (const b of [-1, 1]) if (k + b >= 0 && k + b < B && e(c + a) && e(c + b) && e(c + a + b)) return true; return false; };
function zdarzenie(s, c, X) {
  let t = ''; if (c === 0) { const u = []; for (let i = 0; i < X; i++) { let b = -1, n = 0; for (let d = 0; d < N; d++) if (s.w[d]) { n++; if (!pewna(s, d) && (b < 0 || s.w[d] < s.w[b]) && spojne(s, d)) b = d; } if (b < 0 || n < 5) break; u.push(s.t[b]); s.go.push(s.t[b]); s.t[b] = 0; s.w[b] = 0; } t = u.length ? `miasto traci ${karty(u)}` : 'miasto stoi mocno'; }
  else if (c === 1) { s.kara += X; t = `w następnej turze ${ile_(X, 'akcja', 'akcje', 'akcji')} mniej`; }
  else if (c === 2) { const n = Math.min(X, s.mE); s.mE -= n; for (let i = 0; i < n; i++) naMape(s); t = n ? `odchodzi od ciebie ${oso(n)}` : 'nie ma kto odejść'; }
  else { const n = ida(s, 2 * X, 1); t = `${2 * X} najbliższych miejscowych idzie do Valdrady${n ? `, dochodzi ${n}` : ''}`; }
  s.zd.push(`<b>${NAZWA[c]}</b> (siła ${X}): ${t}`); if (c === 0) wyrownaj(s); }
function turaV(s, k) {
  const c = S(k), V = s.V, e = s.epoka + 1 + USTAW.sila; s.vk.push(k); V[c] = Math.min(13, V[c] + (fig(k) ? 2 : 1)); let t = '', q = c; if (bez('V')) { s.zd.push('Valdrada: ' + karta(k)); return; }
  if (q === 2) { let b = -1; for (let d = 0; d < N; d++) if (s.t[d] && !s.z[d] && !s.w[d] && !s.p[d] && !s.m[d] && S(s.t[d]) === 2 && R(s.t[d]) <= V[2] && (b < 0 || R(s.t[d]) > R(s.t[b]))) b = d; if (b >= 0) { s.p[b] = 2; t = `stawia pomnik na ${karta(s.t[b])}`; } else q = 1; }
  if (q === 0) { const z = stan(s).z, u = []; for (let i = 0; i < e; i++) { let b = -1; for (let d = 0; d < N; d++) if (z[d] && s.t[d] && !s.w[d] && !s.p[d] && !s.m[d] && !s.z[d] && d !== s.vp && (b < 0 || R(s.t[d]) > R(s.t[b]))) b = d; if (b < 0) break; u.push(s.t[b]); s.go.push(s.t[b]); s.t[b] = 0; } if (u.length) t = `zabiera z mapy ${karty(u)}`; else q = 1; }
  if (q === 3) { const x = stan(s).v[3]; if (V[3] > x) { const n = Math.min(s.mE, Math.min(2, e)); if (n) { s.mE -= n; s.mV += n; t = `♠ ${V[3]} do ${x}: zabiera ci ${oso(n)}`; } else q = 1; } else t = `♠ ${V[3]} do ${x}: nic ci nie robi`; }
  if (q === 1) { const n = ida(s, e + 1, 2); t = `ściąga ${ile_(e + 1, 'najbliższego miejscowego', 'najbliższych miejscowych', 'najbliższych miejscowych')} o dwa pola${n ? `, dochodzi ${n}` : ''}`; }
  let kr = 0; if (USTAW.marsz) kr = ida(s, 99, 1);
  s.zd.push(`Valdrada: ${karta(k)}, jej ${kolor(c)} rośnie do <b>${V[c]}</b>. ${t[0].toUpperCase()}${t.slice(1)}${kr ? `. Z mapy dochodzi do niej ${oso(kr)}` : ''}`); }
function nowaRunda(s) {
  if (s.runda === RUND) { const c = s.os[s.epoka], a = stan(s), ja = a.v[c] > s.V[c]; let n = 0; const D = droga(s);
    if (ja) for (let i = 0; i < 2 && ilu(s) < a.je; i++) { let b = -1, bd = 99; for (let d = 0; d < N; d++) if (s.m[d]) { let o = 99; for (let q = 0; q < N; q++) if (s.w[q]) o = Math.min(o, Math.max(Math.abs((q / B | 0) - (d / B | 0)), Math.abs(q % B - d % B))); if (o < bd) { bd = o; b = d; } } if (b < 0) break; s.m[b] = 0; s.mE++; n++; }
    else for (let i = 0; i < 2; i++) { let b = -1; for (let d = 0; d < N; d++) if (s.m[d] && (b < 0 || D[d] < D[b])) b = d; if (b < 0) break; s.m[b] = 0; s.mV++; n++; }
    s.zd.push(`<b>Święto ${kolor(c)}</b>: ty ${a.v[c]}, Valdrada ${s.V[c]}. ${n ? `${oso(n)[0] === '1' ? 'Jeden miejscowy idzie' : 'Dwóch miejscowych idzie'} do ${ja ? 'ciebie' : 'Valdrady'}` : 'Nikt nie przychodzi'}`);
    if (++s.epoka === 3) { s.epoka = 2; s.koniec = true; return; } s.runda = 0; for (let i = 0; i < 3; i++) naMape(s); }
  if (s.tal.length) { const k = s.tal.pop(); s.zd.push(`na targ przychodzi ${karta(k)}`); naTarg(s, k); }
  s.para = s.pary[s.epoka].shift(); s.runda++; s.faza = 'karta'; odkryj(s); }
const wloz = (s, k, d, w) => { if (s.t[d]) s.go.push(s.t[d]); s.t[d] = k; s.z[d] = 0; s.w[d] = w; };
const dobra = (s, k, d) => { const w = pasuje(s, k, d); return w && !(s.w[d] === w && S(s.t[d]) === S(k)); }; // na taką samą kartę nie ma po co
const cena = (x, k) => x.mo[3] || R(k) <= x.v[3];
const nazwaC = ['dzielnice', 'miejscowi', 'pomniki', 'karty miasta'], ZN = ['🏘', '🧍', '🏛', '🧱'];
const G = {
  id: 'dwamiasta', nazwa: 'Dwa miasta', krotko: 'Budujesz miasto na mapie i ściągasz do niego ludzi, zanim zrobi to Valdrada: co rundę bierzesz jedną kartę z pary, a ona dostaje drugą (w stronę Cywilizacji Poprzez Wieki)', plik: 'wybrane/solo-dwa-miasta.txt',
  wersja: 'solo, tylko na Stoliku. Zasięg, wartości, zdarzenia i ruchy Valdrady liczy Stolik.', kolejno: true,
  opcje: [{ id: 'poziom', nazwa: 'Poziom', lista: [['2', 'łatwy', 'Więcej miejscowych niż Valdrada i dwa z czterech celów.'], ['3', 'średni', 'Więcej miejscowych niż Valdrada i trzy z czterech celów.'], ['4', 'trudny', 'Więcej miejscowych niż Valdrada i wszystkie cztery cele.']] }],
  mecz: () => ({ n: 1 }), nazwy: () => ['Ty'],
  rozdaj(m, l) {
    const T = tasuj(T104.slice(), l), wez = f => { const i = T.findIndex(f); return T.splice(i, 1)[0]; }, wa = tasuj([3, 4, 5, 6], l), wb = tasuj([3, 4, 5, 6], l), s = { t: Array(N).fill(0), z: Array(N).fill(0), m: Array(N).fill(0), p: Array(N).fill(0), w: Array(N).fill(0), vp: B + 5, V: wb.slice(), vk: [], os: tasuj([0, 1, 2, 3], l).slice(0, 3), pary: [], kol: [[], [], [], []], tal: [], go: [], mE: 0, mV: USTAW.start, X: [0, 0, 0, 0], kara: 0, ile: 0, epoka: 0, runda: 0, para: null, dlaV: 0, trzeba: +(m.o?.poziom ?? 2), faza: 'karta', zd: [], tura: 0, pauza: 0, koniec: false };
    const M = [4 * B + 1, 4 * B + 2, 5 * B + 2, 5 * B + 1], kk = tasuj([0, 1, 2, 3], l); kk.forEach((c, i) => { s.t[M[i]] = wez(k => S(k) === c && R(k) === wa[c]); s.w[M[i]] = wa[c]; }); for (let c = 0; c < 4; c++) s.vk.push(wez(k => S(k) === c && R(k) === wb[c]));
    const P = tasuj([...Array(N).keys()].filter(c => c !== s.vp && !s.w[c]), l), woda = 6; P.slice(woda).forEach(c => { s.t[c] = T.pop(); s.z[c] = l() < .4 ? 1 : 0; }); s.t[s.vp] = 0;
    s.pary = [0, 1, 2].map(() => Array.from({ length: RUND }, () => [T.pop(), T.pop()])); s.tal = T; for (let i = 0; i < 6; i++) naMape(s); nowaRunda(s); s.zd = []; return s; },
  ruchy(s) {
    if (s.koniec) return []; const x = stan(s), W = wolne(s, x), L = [];
    if (s.faza === 'karta') { s.para.forEach((k, i) => { for (const d of W) if (dobra(s, k, d)) L.push({ k: i, d }); L.push({ k: i, targ: 1 }); }); return L; }
    const miejsce = ilu(s) < x.je;
    for (let c = 0; c < N; c++) if (x.z[c] && !s.w[c] && !s.p[c] && s.t[c] && !s.z[c]) { if (s.m[c]) { if (miejsce) L.push({ m: c }); continue; } for (const d of W) if (d !== c && dobra(s, s.t[c], d)) L.push({ b: c, d }); if (S(s.t[c]) === 2 && R(s.t[c]) <= x.v[2]) L.push({ h: c }); }
    if (!bez('T')) s.kol.forEach((K0, i) => K0.forEach((k, j) => { if (cena(x, k)) for (const d of W) if (dobra(s, k, d)) L.push({ g: [i, j], d }); }));
    L.push('koniec'); return L; },
  graj(s, r) {
    s.zd = [];
    if (s.faza === 'karta') { const k = s.para[r.k]; s.dlaV = s.para[1 - r.k]; s.para = null; if (r.targ) naTarg(s, k); else wloz(s, k, r.d, pasuje(s, k, r.d)); wyrownaj(s); s.ile = Math.max(1, ludzie(stan(s).n) - s.kara); s.kara = 0; s.faza = 'akcje'; odkryj(s); return; }
    if (r.m !== undefined) { s.m[r.m] = 0; s.mE++; if (!stan(s).mo[2] && s.tal.length) { const k = s.tal.pop(); s.zd.push(`na targ przychodzi ${karta(k)}`); naTarg(s, k); } }
    else if (r.h !== undefined) s.p[r.h] = 1; else if (r !== 'koniec') { let k; if (r.b !== undefined) { k = s.t[r.b]; s.t[r.b] = 0; } else k = s.kol[r.g[0]].splice(r.g[1], 1)[0]; wloz(s, k, r.d, pasuje(s, k, r.d)); wyrownaj(s); }
    odkryj(s); if (r === 'koniec' || --s.ile <= 0) { const k = s.dlaV; s.dlaV = 0; turaV(s, k); s.pauza++; nowaRunda(s); wyrownaj(s); } },
  wynik(s) { const c = cele(s), w = wygrana(s), n = osiag(c); return { punkty: [w ? n : 0], opis: `<strong>${w ? 'Wygrana' : 'Przegrana'}</strong>: miejscowi ${s.mE} do ${s.mV}, cele ${n} z potrzebnych ${s.trzeba}` }; },
  koniecMeczu: m => m.nr ? { wygrana: m.punkty[0] > 0, tekst: m.punkty[0] ? `Wygrana, cele: ${m.punkty[0]} z 4` : 'Przegrana' } : null,
  losuj(s, _, l) { const d = kopia(s), Z = []; for (let c = 0; c < N; c++) if (d.z[c]) Z.push(c); const T = tasuj([...d.tal, ...Z.map(c => d.t[c]), ...d.pary.slice(d.epoka + 1).flat(2)].sort((a, b) => a - b), l); for (const c of Z) d.t[c] = T.pop(); for (let e = d.epoka + 1; e < 3; e++) d.pary[e] = d.pary[e].map(() => [T.pop(), T.pop()]); d.tal = T; return d; },
  ocena: s => [wart(s)], horyzont: 5, szybki: (s, L, l) => najlepsze(s, L.length > 14 ? tasuj(L.slice(), l).slice(0, 14) : L, 1)[0], kandydaci: (s, L) => L.length < 7 ? L : najlepsze(s, L, 6),
  tokeny: (s, r) => r === 'koniec' ? null : r.k !== undefined ? ['k' + s.para[r.k], r.targ ? 'targ' : 'm' + r.d] : r.b !== undefined ? ['m' + r.b, 'm' + r.d] : r.g ? ['k' + s.kol[r.g[0]][r.g[1]], 'm' + r.d] : r.m !== undefined ? ['m' + r.m] : ['m' + r.h, 'pom'],
  etykieta(s, r) { if (r === 'koniec') return 'Koniec tury'; const na = r.d === undefined ? '' : s.w[r.d] ? `do miasta w miejsce ${karta(s.t[r.d])}` : s.t[r.d] ? `do miasta na ${karta(s.t[r.d])}` : 'do miasta na wodę'; return r.k !== undefined ? `${karta(s.para[r.k])} ${r.targ ? 'na targ' : na}` : r.b !== undefined ? `z mapy ${karta(s.t[r.b])} ${na}` : r.g ? `z targu ${karta(s.kol[r.g[0]][r.g[1]])} ${na}` : r.m !== undefined ? `przesiedlenie z ${karta(s.t[r.m])}` : `pomnik na ${karta(s.t[r.h])}`; },
  zdarzenia: s => s.zd, bezPunktow: true, bezTy: true, jednostka: 'ocena położenia', testM: 12, etap: s => s.faza,
  widok(s, ja, U) {
    const x = stan(s), c = cele(s, x), ak = s.faza === 'akcje' && !s.koniec, pierwsza = U.gram && !U.zazn.length, L = U.gram ? G.ruchy(s) : [], moze = new Set(L.filter(r => r.m !== undefined).map(r => r.m)), pom = U.zazn.length === 1 && L.some(r => r.h !== undefined && 'm' + r.h === U.zazn[0]);
    const pole = d => { const k = s.t[d], w = s.w[d], i = [s.m[d] ? '<span>🧍</span>' : '', s.p[d] ? `<span>🏛${s.p[d] === 2 ? 'V' : ''}</span>` : '', w && fig(k) ? `<span>=${w}</span>` : ''].join(''); return d === s.vp ? `<div class="pole vald"><b>🏰</b><i><span>🧍${s.mV}</span></i></div>` : U.cel('m' + d, `<b>${!k ? '·' : s.z[d] ? '?' : karta(k)}</b><i>${i}</i>`, 'pole' + (w ? ' moje' : !k ? ' puste' : x.z[d] ? '' : ' daleko')); };
    const wiersz = (n, v, o) => `<tr><th>${n}</th>${[0, 1, 2, 3].map(i => `<td>${v[i] > o[i] ? `<b>${v[i]}</b>` : v[i]}</td>`).join('')}</tr>`;
    const targ = s.kol.map((K0, i) => `<span class="stoisko">${kolor(i)} ${K0.length ? K0.map(k => U.kz(k)).join('') : '–'}</span>`).join(''), dalej = s.pary[s.epoka];
    return { info: [`epoka <b>${s.epoka + 1}</b> z 3, runda <b>${s.runda}</b> z ${RUND}`, `święta ${s.os.map((k, i) => i === s.epoka ? `<b>[${kolor(k)}]</b>` : kolor(k)).join(' ')}`, `miejscowi <b>${s.mE}</b> do <b>${s.mV}</b>`, ...(ak ? [`akcje <b>${s.ile}</b>`] : [])],
      srodek: `<div class="opis">Cele (trzeba ${s.trzeba}): ${c.map((n, i) => `<span class="nb">${n >= CELE[i] ? '✓ ' : ''}${ZN[i]} ${nazwaC[i]} <b>${n}</b>/${CELE[i]}</span>`).join(', ')}</div><div class="dwam">${s.t.map((_, d) => pole(d)).join('')}</div><table class="dwat"><tr><th></th>${[0, 1, 2, 3].map(i => `<th>${kolor(i)}${x.dz[i] ? ' 🏘' : ''}</th>`).join('')}</tr>${wiersz('ty', x.v, s.V)}${wiersz('Valdrada', s.V, x.v)}</table><div class="opis targ">Targ: ${targ}</div>`,
      reka: s.koniec ? '' : `${s.para ? `<div class="karty">${s.para.map(k => U.kz(k)).join('')}${U.gram ? U.cel('targ', 'na targ', 'kosz') : ''}</div>` : L.some(r => r.h !== undefined) ? `<div class="karty">${U.cel('pom', '🏛 pomnik', 'kosz')}</div>` : ''}${s.dlaV ? `<div class="opis">Valdrada zagra po twojej turze: ${karta(s.dlaV)}</div>` : ''}${dalej.length ? `<div class="opis">następne pary: ${dalej.map(p => karty(p)).join(' | ')}</div>` : ''}`,
      pytanie: !U.gram ? '' : s.faza === 'karta' ? pierwsza ? 'Którą kartę bierzesz? Drugą dostanie Valdrada.' : 'Gdzie ją położyć w mieście? Albo na targ.' : pierwsza ? `Miasto ${x.n} z najwyżej ${Math.max(x.n, mury(x))} kart, jedzenie dla ${x.je}. Wskaż kartę z mapy albo targu${moze.size ? ', albo miejscowego' : ''}.` : pom ? 'Pole w mieście: budowa. Albo pomnik.' : 'Gdzie w mieście?' };
  },
  wyjasnij: () => ['Runda: bierzesz jedną z dwóch kart (do miasta albo na targ), potem masz tyle <b>akcji</b>, ilu ludzi: jeden i po jednym za każde pełne cztery karty miasta. Na końcu Valdrada gra drugą kartę.', '<b>Gruba ramka</b>: twoje miasto. <b>Przerywana</b>: poza zasięgiem. <b>?</b>: zakryta. <b>·</b>: woda.', 'Budowa: dotknij karty z mapy albo targu, a potem pola w mieście, przy mieście albo swojej karty, którą chcesz zastąpić. Liczba musi się różnić <b>o 1 od każdego sąsiada</b> w mieście. Figura pasuje wszędzie i jest o 1 większa od najwyższego sąsiada (pod nią „=9”).',
    '<b>♣</b> zasięg: przechodzisz przez karty nie wyższe. <b>♦</b> jedzenie: tylu miejscowych, a kart o 2 więcej (zawsze co najmniej 6). <b>♥</b> pomniki na takich i niższych ♥. <b>♠</b> zakupy z targu takich i niższych kart, obrona przed ♠ Valdrady.', '<b>🏘 Dzielnica</b>: trzy karty jednego koloru stykające się bokami. ♣ każda odkryta karta jest przejściem, ♦ jedzenie +3, ♥ przesiedlenie nie dokłada karty na targ, ♠ na targu wolno brać wszystko.',
    '<b>🧍 Miejscowy</b>: dotknij, żeby go przesiedlić do siebie. Po turze Valdrady każdy robi krok do niej. <b>🏛</b>: twój pomnik, <b>🏛V</b>: jej.', '<b>Targ</b>: trzecia karta w kolorze wywołuje zdarzenie, za każdym razem silniejsze (najwyżej 3). ♣ miasto traci karty spoza kwadratów 2 na 2, ♦ mniej akcji w następnej turze, ♥ odchodzą od ciebie miejscowi, ♠ miejscowi idą do Valdrady.', '<b>Valdrada</b>: ♣ zabiera karty z twojego zasięgu, ♦ ściąga miejscowych, ♥ stawia pomnik, ♠ zabiera ci miejscowych, gdy ma wyższe ♠.', '<b>Święto</b> po każdej epoce: kto ma wyższą wartość w jej kolorze, dostaje dwóch miejscowych z mapy. Remis dla Valdrady.'],
  karty: s => [...s.t.filter(Boolean), ...(s.para || []), ...(s.dlaV ? [s.dlaV] : []), ...s.pary.flat(2), ...s.kol.flat(), ...s.vk, ...s.tal, ...s.go], talia: T104,
};
const najlepsze = (s, L, n) => L.map(r => { if (r === 'koniec') return [r, wart(s) - .5]; const d = kopia(s); if (d.faza === 'akcje') d.ile += 9; G.graj(d, r); return [r, wart(d)]; }).sort((a, b) => b[1] - a[1]).slice(0, n).map(x => x[0]);
// Ocena położenia dla bota: cele, przewaga miejscowych, a wcześniej wszystko, z czego one rosną. WAGI: cel, przewaga, pomnik, dzielnica, karta, ludzie, ♣, ♦, ♥, ♠, trójka na targu, para w dzielnicy, cel ponad potrzebę, miejscowy w zasięgu
export const WAGI = [48, 13.6, 1.9, 4.6, 3.2, 4.5, .6, 1.7, .6, 1.5, 1.5, .8, 2.2, 1.7, 2.2];
export function wart(s) {
  const x = stan(s), c = cele(s, x), W = WAGI, r = s.mE - s.mV; const ud = CELE.map((n, i) => Math.min(1, c[i] / n)).sort((a, b) => b - a); let v = 0; for (let i = 0; i < 4; i++) v += (i < s.trzeba ? W[0] : W[12]) * ud[i]; v += W[1] * Math.max(-5, Math.min(W[14], r));
  if (s.koniec) return v + (wygrana(s) ? 100 : 0) + 10 * osiag(c); const zost = (3 * RUND - s.epoka * RUND - s.runda + 1) / (3 * RUND);
  v += W[2] * c[2] + W[3] * c[0] + W[4] * x.n + zost * (W[5] * ludzie(x.n) + W[6] * x.v[0] + W[8] * x.v[2]) + W[7] * Math.min(x.je, 14) + W[9] * Math.min(x.v[3], s.V[3] + 1); for (const K0 of s.kol) if (K0.length === 2) v -= W[10]; v -= 2 * s.kara; let p = 0, m = 0; for (let a = 0; a < N; a++) { if (s.w[a]) { for (const d of PR[a]) if (d > a && s.w[d] && S(s.t[d]) === S(s.t[a])) p++; } else if (s.m[a] && x.z[a]) m++; } return v + W[11] * p + W[13] * Math.min(m, x.je - ilu(s) > 0 ? 3 : 0); }
export default G;
