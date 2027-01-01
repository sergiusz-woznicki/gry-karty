// Zagon: własny projekt (solo): czołg w kraju bez mapy. Zasady: gry/wybrane/solo-zagon.txt, historia projektu: info/szkice/_swiat-bez-mapy.txt, pomiary: sim/zagon-stolik.mjs.
// Świat: s.O = [{ c karta, t 'czolg' | 'dzialo' | 'krol' | 'konwoj' | 'wrak' | 'miejsce' | 'mina', d kierunek (0 N, 1 E, 2 S, 3 W), r odległość 1-3 (0: pode mną), u: 1 zakryta (mgła), b: 1 przeszukane, as: 1 czołg-as }], za horyzontem s.st[d] = stos, wierzch na końcu, jeden wpis to jedno pole: { c, t, n: 1 nieznana, g: z której części kraju }, c -1: puste miejsce. Kraj w pętli: pusty stos bierze kartę od spodu przeciwnego, x i y liczą się modulo DOOKOLA.
// s.f przód czołgu, s.x s.y położenie względem bazy, s.rez rezerwa patroli (pop: następny), s.uszk trafienia, s.mod damy, s.odd oddane, s.wyp poza grą, s.pal paliwo, s.ruch pola do przejechania, s.ogien { c cel, n ile już }, s.uz co zużyte (ar: na tym baku, rk: w tej turze), s.mel kierunki meldunków, s.mam zadanie wykonane, wystarczy wrócić (bomba, odbicie, konwoj), s.bomba { x, y, t tury }, s.jen dwie dziesiątki z jeńcami (tajne), s.spr sprawdzone dziesiątki, s.miny miny na pancerzu, s.kon { h kierunek, p miejsce na drodze przez bazę }, s.as { n ile razy pobity, cz: czeka poza krajem }.
// Ruchy: { k, d } jazda, { k, s: cel } ogień, { k, w: 1 } zabierz (p: 1 paliwo zamiast karty), { k, h: 1 } załoga, { k, n: 1 } naprawa, { k, m: cel } zdejmij minę na pancerz, { mk: mina, d, r } postaw ją, { k, b: 1 } podłóż ładunek, { k, sz: 1 } przeszukaj, { k, z: 1 } zachowaj i koniec tury, { o: karta } oddaj w bazie, { ar: cel } artyleria, 'naprzod', 'wstecz', 'rozkaz', 'koniec'.
import { K, R, S, karta, karty, ile_, sortuj, talia } from '../wspolne/karty.js'; import { los, tasuj } from '../wspolne/los.js'; import { pref } from '../wspolne/ekran.js';
const T52 = talia(2, 14), T = 0, D = 1, H = 2, P = 3, WK = K(H, 11), WA = K(P, 11); // WK: konwój, WA: czołg-as
export const USTAW = { bez: '', reka: 5, trafien: 5, blisko: 3, obok: 2, meldunek: 6, prog: 10, przebicie: 13, sztandary: 1, niszczyciel: 2, jeniec: 4, konwoj: 22, bombaT: 3, bombaD: 4, asN: 3, asW: 14, niewypal: .25 }, DOOKOLA = 17; const bez = x => USTAW.bez.includes(x);
export const CZOLGI = { zwykly: [10, 7, 4], lekki: [9, 6, 4], ciezki: [12, 9, 5], dzialo: [10, 5, 3] }, PALIWO = { latwy: 13, sredni: 11, trudny: 9 };
const ma = (s, x) => s.o[x] === 'tak', petla = s => s.o.kraj === 'petla', zawin = v => v > 8 ? v - DOOKOLA : v < -8 ? v + DOOKOLA : v, dama = (s, c) => { for (const k of s.mod) if (S(k) === c) return true; return false; };
export const odbici = s => s.spr.filter(k => s.jen.includes(k)).length;
/** Cel z jednym zadaniem w kraju: po wykonaniu (s.mam) wystarczy wrócić do bazy. */
export const zadanie = s => s.o.cel === 'bomba' || s.o.cel === 'odbicie' || s.o.cel === 'konwoj';
/** Ile punktów daje karta oddana w bazie (zależy od celu i dodatków). */
export const pktK = (s, k) => { const r = R(k); if (s.o.cel === 'zwiad' || zadanie(s)) return 0; if (s.o.cel === 'sztandary') return r === 13 ? 1 : 0; return r === 13 ? 4 : r === 11 && ma(s, 'jency') ? USTAW.jeniec : r === 14 || r === 11 ? 2 : r > 7 && r < 11 ? 1 : 0; };
export const prog = s => s.o.cel === 'zwiad' ? 3 : s.o.cel === 'sztandary' ? USTAW.sztandary : zadanie(s) ? 1 : (s.o.cel === 'przebicie' ? USTAW.przebicie : USTAW.prog) - (ma(s, 'krotka') ? 4 : 0);
export const punkty = s => { let n = 0; for (const k of s.odd) n += pktK(s, k); return n; };
const typ = k => R(k) === 13 ? 'krol' : R(k) === 12 || S(k) === D || S(k) === H ? 'miejsce' : S(k) === T ? 'dzialo' : 'czolg'; export const wrogi = o => o.r > 0 && (o.t === 'czolg' || o.t === 'dzialo' || o.t === 'krol' || o.t === 'konwoj');
/** Ile trzeba dobić ogniem. */
export const wytrz = o => o.t === 'konwoj' ? USTAW.konwoj : o.as ? USTAW.asW : R(o.c);
const DX = [0, 1, 0, -1], DY = [1, 0, -1, 0], pietro = k => { const r = R(k); return r === 13 ? 3 : r === 12 ? 4 : r < 8 ? 0 : r < 11 ? 1 : 2; };
const rnd = s => los(s.z = (Math.imul(s.z, 1103515245) + 12345) & 0x7fffffff);
export const tu = s => { for (const o of s.O) if (o.r === 0) return o; return null; }, dom = s => Math.abs(s.x) + Math.abs(s.y), wBazie = s => !s.x && !s.y, naTalii = s => s.reka.length + s.tal.length + s.odrz.length;
export const teren = s => { const o = tu(s); return o ? S(o.c) : -1; }, las = s => teren(s) === T && !bez('L');
/** Pancerz od strony d: 0 przód, 1 bok, 2 tył. */
export const strona = (s, d) => { const x = (d - s.f + 4) % 4; return x === 0 ? 0 : x === 2 ? 2 : 1; }, pancerz = (s, st) => (bez('P') ? 8 : CZOLGI[s.o.czolg][st]) + (dama(s, D) ? 2 : 0);
export const ilu = s => Math.max(2, USTAW.reka + (dama(s, H) ? 1 : 0) - s.uszk.length);
const zasieg = (s, o) => ma(s, 'dalekie') && (o.t === 'dzialo' || o.t === 'krol') ? 3 : 2, widzi = (s, o) => !wBazie(s) && o.r <= (las(s) ? 1 : zasieg(s, o)), los1 = s => rnd(s)() < .5 ? -1 : 1;
/** Szansa, że wróg trafi z tego miejsca: 0, 1/2 (tylko przy losowych starciach) albo 1. */
export const szansa = (s, o) => { if (o.t === 'konwoj' || !widzi(s, o)) return 0; const x = R(o.c) - pancerz(s, strona(s, o.d)); return ma(s, 'starcia') ? (x > 1 ? 1 : x > -1 ? .5 : 0) : x > 0 ? 1 : 0; }; const przebije = (s, o) => szansa(s, o) > 0;
/** Co wróg zrobi na koniec tury: 'strzal', 'podjazd', 'objazd' albo ''. */
export function zamiar(s, o) { if (przebije(s, o)) return 'strzal'; if (o.t !== 'czolg' || wBazie(s)) return ''; if (o.r === 3) return 'podjazd'; if (!widzi(s, o) || strona(s, o.d) === 2 || bez('F')) return o.r > 1 ? 'podjazd' : ''; return 'objazd'; }
/** Gdzie stanie czołg po zamiarze z ('podjazd' albo 'objazd'): { d, r }. Z przodu nieparzysty objeżdża w prawo, parzysty w lewo; z boku zawsze do tyłu. */
const poRuchu = (s, o, z) => z === 'podjazd' ? { d: o.d, r: o.r - 1 } : { d: (o.d + [R(o.c) % 2 ? 1 : 3, 1, 0, 3][(o.d - s.f + 4) % 4]) % 4, r: o.r };
const gdzie = o => `${STRZ[o.d]}${o.r}`;
/** Jednym zdaniem, co odkryty wróg zrobi po tej turze i dlaczego (ustawienie Opisy wrogów). */
export function opisWroga(s, o) {
  const z = zamiar(s, o), st = ['przód', 'bok', 'tył'][strona(s, o.d)], i = (o.as ? `as (${USTAW.asW}): ` : '') + (z ? ZNZ[z] + ' ' : '');
  if (o.t === 'konwoj') return `konwój (${USTAW.konwoj}), jedzie ${STRZ[s.kon.h]}`;
  if (z === 'strzal') return szansa(s, o) < 1 ? `🎲 może trafić w ${st}` : `${i}trafi w ${st}`;
  if (z) { const n = { ...o, ...poRuchu(s, o, z) }; if (minaNa(s, n.d, n.r) && !minaNa(s, n.d, n.r).u) return `${i}wjedzie na minę ${gdzie(n)}`; return `${i}${z === 'podjazd' ? 'podjedzie' : 'objedzie'} na ${gdzie(n)}${przebije(s, n) ? `, potem ${szansa(s, n) < 1 ? 'może trafić' : 'trafi'}` : ''}`; }
  if (R(o.c) <= pancerz(s, strona(s, o.d))) return `stoi, ${st} wytrzyma`;
  return las(s) && o.r <= zasieg(s, o) ? 'stoi, nie widzi cię w lesie' : 'stoi, za daleko'; }
/** Dlaczego w kierunku d nie da się jechać ('' = da się). */
export function czemuNie(s, d) { if (wolno(s, d)) return ''; const o = s.O.find(o => o.d === d && o.r === 1 && wrogi(o)); return o ? `${STRZ[d]} drogę blokuje ${o.u ? 'wróg' : karta(o.c)}: najpierw go pobij` : `${STRZ[d]} koniec kraju`; }
/** Cele ognia w kierunku d: najbliżsi odkryci wrogowie, nie dalej niż 2. */
export const naLinii = (s, d) => { let r = 2, L = []; for (const o of s.O) if (o.d === d && wrogi(o) && !o.u && o.r <= r) { if (o.r < r) { r = o.r; L = []; } L.push(o); } return L; };
const przed = (s, d) => { for (const o of s.O) if (o.d === d && o.r === 1) return o; return null; }, wolno = (s, d) => { let jest = petla(s) || s.st[d].length > 0; for (const o of s.O) if (o.d === d && o.r > 0) { if (o.r === 1 && wrogi(o)) return false; jest = true; } return jest; };
/** Ile pól daje karta k w kierunku d. */
export const krokow = (s, k, d) => { const o = przed(s, d), lek = s.o.czolg === 'lekki' ? 1 : 0, ciez = s.o.czolg === 'ciezki' && d !== s.f ? 1 : 0; return 1 + lek - ciez + (S(k) === T || s.rk ? 1 : 0) + (o && !bez('K') && (S(o.c) === S(k) || s.rk) ? 1 : 0); };
/** Siła ognia karty k (bez dodatku za bliskość). */
export const sila = (s, k) => S(k) === P || s.rk ? R(k) : USTAW.obok, otwarcie = (s, o) => (o.r === 1 ? USTAW.blisko : 0) + (s.o.czolg === 'dzialo' ? USTAW.niszczyciel + (dama(s, P) ? 2 : 0) : 0); const wieza = s => dama(s, P) && s.o.czolg !== 'dzialo';
const martwa = (s, k) => ma(s, 'jency') && R(k) === 11; // jeniec: karty nie da się zagrać
const zuzyte = (s, x) => s.uz.includes(x);

function nowyO(s, x, d, r = 3) { const o = { c: x.c, t: x.t || (ma(s, 'miny') && S(x.c) === H && R(x.c) < 11 ? 'mina' : typ(x.c)), d, r }; if (x.b) o.b = 1; if (x.n && ma(s, 'mgla')) { o.u = 1; o.g = x.g; } return o; }
const najw = L => L.reduce((a, o) => R(o.c) > R(a.c) ? o : a);
const odkryj = s => { for (const o of s.O) if (o.u && o.r < 2) delete o.u; };
function patrol(s, d) { if (s.rez.length) { const c = s.rez.pop(); s.O.push({ c, t: 'czolg', d, r: 3 }); s.zd.push(`na horyzoncie patrol ${karta(c)}`); } }
const wybuch = s => rnd(s)() >= USTAW.niewypal, minaNaTu = s => s.O.find(o => o.r === 0 && o.t === 'mina'), minaNa = (s, d, r) => { const M = s.O.filter(o => o.t === 'mina' && o.d === d && o.r === r); return M.find(o => !o.u) || M[0]; }; // odkryta przed zakrytą
/** Odległość od miejsca (x, y), krótszą drogą. */
const odl = (s, x, y) => petla(s) ? Math.abs(zawin(s.x - x)) + Math.abs(zawin(s.y - y)) : Math.abs(s.x - x) + Math.abs(s.y - y);
const xyK = s => [DX[s.kon.h] * s.kon.p, DY[s.kon.h] * s.kon.p];
const zdejmijK = s => { if (s.kon) s.O = s.O.filter(o => o.t !== 'konwoj'); };
function postawK(s) { // konwój jedzie drogą przez bazę: widać go, gdy stoisz na tej drodze nie dalej niż 3
  if (!s.kon) return; zdejmijK(s); let [x, y] = xyK(s).map((v, i) => v - [s.x, s.y][i]); if (petla(s)) { x = zawin(x); y = zawin(y); } if (!x && !y) { krokK(s); return postawK(s); } if (x && y || Math.abs(x + y) > 3) return;
  s.O.push({ c: WK, t: 'konwoj', d: y > 0 ? 0 : x > 0 ? 1 : y < 0 ? 2 : 3, r: Math.abs(x + y) }); }
function krokK(s) { s.kon.p++; if (s.kon.p > 8) { if (petla(s)) s.kon.p -= DOOKOLA; else { s.koniec = true; s.prz = 'konwoj'; } } }
const dojechal = s => { if (s.mam && wBazie(s) && !s.koniec) s.koniec = s.wyg = true; };
function asWjezdza(s) { if (s.as?.cz && !s.koniec) { s.as.cz = false; s.O.push({ c: WA, t: 'czolg', as: 1, d: (s.f + 2) % 4, r: 3 }); s.zd.push(`<b>czołg-as</b> ${karta(WA)} na horyzoncie za tobą`); } }
/** Pobity wróg: zostaje wrak; czołg-as za pierwszymi razami ucieka i wróci. */
function pobity(s, o) { if (o.as && ++s.as.n < USTAW.asN) { s.O.splice(s.O.indexOf(o), 1); s.as.cz = true; s.zd.push(`czołg-as ${karta(o.c)} ucieka, wróci po tasowaniu`); return; } if (o.t === 'konwoj') s.kon = null; o.t = 'wrak'; delete o.as; }
function jedz(s, d) { // karty na wprost podchodzą, z tyłu się oddalają, z boku bliska zostaje w tyle (wrogi czołg i król jadą za tobą, reszta na spód rezerwy)
  zdejmijK(s); const op = (d + 2) % 4, zost = [], za = []; // za: pole, które wychodzi za horyzont; z kilku kart zostaje na nim najwyższa
  for (const o of s.O) { if (o.r === 0) { o.d = op; o.r = 1; } else if (o.d === d) o.r--; else if (o.d === op) o.r++; else if (o.r === 1) { if (o.t !== 'czolg' && o.t !== 'krol') { s.rez.unshift(o.c); continue; } o.d = op; }
    if (o.r > 3 && o.as) { s.as.cz = true; continue; } (o.r > 3 ? za : zost).push(o); }
  s.O = zost; const w = za.length ? najw(za) : null; for (const o of za) if (o !== w) s.rez.unshift(o.c); s.st[op].push(!w ? { c: -1 } : w.u ? { c: w.c, n: 1, g: w.g } : { c: w.c, t: w.t, ...(w.b && { b: 1 }) });
  s.x += DX[d]; s.y += DY[d]; if (petla(s)) { s.x = zawin(s.x); s.y = zawin(s.y); } s.ogien = null; const x = s.st[d].length || !petla(s) ? s.st[d].pop() : s.st[op].shift(); if (x && x.c >= 0) s.O.push(nowyO(s, x, d)); else if (x && !bez('R')) patrol(s, d);
  const mi = minaNaTu(s); if (mi) { if (wybuch(s)) { mi.t = 'miejsce'; traf(s, null); } else s.zd.push('mina nie odpaliła'); }
  if (tu(s) && s.O.filter(o => o.r === 0).length > 1) { const naj = najw(s.O.filter(o => o.r === 0)); s.O = s.O.filter(o => o.r || o === naj || (s.rez.unshift(o.c), false)); } odkryj(s);
  if (s.o.cel === 'zwiad') { for (let q = 0; q < 4; q++) if (!s.mel.includes(q) && s.x * DX[q] + s.y * DY[q] >= USTAW.meldunek - (ma(s, 'krotka') ? 1 : 0)) { s.mel.push(q); s.zd.push(`<b>meldunek</b>: ${KIER[q]} zbadany`); } if (wBazie(s) && s.mel.length >= prog(s)) { s.koniec = s.wyg = true; } } postawK(s); dojechal(s); }
function dobierz(s, n = ilu(s) - s.reka.length) { while (n-- > 0) { if (!s.tal.length) { if (!s.odrz.length) break; s.uz = []; s.bak++; if (--s.pal <= 0) { s.koniec = true; s.prz = 'paliwo'; break; } s.tal = tasuj(s.odrz.sort((a, b) => a - b), rnd(s)); s.odrz = []; if (ma(s, 'poscig')) patrol(s, (s.f + 2) % 4); asWjezdza(s); s.zd.push(`tasowanie, paliwo <b>${s.pal}</b>`); } s.reka.push(s.tal.pop()); } }
function traf(s, o) { const c = s.tal.length ? s.tal.pop() : s.odrz.length ? s.odrz.pop() : s.reka.pop(); if (c !== undefined) s.uszk.push(c); s.pauza++; s.zd.push(`<b>trafienie</b>: ${o ? `strzela ${karta(o.c)}` : 'mina'}${c === undefined ? '' : `, tracisz ${karta(c)}`}`); if (naTalii(s) < 5 || s.uszk.length >= USTAW.trafien) { s.koniec = true; s.prz = 'zniszczony'; } }
function wrog(s) { for (const o of s.O.filter(wrogi).sort((a, b) => a.r - b.r || a.c - b.c)) { if (s.koniec) return; const z = zamiar(s, o); if (o.u && z && z !== 'podjazd') delete o.u; if (z === 'strzal') { const p = szansa(s, o); if (p === 1 || rnd(s)() < p) traf(s, o); else s.zd.push(`${karta(o.c)} pudłuje`); } else if (z) { const skad = gdzie(o); Object.assign(o, poRuchu(s, o, z)); s.zd.push(`${o.u ? 'zakryty czołg' : karta(o.c)} ${z === 'podjazd' ? 'podjeżdża' : 'objeżdża cię'}: ${skad} na ${gdzie(o)}`); const m = !bez('M') && minaNa(s, o.d, o.r); if (m) { if (wybuch(s)) { m.t = 'miejsce'; delete m.u; s.naMinie++; s.zd.push(`<b>${karta(o.c)} wjeżdża na minę</b>`); delete o.u; pobity(s, o); } else s.zd.push(`${o.u ? 'zakryty czołg' : karta(o.c)} na minie, nie odpaliła`); } } } odkryj(s); }
function poTurze(s) { // konwój jedzie, ładunek tyka, jeńca ścigają
  if (s.koniec) return; if (s.kon) { krokK(s); postawK(s); } if (s.o.cel === 'odbicie' && odbici(s) && !wBazie(s)) patrol(s, (s.f + 2) % 4);
  if (s.bomba && !--s.bomba.t) { const q = odl(s, s.bomba.x, s.bomba.y); s.bomba = null; if (q < USTAW.bombaD) { s.koniec = true; s.prz = 'bomba'; } else { s.mam = true; s.zd.push('<b>wybuch</b>: cel zniszczony, wracaj do bazy'); } } }
const wezCo = s => { const m = tu(s); return m && !(bez('D') && R(m.c) === 12) && !bez('Z') && m.t !== 'mina' ? m : null; };
/** Zasadzka: ilu patroli w rezerwie jest mniejszych od karty o, średnio według tego, co gracz wie: które 5-7 leżą w rezerwie, a które jeszcze w kraju, jest tajne. 0: na pewno żaden. */
export function ryzyko(s, o) { if (!ma(s, 'zasadzki') || o.b || wBazie(s)) return 0; const mn = k => R(k) < R(o.c), niska = k => R(k) < 8, wR = s.rez.filter(niska), P0 = [...wR, ...[...s.st.flat().filter(x => x.n), ...s.O.filter(x => x.u)].map(x => x.c).filter(k => k >= 0 && niska(k))];
  return s.rez.filter(k => !niska(k) && mn(k)).length + (wR.length ? wR.length * P0.filter(mn).length / P0.length : 0); }
function zasadzka(s, o) { if (!ryzyko(s, o)) return; const k = s.rez.pop(); if (R(k) >= R(o.c)) { s.rez.unshift(k); s.zd.push(`w ruinach pusto (${karta(k)})`); return; } s.O.push({ c: k, t: 'czolg', d: (s.f + 1) % 4, r: 1 }); s.zd.push(`<b>zasadzka</b>: ${karta(k)} wyjeżdża z ruin po prawej`); }
const dopelnij = (s, k) => { s.odd.push(k); if (punkty(s) >= prog(s)) s.koniec = s.wyg = true; };

export const KIER = ['północ', 'wschód', 'południe', 'zachód'], STRZ = ['▲', '▶', '▼', '◀'], CZYM = { 3: 'wieża', 0: 'silnik', 1: 'pancerz', 2: 'łączność' };
export const DODATKI = [
  ['mgla', 'Mgła', 'nowe karty na horyzoncie leżą zakryte, dopóki nie podejdą na 1; wróg strzela też z mgły'],
  ['dalekie', 'Dalekie działa', 'działa i królowie strzelają też z horyzontu; utrudnia'],
  ['poscig', 'Pościg', 'po każdym tasowaniu patrol wjeżdża na horyzont za tobą; utrudnia'],
  ['miny', 'Miny', '♥ 5-10 w kraju to miny: wjazd to trafienie, także dla czołgu, który na nią zwabisz; ♦ zdejmuje ją na pancerz, a potem stawiasz ją za darmo, gdzie chcesz, do 2 pól; co czwarta nie odpala'],
  ['zasadzki', 'Zasadzki', 'z ruin i wraków może wyjechać patrol słabszy od tego, co zabierasz; przeszukanie za jedną kartę chroni; utrudnia'],
  ['as', 'Czołg-as', `${karta(WA)} ściga cię od pierwszego tasowania, trzeba mu dobić 14, a pobity wraca; dopiero za trzecim razem zostaje wrak`],
  ['starcia', 'Losowe starcia', 'każdy strzał, twój i wroga, ma losowo +1 albo -1'],
  ['jency', 'Jeńcy', 'walet jest wart 4, ale nie da się go zagrać'],
  ['krotka', 'Krótsza wyprawa', 'mniejszy cel i o 4 paliwa mniej'],
  ['artyleria', 'Artyleria', 'raz na bak zniszcz widocznego wroga do 10, który stoi na 2 albo 3; pomaga'],
  ['rozkaz', 'Rozkaz', 'raz na turę jedna karta działa jak w każdym kolorze naraz; czołg rzadziej ginie'],
  ['cysterna', 'Cysterna', '♦ z pola można zamienić na 2 paliwa zamiast brać do talii; pomaga'],
  ['sprzet', 'Lepszy sprzęt', 'zaczynasz z dwiema losowymi damami; czołg rzadziej ginie'],
];
// gotowe zestawy opcji (Menu: Scenariusze), od najłatwiejszych; wygr: procent wygranych gracza komputerowego (sim/zagon-stolik.mjs)
export const SCENARIUSZE = [
  { nazwa: 'Pierwszy wypad', o: { poziom: 'latwy', artyleria: 'tak' }, wygr: 84, opis: 'Pełne baki i artyleria, która sprząta z daleka. Dobry na naukę.' },
  { nazwa: 'Polowanie na asa', o: { as: 'tak', artyleria: 'tak', miny: 'tak' }, wygr: 80, opis: 'Jeden czołg ściga cię przez cały kraj i wraca po każdej porażce. Masz na niego artylerię i miny, na które możesz go zwabić.' },
  { nazwa: 'Przebicie frontu', o: { cel: 'przebicie', czolg: 'ciezki', poscig: 'tak' }, wygr: 67, opis: 'Ciężki czołg idzie przodem, a baza za nim. Zdobądź króla i nie wracaj, bo z tyłu ktoś jedzie.' },
  { nazwa: 'Ładunek', o: { cel: 'bomba', miny: 'tak' }, wygr: 62, opis: 'Podłóż ładunek pod asem i uciekaj. Miny po drodze szkodzą tobie albo tym, którzy cię gonią.' },
  { nazwa: 'Dwaj we mgle', o: { cel: 'odbicie', mgla: 'tak' }, wygr: 59, opis: 'Dwaj jeńcy, cztery możliwe miejsca i mgła. Po pierwszym odbitym pościg już nie odpuści.' },
  { nazwa: 'Twarda skóra', o: { czolg: 'ciezki', dalekie: 'tak' }, wygr: 58, opis: 'Działa sięgają aż po horyzont, więc dostałeś najgrubszy pancerz. Skręcaj z namysłem.' },
  { nazwa: 'Trzy tury do wybuchu', o: { cel: 'bomba', poziom: 'trudny', as: 'tak' }, wygr: 55, opis: 'Krótko i nerwowo: mało paliwa, ładunek pod asem i czołg-as na karku.' },
  { nazwa: 'Konwój o świcie', o: { cel: 'konwoj', miny: 'tak', starcia: 'tak' }, wygr: 54, opis: 'Konwój przetnie twoją drogę, tylko trzeba zdążyć go rozbić. Żaden strzał nie jest pewny.' },
  { nazwa: 'Zwiad we mgle', o: { cel: 'zwiad', czolg: 'lekki', mgla: 'tak' }, wygr: 52, opis: 'Lekki czołg, trzy kierunki do zbadania i nic nie widać, dopóki nie podjedziesz.' },
  { nazwa: 'Szybki wypad', o: { krotka: 'tak' }, wygr: 51, opis: 'Krótki wieczór: mniejszy cel, mniej paliwa, o połowę krótsza partia.' },
  { nazwa: 'Na oparach', o: { poziom: 'trudny', cysterna: 'tak', dalekie: 'tak' }, wygr: 50, opis: 'Bak prawie pusty, za to w kraju stoją składy paliwa. Pilnują ich dalekie działa.' },
  { nazwa: 'Bez dodatków', o: {}, wygr: 45, opis: 'Podstawowa gra: zwykły czołg, zdobycz za 10 punktów i droga do domu.' },
  { nazwa: 'Miasto ruin', o: { czolg: 'ciezki', zasadzki: 'tak' }, wygr: 42, opis: 'W każdej ruinie i w każdym wraku ktoś może siedzieć. Gruby pancerz daje szansę przeżyć pomyłkę.' },
  { nazwa: 'Łowca sztandarów', o: { cel: 'sztandary', czolg: 'dzialo' }, wygr: 41, opis: 'Niszczyciel ma jedno zadanie: dopaść króla na końcu drogi i przywieźć go do bazy.' },
  { nazwa: 'Po jeńców', o: { czolg: 'lekki', jency: 'tak' }, wygr: 37, opis: 'Walety są warte więcej niż zwykle, ale w talii tylko zawadzają. Lekki czołg szybko obróci, jeśli go nie trafią.' },
  { nazwa: 'Bez odwrotu', o: { poziom: 'trudny', poscig: 'tak', dalekie: 'tak' }, wygr: 27, opis: 'Mało paliwa, dalekie działa z przodu, pościg z tyłu. Najtrudniejsza wyprawa.' },
];
const G = {
  id: 'zagon', v: 2, nazwa: 'Zagon', opisyWrogow: true, krotko: 'Zagon pancerny, solo: czołg w nieznanym kraju. Karty podjeżdżają, mijają cię i zostają w tyle, zdobycz wzmacnia talię, a punkty daje dopiero w bazie (w stronę Vantage)', plik: 'wybrane/solo-zagon.txt',
  wersja: 'pełne zasady: siedem celów, cztery czołgi i dodatki, które można dowolnie łączyć, albo gotowe scenariusze. Stolik sam przesuwa kraj, rusza wrogów i pokazuje, co każdy zrobi po twojej turze.', mecz: () => ({ n: 1 }), nazwy: () => ['Ty'],
  przewodnik: 'Przewodnik po dodatkach', scenariusze: SCENARIUSZE,
  opcje: [
    { id: 'cel', nazwa: 'Cel', lista: [['zdobycz', 'zdobycz', 'Oddaj w bazie karty za 10 punktów.'], ['sztandary', 'sztandar', 'Przywieź do bazy króla. Nic innego się nie liczy.'], ['zwiad', 'zwiad', o => `Oddal się od bazy na ${USTAW.meldunek - (o.krotka === 'tak' ? 1 : 0)} pól w trzech z czterech kierunków i wróć.`], ['przebicie', 'przebicie', 'Oddaj karty za 13 punktów, ale po zabraniu króla baza przenosi się do ciebie.'], ['bomba', 'bomba', 'Podłóż ładunek pod asem, w trzy tury odjedź na 4 pola i wróć do bazy.'], ['odbicie', 'odbicie jeńców', 'Dwaj jeńcy siedzą pod dwiema z czterech dziesiątek. Znajdź ich i dowieź do bazy; od pierwszego odbitego co turę ściga cię patrol.'], ['konwoj', 'konwój', 'Konwój co turę jedzie o pole drogą przez bazę. Dogoń go, pobij (22) i dowieź ładunek do bazy.']] },
    { id: 'poziom', nazwa: 'Poziom', dom: 'sredni', lista: [['latwy', 'łatwy', 'Paliwo 13.'], ['sredni', 'średni', 'Paliwo 11.'], ['trudny', 'trudny', 'Paliwo 9.']] },
    { id: 'kraj', nazwa: 'Kraj', cicho: '', lista: [['petla', 'dookoła', 'Kraj nie ma końca: po 17 polach w jedną stronę jesteś znowu w tym samym miejscu.'], ['koniec', 'z końcem', 'Osiem pól od bazy w każdą stronę, dalej nie pojedziesz.']] },
    { id: 'czolg', nazwa: 'Czołg', cicho: '', lista: [['zwykly', 'zwykły', 'Pancerz 10, 7, 4.'], ['lekki', 'lekki', 'Każda jazda o 1 dalej, pancerz 9, 6, 4.'], ['ciezki', 'ciężki', 'Pancerz 12, 9, 5, ale jazda ze skrętem o 1 krótsza.'], ['dzialo', 'niszczyciel', 'Ogień +2 na każdy cel, pancerz 10, 5, 3, bez obrotowej wieży.']] },
    ...DODATKI.map(([id, nazwa, opis]) => ({ id, nazwa, sekcja: 'Dodatki', lista: [['nie', 'bez: ' + nazwa.toLowerCase()], ['tak', nazwa.toLowerCase(), opis]] }))],
  testOpcje: o => { const n = DODATKI.filter(([id]) => o[id] === 'tak').length; return n === DODATKI.length ? o.poziom === 'sredni' : n < 2 && (o.cel !== 'zdobycz') + (o.poziom !== 'sredni') + (o.czolg !== 'zwykly') + (o.kraj !== 'petla') + n < 2; },
  rozdaj(m, l) {
    const X = [[5, 6, 7], [8, 9, 10], [14], [12], [13]].map(r => tasuj(T52.filter(k => r.includes(R(k))), l)), st = [0, 1, 2, 3].map(d => [...tasuj([X[4].pop(), X[2].pop()], l), ...tasuj([X[3].pop(), ...X[1].splice(0, 3)], l), ...X[0].splice(0, 2)].map((c, i) => ({ c, n: 1, g: d * 3 + (i < 2 ? 0 : i < 6 ? 1 : 2) })));
    const s = { o: { cel: 'zdobycz', kraj: 'petla', czolg: 'zwykly', poziom: 'sredni', ...m.o }, f: 0, x: 0, y: 0, O: [], st, rez: tasuj([...X[0], ...talia(11, 11)], l), reka: [], tal: tasuj(talia(2, 4), l), odrz: [], uszk: [], mod: [], odd: [], wyp: [], mel: [], uz: [], bak: 1, pal: 0, ruch: 0, ogien: null, rk: false, nr: 1, mam: false, bomba: null, jen: [], spr: [], kon: null, as: null, naMinie: 0, miny: [], z: 1 + Math.floor(l() * 2147483000), zd: [], tura: 0, pauza: 0, koniec: false, wyg: false, prz: '' }; s.pal = PALIWO[s.o.poziom] - (ma(s, 'krotka') ? 4 : 0);
    const bezK = c => s.rez.splice(s.rez.indexOf(c), 1); if (s.o.cel === 'konwoj') { bezK(WK); s.kon = { h: Math.floor(l() * 4), p: -8 }; } if (ma(s, 'as')) { bezK(WA); s.as = { n: 0, cz: true }; } if (s.o.cel === 'odbicie') s.jen = tasuj([0, 1, 2, 3].map(c => K(c, 10)), l).slice(0, 2);
    for (let d = 0; d < 4; d++) for (let r = 1; r < 4; r++) { const o = nowyO(s, s.st[d].pop(), d); o.r = r; if (r < 2) delete o.u; s.O.push(o); }
    if (ma(s, 'sprzet')) for (let i = 0; i < 2; i++) { const V = [0, 1, 2, 3].filter(d => s.st[d].some(x => R(x.c) === 12) || s.O.some(o => o.d === d && R(o.c) === 12)), d = V[Math.floor(l() * V.length)], q = s.st[d].findIndex(x => R(x.c) === 12), o = s.O.find(o => o.d === d && R(o.c) === 12); if (q >= 0) s.mod.push(s.st[d].splice(q, 1, { ...s.st[d][q], c: s.rez.shift() })[0].c); else { s.mod.push(o.c); o.c = s.rez.shift(); o.t = typ(o.c); } }
    dobierz(s); s.ruch = dama(s, T) ? 1 : 0; s.zd = []; return s; },
  ruchy(s) {
    if (s.koniec) return []; const L = [], m = wezCo(s), cele = []; if (s.ruch > 0 && wolno(s, s.f)) L.push('naprzod'); if (s.ruch > 1 && !bez('W') && wolno(s, (s.f + 2) % 4)) L.push('wstecz');
    if (wBazie(s)) for (const X of [s.reka, s.tal, s.odrz]) for (const k of X) if (pktK(s, k) && (naTalii(s) > 5 || punkty(s) + pktK(s, k) >= prog(s))) L.push({ o: k });
    for (let d = 0; d < 4; d++) if (d === s.f || wieza(s)) for (const o of naLinii(s, d)) if (!s.ogien || s.ogien.c === o.c) cele.push(o.c);
    if (ma(s, 'artyleria') && !zuzyte(s, 'ar')) for (const o of s.O) if (wrogi(o) && !o.u && o.r > 1 && R(o.c) < 11) L.push({ ar: o.c }); if (ma(s, 'rozkaz') && !zuzyte(s, 'rk') && s.reka.some(k => !martwa(s, k))) L.push('rozkaz');
    if (!wBazie(s)) for (const c of s.miny) for (let d = 0; d < 4; d++) for (const r of [1, 2]) if (!s.O.some(o => o.d === d && o.r === r && (o.u || wrogi(o) || o.t === 'mina'))) L.push({ mk: c, d, r });
    for (const k of s.reka) { L.push({ k, z: 1 }); if (martwa(s, k)) continue;
      for (let d = 0; d < 4; d++) if ((wolno(s, d) && krokow(s, k, d) > 0) || (d !== s.f && przed(s, d))) L.push({ k, d }); for (const c of cele) L.push({ k, s: c }); if (m) { L.push({ k, w: 1 }); if (ma(s, 'cysterna') && S(m.c) === D && R(m.c) !== 12) L.push({ k, w: 1, p: 1 }); } if (m && s.o.cel === 'bomba' && !s.bomba && !s.mam && R(m.c) === 14) L.push({ k, b: 1 }); if (m && ryzyko(s, m)) L.push({ k, sz: 1 }); if (S(k) === D || s.rk) for (const o of s.O) if (o.t === 'mina' && o.r < 2 && !o.u) L.push({ k, m: o.c }); if (S(k) === H || s.rk) L.push({ k, h: 1 }); if ((S(k) === D || s.rk) && s.uszk.length && !bez('N')) L.push({ k, n: 1 }); }
    L.push('koniec'); return L; },
  graj(s, r) {
    s.zd = [];
    if (r === 'naprzod') { s.ruch--; return jedz(s, s.f); } if (r === 'wstecz') { s.ruch -= 2; return jedz(s, (s.f + 2) % 4); }
    if (r === 'rozkaz') { s.rk = true; s.uz.push('rk'); return; }
    if (r === 'koniec' || r.z) { s.odrz.push(...s.reka.filter(k => k !== r.k)); s.reka = r.z ? [r.k] : []; if (wBazie(s) && s.uszk.length) { s.odrz.push(...s.uszk.splice(0)); s.zd.push('baza naprawia wszystkie trafienia'); } s.rk = false; wrog(s); poTurze(s); s.ogien = null; s.ruch = dama(s, T) ? 1 : 0; s.uz = s.uz.filter(x => x !== 'rk'); s.nr++; if (!s.koniec) dobierz(s); return; }
    if (r.o !== undefined) { for (const X of [s.reka, s.tal, s.odrz]) { const i = X.indexOf(r.o); if (i >= 0) { X.splice(i, 1); break; } } dopelnij(s, r.o); return; }
    if (r.ar !== undefined) { s.uz.push('ar'); pobity(s, s.O.find(o => o.c === r.ar)); return; }
    if (r.mk !== undefined) { s.miny.splice(s.miny.indexOf(r.mk), 1); s.O.push({ c: r.mk, t: 'mina', d: r.d, r: r.r }); return; }
    const k = r.k; s.reka.splice(s.reka.indexOf(k), 1); s.odrz.push(k); const pelna = s.rk;
    if (r.d !== undefined) { const p = krokow(s, k, r.d); if (r.d !== s.f) { s.ruch = 0; s.f = r.d; s.ogien = null; } s.ruch += p; }
    else if (r.h) { s.rk = false; dobierz(s, R(k) > 7 ? 3 : 2); } else if (r.n) s.odrz.push(...s.uszk.splice(R(k) > 7 ? -3 : -2));
    else if (r.s !== undefined) { const o = s.O.find(o => o.c === r.s); if (!s.ogien) s.ogien = { c: o.c, n: otwarcie(s, o) }; s.ogien.n += ma(s, 'starcia') ? Math.max(0, sila(s, k) + los1(s)) : sila(s, k); if (s.ogien.n >= wytrz(o)) { s.ogien = null; s.zd.push(`${karta(o.c)} pobity`); pobity(s, o); } }
    else if (r.m !== undefined) { s.O.splice(s.O.findIndex(o => o.c === r.m), 1); s.miny.push(r.m); s.zd.push('mina na pancerzu, możesz ją postawić'); } else if (r.sz) tu(s).b = 1;
    else if (r.b) { const m = tu(s); s.O.splice(s.O.indexOf(m), 1); s.wyp.push(m.c); s.bomba = { x: s.x, y: s.y, t: USTAW.bombaT }; s.zd.push('<b>ładunek podłożony</b>, uciekaj'); }
    else if (r.w) { const m = tu(s), K0 = R(m.c) === 13; s.O.splice(s.O.indexOf(m), 1); zasadzka(s, m); if (s.o.cel === 'odbicie' && R(m.c) === 10 && !s.spr.includes(m.c)) { s.spr.push(m.c); if (s.jen.includes(m.c)) { s.mam = odbici(s) > 1; s.zd.push(s.mam ? '<b>drugi jeniec odbity</b>, wracaj do bazy' : '<b>jeniec odbity</b>, został jeszcze jeden'); } else s.zd.push('tu jeńca nie ma'); } if (s.o.cel === 'konwoj' && m.c === WK) { s.mam = true; s.zd.push('<b>ładunek konwoju zabrany</b>, wracaj do bazy'); } if (r.p) { s.wyp.push(m.c); s.pal += 2; } else if (R(m.c) === 12) s.mod.push(m.c); else s.odrz.push(m.c); if (K0 && s.o.cel === 'przebicie') { s.x = s.y = 0; s.zd.push('<b>baza przyjeżdża tutaj</b>'); } dojechal(s); }
    if (pelna) s.rk = false; },

  losuj(s, _, l) { // nieznane: kolejność talii i rezerwy, karty za horyzontem i we mgle; ile których leży w każdej części kraju (g), wiadomo z zasad
    const d = kop(s); tasuj(d.tal.sort((a, b) => a - b), l); d.z = 1 + Math.floor(l() * 2147483000); const Q = [[], [], [], [], []], M = [...d.st.flat().filter(x => x.n), ...d.O.filter(o => o.u)], wR = d.rez.map((c, i) => R(c) < 8 ? i : -1).filter(i => i >= 0), C = new Map();
    for (const x of M) Q[pietro(x.c)].push(x.c); for (const i of wR) Q[0].push(d.rez[i]); for (const q of Q) tasuj(q.sort((a, b) => a - b), l); for (const x of M) x.c = Q[pietro(x.c)].pop(); for (const i of wR) d.rez[i] = Q[0].pop(); tasuj(d.rez, l);
    for (const x of M) { if (!C.has(x.g)) C.set(x.g, []); C.get(x.g).push(x.c); } for (const c of C.values()) tasuj(c, l); for (const x of M) x.c = C.get(x.g).pop(); for (const o of d.O) if (o.u) o.t = nowyO(d, { c: o.c }, 0).t; if (d.jen.length && !d.mam) { const mam = d.jen.filter(k => d.spr.includes(k)); d.jen = [...mam, ...tasuj([0, 1, 2, 3].map(c => K(c, 10)).filter(k => !d.spr.includes(k)), l).slice(0, 2 - mam.length)]; } return d; },
  karty: s => [...s.O.map(o => o.c), ...s.st.flat().filter(x => x.c >= 0).map(x => x.c), ...s.rez, ...s.reka, ...s.tal, ...s.odrz, ...s.uszk, ...s.mod, ...s.odd, ...s.wyp, ...s.miny, ...(s.kon && !s.O.some(o => o.t === 'konwoj') ? [WK] : []), ...(s.as?.cz ? [WA] : [])], talia: T52,
};
const kop = s => ({ ...s, O: s.O.map(o => ({ ...o })), st: s.st.map(X => X.map(x => ({ ...x }))), rez: s.rez.slice(), reka: s.reka.slice(), tal: s.tal.slice(), odrz: s.odrz.slice(), uszk: s.uszk.slice(), mod: s.mod.slice(), odd: s.odd.slice(), wyp: s.wyp.slice(), mel: s.mel.slice(), uz: s.uz.slice(), spr: s.spr.slice(), miny: s.miny.slice(), bomba: s.bomba && { ...s.bomba }, kon: s.kon && { ...s.kon }, as: s.as && { ...s.as }, ogien: s.ogien && { ...s.ogien }, zd: [] });

// --- gracz komputerowy: układa całą turę (wiązka), na kilku losowaniach nieznanych kart ---
const cenna = (s, k) => { const r = R(k), c = S(k); return martwa(s, k) ? -4 : 1 + (c === P ? .9 * r : c === T ? 3 + .1 * r : c === H ? (r > 7 ? 5 : 2.5) : r > 7 ? 3 : 1.5); };
// WAGI: punkt, droga do króla, dama, dom przy pełnym ładunku, zagrożenie, paliwo, pola na turę, trafienie, meldunek
export const WAGI = [40, 5, 14, 6, 14, 13, 2, 20, 130];
const droga = (s, f) => { let n = 12; for (const o of s.O) if (o.r < n && f(o.c) && o.t !== 'konwoj') n = o.r; for (let d = 0; d < 4; d++) { const X = petla(s) ? [...s.st[(d + 2) % 4].slice().reverse(), ...s.st[d]] : s.st[d]; for (let i = X.length; i--;) if (X[i].c >= 0 && f(X[i].c)) { n = Math.min(n, X.length - i + 3); break; } } return n; };
export const WZAD = { mam: 400, dom: 14, droga: 12, spr: 25, kon: 9, mina: 5 };
function wartZad(s, h) { const W = WZAD; if (s.mam) return W.mam - W.dom * h; if (s.bomba) { const q = odl(s, s.bomba.x, s.bomba.y); return .6 * W.mam + 20 * Math.min(q, USTAW.bombaD) - 4 * h; }
  if (s.o.cel === 'bomba') return -W.droga * droga(s, c => R(c) === 14); if (s.o.cel === 'odbicie') return W.spr * s.spr.length + 60 * odbici(s) - W.droga * droga(s, c => R(c) === 10 && !s.spr.includes(c));
  if (!s.kon) return .6 * W.mam - W.dom * droga(s, c => c === WK); let f = 0; for (const X of [s.reka, s.tal, s.odrz]) for (const k of X) f += sila(s, k); f = Math.min(1, f / naTalii(s) * (ilu(s) - 1) / (USTAW.konwoj - 3)); const [x, y] = xyK(s); return 120 * f - W.kon * f * f * odl(s, x, y); }
export function wart(s) {
  const W = WAGI, Z = 10 / prog(s), pk = k => Z * pktK(s, k), zw = s.o.cel === 'zwiad'; if (s.wyg) return 1000 + 10 * s.pal; const odd = zw ? 0 : Z * punkty(s); if (s.koniec) return 20 * odd + 30 * s.mel.length + (s.mam ? 60 : 0) - 500; const N = naTalii(s), tur = ((s.pal - 1) * N + s.tal.length) / ilu(s), h = dom(s); let v = W[0] * odd + W[5] * s.pal + W[2] * s.mod.length;
  let nios = 0, wr = 0; for (const X of [s.reka, s.tal, s.odrz]) for (const k of X) { v += cenna(s, k); nios += pk(k); } v += WZAD.mina * s.miny.length; v -= W[7] * s.uszk.length * (1 + .15 * s.uszk.length); for (const k of s.uszk) { v += .4 * cenna(s, k); wr += pk(k); }
  if (zw) { v += W[8] * s.mel.length; let naj = 0; if (s.mel.length >= 3) naj = h; else { naj = 99; const m = USTAW.meldunek - (ma(s, 'krotka') ? 1 : 0); for (let q = 0; q < 4; q++) if (!s.mel.includes(q)) naj = Math.min(naj, m - s.x * DX[q] - s.y * DY[q]); } v -= 14 * naj; }
  else if (zadanie(s)) v += wartZad(s, h);
  else {
    const luz = tur - h / W[6] - 1, sz = luz < 0 ? .1 : luz < 2 ? .4 : luz < 5 ? .7 : .85; nios = Math.min(nios + .6 * wr, 10 - odd); v += W[0] * nios * sz; const pelny = nios >= 10 - odd; if (pelny || luz < 3) v -= W[3] * h * (pelny ? 2 : Math.min(1, nios / 4)); else v -= h * .15 * nios;
    if (odd + nios < 10) { let kr = 12; // droga do najbliższego króla, po którego zdąży się pojechać i wrócić
      for (let d = 0; d < 4; d++) { let q = 12; const X = petla(s) ? [...s.st[(d + 2) % 4].slice().reverse(), ...s.st[d]] : s.st[d]; for (let i = X.length; i--;) if (X[i].c >= 0 && R(X[i].c) === 13) { q = X.length - i + 3; break; } for (const o of s.O) if (o.d === d && o.r > 0 && R(o.c) === 13) q = o.r; if ((2 * q + h) / W[6] < tur + 2) kr = Math.min(kr, q); } v -= W[1] * kr; } }
  v += s.reka.length * 1.2 + s.ruch * .5; for (const o of s.O) { if (o.r < 2 && o.t === 'wrak') v += 2 + 6 * pk(o.c); else if (o.r < 2 && o.t === 'miejsce') v += 1 + 3 * pk(o.c); if (wrogi(o)) { const p = szansa(s, o); if (p) v -= W[4] * p; else if (o.t === 'czolg') v -= 1.5; } } return v; }
const odcisk = s => s.reka.join() + '|' + s.f + s.ruch + (s.rk ? 'r' : '') + '|' + (s.ogien ? s.ogien.c + ':' + s.ogien.n : '') + '|' + s.O.map(o => o.c + '.' + o.d + o.r + o.t.at(-1) + (o.b || '')).sort().join() + '|' + s.x + ',' + s.y + '|' + s.pal + s.mod + '|' + s.uszk.length + '|' + s.odd.length + '|' + s.odrz.length + s.uz + 'n' + s.miny + (s.bomba ? 'b' + s.bomba.t : '') + (s.mam ? 'm' : '');
const nowina = (r, s) => (r.s !== undefined && ma(s, 'starcia')) || (r.w && (ma(s, 'zasadzki') || s.o.cel === 'odbicie')) || r === 'naprzod' || r === 'wstecz' || r === 'koniec' || !!r.z || !!r.h, konczy = r => r === 'koniec' || !!r.z, kl = r => typeof r === 'string' ? r : JSON.stringify(r);
// ruchy dla planu: z kart o tej samej liczbie punktów oddaje się najsłabszą, minę stawia się tylko tam, dokąd zaraz wjedzie czołg
function ruchyB(s) { let L = G.ruchy(s); const O = new Map(); if (s.miny.length) { const C = new Set(); for (const o of s.O) if (wrogi(o)) { const x = zamiar(s, o); if (x === 'podjazd' || x === 'objazd') { const n = poRuchu(s, o, x); C.add(n.d + '.' + n.r); } } L = L.filter(r => r.mk === undefined || (r.mk === s.miny[0] && C.has(r.d + '.' + r.r))); } for (const r of L) if (r.o !== undefined) { const p = pktK(s, r.o), n = O.get(p); if (n === undefined || cenna(s, r.o) < cenna(s, n)) O.set(p, r.o); } return O.size ? L.filter(r => r.o === undefined || O.get(pktK(s, r.o)) === r.o) : L; }
/** Najlepszy ruch i dalszy ciąg do pierwszej nowej karty: [ruch, ...]. B szerokość wiązki, T ile losowań. */
export function plan(s, l, B = 12, TT = 2) {
  const L0 = ruchyB(s); if (L0.length === 1) return [L0[0]]; const suma = new Map(), sc = new Map();
  for (let t = 0; t < TT; t++) { let X = [{ s: G.losuj(s, 0, l), p: null, q: [], st: false }]; const naj = new Map();
    for (let g = 0; g < 16 && X.length; g++) { const N = new Map(); for (const w of X) for (const r of ruchyB(w.s)) { const d = kop(w.s); G.graj(d, r); const p = w.p || kl(r), q = w.st ? w.q : [...w.q, r], st = w.st || nowina(r, w.s); if (d.koniec || konczy(r)) { const v = wart(d); if (!(naj.get(p) >= v)) { naj.set(p, v); if (!(sc.get(p)?.v >= v)) sc.set(p, { v, q }); } continue; }
        const k = odcisk(d), v = wart(d) + d.reka.length * 2.5 + d.ruch * 2 + (d.ogien ? d.ogien.n * .8 : 0), x = N.get(k); if (!x || x.v < v) N.set(k, { s: d, p, v, q, st }); } X = [...N.values()].sort((a, b) => b.v - a.v).slice(0, B); }
    const mn = Math.min(...naj.values()); for (const r of L0) { const p = kl(r); suma.set(p, (suma.get(p) || 0) + (naj.get(p) ?? mn - 5)); } }
  let n = L0[0], v = -Infinity; for (const r of L0) { const x = suma.get(kl(r)); if (x > v) { v = x; n = r; } } return sc.get(kl(n))?.q || [n]; }
// --- ekran ---
const LICZ = (n, a, b, c) => ile_(n, a, b, c), pol = n => LICZ(n, 'pole', 'pola', 'pól'), naz = k => karta(k);
/** Położenie bazy słowami strzałek, np. „▼3 ▶2”. */
export const gdzieBaza = s => wBazie(s) ? 'tutaj' : [[s.y, 2, 0], [s.x, 3, 1]].filter(x => x[0]).map(([n, plus, minus]) => `${STRZ[n > 0 ? plus : minus]}${Math.abs(n)}`).join(' ');
const ZNZ = { strzal: '💥', podjazd: '👣', objazd: '↪' }, NAZT = { czolg: 'czołg', dzialo: 'działo', krol: 'król', konwoj: 'konwój', mina: 'mina', wrak: 'wrak', miejsce: 'miejsce' };
const wzgl = (s, x, y) => { let a = x - s.x, b = y - s.y; if (petla(s)) { a = zawin(a); b = zawin(b); } return [[b, 0, 2], [a, 1, 3]].filter(q => q[0]).map(([n, plus, minus]) => `${STRZ[n > 0 ? plus : minus]}${Math.abs(n)}`).join(' ') || 'tutaj'; };
/** Stan zadania jednym zdaniem. */
export const zadOpis = s => s.mam ? '<b>wracaj do bazy</b>' : s.bomba ? `ładunek <b>${wzgl(s, s.bomba.x, s.bomba.y)}</b>, wybuch za ${LICZ(s.bomba.t, 'turę', 'tury', 'tur')}` : s.o.cel === 'bomba' ? 'znajdź <b>asa</b>' : s.o.cel === 'odbicie' ? `jeńcy <b>${odbici(s)}</b> z 2, sprawdzone dziesiątki <b>${s.spr.length}</b> z 4` : s.kon ? `konwój <b>${wzgl(s, ...xyK(s))}</b>, jedzie ${STRZ[s.kon.h]}` : 'zabierz <b>ładunek</b> z wraku';
const opisKarty = (s, k) => R(k) === 12 ? { 3: s.o.czolg === 'dzialo' ? 'ogień +2' : 'wieża', 0: 'silnik', 1: 'pancerz', 2: 'łączność' }[S(k)] : '';
Object.assign(G, {
  tokeny: (s, r) => typeof r === 'string' ? null : r.o !== undefined ? ['o' + r.o] : r.ar !== undefined ? ['art', 'c' + r.ar] : r.mk !== undefined ? ['mk' + r.mk, 'f' + r.d + r.r] : ['k' + r.k, r.d !== undefined ? 'd' + r.d : r.s !== undefined ? 'c' + r.s : r.m !== undefined ? 'c' + r.m : r.b ? 'bom' : r.sz ? 'prz' : r.p ? 'pal' : r.w ? 'tu' : r.h ? 'zal' : r.n ? 'nap' : 'zost'],
  kolejno: true,
  etykieta(s, r) {
    if (typeof r === 'string') return { naprzod: `${STRZ[s.f]} Jedź`, wstecz: `${STRZ[(s.f + 2) % 4]} Wstecz (2)`, koniec: 'Koniec tury', rozkaz: 'Rozkaz' }[r];
    if (r.o !== undefined) return `oddaj ${naz(r.o)}`; if (r.ar !== undefined) return `artyleria w ${naz(r.ar)}`; if (r.mk !== undefined) return `postaw minę ${naz(r.mk)} na ${gdzie(r)}`; const k = naz(r.k), m = tu(s);
    return r.d !== undefined ? `${k}: ${r.d === s.f ? 'jazda' : 'skręt i jazda'} ${STRZ[r.d]} ${pol(krokow(s, r.k, r.d))}` : r.s !== undefined ? `${k}: ogień do ${naz(r.s)}` : r.m !== undefined ? `${k}: zdejmij minę ${naz(r.m)}` : r.b ? `${k}: podłóż ładunek` : r.sz ? `${k}: przeszukaj ${naz(m.c)}` : r.p ? `${k}: ${naz(m.c)} na paliwo` : r.w ? `${k}: zabierz ${naz(m.c)}` : r.h ? `${k}: załoga` : r.n ? `${k}: naprawa` : `zachowaj ${k} i skończ turę`; },
  zdarzenia: s => s.zd, etap: s => wBazie(s) ? 'baza' : s.uszk.length ? 'trafiony' : 'droga', bezOcen: true, bezPunktow: true, bezTy: true, bezSlabszego: true, wraca: true, tytul: () => '', tytulOpcje: true, testM: 6, ocena: s => [s.wyg ? 60 + s.pal : 4 * punkty(s) + 12 * s.mel.length + (s.mam ? 30 : 0) + 3 * s.spr.length + Math.min(3, s.odrz.length / 9)],
  szybki(s, L, l) { let n = L[0], v = -Infinity; const X = L.length > 24 ? tasuj(L.slice(), l).slice(0, 24) : L; for (const r of X) { const d = kop(s); G.graj(d, r); const x = wart(d) + (konczy(r) ? -8 : 0) + l(); if (x > v) { v = x; n = r; } } return n; },
  widok(s, ja, U) {
    const L = U.gram ? G.ruchy(s) : [], ma1 = f => L.some(r => typeof r === 'object' && f(r)), wyb = U.zazn[0]?.[0] === 'k' ? +U.zazn[0].slice(1) : null, m = tu(s), t = teren(s);
    const obiekt = o => { const z = s.koniec ? '' : zamiar(s, o), w = wrogi(o), h = `<b>${o.u ? '?' : karta(o.c)}</b>${z && w && !o.u ? `<i>${z === 'strzal' && szansa(s, o) < 1 ? '🎲' : ZNZ[z]}</i>` : ''}${o.u ? '' : o.t === 'mina' ? '<i>💣</i>' : o.t === 'konwoj' ? '<i>🚚</i>' : o.as && (!z || s.koniec) ? '<i>⭐</i>' : ''}`, kl = `ob ${o.u ? 'mg' : w ? 'wr' : o.t === 'wrak' ? 'wk' : 'mi'}`; return ma1(r => r.s === o.c || r.ar === o.c || r.m === o.c) ? U.cel('c' + o.c, h, kl) : `<span class="${kl}">${h}</span>`; };
    const pole = (d, r) => U.zazn[0]?.startsWith('mk') && ma1(x => 'mk' + x.mk === U.zazn[0] && x.d === d && x.r === r) ? U.cel(`f${d}${r}`, '💣', 'ob') : '';
    const POZ = [[r => 4 - r, () => 4], [() => 4, r => 4 + r], [r => 4 + r, () => 4], [() => 4, r => 4 - r]], kom = []; for (let d = 0; d < 4; d++) for (let r = 1; r < 4; r++) { const O = s.O.filter(o => o.d === d && o.r === r).sort((a, b) => (wrogi(b) && !b.u) - (wrogi(a) && !a.u)); kom.push(`<div class="pz${d === s.f ? ' prz' : ''}${O.length > 1 ? ' kilka' : ''}" style="grid-area:${POZ[d][0](r)}/${POZ[d][1](r)}">${O.map(obiekt).join('') || (pole(d, r) ? '' : '·')}${pole(d, r)}</div>`); }
    const opisy = pref('opisy') === 'tak' && !s.koniec, ow = d => !opisy || wBazie(s) ? '' : s.O.filter(o => o.d === d && o.r > 0 && wrogi(o) && !o.u).sort((a, b) => a.r - b.r).map(o => `<span class="owr">${karta(o.c)} ${opisWroga(s, o)}</span>`).join('');
    const pn = [0, 1, 2].map(i => pancerz(s, i)), CZ = { zwykly: '', lekki: 'lekki', ciezki: 'ciężki', dzialo: 'niszczyciel' }[s.o.czolg], rog = (a, b, h) => `<div class="rog" style="grid-area:${a}/${b}/span 3/span 3">${h}</div>`;
    const rogi = rog(1, 1, `<b>pancerz</b>${CZ ? `<span>${CZ}</span>` : ''}<span>przód <b>${pn[0]}</b></span><span>bok <b>${pn[1]}</b></span><span>tył <b>${pn[2]}</b></span>${ow(3)}`) + rog(1, 5, `<b>baza</b><span class="duze">${gdzieBaza(s)}</span>${las(s) ? '<span>🌲 w lesie</span>' : ''}${opisy && wBazie(s) ? '<span class="owr">wrogowie czekają, aż wyjedziesz</span>' : ''}${ow(0)}`)
      + rog(5, 1, `<b>sprzęt</b>${s.mod.length ? s.mod.map(k => `<span>${karta(k)} ${opisKarty(s, k)}</span>`).join('') : '<span>–</span>'}${ow(2)}`) + rog(5, 5, `<b>trafienia ${s.uszk.length} z ${USTAW.trafien}</b>${s.uszk.length ? `<span>${karty(s.uszk)}</span>` : '<span>–</span>'}${s.ogien ? `<span>ogień do ${karta(s.ogien.c)}: <b>${s.ogien.n}</b></span>` : ''}${ow(1)}`);
    const dalej = [0, 1, 2, 3].map(d => { const X = s.st[d], w = []; for (let i = X.length; i-- && w.length < 3 && !X[i].n;) w.push(X[i].c < 0 ? '·' : karta(X[i].c)); return w.length && w.some(x => x !== '·') ? `<span class="nb">${STRZ[d]} ${w.join(' ')}</span>` : ''; }).filter(Boolean);
    const stop = s.koniec ? '' : [0, 1, 2, 3].filter(d => d === s.f && (s.ruch || s.reka.length) || !s.O.some(o => o.d === d && o.r) && !s.st[d].length).map(d => czemuNie(s, d)).filter(Boolean).join(' · ');
    const cel = s.o.cel === 'zwiad' ? `meldunki <b>${s.mel.length}</b> z 3${s.mel.length ? ` (${s.mel.map(d => STRZ[d]).join('')})` : ''}` : zadanie(s) ? zadOpis(s) : s.o.cel === 'sztandary' ? `sztandary <b>${s.odd.length}</b> z ${prog(s)}` : `w bazie <b>${punkty(s)}</b> z ${prog(s)}`, wioz = [...s.reka, ...s.tal, ...s.odrz].reduce((a, k) => a + pktK(s, k), 0);
    const jaz = [0, 1, 2, 3].filter(d => ma1(r => r.k !== undefined && r.d === d)).map(d => U.cel('d' + d, `${STRZ[d]}${wyb !== null && ma1(r => r.k === wyb && r.d === d) ? ` ${krokow(s, wyb, d)}` : ''}`, 'kosz')).join('');
    const akc = [[r => r.w && !r.p, 'tu', () => `Zabierz ${karta(m.c)}`], [r => r.p, 'pal', () => 'Na paliwo'], [r => r.sz, 'prz', () => `Przeszukaj (ryzyko zasadzki ${Math.max(1, Math.round(100 * ryzyko(s, m) / s.rez.length))}%)`], [r => r.b, 'bom', () => 'Podłóż ładunek'], [r => r.h, 'zal', () => 'Załoga'], [r => r.n, 'nap', () => 'Naprawa'], [r => r.ar !== undefined, 'art', () => 'Artyleria'], ...(m?.t === 'mina' ? [[r => r.m === m.c, 'c' + m.c, () => `Zdejmij minę ${karta(m.c)}`]] : []), ...s.miny.map(c => [r => r.mk === c, 'mk' + c, () => `Postaw minę ${karta(c)}`]), [r => r.z, 'zost', () => 'Zachowaj i koniec']].filter(x => ma1(x[0])).map(x => U.cel(x[1], x[2](), 'kosz')).join('');
    const odd = L.filter(r => r.o !== undefined).map(r => r.o);
    return { info: [cel, ...(wioz ? [`wieziesz <b>${wioz}</b>`] : []), `paliwo <b>${s.pal}</b>`, ...(s.ruch ? [`ruch <b>${s.ruch}</b>`] : []), ...(s.rk ? ['<b>rozkaz</b>'] : [])],
      srodek: `<div class="zagon">${kom.join('')}${rogi}<div class="czolg" style="grid-area:4/4"><b>${STRZ[s.f]}</b>${m ? `<span class="${m.t === 'wrak' ? 'wk' : ''}">${karta(m.c)}</span>` : wBazie(s) ? '<span>🏠</span>' : ''}</div></div>${dalej.length ? `<div class="opis targ">za horyzontem: ${dalej.join('')}</div>` : ''}${stop ? `<div class="opis stop">${stop}</div>` : ''}`,
      reka: s.koniec ? '' : `<div class="karty">${sortuj(s.reka).map(k => U.kz(k)).join('')}</div>${jaz ? `<div class="karty jazda">${jaz}</div>` : ''}${akc ? `<div class="karty">${akc}</div>` : ''}${odd.length ? `<div class="karty">Oddaj: ${sortuj(odd).map(k => U.cel('o' + k, `${karta(k)}<small>${s.o.cel === 'sztandary' ? '' : pktK(s, k)}</small>`, 'kosz')).join('')}</div>` : ''}<div class="opis">talia ${s.tal.length}: ${karty(sortuj(s.tal)) || '–'}${s.odrz.length ? `<br>odrzucone ${s.odrz.length}: ${karty(sortuj(s.odrz))}` : ''}</div>`,
      pytanie: !U.gram ? '' : U.zazn[0] === 'art' ? 'W kogo?' : U.zazn[0]?.startsWith('mk') ? 'Na które pole?' : wyb === null ? 'Wybierz kartę.' : `${karta(wyb)}: ${ma1(r => r.k === wyb && r.s !== undefined) ? 'wróg na wprost to ogień, ' : ''}strzałka to jazda.` };
  },
});
Object.assign(G, {
  wynik: s => ({ punkty: [s.wyg ? 1 + s.pal : 0], opis: s.wyg ? `<strong>Wygrana</strong> w ${s.nr}. turze, zostało paliwa: ${s.pal}` : `<strong>Przegrana</strong>: ${s.prz === 'paliwo' ? 'skończyło się paliwo' : s.prz === 'bomba' ? 'za blisko własnego ładunku' : s.prz === 'konwoj' ? 'konwój uciekł' : 'czołg zniszczony'}. ${s.o.cel === 'zwiad' ? `Meldunki ${s.mel.length} z 3` : zadanie(s) ? (s.mam ? 'Zadanie wykonane, zabrakło powrotu' : 'Zadanie niewykonane') : s.o.cel === 'sztandary' ? 'Sztandar nie dojechał' : `W bazie ${punkty(s)} z ${prog(s)}`}` }),
  koniecMeczu: m => m.nr ? { wygrana: m.punkty[0] > 0, tekst: m.punkty[0] ? `Wygrana, zostało paliwa: ${m.punkty[0] - 1}` : 'Przegrana' } : null,
  wyjasnij: s => [`Środek to ty, strzałka to <b>przód czołgu</b>. Każde ramię to trzy pola, ostatnie to horyzont. Pancerz: przód ${pancerz(s, 0)}, bok ${pancerz(s, 1)}, tył ${pancerz(s, 2)}; <b>większy</b> wróg nie dalej niż 2 trafia.`,
    `<b>Gruba ramka</b>: wróg. Po twojej turze: 💥 trafi, ${ma(s, 'starcia') ? '🎲 może trafić, ' : ''}👣 podjedzie, ↪ objedzie cię z boku. Bez znaku: nic nie zrobi. <b>Przerywana ramka</b>: miejsce, przekreślona karta: wrak; jedno i drugie można zabrać, gdy na nim stoisz.`,
    'Na jednym polu może leżeć kilka kart. Czołg wjeżdża <b>na</b> pole, także to z miejscem albo wrakiem, i dopóki tam stoi, blokuje drogę: najpierw go pobij. Zapis ▶2 to pole na wschód od ciebie, w odległości 2. Słowne opisy wrogów włącza i wyłącza Menu, <b>Opisy wrogów</b>.',
    '<b>Jazda</b>: karta i strzałka. 1 pole, ♣ o 1 dalej, w kolorze karty, na którą wjeżdżasz, też o 1 dalej. Potem „Jedź” przesuwa o jedno pole. „Wstecz” kosztuje 2, ale przód zostaje.', '<b>Ogień</b>: karta i wróg na wprost, nie dalej niż 2. ♠ całą wartością, inne za 2, z odległości 1 jeszcze +3. Trzeba dobić do wartości wroga w jednej turze.',
    '♥ <b>załoga</b> dobiera 2 karty, ♦ <b>naprawa</b> usuwa 2 trafienia (od ósemki po 3). Dowolna karta: <b>zabierz</b> to, na czym stoisz.', '<b>Sprzęt</b> z dam: ♠ wieża (ogień w każdą stronę), ♣ silnik (1 pole na turę za darmo), ♦ pancerz (+2), ♥ łączność (karta więcej).',
    '<b>Trafienie</b> zabiera kartę z talii i jedną z ręki, dopóki go nie naprawisz. Pięć naraz to koniec.', '<b>🌲 Las</b>: gdy stoisz na ♣, widać cię tylko z 1.', '<b>Baza</b>: wrogowie nic nie robią, na koniec tury wszystko naprawione. ' + (s.o.cel === 'zwiad' ? 'Wróć do niej z trzema meldunkami.' : zadanie(s) ? 'Wróć do niej po wykonaniu zadania.' : s.o.cel === 'sztandary' ? 'Tu oddajesz króla.' : `Oddajesz tu karty: król 4, as 2, walet ${ma(s, 'jency') ? USTAW.jeniec : 2}, 8-10 po 1.`), 'Każde tasowanie talii pali jedno <b>paliwo</b>. Jeden bak to jedno przejście talii.', '<b>Za horyzontem</b>: karty, które już znasz, od najbliższej. · to puste miejsce, wjedzie tam patrol.', petla(s) ? `<b>Kraj dookoła</b>: końca nie ma. Za królem i asem zaczyna się dalszy koniec przeciwnego kierunku, a po ${DOOKOLA} polach w jedną stronę wracasz na to samo miejsce. Strzałki do bazy pokazują krótszą drogę.` : '<b>Kraj z końcem</b>: osiem pól od bazy w każdą stronę.',
    ...(zadanie(s) ? [`<b>Cel</b>: ${G.opcje[0].lista.find(x => x[0] === s.o.cel)[2]}`] : []), ...DODATKI.filter(([id]) => ma(s, id)).map(([, n, o]) => `<b>${n}</b>: ${o.replace(/; (utrudnia|pomaga|czołg rzadziej ginie)$/, '')}.`)],
});
// --- podpowiedź: plan całej tury do pierwszej nowej karty; pamiętany, żeby następne podpowiedzi szły tym samym torem ---
const PLANY = new Map();
G.rada = (s, l) => { const o = odcisk(s), p = PLANY.get(o); if (p) return p[0]; const q = plan(s, l, 16, 3), d = kop(s); PLANY.clear(); q.forEach((r, i) => { if (d.koniec) return; PLANY.set(odcisk(d), q.slice(i)); if (i < q.length - 1) G.graj(d, r); }); return q[0]; };
G.dlaczego = s => { const q = PLANY.get(odcisk(s)); if (!q) return ''; const d = kop(s), w = []; for (const [i, r] of q.entries()) { if (i) w.push(G.etykieta(d, r)); if (konczy(r)) { const g = d.O.filter(o => zamiar(d, o) === 'strzal').map(o => karta(o.c)); return `${w.length ? `Potem: ${w.join(', ')}. ` : ''}${g.length ? `${ma(d, 'starcia') ? 'Może strzelić' : 'Strzeli'} ${g.join(' i ')}.` : 'Nikt nie strzeli.'}`; } G.graj(d, r); if (d.koniec) break; } return w.length ? `Potem: ${w.join(', ')}${d.koniec ? '' : ', dalej zależy od nowych kart'}.` : ''; };
export default G;
